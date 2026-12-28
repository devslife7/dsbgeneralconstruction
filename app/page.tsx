import AboutSection from "@/components/home/AboutSection"
import ConstructionOverview from "@/components/home/ConstructionOverview"
import Hero from "@/components/home/Hero"
import Services from "@/components/home/Services"
import SimplifiedContactSection from "@/components/home/SimplifiedContactSection"
import Points from "@/components/home/Points"

import { BusinessData } from "@/components/StructuredData"
import { business, pageMeta } from "@/lib/site"
export const metadata = pageMeta(
  "/",
  `Home Remodeling & Commercial Construction in ${business.region}`,
  `Plan a home remodel, commercial construction project or handyman visit in ${business.region}, including Fort Washington. Contact CSB for a free estimate.`,
  "/images/house-at-dusk.webp",
  "Two-story home with glowing windows at dusk"
)

export default function Home() {
  return (
    <>
      <BusinessData />
      <Hero />
      <ConstructionOverview />
      <Services />
      <AboutSection />
      <Points />
      <SimplifiedContactSection className="py-0" />
    </>
  )
}
