import { test, expect } from "@playwright/test"

test.beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL
  if (!url) return
  const db = new PrismaClient({ datasources: { db: { url } } })
  try {
    await db.work.upsert({
      where: { slug: "sample-kitchen" },
      create: {
        slug: "sample-kitchen",
        title: "Sample · Kitchen cabinetry",
        published: true,
        files: ["/projects/sage-kitchen-1.webp", "/projects/sage-kitchen-2.webp"]
      },
      update: {}
    })
  } finally {
    await db.$disconnect()
  }
})

test("public navigation, metadata, mobile gallery and contact validation", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", error => errors.push(error.message))
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto("/")
    await expect(page.locator("h1")).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await expect(page.getByRole("heading", { name: "Exceptional Home Remodeling & Renovations" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Explore Gallery" })).toHaveAttribute("href", "/work")
  await expect(page.getByRole("heading", { name: "Our Services Include" })).toBeVisible()
  await page.getByRole("button", { name: "Send Message" }).click()
  await expect(page.locator("form").getByRole("alert")).toHaveCount(3)
  await expect(page.getByRole("textbox", { name: "Phone (optional)" })).not.toHaveAttribute("required")
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole("button", { name: "Open menu" }).click()
  await page.locator("header").getByRole("link", { name: "Work", exact: true }).click()
  await expect(page.getByRole("heading", { name: "Our Work" })).toBeVisible()
  await expect(page.getByText("Add project")).toHaveCount(0)
  await page
    .getByRole("link", { name: /Sample · Kitchen cabinetry/ })
    .first()
    .click()
  await expect(page.locator("h1")).toHaveText("Sample · Kitchen cabinetry")
  await page.getByRole("button", { name: "Next photo" }).click()
  await expect(page.getByText("2 / 2")).toBeVisible()
  await page.getByText("Enlarge").click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByText("Delete")).toHaveCount(0)
  for (const path of ["/contact", "/services", "/about", "/admin"]) {
    const r = await page.goto(path, { waitUntil: "domcontentloaded" })
    expect(r?.status()).toBe(200)
    await expect(page.locator("h1")).toBeVisible()
    if (path !== "/admin")
      await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", new RegExp(path + "$"))
  }
  expect(errors).toEqual([])
})

import { createServer } from "node:http"
import { PrismaClient } from "@prisma/client"

test("owner login, edit, public review, moderation, contact and logout", async ({ page, browser }) => {
  const url = process.env.TEST_DATABASE_URL
  test.skip(!url, "Requires a local dsb_test database and a production build")
  const db = new PrismaClient({ datasources: { db: { url } } })
  const inbox: { subject: string; text: string }[] = []
  const server = createServer((req, res) => {
    let body = ""
    req.on("data", chunk => (body += chunk))
    req.on("end", () => {
      inbox.push(JSON.parse(body))
      res.writeHead(200, { "content-type": "application/json" })
      res.end('{"id":"test-id"}')
    })
  })
  await new Promise<void>(resolve => server.listen(54983, "127.0.0.1", resolve))
  const email = "browser@dsb.example"
  const work = await db.work.create({
    data: {
      title: "Browser test",
      files: ["/projects/sage-kitchen-1.webp"],
      description: "Test photo",
      published: true
    }
  })
  try {
    await db.adminLogin.deleteMany({ where: { email } })
    await db.submissionLimit.deleteMany()
    await page.goto("/admin")
    await page.getByLabel("Admin email").fill(email)
    await page.getByText("Email a sign-in code").click()
    await expect(page.getByLabel("One-time code")).toBeVisible()
    expect(inbox.length).toBe(1)
    const input = page.getByLabel("One-time code")
    await expect(input).toHaveAttribute("maxlength", "6")
    await input.fill(inbox[0].text.match(/\b\d{6}\b/)![0])
    const beforeLogin = Date.now() / 1000
    await page.getByText("Verify code").click()
    await expect(page.getByText("Add project")).toBeVisible()
    const session = (await page.context().cookies()).find(cookie => cookie.name === "dsb-session")
    const fourteenDays = 14 * 24 * 60 * 60
    expect(session?.expires).toBeGreaterThanOrEqual(beforeLogin + fourteenDays - 1)
    expect(session?.expires).toBeLessThanOrEqual(Date.now() / 1000 + fourteenDays + 1)
    await page.goto("/work/" + work.id)
    await page.getByText("Edit", { exact: true }).click()
    await page.getByLabel("Title", { exact: true }).fill("Updated project")
    await page.getByText("Save changes").click()
    await expect(page.locator("h1")).toHaveText("Updated project")
    const visitor = await browser.newPage()
    await visitor.goto("/work/" + work.id)
    await visitor.getByText("Add Review +").click()
    await visitor.getByLabel("Rating").selectOption("4")
    await visitor.getByLabel("Name", { exact: true }).fill("Local reviewer")
    await visitor.getByLabel("Comment").fill("Local test review")
    await visitor.getByText("Post review").click()
    await expect(visitor.getByText("Local test review")).toBeVisible()
    await expect(visitor.getByRole("button", { name: /Remove comment|Delete review/ })).toHaveCount(0)
    await visitor.goto("/")
    await expect(visitor.getByText(/Local test review/)).toBeVisible()
    await expect(visitor.getByText("Leslie Alexander")).toHaveCount(0)
    await page.reload()
    const remove = page.getByRole("button", { name: "Remove comment" })
    page.once("dialog", d => d.dismiss())
    await remove.click()
    await expect(page.getByText("Local test review")).toBeVisible()
    page.once("dialog", d => d.accept())
    await remove.click()
    await expect(remove).toHaveCount(0)
    await expect(page.getByText("Local test review")).toHaveCount(0)
    await visitor.reload()
    await expect(visitor.getByText("Local reviewer")).toHaveCount(0)
    await visitor.goto("/work/" + work.id)
    await expect(visitor.getByText("Local reviewer")).toBeVisible()
    await expect(visitor.getByText("Local test review")).toHaveCount(0)
    await expect(visitor.getByText("4(1)")).toBeVisible()
    await visitor.close()
    page.once("dialog", d => d.accept())
    await page.getByText("Delete review").click()
    await expect(page.getByText("Local reviewer")).toHaveCount(0)
    await expect(page.getByText("0(0)")).toBeVisible()
    await page.goto("/work")
    await page.getByText("Sign out").click()
    await expect(page.getByLabel("Admin email")).toBeVisible()
    await page.goto("/")
    await page.getByRole("textbox", { name: "Name", exact: true }).fill("Local user")
    await page.getByRole("textbox", { name: "Email", exact: true }).fill("alex@example.org")
    await page.getByRole("textbox", { name: "Message", exact: true }).fill("Renovate kitchen cabinets")
    await page.getByRole("button", { name: "Send Message" }).click()
    await expect(page.getByText(/We received your project inquiry/)).toBeVisible()
    expect(inbox[1].text).toContain("Renovate kitchen cabinets")
  } finally {
    server.close()
    await db.work.delete({ where: { id: work.id } })
    await db.adminLogin.deleteMany({ where: { email } })
    await db.$disconnect()
  }
})
