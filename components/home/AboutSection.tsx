import Image from "next/image"
import Link from "next/link"
import portrait from "@/public/images/csb-portrait.webp"
import { buttonVariants } from "../ui/button"

export default function AboutSection() {
  return (
    <section
      aria-labelledby="about-csb"
      className="grid bg-custom-black text-white md:grid-cols-[min(42%,606px)_1fr]"
    >
      <Image
        src={portrait}
        alt="CSB team member wearing the company’s embroidered black polo"
        sizes="(min-width:1443px) 606px, (min-width:768px) 42vw, 100vw"
        className="h-[min(115vw,32rem)] w-full object-cover object-top md:h-full md:max-h-[42rem]"
      />
      <div className="flex flex-col items-start justify-center px-4 py-10 sm:p-10 lg:p-14 xl:px-20">
        <h2
          id="about-csb"
          className="section-title brand-rule max-w-[16ch]"
        >
          Meet the team behind CSB
        </h2>
        <p className="my-6 max-w-md text-lg leading-relaxed text-neutral-200">
          We’re CSB General Construction. We remodel homes and renovate commercial spaces across Northern
          Virginia, Maryland, and Washington, DC. We’ll walk the property with you and put together a free
          estimate for the work.
        </p>
        <Link href="#estimate" className={buttonVariants({ size: "lg" })}>
          Request a free estimate
        </Link>
      </div>
    </section>
  )
}
