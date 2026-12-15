import { put } from "@vercel/blob/client"
import { authorizeUpload } from "@/actions/blob"

export async function upload(file: File) {
  const { pathname, token } = await authorizeUpload(file.type, file.size)
  const blob = await put(pathname, file, { access: "public", token, contentType: file.type })
  return blob.url
}
