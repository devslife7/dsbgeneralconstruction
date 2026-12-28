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
    <section className="my-container pb-12 pt-6 lg:pb-20 lg:pt-8">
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
      <Link
        className="mb-5 inline-flex items-center gap-2 py-2 font-semibold text-neutral-700 underline underline-offset-4"
        href="/work"
      >
        <ArrowLeft size={18} /> Back to our work
      </Link>
      <h1 className="page-title brand-rule mb-7 break-words">{work.title}</h1>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
        <div className="min-w-0">
          <ImageGallery key={JSON.stringify([work.id, work.files])} urlList={work.files} title={work.title} />
        </div>
        <div className="min-w-0 break-words border-t-4 border-primary pt-5">
          {!work.published && <p className="mb-3 text-gray-700">Private project</p>}
          {preview && <p className="mt-2 text-sm text-gray-600">{previewNotice}</p>}
          {admin && work.id > 0 && <WorkOptions work={work} />}
          {work.description && <p className="mt-3 text-gray-700">{work.description}</p>}
          {work.published && (
            <a
              className="mt-4 inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground hover:bg-primary-600"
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
      </div>
    </section>
  )
}
