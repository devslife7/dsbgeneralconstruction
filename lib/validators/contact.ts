import { z } from "zod"
export const ContactFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().max(254).email("Please enter a valid email address."),
  phone: z.string().trim().max(32).optional(),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters).").max(1000)
})
export type ContactFormTypes = z.infer<typeof ContactFormSchema>
