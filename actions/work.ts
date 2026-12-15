"use server"
import { EditWorkSchema, WorkSchemaServer } from "@/lib/validators/work"
import { idSchema } from "@/lib/validators/review"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { checkMedia, removeMedia } from "@/lib/storage"
import { requireAdmin } from "@/lib/auth"
import { MAX_PROJECT_FILES } from "@/lib/constants"
import { displayFile } from "@/lib/portfolio"

function refresh() {
  revalidatePath("/work", "layout")
  revalidatePath("/sitemap.xml")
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
