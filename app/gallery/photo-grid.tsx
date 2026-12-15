"use client"

import Image from "next/image"
import dynamic from "next/dynamic"
import { useRef, useState, useTransition } from "react"
import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react"
import { toast } from "sonner"
import type { GalleryData } from "@/lib/gallery"
import { setGalleryVisibility } from "@/actions/work"
import { cn } from "@/lib/utils"

const AddPhotos = dynamic(() => import("./add-photos"))
type Photo = GalleryData["photos"][number]

function VisibilityButton({ photo }: { photo: Photo }) {
  const [pending, startTransition] = useTransition()
  const { excluded, workId, src, alt } = photo
  return (
    <button
      className="absolute bottom-2 right-2 flex min-h-10 items-center gap-1 rounded-md bg-white px-3 text-sm font-medium shadow-sm hover:bg-primary-100 disabled:opacity-70"
      aria-label={(excluded ? "Add to gallery — " : "Remove from gallery — ") + alt}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          try {
            await setGalleryVisibility(workId, src, excluded)
            toast.success(excluded ? "Photo added back to the gallery." : "Photo removed from the gallery.")
          } catch {
            toast.error("Could not update the gallery. Refresh and try again.")
          }
        })
      }
    >
      {excluded ? <Plus size={16} /> : <Minus size={16} />}
      {pending ? "Saving…" : excluded ? "Add back" : "Remove"}
    </button>
  )
}

export default function PhotoGrid({ photos, projects }: GalleryData) {
  const [editing, setEditing] = useState(false)
  const [index, setIndex] = useState<number | null>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const items = editing ? photos : photos.filter(photo => !photo.excluded)
  const current = index === null ? null : items[index]
  const step = (by: number) => setIndex(i => ((i ?? 0) + by + items.length) % items.length)
  const control =
    "absolute grid size-12 place-items-center rounded-full bg-black/60 text-white hover:bg-black focus-visible:outline-primary"

  return (
    <>
      {projects && (
        <div className="flex flex-wrap items-center justify-center gap-4 px-4 pb-5">
          <button
            className="min-h-10 font-medium underline underline-offset-4"
            onClick={() => setEditing(!editing)}
          >
            {editing ? "Done" : "Edit gallery"}
          </button>
          <AddPhotos projects={projects} />
          {editing && (
            <p className="w-full text-center text-sm text-gray-600">
              Removed photos stay on their project pages. Use Add back to show them here again.
            </p>
          )}
        </div>
      )}
      {!items.length && <p className="py-16 text-center">No gallery photos yet.</p>}
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-4 lg:gap-2">
        {items.map((photo, i) => (
          <div key={photo.key} className="relative aspect-square bg-muted">
            <button
              className="group absolute inset-0 cursor-zoom-in overflow-hidden focus-visible:-outline-offset-4"
              onClick={() => {
                setIndex(i)
                viewer.current?.showModal()
              }}
              aria-label={"Enlarge " + photo.alt}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                preload={i === 0}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className={cn(
                  "object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]",
                  photo.excluded && "opacity-30 grayscale"
                )}
              />
            </button>
            {editing && <VisibilityButton photo={photo} />}
          </div>
        ))}
      </div>
      <dialog
        ref={viewer}
        aria-label="Project photo viewer"
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none touch-pinch-zoom overscroll-contain bg-black text-white backdrop:bg-black"
        onClose={() => setIndex(null)}
        onKeyDown={e => {
          if (e.key === "ArrowRight") step(1)
          if (e.key === "ArrowLeft") step(-1)
        }}
        onTouchStart={e => {
          const t = e.touches[0]
          touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
        }}
        onTouchEnd={e => {
          if (!touch.current) return
          const t = e.changedTouches[0]
          const dx = t.clientX - touch.current.x
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - touch.current.y)) step(dx > 0 ? -1 : 1)
          touch.current = null
        }}
      >
        {current && (
          <Image
            src={current.src}
            alt={current.alt}
            fill
            sizes="100vw"
            loading="eager"
            className="object-contain"
          />
        )}
        <button
          className={cn(control, "right-3 top-3")}
          aria-label="Close"
          onClick={() => viewer.current?.close()}
        >
          <X />
        </button>
        {items.length > 1 && (
          <>
            <button
              className={cn(control, "bottom-6 left-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2")}
              aria-label="Previous photo"
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className={cn(control, "bottom-6 right-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2")}
              aria-label="Next photo"
              onClick={() => step(1)}
            >
              <ChevronRight />
            </button>
          </>
        )}
        <span className="sr-only" aria-live="polite">
          {current?.alt}
        </span>
      </dialog>
    </>
  )
}
