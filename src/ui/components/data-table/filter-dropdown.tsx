"use client"

import React from "react"
import { Dropdown } from "@heroui/react"
import { IconChevronDown16 } from "@/ui/icons"
import { Button } from "@/ui/components/button"
import { menuItemStyles, menuSurfaceStyles } from "@/ui/components/menu-styles"

export interface FilterDropdownOption {
  id: string
  /** Menu row text, e.g. "All statuses". */
  label: string
  /** Value shown after the dimension on the trigger, e.g. "All". Defaults to `label`. */
  triggerLabel?: string
}

export interface FilterDropdownProps {
  /** Filter dimension, e.g. "Status". The trigger reads "Status: All". */
  label: string
  options: FilterDropdownOption[]
  value: string
  onChange: (value: string) => void
  isDisabled?: boolean
  className?: string
}

/**
 * Figma Payments "Status: All" filter (485:22079 + filter menu 485:59193):
 * a Secondary md button with a leading chevron that opens a single-select
 * menu of Menu items, 200 wide, 4px vertical inset.
 */
export function FilterDropdown({
  label,
  options,
  value,
  onChange,
  isDisabled,
  className,
}: FilterDropdownProps) {
  const selected = options.find((option) => option.id === value)
  const valueText = selected ? (selected.triggerLabel ?? selected.label) : ""

  return (
    <Dropdown>
      <Button
        variant="secondary"
        icon={<IconChevronDown16 />}
        isDisabled={isDisabled}
        className={className}
      >
        {valueText ? `${label}: ${valueText}` : label}
      </Button>
      <Dropdown.Popover
        placement="bottom start"
        className={menuSurfaceStyles({ className: "min-w-[200px] px-0 py-1" })}
      >
        <Dropdown.Menu
          aria-label={label}
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[value]}
          onSelectionChange={(keys) => {
            const [first] = Array.from(keys)
            if (typeof first === "string") onChange(first)
          }}
          className="flex flex-col p-0 outline-none"
        >
          {options.map((option) => (
            <Dropdown.Item
              key={option.id}
              id={option.id}
              textValue={option.label}
              className={menuItemStyles()}
            >
              {option.label}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}
