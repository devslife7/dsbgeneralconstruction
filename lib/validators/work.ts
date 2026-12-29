import { z } from "zod"
import { ACCEPTED_FILE_TYPES, MAX_PROJECT_FILES, validUploadSize } from "../constants"
import { idSchema } from "./review"
export const WorkSchema = z.object({
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().min(3).max(500)
})
export const UploadSchema = z.array(
  z
    .instanceof(File)
    .refine(f => ACCEPTED_FILE_TYPES.includes(f.type), "Select a supported image or video.")
    .refine(f => validUploadSize(f.type, f.size), "Choose a nonempty photo up to 10 MB or video up to 50 MB.")
)
const uploads = z.array(z.string().url()).max(MAX_PROJECT_FILES)
export const WorkSchemaServer = WorkSchema.extend({ files: uploads.min(1) })
export const EditWorkSchema = WorkSchema.extend({
  id: idSchema,
  addedFiles: uploads.default([]),
  removedFiles: z.array(z.string()).max(MAX_PROJECT_FILES).default([])
})
