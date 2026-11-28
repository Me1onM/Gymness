import { useState, useMemo } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api-client"
import { useExerciseCatalog } from "@/hooks/useExercises"
import type {
  exerciseSchema,
  muscleGroupSchema,
  muscleGroupListItemSchema,
  createExerciseBodySchema,
  updateExerciseBodySchema,
  createMuscleGroupBodySchema,
  updateMuscleGroupBodySchema,
  paginationMetaSchema,
} from "@gymness/api-contract"
import type { z } from "zod"

export type ExerciseItem = z.infer<typeof exerciseSchema>
export type MuscleGroupItem = z.infer<typeof muscleGroupListItemSchema>
export type CreateExerciseInput = z.infer<typeof createExerciseBodySchema>
export type UpdateExerciseInput = z.infer<typeof updateExerciseBodySchema>
export type CreateMuscleGroupInput = z.infer<typeof createMuscleGroupBodySchema>
export type UpdateMuscleGroupInput = z.infer<typeof updateMuscleGroupBodySchema>
export type PaginationMeta = z.infer<typeof paginationMetaSchema>

export function useWorkoutLibrary() {
  const queryClient = useQueryClient()
  // Exercises Query State
  const [exerciseSearch, setExerciseSearch] = useState("")
  const [selectedBodyPart, setSelectedBodyPart] = useState<string>("")
  const [exercisePage, setExercisePage] = useState(1)
  const exerciseLimit = 20

  // Muscle Groups Query State
  const [muscleGroupSearch, setMuscleGroupSearch] = useState("")
  const [selectedMuscleCategory, setSelectedMuscleCategory] =
    useState<string>("")

  // Queries
  const exercisesQuery = apiClient.exercises.listExercises.useQuery({
    queryKey: [
      "exercises",
      "list",
      exerciseSearch,
      selectedBodyPart,
      exercisePage,
    ],
    queryData: {
      query: {
        page: exercisePage,
        limit: exerciseLimit,
        q: exerciseSearch || undefined,
        bodyPart: selectedBodyPart || undefined,
      },
    },
  })

  // The whole library, a page of 100 at a time, for the library-wide total,
  // unassigned exercises and select-all.
  const catalog = useExerciseCatalog(true)

  const muscleGroupsQuery = apiClient.muscleGroups.listMuscleGroups.useQuery({
    queryKey: ["muscle-groups", "list"],
    queryData: {},
  })

  // Mutations
  const createExerciseMutation =
    apiClient.exercises.createExercise.useMutation()
  const updateExerciseMutation =
    apiClient.exercises.updateExercise.useMutation()
  const deleteExerciseMutation =
    apiClient.exercises.deleteExercise.useMutation()
  const bulkReassignExercisesMutation =
    apiClient.exercises.bulkReassignExercises.useMutation()

  const createMuscleGroupMutation =
    apiClient.muscleGroups.createMuscleGroup.useMutation()
  const updateMuscleGroupMutation =
    apiClient.muscleGroups.updateMuscleGroup.useMutation()
  const deleteMuscleGroupMutation =
    apiClient.muscleGroups.deleteMuscleGroup.useMutation()
  const bulkDeleteMuscleGroupsMutation =
    apiClient.muscleGroups.bulkDeleteMuscleGroups.useMutation()

  const getPresignedUrlMutation =
    apiClient.storage.getPresignedUrl.useMutation()

  // Extracted Data
  const exercisesResponse =
    exercisesQuery.data?.status === 200 ? exercisesQuery.data.body?.data : null
  const exercises: ExerciseItem[] = exercisesResponse?.items || []
  const exercisesPagination: PaginationMeta = exercisesResponse?.meta || {
    page: 1,
    limit: exerciseLimit,
    total: 0,
    totalPages: 1,
  }

  const isCatalogReady = !catalog.isLoading && !catalog.isError
  const allExercises: ExerciseItem[] = catalog.exercises
  const totalExercisesCount = catalog.isError
    ? exercisesPagination.total
    : catalog.total

  // Combine unassigned from overview query and currently loaded exercises
  const unassignedMap = new Map<string, ExerciseItem>()
  allExercises
    .filter((e) => !e.muscleGroups || e.muscleGroups.length === 0)
    .forEach((e) => unassignedMap.set(e.id, e))
  exercises
    .filter((e) => !e.muscleGroups || e.muscleGroups.length === 0)
    .forEach((e) => unassignedMap.set(e.id, e))

  const unassignedExercises = Array.from(unassignedMap.values())
  const unassignedCount = unassignedExercises.length

  // Muscle groups data with exerciseCount & equipmentCount directly from backend API
  const rawMuscleGroups: MuscleGroupItem[] = useMemo(() => {
    return muscleGroupsQuery.data?.status === 200
      ? muscleGroupsQuery.data.body?.data || []
      : []
  }, [muscleGroupsQuery.data])

  // Client-side filtering for Muscle Groups (by search and category)
  const muscleGroups = rawMuscleGroups.filter((mg) => {
    const matchesSearch =
      !muscleGroupSearch ||
      mg.name.toLowerCase().includes(muscleGroupSearch.toLowerCase()) ||
      mg.code.toLowerCase().includes(muscleGroupSearch.toLowerCase()) ||
      mg.bodyPart.toLowerCase().includes(muscleGroupSearch.toLowerCase())
    const matchesCategory =
      !selectedMuscleCategory ||
      mg.bodyPart.toLowerCase() === selectedMuscleCategory.toLowerCase()
    return matchesSearch && matchesCategory
  })

  // Unique Body Parts for filtering dropdowns
  const availableBodyParts = Array.from(
    new Set(rawMuscleGroups.map((mg) => mg.bodyPart).filter(Boolean)),
  ).sort()

  // Action Helpers
  const refetchExercises = () => {
    void queryClient.invalidateQueries({ queryKey: ["exercises"] })
  }

  const createExercise = async (data: CreateExerciseInput) => {
    const res = await createExerciseMutation.mutateAsync({ body: data })
    refetchExercises()
    return res
  }

  // Bulk callers pass `refetch: false` and refetch once when the batch ends.
  const updateExercise = async (
    id: string,
    data: UpdateExerciseInput,
    { refetch = true }: { refetch?: boolean } = {},
  ) => {
    const res = await updateExerciseMutation.mutateAsync({
      params: { id },
      body: data,
    })
    if (refetch) refetchExercises()
    return res
  }

  const deleteExercise = async (
    id: string,
    { refetch = true }: { refetch?: boolean } = {},
  ) => {
    const res = await deleteExerciseMutation.mutateAsync({
      params: { id },
    })
    if (refetch) refetchExercises()
    return res
  }

  const bulkReassignExercises = async (
    data: {
      fromMuscleGroupId: string
      toMuscleGroupId: string
      exerciseIds?: string[]
    },
    { refetch = true }: { refetch?: boolean } = {},
  ) => {
    const res = await bulkReassignExercisesMutation.mutateAsync({
      body: data,
    })
    if (refetch) {
      refetchExercises()
      muscleGroupsQuery.refetch()
    }
    return res
  }

  const createMuscleGroup = async (data: CreateMuscleGroupInput) => {
    const res = await createMuscleGroupMutation.mutateAsync({ body: data })
    muscleGroupsQuery.refetch()
    return res
  }

  const updateMuscleGroup = async (
    id: string,
    data: UpdateMuscleGroupInput,
  ) => {
    const res = await updateMuscleGroupMutation.mutateAsync({
      params: { id },
      body: data,
    })
    muscleGroupsQuery.refetch()
    return res
  }

  const deleteMuscleGroup = async (id: string) => {
    const res = await deleteMuscleGroupMutation.mutateAsync({
      params: { id },
    })
    muscleGroupsQuery.refetch()
    return res
  }

  const bulkDeleteMuscleGroups = async (ids: string[]) => {
    const res = await bulkDeleteMuscleGroupsMutation.mutateAsync({
      body: { ids },
    })
    muscleGroupsQuery.refetch()
    return res
  }

  const uploadExerciseMedia = async (
    file: File,
    assetType:
      "exerciseImage" | "exerciseVideo" | "muscleGroupImage" = "exerciseImage",
  ): Promise<string> => {
    const fileExtension =
      file.name.split(".").pop() ||
      (assetType === "exerciseVideo" ? "mp4" : "jpg")
    const presigned = await getPresignedUrlMutation.mutateAsync({
      body: {
        assetType,
        fileExtension,
        filename: file.name,
        fileSize: file.size,
      },
    })

    if (presigned.status !== 201) {
      throw new Error("Failed to generate upload URL")
    }

    const { url, fields, key } = presigned.body.data

    const formData = new FormData()
    Object.entries(fields).forEach(([k, v]) => {
      formData.append(k, v as string)
    })
    formData.append("file", file)

    const uploadRes = await fetch(url, {
      method: "POST",
      body: formData,
    })

    if (!uploadRes.ok) {
      throw new Error(`Failed to upload ${assetType}`)
    }

    return key
  }

  const uploadMuscleGroupDiagram = async (file: File): Promise<string> => {
    return uploadExerciseMedia(file, "muscleGroupImage")
  }

  return {
    // Exercises
    exercises,
    allExercises,
    isCatalogReady,
    exercisesPagination,
    totalExercisesCount,
    unassignedExercises,
    unassignedCount,
    isExercisesLoading: exercisesQuery.isLoading,
    exercisesError: exercisesQuery.error,
    exerciseSearch,
    setExerciseSearch,
    selectedBodyPart,
    setSelectedBodyPart,
    exercisePage,
    setExercisePage,
    refetchExercises,
    createExercise,
    updateExercise,
    deleteExercise,
    bulkReassignExercises,
    uploadExerciseMedia,
    isCreatingExercise: createExerciseMutation.isPending,
    isUpdatingExercise: updateExerciseMutation.isPending,
    isDeletingExercise: deleteExerciseMutation.isPending,
    isBulkReassigningApi: bulkReassignExercisesMutation.isPending,

    // Muscle Groups
    muscleGroups,
    rawMuscleGroups,
    availableBodyParts,
    isMuscleGroupsLoading: muscleGroupsQuery.isLoading,
    muscleGroupsError: muscleGroupsQuery.error,
    muscleGroupSearch,
    setMuscleGroupSearch,
    selectedMuscleCategory,
    setSelectedMuscleCategory,
    refetchMuscleGroups: muscleGroupsQuery.refetch,
    createMuscleGroup,
    updateMuscleGroup,
    deleteMuscleGroup,
    bulkDeleteMuscleGroups,
    uploadMuscleGroupDiagram,
    isCreatingMuscleGroup: createMuscleGroupMutation.isPending,
    isUpdatingMuscleGroup: updateMuscleGroupMutation.isPending,
    isDeletingMuscleGroup: deleteMuscleGroupMutation.isPending,
    isBulkDeletingMuscleGroupsApi: bulkDeleteMuscleGroupsMutation.isPending,
  }
}
