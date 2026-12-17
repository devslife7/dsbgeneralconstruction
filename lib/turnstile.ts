import "server-only"

import { headers } from "next/headers"

export async function verifyContactToken(token: unknown) {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim()
  if (!secret) {
    // Only the isolated browser suite uses a loopback inbox without credentials.
    return (
      !process.env.VERCEL &&
      !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
      !!process.env.TEST_DATABASE_URL &&
      process.env.TEST_DATABASE_URL === process.env.DATABASE_URL &&
      process.env.RESEND_BASE_URL === "http://127.0.0.1:54983"
    )
  }
  const allowedHosts = new Set(
    (process.env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map(host => host.trim())
      .filter(Boolean)
  )
  if (process.env.NODE_ENV === "production") {
    allowedHosts.delete("localhost")
    allowedHosts.delete("127.0.0.1")
    allowedHosts.delete("::1")
  }
  if (!allowedHosts.size || typeof token !== "string" || !token.trim() || token.length > 2048) return false
  try {
    const body = new URLSearchParams({ secret, response: token })
    const ip = (await headers()).get("x-vercel-forwarded-for")?.split(",")[0].trim()
    if (process.env.VERCEL && ip) body.set("remoteip", ip)
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10000),
      cache: "no-store"
    })
    if (!response.ok) return false
    const result = await response.json()
    return result.success === true && result.action === "contact" && allowedHosts.has(result.hostname)
  } catch {
    return false
  }
}
