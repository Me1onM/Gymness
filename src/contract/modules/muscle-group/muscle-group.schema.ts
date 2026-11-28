import { storageUrlSchema } from "@/contract/shared/schemas/storage"
import { z } from "zod"

export const muscleTargetTypeSchema = z.enum(["primary", "secondary"])

export const muscleGroupSchema = z.object({
  id: z.uuid(),
  code: z.string(),
  name: z.string(),
  bodyPart: z.string(),
  description: z.string().nullable().optional(),
  imageUrl: storageUrlSchema.nullable().optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const muscleGroupMappingItemSchema = z.object({
  muscleGroupId: z.uuid(),
  targetType: muscleTargetTypeSchema,
  notes: z.string().nullable().optional(),
  muscleGroup: muscleGroupSchema.optional(),
})

export const createMuscleGroupBodySchema = z.object({
  code: z.string().trim().toUpperCase().min(1, "Code is required"),
  name: z.string().trim().min(1, "Name is required"),
  bodyPart: z.string().trim().min(1, "Body part is required"),
  description: z.string().trim().optional(),
  imageUrl: z.string().optional(),
})

export const updateMuscleGroupBodySchema = z.object({
  code: z.string().trim().toUpperCase().min(1).optional(),
  name: z.string().trim().min(1).optional(),
  bodyPart: z.string().trim().min(1).optional(),
  description: z.string().trim().optional(),
  /** A new object key replaces the image; `null` removes it; omitted keeps it. */
  imageUrl: z.string().nullable().optional(),
})

export const muscleGroupListItemSchema = muscleGroupSchema.extend({
  exerciseCount: z.number().int(),
  /** Distinct machines that train this group through any of its exercises. */
  equipmentCount: z.number().int(),
})

export const listMuscleGroupsResponseSchema = z.array(muscleGroupListItemSchema)

export const bulkDeleteMuscleGroupsBodySchema = z.object({
  ids: z.array(z.uuid()).min(1).max(100),
})

export const bulkDeleteMuscleGroupsResponseSchema = z.object({
  deletedCount: z.number().int(),
})

export type MuscleTargetType = z.infer<typeof muscleTargetTypeSchema>
export type MuscleGroup = z.infer<typeof muscleGroupSchema>
export type MuscleGroupMappingItem = z.infer<
  typeof muscleGroupMappingItemSchema
>
