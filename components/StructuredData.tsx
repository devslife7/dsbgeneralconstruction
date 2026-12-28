import { absoluteUrl, areaServed, business, businessId, indexable } from "@/lib/site"

export function StructuredData({ nodes }: { nodes: object[] }) {
  if (!indexable) return null
  const graph = { "@context": "https://schema.org", "@graph": nodes }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }}
    />
  )
}

export function BusinessData() {
  return (
    <StructuredData
      nodes={[
        {
          "@type": "WebSite",
          "@id": absoluteUrl("/#website"),
          name: business.name,
          url: absoluteUrl("/"),
          publisher: { "@id": businessId }
        },
        {
          // Service-area business with no confirmed public storefront.
          "@type": "Organization",
          "@id": businessId,
          name: business.name,
          url: absoluteUrl("/"),
          description: `General contractor providing home remodeling, commercial construction and handyman services in ${business.region}.`,
          logo: absoluteUrl("/icons/mainLogo.png"),
          image: absoluteUrl("/images/house-at-dusk.webp"),
          email: business.email,
          telephone: business.telephone,
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "Estimates",
            name: "WhatsApp",
            url: business.whatsapp,
            telephone: business.telephone
          },
          areaServed,
          sameAs: business.instagram ? [business.instagram] : undefined
        }
      ]}
    />
  )
}

export function breadcrumbs(...trail: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...trail].map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(path)
    }))
  }
}
