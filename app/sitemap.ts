import type { MetadataRoute } from "next"
import { business, ready } from "@/lib/site"
import { portfolio, workPath } from "@/lib/portfolio"
import { navigationLinks } from "@/lib/data/navigationLinks"
export const dynamic = "force-dynamic"
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!ready) return []
  return [...navigationLinks.map(l => l.href), ...(await portfolio()).map(workPath)].map(path => ({
    url: business.url + path
  }))
}
