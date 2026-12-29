import { test, expect } from "@playwright/test"
import { hostname } from "../lib/data/blob.json"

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

test("project stars preview a rating and open a review ready for a name", async ({ page }) => {
  test.skip(!process.env.TEST_DATABASE_URL, "Requires a published database project")
  await page.goto("/work/sample-kitchen")
  const stars = page.getByRole("button", { name: /Rate this project/ })
  const second = stars.nth(1)
  await stars.last().hover()
  await expect(stars.locator("svg.text-primary")).toHaveCount(5)
  await second.hover()
  await expect(stars.locator("svg.text-primary")).toHaveCount(2)
  await expect(stars.first().locator("svg")).toHaveClass(/text-primary/)
  await expect(second.locator("svg")).toHaveClass(/text-primary/)
  const addReview = page.getByRole("button", { name: "Add Review +" })
  await addReview.hover()
  await expect(stars.locator("svg.text-primary")).toHaveCount(0)

  await second.click()
  const dialog = page.getByRole("dialog")
  await expect(dialog.getByRole("radio", { name: "2 stars" })).toBeChecked()
  await expect(dialog.locator('svg[fill="currentColor"]')).toHaveCount(2)
  await expect(dialog.getByLabel("Name", { exact: true })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialog).not.toBeVisible()
  await addReview.click()
  await expect(dialog.getByRole("radio", { checked: true })).toHaveCount(0)
})

test("public navigation, metadata, mobile gallery and contact validation", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", error => errors.push(error.message))
  const hero = page.locator("section[aria-labelledby='hero-title']")
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto("/")
    await expect(page.locator("h1")).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const estimate = hero.getByRole("link", { name: /free estimate/i })
    await expect(estimate).toBeVisible()
    const phone = (await page.locator("#contact a[href^='tel:']").innerText()).trim()
    await expect(estimate).toContainText(phone)
    if (width < 1024) {
      const url = new URL((await estimate.getAttribute("href"))!)
      const telephone = await page.locator("#contact a[href^='tel:']").getAttribute("href")
      expect(url.origin + url.pathname).toBe("https://wa.me/" + telephone!.replace(/\D/g, ""))
      expect(url.searchParams.get("text")).toBe("Hi CSB, I'd like a free estimate for my project.")
    }
  }
  await expect(page.getByRole("heading", { name: /Build better\.\s*Live stronger\./i })).toBeVisible()
  await expect(page.getByRole("link", { name: "View our work", exact: true })).toHaveAttribute("href", "/work")
  await hero.getByRole("link", { name: /Get a free estimate/ }).click()
  await expect(page).toHaveURL(/#contact$/)
  await expect(page.locator("#contact")).toBeInViewport()
  await page.getByRole("link", { name: /Meet the team.*About CSB/ }).click()
  await expect(page.locator("#about-csb")).toBeInViewport()
  await expect(page.getByRole("heading", { name: "Our services", exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Request an estimate" }).click()
  await expect(page.locator("form").getByRole("alert")).toHaveCount(3)
  await expect(page.getByRole("textbox", { name: "Phone (optional)" })).not.toHaveAttribute("required")
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole("button", { name: "Open menu" }).click()
  await page.locator("header").getByRole("link", { name: "Gallery", exact: true }).click()
  await expect(page).toHaveURL(/\/gallery$/)
  await expect(page.getByRole("button", { name: /Edit gallery|Add photos/ })).toHaveCount(0)
  await page.getByRole("button", { name: /Enlarge Sample · Kitchen cabinetry, photo 1/ }).click()
  const viewer = page.getByRole("dialog", { name: "Project photo viewer" })
  await page.keyboard.press("ArrowRight")
  await expect(viewer.getByRole("img")).toHaveAttribute("alt", "Sample · Kitchen cabinetry, photo 2")
  await page.keyboard.press("Escape")
  await expect(viewer).toBeHidden()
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

test("browsing and enlarging video previews only requests the video after Play", async ({ page }) => {
  const url = process.env.TEST_DATABASE_URL
  test.skip(!url, "Requires a local dsb_test database")
  const db = new PrismaClient({ datasources: { db: { url } } })
  const src = "https://" + hostname + "/uploads/" + crypto.randomUUID() + ".mp4"
  const title = "Video preview test"
  const work = await db.work.create({
    data: { title, published: true, files: [src, "/projects/sage-kitchen-1.webp"] }
  })
  let requests = 0
  try {
    await page.route(src, async route => {
      requests++
      await route.fulfill({ status: 204 })
    })
    await page.goto("/work")
    await page.getByRole("link", { name: new RegExp(title) }).click()
    await page.getByRole("button", { name: "Show photo 2" }).click()
    await page.getByRole("button", { name: "Show video 1" }).click()
    await page.getByRole("button", { name: "Enlarge" }).click()
    const viewer = page.getByRole("dialog")
    await expect(viewer.getByRole("button", { name: /Play Video preview test/ })).toBeVisible()
    await expect(page.locator("video")).toHaveCount(0)
    expect(requests).toBe(0)
    await viewer.getByRole("button", { name: /Play Video preview test/ }).click()
    await expect.poll(() => requests).toBeGreaterThan(0)
  } finally {
    await db.work.delete({ where: { id: work.id } })
    await db.$disconnect()
  }
})

test("owner login, edit, public review, moderation, contact and logout", async ({ page, browser }) => {
  const url = process.env.TEST_DATABASE_URL
  test.skip(!url, "Requires a local dsb_test database and a production build")
  const db = new PrismaClient({ datasources: { db: { url } } })
  const inbox: { subject: string; text: string }[] = []
  const uploaded = { url: "", pathname: "", size: 0, contentType: "image/webp" }
  const deleted: string[] = []
  const server = createServer((req, res) => {
    let body = ""
    req.on("data", chunk => (body += chunk))
    req.on("end", () => {
      if (req.url?.startsWith("/blob")) {
        if (req.url === "/blob/delete") deleted.push(...JSON.parse(body).urls)
        res.writeHead(200, { "content-type": "application/json" })
        res.end(JSON.stringify(uploaded))
        return
      }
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
    const badge = page.locator("header").getByRole("link", { name: "Signed in as admin" })
    await expect(badge).toHaveCount(0)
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
    await expect(badge).toBeVisible()
    await expect(badge).toHaveAttribute("href", "/admin")
    const session = (await page.context().cookies()).find(cookie => cookie.name === "dsb-session")
    const fourteenDays = 14 * 24 * 60 * 60
    expect(session?.expires).toBeGreaterThanOrEqual(beforeLogin + fourteenDays - 1)
    expect(session?.expires).toBeLessThanOrEqual(Date.now() / 1000 + fourteenDays + 1)
    await page.goto("/work/" + work.id)
    const edit = page.getByRole("button", { name: "Edit", exact: true })
    const dialog = page.getByRole("dialog", { name: "Edit project" })
    const picker = dialog.locator('input[type="file"]')
    const photo = "public/projects/sage-kitchen-2.webp"
    await page.route("https://vercel.com/api/blob/**", async route => {
      const request = route.request()
      uploaded.pathname = new URL(request.url()).searchParams.get("pathname")!
      uploaded.url = "https://" + hostname + "/" + uploaded.pathname
      uploaded.size = request.postDataBuffer()!.length
      await route.fulfill({ json: uploaded })
    })
    await page.route(/\/_next\/image\?url=https.*uploads/, route => route.fulfill({ path: photo }))
    await page.setViewportSize({ width: 375, height: 667 })
    await expect(badge).toBeVisible()
    await edit.click()
    await dialog.getByLabel("Remove photo 1").click()
    await dialog.getByText("Save changes").click()
    await expect(dialog.getByRole("alert")).toContainText("at least one")
    const chooser = page.waitForEvent("filechooser")
    await dialog.getByRole("button", { name: "Add photos or videos" }).click()
    await (await chooser).setFiles(photo)
    await picker.setInputFiles("public/projects/oak-stairs-1.webp")
    await expect(dialog.getByRole("img")).toHaveCount(2)
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    await dialog.getByLabel("Remove photo 2").click()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    expect(uploaded.url).toBe("")
    await page.setViewportSize({ width: 1280, height: 720 })
    await edit.click()
    await expect(dialog.getByRole("img", { name: "Project photo 1" })).toBeVisible()
    await picker.setInputFiles(photo)
    await page.getByLabel("Title", { exact: true }).fill("Updated project")
    await page.getByText("Save changes").click()
    await expect(page.locator("h1")).toHaveText("Updated project")
    expect(uploaded.pathname).toMatch(/^uploads\/.+\.webp$/)
    await page.reload()
    await page.getByRole("button", { name: "Next photo" }).click()
    await expect(page.getByText("2 / 2")).toBeVisible()
    await edit.click()
    await dialog.getByLabel("Remove photo 2").click()
    await dialog.getByText("Save changes").click()
    await expect(dialog).toBeHidden()
    await expect(page.getByRole("img", { name: "Updated project, photo 1" })).toBeVisible()
    expect(deleted).toEqual([uploaded.pathname])
    const visitor = await browser.newPage()
    await page.goto("/gallery")
    await page.getByRole("button", { name: "Edit gallery" }).click()
    const removePhoto = page.getByRole("button", { name: /Remove from gallery .*Updated project/ })
    await removePhoto.click()
    const restore = page.getByRole("button", { name: /Add to gallery .*Updated project/ })
    await expect(restore).toBeVisible()
    await visitor.goto("/gallery")
    const visiblePhoto = visitor.getByRole("button", { name: /Enlarge Updated project, photo 1/ })
    await expect(visiblePhoto).toHaveCount(0)
    await visitor.goto("/work/" + work.id)
    await expect(visitor.getByRole("img", { name: "Updated project, photo 1" })).toBeVisible()
    await restore.click()
    await expect(removePhoto).toBeVisible()
    await page.getByRole("button", { name: "Done" }).click()
    await page.getByRole("button", { name: "Add photos" }).click()
    const addPhotos = page.getByRole("dialog", { name: "Add photos" })
    await addPhotos.getByRole("combobox").selectOption(String(work.id))
    await addPhotos.locator('input[type="file"]').setInputFiles(photo)
    await addPhotos.getByRole("button", { name: "Add to gallery" }).click()
    await expect(addPhotos).toBeHidden()
    await visitor.route(/\/_next\/image\?url=https.*uploads/, route => route.fulfill({ path: photo }))
    await visitor.goto("/gallery")
    await expect(visiblePhoto).toBeVisible()
    await expect(visitor.getByRole("button", { name: /Enlarge Updated project, photo 2/ })).toBeVisible()
    expect(deleted).toHaveLength(1)
    await page.goto("/work/" + work.id)
    await visitor.goto("/work/" + work.id)
    await visitor.getByText("Add Review +").click()
    const rating = visitor.getByRole("group", { name: "Rating" })
    await expect(rating.locator('svg[fill="none"]')).toHaveCount(5)
    await rating.getByRole("radio", { name: "5 stars" }).click()
    await expect(rating.locator('svg[fill="currentColor"]')).toHaveCount(5)
    await visitor.keyboard.press("ArrowLeft")
    await expect(rating.getByRole("radio", { name: "4 stars" })).toBeChecked()
    await expect(rating.locator('svg[fill="currentColor"]')).toHaveCount(4)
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
    await expect(page.getByText("0(0)")).toHaveCount(0)
    await expect(page.getByRole("button", { name: /Rate this project/ })).toHaveCount(5)
    await page.getByRole("button", { name: "Make private" }).click()
    await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeVisible()
    await page.goto("/work")
    const privateRow = page.getByRole("link", { name: `Updated project · #${work.id}` })
    const preview = privateRow.locator("img")
    await expect(preview).toHaveAttribute("src", /sage-kitchen-1\.webp/)
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 720 })
      await preview.scrollIntoViewIfNeeded()
      await expect(preview).toBeVisible()
      await preview.evaluate((img: HTMLImageElement) => img.decode())
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
    await page.setViewportSize({ width: 1280, height: 720 })
    await badge.click()
    await expect(page.getByRole("heading", { name: "Manage projects" })).toBeVisible()
    await page.getByRole("button", { name: "Sign out" }).click()
    await expect(page.getByLabel("Admin email")).toBeVisible()
    await expect(badge).toHaveCount(0)
    await page.goto("/work")
    await expect(privateRow).toHaveCount(0)
    await expect(page.getByRole("heading", { name: "Private projects" })).toHaveCount(0)
    await page.goto("/")
    await page.getByRole("textbox", { name: "Name", exact: true }).fill("Local user")
    await page.getByRole("textbox", { name: "Email", exact: true }).fill("alex@example.org")
    await page.getByRole("textbox", { name: "Project details", exact: true }).fill("Renovate kitchen cabinets")
    await page.getByRole("button", { name: "Request an estimate" }).click()
    const confirmation = page.getByRole("status").filter({ hasText: "Thanks for reaching out!" })
    await expect(confirmation).toBeFocused()
    await expect(confirmation).toContainText("We received your estimate request.")
    await expect(confirmation).toContainText("follow up by email")
    await expect(page.getByRole("button", { name: "Request an estimate" })).toBeHidden()
    await page.getByRole("button", { name: "Send another message" }).click()
    await expect(page.getByRole("textbox", { name: "Name", exact: true })).toBeFocused()
    await expect(page.getByRole("textbox", { name: "Project details", exact: true })).toHaveValue("")
    expect(inbox[1].text).toContain("Renovate kitchen cabinets")
  } finally {
    server.close()
    await db.work.delete({ where: { id: work.id } })
    await db.adminLogin.deleteMany({ where: { email } })
    await db.$disconnect()
  }
})

test("service areas group Virginia and Maryland towns on the site and in the footer", async ({ page }) => {
  for (const path of ["/", "/services", "/services/handyman", "/contact"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" })
    for (const section of ["main", "footer"]) {
      const areas = page.locator(`${section} dl`).filter({ hasText: "Maryland" })
      await expect(areas.locator("dt")).toHaveText(["Northern Virginia", "Maryland", "Washington, DC"])
      await expect(areas.locator("dd")).toContainText([
        /Fairfax.*Alexandria/,
        /Fort Washington.*Oxon Hill/,
        "Citywide"
      ])
    }
  }
  await expect(page.getByRole("link", { name: "View service map" })).toHaveAttribute(
    "href",
    "/contact#service-area"
  )
  await expect(page.locator("iframe#service-area")).toHaveAttribute(
    "title",
    /Northern Virginia, Maryland, and Washington, DC/
  )
})

test("service pages have distinct search titles, canonical links and WhatsApp estimate drafts", async ({
  page
}) => {
  await page.goto("/")
  await expect(page).toHaveTitle(
    "Home Remodeling & Commercial Construction in Northern Virginia, Maryland, and Washington, DC | CSB General Construction"
  )
  await expect(page.locator("header").getByRole("link", { name: "Chat on WhatsApp" })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/15715714201\?text=/
  )
  await expect(page.locator("#contact a[href^='tel:']")).toHaveAttribute("href", "tel:+15715714201")
  await page.setViewportSize({ width: 320, height: 800 })
  for (const slug of [
    "kitchen-remodeling",
    "bathroom-remodeling",
    "interior-remodeling",
    "commercial-construction",
    "handyman"
  ]) {
    const path = "/services/" + slug
    await page.goto(path)
    const heading = await page.locator("h1").innerText()
    await expect(page).toHaveTitle(heading + " | CSB General Construction")
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", new RegExp(path + "$"))
    const href = await page.locator("article a[href^='https://wa.me/']").first().getAttribute("href")
    const link = new URL(href!)
    expect(link.pathname).toBe("/15715714201")
    expect(link.searchParams.get("text")).toContain(slug.replace("-", " "))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
})
