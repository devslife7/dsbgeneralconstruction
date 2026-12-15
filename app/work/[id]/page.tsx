import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { isAdmin } from "@/lib/auth"
import { project, workPath } from "@/lib/portfolio"
import { pageMeta } from "@/lib/site"
import { isVideo } from "@/lib/utils"
import { notFound } from "next/navigation"
import Rating from "@/components/ui/rating"
import WorkOptions from "@/components/work/work-options"
import ImageGallery from "@/components/work/image-gallery"
import ReviewList from "@/components/work/review-list"

type Props = { params: Promise<{ id: string }> }
export async function generateMetadata({ params }: Props) {
  const work = await project((await params).id, false)
  if (!work) return { robots: { index: false, follow: false } }
  return pageMeta(
    workPath(work),
    work.title + " | Northern Virginia",
    work.description || work.title,
    work.files.find(f => !isVideo(f))
  )
}
export default async function Detail({ params }: Props) {
  const admin = await isAdmin()
  const work = await project((await params).id, admin)
  if (!work) notFound()
  return (
    <section className="my-container mb-12 justify-center lg:flex lg:gap-8">
      <div className="mx-auto min-w-0 max-w-2xl basis-3/4">
        <Link
          className="mb-1 inline-flex items-center gap-2 py-2 font-medium underline opacity-70"
          href="/work"
        >
          <ArrowLeft size={18} /> Back
        </Link>
        <ImageGallery key={JSON.stringify([work.id, work.files])} urlList={work.files} title={work.title} />
      </div>
      <div className="mx-auto mt-5 min-w-0 basis-2/4 break-words sm:max-w-sm">
        {!work.published && <p className="mb-3 text-gray-500">Private project</p>}
        <h1 className="text-xl font-semibold">{work.title}</h1>
        {admin && work.id > 0 && <WorkOptions work={work} />}
        <p className="mt-1 text-gray-500">{work.description}</p>
        <div className="mt-2 flex items-center">
          <Rating
            size={20}
            readOnly
            ratingCount={work.ratingCount}
            ratingAvg={Number((work.ratingAvg ?? 0).toFixed(1))}
            className="text-base"
          />
        </div>
        {work.id > 0 && (
          <ReviewList reviews={work.Reviews} admin={admin} workId={work.id} published={work.published} />
        )}
      </div>
    </section>
  )
}
