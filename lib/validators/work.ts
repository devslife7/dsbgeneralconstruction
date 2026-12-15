import { z } from "zod"
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from "../constants"
import { idSchema } from "./review"
const WorkSchema = z.object({
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().min(3).max(500)
})
export const AddWorkSchema = WorkSchema.extend({
  files: z
    .array(
      z
        .instanceof(File)
        .refine(f => ACCEPTED_FILE_TYPES.includes(f.type), "Select a supported image or video.")
        .refine(f => f.size > 0 && f.size <= MAX_FILE_SIZE, "Files must be between 1 byte and 10 MB.")
    )
    .min(1)
    .max(15)
})
export const WorkSchemaServer = WorkSchema.extend({ files: z.array(z.string().url()).min(1).max(15) })
export const EditWorkSchema = WorkSchema.extend({ id: idSchema })
