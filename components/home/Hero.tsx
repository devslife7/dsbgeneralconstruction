import Link from "next/link"
import Image from "next/image"
import WhatsAppLink from "@/components/WhatsAppLink"
import heroBackground from "@/public/images/hero-house.webp"
import { cn } from "@/lib/utils"
import { business } from "@/lib/site"
import { buttonVariants } from "../ui/button"

export default function Hero() {
  return (
    <div className="h-[30rem] lg:container lg:mx-auto lg:h-[54rem] lg:px-8">
      <div className="relative isolate h-full w-full lg:px-8">
        <Image
          alt="Modern two-story home with wood siding and landscaped walkway"
          src={heroBackground}
          fill
          sizes="100vw"
          preload
          className="-z-10 object-cover"
          placeholder="blur"
        />
        <div className="absolute inset-0 mx-auto flex h-full w-full items-center justify-center bg-black/40 text-center text-white lg:w-auto lg:justify-start lg:text-left">
          <div className="max-w-[18rem] py-6 md:max-w-lg lg:ml-10 lg:max-w-2xl lg:py-20">
            <p className="mb-3 text-balance text-base font-medium lg:text-2xl">
              General Contractor in {business.region}
            </p>
            <h1 className="font-roboto text-4xl font-semibold leading-tight md:text-5xl lg:text-7xl lg:leading-tight">
              Exceptional Home Remodeling & Renovations
            </h1>
            <div className="mt-6 flex flex-col gap-3 md:mt-10 md:flex-row md:justify-center lg:justify-start">
              <WhatsAppLink className="lg:text-lg" />
              <Link href="/gallery" className={cn(buttonVariants(), "h-12 px-5 text-base lg:text-lg")}>
                Explore Gallery
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
