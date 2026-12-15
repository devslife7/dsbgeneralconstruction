"use client"
import { put } from "@vercel/blob/client"
import { authorizeUpload } from "@/actions/blob"
import { addWork, updateWork } from "@/actions/work"
import { ACCEPTED_FILE_TYPES, MAX_PROJECT_FILES } from "@/lib/constants"
import { UploadSchema, WorkSchema } from "@/lib/validators/work"
import { isVideo } from "@/lib/utils"
import { Plus, X } from "lucide-react"
import { toast } from "sonner"
import { useState, useEffect, useRef } from "react"
import type { Work } from "@prisma/client"
import Image from "next/image"

async function upload(file: File) {
  const { pathname, token } = await authorizeUpload(file.type, file.size)
  const blob = await put(pathname, file, { access: "public", token, contentType: file.type })
  return blob.url
}

type Preview = { src: string; file?: File }

export default function WorkForm({
  work,
  onOpenChange
}: {
  work?: Work
  onOpenChange: (value: boolean) => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [originalFiles] = useState(work?.files ?? [])
  const [media, setMedia] = useState<Preview[]>(() => originalFiles.map(src => ({ src })))
  const picker = useRef<HTMLInputElement>(null)
  const previews = useRef(new Set<string>())
  useEffect(() => {
    const urls = previews.current
    return () => urls.forEach(url => URL.revokeObjectURL(url))
  }, [])

  function addFiles(files: File[]) {
    if (media.length + files.length > MAX_PROJECT_FILES) {
      setError(`Choose up to ${MAX_PROJECT_FILES} photos or videos in total.`)
      return
    }
    const valid = UploadSchema.safeParse(files)
    if (!valid.success) return setError(valid.error.issues[0].message)
    const added = valid.data.map(file => {
      const src = URL.createObjectURL(file)
      previews.current.add(src)
      return { src, file }
    })
    setMedia([...media, ...added])
    setError("")
  }

  function removeFile(item: Preview) {
    if (item.file) {
      URL.revokeObjectURL(item.src)
      previews.current.delete(item.src)
    }
    setMedia(media.filter(entry => entry !== item))
    setError("")
  }

  return (
    <form
      className="fields min-w-0"
      onSubmit={async e => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const valid = WorkSchema.safeParse({ title: form.get("title"), description: form.get("description") })
        if (!valid.success) return setError(valid.error.issues[0].message)
        if (!media.length && (!work || originalFiles.length))
          return setError("Add at least one photo or video.")
        setBusy(true)
        setError("")
        try {
          const pending = media.flatMap(item => (item.file ? [item.file] : []))
          const files = await Promise.all(pending.map(upload))
          let warning
          if (work) {
            const removedFiles = originalFiles.filter(src => !media.some(item => item.src === src))
            const result = await updateWork({ ...valid.data, id: work.id, addedFiles: files, removedFiles })
            warning = result.warning
          } else if (!(await addWork({ ...valid.data, files })).success) {
            throw Error("Save failed")
          }
          if (warning) toast.warning(warning)
          else toast.success("Project saved.")
          onOpenChange(false)
        } catch {
          setError("Could not save. Check your sign-in and file storage, then try again.")
        } finally {
          setBusy(false)
        }
      }}
    >
      <fieldset className="min-w-0 space-y-4" disabled={busy}>
        <label>
          Title
          <input name="title" required minLength={3} maxLength={80} defaultValue={work?.title} />
        </label>
        <label>
          Description
          <textarea
            name="description"
            required
            minLength={3}
            maxLength={500}
            defaultValue={work?.description ?? ""}
          />
        </label>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Photos and videos</span>
            <span className="text-gray-600" aria-live="polite">
              {media.length} / {MAX_PROJECT_FILES}
            </span>
          </div>
          {media.length > 0 && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {media.map((item, index) => {
                const video = item.file ? item.file.type.startsWith("video/") : isVideo(item.src)
                return (
                  <div key={item.src} className="relative aspect-square rounded-md bg-background">
                    {video ? (
                      <video
                        className="h-full w-full rounded-md object-cover"
                        src={item.src}
                        muted
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <Image
                        src={item.src}
                        fill
                        sizes="110px"
                        className="rounded-md object-cover"
                        alt={item.file?.name ?? `Project photo ${index + 1}`}
                      />
                    )}
                    <button
                      type="button"
                      className="absolute right-1 top-1 grid size-8 place-items-center rounded-full bg-black/70 text-white hover:bg-black"
                      aria-label={`Remove ${video ? "video" : "photo"} ${index + 1}`}
                      onClick={() => removeFile(item)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
          <input
            ref={picker}
            type="file"
            name="files"
            aria-label="Photos and videos"
            style={{ display: "none" }}
            multiple
            accept={ACCEPTED_FILE_TYPES.join(",")}
            onChange={e => {
              addFiles(Array.from(e.target.files ?? []))
              e.target.value = ""
            }}
          />
          <button
            type="button"
            className="flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-dashed border-gray-400 text-sm font-medium hover:bg-background disabled:opacity-50"
            disabled={media.length >= MAX_PROJECT_FILES}
            onClick={() => picker.current?.click()}
          >
            <Plus size={16} /> Add photos or videos
          </button>
          <p className="text-xs text-gray-600">Up to 10 MB each. The first item is the cover.</p>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="cta" disabled={busy}>
          {busy ? "Saving…" : work ? "Save changes" : "Publish project"}
        </button>
      </fieldset>
    </form>
  )
}
