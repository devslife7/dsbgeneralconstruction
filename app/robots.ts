import type { MetadataRoute } from "next"
import { business, ready } from "@/lib/site"
export default function robots(): MetadataRoute.Robots {
  return ready
    ? { rules: { userAgent: "*", allow: "/", disallow: "/admin" }, sitemap: business.url + "/sitemap.xml" }
    : { rules: { userAgent: "*", disallow: "/" } }
}
