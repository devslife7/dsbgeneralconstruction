import SimplifiedContactSection from "@/components/home/SimplifiedContactSection"

import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { business, pageMeta } from "@/lib/site"
export const metadata = pageMeta(
  "/contact",
  "Free Construction & Remodeling Estimates",
  `Chat with CSB on WhatsApp at ${business.phone} for a free estimate for home remodeling, commercial construction or repairs in ${business.region}. You can also call or email.`
)

export default function Contact() {
  return (
    <>
      <StructuredData nodes={[breadcrumbs(["Contact", "/contact"])]} />
      <SimplifiedContactSection page className="py-0" />
      <iframe
        id="service-area"
        title={`${business.region} service areas`}
        loading="lazy"
        src="https://www.google.com/maps?ll=38.81,-77.105&z=10&output=embed"
        width="100%"
        height="500"
        className="block"
      ></iframe>
    </>
  )
}
