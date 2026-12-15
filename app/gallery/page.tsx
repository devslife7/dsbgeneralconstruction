import { isAdmin } from "@/lib/auth"
import { gallery } from "@/lib/gallery"
import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { absoluteUrl, business, pageMeta } from "@/lib/site"
import PhotoGrid from "./photo-grid"

export const metadata = pageMeta(
  "/gallery",
  "Project Photo Gallery",
  `Browse photos from ${business.name}’s latest remodeling and construction projects in Northern Virginia.`
)

export default async function GalleryPage() {
  const admin = await isAdmin()
  const data = await gallery(admin)
  return (
    <section className="min-h-[calc(100dvh-8rem)]">
      <StructuredData
        nodes={[
          breadcrumbs(["Gallery", "/gallery"]),
          {
            "@type": "ImageGallery",
            url: absoluteUrl("/gallery"),
            name: "Project photo gallery",
            image: data.photos.filter(photo => !photo.excluded).map(photo => absoluteUrl(photo.src))
          }
        ]}
      />
      <h1 className="sr-only">Project photo gallery</h1>
      {admin && !data.projects && (
        <p className="p-4 text-center">
          Gallery editing requires a published project and an up-to-date database.
        </p>
      )}
      <PhotoGrid {...data} />
    </section>
  )
}
