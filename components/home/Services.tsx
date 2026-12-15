import Image from "next/image"
import Link from "next/link"
import { servicePages, servicePath } from "@/lib/data/service-pages"
import { buttonVariants } from "../ui/button"
import { cn } from "@/lib/utils"

export default function Services() {
  return (
    <div className="mb-20 lg:mb-28">
      <h2 className="mb-12 mt-14 text-center text-3xl font-semibold text-gray-800 lg:mt-16 lg:text-5xl">
        Our Services Include
      </h2>
      <div className="grid xl:container lg:grid-cols-3 lg:gap-6 xl:mx-auto xl:px-8">
        {servicePages
          .filter(service => service.slug !== "handyman")
          .map(service => (
            <Link
              key={service.slug}
              href={servicePath(service)}
              className="relative h-[22rem] w-full lg:h-[45rem]"
            >
              <Image
                src={service.portrait}
                alt={service.alt}
                fill
                sizes="(min-width:1400px) 430px, 33vw"
                className="hidden object-cover lg:block"
              />
              <Image
                src={service.image}
                alt={service.alt}
                fill
                sizes="100vw"
                className="object-cover lg:hidden"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/35 px-4 text-center text-3xl font-medium text-white">
                {service.title}
              </div>
            </Link>
          ))}
      </div>
      <div className="my-container text-center">
        <Link href="/services" className={cn(buttonVariants(), "mt-10 font-light lg:text-lg")}>
          See All Services
        </Link>
      </div>
    </div>
  )
}
