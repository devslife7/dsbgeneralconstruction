"use client"
import { Mail, MessageSquare, Phone, Send, UserRound } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { ContactFormSchema, ContactFormTypes } from "@/lib/validators/contact"
import { sendContactEmail } from "@/actions/contact"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import Button from "@/components/ui/my-button"

const fields = [
  { name: "name", label: "Name", icon: UserRound, type: "text", placeholder: "Your full name" },
  { name: "email", label: "Email", icon: Mail, type: "email", placeholder: "Your email address" },
  { name: "phone", label: "Phone (optional)", icon: Phone, type: "tel", placeholder: "Your phone number" },
  {
    name: "message",
    label: "Message",
    icon: MessageSquare,
    type: "textarea",
    placeholder: "Tell us about your project"
  }
] as const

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
      <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2 xl:gap-x-6 xl:gap-y-3" disabled={isSubmitting}>
        {fields.map(({ name, label, icon: Icon, placeholder, type }) => {
          const error = errors[name]
          const props = {
            ...register(name),
            id: "contact-" + name,
            required: name !== "phone",
            placeholder,
            "aria-invalid": !!error,
            "aria-describedby": error ? "error-" + name : undefined,
            className:
              "rounded-lg border-[#c2c5cc] bg-white py-3 pl-12 text-zinc-700 placeholder:opacity-100 focus-visible:ring-primary-700 aria-[invalid=true]:border-destructive"
          }
          return (
            <div key={name} className={name === "name" || name === "message" ? "sm:col-span-2" : undefined}>
              <label htmlFor={props.id} className="mb-1 block font-semibold">
                {label}
                {props.required && <span aria-hidden="true"> *</span>}
              </label>
              <div className="relative">
                <Icon
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-3.5 size-5 text-zinc-500"
                  strokeWidth={1.75}
                />
                {type === "textarea" ? (
                  <Textarea {...props} rows={4} />
                ) : (
                  <Input
                    {...props}
                    className={props.className + " h-12"}
                    type={type}
                    autoComplete={name === "phone" ? "tel" : name}
                  />
                )}
              </div>
              {error && (
                <span id={"error-" + name} className="mt-1 block text-sm text-destructive" role="alert">
                  {error.message}
                </span>
              )}
            </div>
          )
        })}
      </fieldset>
      <Button
        type="submit"
        responsive
        className="mt-6 min-h-14 gap-3 rounded-lg text-xl font-bold hover:bg-primary/90 focus-visible:ring-primary-700"
        disabled={isSubmitting}
      >
        <Send aria-hidden="true" className="size-6" strokeWidth={1.75} />
        {isSubmitting ? "Sending…" : "Send Message"}
      </Button>
      <p role="status" className="mt-3 empty:hidden">
        {status}
      </p>
    </form>
  )
}
