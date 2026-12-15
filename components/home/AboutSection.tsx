import KitchenBg from "@/public/images/kitchen-bg.webp"
import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { business } from "@/lib/site"
import { buttonVariants } from "../ui/button"

export default function AboutSection() {
  return (
    <div className="my-container my-12 grid text-center lg:grid-cols-2 lg:text-left">
      <div className="m-auto w-full max-w-lg space-y-8 lg:order-1 lg:space-y-10 lg:max-xl:ml-6">
        <h2 className="text-balance text-3xl font-medium lg:text-5xl lg:font-normal">
          Home Remodeling in {business.region}
        </h2>
        <p className="text-lg font-light opacity-70">
          CSB General Construction remodels kitchens, bathrooms and living spaces. For smaller jobs, our{" "}
          <Link className="underline underline-offset-4" href="/services/handyman">
            handyman services
          </Link>{" "}
          cover tasks like fitting a shelf, replacing trim or repairing a section of flooring.
        </p>
        <Link href="/about" className={cn(buttonVariants(), "mt-10 font-light lg:text-lg")}>
          More About Us
        </Link>
      </div>
      <Image
        src={KitchenBg}
        sizes="(min-width:1024px) 50vw, 100vw"
        alt="Kitchen island with pendant lights, white cabinets and wood flooring"
        className="mx-auto mt-10 lg:mx-0 lg:mt-0"
      />
    </div>
  )
}
