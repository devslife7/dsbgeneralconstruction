"use client"
import { put } from "@vercel/blob/client"
import { authorizeUpload } from "@/actions/blob"
import { addWork, updateWork } from "@/actions/work"
import { ACCEPTED_FILE_TYPES } from "@/lib/constants"
import { AddWorkSchema, EditWorkSchema } from "@/lib/validators/work"
import { toast } from "sonner"
import { useState, useEffect } from "react"
import type { Work } from "@prisma/client"
import Image from "next/image"

async function upload(file: File) {
  const { pathname, token } = await authorizeUpload(file.type, file.size)
  const blob = await put(pathname, file, { access: "public", token, contentType: file.type })
  return blob.url
}

export default function WorkForm({
  work,
  onOpenChange
}: {
  work?: Work
  onOpenChange: (value: boolean) => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [previews, setPreviews] = useState<{ src: string; video: boolean }[]>([])
  useEffect(() => () => previews.forEach(p => URL.revokeObjectURL(p.src)), [previews])
  return (
    <form
      className="fields"
      onSubmit={async e => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const data = { title: form.get("title"), description: form.get("description") }
        setBusy(true)
        setError("")
        try {
          if (work) {
            const valid = EditWorkSchema.safeParse({ ...data, id: work.id })
            if (!valid.success) return setError(valid.error.issues[0].message)
            await updateWork(valid.data)
          } else {
            const valid = AddWorkSchema.safeParse({ ...data, files: form.getAll("files") })
            if (!valid.success) return setError(valid.error.issues[0].message)
            const files = await Promise.all(valid.data.files.map(upload))
            if (!(await addWork({ ...data, files })).success) throw Error("Save failed")
          }
          toast.success("Project saved.")
          onOpenChange(false)
        } catch {
          setError("Could not save. Check your sign-in and file storage, then try again.")
        } finally {
          setBusy(false)
        }
      }}
    >
      <fieldset className="space-y-4" disabled={busy}>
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
        {!work && (
          <>
            <label>
              Photos or videos (up to 15, 10 MB each)
              <input
                type="file"
                name="files"
                required
                multiple
                accept={ACCEPTED_FILE_TYPES.join(",")}
                onChange={e => {
                  setPreviews(
                    Array.from(e.target.files ?? [])
                      .slice(0, 15)
                      .map(f => ({ src: URL.createObjectURL(f), video: f.type.startsWith("video/") }))
                  )
                }}
              />
            </label>
            <div className="grid grid-cols-4 gap-2">
              {previews.map(p =>
                p.video ? (
                  <video key={p.src} src={p.src} muted />
                ) : (
                  <Image key={p.src} src={p.src} width={90} height={90} alt="Upload preview" />
                )
              )}
            </div>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="cta" disabled={busy}>
          {busy ? "Saving…" : work ? "Save changes" : "Publish project"}
        </button>
      </fieldset>
    </form>
  )
}
