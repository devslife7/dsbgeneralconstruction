import Image from "next/image"
import { Film, Play } from "lucide-react"

export function VideoPreview({
  photo,
  sizes,
  play = false
}: {
  photo?: string
  sizes: string
  play?: boolean
}) {
  const Icon = play ? Play : Film
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 grid place-items-center overflow-hidden bg-neutral-800"
    >
      <Image
        src={photo ?? "/svgs/house-elevation.svg#light"}
        alt=""
        fill
        sizes={sizes}
        unoptimized={!photo || photo.startsWith("blob:")}
        className={photo ? "object-cover" : "object-contain p-3"}
      />
      <span
        className={`relative grid place-items-center rounded-full bg-black/75 text-white ${play ? "size-14" : "size-8"}`}
      >
        <Icon className={play ? "size-6 fill-current" : "size-4"} />
      </span>
    </span>
  )
}
