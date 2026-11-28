"use client"

import React from "react"
import {
  Button,
  DataTableToolbar,
  FilterDropdown,
  IconPlus,
  IconTrash,
} from "@gymness/ui"

interface MuscleGroupsToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  selectedCategory: string
  onCategoryChange: (value: string) => void
  availableCategories: string[]
  totalCount: number
  filteredCount?: number
  isError?: boolean
  onAddMuscleGroup: () => void
  selectedCount?: number
  onClearSelection: () => void
  onDeleteSelected: () => void
}

/** The list toolbar; while rows are selected the bulk actions take its place. */
export function MuscleGroupsToolbar({
  search,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  availableCategories,
  totalCount,
  filteredCount,
  isError = false,
  onAddMuscleGroup,
  selectedCount = 0,
  onClearSelection,
  onDeleteSelected,
}: MuscleGroupsToolbarProps) {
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

  const isFiltered = Boolean(search || selectedCategory)
  const count = isError
    ? "—"
    : isFiltered
      ? `${(filteredCount ?? totalCount).toLocaleString()} of ${totalCount.toLocaleString()} muscle groups`
      : `${totalCount.toLocaleString()} muscle groups`

  return (
    <DataTableToolbar
      searchValue={search}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search muscle or key…"
      filters={
        <FilterDropdown
          label="Body part"
          options={[
            { id: "all", label: "All body parts", triggerLabel: "All" },
            ...availableCategories.map((category) => ({
              id: category,
              label: category.charAt(0).toUpperCase() + category.slice(1),
            })),
          ]}
          value={selectedCategory || "all"}
          onChange={(value) => onCategoryChange(value === "all" ? "" : value)}
        />
      }
      count={count}
      actions={
        <Button icon={<IconPlus />} onPress={onAddMuscleGroup}>
          Add muscle group
        </Button>
      }
    />
  )
}
