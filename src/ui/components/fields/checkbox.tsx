"use client"

import React from "react"
import { Checkbox as HeroCheckbox } from "@heroui/react"
import { tv } from "@/ui/lib/tv"
import { IconCheckboxTick } from "@/ui/icons"

/**
 * Figma "Checkbox" (86:1858): 16px box, radius XS (2), white 2px tick,
 * body-m label, gap 8. HeroUI's checked fill is its ::before pseudo in the
 * accent colour (teal-500), so only radius and the disabled/error looks
 * are overridden. Focus keeps HeroUI's 2px ring, flush to the box.
 */
const checkboxStyles = tv({
  slots: {
    root: "group opacity-100 data-[readonly=true]:pointer-events-none data-[readonly=true]:cursor-default",
    content: "gap-2 font-normal",
    control: [
      "size-4 rounded-xs shadow-none ring-offset-0 before:rounded-xs",
      "group-data-[invalid=true]:border-(--color-danger-icon) group-data-[invalid=true]:outline-none",
      "group-data-[disabled=true]:border-(--color-neutral-200) group-data-[disabled=true]:bg-(--color-neutral-50) group-data-[disabled=true]:before:bg-(--color-neutral-300)",
    ],
    indicator: "size-3",
    label: [
      "text-body-m [color:var(--color-neutral-900)]",
      "group-data-[invalid=true]:[color:var(--color-danger-text)]",
      "group-data-[disabled=true]:[color:var(--color-neutral-400)]",
    ],
  },
})

export interface CheckboxProps {
  children?: React.ReactNode
  "aria-label"?: string
  isSelected?: boolean
  defaultSelected?: boolean
  onChange?: (isSelected: boolean) => void
  isIndeterminate?: boolean
  isDisabled?: boolean
  isReadOnly?: boolean
  isInvalid?: boolean
  name?: string
  value?: string
  /** `"selection"` inside a DataTable selection column. */
  slot?: string
  className?: string
}

export function Checkbox({ children, className, ...rest }: CheckboxProps) {
  const styles = checkboxStyles()
  return (
    <HeroCheckbox {...rest} className={styles.root({ className })}>
      <HeroCheckbox.Content className={styles.content()}>
        <HeroCheckbox.Control className={styles.control()}>
          <HeroCheckbox.Indicator className={styles.indicator()}>
            {({ isSelected, isIndeterminate }) =>
              isIndeterminate ? (
                <span className="h-0.5 w-2 rounded-[1px] bg-(--color-neutral-0)" />
              ) : isSelected ? (
                <IconCheckboxTick className="size-3 text-(color:--color-neutral-0)" />
              ) : null
            }
          </HeroCheckbox.Indicator>
        </HeroCheckbox.Control>
        {children && <span className={styles.label()}>{children}</span>}
      </HeroCheckbox.Content>
    </HeroCheckbox>
  )
}
