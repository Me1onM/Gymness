"use client"

import React from "react"
import {
  Table,
  type Key,
  type Selection,
  type SortDescriptor,
} from "@heroui/react"
import { tv } from "@/ui/lib/tv"
import { Checkbox } from "@/ui/components/fields/checkbox"
import {
  ListStateCard,
  type ListState,
} from "@/ui/components/data-table/list-state-card"

export interface DataTableColumn<T> {
  id: string
  /** Sentence case; rendered uppercase in micro, as in Figma. */
  header: React.ReactNode
  cell: (row: T) => React.ReactNode
  /** Column width in px, as drawn in Figma. Omit for the flexible column. */
  width?: number
  minWidth?: number
  align?: "start" | "end"
  allowsSorting?: boolean
  isRowHeader?: boolean
  /** Applied to the header and every cell of the column, e.g. Figma's 16px inset on Date ("ps-4"). */
  className?: string
}

export type DataTableHeaderStyle = "standalone" | "in-card"

export interface DataTableStateMessage {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  icon?: React.ReactNode
}

/**
 * Figma Table header (43:1553): Standalone 38 high with top and bottom
 * borders and 18px ends; In card 35 high on white with a bottom border and
 * 16px ends. Rows (Member row 39:1340) are 44 high with a neutral-200 bottom
 * border and use the same end padding so columns line up.
 */
const tableStyles = tv({
  slots: {
    column: [
      "h-auto rounded-none bg-transparent px-0 py-0 text-start align-middle text-micro font-medium uppercase [color:var(--color-neutral-500)] after:content-none",
      "border-b border-(--color-neutral-200)",
      "data-[focus-visible=true]:rounded-none",
    ],
    row: [
      "group/row [--row-bg:var(--color-neutral-0)] outline-none",
      "data-[selected=true]:[--row-bg:var(--color-neutral-100)]",
    ],
    cell: [
      "rounded-none border-b border-(--color-neutral-200) bg-(--row-bg) px-0 py-0 align-middle text-body-m [color:var(--color-neutral-700)]",
    ],
  },
  variants: {
    // File 3 §08: default 44; comfortable 56 (Package row 573:19272).
    density: {
      default: { cell: "h-(--spacing-table-row)" },
      comfortable: { cell: "h-14" },
    },
    headerStyle: {
      standalone: {
        column:
          "h-(--spacing-table-header) border-t first:ps-[18px] last:pe-[18px]",
        cell: "first:ps-[18px] last:pe-[18px]",
      },
      "in-card": {
        column:
          "h-(--spacing-table-header-in-card) bg-(--color-neutral-0) first:ps-4 last:pe-4",
        cell: "first:ps-4 last:pe-4 group-last/row:border-b-0",
      },
    },
    interactive: {
      true: {
        row: "cursor-pointer data-[hovered=true]:not-data-[selected=true]:[--row-bg:var(--color-neutral-50)]",
      },
    },
    // react-aria only sets data-hovered on actionable rows, so plain rows use :hover.
    rowHover: {
      true: {
        row: "hover:not-data-[selected=true]:[--row-bg:var(--color-neutral-50)]",
      },
    },
  },
})

/**
 * Figma draws column widths inside the row's end padding, so the first
 * column also carries that padding (18 standalone / 16 in card).
 */
function columnSize<T>(
  column: DataTableColumn<T>,
  inset: number,
): React.CSSProperties {
  return {
    width: column.width === undefined ? undefined : column.width + inset,
    minWidth:
      column.minWidth === undefined ? undefined : column.minWidth + inset,
  }
}

/** Figma list card (Member List 40:1327): the table on a white radius-8 card with a neutral-200 border. */
const framedCard =
  "overflow-hidden rounded-lg border border-(--color-neutral-200) bg-(--color-neutral-0) p-0"

export interface DataTableProps<T> {
  "aria-label": string
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowId: (row: T) => Key
  /** Defaults to "in-card" when `framed`, otherwise "standalone". */
  headerStyle?: DataTableHeaderStyle
  /** Draws the table inside the Figma list card; states render inside the card without their own border. */
  framed?: boolean
  /** Row click (open detail). Adds the hover fill. */
  onRowAction?: (id: Key) => void
  /** Hover fill for rows without a row action (actions live in their own buttons). */
  rowHover?: boolean
  /** Row height: 44 default, 56 comfortable. */
  density?: "default" | "comfortable"
  /** Checkbox column for bulk actions (Equipment 734:34732). */
  selectionMode?: "none" | "multiple"
  selectedKeys?: Selection
  onSelectionChange?: (keys: Selection) => void
  sortDescriptor?: SortDescriptor
  onSortChange?: (descriptor: SortDescriptor) => void
  /** Non-ready states replace the rows with a List state card under the header. */
  state?: "ready" | ListState
  /** Copy for the empty / no-results / error card (per page). */
  stateMessage?: DataTableStateMessage
  className?: string
}

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  framed = false,
  headerStyle = framed ? "in-card" : "standalone",
  onRowAction,
  rowHover = false,
  density = "default",
  selectionMode = "none",
  selectedKeys,
  onSelectionChange,
  sortDescriptor,
  onSortChange,
  state = "ready",
  stateMessage,
  className,
  ...rest
}: DataTableProps<T>) {
  const styles = tableStyles({
    headerStyle,
    interactive: onRowAction !== undefined,
    rowHover,
    density,
  })
  const edgeInset = headerStyle === "standalone" ? 18 : 16
  const hasExplicitRowHeader = columns.some((column) => column.isRowHeader)
  const withSelection = selectionMode === "multiple"
  const isReady = state === "ready"

  const renderState = () => {
    if (isReady) return null
    if (state === "loading")
      return <ListStateCard type="loading" bare={framed} />
    return (
      <ListStateCard
        bare={framed}
        type={state}
        title={stateMessage?.title ?? ""}
        description={stateMessage?.description}
        action={stateMessage?.action}
        icon={stateMessage?.icon}
      />
    )
  }

  return (
    <Table
      variant="secondary"
      className={[
        framed ? framedCard : "rounded-none bg-transparent p-0",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Table.ScrollContainer>
        <Table.Content
          aria-label={rest["aria-label"]}
          selectionMode={selectionMode}
          selectedKeys={selectedKeys}
          onSelectionChange={onSelectionChange}
          onRowAction={onRowAction}
          sortDescriptor={sortDescriptor}
          onSortChange={onSortChange}
          className="border-separate border-spacing-0 text-body-m"
        >
          <Table.Header className="border-b-0 bg-transparent">
            {withSelection && (
              <Table.Column
                key="__selection"
                id="__selection"
                className={styles.column({ className: "w-11" })}
              >
                {isReady && rows.length > 0 && (
                  <Checkbox slot="selection" aria-label="Select all rows" />
                )}
              </Table.Column>
            )}
            {columns.map((column, index) => (
              <Table.Column
                key={column.id}
                id={column.id}
                allowsSorting={column.allowsSorting}
                isRowHeader={
                  column.isRowHeader ?? (!hasExplicitRowHeader && index === 0)
                }
                style={columnSize(
                  column,
                  index === 0 && !withSelection ? edgeInset : 0,
                )}
                className={styles.column({
                  className: [
                    column.align === "end" && "text-end",
                    column.className,
                  ],
                })}
              >
                {column.allowsSorting
                  ? ({ sortDirection }) => (
                      <Table.SortableColumnHeader
                        sortDirection={sortDirection}
                        className={`gap-1 ${column.align === "end" ? "justify-end" : "justify-start"}`}
                      >
                        {column.header}
                      </Table.SortableColumnHeader>
                    )
                  : column.header}
              </Table.Column>
            ))}
          </Table.Header>
          <Table.Body renderEmptyState={isReady ? undefined : renderState}>
            {isReady
              ? rows.map((row) => (
                  <Table.Row
                    key={getRowId(row)}
                    id={getRowId(row)}
                    className={styles.row()}
                  >
                    {withSelection && (
                      <Table.Cell className={styles.cell()}>
                        <Checkbox slot="selection" aria-label="Select row" />
                      </Table.Cell>
                    )}
                    {columns.map((column) => (
                      <Table.Cell
                        key={column.id}
                        className={styles.cell({ className: column.className })}
                      >
                        <div
                          className={`flex min-w-0 items-center ${column.align === "end" ? "justify-end text-end" : ""}`}
                        >
                          {column.cell(row)}
                        </div>
                      </Table.Cell>
                    ))}
                  </Table.Row>
                ))
              : []}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  )
}
