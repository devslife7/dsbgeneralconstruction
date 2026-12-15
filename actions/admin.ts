"use server"
import { randomInt } from "node:crypto"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { business } from "@/lib/site"
import { prisma } from "@/lib/db"
import {
  challengeCookie,
  codeSeconds,
  hash,
  sessionCookie,
  sessionSeconds,
  token,
  withinLimit,
  writeCookie
} from "@/lib/auth"
import { mailOwner, owner } from "@/lib/mail"

function challengeDigest(challenge: string, code: string) {
  return hash(challenge) + "." + hash(challenge + code)
}

export async function requestCode(address: string) {
  const challenge = token()
  const email = owner()
  if (!email || typeof address !== "string" || address.trim().toLowerCase() !== email) {
    await writeCookie(challengeCookie, challenge, codeSeconds)
    return
  }
  try {
    if (!(await withinLimit("otp", 5))) return
    const code = randomInt(10000000, 100000000).toString()
    const digest = challengeDigest(challenge, code)
    const issued = await prisma.$executeRaw`
      INSERT INTO "AdminLogin" ("email","digest","requestedAt") VALUES (${email},${digest},(CURRENT_TIMESTAMP AT TIME ZONE 'UTC'))
      ON CONFLICT ("email") DO UPDATE SET digest=EXCLUDED.digest, "requestedAt"=(CURRENT_TIMESTAMP AT TIME ZONE 'UTC'), attempts=0
      WHERE "AdminLogin"."requestedAt" <= (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')-interval '60 seconds'`
    if (!issued) return
    await mailOwner(
      `${business.name} admin sign-in code`,
      "Your one-time code is " +
        code +
        ". It expires in 10 minutes. Enter it in the browser where you requested it. Ignore this email if you did not request access."
    )
    await writeCookie(challengeCookie, challenge, codeSeconds)
  } catch {
    // Return the same response for unknown addresses, throttling and mail failures.
    console.error("Admin code delivery unavailable")
  }
}

export async function verifyCode(code: string) {
  const jar = await cookies()
  const challenge = jar.get(challengeCookie)?.value
  const email = owner()
  if (!email || !challenge || typeof code !== "string" || !/^\d{8}$/.test(code)) return false
  const session = token()
  // Consume the challenge under the row lock so only one concurrent request can win.
  const valid = await prisma.$transaction(async tx => {
    const where = {
      email,
      attempts: { lt: 5 },
      requestedAt: { gt: new Date(Date.now() - codeSeconds * 1000) },
      // Requests from unrelated browsers must not consume the owner's attempts.
      digest: { startsWith: hash(challenge) + "." }
    }
    const result = await tx.adminLogin.updateMany({
      where: { ...where, digest: challengeDigest(challenge, code) },
      data: {
        sessionHash: hash(session),
        sessionUntil: new Date(Date.now() + sessionSeconds * 1000),
        digest: ""
      }
    })
    if (!result.count) await tx.adminLogin.updateMany({ where, data: { attempts: { increment: 1 } } })
    return result.count === 1
  })
  if (!valid) return false
  jar.delete(challengeCookie)
  await writeCookie(sessionCookie, session, sessionSeconds)
  return true
}

export async function signOut() {
  const jar = await cookies()
  const value = jar.get(sessionCookie)?.value
  if (value)
    await prisma.adminLogin.updateMany({
      where: { sessionHash: hash(value) },
      data: { sessionHash: null, sessionUntil: null }
    })
  jar.delete(sessionCookie)
  jar.delete(challengeCookie)
  redirect("/admin")
}
