import { isAdmin } from "@/lib/auth"
import { portfolio, workPath } from "@/lib/portfolio"
import { business, pageMeta } from "@/lib/site"
import { signOut } from "@/actions/admin"
import AddWorkTrigger from "@/components/work/add-work-trigger"
import { Star } from "lucide-react"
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
  const live = works.filter(w => w.published)
  return (
    <section className="mx-auto mb-10 mt-5 lg:container lg:mt-10 lg:px-8">
      <div className="my-container mb-4">
        <h1 className="mb-1 text-center text-4xl font-bold opacity-70 max-lg:sr-only">Our Work</h1>
        <p className="mx-auto mb-2 hidden text-center opacity-60 lg:block">
          You’re invited to browse a selection of recently completed projects below.
        </p>
        {admin && (
          <div className="flex items-center justify-center gap-5">
            <AddWorkTrigger />
            <form action={signOut}>
              <button className="underline">Sign out</button>
            </form>
          </div>
        )}
      </div>
      {!live.length && <p className="my-container py-12 text-center">New projects are coming soon.</p>}
      <div className="my-container flex flex-wrap justify-center gap-6 lg:gap-4">
        {live.map(({ id, title, slug, description, files, ratingCount, ratingAvg }, i) => (
          <Link
            key={id}
            href={workPath({ id, slug })}
            className="tile w-full overflow-hidden rounded-lg bg-white pb-4 shadow-lg sm:max-w-sm lg:max-w-xs"
          >
            <div
              className={
                files[0]?.includes("/samples/v1/")
                  ? "relative aspect-[1100/820]"
                  : "relative h-[400px] bg-background"
              }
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
                    sizes="(min-width:1024px) 320px, (min-width:640px) 384px, 95vw"
                    className="object-cover"
                    fill
                    preload={i === 0}
                  />
                ))}
            </div>
            <div className="mt-2 break-words px-4">
              <div className="flex items-end justify-between gap-2">
                <h2 className="min-w-0 text-lg font-semibold opacity-80">{title}</h2>
                <span className="flex shrink-0 items-center gap-1 text-sm">
                  <Star className="fill-primary text-primary" size={16} />
                  <span className="opacity-70">
                    {(ratingAvg ?? 0).toFixed(1)}({ratingCount})
                  </span>
                </span>
              </div>
              <p className="mt-1 opacity-60">{description}</p>
            </div>
          </Link>
        ))}
      </div>
      {admin && (
        <section className="my-container mt-14">
          <h2 className="text-2xl">Private projects</h2>
          <p className="mb-4">Only visible to you. Check existing photos and reviews before publishing.</p>
          {works
            .filter(w => !w.published)
            .map(w => (
              <Link className="block border-t py-4" href={workPath(w)} key={w.id}>
                {w.title} · #{w.id}
              </Link>
            ))}
        </section>
      )}
    </section>
  )
}
