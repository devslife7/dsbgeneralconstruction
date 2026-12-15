import { useState } from "react"
import { Star, StarHalf } from "@/public/icons/RatingStars"

type RatingProps = {
  ratingCount: number
  ratingAvg: number
  onRate?: (rating: number) => void
}

export default function Rating({ ratingCount, ratingAvg, onRate }: RatingProps) {
  const [preview, setPreview] = useState<number | null>(null)
  const displayed = preview ?? ratingAvg

  return (
    <div className="flex items-center text-gray-600">
      <div className="flex" onMouseLeave={() => setPreview(null)}>
        {[1, 2, 3, 4, 5].map(star => {
          const icon =
            star > displayed && star - 1 < displayed ? (
              <StarHalf size={24} className="text-primary" />
            ) : (
              <Star size={24} className={star <= displayed ? "text-primary" : "text-white"} />
            )
          if (!onRate)
            return (
              <span key={star} aria-hidden>
                {icon}
              </span>
            )

          return (
            <button
              key={star}
              type="button"
              className="flex h-8 w-7 items-center justify-center rounded-sm"
              aria-label={`Rate this project ${star} ${star === 1 ? "star" : "stars"}`}
              aria-haspopup="dialog"
              onMouseEnter={() => setPreview(star)}
              onFocus={event => {
                if (event.currentTarget.matches(":focus-visible")) setPreview(star)
              }}
              onBlur={() => setPreview(null)}
              onClick={() => {
                setPreview(null)
                onRate(star)
              }}
            >
              {icon}
            </button>
          )
        })}
      </div>
      {ratingCount > 0 && (
        <span className="ml-2">
          {ratingAvg}({ratingCount})
        </span>
      )}
    </div>
  )
}
