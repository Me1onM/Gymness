import React from "react"

export interface FieldReadoutProps {
  /** Sentence case; rendered uppercase in micro. */
  label: string
  value: React.ReactNode
  className?: string
}

/** Figma "Field readout" (107:1992): read-only label/value — micro neutral-500 label, body-m neutral-900 value, 4px apart. */
export function FieldReadout({ label, value, className }: FieldReadoutProps) {
  return (
    <div
      className={["flex min-w-0 flex-col gap-1", className]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="text-micro uppercase text-(color:--color-neutral-500)">
        {label}
      </span>
      <span className="text-body-m break-words text-(color:--color-neutral-900)">
        {value}
      </span>
    </div>
  )
}
