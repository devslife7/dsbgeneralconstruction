"use client"
import { useState } from "react"
import { Modal } from "../ui/modal"
import WorkForm from "./forms/WorkForm"
export default function AddWorkTrigger() {
  const [open, setOpen] = useState(false)
  return (
    <Modal open={open} onOpenChange={setOpen}>
      <Modal.Trigger className="cta">Add project</Modal.Trigger>
      <Modal.Content title="New project">
        <WorkForm onOpenChange={setOpen} />
      </Modal.Content>
    </Modal>
  )
}
