"use client"

import React, { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { ImageDropzone } from "@gymness/ui"
import type {
  MuscleGroupItem,
  CreateMuscleGroupInput,
  UpdateMuscleGroupInput,
} from "../../hooks/useWorkoutLibrary"
import { HiOutlineXMark, HiOutlineXCircle } from "react-icons/hi2"

interface MuscleGroupModalProps {
  isOpen: boolean
  onClose: () => void
  muscleGroup: MuscleGroupItem | null
  existingMuscleGroups?: MuscleGroupItem[]
  onSubmitCreate: (data: CreateMuscleGroupInput) => Promise<unknown>
  onSubmitUpdate: (id: string, data: UpdateMuscleGroupInput) => Promise<unknown>
  isSubmitting: boolean
  onShowToast?: (
    message: string,
    type?: "success" | "error",
    onRetry?: () => void,
  ) => void
  onUploadDiagram?: (file: File) => Promise<string>
  onDiagramUploadFailed?: (
    item:
      | MuscleGroupItem
      | (Partial<MuscleGroupItem> & {
          id: string
          name: string
          code: string
          bodyPart: string
        }),
  ) => void
}

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

type DiagramState =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "kept"; url: string; uploadedKey?: string }
  | { status: "error"; errorMessage: string }

export function MuscleGroupModal({
  isOpen,
  onClose,
  muscleGroup,
  existingMuscleGroups = [],
  onSubmitCreate,
  onSubmitUpdate,
  onUploadDiagram,
  isSubmitting,
  onShowToast,
  onDiagramUploadFailed,
}: MuscleGroupModalProps) {
  const isEditing = !!muscleGroup

  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [bodyPart, setBodyPart] = useState("")
  const [description, setDescription] = useState("")
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string
    code?: string
    bodyPart?: string
  }>({})

  const [diagramState, setDiagramState] = useState<DiagramState>({
    status: "idle",
  })
  const [pickedPreviewUrl, setPickedPreviewUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!pickedPreviewUrl) return
    return () => URL.revokeObjectURL(pickedPreviewUrl)
  }, [pickedPreviewUrl])
  const diagramSrc =
    diagramState.status === "kept"
      ? diagramState.url
      : diagramState.status === "uploading"
        ? pickedPreviewUrl
        : null

  useEffect(() => {
    setPickedPreviewUrl(null)
    if (muscleGroup) {
      setCode(muscleGroup.code || "")
      setName(muscleGroup.name || "")
      setBodyPart(muscleGroup.bodyPart || "")
      setDescription(muscleGroup.description || "")
      setDiagramState(
        muscleGroup.imageUrl
          ? { status: "kept", url: muscleGroup.imageUrl }
          : { status: "idle" },
      )
    } else {
      setCode("")
      setName("")
      setBodyPart("")
      setDescription("")
      setDiagramState({ status: "idle" })
    }
    setError("")
    setFieldErrors({})
  }, [muscleGroup, isOpen])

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

  const failDiagram = (errorMessage: string, onRetry?: () => void) => {
    setDiagramState({ status: "error", errorMessage })
    onShowToast?.("Replacement upload failed", "error", onRetry)
  }

  const handleFile = (file: File) => {
    // Drag and drop bypasses the input's accept filter.
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      failDiagram("Unsupported format. Use a JPG, PNG or WebP image.")
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      failDiagram("Max file size 5 MB")
      return
    }

    const objectUrl = URL.createObjectURL(file)
    setPickedPreviewUrl(objectUrl)
    setDiagramState({ status: "uploading", progress: 10 })

    if (onUploadDiagram) {
      const interval = setInterval(() => {
        setDiagramState((prev) =>
          prev.status === "uploading"
            ? { ...prev, progress: Math.min(prev.progress + 25, 90) }
            : prev,
        )
      }, 100)

      onUploadDiagram(file)
        .then((uploadedKey) =>
          setDiagramState({ status: "kept", url: objectUrl, uploadedKey }),
        )
        .catch((err: unknown) =>
          failDiagram(
            err instanceof Error ? err.message : "Upload failed",
            () => handleFile(file),
          ),
        )
        .finally(() => clearInterval(interval))
    } else {
      let progress = 10
      const interval = setInterval(() => {
        progress += 25
        if (progress >= 100) {
          clearInterval(interval)
          setDiagramState({ status: "kept", url: objectUrl })
        } else {
          setDiagramState({ status: "uploading", progress })
        }
      }, 120)
    }
  }

  const handleRemoveDiagram = () => {
    setPickedPreviewUrl(null)
    setDiagramState({ status: "idle" })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const errors: { name?: string; code?: string; bodyPart?: string } = {}
    if (!name.trim()) {
      errors.name = "Enter a muscle name."
    }
    if (!code.trim()) {
      errors.code = "Enter a muscle group key."
    } else if (
      existingMuscleGroups.some(
        (mg) =>
          mg.code.toLowerCase() === code.trim().toLowerCase() &&
          mg.id !== muscleGroup?.id,
      )
    ) {
      errors.code = "Enter a key that is not already in use."
    }
    if (!bodyPart.trim()) {
      errors.bodyPart = "Enter a body part."
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})

    const hasDiagramError = diagramState.status === "error"
    const imageUrl =
      diagramState.status === "kept"
        ? diagramState.uploadedKey || diagramState.url
        : undefined

    try {
      if (isEditing && muscleGroup) {
        await onSubmitUpdate(muscleGroup.id, {
          code: code.trim().toLowerCase(),
          name: name.trim(),
          bodyPart: bodyPart.trim(),
          description: description.trim() || undefined,
          // A saved diagram the user removed is cleared with null.
          imageUrl:
            diagramState.status === "idle" && muscleGroup.imageUrl
              ? null
              : imageUrl,
        })
        if (hasDiagramError) {
          onDiagramUploadFailed?.({
            ...muscleGroup,
            name: name.trim(),
            code: code.trim().toLowerCase(),
            bodyPart: bodyPart.trim(),
            description: description.trim() || undefined,
          })
        }
      } else {
        const res = await onSubmitCreate({
          code: code.trim().toLowerCase(),
          name: name.trim(),
          bodyPart: bodyPart.trim(),
          description: description.trim() || undefined,
          imageUrl,
        })
        if (hasDiagramError) {
          onDiagramUploadFailed?.({
            id:
              (res as { body?: { data?: { id?: string } } })?.body?.data?.id ||
              (res as { id?: string })?.id ||
              "new-id",
            name: name.trim(),
            code: code.trim().toLowerCase(),
            bodyPart: bodyPart.trim(),
            description: description.trim() || undefined,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          })
        }
      }
      onClose()
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to save muscle group."
      if (
        msg.toLowerCase().includes("unique") ||
        msg.toLowerCase().includes("already in use") ||
        msg.toLowerCase().includes("already exist") ||
        msg.toLowerCase().includes("conflict") ||
        msg.toLowerCase().includes("code") ||
        msg.toLowerCase().includes("key")
      ) {
        setFieldErrors((prev) => ({
          ...prev,
          code: "Enter a key that is not already in use.",
        }))
      } else {
        setError(msg)
      }
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-[640px] bg-white dark:bg-neutral-900 rounded-[12px] shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div className="space-y-1">
            <h3 className="font-bold text-[20px] text-neutral-900 dark:text-neutral-100">
              {isEditing ? "Edit muscle group" : "Add muscle group"}
            </h3>
            <p className="text-[13px] text-neutral-500">
              {isEditing
                ? "Changes apply everywhere this muscle group is used."
                : "Muscle groups are shared by exercises and machines."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-[6px] border border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors cursor-pointer"
          >
            <HiOutlineXMark className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form
          noValidate
          onSubmit={handleSubmit}
          className="px-6 py-2 space-y-4 overflow-y-auto flex-1 text-[13px]"
        >
          {error && (
            <div className="p-3 text-[13px] rounded-[6px] bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
                  Muscle name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Lats"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (fieldErrors.name) {
                        setFieldErrors((prev) => ({ ...prev, name: undefined }))
                      }
                      if (!isEditing && !code) {
                        setCode(
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-|-$/g, ""),
                        )
                        if (fieldErrors.code) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            code: undefined,
                          }))
                        }
                      }
                    }}
                    className={`w-full h-10 px-3 pr-9 bg-white dark:bg-neutral-800 rounded-[6px] text-[13px] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none transition-colors ${
                      fieldErrors.name
                        ? "border border-red-500 focus:border-red-500"
                        : "border border-neutral-300 dark:border-neutral-700 focus:border-teal-500"
                    }`}
                  />
                  {fieldErrors.name ? (
                    <HiOutlineXCircle className="w-4 h-4 text-red-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  ) : name ? (
                    <button
                      type="button"
                      onClick={() => setName("")}
                      className="w-4 h-4 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      <HiOutlineXMark className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
                {fieldErrors.name && (
                  <p className="mt-1 text-[12px] text-red-600 dark:text-red-400">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
                  Key
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. lats"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.toLowerCase())
                      if (fieldErrors.code) {
                        setFieldErrors((prev) => ({ ...prev, code: undefined }))
                      }
                    }}
                    className={`w-full h-10 px-3 pr-9 bg-white dark:bg-neutral-800 rounded-[6px] text-[13px] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none font-mono transition-colors ${
                      fieldErrors.code
                        ? "border border-red-500 focus:border-red-500"
                        : "border border-neutral-300 dark:border-neutral-700 focus:border-teal-500"
                    }`}
                  />
                  {fieldErrors.code ? (
                    <HiOutlineXCircle className="w-4 h-4 text-red-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  ) : code ? (
                    <button
                      type="button"
                      onClick={() => setCode("")}
                      className="w-4 h-4 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      <HiOutlineXMark className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
                {fieldErrors.code && (
                  <p className="mt-1 text-[12px] text-red-600 dark:text-red-400">
                    {fieldErrors.code}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
                  Body part
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Back"
                    value={bodyPart}
                    onChange={(e) => {
                      setBodyPart(e.target.value)
                      if (fieldErrors.bodyPart) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          bodyPart: undefined,
                        }))
                      }
                    }}
                    className={`w-full h-10 px-3 pr-9 bg-white dark:bg-neutral-800 rounded-[6px] text-[13px] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none transition-colors ${
                      fieldErrors.bodyPart
                        ? "border border-red-500 focus:border-red-500"
                        : "border border-neutral-300 dark:border-neutral-700 focus:border-teal-500"
                    }`}
                  />
                  {fieldErrors.bodyPart ? (
                    <HiOutlineXCircle className="w-4 h-4 text-red-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  ) : bodyPart ? (
                    <button
                      type="button"
                      onClick={() => setBodyPart("")}
                      className="w-4 h-4 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      <HiOutlineXMark className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
                {fieldErrors.bodyPart && (
                  <p className="mt-1 text-[12px] text-red-600 dark:text-red-400">
                    {fieldErrors.bodyPart}
                  </p>
                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Optional — shown to members in the app."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-[6px] text-[13px] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
                  Muscle diagram
                </label>
                <ImageDropzone
                  hint="Optional · JPG, PNG or WebP · max 5 MB"
                  accept={ACCEPTED_IMAGE_TYPES.join(",")}
                  value={
                    diagramSrc
                      ? {
                          src: diagramSrc,
                          alt: `${name || "Muscle group"} diagram`,
                        }
                      : null
                  }
                  onFileSelected={handleFile}
                  onRemove={handleRemoveDiagram}
                  isUploading={diagramState.status === "uploading"}
                  progress={
                    diagramState.status === "uploading"
                      ? diagramState.progress
                      : undefined
                  }
                  errorMessage={
                    diagramState.status === "error"
                      ? diagramState.errorMessage
                      : undefined
                  }
                  fit="contain"
                />
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 pb-2">
            <button
              type="button"
              onClick={onClose}
              className="h-[38px] px-5 rounded-[6px] border border-neutral-300 dark:border-neutral-700 text-[13px] font-semibold text-neutral-900 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || diagramState.status === "uploading"}
              className={`h-[38px] px-5 rounded-[6px] text-[13px] font-semibold transition-colors cursor-pointer ${
                diagramState.status === "uploading"
                  ? "bg-neutral-200 dark:bg-neutral-800 text-neutral-500 cursor-not-allowed"
                  : "bg-teal-500 hover:bg-teal-600 text-white disabled:opacity-50"
              }`}
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Save muscle group"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
