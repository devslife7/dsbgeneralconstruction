import type { Metadata } from "next"
import brand from "./data/brand.json"
import { isVideo } from "./utils"
import type { Work } from "@prisma/client"

const instagram = process.env.INSTAGRAM_HANDLE?.trim().replace(/^@/, "")
const siteUrl = process.env.SITE_URL?.trim()
const domain = "csbgeneralconstruction.com"
const phone = "571-571-4201"
const digits = phone.replace(/\D/g, "")

const telephone = "+1" + digits.slice(-10)

export const serviceAreas = [
  {
    region: "Northern Virginia",
    state: "VA",
    towns: ["Fairfax", "Alexandria", "Arlington", "Springfield", "Annandale"]
  },
  {
    region: "Maryland",
    state: "MD",
    towns: [
      "Fort Washington",
      "National Harbor",
      "Oxon Hill",
      "Temple Hills",
      "Camp Springs",
      "Clinton",
      "Accokeek",
      "Waldorf",
      "Silver Spring",
      "Bethesda"
    ]
  },
  { region: "Washington, DC", state: "DC", towns: ["Washington"] }
]

export const business = {
  name: `${brand.initials} ${brand.descriptor}`,
  region: new Intl.ListFormat("en-US").format(serviceAreas.map(area => area.region)),
  phone,
  telephone,
  whatsapp: "https://wa.me/" + telephone.slice(1),
  email: process.env.PUBLIC_EMAIL?.trim() || "csbgeneralconstruction@gmail.com",
  url: new URL(siteUrl || "https://" + domain).origin,
  instagram: instagram ? `https://www.instagram.com/${encodeURIComponent(instagram)}/` : undefined
}

// On Vercel the custom domain can be set on previews too. Only launch production builds.
const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const onPublicDomain =
  process.env.VERCEL_ENV === "production" &&
  (productionDomain === domain || productionDomain === "www." + domain)
export const ready = !!(
  (siteUrl || onPublicDomain) &&
  business.url.startsWith("https://") &&
  !business.url.endsWith(".example") &&
  /^1?\d{10}$/.test(digits) &&
  !/55501\d{2}$/.test(digits) &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(business.email) &&
  !business.email.toLowerCase().endsWith(".example")
)
export const indexable =
  ready &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production") &&
  !process.env.DATABASE_URL?.includes("dsb_preview")

export const absoluteUrl = (path: string) => new URL(path, business.url).href
export const areaServed = serviceAreas.flatMap(({ state, towns }) => towns.map(town => `${town}, ${state}`))
export const businessId = absoluteUrl("/#business")

export function pageMeta(
  path: string,
  title: string,
  description: string,
  image = "/images/hero-house.webp",
  alt = "Modern two-story home with wood siding and a landscaped walkway"
): Metadata {
  const url = absoluteUrl(path)
  const social = {
    title: `${title} | ${business.name}`,
    description,
    images: [{ url: absoluteUrl(image), alt }]
  }
  return {
    title: { absolute: social.title },
    description,
    alternates: { canonical: url },
    openGraph: { ...social, type: "website", siteName: business.name, locale: "en_US", url },
    twitter: { ...social, card: "summary_large_image" }
  }
}

export function isSample(work: Pick<Work, "id" | "slug" | "files">) {
  return (
    work.id < 0 || work.slug?.startsWith("sample-") || work.files.some(file => file.includes("/samples/v1/"))
  )
}

export function projectImages(files: string[]) {
  return files.filter(file => !isVideo(file)).map(absoluteUrl)
}
