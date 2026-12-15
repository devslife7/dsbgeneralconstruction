import AboutSection from "@/components/home/AboutSection"
import Hero from "@/components/home/Hero"
import Services from "@/components/home/Services"
import SimplifiedContactSection from "@/components/home/SimplifiedContactSection"
import Points from "@/components/home/Points"
import Testimonials from "@/components/home/Testimonials"

import { BusinessData } from "@/components/StructuredData"
import { pageMeta } from "@/lib/site"
export const metadata = pageMeta(
  "/",
  "Home Remodeling in Northern Virginia",
  "Plan a kitchen or bathroom remodel, update your interiors or get handyman help in Northern Virginia. Contact CSB General Construction for a free estimate."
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
