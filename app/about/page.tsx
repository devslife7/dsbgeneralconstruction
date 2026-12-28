import EstimateBanner from "@/components/layout/EstimateBanner"
import Image from "next/image"
import brand from "@/lib/data/brand.json"
import AboutPage from "@/public/images/about-page.webp"
import Link from "next/link"

import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { business, pageMeta } from "@/lib/site"
export const metadata = pageMeta(
  "/about",
  "About Our Team",
  `Meet CSB General Construction and learn how we plan residential and commercial projects in ${business.region}.`,
  "/images/about-page.webp",
  "Open kitchen with a dark island, wood cabinetry and pendant lighting"
)

export default function About() {
  return (
    <>
      <StructuredData nodes={[breadcrumbs(["About", "/about"])]} />
      <div className="my-container section-space grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <h1 className="page-title brand-rule mb-5">
            About {brand.initials} {brand.descriptor}
          </h1>
          <p className="max-w-prose leading-relaxed text-neutral-700 lg:text-lg">
            {business.name} is a general contractor serving {business.region}. We handle{" "}
            <Link href="/services" className="underline">
              home remodeling and repairs
            </Link>
            , from a single built-in cabinet to a renovation that connects the kitchen, dining room and living
            space. Our{" "}
            <Link className="underline" href="/services/commercial-construction">
              commercial construction services
            </Link>{" "}
            cover renovations for local businesses.
          </p>
          <p className="mt-4 max-w-prose leading-relaxed text-neutral-700 lg:text-lg">
            During a free on-site consultation, we look at what you want to keep, what needs changing and how
            you use the space. We discuss the schedule for each phase. You can also{" "}
            <Link href="/work" className="underline">
              browse our projects
            </Link>{" "}
            and ask for local references.
          </p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden border-b-4 border-primary lg:aspect-square">
          <Image
            src={AboutPage}
            fill
            preload
            alt="Open kitchen with a dark island, wood cabinetry and pendant lighting"
            className="object-cover"
            sizes="(min-width:1400px) 640px, (min-width:1024px) 46vw, 100vw"
            placeholder="blur"
          />
        </div>
      </div>
      <EstimateBanner title="Tell us about your project." />
    </>
  )
}
