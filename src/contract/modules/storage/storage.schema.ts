import { z } from "zod"

export const assetTypeSchema = z.enum([
  "avatar",
  "exerciseImage",
  "exerciseVideo",
  "challengeImage",
  "equipmentImage",
  "muscleGroupImage",
  "equipmentReportAttachment",
  "maintenanceInspectionAttachment",
  "chatImage",
  "buddyReportEvidence",
])

export const getPresignedUrlBodySchema = z.object({
  assetType: assetTypeSchema,
  fileExtension: z.string().min(1, "File extension is required").default("jpg"),
  filename: z.string().optional(),
  fileSize: z
    .number()
    .positive("fileSize must be a positive number")
    .optional(),
})

export const presignedUrlResponseSchema = z.object({
  url: z.string(),
  fields: z.record(z.string(), z.string()),
  key: z.string(),
  maxSizeBytes: z.number(),
})

export const deleteObjectQuerySchema = z.object({
  key: z.string().min(1, "Storage key is required"),
})
