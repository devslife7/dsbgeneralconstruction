"use client"
import Image from "next/image"
import { useRef, useState } from "react"
import { isVideo } from "@/lib/utils"
import { Modal } from "@/components/ui/modal"
import { ArrowLeft, ArrowRight, Expand } from "lucide-react"
import { VideoPreview } from "./video-preview"

function SlidePhoto({ src, label, large, showThumbnail, onError }: {
  src: string
  label: string
  large: boolean
  showThumbnail: boolean
  onError: () => void
}) {
  const [ready, setReady] = useState(false)
  return (
    <>
      {label && showThumbnail && !ready && (
        <Image src={src} alt="" aria-hidden fill sizes="134px" loading="eager" className="object-contain" />
      )}
      <Image
        fill
        src={src}
        alt={label}
        aria-hidden={!label}
        sizes={large
          ? "(min-width:1152px) 1100px, 95vw"
          : "(min-width:1400px) 770px, (min-width:1024px) 58vw, 100vw"}
        loading="eager"
        fetchPriority={label ? "high" : "low"}
        className={label ? "object-contain" : "pointer-events-none object-contain opacity-0"}
        onLoad={() => setReady(true)}
        onError={onError}
      />
    </>
  )
}

export default function ImageGallery({ urlList, title }: { urlList: string[]; title: string }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [broken, setBroken] = useState<string[]>([])
  const start = useRef<{ x: number; y: number } | null>(null)
  const file = urlList[index]
  const photo = urlList.find(src => !isVideo(src) && !broken.includes(src))
  const select = (next: number) => {
    setPlaying(false)
    setIndex(next)
  }
  const slide = (step: number) => {
    setPlaying(false)
    setIndex(current => (current + step + urlList.length) % urlList.length)
  }
  const nextIndex = (index + 1) % urlList.length
  const previousIndex = (index + urlList.length - 1) % urlList.length
  const media = (large: boolean) => (
    <div
      className={
        "relative touch-pan-y overflow-hidden bg-custom-black text-white " +
        (large
          ? "h-[66vh]"
          : "aspect-[4/3]")
      }
      onTouchStart={e => {
        const t = e.touches[0]
        start.current = { x: t.clientX, y: t.clientY }
      }}
      onTouchEnd={e => {
        if (!start.current || urlList.length < 2) return
        const t = e.changedTouches[0]
        const dx = t.clientX - start.current.x
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - start.current.y)) slide(dx > 0 ? -1 : 1)
        start.current = null
      }}
    >
      {urlList.map((src, i) => {
        const active = i === index
        const adjacent = i === nextIndex || i === previousIndex
        if ((!active && (!adjacent || large !== open)) || isVideo(src) || broken.includes(src)) return null
        return (
          <SlidePhoto
            key={i}
            src={src}
            label={active ? title + ", photo " + (i + 1) : ""}
            large={large}
            showThumbnail={i !== 0 || large}
            onError={() => setBroken(previous => previous.includes(src) ? previous : [...previous, src])}
          />
        )
      })}
      {!file || broken.includes(file) ? (
        <p className="p-6">Media unavailable</p>
      ) : isVideo(file) ? (
        playing && large === open ? (
          <video
            className="h-full w-full"
            key={file}
            playsInline
            controls
            autoPlay
            aria-label={title + ", video " + (index + 1)}
            src={file}
            onError={() => setBroken(previous => [...previous, file])}
          />
        ) : (
          <button
            type="button"
            className="absolute inset-0"
            aria-label={"Play " + title + ", video " + (index + 1)}
            onClick={() => setPlaying(true)}
          >
            <VideoPreview photo={photo} sizes={large ? "95vw" : "(min-width:1024px) 58vw, 100vw"} play />
          </button>
        )
      ) : null}
    </div>
  )
  const controls = urlList.length > 1 && (
    <div className="flex items-center gap-4">
      <button className="p-3" aria-label="Previous photo" onClick={() => slide(-1)}>
        <ArrowLeft />
      </button>
      <span aria-live="polite">
        {index + 1} / {urlList.length}
      </span>
      <button className="p-3" aria-label="Next photo" onClick={() => slide(1)}>
        <ArrowRight />
      </button>
    </div>
  )
  return (
    <>
      {media(false)}
      <div className="flex items-center justify-between border-t-2 border-primary bg-custom-black px-1 text-white">
        {controls}
        <Modal open={open} onOpenChange={value => {
          setPlaying(false)
          setOpen(value)
        }}>
          <Modal.Trigger className="flex gap-2 p-3">
            <Expand size={20} />
            Enlarge
          </Modal.Trigger>
          <Modal.Content className="max-h-[95dvh] overflow-y-auto sm:max-w-6xl" title={title}>
            {media(true)}
            {controls}
          </Modal.Content>
        </Modal>
      </div>
      {urlList.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-auto p-2">
          {urlList.map((src, i) => (
            <button
              className="relative h-[100px] w-[23%] max-w-[134px] shrink-0 overflow-hidden bg-black/5 opacity-60 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-primary"
              key={src}
              onClick={() => select(i)}
              aria-pressed={index === i}
              aria-label={`Show ${isVideo(src) ? "video" : "photo"} ${i + 1}`}
            >
              {broken.includes(src) ? (
                i + 1
              ) : isVideo(src) ? (
                <VideoPreview photo={photo} sizes="134px" />
              ) : (
                <Image src={src} alt="" fill sizes="134px" className="object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
