"use server"
import { revalidatePath } from "next/cache"
import type { Prisma } from "@prisma/client"
import { prisma } from "@/lib/db"
import { requireAdmin, withinLimit } from "@/lib/auth"
import { ReviewSchema, idSchema } from "@/lib/validators/review"

async function refreshRating(tx: Prisma.TransactionClient, workId: number) {
  const result = await tx.review.aggregate({ where: { workId }, _avg: { rating: true }, _count: true })
  await tx.work.update({
    where: { id: workId },
    data: { ratingCount: result._count, ratingAvg: result._avg.rating ?? 0 }
  })
}

function refreshReviewPages() {
  revalidatePath("/work", "layout")
  revalidatePath("/")
}

export async function removeComment(id: number) {
  await requireAdmin()
  await prisma.review.update({ where: { id: idSchema.parse(id) }, data: { comment: "" } })
  refreshReviewPages()
}

export async function deleteReview(id: number) {
  await requireAdmin()
  idSchema.parse(id)
  await prisma.$transaction(async tx => {
    const { workId } = await tx.review.findUniqueOrThrow({ where: { id } })
    await tx.$queryRaw`SELECT id FROM "Work" WHERE id=${workId} FOR UPDATE`
    await tx.review.delete({ where: { id } })
    await refreshRating(tx, workId)
  })
  refreshReviewPages()
}

export async function addReview(data: unknown) {
  const parsed = ReviewSchema.safeParse(data)
  if (!parsed.success) return { status: 400, message: "Check your rating, name and comment." }
  const { workId } = parsed.data
  if (!(await withinLimit("review", 30))) return { status: 429, message: "Please try again later." }
  const saved = await prisma.$transaction(async tx => {
    const rows = await tx.$queryRaw<
      { id: number }[]
    >`SELECT id FROM "Work" WHERE id=${workId} AND published FOR UPDATE`
    if (!rows.length) return false
    await tx.review.create({ data: parsed.data })
    await refreshRating(tx, workId)
    return true
  })
  if (!saved) return { status: 404, message: "Project unavailable." }
  refreshReviewPages()
  return { status: 200, message: "Thank you for reviewing this project." }
}
