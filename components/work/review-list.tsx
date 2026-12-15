"use client"
import { Star } from "lucide-react"
import type { Review } from "@prisma/client"
import { deleteReview, removeComment } from "@/actions/review"
import { useState } from "react"
import { toast } from "sonner"
import ReviewForm from "./forms/ReviewForm"
import { Modal } from "../ui/modal"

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
  published
}: {
  reviews: Review[]
  admin: boolean
  workId: number
  published: boolean
}) {
  const [open, setOpen] = useState(false)
  return (
    <section className="mt-6">
      <h2 className="sr-only">Reviews</h2>
      {published && (
        <Modal open={open} onOpenChange={setOpen}>
          <Modal.Trigger className="cta px-3 text-sm">Add Review +</Modal.Trigger>
          <Modal.Content title="Review this project">
            <ReviewForm workId={workId} setFormOpen={setOpen} />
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
            {r.comment && <p className="text-gray-500">{r.comment}</p>}
            {admin && <ReviewActions review={r} />}
          </div>
        </article>
      ))}
    </section>
  )
}
