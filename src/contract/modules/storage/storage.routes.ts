import { contract } from "@/contract/contract"
import {
  badRequestSchema,
  forbiddenSchema,
  successResponse,
  withCommonAuthDescriptions,
  withCommonAuthErrors,
  withRbacAuthErrors,
  withRbacDescriptions,
} from "@/contract/shared/schemas"
import {
  deleteObjectQuerySchema,
  getPresignedUrlBodySchema,
  presignedUrlResponseSchema,
} from "./storage.schema"

export const storageRoutes = contract.router(
  {
    getPresignedUrl: contract.mutation({
      method: "POST",
      path: "/presigned-url",
      summary: "Get Presigned Upload URL",
      description:
        "Generates a presigned S3/MinIO upload URL and storage key for uploading assets (avatar, exerciseImage, exerciseVideo, badge, equipmentImage, muscleGroupImage, equipmentReportAttachment, maintenanceInspectionAttachment). Members may only request `avatar` and `equipmentReportAttachment`; all other asset types require a staff or admin role.",
      metadata: {
        tag: "Storage",
        roles: ["Member", "Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withCommonAuthDescriptions({
          201: "Presigned URL generated successfully.",
          400: "Invalid input payload (e.g. disallowed file extension for the asset type).",
          403: "Caller's role is not permitted to upload this asset type.",
        }),
      },
      body: getPresignedUrlBodySchema,
      responses: withCommonAuthErrors({
        201: successResponse(presignedUrlResponseSchema),
        400: badRequestSchema,
        403: forbiddenSchema,
      }),
    }),

    deleteObject: contract.mutation({
      method: "DELETE",
      path: "/objects",
      summary: "Delete Storage Object",
      description:
        "Deletes a previously uploaded storage object by key. Members can delete their own avatar files (`avatars/{userId}-*`); Staff/Admin can delete any object.",
      metadata: {
        tag: "Storage",
        roles: ["Member", "Staff", "Admin"],
        auth: "session" as const,
        responseDescriptions: withRbacDescriptions({
          204: "Storage object deleted successfully.",
          400: "Invalid query parameters.",
          403: "User is not authorized to delete this storage object.",
        }),
      },
      body: contract.noBody(),
      query: deleteObjectQuerySchema,
      responses: withRbacAuthErrors({
        204: contract.noBody(),
        400: badRequestSchema,
      }),
    }),
  },
  { pathPrefix: "/storage" },
)
