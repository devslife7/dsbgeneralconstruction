"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { addGalleryPhotos } from "@/actions/work"
import { Modal } from "@/components/ui/modal"
import { upload } from "@/components/work/upload"
import { ACCEPTED_FILE_TYPES, MAX_PROJECT_FILES } from "@/lib/constants"
import type { GalleryData } from "@/lib/gallery"
import { UploadSchema } from "@/lib/validators/work"

const types = ACCEPTED_FILE_TYPES.filter(type => type.startsWith("image/"))

export default function AddPhotos({ projects }: { projects: NonNullable<GalleryData["projects"]> }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  return (
    <Modal
      open={open}
      onOpenChange={value => {
        if (busy) return
        setOpen(value)
        setError("")
      }}
    >
      <Modal.Trigger className="cta gap-1">
        <Plus size={18} /> Add photos
      </Modal.Trigger>
      <Modal.Content
        title="Add photos"
        description="Photos will appear in the gallery and on the selected project page."
      >
        <form
          className="fields"
          onSubmit={async e => {
            e.preventDefault()
            const form = new FormData(e.currentTarget)
            const project = projects.find(p => p.id === Number(form.get("project")))
            const files = UploadSchema.safeParse(form.getAll("photos"))
            if (!project) return setError("Choose a project.")
            if (!files.success) return setError(files.error.issues[0].message)
            if (files.data.some(file => !types.includes(file.type))) return setError("Choose images only.")
            if (files.data.length + project.count > MAX_PROJECT_FILES)
              return setError(`This project has room for ${MAX_PROJECT_FILES - project.count} more photos.`)
            setError("")
            setBusy(true)
            try {
              await addGalleryPhotos(project.id, await Promise.all(files.data.map(upload)))
              setOpen(false)
              toast.success("Photos added to " + project.title + " and the gallery.")
            } catch {
              setError("Could not save these photos. Check your sign-in and try again.")
            } finally {
              setBusy(false)
            }
          }}
        >
          <fieldset disabled={busy} className="min-w-0 space-y-4">
            <label>
              Project
              <select name="project" required defaultValue="">
                <option disabled value="">
                  Choose a project
                </option>
                {projects.map(({ id, title, count }) => (
                  <option key={id} value={id} disabled={count >= MAX_PROJECT_FILES}>
                    {title} ({count}/{MAX_PROJECT_FILES})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Photos
              <input type="file" name="photos" required multiple accept={types.join(",")} />
            </label>
            <p className="text-sm text-gray-600">JPEG, PNG, WebP or GIF up to 10 MB each.</p>
            {error && <p role="alert">{error}</p>}
            <button className="cta text-neutral-950">{busy ? "Uploading…" : "Add to gallery"}</button>
          </fieldset>
        </form>
      </Modal.Content>
    </Modal>
  )
}
