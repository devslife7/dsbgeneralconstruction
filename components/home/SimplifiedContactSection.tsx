import WhatsAppLink from "@/components/WhatsAppLink"
import { Mail, MapPin, Phone } from "lucide-react"
import ServiceAreas from "@/components/ServiceAreas"
import { business } from "@/lib/site"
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
        <Title className="text-2xl font-semibold text-gray-800 sm:text-3xl xl:text-4xl">
          {page ? (
            "Free Remodeling & Repair Estimates"
          ) : (
            <>
              Let’s Discuss <br /> Your Next Project
            </>
          )}
        </Title>
        <p className="mt-4 text-base lg:text-lg">
          WhatsApp is the best way to reach us for a free in-home consultation. Send your town, a short
          description and any photos of the space.
        </p>
        <WhatsAppLink className="my-5" />
        <div className="grid grid-cols-[auto_1fr] items-start gap-3 sm:gap-x-4">
          <Phone aria-hidden="true" className="size-6 text-primary lg:size-7" />
          <a className="self-center hover:underline lg:text-lg" href={"tel:" + business.telephone}>
            {business.phone}
          </a>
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
            <Subheading className="font-semibold text-gray-800 lg:text-lg">Service Areas</Subheading>
            <ServiceAreas className="mt-2 max-w-md [&_dt]:font-medium" />
          </div>
        </div>
      </div>

      <div id={page ? "estimate" : undefined} className="min-w-0 scroll-mt-5">
        <Subheading className="mb-3 text-xl font-semibold text-gray-800 sm:text-2xl xl:text-3xl">
          Request an estimate by email
        </Subheading>
        <ContactForm />
      </div>
    </section>
  )
}
