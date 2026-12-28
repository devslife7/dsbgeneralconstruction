import { Mail, Phone } from "lucide-react"
import ServiceAreas from "@/components/ServiceAreas"
import WhatsAppLink from "@/components/WhatsAppLink"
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
    <section id="contact" className={cn("w-full py-14", className)}>
      <div
        className="border-t border-zinc-200 bg-white lg:bg-[linear-gradient(to_right,theme(colors.custom.black)_50%,white_50%)]"
      >
        <div className="lg:container lg:mx-auto lg:grid lg:grid-cols-2 lg:px-8">
          <div className="flex min-w-0 flex-col items-start justify-center bg-custom-black px-4 py-9 text-white sm:py-10 lg:pl-0 lg:pr-10 xl:py-14 xl:pr-14">
            <Title className={cn("brand-rule max-w-[14ch]", page ? "page-title" : "section-title")}>
              Let’s talk about your project.
            </Title>
            <p className="mt-4 max-w-sm leading-relaxed text-zinc-200">
              Send us your town, a few project details, and any photos to get started with a free estimate.
            </p>
            <WhatsAppLink className="my-6 focus-visible:outline-primary" />
            <div className="flex w-full min-w-0 flex-col items-start">
              <a
                className="inline-flex min-h-11 items-center gap-3 text-xl font-semibold hover:underline focus-visible:outline-primary"
                href={"tel:" + business.telephone}
              >
                <Phone aria-hidden="true" size={20} />
                {business.phone}
              </a>
              <a
                className="inline-flex min-h-11 max-w-full items-center gap-3 underline decoration-zinc-500 underline-offset-4 hover:decoration-primary focus-visible:outline-primary"
                href={"mailto:" + business.email}
              >
                <Mail aria-hidden="true" size={20} className="shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{business.email}</span>
              </a>
            </div>
            <div className="mt-5 w-full border-t border-white/20 pt-4 text-sm text-zinc-200">
              <p>Serving {business.region}</p>
              <details className="mt-2">
                <summary className="w-fit cursor-pointer py-1 underline underline-offset-4 focus-visible:outline-primary">
                  View all service areas
                </summary>
                <ServiceAreas className="mt-3" />
              </details>
            </div>
          </div>

          <div
            id="estimate"
            className="min-w-0 scroll-mt-5 bg-white px-4 py-9 text-zinc-900 sm:py-10 lg:pl-10 lg:pr-0 xl:py-14 xl:pl-14"
          >
            <Subheading className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">
              Request an estimate
            </Subheading>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  )
}
