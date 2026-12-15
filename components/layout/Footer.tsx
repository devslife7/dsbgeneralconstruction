import Link from "next/link"
import { ArrowRight, ArrowUp, LockKeyhole, Mail, MapPin, Phone } from "lucide-react"
import Icon from "@/components/ui/site-icon"
import { navigationLinks } from "@/lib/data/navigationLinks"
import { servicesData } from "@/lib/data/services"
import { business, ready } from "@/lib/site"
import BrandLink from "./BrandLink"

const heading = "mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-primary"
const link = "inline-flex min-h-10 items-center gap-2 transition-colors hover:text-primary"

export default function Footer() {
  const instagram = process.env.INSTAGRAM_HANDLE?.trim().replace(/^@/, "")
  return (
    <footer className="bg-custom-black text-[0.9375rem] text-neutral-300 [&_a:focus-visible]:outline-primary">
      <div className="my-container">
        <div className="grid gap-y-8 pt-10 sm:grid-cols-[1fr_2fr] sm:gap-x-8 sm:gap-y-10 lg:grid-cols-[auto_1fr_2.2fr_2fr] lg:pt-16 xl:gap-x-16">
          <div className="sm:col-span-2 sm:max-lg:grid sm:max-lg:grid-cols-[1fr_auto] sm:max-lg:items-center lg:col-span-1 lg:pb-14">
            <div>
              <div className="text-white">
                <BrandLink />
              </div>
              <p className="mt-4 max-w-[32ch] leading-relaxed">
                Home remodeling and construction across {business.region}.
              </p>
            </div>
            <Link
              href="/contact#estimate"
              className="mt-6 inline-flex min-h-12 items-center gap-5 rounded-md bg-primary px-5 font-semibold text-neutral-950 transition-colors hover:bg-primary-400 sm:max-lg:mt-0"
            >
              Request a free estimate
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            {ready && (
              <address className="mt-4 flex flex-col items-start not-italic lg:max-w-72">
                <a className={link} href={`tel:${business.phone.replace(/[^+\d]/g, "")}`}>
                  <Phone size={16} aria-hidden="true" />
                  {business.phone}
                </a>
                <a
                  className={`${link} max-w-full [overflow-wrap:anywhere]`}
                  href={`mailto:${business.email}`}
                >
                  <Mail size={16} className="shrink-0" aria-hidden="true" />
                  {business.email}
                </a>
              </address>
            )}
          </div>

          <nav aria-labelledby="footer-explore" className="lg:pb-14">
            <h2 id="footer-explore" className={heading}>
              Explore
            </h2>
            <ul className="flex flex-wrap justify-between gap-x-2 max-[359px]:text-sm sm:block">
              {navigationLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link className={link} href={href}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-services" className="lg:pb-14">
            <h2 id="footer-services" className={heading}>
              Our services
            </h2>
            <ul className="grid grid-cols-2 gap-x-4">
              {servicesData.map(({ id, title }) => (
                <li key={id}>
                  <Link className={link} href={`/services#${id}`}>
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col sm:col-span-2 sm:flex-row sm:justify-between sm:gap-6 lg:col-span-1 lg:flex-col">
            <div className="sm:max-lg:pb-8">
              <h2 className={heading}>Service area</h2>
              <p className="max-w-[30ch] pt-1 leading-7">
                {new Intl.ListFormat("en-US").format(business.towns)}
              </p>
              <Link href="/contact#service-area" className={`${link} mt-2 font-medium text-white`}>
                <MapPin className="text-primary" size={17} aria-hidden="true" />
                View service map
              </Link>
            </div>
            <div
              aria-hidden="true"
              className="mt-6 aspect-[3/1] w-full max-w-sm self-end bg-[url('/svgs/house-elevation.svg')] bg-contain bg-bottom bg-no-repeat sm:mt-auto sm:w-1/2 lg:w-full"
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-x-6 gap-y-3 border-t border-white/15 py-6 text-sm text-neutral-400 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {business.name}.{" "}
            <span className="inline-block">All rights reserved.</span>
          </p>
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            {instagram && (
              <a
                className={link}
                href={`https://www.instagram.com/${encodeURIComponent(instagram)}/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="socials/instagram" className="text-lg" />
                Instagram
              </a>
            )}
            <Link className={link} href="/admin">
              <LockKeyhole size={14} aria-hidden="true" />
              Admin
            </Link>
            <a className={`${link} text-white`} href="#top">
              Back to top
              <ArrowUp size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
