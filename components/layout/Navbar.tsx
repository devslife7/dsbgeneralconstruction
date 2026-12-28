"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { ShieldCheck } from "lucide-react"
import { navigationLinks } from "@/lib/data/navigationLinks"
import Icon from "@/components/ui/site-icon"
import BrandLink from "./BrandLink"

export default function Navbar({ admin, children }: { admin: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const path = usePathname()
  const home = path === "/"

  useEffect(() => {
    if (!open) return
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener("pointerdown", dismissOutside)
    return () => document.removeEventListener("pointerdown", dismissOutside)
  }, [open])

  const links = navigationLinks.map(({ href, label }) => {
    const active = path === href || path.startsWith(href + "/")
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setOpen(false)}
        aria-current={active ? "page" : undefined}
        className="block py-3 font-medium decoration-primary decoration-2 underline-offset-8 hover:underline aria-[current=page]:font-bold aria-[current=page]:underline lg:py-2"
      >
        {label}
      </Link>
    )
  })

  return (
    <header
      ref={header}
      className={`inset-x-0 top-0 z-20 text-white ${home ? "absolute" : "sticky navbar-sky"}`}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <nav aria-label="Main" className="my-container relative flex h-20 items-center gap-2 sm:gap-3 lg:h-24 lg:gap-6">
        <div className="mr-auto">
          <BrandLink header onClick={() => setOpen(false)} />
        </div>
        <div className="hidden items-center gap-6 lg:flex">{links}</div>
        <div className="flex items-center gap-4">
          {children}
          {admin && <Link href="/admin" aria-label="Signed in as admin" className="hidden items-center gap-1 text-sm font-semibold lg:flex"><ShieldCheck size={16} />Admin</Link>}
        </div>
        <button
          ref={toggle}
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="navigation"
          className="grid size-11 shrink-0 place-items-center rounded-md border border-white/35 text-2xl hover:bg-white/10 focus-visible:outline-current lg:hidden"
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
        <div
          id="navigation"
          hidden={!open}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-t-2 border-primary bg-custom-white px-5 py-2 text-foreground shadow-lg sm:left-auto sm:right-4 sm:w-72 lg:hidden"
        >
          {links}
          {admin && <Link href="/admin" aria-label="Signed in as admin" onClick={() => setOpen(false)} className="flex items-center gap-2 border-t py-3"><ShieldCheck size={16} />Admin</Link>}
        </div>
      </nav>
    </header>
  )
}
