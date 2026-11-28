"use client"

import React from "react"
import { Dropdown, Separator } from "@heroui/react"
import { IconEllipsis } from "@/ui/icons"
import { IconButton } from "@/ui/components/icon-button"
import { menuItemStyles, menuSurfaceStyles } from "@/ui/components/menu-styles"

export interface RowAction {
  id: string
  label: string
  onAction: () => void
  tone?: "default" | "danger"
  isDisabled?: boolean
  /** Shown after the label on a disabled item: "Delete — 1 in session, 2 waiting". */
  disabledReason?: string
  /** Divider above this item (Figma puts one before Delete). */
  separatorBefore?: boolean
}

export interface RowActionsMenuProps {
  /** Names the row, e.g. "Actions for Treadmill Pro 9000". */
  "aria-label": string
  actions: RowAction[]
  isDisabled?: boolean
}

/**
 * Figma row menu (Equipment 748:105047): the "more" Icon button opens Menu
 * items on a radius-L surface, 2px apart, with a neutral-100 divider. A
 * blocked action stays visible, disabled, with its reason in the label.
 */
export function RowActionsMenu({
  actions,
  isDisabled,
  ...rest
}: RowActionsMenuProps) {
  return (
    <Dropdown>
      <IconButton
        aria-label={rest["aria-label"]}
        icon={<IconEllipsis />}
        isDisabled={isDisabled}
      />
      <Dropdown.Popover
        placement="bottom end"
        className={menuSurfaceStyles({ className: "min-w-[180px]" })}
      >
        <Dropdown.Menu
          aria-label={rest["aria-label"]}
          disabledKeys={actions
            .filter((action) => action.isDisabled)
            .map((action) => action.id)}
          onAction={(key) =>
            actions.find((action) => action.id === key)?.onAction()
          }
          className="flex flex-col gap-0.5 p-0 outline-none"
        >
          {actions.flatMap((action) => {
            const label =
              action.isDisabled && action.disabledReason
                ? `${action.label} — ${action.disabledReason}`
                : action.label
            const item = (
              <Dropdown.Item
                key={action.id}
                id={action.id}
                textValue={label}
                className={menuItemStyles({
                  tone: action.isDisabled ? "default" : action.tone,
                })}
              >
                {label}
              </Dropdown.Item>
            )
            return action.separatorBefore
              ? [
                  <Separator
                    key={`${action.id}-separator`}
                    className="my-0 h-px w-full border-0 bg-(--color-neutral-100)"
                  />,
                  item,
                ]
              : [item]
          })}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}
