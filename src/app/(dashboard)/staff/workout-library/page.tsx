"use client"

import React, { Suspense, useState, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  Alert,
  Button,
  TabBandPlaceholder,
  TabPanel,
  Tabs,
  notify,
  type DataTableStateMessage,
  type ListState,
} from "@gymness/ui"
import {
  useWorkoutLibrary,
  type ExerciseItem,
  type MuscleGroupItem,
  type CreateExerciseInput,
  type UpdateExerciseInput,
  type CreateMuscleGroupInput,
  type UpdateMuscleGroupInput,
} from "./hooks/useWorkoutLibrary"

// Exercises components
import { ExercisesToolbar } from "./components/exercises/exercises-toolbar"
import { ExercisesTable } from "./components/exercises/exercises-table"
import { ExerciseModal } from "./components/exercises/exercise-modal"
import { ExerciseDetailModal } from "./components/exercises/exercise-detail-modal"
import { DeleteExerciseModal } from "./components/exercises/delete-exercise-modal"
import { BulkReassignModal } from "./components/exercises/bulk-reassign-modal"
import { BulkDeleteExerciseModal } from "./components/exercises/bulk-delete-exercise-modal"

// Muscle Groups components
import { MuscleGroupsToolbar } from "./components/muscle-groups/muscle-groups-toolbar"
import { MuscleGroupsTable } from "./components/muscle-groups/muscle-groups-table"
import { MuscleGroupModal } from "./components/muscle-groups/muscle-group-modal"
import { MuscleGroupDetailModal } from "./components/muscle-groups/muscle-group-detail-modal"
import { DeleteMuscleGroupModal } from "./components/muscle-groups/delete-muscle-group-modal"
import { BulkDeleteMuscleGroupModal } from "./components/muscle-groups/bulk-delete-muscle-group-modal"

const TABS = [
  { id: "exercises", label: "Exercises" },
  { id: "muscle-groups", label: "Muscle groups" },
]

/** `useSearchParams` (tab state) needs a Suspense boundary on a prerendered route. */
export default function Page() {
  return (
    <Suspense fallback={<TabBandPlaceholder />}>
      <WorkoutLibraryPage />
    </Suspense>
  )
}

/** The selected tab lives in `?tab=`, as on the other tabbed pages. */
function WorkoutLibraryPage() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeTab =
    searchParams.get("tab") === "muscle-groups" ? "muscle-groups" : "exercises"

  const {
    // Exercises
    exercises,
    allExercises,
    isCatalogReady,
    exercisesPagination,
    totalExercisesCount,
    unassignedExercises,
    unassignedCount,
    isExercisesLoading,
    exercisesError,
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
    isCreatingExercise,
    isUpdatingExercise,
    isDeletingExercise,

    // Muscle Groups
    muscleGroups,
    rawMuscleGroups,
    availableBodyParts,
    isMuscleGroupsLoading,
    muscleGroupsError,
    muscleGroupSearch,
    setMuscleGroupSearch,
    selectedMuscleCategory,
    setSelectedMuscleCategory,
    refetchMuscleGroups,
    createMuscleGroup,
    updateMuscleGroup,
    deleteMuscleGroup,
    bulkDeleteMuscleGroups,
    uploadMuscleGroupDiagram,
    isCreatingMuscleGroup,
    isUpdatingMuscleGroup,
    isDeletingMuscleGroup,
  } = useWorkoutLibrary()

  // Exercise Modal States
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false)
  const [editingExercise, setEditingExercise] = useState<ExerciseItem | null>(
    null,
  )
  const [viewingExercise, setViewingExercise] = useState<ExerciseItem | null>(
    null,
  )
  const [deletingExercise, setDeletingExercise] = useState<ExerciseItem | null>(
    null,
  )
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<Set<string>>(
    new Set(),
  )
  const [isBulkReassignModalOpen, setIsBulkReassignModalOpen] = useState(false)
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false)
  const [isBulkDeleting, setIsBulkDeleting] = useState(false)
  const [deleteProgress, setDeleteProgress] = useState<{
    current: number
    total: number
  }>({ current: 0, total: 0 })
  const [isFilteringUnassigned, setIsFilteringUnassigned] = useState(false)
  const setToast = ({
    message,
    type,
    onRetry,
  }: {
    message: string
    type?: "success" | "error"
    onRetry?: () => void
  }) => {
    const options = onRetry
      ? { action: { label: "Retry", onPress: onRetry } }
      : undefined
    if (type === "error") notify.danger(message, options)
    else notify.success(message, options)
  }
  const setToastMessage = (message: string) => setToast({ message })

  const displayedExercises = isFilteringUnassigned
    ? unassignedExercises
    : exercises

  const displayedPagination = isFilteringUnassigned
    ? {
        page: 1,
        limit: 20,
        total: unassignedExercises.length,
        totalPages: Math.max(1, Math.ceil(unassignedExercises.length / 20)),
      }
    : exercisesPagination

  const handleReviewUnassigned = () => {
    if (!isFilteringUnassigned) {
      setExerciseSearch("")
      setSelectedBodyPart("")
      setExercisePage(1)
      setIsFilteringUnassigned(true)
      setSelectedExerciseIds(new Set(unassignedExercises.map((e) => e.id)))
    } else {
      setIsFilteringUnassigned(false)
      setSelectedExerciseIds(new Set())
    }
  }

  // Muscle Group Modal States
  const [isMuscleGroupModalOpen, setIsMuscleGroupModalOpen] = useState(false)
  const [editingMuscleGroup, setEditingMuscleGroup] =
    useState<MuscleGroupItem | null>(null)
  const [viewingMuscleGroup, setViewingMuscleGroup] =
    useState<MuscleGroupItem | null>(null)
  const [deletingMuscleGroup, setDeletingMuscleGroup] =
    useState<MuscleGroupItem | null>(null)
  const [selectedMuscleGroupIds, setSelectedMuscleGroupIds] = useState<
    Set<string>
  >(new Set())
  const [muscleGroupPage, setMuscleGroupPage] = useState(1)
  const [
    isBulkDeleteMuscleGroupModalOpen,
    setIsBulkDeleteMuscleGroupModalOpen,
  ] = useState(false)
  const [isBulkDeletingMuscleGroups, setIsBulkDeletingMuscleGroups] =
    useState(false)
  const [muscleGroupDeleteProgress, setMuscleGroupDeleteProgress] = useState<{
    current: number
    total: number
  }>({ current: 0, total: 0 })
  const [failedDiagramMuscleGroup, setFailedDiagramMuscleGroup] =
    useState<MuscleGroupItem | null>(null)

  // Handlers for Exercises
  const handleOpenAddExercise = () => {
    setEditingExercise(null)
    setIsExerciseModalOpen(true)
  }

  const handleOpenEditExercise = (exercise: ExerciseItem) => {
    setEditingExercise(exercise)
    setIsExerciseModalOpen(true)
  }

  const handleToggleSelectAll = () => {
    if (
      displayedExercises.length > 0 &&
      displayedExercises.every((e) => selectedExerciseIds.has(e.id))
    ) {
      setSelectedExerciseIds(new Set())
    } else {
      setSelectedExerciseIds(new Set(displayedExercises.map((e) => e.id)))
    }
  }

  const handleToggleSelectOne = (id: string) => {
    const next = new Set(selectedExerciseIds)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    setSelectedExerciseIds(next)
  }

  const handleClearSelection = () => {
    setSelectedExerciseIds(new Set())
  }

  const [isBulkReassigning, setIsBulkReassigning] = useState(false)

  const handleBulkReassign = async (muscleGroupId: string) => {
    setIsBulkReassigning(true)
    const targetGroup = rawMuscleGroups.find((mg) => mg.id === muscleGroupId)
    const targetName = targetGroup ? targetGroup.name : "muscle group"

    try {
      const byId = new Map(
        [...allExercises, ...exercises].map((e) => [e.id, e] as const),
      )
      const selectedList = Array.from(selectedExerciseIds)
        .map((id) => byId.get(id))
        .filter((e): e is ExerciseItem => Boolean(e))

      const unassignedExerciseIds: string[] = []
      const groupedByFromGroup = new Map<string, string[]>()
      let alreadyThere = 0

      for (const ex of selectedList) {
        const fromGroupId = ex.muscleGroups?.[0]?.muscleGroupId
        if (!fromGroupId) {
          unassignedExerciseIds.push(ex.id)
        } else if (fromGroupId === muscleGroupId) {
          alreadyThere += 1
        } else {
          const list = groupedByFromGroup.get(fromGroupId) || []
          list.push(ex.id)
          groupedByFromGroup.set(fromGroupId, list)
        }
      }

      // The API takes at most 500 ids per request.
      const reassignRequests = Array.from(groupedByFromGroup.entries()).flatMap(
        ([fromMuscleGroupId, ids]) =>
          Array.from({ length: Math.ceil(ids.length / 500) }, (_, i) =>
            bulkReassignExercises(
              {
                fromMuscleGroupId,
                toMuscleGroupId: muscleGroupId,
                exerciseIds: ids.slice(i * 500, (i + 1) * 500),
              },
              { refetch: false },
            ).then(
              (res) => res.body.data.movedCount + res.body.data.mergedCount,
            ),
          ),
      )
      const assignRequests = unassignedExerciseIds.map((exerciseId) =>
        updateExercise(
          exerciseId,
          { muscleGroups: [{ muscleGroupId, targetType: "primary" }] },
          { refetch: false },
        ).then(() => 1),
      )

      const results = await Promise.allSettled([
        ...reassignRequests,
        ...assignRequests,
      ])
      const moved = results.reduce(
        (sum, r) => (r.status === "fulfilled" ? sum + r.value : sum),
        0,
      )
      const failedRequests = results.filter(
        (r) => r.status === "rejected",
      ).length
      const notFound = selectedExerciseIds.size - selectedList.length

      refetchExercises()
      refetchMuscleGroups()

      if (failedRequests > 0 || notFound > 0) {
        setToast({
          type: "error",
          message: `Reassigned ${moved} of ${selectedExerciseIds.size} to ${targetName}. The rest could not be moved — try again.`,
        })
        return
      }

      setSelectedExerciseIds(new Set())
      setToastMessage(
        moved === 0
          ? `Nothing to move — already in ${targetName}`
          : `${moved} exercise${moved > 1 ? "s" : ""} reassigned to ${targetName}${
              alreadyThere > 0 ? ` (${alreadyThere} already there)` : ""
            }`,
      )
    } finally {
      setIsBulkReassigning(false)
    }
  }

  const handleSelectAllLibrary = () => {
    if (!isCatalogReady) return
    setSelectedExerciseIds(new Set(allExercises.map((e) => e.id)))
  }

  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedExerciseIds)
    if (idsToDelete.length === 0) return

    setIsBulkDeleting(true)
    setDeleteProgress({ current: 0, total: idsToDelete.length })

    const failedIds: string[] = []
    try {
      const concurrency = 10
      let completed = 0

      for (let i = 0; i < idsToDelete.length; i += concurrency) {
        const batch = idsToDelete.slice(i, i + concurrency)
        await Promise.all(
          batch.map(async (id) => {
            try {
              await deleteExercise(id, { refetch: false })
            } catch {
              failedIds.push(id)
            }
            completed += 1
            setDeleteProgress({ current: completed, total: idsToDelete.length })
          }),
        )
      }

      const deletedCount = idsToDelete.length - failedIds.length
      // Keep what could not be deleted selected so it can be retried.
      setSelectedExerciseIds(new Set(failedIds))
      setIsBulkDeleteModalOpen(false)
      refetchExercises()
      if (failedIds.length > 0) {
        setToast({
          type: "error",
          message: `Deleted ${deletedCount} of ${idsToDelete.length}. ${failedIds.length} could not be deleted and ${failedIds.length === 1 ? "is" : "are"} still selected.`,
        })
      } else {
        setToastMessage(
          `${deletedCount} exercise${deletedCount > 1 ? "s" : ""} deleted`,
        )
      }
    } finally {
      setIsBulkDeleting(false)
      setDeleteProgress({ current: 0, total: 0 })
    }
  }

  // Action Handlers with Toast Notifications
  const handleCreateExercise = async (data: CreateExerciseInput) => {
    await createExercise(data)
    setToastMessage(`Exercise "${data.name}" created`)
  }

  const handleUpdateExercise = async (
    id: string,
    data: UpdateExerciseInput,
  ) => {
    await updateExercise(id, data)
    setToastMessage(`Exercise "${data.name || "updated"}" updated`)
  }

  const handleDeleteExercise = async (id: string) => {
    const name = deletingExercise?.name
    await deleteExercise(id)
    setToastMessage(name ? `Exercise "${name}" deleted` : "Exercise deleted")
  }

  const handleCreateMuscleGroup = async (data: CreateMuscleGroupInput) => {
    await createMuscleGroup(data)
    setToastMessage(`Muscle group "${data.name}" created`)
  }

  const handleUpdateMuscleGroup = async (
    id: string,
    data: UpdateMuscleGroupInput,
  ) => {
    await updateMuscleGroup(id, data)
    if (data.imageUrl && failedDiagramMuscleGroup?.id === id) {
      setFailedDiagramMuscleGroup(null)
    }
    setToastMessage(`Muscle group "${data.name || "updated"}" updated`)
  }

  const handleDeleteMuscleGroup = async (id: string) => {
    const name = deletingMuscleGroup?.name
    await deleteMuscleGroup(id)
    setToastMessage(
      name ? `Muscle group "${name}" deleted` : "Muscle group deleted",
    )
  }

  // Handlers for Muscle Groups
  const handleOpenAddMuscleGroup = () => {
    setEditingMuscleGroup(null)
    setIsMuscleGroupModalOpen(true)
  }

  const handleOpenEditMuscleGroup = (mg: MuscleGroupItem) => {
    setEditingMuscleGroup(mg)
    setIsMuscleGroupModalOpen(true)
  }

  const muscleGroupPageSize = 12
  const displayedMuscleGroups = muscleGroups.slice(
    (muscleGroupPage - 1) * muscleGroupPageSize,
    muscleGroupPage * muscleGroupPageSize,
  )

  const handleToggleSelectAllMuscleGroups = () => {
    if (
      displayedMuscleGroups.length > 0 &&
      displayedMuscleGroups.every((mg) => selectedMuscleGroupIds.has(mg.id))
    ) {
      setSelectedMuscleGroupIds(new Set())
    } else {
      setSelectedMuscleGroupIds(
        new Set(displayedMuscleGroups.map((mg) => mg.id)),
      )
    }
  }

  const handleToggleSelectOneMuscleGroup = (id: string) => {
    const next = new Set(selectedMuscleGroupIds)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    setSelectedMuscleGroupIds(next)
  }

  const handleClearMuscleGroupSelection = () => {
    setSelectedMuscleGroupIds(new Set())
  }

  const handleSelectAllMuscleGroupsLibrary = () => {
    setSelectedMuscleGroupIds(new Set(rawMuscleGroups.map((mg) => mg.id)))
  }

  const selectedMuscleGroupObjects = useMemo(() => {
    return rawMuscleGroups.filter((mg) => selectedMuscleGroupIds.has(mg.id))
  }, [rawMuscleGroups, selectedMuscleGroupIds])

  const blockedMuscleGroups = useMemo(() => {
    return selectedMuscleGroupObjects.filter(
      (mg) => (mg.exerciseCount ?? 0) > 0,
    )
  }, [selectedMuscleGroupObjects])

  const deletableMuscleGroups = useMemo(() => {
    return selectedMuscleGroupObjects.filter(
      (mg) => (mg.exerciseCount ?? 0) === 0,
    )
  }, [selectedMuscleGroupObjects])

  const handleBulkDeleteMuscleGroups = async () => {
    const idsToDelete = deletableMuscleGroups.map((mg) => mg.id)
    if (idsToDelete.length === 0) return

    setIsBulkDeletingMuscleGroups(true)
    setMuscleGroupDeleteProgress({ current: 0, total: idsToDelete.length })

    try {
      await bulkDeleteMuscleGroups(idsToDelete)

      setSelectedMuscleGroupIds(new Set())
      setIsBulkDeleteMuscleGroupModalOpen(false)
      if (blockedMuscleGroups.length > 0) {
        setToastMessage(
          `Deleted ${idsToDelete.length} unused muscle groups. ${blockedMuscleGroups.length} kept (linked to exercises).`,
        )
      } else {
        setToastMessage(
          `${idsToDelete.length} muscle group${idsToDelete.length > 1 ? "s" : ""} deleted`,
        )
      }
    } finally {
      setIsBulkDeletingMuscleGroups(false)
      setMuscleGroupDeleteProgress({ current: 0, total: 0 })
    }
  }

  const isExercisesFiltered = Boolean(
    exerciseSearch || selectedBodyPart || isFilteringUnassigned,
  )
  const exercisesState: "ready" | ListState = isExercisesLoading
    ? "loading"
    : exercisesError
      ? "error"
      : displayedExercises.length === 0
        ? isExercisesFiltered
          ? "no-results"
          : "empty"
        : "ready"
  const exercisesStateMessage: DataTableStateMessage | undefined =
    exercisesState === "error"
      ? {
          title: "Couldn’t load exercises",
          description: "Something went wrong loading the list. Try again.",
          action: <Button onPress={() => refetchExercises()}>Retry</Button>,
        }
      : exercisesState === "no-results"
        ? {
            title: "No exercises match",
            description: "Check the spelling, or clear the filters.",
            action: (
              <Button
                variant="secondary"
                onPress={() => {
                  setExerciseSearch("")
                  setSelectedBodyPart("")
                  setIsFilteringUnassigned(false)
                  setExercisePage(1)
                }}
              >
                Clear filters
              </Button>
            ),
          }
        : exercisesState === "empty"
          ? {
              title: "No exercises yet",
              description:
                "Add your first exercise to build the member-facing library.",
              action: (
                <Button onPress={handleOpenAddExercise}>Add exercise</Button>
              ),
            }
          : undefined

  const isMuscleGroupsFiltered = Boolean(
    muscleGroupSearch || selectedMuscleCategory,
  )
  const muscleGroupsState: "ready" | ListState = isMuscleGroupsLoading
    ? "loading"
    : muscleGroupsError
      ? "error"
      : muscleGroups.length === 0
        ? isMuscleGroupsFiltered
          ? "no-results"
          : "empty"
        : "ready"
  const muscleGroupsStateMessage: DataTableStateMessage | undefined =
    muscleGroupsState === "error"
      ? {
          title: "Couldn’t load muscle groups",
          description: "Something went wrong loading the list. Try again.",
          action: <Button onPress={() => refetchMuscleGroups()}>Retry</Button>,
        }
      : muscleGroupsState === "no-results"
        ? {
            title: "No muscle groups match",
            description: "Check the spelling, or clear the filters.",
            action: (
              <Button
                variant="secondary"
                onPress={() => {
                  setMuscleGroupSearch("")
                  setSelectedMuscleCategory("")
                  setMuscleGroupPage(1)
                }}
              >
                Clear filters
              </Button>
            ),
          }
        : muscleGroupsState === "empty"
          ? {
              title: "No muscle groups yet",
              description:
                "Add your first muscle group to start tagging exercises.",
              action: (
                <Button onPress={handleOpenAddMuscleGroup}>
                  Add muscle group
                </Button>
              ),
            }
          : undefined

  return (
    <div className="flex w-full flex-col pb-12">
      <Tabs
        aria-label="Workout library"
        banded
        items={TABS}
        selectedKey={activeTab}
        onSelectionChange={(key) =>
          router.replace(
            key === "exercises" ? pathname : `${pathname}?tab=${key}`,
            { scroll: false },
          )
        }
      >
        {/* Tab 1: Exercises */}
        <TabPanel id="exercises">
          <div className="space-y-4">
            {/* Unassigned Warning Banner matching Figma (Screen 4) */}
            {unassignedCount > 0 && (
              <Alert
                tone="warning"
                title={`${unassignedCount} ${
                  unassignedCount === 1 ? "exercise has" : "exercises have"
                } no muscle group`}
                description="They will not appear under any muscle group in the member app."
                action={{
                  label: isFilteringUnassigned ? "Show all" : "Review",
                  onPress: handleReviewUnassigned,
                }}
              />
            )}

            <ExercisesToolbar
              search={exerciseSearch}
              onSearchChange={(val) => {
                setExerciseSearch(val)
                setExercisePage(1)
              }}
              selectedBodyPart={selectedBodyPart}
              onBodyPartChange={(val) => {
                setSelectedBodyPart(val)
                setExercisePage(1)
              }}
              availableBodyParts={availableBodyParts}
              totalCount={totalExercisesCount}
              filteredCount={
                isFilteringUnassigned
                  ? unassignedExercises.length
                  : exerciseSearch || selectedBodyPart
                    ? exercisesPagination.total
                    : totalExercisesCount
              }
              isError={Boolean(exercisesError)}
              onAddExercise={handleOpenAddExercise}
              selectedCount={selectedExerciseIds.size}
              onClearSelection={handleClearSelection}
              onReassignMuscleGroup={() => setIsBulkReassignModalOpen(true)}
              onDeleteSelected={() => setIsBulkDeleteModalOpen(true)}
            />

            {/* Select all in library notification banner */}
            {displayedExercises.length > 0 &&
              displayedExercises.every((e) => selectedExerciseIds.has(e.id)) &&
              selectedExerciseIds.size < totalExercisesCount &&
              totalExercisesCount > displayedExercises.length && (
                <Alert
                  tone="info"
                  title={`All ${displayedExercises.length} exercises on this page are selected.`}
                  description={
                    isCatalogReady ? undefined : "Loading the library…"
                  }
                  action={
                    isCatalogReady
                      ? {
                          label: `Select all ${totalExercisesCount.toLocaleString()} exercises in library`,
                          onPress: handleSelectAllLibrary,
                        }
                      : undefined
                  }
                />
              )}

            {selectedExerciseIds.size === totalExercisesCount &&
              totalExercisesCount > displayedExercises.length && (
                <Alert
                  tone="info"
                  title={`All ${totalExercisesCount.toLocaleString()} exercises in the library are selected.`}
                />
              )}

            <ExercisesTable
              exercises={displayedExercises}
              pagination={displayedPagination}
              onPageChange={setExercisePage}
              onView={setViewingExercise}
              onEdit={handleOpenEditExercise}
              onDelete={setDeletingExercise}
              selectedIds={selectedExerciseIds}
              onToggleSelectAll={handleToggleSelectAll}
              onToggleSelectOne={handleToggleSelectOne}
              activeBodyPart={selectedBodyPart}
              state={exercisesState}
              stateMessage={exercisesStateMessage}
            />
          </div>
        </TabPanel>

        {/* Tab 2: Muscle Groups */}
        <TabPanel id="muscle-groups">
          <div className="space-y-4">
            {/* Diagram Upload Warning Banner matching Figma */}
            {failedDiagramMuscleGroup && (
              <Alert
                tone="warning"
                title="Muscle group saved — diagram not uploaded"
                description={`${failedDiagramMuscleGroup.name} is saved and in use. The muscle diagram did not upload; you can retry it.`}
                action={{
                  label: "Retry upload",
                  onPress: () =>
                    handleOpenEditMuscleGroup(failedDiagramMuscleGroup),
                }}
                onDismiss={() => setFailedDiagramMuscleGroup(null)}
              />
            )}

            <MuscleGroupsToolbar
              search={muscleGroupSearch}
              onSearchChange={(val) => {
                setMuscleGroupSearch(val)
                setMuscleGroupPage(1)
              }}
              selectedCategory={selectedMuscleCategory}
              onCategoryChange={(val) => {
                setSelectedMuscleCategory(val)
                setMuscleGroupPage(1)
              }}
              availableCategories={availableBodyParts}
              totalCount={rawMuscleGroups.length}
              filteredCount={muscleGroups.length}
              isError={Boolean(muscleGroupsError)}
              onAddMuscleGroup={handleOpenAddMuscleGroup}
              selectedCount={selectedMuscleGroupIds.size}
              onClearSelection={handleClearMuscleGroupSelection}
              onDeleteSelected={() => setIsBulkDeleteMuscleGroupModalOpen(true)}
            />

            {/* Select all in library notification banner */}
            {displayedMuscleGroups.length > 0 &&
              displayedMuscleGroups.every((mg) =>
                selectedMuscleGroupIds.has(mg.id),
              ) &&
              selectedMuscleGroupIds.size < rawMuscleGroups.length &&
              rawMuscleGroups.length > displayedMuscleGroups.length && (
                <Alert
                  tone="info"
                  title={`All ${displayedMuscleGroups.length} muscle groups on this page are selected.`}
                  action={{
                    label: `Select all ${rawMuscleGroups.length.toLocaleString()} muscle groups in library`,
                    onPress: handleSelectAllMuscleGroupsLibrary,
                  }}
                />
              )}

            {selectedMuscleGroupIds.size === rawMuscleGroups.length &&
              rawMuscleGroups.length > displayedMuscleGroups.length && (
                <Alert
                  tone="info"
                  title={`All ${rawMuscleGroups.length.toLocaleString()} muscle groups in the library are selected.`}
                />
              )}

            <MuscleGroupsTable
              muscleGroups={muscleGroups}
              page={muscleGroupPage}
              onPageChange={setMuscleGroupPage}
              selectedIds={selectedMuscleGroupIds}
              onToggleSelectAll={handleToggleSelectAllMuscleGroups}
              onToggleSelectOne={handleToggleSelectOneMuscleGroup}
              onView={setViewingMuscleGroup}
              onEdit={handleOpenEditMuscleGroup}
              onDelete={setDeletingMuscleGroup}
              state={muscleGroupsState}
              stateMessage={muscleGroupsStateMessage}
            />
          </div>
        </TabPanel>
      </Tabs>

      {/* Modals for Exercises */}
      <ExerciseDetailModal
        exercise={viewingExercise}
        onOpenChange={(isOpen) => {
          if (!isOpen) setViewingExercise(null)
        }}
        onEdit={(exercise) => {
          setViewingExercise(null)
          handleOpenEditExercise(exercise)
        }}
      />
      <MuscleGroupDetailModal
        muscleGroup={viewingMuscleGroup}
        onOpenChange={(isOpen) => {
          if (!isOpen) setViewingMuscleGroup(null)
        }}
        onEdit={(muscleGroup) => {
          setViewingMuscleGroup(null)
          handleOpenEditMuscleGroup(muscleGroup)
        }}
      />
      <ExerciseModal
        isOpen={isExerciseModalOpen}
        onClose={() => setIsExerciseModalOpen(false)}
        exercise={editingExercise}
        muscleGroups={rawMuscleGroups}
        existingExercises={allExercises}
        onSubmitCreate={handleCreateExercise}
        onSubmitUpdate={handleUpdateExercise}
        onUploadMedia={uploadExerciseMedia}
        isSubmitting={isCreatingExercise || isUpdatingExercise}
        onShowToast={(message, type, onRetry) =>
          setToast({ message, type, onRetry })
        }
      />

      <DeleteExerciseModal
        isOpen={!!deletingExercise}
        onClose={() => setDeletingExercise(null)}
        exercise={deletingExercise}
        onConfirmDelete={handleDeleteExercise}
        isDeleting={isDeletingExercise}
      />

      <BulkReassignModal
        isOpen={isBulkReassignModalOpen}
        onClose={() => setIsBulkReassignModalOpen(false)}
        selectedCount={selectedExerciseIds.size}
        muscleGroups={rawMuscleGroups}
        onConfirmReassign={handleBulkReassign}
        isReassigning={isBulkReassigning}
      />

      <BulkDeleteExerciseModal
        isOpen={isBulkDeleteModalOpen}
        onClose={() => setIsBulkDeleteModalOpen(false)}
        selectedCount={selectedExerciseIds.size}
        onConfirmDelete={handleBulkDelete}
        isDeleting={isBulkDeleting}
        progress={deleteProgress}
      />

      {/* Modals for Muscle Groups */}
      <MuscleGroupModal
        isOpen={isMuscleGroupModalOpen}
        onClose={() => setIsMuscleGroupModalOpen(false)}
        muscleGroup={editingMuscleGroup}
        existingMuscleGroups={rawMuscleGroups}
        onSubmitCreate={handleCreateMuscleGroup}
        onSubmitUpdate={handleUpdateMuscleGroup}
        onUploadDiagram={uploadMuscleGroupDiagram}
        isSubmitting={isCreatingMuscleGroup || isUpdatingMuscleGroup}
        onShowToast={(message, type, onRetry) =>
          setToast({ message, type, onRetry })
        }
        onDiagramUploadFailed={(item) =>
          setFailedDiagramMuscleGroup(item as MuscleGroupItem)
        }
      />

      <DeleteMuscleGroupModal
        isOpen={!!deletingMuscleGroup}
        onClose={() => setDeletingMuscleGroup(null)}
        muscleGroup={deletingMuscleGroup}
        onConfirmDelete={handleDeleteMuscleGroup}
        isDeleting={isDeletingMuscleGroup}
      />

      <BulkDeleteMuscleGroupModal
        isOpen={isBulkDeleteMuscleGroupModalOpen}
        onClose={() => setIsBulkDeleteMuscleGroupModalOpen(false)}
        selectedCount={selectedMuscleGroupIds.size}
        blockedCount={blockedMuscleGroups.length}
        deletableCount={deletableMuscleGroups.length}
        onConfirmDelete={handleBulkDeleteMuscleGroups}
        isDeleting={isBulkDeletingMuscleGroups}
        progress={muscleGroupDeleteProgress}
      />
    </div>
  )
}
