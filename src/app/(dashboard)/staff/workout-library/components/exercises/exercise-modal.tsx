"use client"

import React, { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { ImageDropzone } from "@gymness/ui"
import type {
  ExerciseItem,
  MuscleGroupItem,
  CreateExerciseInput,
  UpdateExerciseInput,
} from "../../hooks/useWorkoutLibrary"
import {
  HiOutlineXMark,
  HiOutlineChevronDown,
  HiOutlineExclamationTriangle,
  HiOutlineXCircle,
} from "react-icons/hi2"

interface ExerciseModalProps {
  isOpen: boolean
  onClose: () => void
  exercise: ExerciseItem | null
  muscleGroups: MuscleGroupItem[]
  existingExercises?: ExerciseItem[]
  onSubmitCreate: (data: CreateExerciseInput) => Promise<unknown>
  onSubmitUpdate: (id: string, data: UpdateExerciseInput) => Promise<unknown>
  onUploadMedia?: (
    file: File,
    assetType?: "exerciseImage" | "exerciseVideo",
  ) => Promise<string>
  isSubmitting: boolean
  onShowToast?: (
    message: string,
    type?: "success" | "error",
    onRetry?: () => void,
  ) => void
}

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

type ImageState =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "kept"; url: string; uploadedKey?: string }
  | { status: "error"; errorMessage: string }

export function ExerciseModal({
  isOpen,
  onClose,
  exercise,
  muscleGroups,
  existingExercises = [],
  onSubmitCreate,
  onSubmitUpdate,
  onUploadMedia,
  isSubmitting,
  onShowToast,
}: ExerciseModalProps) {
  const isEditing = !!exercise

  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [equipmentType, setEquipmentType] = useState("")
  const [description, setDescription] = useState("")
  const [instructions, setInstructions] = useState("")
  const [primaryMuscleId, setPrimaryMuscleId] = useState("")
  const [secondaryMuscleId, setSecondaryMuscleId] = useState("")
  const [videoUrl, setVideoUrl] = useState("")
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string
    code?: string
  }>({})

  const [imageState, setImageState] = useState<ImageState>({ status: "idle" })
  const [pickedPreviewUrl, setPickedPreviewUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!pickedPreviewUrl) return
    return () => URL.revokeObjectURL(pickedPreviewUrl)
  }, [pickedPreviewUrl])
  const imageSrc =
    imageState.status === "kept"
      ? imageState.url
      : imageState.status === "uploading"
        ? pickedPreviewUrl
        : null

  useEffect(() => {
    setPickedPreviewUrl(null)
    if (exercise) {
      setCode(exercise.code || "")
      setName(exercise.name || "")
      setEquipmentType(exercise.equipmentType || "")
      setDescription(exercise.description || "")
      setInstructions(exercise.instructions || "")
      const primary = exercise.muscleGroups?.find(
        (m: NonNullable<ExerciseItem["muscleGroups"]>[number]) =>
          m.targetType === "primary",
      )
      const secondary = exercise.muscleGroups?.find(
        (m: NonNullable<ExerciseItem["muscleGroups"]>[number]) =>
          m.targetType === "secondary",
      )
      setPrimaryMuscleId(primary?.muscleGroupId || "")
      setSecondaryMuscleId(secondary?.muscleGroupId || "")
      setVideoUrl(exercise.videoUrl || "")
      setImageState(
        exercise.imageUrl
          ? { status: "kept", url: exercise.imageUrl }
          : { status: "idle" },
      )
    } else {
      setCode("")
      setName("")
      setEquipmentType("")
      setDescription("")
      setInstructions("")
      setPrimaryMuscleId("")
      setSecondaryMuscleId("")
      setVideoUrl("")
      setImageState({ status: "idle" })
    }
    setError("")
    setFieldErrors({})
  }, [exercise, isOpen])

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

  const failImage = (errorMessage: string, onRetry?: () => void) => {
    setImageState({ status: "error", errorMessage })
    onShowToast?.("Replacement upload failed", "error", onRetry)
  }

  const handleFile = (file: File) => {
    // Drag and drop bypasses the input's accept filter.
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      failImage("Unsupported format. Use a JPG, PNG or WebP image.")
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      failImage("Max file size 5 MB")
      return
    }

    const objectUrl = URL.createObjectURL(file)
    setPickedPreviewUrl(objectUrl)
    setImageState({ status: "uploading", progress: 10 })

    if (onUploadMedia) {
      const interval = setInterval(() => {
        setImageState((prev) =>
          prev.status === "uploading"
            ? { ...prev, progress: Math.min(prev.progress + 25, 90) }
            : prev,
        )
      }, 100)

      onUploadMedia(file, "exerciseImage")
        .then((uploadedKey) =>
          setImageState({ status: "kept", url: objectUrl, uploadedKey }),
        )
        .catch((err: unknown) =>
          failImage(err instanceof Error ? err.message : "Upload failed", () =>
            handleFile(file),
          ),
        )
        .finally(() => clearInterval(interval))
    } else {
      let progress = 10
      const interval = setInterval(() => {
        progress += 25
        if (progress >= 100) {
          clearInterval(interval)
          setImageState({ status: "kept", url: objectUrl })
        } else {
          setImageState({ status: "uploading", progress })
        }
      }, 120)
    }
  }

  const handleRemoveImage = () => {
    setPickedPreviewUrl(null)
    setImageState({ status: "idle" })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const errors: { name?: string; code?: string } = {}
    if (!name.trim()) {
      errors.name = "Enter an exercise name."
    }
    if (!code.trim()) {
      errors.code = "Enter an exercise key."
    } else if (
      existingExercises.some(
        (ex) =>
          ex.code.toLowerCase() === code.trim().toLowerCase() &&
          ex.id !== exercise?.id,
      )
    ) {
      errors.code = "Enter a key that is not already in use."
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})

    const assignedMuscles = []
    if (primaryMuscleId) {
      assignedMuscles.push({
        muscleGroupId: primaryMuscleId,
        targetType: "primary" as const,
      })
    }
    if (secondaryMuscleId) {
      assignedMuscles.push({
        muscleGroupId: secondaryMuscleId,
        targetType: "secondary" as const,
      })
    }

    const imageUrl =
      imageState.status === "kept"
        ? imageState.uploadedKey || imageState.url
        : undefined

    try {
      if (isEditing && exercise) {
        await onSubmitUpdate(exercise.id, {
          code: code.trim(),
          name: name.trim(),
          equipmentType: equipmentType.trim() || undefined,
          description: description.trim() || undefined,
          instructions: instructions.trim() || undefined,
          videoUrl: videoUrl.trim() || undefined,
          muscleGroups: assignedMuscles,
          // A saved image the user removed is cleared with null.
          imageUrl:
            imageState.status === "idle" && exercise.imageUrl ? null : imageUrl,
        })
      } else {
        await onSubmitCreate({
          code: code.trim(),
          name: name.trim(),
          equipmentType: equipmentType.trim() || undefined,
          description: description.trim() || undefined,
          instructions: instructions.trim() || undefined,
          videoUrl: videoUrl.trim() || undefined,
          muscleGroups:
            assignedMuscles.length > 0 ? assignedMuscles : undefined,
          imageUrl,
        })
      }
      onClose()
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to save exercise."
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
      <div className="w-full max-w-[680px] bg-white dark:bg-neutral-900 rounded-[12px] shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div className="space-y-1">
            <h3 className="font-bold text-[20px] text-neutral-900 dark:text-neutral-100">
              {isEditing ? "Edit exercise" : "Add exercise"}
            </h3>
            <p className="text-[13px] text-neutral-500">
              {isEditing
                ? "Changes apply everywhere this exercise is used."
                : "Exercises are what members see in the app, linked to machines and muscle groups."}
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
                  Exercise name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Lat pulldown"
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
                    placeholder="e.g. lat-pulldown"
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
                  Equipment type
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Cable machine"
                    value={equipmentType}
                    onChange={(e) => setEquipmentType(e.target.value)}
                    className="w-full h-10 px-3 pr-9 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-[6px] text-[13px] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500"
                  />
                  {equipmentType && (
                    <button
                      type="button"
                      onClick={() => setEquipmentType("")}
                      className="w-4 h-4 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      <HiOutlineXMark className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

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
                  Instructions
                </label>
                <textarea
                  rows={3}
                  placeholder="Optional — how members should perform this exercise."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-[6px] text-[13px] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500 resize-none"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
                  Primary muscle group
                </label>
                <div className="relative">
                  <select
                    value={primaryMuscleId}
                    onChange={(e) => setPrimaryMuscleId(e.target.value)}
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
                {!primaryMuscleId && (
                  <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] text-[#B45309] dark:text-amber-300">
                    <HiOutlineExclamationTriangle className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
                    <span>
                      Without a muscle group, this exercise won't appear under
                      any muscle group in the member app.
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
                  Secondary muscle group
                </label>
                <div className="relative">
                  <select
                    value={secondaryMuscleId}
                    onChange={(e) => setSecondaryMuscleId(e.target.value)}
                    className="w-full h-10 pl-3 pr-8 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-[6px] text-[13px] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-teal-500 cursor-pointer appearance-none"
                  >
                    <option value="">Optional</option>
                    {muscleGroups.map((mg) => (
                      <option key={mg.id} value={mg.id}>
                        {mg.name} ({mg.bodyPart})
                      </option>
                    ))}
                  </select>
                  <HiOutlineChevronDown className="w-4 h-4 text-neutral-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
                  Video URL
                </label>
                <div className="relative">
                  <input
                    type="url"
                    placeholder="Optional — https://..."
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    className="w-full h-10 px-3 pr-9 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-[6px] text-[13px] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500"
                  />
                  {videoUrl && (
                    <button
                      type="button"
                      onClick={() => setVideoUrl("")}
                      className="w-4 h-4 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      <HiOutlineXMark className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-neutral-900 dark:text-neutral-200 mb-1.5">
                  Exercise image
                </label>
                <ImageDropzone
                  hint="Optional · JPG, PNG or WebP · max 5 MB"
                  accept={ACCEPTED_IMAGE_TYPES.join(",")}
                  value={
                    imageSrc
                      ? { src: imageSrc, alt: `${name || "Exercise"} photo` }
                      : null
                  }
                  onFileSelected={handleFile}
                  onRemove={handleRemoveImage}
                  isUploading={imageState.status === "uploading"}
                  progress={
                    imageState.status === "uploading"
                      ? imageState.progress
                      : undefined
                  }
                  errorMessage={
                    imageState.status === "error"
                      ? imageState.errorMessage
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
              disabled={isSubmitting || imageState.status === "uploading"}
              className={`h-[38px] px-5 rounded-[6px] text-[13px] font-semibold transition-colors cursor-pointer ${
                imageState.status === "uploading"
                  ? "bg-neutral-200 dark:bg-neutral-800 text-neutral-500 cursor-not-allowed"
                  : "bg-teal-500 hover:bg-teal-600 text-white disabled:opacity-50"
              }`}
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Save exercise"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
