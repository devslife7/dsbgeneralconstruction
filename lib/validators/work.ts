import { z } from "zod"
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE, MAX_PROJECT_FILES } from "../constants"
import { idSchema } from "./review"
export const WorkSchema = z.object({
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().min(3).max(500)
})
export const UploadSchema = z.array(
  z
    .instanceof(File)
    .refine(f => ACCEPTED_FILE_TYPES.includes(f.type), "Select a supported image or video.")
    .refine(f => f.size > 0 && f.size <= MAX_FILE_SIZE, "Files must be between 1 byte and 10 MB.")
)
const uploads = z.array(z.string().url()).max(MAX_PROJECT_FILES)
export const WorkSchemaServer = WorkSchema.extend({ files: uploads.min(1) })
export const EditWorkSchema = WorkSchema.extend({
  id: idSchema,
  addedFiles: uploads.default([]),
  removedFiles: z.array(z.string()).max(MAX_PROJECT_FILES).default([])
})
