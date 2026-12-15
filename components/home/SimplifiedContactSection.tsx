import { Mail, MapPin, Phone } from "lucide-react"
import { business, ready } from "@/lib/site"
import { cn } from "@/lib/utils"
import ContactForm from "./ContactForm"

export default function SimplifiedContactSection({
  className,
  page = false
}: {
  className?: string
  page?: boolean
}) {
  const Title = page ? "h1" : "h2"
  const Subheading = page ? "h2" : "h3"
  return (
    <section
      id="contact"
      className={cn(
        "my-container my-2 grid gap-9 py-14 text-[#59595f] lg:grid-cols-[42%_1fr] lg:gap-10 xl:gap-12",
        className
      )}
    >
      <div className="min-w-0">
        <Title className="text-2xl font-semibold sm:text-3xl xl:text-4xl">
          Let’s Discuss <br /> Your Next Project
        </Title>
        <p className="mt-4 text-base lg:text-lg">Call or text us for a free in-home consultation.</p>
        <p className="my-4 flex items-center gap-3 text-[min(8.5vw,2.25rem)] font-bold leading-tight tracking-tight text-primary sm:gap-4 xl:text-[2.75rem]">
          <Phone aria-hidden="true" className="size-[0.8em] shrink-0" strokeWidth={1.75} />
          {ready ? (
            <a className="hover:underline" href={"tel:" + business.phone.replace(/[^+\d]/g, "")}>
              {business.phone}
            </a>
          ) : (
            business.phone
          )}
        </p>
        <div className="grid grid-cols-[auto_1fr] items-start gap-3 sm:gap-x-4">
          <Mail aria-hidden="true" className="size-6 text-primary lg:size-7" strokeWidth={1.75} />
          <p className="self-center [overflow-wrap:anywhere] max-[359px]:text-sm lg:text-lg">
            {!business.email.endsWith(".example") ? (
              <a className="hover:underline" href={"mailto:" + business.email}>
                {business.email}
              </a>
            ) : (
              business.email
            )}
          </p>
          <MapPin aria-hidden="true" className="size-6 text-primary lg:size-7" strokeWidth={1.75} />
          <div>
            <Subheading className="font-semibold lg:text-lg">Service Areas</Subheading>
            <p className="max-w-sm text-base lg:text-lg">{[business.region, ...business.towns].join(", ")}</p>
          </div>
        </div>
      </div>

      <div id={page ? "estimate" : undefined} className="min-w-0 scroll-mt-5">
        <Subheading className="mb-3 text-xl font-semibold sm:text-2xl xl:text-3xl">
          Send us a message
        </Subheading>
        <ContactForm />
      </div>
    </section>
  )
}
