"use client"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { ContactFormSchema, ContactFormTypes } from "@/lib/validators/contact"
import { sendContactEmail } from "@/actions/contact"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import Button from "@/components/ui/my-button"

export default function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ContactFormTypes>({ resolver: zodResolver(ContactFormSchema) })
  const [status, setStatus] = useState("")
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async values => {
        setStatus("")
        try {
          const result = await sendContactEmail(values)
          setStatus(result.message)
          if (result.success) reset()
        } catch {
          setStatus("Unable to send. Please try again later.")
        }
      })}
    >
      <fieldset className="space-y-4" disabled={isSubmitting}>
        {(["name", "email", "phone", "message"] as const).map((field, i) => (
          <div key={field}>
            {field === "message" ? (
              <Textarea
                rows={5}
                aria-label="Project details"
                placeholder="Message*"
                required
                {...register(field)}
              />
            ) : (
              <Input
                type={["text", "email", "tel"][i]}
                autoComplete={["name", "email", "tel"][i]}
                aria-label={["Name", "Email", "Phone"][i]}
                placeholder={["Name*", "Email*", "Phone (optional)"][i]}
                required={field !== "phone"}
                {...register(field)}
              />
            )}
            {errors[field] && (
              <span className="mt-1 block text-sm text-destructive" role="alert">
                {errors[field]?.message}
              </span>
            )}
          </div>
        ))}
      </fieldset>
      <Button type="submit" responsive className="mt-4 flex" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send"}
      </Button>
      <p role="status" className="mt-3 empty:hidden">
        {status}
      </p>
    </form>
  )
}
