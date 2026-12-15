"use server"
import { ContactFormSchema } from "@/lib/validators/contact"
import { mailOwner } from "@/lib/mail"
import { withinLimit } from "@/lib/auth"

export async function sendContactEmail(data: unknown) {
  const parsed = ContactFormSchema.safeParse(data)
  if (!parsed.success) return { success: false, message: "Please check your contact details and message." }
  const { name, email, phone, message } = parsed.data
  try {
    if (!(await withinLimit("contact", 20)))
      return { success: false, message: "Please try again in 10 minutes." }
    await mailOwner("New project inquiry", [name, email, phone, "", message].join("\n"), email)
    return { success: true, message: "Thank you. We received your project inquiry." }
  } catch {
    return { success: false, message: "We couldn’t send your message. Please try again later." }
  }
}
