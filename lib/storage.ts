import "server-only"
import { head, del } from "@vercel/blob"
import { ACCEPTED_FILE_TYPES, validUploadSize } from "./constants"
import { hostname } from "./data/blob.json"

const uploadPath =
  /^uploads\/[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}\.(?:jpeg|jpg|png|webp|gif|mp4|mov|quicktime|webm)$/
const samplePath = /^samples\/v1\/[a-z-]+-\d\.webp$/

export function objectKey(file: string, allowSample = false) {
  const url = new URL(file)
  const key = url.pathname.slice(1)
  if (
    file !== "https://" + hostname + "/" + key ||
    !(uploadPath.test(key) || (allowSample && samplePath.test(key)))
  )
    throw Error("Unknown project media")
  return key
}

export async function checkMedia(file: string, allowSample = false) {
  const key = objectKey(file, allowSample)
  const meta = await head(key)
  if (
    meta.url !== file ||
    !ACCEPTED_FILE_TYPES.includes(meta.contentType) ||
    !validUploadSize(meta.contentType, meta.size)
  )
    throw Error("Invalid project media")
  return meta.contentType
}

export async function removeMedia(files: string[]) {
  // Leave bundled assets, reusable test fixtures and historical storage untouched.
  const uploads = files.filter(file => file.startsWith("https://" + hostname + "/uploads/"))
  if (uploads.length) await del(uploads.map(file => objectKey(file)))
}
