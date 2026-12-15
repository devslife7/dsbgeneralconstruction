"use client"
import BrandLink from "./BrandLink"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { ShieldCheck } from "lucide-react"
import { navigationLinks } from "@/lib/data/navigationLinks"
import Icon from "@/components/ui/site-icon"
import { cn } from "@/lib/utils"

export default function Navbar({ admin, children }: { admin: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const path = usePathname()
  return (
    <>
      <div className="h-32" aria-hidden="true" />
      <header
        className="fixed inset-x-0 top-0 z-20 bg-custom-white"
        onKeyDown={e => {
          if (e.key === "Escape") setOpen(false)
        }}
      >
        <nav
          aria-label="Main"
          className="my-container relative grid h-32 grid-cols-[1fr_auto] content-center items-center gap-y-2 lg:flex"
        >
          <div className="lg:flex-1">
            <BrandLink onClick={() => setOpen(false)} />
            {admin && (
              <Link
                href="/admin"
                aria-label="Signed in as admin"
                onClick={() => setOpen(false)}
                className="absolute bottom-5 right-4 inline-flex w-fit items-center gap-1 rounded-full bg-primary-100 px-2.5 py-1.5 text-xs font-semibold text-primary-900 hover:bg-primary-200 lg:static lg:ml-[38px] lg:mt-1.5 lg:flex"
              >
                <ShieldCheck size={16} aria-hidden="true" />
                Admin
              </Link>
            )}
          </div>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="navigation"
            className={cn("p-2.5 text-3xl opacity-80 lg:hidden", !admin && "row-span-2")}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
          <div
            id="navigation"
            className={cn(
              "fixed inset-x-0 bottom-0 top-32 overflow-y-auto bg-custom-white px-4 py-10 text-center lg:static lg:flex lg:gap-7 lg:overflow-visible lg:p-0",
              !open && "hidden"
            )}
          >
            {navigationLinks.map(({ href, label }) => {
              const active = path === href || path.startsWith(href + "/")
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block py-7 text-xl font-extralight leading-7 transition-colors lg:py-0 lg:text-base lg:leading-7",
                    active ? "text-primary max-lg:border-[3px] max-lg:border-primary" : "hover:text-gray-500"
                  )}
                >
                  {label}
                </Link>
              )
            })}
          </div>
          {children}
        </nav>
      </header>
    </>
  )
}
