import { isAdmin } from "@/lib/auth"
import { portfolio, publicProject, workPath } from "@/lib/portfolio"
import { previewNotice, reviewPreview } from "@/lib/data/review-preview"
import { StructuredData, breadcrumbs } from "@/components/StructuredData"
import { business, pageMeta } from "@/lib/site"
import { signOut } from "@/actions/admin"
import AddWorkTrigger from "@/components/work/add-work-trigger"
import { ArrowUpRight, ImageOff, Star } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { cn, isVideo } from "@/lib/utils"

export const metadata = pageMeta(
  "/work",
  "Northern Virginia Remodeling Portfolio",
  `See ${business.name}’s kitchen remodels, custom storage, stairs and exterior work. Explore project photos and homeowner feedback.`
)
export default async function Work() {
  const admin = await isAdmin()
  const works = await portfolio(admin)
  const live = works
    .filter(w => (admin ? w.published : publicProject(w)))
    .map(work => ({ ...work, ...reviewPreview(work) }))
  return (
    <section className="wrap mb-12 mt-5 lg:mt-10">
      <StructuredData nodes={[breadcrumbs(["Our Work", "/work"])]} />
      <div className="mb-6 text-center lg:mb-8">
        <h1 className="heading">Our Work</h1>
        <p className="mt-2 font-light text-gray-600">
          Explore our remodeling and home improvement projects in Northern Virginia.
        </p>
        {live.some(work => work.previewReviews) && (
          <p className="mt-2 text-sm text-gray-600">{previewNotice}</p>
        )}
        {admin && (
          <div className="mt-4 flex items-center justify-center gap-5">
            <AddWorkTrigger />
            <form action={signOut}>
              <button className="underline">Sign out</button>
            </form>
          </div>
        )}
      </div>
      {!live.length && (
        <p className="py-12 text-center">
          New projects are coming soon.{" "}
          <Link className="underline" href="/services">
            Explore our remodeling and repair services
          </Link>
          .
        </p>
      )}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {live.map(({ id, title, slug, description, files, ratingCount, ratingAvg }, i) => (
          <Link
            key={id}
            href={workPath({ id, slug })}
            className="group overflow-hidden rounded-lg bg-white shadow-sm transition-shadow hover:shadow-md focus-visible:shadow-md"
          >
            <div
              className={cn(
                "relative overflow-hidden bg-background",
                files[0]?.includes("/samples/v1/") ? "aspect-[1100/820]" : "aspect-[7/8]"
              )}
            >
              {files[0] &&
                (isVideo(files[0]) ? (
                  <video
                    className="h-full w-full object-cover"
                    src={files[0]}
                    muted
                    playsInline
                    preload="metadata"
                  />
                ) : (
                  <Image
                    src={files[0]}
                    alt={title}
                    sizes="(min-width:1400px) 316px, (min-width:1280px) calc(25vw - 34px), (min-width:1024px) calc((100vw - 112px) / 3), (min-width:640px) calc(50vw - 28px), calc(100vw - 32px)"
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                    fill
                    preload={i === 0}
                  />
                ))}
            </div>
            <div className="break-words p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-xl font-semibold tracking-tight text-gray-800">{title}</h2>
                <ArrowUpRight aria-hidden className="mt-1 shrink-0 text-primary" size={20} />
              </div>
              {description && <p className="mt-2 text-sm leading-relaxed text-gray-600">{description}</p>}
              {ratingCount > 0 && ratingAvg != null && (
                <span className="mt-3 flex items-center gap-1.5 text-sm text-gray-600">
                  <Star aria-hidden className="fill-primary text-primary" size={16} />
                  {ratingAvg.toFixed(1)} ({ratingCount} {ratingCount === 1 ? "review" : "reviews"})
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
      {admin && (
        <section className="mt-14">
          <h2 className="text-2xl">Private projects</h2>
          <p className="mb-4">Only visible to you. Check existing photos and reviews before publishing.</p>
          {works
            .filter(w => !w.published)
            .map(w => (
              <Link className="flex items-center gap-4 border-t py-4" href={workPath(w)} key={w.id}>
                <PrivatePreview files={w.files} />
                <span className="min-w-0 break-words">
                  {w.title} · #{w.id}
                </span>
              </Link>
            ))}
        </section>
      )}
    </section>
  )
}

function PrivatePreview({ files }: { files: string[] }) {
  const photo = files.find(src => !isVideo(src))
  return (
    <span
      aria-hidden="true"
      className="relative grid aspect-[4/3] w-20 shrink-0 place-items-center overflow-hidden rounded-md bg-gray-200"
    >
      {photo ? (
        <Image src={photo} alt="" fill sizes="80px" className="object-cover" />
      ) : files[0] ? (
        <video src={files[0]} muted playsInline preload="metadata" className="h-full w-full object-cover" />
      ) : (
        <ImageOff size={20} className="text-gray-500" />
      )}
    </span>
  )
}
