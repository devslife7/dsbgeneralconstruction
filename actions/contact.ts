"use server"
import { ContactFormSchema } from "@/lib/validators/contact"
import { mailOwner } from "@/lib/mail"
import { withinLimit } from "@/lib/auth"
import { contactEmail } from "@/lib/contact-email"
import { verifyContactToken } from "@/lib/turnstile"

export async function sendContactEmail(data: unknown, token?: unknown) {
  const parsed = ContactFormSchema.safeParse(data)
  if (!parsed.success) return { success: false, message: "Please check your contact details and message." }
  try {
    if (!(await verifyContactToken(token)))
      return { success: false, message: "Verification failed. Please complete the check and try again." }
    if (!(await withinLimit("contact", 20)))
      return { success: false, message: "Please try again in 10 minutes." }
    const { subject, ...body } = await contactEmail(parsed.data)
    await mailOwner(subject, body, parsed.data.email)
    return { success: true, message: "Thank you. We received your project inquiry." }
  } catch {
    return { success: false, message: "We couldn’t send your message. Please try again later." }
  }
}
