import { z } from "zod"

/** Response fields whose value is stored as an object key and sent as a URL. */
export const storageUrlFields = z.registry<{ storageUrl: true }>()

/**
 * A storage object in a response. Services return the key; the API resolves
 * it to a URL on the way out, guided by this marker.
 *
 * Wrap it (`.nullable()`, `.optional()`, `z.array(...)`), but never chain
 * `.describe()` or `.meta()`: those clone the schema and drop the marker.
 */
export const storageUrlSchema = z
  .string()
  .register(storageUrlFields, { storageUrl: true })
