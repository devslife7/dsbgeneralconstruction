import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { servicesData } from "@/lib/data/services"

import { business, pageMeta } from "@/lib/site"
export const metadata = pageMeta(
  "/services",
  "Remodeling & Construction Services",
  `Plan a kitchen or bathroom remodel, flooring, carpentry, fencing or concrete project with ${business.name} in Northern Virginia.`
)

export default function ServicesPage() {
  const renderServices = () => (
    <div className="grid xl:container max-sm:space-y-4 sm:grid-cols-2 sm:gap-4 lg:mx-auto lg:grid-cols-3 xl:px-8">
      {servicesData.map((service, idx) => {
        return (
          <div
            key={service.id}
            id={service.id}
            className="relative scroll-mt-4 text-center target:outline target:outline-2 target:-outline-offset-2 target:outline-primary sm:max-w-sm sm:pb-20"
          >
            <Link
              href="/work"
              aria-label={`${service.title} — View our work`}
              className="relative mx-auto block h-[12rem] max-w-xl sm:h-[18rem] sm:max-w-sm"
            >
              <Image
                src={service.src}
                alt={service.title}
                fill
                sizes="(min-width:1024px) 384px, (min-width:640px) 50vw, 100vw"
                className="object-cover"
                preload={idx < 3}
                placeholder="blur"
              />
              <span className="my-container absolute inset-0 flex items-center justify-center bg-black/30 text-3xl font-medium text-white sm:hidden">
                {service.title}
              </span>
            </Link>
            <div className="my-container hidden sm:block">
              <h2 className="mb-6 mt-10 text-2xl font-medium opacity-80">{service.title}</h2>
              <p className="font-light  opacity-60">{service.Description}</p>
            </div>
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="mt-5 space-y-10 lg:pt-0">
      <div className="my-container">
        <h1 className="mb-2 text-center text-3xl font-semibold opacity-80 lg:text-4xl">Our Services</h1>
        <p className="text-center font-light opacity-60">Let us help you make your dreams a reality.</p>
      </div>

      {renderServices()}

      <div className="bg-black py-20 text-center text-white lg:mt-20">
        <h2 className="text-2xl font-semibold">
          Create your dream home. <br /> Tell us about your project <br /> today.
        </h2>

        <div className="my-container text-center">
          <Link href="/contact" className={cn(buttonVariants(), "mt-10 font-light lg:text-lg")}>
            Get A Free Estimate
          </Link>
        </div>
      </div>
    </div>
  )
}
