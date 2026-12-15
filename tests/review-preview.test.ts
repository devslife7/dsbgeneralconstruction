import { afterEach, expect, it, vi } from "vitest"
import { reviewPreview } from "@/lib/data/review-preview"

const work = { id: 32, slug: "sage-kitchen", published: true, ratingCount: 0 }
afterEach(() => vi.unstubAllEnvs())

it("restores seven portfolio entries with counts and averages derived from the displayed reviews", () => {
  vi.stubEnv("NODE_ENV", "development")
  const slugs = [
    "great-room",
    "custom-storage",
    "double-vanity",
    "open-kitchen",
    "sage-kitchen",
    "stone-house"
  ]
  const reviews = slugs.flatMap(slug => {
    const preview = reviewPreview({ ...work, slug })!
    const { previewReviews, ratingCount, ratingAvg } = preview
    expect(ratingCount).toBe(previewReviews.length)
    expect(ratingAvg).toBe(slug === "sage-kitchen" ? 4.5 : 5)
    return previewReviews
  })
  expect(reviews).toHaveLength(7)
  expect(new Set(reviews.map(review => review.name)).size).toBe(7)
})

it("excludes previews in production, on private projects and after a customer submission", () => {
  vi.stubEnv("NODE_ENV", "production")
  vi.stubEnv("VERCEL_ENV", "production")
  expect(reviewPreview(work)).toBeNull()
  vi.stubEnv("VERCEL_ENV", "preview")
  expect(reviewPreview(work)).toBeTruthy()
  expect(reviewPreview({ ...work, published: false })).toBeNull()
  expect(reviewPreview({ ...work, ratingCount: 1 })).toBeNull()
  expect(reviewPreview({ ...work, slug: "classic-kitchen" })).toBeNull()
})
