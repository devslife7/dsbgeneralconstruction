import type { MetadataRoute } from "next"
import { absoluteUrl, indexable, isSample, projectImages } from "@/lib/site"
import { portfolio, workPath } from "@/lib/portfolio"
import { navigationLinks } from "@/lib/data/navigationLinks"
import { servicePages, servicePath } from "@/lib/data/service-pages"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexable) return []
  const projects = (await portfolio()).filter(work => !isSample(work))
  return [
    ...navigationLinks.map(({ href }) => ({ url: absoluteUrl(href) })),
    ...servicePages.map(service => ({
      url: absoluteUrl(servicePath(service)),
      images: [absoluteUrl(service.image)]
    })),
    ...projects.map(work => ({ url: absoluteUrl(workPath(work)), images: projectImages(work.files) }))
  ]
}
