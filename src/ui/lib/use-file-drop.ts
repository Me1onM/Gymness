"use client"

import type React from "react"
import { useState } from "react"

/**
 * Drag state and handlers for a drop target. Leaving into a child element
 * fires dragleave on the parent, so it only resets once the pointer leaves
 * the target itself.
 */
export function useFileDrop(
  onFiles: (files: File[]) => void,
  isDisabled = false,
) {
  const [isDragOver, setIsDragOver] = useState(false)

  const dropProps = {
    onDragOver: (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault()
      if (isDisabled) {
        e.dataTransfer.dropEffect = "none"
        return
      }
      setIsDragOver(true)
    },
    onDragLeave: (e: React.DragEvent<HTMLElement>) => {
      if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
      setIsDragOver(false)
    },
    onDrop: (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault()
      setIsDragOver(false)
      if (isDisabled) return
      const files = Array.from(e.dataTransfer.files)
      if (files.length > 0) onFiles(files)
    },
  }

  return { isDragOver: isDragOver && !isDisabled, dropProps }
}
