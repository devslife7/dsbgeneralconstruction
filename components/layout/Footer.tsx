import brand from "@/lib/data/brand.json"
import Link from "next/link"
import Icon from "@/components/ui/site-icon"
import BrandLink from "./BrandLink"

export default function Footer() {
  const instagram = process.env.INSTAGRAM_HANDLE?.trim().replace(/^@/, "")
  return (
    <footer className="sticky top-full mt-auto bg-custom-black text-custom-white">
      <div className="my-container flex min-h-52 flex-col items-center justify-center gap-y-4 py-6 md:flex-row md:justify-between">
        <BrandLink />
        <div className="text-center">
          Copyright © {new Date().getFullYear()} <span className="text-primary">{brand.initials}</span>{" "}
          {brand.descriptor}. All rights reserved.
        </div>
        <div className="flex items-center justify-center gap-6">
          {instagram && (
            <a
              className="text-3xl hover:text-primary"
              href={`https://www.instagram.com/${encodeURIComponent(instagram)}/`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Icon name="socials/instagram" />
            </a>
          )}
          <Link className="py-3 hover:text-primary" href="/admin">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  )
}
