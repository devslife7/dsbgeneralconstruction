import "server-only"
import { Resend, type Attachment } from "resend"
import { z } from "zod"

export function owner() {
  const email = z.string().trim().email().safeParse(process.env.CONTACT_EMAIL)
  return email.success ? email.data.toLowerCase() : null
}

type MailBody = { text: string; html?: string; attachments?: Attachment[] }

export async function mailOwner(subject: string, body: string | MailBody, replyTo?: string) {
  const to = owner()
  const from = process.env.RESEND_FROM_EMAIL
  const key = process.env.RESEND_API_KEY
  if (!to || !from || !key) throw Error("Email is not configured")
  const message = typeof body === "string" ? { text: body } : body
  const { data, error } = await new Resend(key).emails.send({ ...message, from, to, subject, replyTo })
  if (error || !data?.id) throw Error("Email delivery failed")
}
