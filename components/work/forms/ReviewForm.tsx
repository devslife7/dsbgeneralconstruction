import { useState } from "react"
import { addReview } from "@/actions/review"
import { toast } from "sonner"

export default function ReviewForm({
  setFormOpen,
  workId
}: {
  setFormOpen: (open: boolean) => void
  workId: number
}) {
  const [busy, setBusy] = useState(false)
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
      <label>
        Rating
        <select name="rating" required defaultValue="">
          <option value="" disabled>
            Choose a rating
          </option>
          {[5, 4, 3, 2, 1].map(i => (
            <option key={i} value={i}>
              {i} / 5
            </option>
          ))}
        </select>
      </label>
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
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
