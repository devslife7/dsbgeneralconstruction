import { z } from "zod"
export const idSchema = z.number().int().positive().max(2147483647)
export const ReviewSchema = z.object({
  name: z.string().trim().min(2).max(80),
  comment: z.string().trim().min(3).max(1500),
  rating: z.number().int().min(1).max(5),
  workId: idSchema
})
export type ReviewType = z.infer<typeof ReviewSchema> & { id: number }
