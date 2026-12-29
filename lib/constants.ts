export const MAX_PROJECT_FILES = 15
export const ACCEPTED_FILE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/mov",
  "video/quicktime",
  "video/webm"
]

export const ACCEPTED_FILE_TYPES_EXTENTION = ACCEPTED_FILE_TYPES.map(type => "." + type.split("/")[1])

export function validUploadSize(contentType: string, size: number) {
  const maxBytes = contentType.startsWith("video/") ? 50_000_000 : 10_000_000
  return Number.isInteger(size) && size > 0 && size <= maxBytes
}
