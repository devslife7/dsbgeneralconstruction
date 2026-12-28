import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { servicePages, servicePath } from "@/lib/data/service-pages"
import { buttonVariants } from "../ui/button"

export default function Services() {
  const kitchen = servicePages.find(service => service.slug === "kitchen-remodeling")!
  const otherServices = servicePages.filter(service => service !== kitchen && service.slug !== "handyman")
  const allServicesButton = buttonVariants({ size: "lg", className: "h-12 text-base font-semibold" })

  return (
    <section aria-labelledby="home-services" className="bg-custom-white text-neutral-950">
      <div className="my-container section-space">
        <div className="mb-4 flex items-center justify-between gap-4 md:mb-7">
          <h2 id="home-services" className="section-title brand-rule">
            Our services
          </h2>
          <Link href="/services" className={allServicesButton + " hidden md:inline-flex"}>
            See all services
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 md:gap-7 lg:gap-9">
          <Link
            href={servicePath(kitchen)}
            className="group relative flex aspect-[4/3] items-end overflow-hidden bg-neutral-800 p-5 sm:p-7 md:aspect-auto"
          >
            <Image
              src={kitchen.image}
              alt=""
              fill
              sizes="(min-width: 1400px) 650px, (min-width: 768px) 48vw, 100vw"
              className="object-cover"
            />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/80 to-transparent" />
            <span className="relative text-2xl font-bold leading-tight tracking-tight text-white underline-offset-4 group-hover:underline sm:text-3xl lg:text-4xl">
              {kitchen.title}
            </span>
          </Link>

          <ul className="divide-y divide-neutral-300">
            {otherServices.map(service => (
              <li key={service.slug} className="py-2.5 first:pt-0 last:pb-0 lg:py-4">
                <Link href={servicePath(service)} className="group flex items-center gap-3 sm:gap-5 lg:gap-7">
                  <span className="relative aspect-square w-[24%] max-w-44 shrink-0 overflow-hidden md:w-[30%]">
                    <Image
                      src={service.image}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 176px, (min-width: 768px) 15vw, 24vw"
                      className="object-cover"
                    />
                  </span>
                  <span className="max-w-[13ch] text-lg font-bold leading-tight tracking-tight underline-offset-4 group-hover:underline sm:text-2xl lg:text-3xl xl:text-4xl">
                    {service.title}
                  </span>
                  <ArrowRight aria-hidden="true" className="ml-auto size-8 shrink-0 bg-primary p-1.5 text-primary-foreground sm:size-10 sm:p-2" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Link href="/services" className={allServicesButton + " mt-5 w-full md:hidden"}>
          See all services
        </Link>
      </div>
    </section>
  )
}
