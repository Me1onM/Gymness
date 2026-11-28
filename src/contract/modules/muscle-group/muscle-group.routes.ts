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
  muscleGroupSchema,
  listMuscleGroupsResponseSchema,
  createMuscleGroupBodySchema,
  updateMuscleGroupBodySchema,
  bulkDeleteMuscleGroupsBodySchema,
  bulkDeleteMuscleGroupsResponseSchema,
} from "./muscle-group.schema"

export const muscleGroupRoutes = contract.router(
  {
    listMuscleGroups: contract.query({
      method: "GET",
      path: "",
      summary: "List Muscle Groups",
      description:
        "List all target muscle groups available in the gym system, with how many exercises and distinct machines train each.",
      metadata: {
        tag: "Muscle Groups",
        roles: ["Member", "Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withCommonAuthDescriptions({
          200: "Successfully retrieved muscle groups.",
        }),
      },
      responses: withCommonAuthErrors({
        200: successResponse(listMuscleGroupsResponseSchema),
      }),
    }),

    bulkDeleteMuscleGroups: contract.mutation({
      method: "POST",
      path: "/bulk-delete",
      summary: "Delete Several Muscle Groups",
      description:
        "Deletes every listed muscle group in one transaction, or none of them: an unknown id fails the whole request with `details.missingIds`. Exercise mappings go with them; images are removed from storage after the commit.",
      metadata: {
        tag: "Muscle Groups",
        roles: ["Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withRbacDescriptions({
          201: "All listed muscle groups were deleted.",
          400: "Invalid ids.",
          404: "At least one id does not exist; nothing was deleted.",
        }),
      },
      body: bulkDeleteMuscleGroupsBodySchema,
      responses: withRbacAuthErrors({
        201: successResponse(bulkDeleteMuscleGroupsResponseSchema),
        400: badRequestSchema,
        404: notFoundSchema,
      }),
    }),

    getMuscleGroup: contract.query({
      method: "GET",
      path: "/:id",
      summary: "Get Muscle Group Details",
      description: "Retrieve details of a specific target muscle group.",
      metadata: {
        tag: "Muscle Groups",
        roles: ["Member", "Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withCommonAuthDescriptions({
          200: "Successfully retrieved muscle group details.",
          404: "Muscle group not found.",
        }),
      },
      pathParams: idParamsSchema,
      responses: withCommonAuthErrors({
        200: successResponse(muscleGroupSchema),
        404: notFoundSchema,
      }),
    }),

    createMuscleGroup: contract.mutation({
      method: "POST",
      path: "",
      summary: "Create Muscle Group",
      description: "Add a new muscle group master record.",
      metadata: {
        tag: "Muscle Groups",
        roles: ["Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withRbacDescriptions({
          201: "Muscle group created successfully.",
          400: "Invalid payload.",
        }),
      },
      body: createMuscleGroupBodySchema,
      responses: withRbacAuthErrors({
        201: successResponse(muscleGroupSchema),
        400: badRequestSchema,
      }),
    }),

    updateMuscleGroup: contract.mutation({
      method: "PATCH",
      path: "/:id",
      summary: "Update Muscle Group",
      description: "Update details of a muscle group.",
      metadata: {
        tag: "Muscle Groups",
        roles: ["Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withRbacDescriptions({
          200: "Muscle group updated successfully.",
          400: "Invalid payload.",
          404: "Muscle group not found.",
        }),
      },
      pathParams: idParamsSchema,
      body: updateMuscleGroupBodySchema,
      responses: withRbacAuthErrors({
        200: successResponse(muscleGroupSchema),
        400: badRequestSchema,
        404: notFoundSchema,
      }),
    }),

    deleteMuscleGroup: contract.mutation({
      method: "DELETE",
      path: "/:id",
      summary: "Delete Muscle Group",
      description: "Delete a muscle group record.",
      metadata: {
        tag: "Muscle Groups",
        roles: ["Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withRbacDescriptions({
          204: "Muscle group deleted successfully.",
          404: "Muscle group not found.",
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
  { pathPrefix: "/muscle-groups" },
)
