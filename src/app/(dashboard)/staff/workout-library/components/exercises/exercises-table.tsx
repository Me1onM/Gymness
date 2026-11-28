"use client"

import React from "react"
import {
  DataTable,
  IconButton,
  IconPencil,
  Pagination,
  RowActionsMenu,
  type DataTableColumn,
  type DataTableStateMessage,
  type ListState,
  type RowAction,
} from "@gymness/ui"
import type { Key, Selection } from "@heroui/react"
import type {
  ExerciseItem,
  PaginationMeta,
} from "../../hooks/useWorkoutLibrary"
import { LibraryThumbnail } from "../shared/library-thumbnail"
import { formatEquipmentType, summarizeMuscles } from "./exercise-muscles"

interface ExercisesTableProps {
  exercises: ExerciseItem[]
  pagination: PaginationMeta
  onPageChange: (page: number) => void
  onView: (exercise: ExerciseItem) => void
  onEdit: (exercise: ExerciseItem) => void
  onDelete: (exercise: ExerciseItem) => void
  selectedIds: Set<string>
  onToggleSelectAll: () => void
  onToggleSelectOne: (id: string) => void
  /** The body part being filtered by, shown first in its columns. */
  activeBodyPart?: string
  state?: "ready" | ListState
  stateMessage?: DataTableStateMessage
}

export function ExercisesTable({
  exercises,
  pagination,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  selectedIds,
  onToggleSelectAll,
  onToggleSelectOne,
  activeBodyPart,
  state = "ready",
  stateMessage,
}: ExercisesTableProps) {
  const columns: DataTableColumn<ExerciseItem>[] = [
    {
      id: "exercise",
      header: "Exercise",
      minWidth: 240,
      isRowHeader: true,
      cell: (exercise) => (
        <div className="flex min-w-0 items-center gap-3 pe-6">
          <LibraryThumbnail src={exercise.imageUrl} alt={exercise.name} />
          <div className="flex min-w-0 flex-col">
            <span
              className="truncate text-body-s font-medium text-foreground"
              title={exercise.name}
            >
              {exercise.name}
            </span>
            <span className="font-mono text-micro tabular-nums text-muted">
              {exercise.code}
            </span>
          </div>
        </div>
      ),
    },
    {
      id: "equipment",
      header: "Equipment",
      width: 170,
      cell: (exercise) => formatEquipmentType(exercise.equipmentType),
    },
    {
      id: "bodyParts",
      header: "Body parts",
      width: 170,
      cell: (exercise) => {
        const { bodyParts } = summarizeMuscles(exercise, activeBodyPart)
        if (bodyParts.length === 0) return <span className="text-muted">—</span>
        return (
          <span title={bodyParts.join(", ")}>
            {bodyParts[0]}
            {bodyParts.length > 1 && (
              <span className="ms-1 text-muted">+{bodyParts.length - 1}</span>
            )}
          </span>
        )
      },
    },
    {
      id: "targetMuscle",
      header: "Target muscle",
      width: 170,
      cell: (exercise) => {
        const { targetMuscle, allMusclesLabel } = summarizeMuscles(
          exercise,
          activeBodyPart,
        )
        return targetMuscle ? (
          <span title={allMusclesLabel}>{targetMuscle}</span>
        ) : (
          <span className="text-muted">—</span>
        )
      },
    },
    {
      id: "actions",
      header: "Actions",
      width: 96,
      cell: (exercise) => {
        const actions: RowAction[] = [
          {
            id: "view-details",
            label: "View details",
            onAction: () => onView(exercise),
          },
          { id: "edit", label: "Edit", onAction: () => onEdit(exercise) },
          {
            id: "delete",
            label: "Delete",
            tone: "danger",
            separatorBefore: true,
            onAction: () => onDelete(exercise),
          },
        ]
        return (
          <div className="flex items-center gap-2">
            <IconButton
              aria-label={`Edit ${exercise.name}`}
              icon={<IconPencil />}
              onPress={() => onEdit(exercise)}
            />
            <RowActionsMenu
              aria-label={`Actions for ${exercise.name}`}
              actions={actions}
            />
          </div>
        )
      },
    },
  ]

  // The table sees this page's picks only, so its header checkbox reads the page.
  const selectedOnPage = new Set(
    exercises
      .map((exercise) => exercise.id)
      .filter((id) => selectedIds.has(id)),
  )

  const handleSelectionChange = (keys: Selection) => {
    const nextIds =
      keys === "all"
        ? new Set(exercises.map((exercise) => exercise.id))
        : new Set(Array.from(keys as Set<Key>, String))
    const changed = [
      ...[...nextIds].filter((id) => !selectedOnPage.has(id)),
      ...[...selectedOnPage].filter((id) => !nextIds.has(id)),
    ]
    if (changed.length === 1 && changed[0]) {
      onToggleSelectOne(changed[0])
      return
    }
    onToggleSelectAll()
  }

  return (
    <div className="flex flex-col gap-4">
      <DataTable
        aria-label="Exercises"
        headerStyle="in-card"
        columns={columns}
        rows={exercises}
        getRowId={(exercise) => exercise.id}
        selectionMode="multiple"
        selectedKeys={selectedOnPage}
        onSelectionChange={handleSelectionChange}
        state={state}
        stateMessage={stateMessage}
      />
      {state === "ready" && (
        <Pagination
          page={pagination.page}
          pageSize={pagination.limit}
          total={pagination.total}
          onPageChange={onPageChange}
        />
      )}
    </div>
  )
}
