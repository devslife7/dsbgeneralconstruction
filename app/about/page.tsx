import WhatsAppLink from "@/components/WhatsAppLink"
import Image from "next/image"
import brand from "@/lib/data/brand.json"
import AboutPage from "@/public/images/about-page.webp"
import Link from "next/link"

import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { business, pageMeta, townList } from "@/lib/site"
export const metadata = pageMeta(
  "/about",
  "About Our Northern Virginia Team",
  "Meet CSB General Construction and learn how we plan home renovations and repairs with homeowners across Northern Virginia, from the first visit to scheduling.",
  "/images/about-page.webp",
  "Open kitchen with a dark island, wood cabinetry and pendant lighting"
)

export default function About() {
  return (
    <div className="pt-5 lg:pt-20">
      <StructuredData nodes={[breadcrumbs(["About", "/about"])]} />
      <div className="my-container mb-8 text-center lg:mb-20">
        <h1 className="mb-4 text-center text-2xl font-semibold opacity-80 lg:text-4xl">
          About {brand.initials} <br className="lg:hidden" /> {brand.descriptor}
        </h1>
        <p className="mx-auto max-w-3xl text-center font-light opacity-60 lg:text-lg lg:leading-relaxed">
          {business.name} is a Northern Virginia general contractor serving {townList}. We handle{" "}
          <Link href="/services" className="underline">
            home remodeling and repairs
          </Link>
          , from a single built-in cabinet to a renovation that connects the kitchen, dining room and living
          space.
        </p>
        <p className="mx-auto mt-4 max-w-3xl text-gray-600 lg:text-lg lg:leading-relaxed">
          During a free in-home consultation, we look at what you want to keep, what needs changing and how
          you use the space. We discuss the schedule for each phase. You can also{" "}
          <Link href="/work" className="underline">
            browse our projects
          </Link>{" "}
          and ask for local references.
        </p>
      </div>
      <div className="relative h-[20rem] lg:h-[40rem]">
        <Image
          src={AboutPage}
          fill
          preload
          alt="Open kitchen with a dark island, wood cabinetry and pendant lighting"
          className="object-cover"
          sizes="100vw"
          placeholder="blur"
        />
      </div>
      <div className="bg-black py-20 text-center text-white">
        <h2 className="text-2xl font-semibold">Tell us about your project.</h2>

        <div className="my-container text-center">
          <WhatsAppLink className="mt-8" />
        </div>
      </div>
    </div>
  )
}
