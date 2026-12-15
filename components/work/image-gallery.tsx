"use client"
import Image from "next/image"
import { useRef, useState } from "react"
import { isVideo } from "@/lib/utils"
import { Modal } from "@/components/ui/modal"
import { ArrowLeft, ArrowRight, Expand } from "lucide-react"

export default function ImageGallery({ urlList, title }: { urlList: string[]; title: string }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [broken, setBroken] = useState<string[]>([])
  const start = useRef<{ x: number; y: number } | null>(null)
  const file = urlList[index]
  const slide = (step: number) => setIndex(prev => (prev + step + urlList.length) % urlList.length)
  const media = (large: boolean) => (
    <div
      className={
        "relative touch-pan-y overflow-hidden rounded-lg " +
        (large
          ? "h-[66vh]"
          : file?.includes("/samples/v1/")
            ? "aspect-[1100/820]"
            : "mx-auto h-[500px] max-w-[400px]")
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
      {!file || broken.includes(file) ? (
        <p className="p-6">Media unavailable</p>
      ) : isVideo(file) ? (
        <video
          className="h-full w-full"
          key={file}
          playsInline
          controls
          src={file}
          onError={() => setBroken([...broken, file])}
        />
      ) : (
        <Image
          fill
          src={file}
          alt={title + ", photo " + (index + 1)}
          sizes={large ? "95vw" : "(min-width:760px) 44vw, 92vw"}
          loading="eager"
          className={large ? "object-contain" : "object-cover"}
          onError={() => setBroken([...broken, file])}
        />
      )}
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
      <div className="mt-3 flex items-center justify-between">
        {controls}
        <Modal open={open} onOpenChange={setOpen}>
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
              className="relative h-[100px] w-[23%] max-w-[134px] shrink-0 overflow-hidden rounded-lg bg-black/5 opacity-60 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-primary"
              key={src}
              onClick={() => setIndex(i)}
              aria-pressed={index === i}
              aria-label={"Show item " + (i + 1)}
            >
              {broken.includes(src) ? (
                i + 1
              ) : isVideo(src) ? (
                <video src={src} muted preload="metadata" className="h-full w-full object-cover" />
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
