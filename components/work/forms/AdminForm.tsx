"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { requestCode, verifyCode } from "@/actions/admin"

export default function AdminForm() {
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  return (
    <form
      className="fields space-y-5"
      onSubmit={async e => {
        e.preventDefault()
        const value = String(new FormData(e.currentTarget).get("value"))
        setBusy(true)
        setError("")
        try {
          if (!sent) {
            await requestCode(value)
            setSent(true)
          } else if (await verifyCode(value)) {
            router.replace("/work")
            router.refresh()
          } else setError("Invalid or expired code. Try again or request a new one.")
        } catch {
          setError("Sign-in is unavailable. Try again later.")
        } finally {
          setBusy(false)
        }
      }}
    >
      {sent ? (
        <>
          <p role="status">
            If your email is authorized, enter the six-digit code in this browser within 10 minutes. Allow a
            minute before requesting another.
          </p>
          <label>
            One-time code
            <input
              key="code"
              required
              name="value"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
            />
          </label>
        </>
      ) : (
        <label>
          Admin email
          <input key="email" required type="email" name="value" autoComplete="email" />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="cta" disabled={busy}>
        {busy ? "Please wait…" : sent ? "Verify code" : "Email a sign-in code"}
      </button>
      {sent && (
        <button
          className="ml-4 underline"
          type="button"
          disabled={busy}
          onClick={() => {
            setSent(false)
            setError("")
          }}
        >
          Start over
        </button>
      )}
    </form>
  )
}
