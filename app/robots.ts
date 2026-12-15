import type { MetadataRoute } from "next"
import { business, indexable } from "@/lib/site"
export default function robots(): MetadataRoute.Robots {
  return indexable
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: business.url + "/sitemap.xml" }
    : { rules: { userAgent: "*", disallow: "/" } }
}
