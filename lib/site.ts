import brand from "./data/brand.json"

export const business = {
  name: `${brand.initials} ${brand.descriptor}`,
  region: "Northern Virginia",
  towns: ["Fairfax", "Alexandria", "Arlington", "Springfield", "Annandale"],
  phone: process.env.PUBLIC_PHONE || "(703) 555-0142",
  email: process.env.PUBLIC_EMAIL || "csbgeneralconstruction@gmail.com",
  url: new URL(process.env.SITE_URL || "https://csbconstruction.example").origin
}
export const ready = !!(
  process.env.SITE_URL &&
  process.env.PUBLIC_PHONE &&
  process.env.PUBLIC_EMAIL &&
  business.url.startsWith("https://") &&
  business.phone !== "(703) 555-0142" &&
  !business.url.endsWith(".example") &&
  !business.email.endsWith(".example")
)
export function pageMeta(
  path: string,
  title: string,
  description: string,
  image = "/projects/sage-kitchen-1.webp"
) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: business.name, url: path, title, description, images: [image] },
    twitter: { card: "summary_large_image" as const, title, description, images: [image] }
  } as const
}
