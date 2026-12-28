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
import { isVideo } from "@/lib/utils"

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
    <section aria-labelledby="work-title" className="my-container pb-12 pt-8 sm:py-12 lg:pb-20 lg:pt-14">
      <StructuredData nodes={[breadcrumbs(["Our Work", "/work"])]} />
      <div className="mb-6 sm:mb-8">
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-6">
          <h1 id="work-title" className="page-title brand-rule">Our Work</h1>
          <div className="max-w-lg">
            <p className="text-base font-medium leading-snug text-neutral-800 sm:text-xl">
              Explore our remodeling and home improvement projects in Northern Virginia.
            </p>
            {live.some(work => work.previewReviews) && (
              <p className="mt-2 text-sm text-neutral-600">{previewNotice}</p>
            )}
          </div>
        </div>
        {admin && (
          <div className="mt-5 flex flex-wrap items-center gap-5">
            <AddWorkTrigger />
            <form action={signOut}>
              <button className="underline">Sign out</button>
            </form>
          </div>
        )}
      </div>
      {!live.length && (
        <p className="border-t border-neutral-300 py-8">
          New projects are coming soon.{" "}
          <Link className="underline" href="/services">
            Explore our remodeling and repair services
          </Link>
          .
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        {live.map(({ id, title, slug, description, files, ratingCount, ratingAvg }, i) => (
          <Link
            key={id}
            href={workPath({ id, slug })}
            className="group flex min-w-0 flex-col bg-custom-black text-white"
          >
            <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-neutral-800 lg:aspect-[3/2]">
              {!files[0] ? (
                <ImageOff aria-hidden className="size-8 text-neutral-400" />
              ) : isVideo(files[0]) ? (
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
                  alt=""
                  sizes="(min-width:1400px) 656px, (min-width:1024px) calc(50vw - 44px), (min-width:768px) calc(50vw - 28px), calc(100vw - 32px)"
                  className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                  fill
                  preload={i === 0}
                />
              )}
            </div>
            <div className="flex flex-1 flex-col break-words p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="min-w-0 text-2xl font-bold leading-tight tracking-tight lg:text-3xl">{title}</h2>
                <span className="grid size-9 shrink-0 place-items-center bg-primary text-primary-foreground group-hover:bg-primary-400 sm:size-10">
                  <ArrowUpRight aria-hidden size={22} />
                </span>
              </div>
              {description && <p className="mt-2 max-w-prose leading-relaxed text-neutral-200">{description}</p>}
              {ratingCount > 0 && ratingAvg != null && (
                <span className="mt-auto flex items-center gap-2 pt-5 text-sm text-neutral-200">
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
          <h2 className="text-3xl font-bold tracking-tight">Private projects</h2>
          <p className="mb-4 mt-2 text-neutral-700">Only visible to you. Check existing photos and reviews before publishing.</p>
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
