import "server-only"
import { cache } from "react"
import { cookies } from "next/headers"
import { createHash, randomBytes } from "node:crypto"
import { prisma } from "./db"
import { adminEmails } from "./mail"

export const sessionCookie = "dsb-session"
export const challengeCookie = "dsb-challenge"
export const sessionSeconds = 14 * 24 * 60 * 60
export const codeSeconds = 10 * 60
export const token = () => randomBytes(32).toString("hex")
export const hash = (value: string) => createHash("sha256").update(value).digest("hex")

export async function writeCookie(name: string, value: string, maxAge: number) {
  const jar = await cookies()
  jar.set(name, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge
  })
}

export const isAdmin = cache(async () => {
  const emails = adminEmails()
  const value = (await cookies()).get(sessionCookie)?.value
  if (!emails.length || !value) return false
  const session = await prisma.adminLogin.findFirst({
    where: { email: { in: emails }, sessionHash: hash(value), sessionUntil: { gt: new Date() } },
    select: { email: true }
  })
  return !!session
})

export async function requireAdmin() {
  if (!(await isAdmin())) throw Error("Sign in required")
}

// A shared database counter also limits bursts across serverless instances.
export async function withinLimit(key: "contact" | "review" | "otp", max: number) {
  const [row] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "SubmissionLimit" ("key","count","expires")
    VALUES (${key},1,(CURRENT_TIMESTAMP AT TIME ZONE 'UTC')+interval '10 minutes')
    ON CONFLICT ("key") DO UPDATE SET
      "count"=CASE WHEN "SubmissionLimit".expires<=(CURRENT_TIMESTAMP AT TIME ZONE 'UTC') THEN 1 ELSE "SubmissionLimit".count+1 END,
      "expires"=CASE WHEN "SubmissionLimit".expires<=(CURRENT_TIMESTAMP AT TIME ZONE 'UTC') THEN (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')+interval '10 minutes' ELSE "SubmissionLimit".expires END
    RETURNING "count"`
  return row.count <= max
}
