import { ArrowUpRight } from "lucide-react"
import EstimateBanner from "@/components/layout/EstimateBanner"
import Image from "next/image"
import Link from "next/link"
import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { servicesData } from "@/lib/data/services"
import ServiceAreas from "@/components/ServiceAreas"
import { absoluteUrl, areaServed, business, businessId, pageMeta } from "@/lib/site"

export const metadata = pageMeta(
  "/services",
  `Residential & Commercial Construction Services in ${business.region}`,
  `Explore home remodeling, commercial construction and handyman repairs in ${business.region}, including Fort Washington, Oxon Hill and Clinton.`,
  "/images/kitchen-service-mobile.webp",
  "Kitchen with white cabinets and a wood island"
)

export default function ServicesPage() {
  return (
    <>
      <StructuredData
        nodes={[
          breadcrumbs(["Services", "/services"]),
          {
            "@type": "OfferCatalog",
            name: "Remodeling, construction and handyman services",
            itemListElement: servicesData.map(service => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: service.title,
                description: service.summary,
                areaServed,
                provider: { "@id": businessId },
                url: absoluteUrl(service.href)
              }
            }))
          }
        ]}
      />
      <div className="my-container pb-12 pt-8 sm:py-12 lg:pb-20 lg:pt-14">
        <header className="mb-7 grid items-end gap-4 lg:mb-10 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
          <h1 className="page-title brand-rule">Construction services</h1>
          <p className="max-w-lg leading-relaxed text-neutral-700 sm:text-lg">
            We help homeowners and businesses in {business.region} plan repairs, renovations and commercial
            construction.
          </p>
        </header>
        <div id="remodeling" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {servicesData
            .filter(service => !service.href.includes("#"))
            .map((service, i) => (
              <Link
                key={service.id}
                id={service.id}
                href={service.href}
                className="group flex min-w-0 flex-col bg-custom-black text-white lg:first:col-span-2"
              >
                <div className="relative h-52 overflow-hidden sm:h-56 xl:h-64">
                  <Image
                    src={service.src}
                    alt={service.alt}
                    fill
                    preload={i === 0}
                    sizes={
                      i === 0
                        ? "(min-width:1024px) 64vw, (min-width:640px) 50vw, 100vw"
                        : "(min-width:1024px) 32vw, (min-width:640px) 50vw, 100vw"
                    }
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-2xl font-bold leading-tight tracking-tight">{service.title}</h2>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-8 shrink-0 bg-primary p-1.5 text-primary-foreground"
                    />
                  </div>
                  <p className="mt-2 max-w-prose leading-relaxed text-neutral-200">{service.summary}</p>
                </div>
              </Link>
            ))}
        </div>
        <section className="mt-12 lg:mt-20">
          <h2 className="section-title brand-rule mb-6">Additional services</h2>
          <div className="grid gap-x-10 md:grid-cols-2">
            {servicesData
              .filter(service => service.href.includes("#"))
              .map(service => (
                <section
                  key={service.id}
                  id={service.id}
                  className="flex items-start gap-4 border-t border-neutral-300 py-5 target:border-neutral-900"
                >
                  <div className="relative aspect-square w-16 shrink-0 sm:w-24">
                    <Image
                      src={service.src}
                      alt={service.alt}
                      fill
                      sizes="(min-width:640px) 96px, 64px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold tracking-tight">{service.title}</h3>
                    <p className="mt-1 max-w-prose leading-relaxed text-neutral-700">{service.summary}</p>
                  </div>
                </section>
              ))}
          </div>
        </section>
        <section className="mt-8 border-t-2 border-custom-black pt-6">
          <h2 className="mb-4 text-2xl font-bold tracking-tight">Service areas</h2>
          <ServiceAreas className="text-neutral-700 md:grid-cols-[2fr_3fr_1fr] md:gap-8 [&_dt]:text-neutral-950" />
        </section>
      </div>
      <EstimateBanner title="What would you like to build or renovate?" />
    </>
  )
}
