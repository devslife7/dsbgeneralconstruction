import { beforeAll, beforeEach, afterAll, it, expect, vi, describe } from "vitest"
import { PrismaClient } from "@prisma/client"
import { head, del } from "@vercel/blob"
import { getPayloadFromClientToken } from "@vercel/blob/client"
import { hostname } from "@/lib/data/blob.json"
vi.mock("@vercel/blob", () => ({ head: vi.fn(), del: vi.fn() }))
import { requestCode, verifyCode, signOut } from "@/actions/admin"
import { adminEmail } from "@/lib/admin-email"
import { adminEmails } from "@/lib/mail"
import { addReview, deleteReview, removeComment } from "@/actions/review"
import {
  addWork,
  updateWork,
  removeWork,
  setPublished,
  addGalleryPhotos,
  setGalleryVisibility
} from "@/actions/work"
import { gallery } from "@/lib/gallery"
import { authorizeUpload } from "@/actions/blob"
import { sendContactEmail } from "@/actions/contact"
import { verifyContactToken } from "@/lib/turnstile"
import { contactEmail } from "@/lib/contact-email"
import * as auth from "@/lib/auth"
import { isAdmin, challengeCookie, sessionCookie } from "@/lib/auth"
import { checkMedia, objectKey } from "@/lib/storage"
import { UploadSchema, WorkSchemaServer } from "@/lib/validators/work"
import { project, portfolio } from "@/lib/portfolio"
import { prisma } from "@/lib/db"

const { jar, send } = vi.hoisted(() => ({ jar: new Map<string, string>(), send: vi.fn() }))
vi.mock("server-only", () => ({}))
vi.mock("react", () => ({ cache: (fn: unknown) => fn }))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("next/navigation", () => ({ redirect: vi.fn() }))
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-vercel-forwarded-for": "192.0.2.1" }),
  cookies: () => ({
    get: (name: string) => ({ value: jar.get(name) }),
    set: (key: string, value: string) => jar.set(key, value),
    delete: (key: string) => jar.delete(key)
  })
}))
vi.mock("resend", () => ({
  Resend: class {
    emails = { send }
  }
}))
vi.mock("@/lib/db", () => ({
  prisma: new PrismaClient({
    datasources: { db: { url: process.env.TEST_DATABASE_URL || "postgresql://localhost:1/dsb_test" } }
  })
}))

it("rejects every privileged action without a session", async () => {
  for (const action of [
    () => addWork({}),
    () => updateWork({}),
    () => removeWork(1),
    () => setPublished(1, true),
    () => addGalleryPhotos(1, []),
    () => setGalleryVisibility(1, "/projects/test.webp", false),
    () => removeComment(1),
    () => deleteReview(1),
    () => authorizeUpload("image/jpeg", 150)
  ])
    await expect(action()).rejects.toThrow("Sign in required")
})
it("rejects foreign file URLs and malformed form submissions", async () => {
  expect(() => objectKey("https://example.org/anything")).toThrow()
  expect((await sendContactEmail({})).success).toBe(false)
  expect((await addReview({ name: "a", rating: 5.5 })).status).toBe(400)
})
it.each([
  ["image/jpeg", 10_000_000],
  ["video/mp4", 50_000_000],
  ["video/quicktime", 50_000_000],
  ["video/webm", 50_000_000]
] as const)("enforces the %s limit before upload and when saving", async (type, limit) => {
  const admin = vi.spyOn(auth, "requireAdmin").mockResolvedValue(undefined)
  try {
    const { token, pathname } = await authorizeUpload(type, limit)
    expect(getPayloadFromClientToken(token)).toMatchObject({ maximumSizeInBytes: limit })
    const url = "https://" + hostname + "/" + pathname
    for (const size of [0, limit, limit + 1]) {
      const file = new File([], "upload", { type })
      Object.defineProperty(file, "size", { value: size })
      expect(UploadSchema.safeParse([file]).success).toBe(size === limit)
      vi.mocked(head).mockResolvedValueOnce({ url, size, contentType: type } as Awaited<ReturnType<typeof head>>)
      if (size === limit) await expect(checkMedia(url)).resolves.toBe(type)
      else {
        await expect(authorizeUpload(type, size)).rejects.toThrow("Invalid file")
        await expect(checkMedia(url)).rejects.toThrow("Invalid project media")
      }
    }
  } finally {
    admin.mockRestore()
  }
})

it("allows 15 photos and videos combined per project", () => {
  const files = Array.from({ length: 15 }, (_, i) => `https://example.org/${i}.${i % 2 ? "jpg" : "mp4"}`)
  expect(WorkSchemaServer.shape.files.safeParse(files).success).toBe(true)
  expect(WorkSchemaServer.shape.files.safeParse([...files, "https://example.org/extra.mp4"]).success).toBe(false)
})
it("allows the owner and valid additional admin addresses", () => {
  vi.stubEnv("ADMIN_EMAILS", " Admin@dsb.example, invalid, , other@dsb.example")
  try {
    expect(adminEmails()).toEqual(["owner@dsb.example", "admin@dsb.example", "other@dsb.example"])
  } finally {
    vi.unstubAllEnvs()
  }
})
it("does not send codes to addresses outside the allowlist", async () => {
  await requestCode("somebody@dsb.example")
  expect(send).not.toHaveBeenCalled()
  expect(jar.has(sessionCookie)).toBe(false)
})
it("includes the same selectable sign-in code and expiry in HTML and plain text", async () => {
  const { text, html, attachments } = await adminEmail("624803", 10)
  expect(text).toContain("624803")
  expect(text).toContain("10 minutes")
  expect(html).toContain(">624803</p>")
  expect(html).toContain("10 minutes")
  expect(html).toContain("browser where you requested it")
  expect(attachments).toHaveLength(2)
  for (const image of attachments!) {
    expect(html).toContain(`src="cid:${image.contentId}"`)
    expect(image.content.length).toBeGreaterThan(0)
  }
})
it("escapes customer input and formats the phone and message for email", async () => {
  const { html, text, subject } = await contactEmail({
    name: "Taylor & Jo\r\nSmith",
    email: "tay+jo@example.org",
    message: "New <kitchen>\nSecond line",
    phone: "(571) 555-0101"
  })
  expect(subject).toBe("New project inquiry from Taylor & Jo Smith")
  expect(html).toContain("Taylor &amp; Jo")
  expect(html).toContain("New &lt;kitchen&gt;<br>Second line")
  expect(html).toContain("tel:5715550101")
  expect(html).toContain("mailto:tay%2Bjo@example.org")
  expect(text).toContain("Phone: (571) 555-0101")
})

it("requires a fresh contact token for an approved hostname and fails closed on Vercel", async () => {
  const verify = vi.fn()
  vi.stubGlobal("fetch", verify)
  vi.stubEnv("VERCEL", "1")
  vi.stubEnv("TURNSTILE_SECRET_KEY", "")
  try {
    expect(await verifyContactToken("missing-config")).toBe(false)
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test-secret")
    vi.stubEnv("TURNSTILE_HOSTNAMES", "")
    expect(await verifyContactToken("missing-hosts")).toBe(false)
    vi.stubEnv("TURNSTILE_HOSTNAMES", "csbgeneralconstruction.com, www.csbgeneralconstruction.com")
    expect(await verifyContactToken("")).toBe(false)
    expect(await verifyContactToken("a".repeat(2049))).toBe(false)
    expect(verify).not.toHaveBeenCalled()
    verify.mockRejectedValueOnce(new Error("timeout"))
    expect(await verifyContactToken("timeout")).toBe(false)
    verify.mockResolvedValueOnce(new Response("unavailable", { status: 503 }))
    expect(await verifyContactToken("unavailable")).toBe(false)
    verify.mockResolvedValueOnce(new Response("not json"))
    expect(await verifyContactToken("malformed")).toBe(false)
    const valid = { success: true, hostname: "www.csbgeneralconstruction.com", action: "contact" }
    for (const result of [
      { ...valid, hostname: "example.org" },
      { ...valid, action: "login" },
      { success: false }
    ]) {
      verify.mockResolvedValueOnce(Response.json(result))
      expect(await verifyContactToken("invalid")).toBe(false)
    }
    verify.mockResolvedValueOnce(Response.json(valid))
    expect(await verifyContactToken("fresh")).toBe(true)
    expect(verify.mock.calls.at(-1)?.[1].body.get("response")).toBe("fresh")
    expect(verify.mock.calls.at(-1)?.[1].body.get("remoteip")).toBe("192.0.2.1")
  } finally {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
})

it("only sends a contact inquiry after Turnstile accepts its token", async () => {
  const details = { name: "Alex", email: "alex@example.org", message: "Kitchen estimate" }
  const limit = vi.spyOn(auth, "withinLimit").mockResolvedValue(true)
  const verify = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ success: true, hostname: "example.org", action: "contact" }))
    .mockResolvedValueOnce(Response.json({ success: false, "error-codes": ["timeout-or-duplicate"] }))
  vi.stubGlobal("fetch", verify)
  vi.stubEnv("TURNSTILE_SECRET_KEY", "test-secret")
  vi.stubEnv("TURNSTILE_HOSTNAMES", "example.org")
  vi.stubEnv("CONTACT_BCC_EMAIL", "copy@dsb.example")
  send.mockReset().mockResolvedValue({ data: { id: "fake" } })
  try {
    expect((await sendContactEmail(details)).success).toBe(false)
    expect(verify).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()
    expect((await sendContactEmail(details, "fresh")).success).toBe(true)
    expect(verify.mock.calls[0][1].body.get("response")).toBe("fresh")
    expect((await sendContactEmail(details, "fresh")).success).toBe(false)
    expect(limit).toHaveBeenCalledOnce()
    expect(send).toHaveBeenCalledOnce()
    expect(send.mock.calls[0][0]).toMatchObject({
      to: "owner@dsb.example",
      bcc: "copy@dsb.example",
      replyTo: details.email
    })
  } finally {
    limit.mockRestore()
    send.mockReset()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
})

describe.skipIf(!process.env.TEST_DATABASE_URL)("isolated PostgreSQL", () => {
  const owner = "owner@dsb.example"
  const additional = "admin@dsb.example"
  beforeAll(() => {
    const url = new URL(process.env.TEST_DATABASE_URL!)
    if (!["localhost", "127.0.0.1"].includes(url.hostname) || url.pathname !== "/dsb_test" || url.search)
      throw Error("Use only a local dsb_test database")
  })
  beforeEach(async () => {
    jar.clear()
    send.mockReset().mockResolvedValue({ data: { id: "fake" } })
    await prisma.adminLogin.deleteMany({ where: { email: { in: [owner, additional] } } })
    await prisma.submissionLimit.deleteMany()
  })
  afterAll(async () => {
    await prisma.$disconnect()
  })
  async function issue() {
    await requestCode(owner.toUpperCase())
    expect(send).toHaveBeenCalledOnce()
    const { text, html, attachments } = send.mock.calls[0][0]
    const code = text.match(/\b\d{6}\b/)[0]
    expect(html).toContain(`>${code}</p>`)
    expect(attachments).toHaveLength(2)
    return code
  }
  it("delivers codes separately and revokes access when an admin is removed", async () => {
    vi.stubEnv("ADMIN_EMAILS", additional)
    vi.stubEnv("CONTACT_BCC_EMAIL", "copy@dsb.example")
    try {
      const ownerCode = await issue()
      const ownerChallenge = jar.get(challengeCookie)!
      await requestCode(` ${additional.toUpperCase()} `)
      expect(send.mock.calls.map(([mail]) => mail.to)).toEqual([owner, additional])
      for (const [mail] of send.mock.calls) expect(mail.bcc).toBeUndefined()
      const code = send.mock.calls[1][0].text.match(/\b\d{6}\b/)[0]
      vi.stubEnv("ADMIN_EMAILS", "")
      expect(await verifyCode(code)).toBe(false)
      vi.stubEnv("ADMIN_EMAILS", additional)
      expect(await verifyCode(code)).toBe(true)
      expect(await isAdmin()).toBe(true)
      vi.stubEnv("ADMIN_EMAILS", "")
      expect(await isAdmin()).toBe(false)
      jar.set(challengeCookie, ownerChallenge)
      expect(await verifyCode(ownerCode)).toBe(true)
      expect(await isAdmin()).toBe(true)
    } finally {
      vi.unstubAllEnvs()
    }
  })
  it("accepts only six-digit codes", async () => {
    const code = await issue()
    for (const invalid of ["12345", "12345678", "12345a"]) {
      expect(await verifyCode(invalid)).toBe(false)
    }
    const login = await prisma.adminLogin.findUniqueOrThrow({ where: { email: owner } })
    expect(login.attempts).toBe(0)
    expect(await verifyCode(code)).toBe(true)
  })
  it("enforces browser binding, cooldown, one use, logout and session revocation", async () => {
    const code = await issue()
    await requestCode(owner)
    expect(send).toHaveBeenCalledOnce()
    const challenge = jar.get(challengeCookie)!
    jar.set(challengeCookie, "other")
    for (let i = 0; i < 5; i++) expect(await verifyCode(code)).toBe(false)
    expect(await verifyCode(code)).toBe(false)
    jar.set(challengeCookie, challenge)
    expect(await verifyCode(code)).toBe(true)
    jar.set(challengeCookie, challenge)
    expect(await verifyCode(code)).toBe(false)
    expect(await isAdmin()).toBe(true)
    const old = jar.get(sessionCookie)!
    await signOut()
    jar.set(sessionCookie, old)
    expect(await isAdmin()).toBe(false)
  })
  it("expires the session exactly 14 days after sign-in even with recent activity", async () => {
    const code = await issue()
    vi.useFakeTimers({ toFake: ["Date"] })
    try {
      expect(await verifyCode(code)).toBe(true)
      const expiry = Date.now() + 14 * 24 * 60 * 60 * 1000
      vi.setSystemTime(expiry - 1)
      expect(await isAdmin()).toBe(true)
      vi.setSystemTime(expiry)
      expect(await isAdmin()).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })
  it("locks after five incorrect codes", async () => {
    const code = await issue()
    for (let i = 0; i < 5; i++) expect(await verifyCode("000000")).toBe(false)
    expect(await verifyCode(code)).toBe(false)
  })
  it("expires codes", async () => {
    const code = await issue()
    await prisma.adminLogin.update({ where: { email: owner }, data: { requestedAt: new Date(0) } })
    expect(await verifyCode(code)).toBe(false)
  })
  it("delivers verified HTML and text to the owner only and handles provider rejection", async () => {
    vi.stubEnv("CONTACT_BCC_EMAIL", "")
    const details = { name: "Alex", email: "alex@example.org", message: "Estimate for <b>kitchen</b>" }
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret")
    vi.stubEnv("TURNSTILE_HOSTNAMES", "csbgeneralconstruction.com")
    vi.stubEnv("CONTACT_FROM_EMAIL", "CSB <inquiries@dsb.example>")
    const verify = vi.fn(async () =>
      Response.json({ success: true, hostname: "csbgeneralconstruction.com", action: "contact" })
    )
    vi.stubGlobal("fetch", verify)
    try {
      expect((await sendContactEmail(details)).success).toBe(false)
      expect(send).not.toHaveBeenCalled()
      expect(await prisma.submissionLimit.count()).toBe(0)
      expect((await sendContactEmail(details, "verified")).success).toBe(true)
      expect(send.mock.calls[0][0]).toMatchObject({
        to: owner,
        from: "CSB <inquiries@dsb.example>",
        replyTo: details.email,
        text: expect.stringContaining(details.message)
      })
      expect(send.mock.calls[0][0].bcc).toBeUndefined()
      expect(send.mock.calls[0][0].html).toContain("&lt;b&gt;kitchen&lt;/b&gt;")
      expect(send.mock.calls[0][0].attachments[0].contentId).toBe("csb-header")
      verify.mockResolvedValueOnce(Response.json({ success: false, "error-codes": ["timeout-or-duplicate"] }))
      expect((await sendContactEmail(details, "verified")).success).toBe(false)
      expect(send).toHaveBeenCalledOnce()
      expect(await prisma.submissionLimit.findUnique({ where: { key: "contact" } })).toMatchObject({
        count: 1
      })
      send.mockResolvedValueOnce({ error: { message: "failed" } })
      expect((await sendContactEmail(details, "another")).success).toBe(false)
    } finally {
      vi.unstubAllGlobals()
      vi.unstubAllEnvs()
    }
  })
  it("keeps gallery visibility separate from project media and follows publication order", async () => {
    expect(await verifyCode(await issue())).toBe(true)
    const first = "/projects/sage-kitchen-1.webp"
    const second = "/projects/sage-kitchen-2.webp"
    const video = "https://" + hostname + "/uploads/" + crypto.randomUUID() + ".mp4"
    const older = await prisma.work.create({ data: { title: "Older", published: true, files: [first] } })
    const files = [second, video, first]
    const { id } = await prisma.work.create({ data: { title: "Newer", published: true, files } })
    const sources = async () =>
      (await gallery()).photos.filter(p => p.workId === id || p.workId === older.id).map(p => p.src)
    try {
      expect(await sources()).toEqual([second, first, first])
      await expect(setGalleryVisibility(older.id, second, false)).rejects.toThrow()
      await expect(setGalleryVisibility(id, video, false)).rejects.toThrow()
      await expect(addGalleryPhotos(id, [video])).rejects.toThrow()
      await setGalleryVisibility(id, first, false)
      expect(await sources()).toEqual([second, first])
      expect((await gallery(true)).photos).toContainEqual(
        expect.objectContaining({ workId: id, src: first, excluded: true })
      )
      expect((await prisma.work.findUniqueOrThrow({ where: { id } })).files).toEqual(files)
      await setGalleryVisibility(id, first, true)
      expect(await sources()).toEqual([second, first, first])
      await setPublished(id, false)
      expect(await sources()).toEqual([first])
      await expect(setGalleryVisibility(id, second, false)).rejects.toThrow()
      await expect(addGalleryPhotos(id, [second])).rejects.toThrow()
    } finally {
      await prisma.work.deleteMany({ where: { id: { in: [id, older.id] } } })
    }
  })
  it("replaces project media while preserving hidden files and reusable samples", async () => {
    expect(await verifyCode(await issue())).toBe(true)
    const base = "https://" + hostname + "/"
    const legacy = "https://example.org/archive.jpg"
    const sample = base + "samples/v1/kitchen-1.webp"
    const local = "/projects/sage-kitchen-1.webp"
    const files = [legacy, sample, local]
    const { id } = await prisma.work.create({ data: { title: "Original title", files } })
    const data = { id, title: "Updated title", description: "Project details" }
    const removedFiles = ["/samples/v1/kitchen-1.webp", local]
    const { pathname } = await authorizeUpload("image/png", 200)
    const added = base + pathname
    try {
      await expect(updateWork({ ...data, removedFiles })).rejects.toThrow()
      await expect(updateWork({ ...data, removedFiles: [legacy] })).rejects.toThrow()
      await expect(updateWork({ ...data, addedFiles: [base + "samples/v1/porch-1.webp"] })).rejects.toThrow()
      const tooMany = Array.from({ length: 14 }, () => base + "uploads/" + crypto.randomUUID() + ".png")
      await expect(updateWork({ ...data, addedFiles: tooMany })).rejects.toThrow("Invalid project media")
      vi.mocked(head).mockRejectedValueOnce(Error("Upload missing"))
      await expect(updateWork({ ...data, removedFiles, addedFiles: [added] })).rejects.toThrow(
        "Upload missing"
      )
      expect(await prisma.work.findUnique({ where: { id } })).toMatchObject({
        files,
        title: "Original title"
      })
      vi.mocked(head).mockResolvedValueOnce({ url: added, size: 200, contentType: "image/png" } as Awaited<
        ReturnType<typeof head>
      >)
      await updateWork({ ...data, removedFiles, addedFiles: [added] })
      expect(await prisma.work.findUnique({ where: { id } })).toMatchObject({ files: [legacy, added] })
      expect(await project(String(id), true)).toMatchObject({ files: [added], published: false })
      expect(del).not.toHaveBeenCalled()
    } finally {
      vi.mocked(head).mockReset()
      vi.mocked(del).mockReset()
      await prisma.work.delete({ where: { id } })
    }
  })
  it("signs uploads, validates object metadata and keeps ratings and publication state consistent", async () => {
    expect(await verifyCode(await issue())).toBe(true)
    await expect(authorizeUpload("text/html", 1)).rejects.toThrow()
    await expect(authorizeUpload("image/png", 10000001)).rejects.toThrow()
    const { token, pathname } = await authorizeUpload("image/png", 200)
    const payload = getPayloadFromClientToken(token)
    expect(payload).toMatchObject({
      pathname,
      maximumSizeInBytes: 200,
      allowedContentTypes: ["image/png"],
      allowOverwrite: false
    })
    expect(payload.validUntil).toBeLessThanOrEqual(Date.now() + 300000)
    const file = "https://" + hostname + "/" + pathname
    expect(objectKey(file)).toBe(pathname)
    expect(() => objectKey(file + "?other")).toThrow()
    expect(() => objectKey("https://other.public.blob.vercel-storage.com/" + pathname)).toThrow()
    expect(() => objectKey("https://" + hostname + "/samples/v1/fence-1.webp")).toThrow()
    vi.mocked(head).mockResolvedValue({ url: file, size: 200, contentType: "image/png" } as Awaited<
      ReturnType<typeof head>
    >)
    const data = { title: "Test kitchen", description: "Temporary integration test", files: [file] }
    try {
      expect((await addWork(data)).success).toBe(true)
      const { id } = await prisma.work.findFirstOrThrow({ where: { files: { has: file } } })
      await updateWork({ ...data, id, title: "Test remodel" })
      const review = { name: "Alex", comment: "Nice project", rating: 4, workId: id }
      expect((await addReview({ ...review, workId: 2147483647 })).status).toBe(404)
      await Promise.all([addReview(review), addReview({ ...review, rating: 5 })])
      const item = await project(String(id), false)
      expect(item).toMatchObject({ title: "Test remodel", ratingCount: 2, ratingAvg: 4.5 })
      await removeComment(item!.Reviews[0].id)
      expect(await project(String(id), false)).toMatchObject({
        ratingCount: 2,
        ratingAvg: 4.5,
        Reviews: [{ ...item!.Reviews[0], comment: "" }, item!.Reviews[1]]
      })
      await deleteReview(item!.Reviews[0].id)
      expect(await project(String(id), false)).toMatchObject({
        ratingCount: 1,
        ratingAvg: item!.Reviews[1].rating
      })
      await setPublished(id, false)
      expect(await project(String(id), false)).toBeNull()
      expect((await portfolio()).some(w => w.id === id)).toBe(false)
      expect((await addReview(review)).status).toBe(404)
      await removeWork(id)
      expect(head).toHaveBeenCalledWith(pathname)
      expect(del).toHaveBeenCalledWith([pathname])
      expect(await prisma.review.count({ where: { workId: id } })).toBe(0)
    } finally {
      vi.mocked(head).mockReset()
      vi.mocked(del).mockReset()
      await prisma.work.deleteMany({ where: { files: { has: file } } })
    }
  })
})

it("keeps preview details out of search and includes only published URLs on launch", async () => {
  const { default: sitemap } = await import("@/app/sitemap")
  const { default: robots } = await import("@/app/robots")
  const site = await import("@/lib/site")
  if (!site.indexable) {
    expect(await sitemap()).toEqual([])
    expect(robots().rules).toMatchObject({ disallow: "/" })
  }
  vi.resetModules()
  vi.stubEnv("VERCEL_ENV", "production")
  vi.stubEnv("DATABASE_URL", undefined)
  vi.stubEnv("PUBLIC_EMAIL", "site@example.org")
  vi.stubEnv("SITE_URL", "https://www.example.org")
  const { default: liveRobots } = await import("@/app/robots")
  expect(liveRobots().sitemap).toBe("https://www.example.org/sitemap.xml")
  vi.doMock("@/lib/portfolio", () => ({
    portfolio: async () => [
      { id: 1, slug: "sage-kitchen", files: ["/projects/sage-kitchen-1.webp", "/uploads/video.mp4"] },
      { id: 2, slug: "sample-kitchen", files: [] },
      { id: 3, slug: "illustration", files: ["/samples/v1/kitchen-1.webp"] }
    ],
    workPath: (p: { slug: string }) => "/work/" + p.slug
  }))
  const { default: liveMap } = await import("@/app/sitemap")
  const entries = await liveMap()
  const urls = entries.map(s => s.url)
  expect(entries.find(s => s.url.endsWith("/work/sage-kitchen"))?.images).toEqual([
    "https://www.example.org/projects/sage-kitchen-1.webp"
  ])
  for (const slug of ["kitchen-remodeling", "bathroom-remodeling", "interior-remodeling", "handyman"]) {
    expect(urls).toContain("https://www.example.org/services/" + slug)
  }
  expect(new Set(urls).size).toBe(urls.length)
  expect(urls).toContain("https://www.example.org/gallery")
  expect(urls).toContain("https://www.example.org/work/sage-kitchen")
  expect(urls.filter(url => url.includes("/work/"))).toHaveLength(1)
  expect(urls.some(url => url.includes("admin"))).toBe(false)
  vi.resetModules()
  vi.stubEnv("VERCEL_ENV", "preview")
  expect((await import("@/lib/site")).indexable).toBe(false)
  vi.resetModules()
  vi.stubEnv("VERCEL_ENV", "production")
  vi.stubEnv("SITE_URL", "")
  vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "csbgeneralconstruction.com")
  const production = await import("@/lib/site")
  expect(production.indexable).toBe(true)
  expect(production.business.whatsapp).toBe("https://wa.me/15715714201")
  vi.doUnmock("@/lib/portfolio")
  vi.unstubAllEnvs()
})
