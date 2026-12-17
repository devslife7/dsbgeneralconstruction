"use client"
import { CircleCheck, Send } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRef, useState } from "react"
import { ContactFormSchema, ContactFormTypes } from "@/lib/validators/contact"
import { sendContactEmail } from "@/actions/contact"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import Button from "@/components/ui/my-button"
import ContactVerification from "./ContactVerification"

const fields = [
  { name: "name", label: "Name", type: "text", placeholder: "Your full name" },
  { name: "email", label: "Email", type: "email", placeholder: "Your email address" },
  { name: "phone", label: "Phone (optional)", type: "tel", placeholder: "Your phone number" },
  {
    name: "message",
    label: "Message",
    type: "textarea",
    placeholder: "Tell us about your project"
  }
] as const

export default function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting }
  } = useForm<ContactFormTypes>({ resolver: zodResolver(ContactFormSchema) })
  const [status, setStatus] = useState<{ success: boolean; message: string } | null>(null)
  const [token, setToken] = useState("")
  const verification = useRef<{ reset: () => void }>(null)

  async function submitInquiry(values: ContactFormTypes) {
    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !token) {
      setStatus({ success: false, message: "Please complete the verification before sending." })
      return
    }
    setStatus(null)
    const result = await sendContactEmail(values, token).catch(() => ({
      success: false,
      message: "Unable to send. Please try again later."
    }))
    setStatus(result)
    setToken("")
    // Failed submissions need a fresh token. Success unmounts the widget.
    if (result.success) reset()
    else verification.current?.reset()
  }

  if (status?.success) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-8 text-center sm:p-10">
        <div role="status" tabIndex={-1} ref={element => element?.focus()}>
          <CircleCheck
            aria-hidden="true"
            className="mx-auto mb-3 size-12 text-emerald-700"
            strokeWidth={1.75}
          />
          <p className="text-xl font-semibold text-gray-800 sm:text-2xl">Thanks for reaching out!</p>
          <p className="mx-auto mt-2 max-w-md text-gray-700">{status.message}</p>
        </div>
        <button
          type="button"
          className="mt-4 min-h-11 font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
          onClick={() => {
            setStatus(null)
            requestAnimationFrame(() => setFocus("name"))
          }}
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={event => handleSubmit(submitInquiry)(event)}>
      <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2 xl:gap-x-6 xl:gap-y-3" disabled={isSubmitting}>
        {fields.map(({ name, label, placeholder, type }) => {
          const error = errors[name]
          const props = {
            ...register(name),
            id: "contact-" + name,
            required: name !== "phone",
            placeholder,
            "aria-invalid": !!error,
            "aria-describedby": error ? "error-" + name : undefined,
            className:
              "rounded-lg border-[#c2c5cc] bg-white py-3 text-zinc-700 placeholder:opacity-100 focus-visible:ring-primary-700 aria-[invalid=true]:border-destructive"
          }
          return (
            <div key={name} className={name === "name" || name === "message" ? "sm:col-span-2" : undefined}>
              <label htmlFor={props.id} className="mb-1 block font-semibold">
                {label}
                {props.required && <span aria-hidden="true"> *</span>}
              </label>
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
              {error && (
                <span id={"error-" + name} className="mt-1 block text-sm text-destructive" role="alert">
                  {error.message}
                </span>
              )}
            </div>
          )
        })}
      </fieldset>
      <ContactVerification ref={verification} onToken={setToken} />
      <Button
        type="submit"
        responsive
        className="mt-6 min-h-14 gap-3 rounded-lg text-xl font-bold hover:bg-primary/90 focus-visible:ring-primary-700"
        disabled={isSubmitting}
      >
        <Send aria-hidden="true" className="size-6" strokeWidth={1.75} />
        {isSubmitting ? "Sending…" : "Send Message"}
      </Button>
      <p role="status" className="mt-3 text-destructive empty:hidden">
        {status?.message}
      </p>
    </form>
  )
}
