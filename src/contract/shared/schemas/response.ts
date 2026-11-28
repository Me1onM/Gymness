import { z } from "zod"
import { ErrorCode, errorCodeSchema } from "./error"

const errorBaseSchema = z.object({
  message: z.string(),
  details: z
    .looseObject({
      reason: z
        .string()
        .optional()
        .describe("Specific cause; one of the ErrorReason values"),
    })
    .nullable()
    .optional(),
})

export const errorResponseSchemaOf = <T extends z.ZodTypeAny>(codeSchema: T) =>
  z.object({
    success: z.literal(false),
    error: z.object({
      code: codeSchema,
      message: errorBaseSchema.shape.message,
      details: errorBaseSchema.shape.details,
    }),
  })

export const errorResponseSchema = errorResponseSchemaOf(errorCodeSchema)

export const badRequestSchema = errorResponseSchemaOf(
  z.literal(ErrorCode.VALIDATION_ERROR),
)
export const unauthorizedSchema = errorResponseSchemaOf(
  z.literal(ErrorCode.UNAUTHORIZED),
)
export const forbiddenSchema = errorResponseSchemaOf(
  z.literal(ErrorCode.FORBIDDEN),
)
export const notFoundSchema = errorResponseSchemaOf(
  z.literal(ErrorCode.NOT_FOUND),
)
export const conflictSchema = errorResponseSchemaOf(
  z.literal(ErrorCode.CONFLICT),
)
export const internalServerErrorSchema = errorResponseSchemaOf(
  z.literal(ErrorCode.INTERNAL_SERVER_ERROR),
)
export const serviceUnavailableSchema = errorResponseSchemaOf(
  z.literal(ErrorCode.SERVICE_UNAVAILABLE),
)

export const paginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
  totalPages: z.number().int().min(0),
})

export const paginationDataSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    meta: paginationMetaSchema,
  })

export const cursorPaginationMetaSchema = z.object({
  nextCursor: z.string().nullable(),
  hasMore: z.boolean(),
})

export const cursorPaginationDataSchema = <T extends z.ZodTypeAny>(
  itemSchema: T,
) =>
  z.object({
    items: z.array(itemSchema),
    meta: cursorPaginationMetaSchema,
  })

export const successResponse = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
  })

// Helpers for responses (schemas)
export const withCommonErrors = <T extends Record<number | string, any>>(
  custom: T,
) => ({
  500: internalServerErrorSchema,
  ...custom,
})

export const withCommonAuthErrors = <T extends Record<number | string, any>>(
  custom: T,
) => ({
  401: unauthorizedSchema,
  500: internalServerErrorSchema,
  ...custom,
})

export const withRbacAuthErrors = <T extends Record<number | string, any>>(
  custom: T,
) => ({
  401: unauthorizedSchema,
  403: forbiddenSchema,
  500: internalServerErrorSchema,
  ...custom,
})

// Helpers for responseDescriptions
export const withCommonDescriptions = <
  T extends Record<number | string, string>,
>(
  custom: T,
) => ({
  500: "A generic server-side error occurred.",
  ...custom,
})

export const withCommonAuthDescriptions = <
  T extends Record<number | string, string>,
>(
  custom: T,
) => ({
  401: "Authentication required. User is not logged in or unauthorized.",
  500: "A generic server-side error occurred.",
  ...custom,
})

export const withRbacDescriptions = <T extends Record<number | string, string>>(
  custom: T,
) => ({
  401: "Authentication required. User is not logged in or unauthorized.",
  403: "Access denied. User lacks the required role or permissions (RBAC).",
  500: "A generic server-side error occurred.",
  ...custom,
})

export const idParamsSchema = z.object({
  id: z.uuid(),
})
