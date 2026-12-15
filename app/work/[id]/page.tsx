import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { isAdmin } from "@/lib/auth"
import { project, publicProject, workPath } from "@/lib/portfolio"
import { previewNotice, reviewPreview } from "@/lib/data/review-preview"
import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { absoluteUrl, business, isSample, pageMeta, projectImages } from "@/lib/site"
import { isVideo } from "@/lib/utils"
import { notFound } from "next/navigation"
import WorkOptions from "@/components/work/work-options"
import ImageGallery from "@/components/work/image-gallery"
import ReviewList from "@/components/work/review-list"

type Props = { params: Promise<{ id: string }> }
export async function generateMetadata({ params }: Props) {
  const work = await project((await params).id, false)
  if (!work || isSample(work)) return { robots: { index: false, follow: false } }
  const photo = work.files.find(f => !isVideo(f))
  const description =
    work.description?.trim() ||
    `Explore ${work.title}, a Northern Virginia home improvement project by ${business.name}. Ask for a free estimate for similar work.`
  return pageMeta(workPath(work), work.title, description, photo, photo ? work.title : undefined)
}
export default async function Detail({ params }: Props) {
  const admin = await isAdmin()
  const work = await project((await params).id, admin)
  if (!work || (!admin && !publicProject(work))) notFound()
  const preview = reviewPreview(work)
  const { ratingCount, ratingAvg } = preview ?? work
  return (
    <section className="my-container mb-12 justify-center lg:flex lg:gap-8">
      {work.published && !isSample(work) && (
        <StructuredData
          nodes={[
            breadcrumbs(["Our Work", "/work"], [work.title, workPath(work)]),
            {
              "@type": "ImageGallery",
              name: work.title,
              url: absoluteUrl(workPath(work)),
              description: work.description || undefined,
              image: projectImages(work.files)
            }
          ]}
        />
      )}
      <div className="mx-auto min-w-0 max-w-2xl basis-3/4">
        <Link
          className="mb-1 inline-flex items-center gap-2 py-2 font-medium underline opacity-70"
          href="/work"
        >
          <ArrowLeft size={18} /> Back to our work
        </Link>
        <ImageGallery key={JSON.stringify([work.id, work.files])} urlList={work.files} title={work.title} />
      </div>
      <div className="mx-auto mt-5 min-w-0 basis-2/4 break-words sm:max-w-sm">
        {!work.published && <p className="mb-3 text-gray-500">Private project</p>}
        <h1 className="text-xl font-semibold">{work.title}</h1>
        {preview && <p className="mt-2 text-sm text-gray-600">{previewNotice}</p>}
        {admin && work.id > 0 && <WorkOptions work={work} />}
        {work.description && <p className="mt-3 text-gray-500">{work.description}</p>}
        {work.published && (
          <a
            className="mt-4 inline-block font-medium text-[#08784c] underline underline-offset-4"
            target="_blank"
            rel="noopener noreferrer"
            href={`${business.whatsapp}?text=${encodeURIComponent("Hi CSB, I'd like an estimate for a project like this one. " + absoluteUrl(workPath(work)))}`}
          >
            Ask about similar work on WhatsApp
          </a>
        )}
        <ReviewList
          reviews={preview?.previewReviews ?? work.Reviews}
          admin={admin && !preview}
          workId={work.id}
          canReview={work.id > 0 && work.published}
          ratingCount={ratingCount}
          ratingAvg={Number((ratingAvg ?? 0).toFixed(1))}
        />
      </div>
    </section>
  )
}
