"use client"
import { Star } from "lucide-react"
import type { Review } from "@prisma/client"
import { deleteReview, removeComment } from "@/actions/review"
import { useState } from "react"
import { toast } from "sonner"
import ReviewForm from "./forms/ReviewForm"
import { Modal } from "../ui/modal"
import Rating from "../ui/rating"

function ReviewActions({ review }: { review: Review }) {
  const [busy, setBusy] = useState(false)

  async function remove(target: "comment" | "review") {
    const commentOnly = target === "comment"
    const message = commentOnly
      ? `Permanently remove the comment by ${review.name}? Their name and star rating will stay visible.`
      : `Permanently delete the entire review by ${review.name}, including the star rating?`
    if (!confirm(message)) return

    setBusy(true)
    try {
      if (commentOnly) await removeComment(review.id)
      else await deleteReview(review.id)
      toast.success(commentOnly ? "Comment removed. Rating kept." : "Review deleted.")
    } catch {
      toast.error(`Could not remove this ${target}. Check your admin sign-in and try again.`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-1 flex flex-wrap gap-x-4 text-sm underline-offset-4">
      {review.comment && (
        <button
          type="button"
          className="min-h-10 text-gray-700 underline disabled:opacity-50"
          disabled={busy}
          onClick={() => remove("comment")}
        >
          Remove comment
        </button>
      )}
      <button
        type="button"
        className="min-h-10 text-red-700 underline disabled:opacity-50"
        disabled={busy}
        onClick={() => remove("review")}
      >
        Delete review
      </button>
    </div>
  )
}

export default function ReviewList({
  reviews,
  admin,
  workId,
  canReview,
  ratingCount,
  ratingAvg
}: {
  reviews: Review[]
  admin: boolean
  workId: number
  canReview: boolean
  ratingCount: number
  ratingAvg: number
}) {
  // null closes the dialog, while zero opens it without a selected star.
  const [initialRating, setInitialRating] = useState<number | null>(null)
  const setOpen = (open: boolean) => setInitialRating(open ? 0 : null)
  return (
    <section className="mt-6 border-t border-neutral-300 pt-5">
      <h2 className="mb-3 text-2xl font-bold tracking-tight">Reviews</h2>
      <Rating
        ratingAvg={ratingAvg}
        ratingCount={ratingCount}
        onRate={canReview ? setInitialRating : undefined}
      />
      {canReview && (
        <Modal open={initialRating !== null} onOpenChange={setOpen}>
          <Modal.Trigger className="cta mt-3 px-3 text-sm">Add Review +</Modal.Trigger>
          <Modal.Content title="Review this project">
            <ReviewForm workId={workId} setFormOpen={setOpen} initialRating={initialRating ?? 0} />
          </Modal.Content>
        </Modal>
      )}
      {reviews.map(r => (
        <article className="flex gap-2 py-4" key={r.id}>
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-800 text-xl uppercase text-white"
          >
            {r.name.charAt(0)}
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <div className="flex items-start justify-between gap-2">
              <h3 className="min-w-0 font-medium text-gray-800">{r.name}</h3>
              <span className="flex shrink-0 items-center gap-1 text-base">
                {r.rating}
                <Star aria-hidden size={19} className="fill-primary text-primary" />
                <span className="sr-only">out of 5 stars</span>
              </span>
            </div>
            {r.comment && <p className="text-gray-700">{r.comment}</p>}
            {admin && <ReviewActions review={r} />}
          </div>
        </article>
      ))}
    </section>
  )
}
