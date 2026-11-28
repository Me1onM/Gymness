"use client"

import React, { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import type { MuscleGroupItem } from "../../hooks/useWorkoutLibrary"
import {
  HiOutlineXMark,
  HiOutlineChevronDown,
  HiOutlineInformationCircle,
} from "react-icons/hi2"

interface BulkReassignModalProps {
  isOpen: boolean
  onClose: () => void
  selectedCount: number
  muscleGroups: MuscleGroupItem[]
  onConfirmReassign: (muscleGroupId: string) => Promise<unknown>
  isReassigning: boolean
}

export function BulkReassignModal({
  isOpen,
  onClose,
  selectedCount,
  muscleGroups,
  onConfirmReassign,
  isReassigning,
}: BulkReassignModalProps) {
  const [selectedMuscleId, setSelectedMuscleId] = useState("")
  const [error, setError] = useState("")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow
      document.body.style.overflow = "hidden"
      return () => {
        document.body.style.overflow = originalOverflow
      }
    }
  }, [isOpen])

  if (!isOpen || !mounted) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!selectedMuscleId) {
      setError("Please select a target muscle group.")
      return
    }

    try {
      await onConfirmReassign(selectedMuscleId)
      setSelectedMuscleId("")
      onClose()
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to reassign muscle group.",
      )
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-[460px] bg-white dark:bg-neutral-900 rounded-[12px] shadow-2xl border border-neutral-200 dark:border-neutral-800 p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-[18px] text-neutral-900 dark:text-neutral-100">
            Reassign muscle group
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-[6px] border border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors cursor-pointer"
          >
            <HiOutlineXMark className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-[13px] rounded-[6px] bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
              Primary muscle group
            </label>
            <div className="relative">
              <select
                value={selectedMuscleId}
                onChange={(e) => setSelectedMuscleId(e.target.value)}
                className="w-full h-10 pl-3 pr-8 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-[6px] text-[13px] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-teal-500 cursor-pointer appearance-none"
              >
                <option value="">Select a muscle group</option>
                {muscleGroups.map((mg) => (
                  <option key={mg.id} value={mg.id}>
                    {mg.name} ({mg.bodyPart})
                  </option>
                ))}
              </select>
              <HiOutlineChevronDown className="w-4 h-4 text-neutral-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Info Line */}
          <div className="flex items-center gap-1.5 text-[13px] text-[#2563EB] dark:text-blue-400">
            <HiOutlineInformationCircle className="w-4 h-4 shrink-0 text-[#2563EB] dark:text-blue-400" />
            <span>
              {selectedCount} exercise{selectedCount > 1 ? "s" : ""} will be
              updated.
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-[38px] px-5 rounded-[6px] border border-neutral-300 dark:border-neutral-700 text-[13px] font-semibold text-neutral-900 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isReassigning}
              className="h-[38px] px-5 rounded-[6px] bg-teal-500 hover:bg-teal-600 text-white text-[13px] font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isReassigning
                ? "Updating..."
                : `Reassign ${selectedCount} exercise${selectedCount > 1 ? "s" : ""}`}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
