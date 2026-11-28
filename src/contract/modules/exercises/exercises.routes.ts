import { contract } from "@/contract/contract"
import {
  badRequestSchema,
  notFoundSchema,
  successResponse,
  withCommonAuthErrors,
  withCommonAuthDescriptions,
  withRbacAuthErrors,
  withRbacDescriptions,
  idParamsSchema,
} from "@/contract/shared/schemas"
import {
  exerciseSchema,
  listExercisesResponseSchema,
  listExercisesQuerySchema,
  createExerciseBodySchema,
  updateExerciseBodySchema,
  bulkReassignExercisesBodySchema,
  bulkReassignExercisesResponseSchema,
} from "./exercises.schema"

export const exercisesRoutes = contract.router(
  {
    listExercises: contract.query({
      method: "GET",
      path: "",
      summary: "List Exercises",
      description:
        "Query exercise movements with optional pagination, filtered by target muscle group, equipment, body part, or search query.",
      metadata: {
        tag: "Exercises",
        roles: ["Member", "Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withCommonAuthDescriptions({
          200: "Successfully retrieved exercises list.",
        }),
      },
      query: listExercisesQuerySchema,
      responses: withCommonAuthErrors({
        200: successResponse(listExercisesResponseSchema),
      }),
    }),

    getExercise: contract.query({
      method: "GET",
      path: "/:id",
      summary: "Get Exercise Details",
      description:
        "Get detailed information about an exercise including instructions and target muscles.",
      metadata: {
        tag: "Exercises",
        roles: ["Member", "Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withCommonAuthDescriptions({
          200: "Successfully retrieved exercise details.",
          404: "Exercise not found.",
        }),
      },
      pathParams: idParamsSchema,
      responses: withCommonAuthErrors({
        200: successResponse(exerciseSchema),
        404: notFoundSchema,
      }),
    }),

    bulkReassignExercises: contract.mutation({
      method: "POST",
      path: "/bulk-reassign",
      summary: "Move Exercises to Another Muscle Group",
      description:
        "Moves exercise mappings from one muscle group to another in one transaction, keeping each mapping's target type and notes. An exercise already mapped to the target keeps that mapping and loses the source one. Use it to empty a group before deleting it.",
      metadata: {
        tag: "Exercises",
        roles: ["Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withRbacDescriptions({
          201: "Mappings moved.",
          400: "Same source and target, or invalid ids.",
          404: "Source or target muscle group not found.",
        }),
      },
      body: bulkReassignExercisesBodySchema,
      responses: withRbacAuthErrors({
        201: successResponse(bulkReassignExercisesResponseSchema),
        400: badRequestSchema,
        404: notFoundSchema,
      }),
    }),

    createExercise: contract.mutation({
      method: "POST",
      path: "",
      summary: "Create Exercise",
      description: "Create a new exercise record with target muscle mappings.",
      metadata: {
        tag: "Exercises",
        roles: ["Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withRbacDescriptions({
          201: "Exercise created successfully.",
          400: "Invalid request payload.",
        }),
      },
      body: createExerciseBodySchema,
      responses: withRbacAuthErrors({
        201: successResponse(exerciseSchema),
        400: badRequestSchema,
      }),
    }),

    updateExercise: contract.mutation({
      method: "PATCH",
      path: "/:id",
      summary: "Update Exercise",
      description: "Update details or target muscle mappings of an exercise.",
      metadata: {
        tag: "Exercises",
        roles: ["Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withRbacDescriptions({
          200: "Exercise updated successfully.",
          400: "Invalid payload.",
          404: "Exercise not found.",
        }),
      },
      pathParams: idParamsSchema,
      body: updateExerciseBodySchema,
      responses: withRbacAuthErrors({
        200: successResponse(exerciseSchema),
        400: badRequestSchema,
        404: notFoundSchema,
      }),
    }),

    deleteExercise: contract.mutation({
      method: "DELETE",
      path: "/:id",
      summary: "Delete Exercise",
      description: "Remove an exercise record.",
      metadata: {
        tag: "Exercises",
        roles: ["Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withRbacDescriptions({
          204: "Exercise deleted successfully.",
          404: "Exercise not found.",
        }),
      },
      pathParams: idParamsSchema,
      body: contract.noBody(),
      responses: withRbacAuthErrors({
        204: contract.noBody(),
        404: notFoundSchema,
      }),
    }),
  },
  { pathPrefix: "/exercises" },
)
