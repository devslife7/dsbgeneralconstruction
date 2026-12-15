import { useState } from "react"
import { addReview } from "@/actions/review"
import { Star } from "@/public/icons/RatingStars"
import { toast } from "sonner"

export default function ReviewForm({
  setFormOpen,
  initialRating,
  workId
}: {
  setFormOpen: (open: boolean) => void
  initialRating: number
  workId: number
}) {
  const [busy, setBusy] = useState(false)
  const [rating, setRating] = useState(initialRating)
  return (
    <form
      className="fields space-y-5"
      onSubmit={async e => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        setBusy(true)
        try {
          const result = await addReview({
            workId,
            name: fd.get("name"),
            comment: fd.get("comment"),
            rating: Number(fd.get("rating"))
          })
          if (result.status !== 200) {
            toast.error(result.message)
            return
          }
          toast.success(result.message)
          setFormOpen(false)
        } catch {
          toast.error("Could not post your review.")
        } finally {
          setBusy(false)
        }
      }}
    >
      <fieldset>
        <legend className="text-sm font-medium">Rating</legend>
        <div className="-ml-1.5 mt-1 flex">
          {[1, 2, 3, 4, 5].map(star => (
            <label key={star} className="relative p-1.5">
              <input
                type="radio"
                name="rating"
                value={star}
                aria-label={star === 1 ? "1 star" : `${star} stars`}
                required
                checked={rating === star}
                onChange={() => setRating(star)}
                className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <Star
                size={32}
                fill={star <= rating ? "currentColor" : "none"}
                className="pointer-events-none rounded-sm text-primary transition-transform peer-hover:scale-110 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-700 peer-focus-visible:ring-offset-2"
              />
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        Name
        <input name="name" autoFocus={initialRating > 0} required minLength={2} maxLength={80} />
      </label>
      <label>
        Comment
        <textarea name="comment" required minLength={3} maxLength={1500} />
      </label>
      <button className="cta" disabled={busy}>
        {busy ? "Posting…" : "Post review"}
      </button>
    </form>
  )
}
