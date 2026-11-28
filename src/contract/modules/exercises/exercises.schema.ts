import { storageUrlSchema } from "@/contract/shared/schemas/storage"
import { z } from "zod"
import {
  searchQuerySchema,
  paginationQuerySchema,
  paginationDataSchema,
} from "@/contract/shared/schemas"
import {
  muscleTargetTypeSchema,
  muscleGroupMappingItemSchema,
} from "@/contract/modules/muscle-group/muscle-group.schema"

export const exerciseSchema = z.object({
  id: z.uuid(),
  code: z.string(),
  name: z.string(),
  equipmentType: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  instructions: z.string().nullable().optional(),
  imageUrl: storageUrlSchema.nullable().optional(),
  videoUrl: storageUrlSchema.nullable().optional(),
  muscleGroups: z.array(muscleGroupMappingItemSchema).optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const listExercisesQuerySchema = searchQuerySchema
  .extend(paginationQuerySchema.shape)
  .extend({
    equipmentId: z.uuid().optional(),
    muscleGroupId: z.uuid().optional(),
    targetType: muscleTargetTypeSchema.optional(),
    bodyPart: z.string().optional(),
  })

export const createExerciseBodySchema = z.object({
  code: z.string().trim().toUpperCase().min(1, "Code is required"),
  name: z.string().trim().min(1, "Name is required"),
  equipmentType: z.string().trim().toLowerCase().optional(),
  description: z.string().trim().optional(),
  instructions: z.string().trim().optional(),
  imageUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  muscleGroups: z
    .array(
      z.object({
        muscleGroupId: z.uuid(),
        targetType: muscleTargetTypeSchema.default("primary"),
        notes: z.string().trim().optional(),
      }),
    )
    .optional(),
})

export const updateExerciseBodySchema = z.object({
  code: z.string().trim().toUpperCase().min(1).optional(),
  name: z.string().trim().min(1).optional(),
  equipmentType: z.string().trim().toLowerCase().optional(),
  description: z.string().trim().optional(),
  instructions: z.string().trim().optional(),
  /** A new object key replaces the image; `null` removes it; omitted keeps it. */
  imageUrl: z.string().nullable().optional(),
  videoUrl: z.string().optional(),
  muscleGroups: z
    .array(
      z.object({
        muscleGroupId: z.uuid(),
        targetType: muscleTargetTypeSchema.default("primary"),
        notes: z.string().trim().optional(),
      }),
    )
    .optional(),
})

export const listExercisesResponseSchema = paginationDataSchema(exerciseSchema)

export const bulkReassignExercisesBodySchema = z
  .object({
    fromMuscleGroupId: z.uuid(),
    toMuscleGroupId: z.uuid(),
    /** Omit to move every exercise of the source group. */
    exerciseIds: z.array(z.uuid()).min(1).max(500).optional(),
  })
  .refine((body) => body.fromMuscleGroupId !== body.toMuscleGroupId, {
    message: "toMuscleGroupId must differ from fromMuscleGroupId",
    path: ["toMuscleGroupId"],
  })

export const bulkReassignExercisesResponseSchema = z.object({
  /** Mappings moved to the target group. */
  movedCount: z.number().int(),
  /** Exercises already mapped to the target group; their source mapping was removed. */
  mergedCount: z.number().int(),
})
