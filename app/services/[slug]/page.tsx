import WhatsAppLink from "@/components/WhatsAppLink"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { servicePages, servicePath } from "@/lib/data/service-pages"
import ServiceAreas from "@/components/ServiceAreas"
import { absoluteUrl, areaServed, business, businessId, pageMeta } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return servicePages.map(({ slug }) => ({ slug }))
}

async function getService({ params }: Props) {
  const { slug } = await params
  return servicePages.find(service => service.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const service = await getService(props)
  return pageMeta(
    servicePath(service),
    service.title + " in " + business.region,
    service.description,
    service.image,
    service.alt
  )
}

export default async function ServicePage(props: Props) {
  const service = await getService(props)
  const path = servicePath(service)
  return (
    <article className="wrap pb-16 text-gray-800 lg:pb-24">
      <StructuredData
        nodes={[
          breadcrumbs(["Services", "/services"], [service.title, path]),
          {
            "@type": "Service",
            name: service.title,
            serviceType: service.title,
            provider: { "@id": businessId, name: business.name, "@type": "Organization" },
            areaServed,
            url: absoluteUrl(path),
            image: absoluteUrl(service.image),
            description: service.intro
          }
        ]}
      />
      <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 py-5 text-sm text-gray-600">
        <Link className="underline" href="/">
          Home
        </Link>{" "}
        /{" "}
        <Link className="underline" href="/services">
          Services
        </Link>{" "}
        / <span aria-current="page">{service.title}</span>
      </nav>
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-6">
          <h1 className="text-balance text-4xl font-semibold leading-tight lg:text-6xl">
            {service.title} in {business.region}
          </h1>
          <p className="max-w-xl text-lg leading-relaxed">{service.intro}</p>
          <div className="flex flex-wrap items-center gap-5">
            <WhatsAppLink service={service.title} />
            <Link className="underline underline-offset-4" href="/work">
              See our work
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/3]">
          <Image
            fill
            preload
            src={service.image}
            sizes="(min-width:1400px) 640px, (min-width:1024px) 46vw, 100vw"
            className="object-cover"
            alt={service.alt}
          />
        </div>
      </div>
      <section className="my-14 lg:my-20">
        <h2 className="text-balance text-3xl font-semibold">{service.heading}</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {service.sections.map(([title, body]) => (
            <div key={title} className="border-t border-neutral-300 pt-5">
              <h3 className="text-xl font-medium">{title}</h3>
              <p className="mt-3 leading-7 text-gray-600">{body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-custom-black px-6 py-10 text-white md:px-12">
        <h2 className="text-2xl font-semibold">Getting a free estimate</h2>
        <p className="mt-4 max-w-3xl leading-7">{service.estimate}</p>
        <ServiceAreas className="my-6 max-w-4xl text-neutral-300 md:grid-cols-[2fr_3fr] md:gap-8 [&_dt]:text-white" />
        <div className="flex flex-wrap items-center gap-5">
          <WhatsAppLink service={service.title} />
          <Link href="/contact#estimate" className="underline underline-offset-4">
            Use the estimate form
          </Link>
        </div>
      </section>
      <nav aria-label="Other services" className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        {servicePages
          .filter(other => other.slug !== service.slug)
          .map(other => (
            <Link key={other.slug} className="underline underline-offset-4" href={servicePath(other)}>
              {other.title}
            </Link>
          ))}
      </nav>
    </article>
  )
}
