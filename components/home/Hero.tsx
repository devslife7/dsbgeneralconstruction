import Image from "next/image"
import Link from "next/link"
import WhatsAppLink from "@/components/WhatsAppLink"
import { business } from "@/lib/site"
import portrait from "@/public/images/csb-portrait.webp"
import { buttonVariants } from "../ui/button"
import HeroPhoto from "./HeroPhoto"

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-neutral-900 text-white">
      <HeroPhoto />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/45 lg:bg-gradient-to-r lg:from-black/85 lg:via-black/70 lg:to-black/60 xl:via-[60%] xl:to-black/15" />
      <div className="my-container relative flex flex-col justify-center pb-10 pt-[clamp(7.5rem,24vw,10rem)] sm:pb-14 lg:min-h-[clamp(42rem,78svh,56rem)] lg:pb-20 lg:pt-40">
        <div className="max-w-3xl">
          <p className="mb-3 text-xl font-semibold leading-snug text-primary lg:text-3xl">Make room for what’s next.</p>
          <h1 id="hero-title" className="text-[clamp(2.75rem,10.5vw,4.75rem)] font-extrabold leading-[0.99] tracking-[-0.05em] lg:text-[clamp(2.75rem,7.2vw,7rem)]">
            Home Remodeling
          </h1>
          <p className="mt-4 text-balance text-base leading-snug sm:text-lg">
            Kitchen and bathroom remodels, custom carpentry, and home repairs.
          </p>
          <p className="mt-2 text-balance text-sm leading-relaxed text-neutral-100 sm:text-base lg:text-lg">{business.region}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 lg:mt-7 lg:gap-x-6">
            <WhatsAppLink className="gap-3 px-4 py-2 lg:hidden">
              <span className="flex flex-col text-left leading-tight">
                <span className="text-sm">Free estimate via WhatsApp</span>
                <span className="font-bold">{business.phone}</span>
              </span>
            </WhatsAppLink>
            <Link href="#contact" className={buttonVariants({ size: "lg", className: "hidden gap-3 px-5 font-bold hover:bg-primary-400 lg:inline-flex" })}>
              Get a free estimate
              <span className="border-l border-current/30 pl-3">{business.phone}</span>
            </Link>
            <Link href="/work" className="inline-flex min-h-11 items-center text-sm font-semibold underline decoration-white/60 underline-offset-4 hover:decoration-primary lg:text-base">
              View our work
            </Link>
          </div>
        </div>
        <Link href="#about-csb" className="group absolute bottom-8 right-8 hidden w-fit items-center gap-3 rounded bg-black/90 py-2 pl-2 pr-4 lg:inline-flex">
          <Image src={portrait} alt="" sizes="48px" className="size-12 rounded-full object-cover object-top" />
          <span>
            <span className="block text-sm font-semibold group-hover:underline">Meet the team</span>
            <span className="text-xs text-primary">About CSB</span>
          </span>
        </Link>
      </div>
    </section>
  )
}
