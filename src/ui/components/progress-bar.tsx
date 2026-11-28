import React from "react"
import { Label, ProgressBar as HeroProgressBar } from "@heroui/react"

export type ProgressBarTone =
  "default" | "accent" | "success" | "warning" | "danger"

export interface ProgressBarProps {
  label?: string
  value: number
  minValue?: number
  maxValue?: number
  tone?: ProgressBarTone
  size?: "sm" | "md" | "lg"
  showValue?: boolean
  className?: string
}

export function ProgressBar({
  label,
  value,
  minValue = 0,
  maxValue = 100,
  tone = "accent",
  size = "md",
  showValue = true,
  className,
}: ProgressBarProps) {
  return (
    <HeroProgressBar
      value={value}
      minValue={minValue}
      maxValue={maxValue}
      color={tone}
      size={size}
      className={className}
    >
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && <Label>{label}</Label>}
          {showValue && <HeroProgressBar.Output />}
        </div>
      )}
      <HeroProgressBar.Track>
        <HeroProgressBar.Fill />
      </HeroProgressBar.Track>
    </HeroProgressBar>
  )
}
