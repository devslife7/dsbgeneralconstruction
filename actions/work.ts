"use server"
import { EditWorkSchema, WorkSchemaServer } from "@/lib/validators/work"
import { idSchema } from "@/lib/validators/review"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { checkMedia, removeMedia } from "@/lib/storage"
import { requireAdmin } from "@/lib/auth"
import { MAX_PROJECT_FILES } from "@/lib/constants"
import { displayFile, publicProject } from "@/lib/portfolio"
import { isVideo } from "@/lib/utils"

function refresh() {
  revalidatePath("/work", "layout")
  revalidatePath("/gallery")
  revalidatePath("/sitemap.xml")
}

async function galleryProject(id: number) {
  await requireAdmin()
  const work = await prisma.work.findUniqueOrThrow({ where: { id: idSchema.parse(id) } })
  if (!publicProject(work)) throw Error("Project unavailable")
  return work
}

export async function setGalleryVisibility(workId: number, src: string, visible: boolean) {
  const work = await galleryProject(workId)
  if (
    typeof visible !== "boolean" ||
    typeof src !== "string" ||
    isVideo(src) ||
    !work.files.some(file => displayFile(file) === src)
  )
    throw Error("Invalid gallery photo")

  const photo = { workId, src }
  if (visible) await prisma.galleryExclusion.deleteMany({ where: photo })
  else await prisma.galleryExclusion.upsert({ where: { workId_src: photo }, create: photo, update: {} })
  revalidatePath("/gallery")
}

export async function addGalleryPhotos(id: number, photos: string[]) {
  const { files } = await galleryProject(id)
  const added = WorkSchemaServer.shape.files.parse(photos)
  const next = [...files, ...added]
  if (next.filter(displayFile).length > MAX_PROJECT_FILES || new Set(next).size !== next.length)
    throw Error("Invalid project media")
  await Promise.all(
    added.map(async file => {
      if (isVideo(file) || !(await checkMedia(file)).startsWith("image/")) throw Error("Expected an image")
    })
  )
  await prisma.work.update({
    where: { id, published: true, files: { equals: files } },
    data: { files: next }
  })
  refresh()
}

export async function removeWork(id: number) {
  await requireAdmin()
  const work = await prisma.work.findUniqueOrThrow({ where: { id: idSchema.parse(id) } })
  await removeMedia(work.files)
  await prisma.work.delete({ where: { id } })
  refresh()
}

export async function addWork(data: unknown) {
  await requireAdmin()
  const parsed = WorkSchemaServer.safeParse(data)
  if (!parsed.success) return { success: false }
  await Promise.all(parsed.data.files.map(file => checkMedia(file)))
  await prisma.work.create({ data: { ...parsed.data, published: true } })
  refresh()
  return { success: true }
}

export async function updateWork(data: unknown) {
  await requireAdmin()
  const { id, addedFiles, removedFiles, ...values } = EditWorkSchema.parse(data)
  if (!addedFiles.length && !removedFiles.length) {
    await prisma.work.update({ where: { id }, data: values })
    refresh()
    return { success: true }
  }

  const { files } = await prisma.work.findUniqueOrThrow({ where: { id }, select: { files: true } })
  // Only remove visible files belonging to this project. Keep historical URLs and original sample paths.
  const removed = files.filter(file => {
    const src = displayFile(file)
    return src !== null && removedFiles.includes(src)
  })
  const next = [...files.filter(file => !removed.includes(file)), ...addedFiles]
  const visible = next.filter(displayFile)
  if (
    removed.length !== removedFiles.length ||
    !visible.length ||
    visible.length > MAX_PROJECT_FILES ||
    new Set(next).size !== next.length
  )
    throw Error("Invalid project media")
  await Promise.all(addedFiles.map(file => checkMedia(file)))
  await prisma.work.update({ where: { id, files: { equals: files } }, data: { ...values, files: next } })
  refresh()
  if (removed.length) {
    try {
      const shared = await prisma.work.findMany({
        where: { files: { hasSome: removed } },
        select: { files: true }
      })
      await removeMedia(removed.filter(file => !shared.some(row => row.files.includes(file))))
    } catch {
      return { success: true, warning: "Project saved, but some removed files may still be in storage." }
    }
  }
  return { success: true }
}

export async function setPublished(id: number, published: boolean) {
  await requireAdmin()
  idSchema.parse(id)
  if (typeof published !== "boolean") throw Error("Invalid status")
  if (published) {
    const { files } = await prisma.work.findUniqueOrThrow({ where: { id } })
    if (!files.length) throw Error("Missing media")
    await Promise.all(files.filter(f => !f.startsWith("/projects/")).map(file => checkMedia(file, true)))
  }
  await prisma.work.update({ where: { id }, data: { published } })
  refresh()
}
