"use client"

import React from "react"
import {
  Button,
  DataTableToolbar,
  FilterDropdown,
  IconPlus,
  IconTrash,
} from "@gymness/ui"

interface ExercisesToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  selectedBodyPart: string
  onBodyPartChange: (value: string) => void
  availableBodyParts: string[]
  totalCount: number
  filteredCount?: number
  isError?: boolean
  onAddExercise: () => void
  selectedCount?: number
  onClearSelection: () => void
  onReassignMuscleGroup: () => void
  onDeleteSelected: () => void
}

/** The list toolbar; while rows are selected the bulk actions take its place. */
export function ExercisesToolbar({
  search,
  onSearchChange,
  selectedBodyPart,
  onBodyPartChange,
  availableBodyParts,
  totalCount,
  filteredCount,
  isError = false,
  onAddExercise,
  selectedCount = 0,
  onClearSelection,
  onReassignMuscleGroup,
  onDeleteSelected,
}: ExercisesToolbarProps) {
  if (selectedCount > 0) {
    return (
      <div className="flex h-9 w-full items-center gap-2.5">
        <span className="text-label-m text-foreground">
          {selectedCount} selected
        </span>
        <div className="ml-auto flex items-center gap-2.5">
          <Button variant="tertiary" onPress={onClearSelection}>
            Clear selection
          </Button>
          <Button onPress={onReassignMuscleGroup}>Reassign muscle group</Button>
          <Button
            variant="danger"
            icon={<IconTrash />}
            onPress={onDeleteSelected}
          >
            Delete selected
          </Button>
        </div>
      </div>
    )
  }

  const isFiltered = Boolean(search || selectedBodyPart)
  const count = isError
    ? "—"
    : isFiltered
      ? `${(filteredCount ?? totalCount).toLocaleString()} of ${totalCount.toLocaleString()} exercises`
      : `${totalCount.toLocaleString()} exercises`

  return (
    <DataTableToolbar
      searchValue={search}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search exercise or equipment…"
      filters={
        <FilterDropdown
          label="Body part"
          options={[
            { id: "all", label: "All body parts", triggerLabel: "All" },
            ...availableBodyParts.map((bodyPart) => ({
              id: bodyPart,
              label: bodyPart.charAt(0).toUpperCase() + bodyPart.slice(1),
            })),
          ]}
          value={selectedBodyPart || "all"}
          onChange={(value) => onBodyPartChange(value === "all" ? "" : value)}
        />
      }
      count={count}
      actions={
        <Button icon={<IconPlus />} onPress={onAddExercise}>
          Add exercise
        </Button>
      }
    />
  )
}
