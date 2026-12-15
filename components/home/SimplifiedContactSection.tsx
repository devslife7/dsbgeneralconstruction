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
  return (
    <section
      id="contact"
      className={cn("my-container my-2 grid gap-8 py-14 lg:grid-cols-2 lg:gap-12", className)}
    >
      <div className="flex min-w-0 flex-col break-words xl:pl-20">
        <Title className="mb-6 text-3xl font-semibold leading-tight opacity-70 lg:mb-8 lg:text-5xl lg:leading-tight">
          Let&#39;s Discuss <br /> Your Next Project
        </Title>
        <p className="mb-6 text-base leading-relaxed opacity-60 lg:mb-8 lg:text-lg">
          Call or text us to set up a free
          <br />
          in-home consultation.
        </p>
        <p className="text-lg opacity-60 lg:text-xl">
          {ready ? (
            <a href={"tel:" + business.phone.replace(/[^+\d]/g, "")}>{business.phone}</a>
          ) : (
            business.phone
          )}
        </p>
        <p className="mb-4 text-lg opacity-60 lg:text-xl">
          {ready ? <a href={"mailto:" + business.email}>{business.email}</a> : business.email}
        </p>
        <h3 className="text-lg font-medium opacity-70 lg:text-2xl ">Service Areas</h3>
        <p className="mb-8 opacity-60 lg:text-lg">
          {business.region}, {business.towns.slice(0, 2).join(", ")}, <br />{" "}
          {business.towns.slice(2).join(", ")}
        </p>
      </div>

      <div id={page ? "estimate" : undefined} className="flex w-full scroll-mt-5 items-start">
        <div className="w-full">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
