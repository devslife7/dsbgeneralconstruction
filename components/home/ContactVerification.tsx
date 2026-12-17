"use client"

import Script from "next/script"
import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react"

type Turnstile = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string
      action: string
      size: "compact" | "flexible"
      theme: "light"
      callback: (token: string) => void
      "expired-callback": () => void
      "error-callback": () => void
    }
  ) => string
  reset: (id: string) => void
  remove: (id: string) => void
}

export default function ContactVerification({
  onToken,
  ref
}: {
  onToken: (token: string) => void
  ref: Ref<{ reset: () => void }>
}) {
  const container = useRef<HTMLDivElement>(null)
  const active = useRef<{ widget: Turnstile; id: string } | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

  useImperativeHandle(
    ref,
    () => ({
      reset() {
        const current = active.current
        if (current) current.widget.reset(current.id)
      }
    }),
    []
  )

  useEffect(() => {
    const widget = (window as Window & { turnstile?: Turnstile }).turnstile
    const element = container.current
    if (!ready || !widget || !element || !sitekey) return
    const id = widget.render(element, {
      sitekey,
      action: "contact",
      theme: "light",
      size: element.clientWidth < 300 ? "compact" : "flexible",
      callback: token => {
        setFailed(false)
        onToken(token)
      },
      "expired-callback": () => onToken(""),
      "error-callback": () => {
        onToken("")
        setFailed(true)
      }
    })
    active.current = { widget, id }
    return () => {
      active.current = null
      widget.remove(id)
    }
  }, [ready, sitekey, onToken])

  if (!sitekey) return null
  return (
    <div className="mt-5">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)}
        onError={() => setFailed(true)}
      />
      <div ref={container} />
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          Verification couldn’t load. Refresh the page or contact us by phone or email.
        </p>
      )}
    </div>
  )
}
