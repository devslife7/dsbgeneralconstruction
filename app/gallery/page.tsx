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
    <section className="my-container min-h-[calc(100dvh-8rem)] pb-12 pt-8 sm:py-12 lg:pb-20 lg:pt-14">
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
      <h1 className="page-title brand-rule mb-6 sm:mb-8">Project photo gallery</h1>
      {admin && !data.projects && (
        <p className="p-4 text-center">
          Gallery editing requires a published project and an up-to-date database.
        </p>
      )}
      <PhotoGrid {...data} />
    </section>
  )
}
