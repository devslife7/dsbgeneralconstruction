"use server"
import { randomUUID } from "node:crypto"
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client"
import { requireAdmin } from "@/lib/auth"
import { ACCEPTED_FILE_TYPES, validUploadSize } from "@/lib/constants"

export async function authorizeUpload(fileType: string, size: number) {
  await requireAdmin()
  if (!ACCEPTED_FILE_TYPES.includes(fileType) || !validUploadSize(fileType, size))
    throw Error("Invalid file")
  const extension = fileType === "video/quicktime" ? "mov" : fileType.split("/")[1]
  const pathname = "uploads/" + randomUUID() + "." + extension
  const token = await generateClientTokenFromReadWriteToken({
    pathname,
    allowedContentTypes: [fileType],
    maximumSizeInBytes: size,
    validUntil: Date.now() + 5 * 60_000,
    allowOverwrite: false,
    addRandomSuffix: false
  })
  return { pathname, token }
}
