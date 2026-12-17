import "server-only"
import { Resend, type Attachment } from "resend"
import { z } from "zod"

const mailbox = z.string().trim().email().toLowerCase()

export function adminEmails() {
  const addresses = [process.env.CONTACT_EMAIL, ...(process.env.ADMIN_EMAILS ?? "").split(",")]
  return addresses.flatMap(address => {
    const email = mailbox.safeParse(address)
    return email.success ? [email.data] : []
  })
}

type MailBody = { text: string; html?: string; attachments?: Attachment[] }

export async function mailOwner(subject: string, body: MailBody, replyTo: string) {
  const from = process.env.CONTACT_FROM_EMAIL || process.env.RESEND_FROM_EMAIL
  const owner = mailbox.parse(process.env.CONTACT_EMAIL)
  const copy = mailbox.safeParse(process.env.CONTACT_BCC_EMAIL)
  const bcc = copy.success && copy.data !== owner ? copy.data : undefined
  return sendMail(owner, subject, { ...body, bcc }, replyTo, from)
}

export async function sendMail(
  to: string,
  subject: string,
  body: MailBody & { bcc?: string },
  replyTo?: string,
  from = process.env.RESEND_FROM_EMAIL
) {
  const key = process.env.RESEND_API_KEY
  if (!to || !from || !key) throw Error("Email is not configured")
  const { data, error } = await new Resend(key).emails.send({ ...body, from, to, subject, replyTo })
  if (error || !data?.id) throw Error("Email delivery failed")
}
