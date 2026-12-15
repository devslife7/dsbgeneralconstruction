import "server-only"
import { Prisma } from "@prisma/client"
import { prisma } from "./db"
import { portfolio, publicProject } from "./portfolio"
import { isVideo } from "./utils"

export async function gallery(admin = false) {
  // The portfolio already orders projects newest first. Keep each project's cover first.
  const works = (await portfolio()).filter(publicProject)
  const hidden = new Set<string>()
  let editable = works.some(work => work.id > 0)
  if (editable) {
    try {
      const exclusions = await prisma.galleryExclusion.findMany({
        where: { workId: { in: works.map(work => work.id) } }
      })
      for (const { workId, src } of exclusions) hidden.add(workId + ":" + src)
    } catch (error) {
      // Keep the public grid available before the gallery migration is deployed.
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021")) throw error
      editable = false
    }
  }
  const photos = works.flatMap(({ id, title, files }) =>
    files
      .filter(src => !isVideo(src))
      .flatMap((src, index) => {
        const key = id + ":" + src
        const excluded = hidden.has(key)
        if (excluded && !admin) return []
        return [{ key, workId: id, src, alt: title + ", photo " + (index + 1), excluded }]
      })
  )
  const projects =
    admin && editable ? works.map(({ id, title, files }) => ({ id, title, count: files.length })) : undefined
  return { photos, projects }
}

export type GalleryData = Awaited<ReturnType<typeof gallery>>
