import "server-only"
import { Resend } from "resend"
import { z } from "zod"

export function owner() {
  const email = z.string().trim().email().safeParse(process.env.CONTACT_EMAIL)
  return email.success ? email.data.toLowerCase() : null
}

export async function mailOwner(subject: string, text: string, replyTo?: string) {
  const to = owner()
  const from = process.env.RESEND_FROM_EMAIL
  const key = process.env.RESEND_API_KEY
  if (!to || !from || !key) throw Error("Email is not configured")
  const { data, error } = await new Resend(key).emails.send({ from, to, subject, text, replyTo })
  if (error || !data?.id) throw Error("Email delivery failed")
}
