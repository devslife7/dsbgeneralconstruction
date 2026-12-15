"use client"
import { Star } from "lucide-react"
import type { Review } from "@prisma/client"
import { deleteReview } from "@/actions/review"
import { useState } from "react"
import { toast } from "sonner"
import ReviewForm from "./forms/ReviewForm"
import { Modal } from "../ui/modal"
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
            <h3 className="font-medium text-gray-800">{r.name}</h3>
            <p className="text-gray-500">{r.comment}</p>
          </div>
          <span className="flex gap-1">
            {r.rating}
            <Star size={19} className="fill-primary text-primary" />
          </span>
          {admin && (
            <button
              className="mt-3 underline"
              onClick={async () => {
                if (confirm("Delete this review?"))
                  try {
                    await deleteReview(r.id)
                  } catch {
                    toast.error("Could not delete this review.")
                  }
              }}
            >
              Delete review
            </button>
          )}
        </article>
      ))}
    </section>
  )
}
