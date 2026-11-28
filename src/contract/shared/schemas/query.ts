import { z } from "zod"

// Pagination query parameters
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
})

export const cursorPaginationQuerySchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(30),
})

// Standard Date & Time primitives
export const isoDateTimeSchema = z.iso.datetime({ offset: true })
export const isoDateSchema = z.iso.date()
export const wallClockTimeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Expected time format "HH:mm"')

// Date range filter (YYYY-MM-DD calendar date)
export const dateRangeQuerySchema = z.object({
  startDate: isoDateSchema.optional(),
  endDate: isoDateSchema.optional(),
})

// DateTime range filter (ISO 8601 datetime with timezone)
export const dateTimeRangeQuerySchema = z.object({
  startDateTime: isoDateTimeSchema.optional(),
  endDateTime: isoDateTimeSchema.optional(),
})

// Sort parameters
export const sortQuerySchema = z.object({
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("asc").optional(),
})

// Full-text search
export const searchQuerySchema = z.object({
  q: z.string().optional(),
})
