"use client"
import type { Work } from "@prisma/client"
import { removeWork, setPublished } from "@/actions/work"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useState } from "react"
import { Modal } from "@/components/ui/modal"
import WorkForm from "./forms/WorkForm"
export default function WorkOptions({ work }: { work: Work }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  async function change(remove = false) {
    if (remove && !confirm("Permanently delete this project, its uploaded files and reviews?")) return
    setBusy(true)
    try {
      if (remove) {
        await removeWork(work.id)
        router.replace("/work")
      } else await setPublished(work.id, !work.published)
    } catch {
      toast.error("Update failed. Check admin access and media storage.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 underline">
      <Modal open={open} onOpenChange={setOpen}>
        <Modal.Trigger>Edit</Modal.Trigger>
        <Modal.Content title="Edit project">
          <WorkForm work={work} onOpenChange={setOpen} />
        </Modal.Content>
      </Modal>
      <button disabled={busy} onClick={() => change()}>
        {work.published ? "Make private" : "Publish"}
      </button>
      <button disabled={busy} onClick={() => change(true)}>
        Delete
      </button>
    </div>
  )
}
