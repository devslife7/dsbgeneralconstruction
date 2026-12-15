import WhatsAppLink from "@/components/WhatsAppLink"
import Image from "next/image"
import Link from "next/link"
import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { servicesData } from "@/lib/data/services"
import ServiceAreas from "@/components/ServiceAreas"
import { absoluteUrl, areaServed, business, businessId, pageMeta } from "@/lib/site"

export const metadata = pageMeta(
  "/services",
  `Remodeling & Handyman Services in ${business.region}`,
  `Explore home remodeling, handyman repairs and outdoor construction in ${business.region}, including Fort Washington, Oxon Hill and Clinton.`,
  "/images/kitchen-service-mobile.webp",
  "Kitchen with white cabinets and a wood island"
)

export default function ServicesPage() {
  return (
    <div className="mt-5 space-y-10">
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
      <div className="my-container text-center">
        <h1 className="heading mb-3">Remodeling &amp; Handyman Services</h1>
        <p className="mx-auto max-w-2xl text-pretty text-gray-600">
          We help homeowners in {business.region} with everything from a single repair to a whole-home
          renovation.
        </p>
        <ServiceAreas className="mx-auto mt-5 max-w-4xl text-gray-600 md:grid-cols-[2fr_3fr] md:gap-8 [&_dt]:text-gray-800" />
      </div>
      <div id="remodeling" className="wrap grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {servicesData.map((service, idx) => {
          const hasPage = !service.href.includes("#")
          return (
            <section
              key={service.id}
              id={service.id}
              className="relative scroll-mt-4 text-center target:outline target:outline-2 target:outline-offset-4 target:outline-primary"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src={service.src}
                  alt={service.alt}
                  fill
                  sizes="(min-width:1400px) 432px, (min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                  className="object-cover"
                  preload={idx === 0}
                />
              </div>
              <h2 className="mb-3 mt-5 text-2xl font-medium text-gray-800">
                {hasPage ? (
                  <Link
                    href={service.href}
                    className="underline decoration-primary underline-offset-4 after:absolute after:inset-0 hover:text-primary-700"
                  >
                    {service.title}
                  </Link>
                ) : (
                  service.title
                )}
              </h2>
              <p className="px-2 leading-relaxed text-gray-600">{service.summary}</p>
            </section>
          )
        })}
      </div>
      <div className="bg-black px-4 py-16 text-center text-white">
        <h2 className="mb-6 text-2xl font-semibold">What would you like to change at home?</h2>
        <WhatsAppLink />
      </div>
    </div>
  )
}
