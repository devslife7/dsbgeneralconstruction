import Image from "next/image"
import { Building2, Hammer, Handshake, HardHat, House, MapPin, Phone, ShieldCheck, Timer } from "lucide-react"
import { business } from "@/lib/site"
import logo from "@/public/icons/mainLogo.png"
import hardHat from "@/public/images/hard-hat-plans.webp"
import portrait from "@/public/images/csb-portrait.webp"

const services = [
  { name: "Residential Construction", detail: "Work for your home, from framing to finish carpentry.", icon: House },
  { name: "Commercial Construction", detail: "Build-outs and updates for your business space.", icon: Building2 },
  { name: "Renovations & Remodeling", detail: "Kitchen, bathroom, and whole-room renovations.", icon: Hammer },
  { name: "Custom Projects", detail: "Built-in shelving, storage, and made-to-fit woodwork.", icon: HardHat }
]

const commitments = [
  { label: "Quality Workmanship", icon: ShieldCheck },
  { label: "On-Time Delivery", icon: Timer },
  { label: "Competitive Pricing", icon: Handshake }
]

export default function ConstructionOverview() {
  const phone = business.telephone.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3")

  return (
    <section aria-labelledby="construction-overview" className="w-full bg-neutral-950 text-white">
      <div className="grid grid-cols-[43%_minmax(0,1fr)] sm:grid-cols-[1fr_1fr] lg:grid-cols-[clamp(22rem,33vw,32rem)_minmax(0,1fr)]">
        <div className="relative flex min-w-0 flex-col">
          <Image
            src={portrait}
            alt="CSB team member wearing the company’s embroidered polo"
            quality={90}
            sizes="(min-width:1552px) 512px, (min-width:1067px) 33vw, (min-width:1024px) 352px, (min-width:640px) 50vw, 43vw"
            className="block h-auto w-full grow object-cover object-top lg:object-contain lg:object-center"
          />
          <div aria-hidden="true" className="absolute inset-y-0 right-0 w-[12%] bg-gradient-to-l from-neutral-950 to-transparent" />
        </div>
        <div className="relative flex flex-col items-center justify-center bg-gradient-to-bl from-neutral-800 via-neutral-950 to-neutral-950 px-3 pb-16 pt-5 sm:px-8 sm:pb-28 sm:pt-9 lg:px-[4vw] lg:pb-36 lg:pt-10">
          <h2 id="construction-overview" className="w-full max-w-[clamp(9rem,25vw,22rem)] lg:max-w-56 xl:max-w-64">
            <Image src={logo} alt="CSB General Construction" sizes="(min-width:1280px) 256px, (min-width:1024px) 224px, (min-width:576px) 25vw, 144px" className="h-auto w-full" />
          </h2>
          <p className="mt-2 text-center text-sm font-bold italic leading-tight sm:text-2xl lg:text-3xl">
            Build Better. Live Stronger.
          </p>
          <div aria-hidden="true" className="my-3 h-1 w-2/3 max-w-56 -rotate-2 rounded-full bg-primary sm:my-5" />
          <ul className="space-y-2 sm:space-y-3 lg:mt-4 lg:grid lg:w-full lg:max-w-3xl lg:grid-cols-2 lg:gap-x-8 lg:gap-y-5 lg:space-y-0">
            {services.map(({ name, detail, icon: Icon }) => (
              <li key={name} className="flex items-center gap-2 text-sm font-semibold leading-tight sm:gap-4 sm:text-xl lg:items-start lg:gap-3 lg:border-t lg:border-white/20 lg:pt-4">
                <Icon aria-hidden="true" className="size-5 shrink-0 text-primary sm:size-8 lg:size-6" />
                <div className="border-l border-primary pl-2 sm:pl-4 lg:border-0 lg:pl-0">
                  {name}
                  <p className="mt-1.5 hidden max-w-[30ch] text-sm font-normal leading-relaxed text-neutral-300 lg:block">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <Image
            src={hardHat}
            alt=""
            sizes="(min-width:1280px) 176px, (min-width:1024px) 160px, (min-width:640px) 128px, 80px"
            className="pointer-events-none absolute bottom-1 right-2 h-auto w-20 sm:bottom-2 sm:right-4 sm:w-32 lg:w-40 xl:right-6 xl:w-44"
          />
        </div>
      </div>
      <ul className="grid grid-cols-3 divide-x divide-primary/60 border-t-2 border-primary py-3 sm:py-5">
        {commitments.map(({ label, icon: Icon }) => (
          <li key={label} className="flex flex-col items-center justify-center gap-1 px-2 text-center text-sm font-semibold leading-tight sm:flex-row sm:gap-3 sm:text-lg lg:text-xl">
            <Icon aria-hidden="true" className="size-6 shrink-0 text-primary sm:size-9" />
            {label}
          </li>
        ))}
      </ul>
      <div className="grid items-center bg-primary px-4 py-3 text-neutral-950 sm:grid-cols-2 sm:px-0 sm:py-5">
        <a
          href={`tel:${business.telephone}`}
          aria-label={`Call CSB at ${phone} for a free estimate`}
          className="inline-flex min-h-11 items-center justify-center gap-3 justify-self-center whitespace-nowrap text-[clamp(1.85rem,4.5vw,3.5rem)] font-extrabold leading-none tracking-tight underline-offset-4 hover:underline focus-visible:outline-black"
        >
          <Phone aria-hidden="true" className="size-6 shrink-0 sm:size-9" />
          {phone}
        </a>
        <p className="mt-2 flex items-center justify-center gap-2 text-pretty text-center text-sm font-semibold sm:mt-0 sm:justify-start sm:gap-4 sm:border-l-2 sm:border-neutral-900 sm:px-[3vw] sm:text-left sm:text-lg lg:text-xl">
          <MapPin aria-hidden="true" className="size-5 shrink-0 sm:size-8" />
          <span>Serving {business.region}</span>
        </p>
      </div>
      <p className="py-3 text-center font-serif text-2xl font-bold italic text-primary sm:py-4 sm:text-4xl">
        Let’s Build Your Vision
      </p>
    </section>
  )
}
