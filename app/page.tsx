import AboutSection from "@/components/home/AboutSection"
import Hero from "@/components/home/Hero"
import Services from "@/components/home/Services"
import SimplifiedContactSection from "@/components/home/SimplifiedContactSection"
import Points from "@/components/home/Points"
import Testimonials from "@/components/home/Testimonials"

import { BusinessData } from "@/components/StructuredData"
import { business, pageMeta } from "@/lib/site"
export const metadata = pageMeta(
  "/",
  `Home Remodeling in ${business.region}`,
  `Plan a kitchen or bathroom remodel or get handyman help in ${business.region}, including Fort Washington. Contact CSB for a free estimate.`
)

export default function Home() {
  return (
    <>
      <BusinessData />
      <Hero />
      <Points />
      <Services />
      <AboutSection />
      <Testimonials />
      <SimplifiedContactSection className="lg:mb-36" />
    </>
  )
}
