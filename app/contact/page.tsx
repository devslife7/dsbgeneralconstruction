import SimplifiedContactSection from "@/components/home/SimplifiedContactSection"

import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { business, pageMeta } from "@/lib/site"
export const metadata = pageMeta(
  "/contact",
  "Free Remodeling & Repair Estimates",
  `Chat with CSB on WhatsApp at ${business.phone} for a free remodeling or handyman estimate in Northern Virginia. You can also call or email.`
)

export default function Contact() {
  return (
    <>
      <StructuredData nodes={[breadcrumbs(["Contact", "/contact"])]} />
      <SimplifiedContactSection page className="pt-5" />
      <iframe
        id="service-area"
        title="Northern Virginia service area"
        loading="lazy"
        src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d36093.48986257273!2d-77.15705092411386!3d38.872872950293186!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sus!4v1693938889264!5m2!1sen!2sus"
        width="100%"
        height="500"
        className="mb-10"
      ></iframe>
    </>
  )
}
