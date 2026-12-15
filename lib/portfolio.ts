import "server-only"
import { cache } from "react"
import { indexable, isSample, ready } from "./site"
import fallback from "./data/projects.json"
import { prisma } from "./db"
import { idSchema } from "./validators/review"
import type { Work } from "@prisma/client"
import { hostname } from "./data/blob.json"

// Existing sample blobs have the previous initials baked into the drawings.
export function displayFile(file: string) {
  if (file.startsWith("/projects/")) return file
  if (!file.startsWith("https://" + hostname + "/")) return null
  const path = file.slice(("https://" + hostname).length)
  return /^\/samples\/v1\/(kitchen|porch|shelving|fence)-[12]\.webp$/.test(path) ? path : file
}

// Older private records may still contain inaccessible S3 links. Keep the original rows unchanged.
function withSupportedFiles<T extends Work>(work: T): T {
  return {
    ...work,
    files: work.files.map(displayFile).filter(file => file !== null)
  }
}

export const workPath = (work: Pick<Work, "slug" | "id">) => "/work/" + (work.slug ?? work.id)

export function publicProject(work: Work) {
  return work.published && (!indexable || !isSample(work))
}

const offline = fallback.map((p, i) => ({
  ...p,
  id: -(i + 1),
  published: true,
  ratingCount: 0,
  ratingAvg: 0,
  Reviews: []
}))

export const portfolio = cache(async (admin = false): Promise<Work[]> => {
  try {
    const rows = await prisma.work.findMany({
      where: admin ? {} : { published: true },
      orderBy: { id: "desc" }
    })
    return rows.map(withSupportedFiles)
  } catch {
    console.error("Portfolio unavailable. Check DATABASE_URL and migrations.")
    return ready ? [] : offline
  }
})

export const project = cache(async (key: string, admin: boolean) => {
  const numeric = /^[1-9]\d*$/.test(key)
  if (numeric && !idSchema.safeParse(Number(key)).success) return null
  try {
    const work = await prisma.work.findFirst({
      where: { ...(numeric ? { id: Number(key) } : { slug: key }), ...(!admin && { published: true }) },
      include: { Reviews: { orderBy: { id: "desc" } } }
    })
    return work ? withSupportedFiles(work) : null
  } catch {
    return ready ? null : (offline.find(p => p.slug === key) ?? null)
  }
})
