"use client"

import React, { useRef, useState } from "react"
import {
  HiOutlineArrowPath,
  HiOutlineArrowsPointingOut,
  HiOutlinePhoto,
  HiOutlineTrash,
} from "react-icons/hi2"
import { Button } from "@/ui/components/button"
import { ImageViewer } from "@/ui/components/image-viewer"
import { tv } from "@/ui/lib/tv"
import { useFileDrop } from "@/ui/lib/use-file-drop"

export const dropFrame = tv({
  base: "relative flex w-full overflow-hidden rounded-lg border-1.5 border-dashed transition-colors",
  variants: {
    state: {
      idle: "border-(--color-neutral-300) bg-(--color-neutral-50)",
      dragOver: "border-(--color-teal-500) bg-(--color-teal-50)",
      invalid: "border-(--color-danger-icon) bg-(--color-danger-bg)",
    },
    isDisabled: { true: "cursor-not-allowed opacity-60" },
  },
  defaultVariants: { state: "idle" },
})

export interface ImageDropzoneProps {
  label?: React.ReactNode
  /** Accepted types and size, shown under the prompt. */
  hint?: React.ReactNode
  accept?: string
  /** The image in the frame: a saved URL or an object URL for a picked file. */
  value?: { src: string; alt?: string } | null
  onFileSelected: (file: File) => void
  onRemove?: () => void
  isUploading?: boolean
  /** 0–100 while uploading; omit for an indeterminate spinner. */
  progress?: number
  errorMessage?: React.ReactNode
  fit?: "cover" | "contain"
  isDisabled?: boolean
  className?: string
}

/**
 * Single-image field: a dashed drop frame that shows the image in place once
 * one is picked, with View (full screen), Replace and Remove on top.
 * Dropping onto a filled frame replaces the image.
 */
export function ImageDropzone({
  label,
  hint,
  accept = "image/*",
  value,
  onFileSelected,
  onRemove,
  isUploading = false,
  progress,
  errorMessage,
  fit = "cover",
  isDisabled = false,
  className,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const isLocked = isDisabled || isUploading
  const { isDragOver, dropProps } = useFileDrop(
    ([file]) => file && onFileSelected(file),
    isLocked,
  )
  const browse = () => inputRef.current?.click()
  const state = isDragOver ? "dragOver" : errorMessage ? "invalid" : "idle"

  return (
    <div
      className={["flex flex-col gap-1.5", className].filter(Boolean).join(" ")}
    >
      {label && (
        <span className="text-label-m [color:var(--color-neutral-700)]">
          {label}
        </span>
      )}

      {value ? (
        <div
          {...dropProps}
          className={dropFrame({
            state,
            isDisabled,
            className: "aspect-video",
          })}
        >
          <button
            type="button"
            onClick={() => setIsViewerOpen(true)}
            aria-label="View image full screen"
            className="size-full cursor-zoom-in"
          >
            <img
              src={value.src}
              alt={value.alt ?? ""}
              className={`size-full ${fit === "contain" ? "object-contain" : "object-cover"}`}
            />
          </button>

          {isDragOver && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-(--color-teal-50)/85 text-body-s font-semibold text-(--color-teal-700)">
              Release to replace
            </div>
          )}

          {isUploading && <UploadOverlay progress={progress} />}

          {!isUploading && !isDragOver && (
            <div className="absolute top-2 right-2 flex gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                icon={<HiOutlineArrowsPointingOut />}
                onPress={() => setIsViewerOpen(true)}
              >
                View
              </Button>
              {!isDisabled && (
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<HiOutlineArrowPath />}
                  onPress={browse}
                >
                  Replace
                </Button>
              )}
              {!isDisabled && onRemove && (
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<HiOutlineTrash />}
                  onPress={onRemove}
                  aria-label="Remove image"
                  className="min-w-0 px-2"
                >
                  {null}
                </Button>
              )}
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          {...dropProps}
          onClick={browse}
          disabled={isLocked}
          className={dropFrame({
            state,
            isDisabled,
            className:
              "aspect-video cursor-pointer flex-col items-center justify-center gap-2 px-4 text-center",
          })}
        >
          {isUploading ? (
            <UploadOverlay progress={progress} />
          ) : (
            <>
              <HiOutlinePhoto
                className={`size-8 ${isDragOver ? "text-(--color-teal-600)" : "text-(--color-neutral-400)"}`}
              />
              <span className="text-body-s font-semibold text-foreground">
                {isDragOver ? (
                  "Release to upload"
                ) : (
                  <>
                    Drop an image here or{" "}
                    <span className="text-(--color-teal-600) underline underline-offset-2">
                      browse
                    </span>
                  </>
                )}
              </span>
              {hint && <span className="text-micro text-muted">{hint}</span>}
            </>
          )}
        </button>
      )}

      {value && hint && !errorMessage && (
        <span className="text-micro text-muted">{hint}</span>
      )}
      {errorMessage && (
        <span role="alert" className="text-body-s text-(--color-danger-text)">
          {errorMessage}
        </span>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFileSelected(file)
          e.target.value = ""
        }}
      />

      {value && (
        <ImageViewer
          images={[value]}
          isOpen={isViewerOpen}
          onOpenChange={setIsViewerOpen}
        />
      )}
    </div>
  )
}

export function UploadOverlay({ progress }: { progress?: number }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-(--color-neutral-0)/80">
      <span className="size-6 animate-spin rounded-full border-2 border-(--color-neutral-200) border-t-(--color-teal-500)" />
      <span className="text-body-s font-semibold text-foreground">
        Uploading…
      </span>
      {progress !== undefined && (
        <div className="h-1 w-1/2 overflow-hidden rounded-full bg-(--color-neutral-200)">
          <div
            className="h-full rounded-full bg-(--color-teal-500) transition-[width]"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </div>
  )
}
