"use client"

import React, { useEffect, useState } from "react"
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
import type { MuscleGroupItem } from "../../hooks/useWorkoutLibrary"
import { LibraryThumbnail } from "../shared/library-thumbnail"

const PAGE_SIZE = 12

interface MuscleGroupsTableProps {
  muscleGroups: MuscleGroupItem[]
  onView: (muscleGroup: MuscleGroupItem) => void
  onEdit: (muscleGroup: MuscleGroupItem) => void
  onDelete: (muscleGroup: MuscleGroupItem) => void
  selectedIds: Set<string>
  onToggleSelectAll: () => void
  onToggleSelectOne: (id: string) => void
  page?: number
  onPageChange?: (page: number) => void
  state?: "ready" | ListState
  stateMessage?: DataTableStateMessage
}

/** The list arrives whole, so it is paged here. */
export function MuscleGroupsTable({
  muscleGroups,
  onView,
  onEdit,
  onDelete,
  selectedIds,
  onToggleSelectAll,
  onToggleSelectOne,
  page,
  onPageChange,
  state = "ready",
  stateMessage,
}: MuscleGroupsTableProps) {
  const [internalPage, setInternalPage] = useState(1)
  const currentPage = page ?? internalPage
  const setCurrentPage = onPageChange ?? setInternalPage

  const total = muscleGroups.length
  const totalPages = Math.ceil(total / PAGE_SIZE) || 1

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1)
  }, [totalPages, currentPage, setCurrentPage])

  const rows = muscleGroups.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const columns: DataTableColumn<MuscleGroupItem>[] = [
    {
      id: "muscle",
      header: "Muscle",
      minWidth: 200,
      isRowHeader: true,
      cell: (muscleGroup) => (
        <div className="flex min-w-0 items-center gap-3 pe-6">
          <LibraryThumbnail src={muscleGroup.imageUrl} alt={muscleGroup.name} />
          <span
            className="truncate text-body-s font-medium text-foreground"
            title={muscleGroup.name}
          >
            {muscleGroup.name}
          </span>
        </div>
      ),
    },
    {
      id: "key",
      header: "Key",
      width: 160,
      cell: (muscleGroup) => (
        <span className="font-mono text-micro text-muted">
          {muscleGroup.code}
        </span>
      ),
    },
    {
      id: "bodyPart",
      header: "Body part",
      width: 150,
      cell: (muscleGroup) => muscleGroup.bodyPart,
    },
    {
      id: "exercises",
      header: "Exercises",
      width: 110,
      cell: (muscleGroup) => (
        <span className="tabular-nums">{muscleGroup.exerciseCount ?? 0}</span>
      ),
    },
    {
      id: "equipment",
      header: "Equipment",
      width: 110,
      cell: (muscleGroup) => (
        <span className="tabular-nums">{muscleGroup.equipmentCount ?? 0}</span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      width: 96,
      cell: (muscleGroup) => {
        const actions: RowAction[] = [
          {
            id: "view-details",
            label: "View details",
            onAction: () => onView(muscleGroup),
          },
          { id: "edit", label: "Edit", onAction: () => onEdit(muscleGroup) },
          {
            id: "delete",
            label: "Delete",
            tone: "danger",
            separatorBefore: true,
            onAction: () => onDelete(muscleGroup),
          },
        ]
        return (
          <div className="flex items-center gap-2">
            <IconButton
              aria-label={`Edit ${muscleGroup.name}`}
              icon={<IconPencil />}
              onPress={() => onEdit(muscleGroup)}
            />
            <RowActionsMenu
              aria-label={`Actions for ${muscleGroup.name}`}
              actions={actions}
            />
          </div>
        )
      },
    },
  ]

  // The table sees this page's picks only, so its header checkbox reads the page.
  const selectedOnPage = new Set(
    rows
      .map((muscleGroup) => muscleGroup.id)
      .filter((id) => selectedIds.has(id)),
  )

  const handleSelectionChange = (keys: Selection) => {
    const nextIds =
      keys === "all"
        ? new Set(rows.map((muscleGroup) => muscleGroup.id))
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
        aria-label="Muscle groups"
        headerStyle="in-card"
        columns={columns}
        rows={rows}
        getRowId={(muscleGroup) => muscleGroup.id}
        selectionMode="multiple"
        selectedKeys={selectedOnPage}
        onSelectionChange={handleSelectionChange}
        state={state}
        stateMessage={stateMessage}
      />
      {state === "ready" && (
        <Pagination
          page={currentPage}
          pageSize={PAGE_SIZE}
          total={total}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  )
}
