"use client"

import React, { useEffect, useState } from "react"
import { HiOutlineArrowsPointingOut, HiOutlinePhoto } from "react-icons/hi2"
import { ImageViewer, type ViewerImage } from "@/ui/components/image-viewer"

export interface ImagePreviewProps {
  src?: string | null
  alt: string
  /** What the image is, for the placeholder: "No photo yet", "No diagram yet". */
  noun?: string
  fit?: "cover" | "contain"
  className?: string
}

/** A detail view's image; click to see it full screen. A placeholder stands in when there is none or it fails to load. */
export function ImagePreview({
  src,
  alt,
  noun = "photo",
  fit = "contain",
  className,
}: ImagePreviewProps) {
  const [failed, setFailed] = useState(false)
  const [isViewerOpen, setIsViewerOpen] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const frame = [
    "aspect-video w-full overflow-hidden rounded-lg border border-(--color-neutral-200) bg-(--color-neutral-100)",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  if (!src || failed) {
    return (
      <div
        className={`${frame} flex flex-col items-center justify-center gap-1.5 text-(--color-neutral-role-icon)`}
      >
        <HiOutlinePhoto className="size-6" />
        <p className="text-body-s">
          {src ? `The ${noun} couldn’t be loaded` : `No ${noun} yet`}
        </p>
      </div>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsViewerOpen(true)}
        aria-label={`View ${alt || noun} full screen`}
        className={`${frame} group relative block cursor-zoom-in`}
      >
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className={`size-full ${fit === "cover" ? "object-cover" : "object-contain"}`}
        />
        <span className="absolute right-2 bottom-2 flex size-8 items-center justify-center rounded-full bg-(--color-neutral-900)/60 text-(--color-neutral-0) opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <HiOutlineArrowsPointingOut className="size-4" />
        </span>
      </button>
      <ImageViewer
        images={[{ src, alt }]}
        isOpen={isViewerOpen}
        onOpenChange={setIsViewerOpen}
      />
    </>
  )
}

export interface ImageThumbnailsProps {
  images: ViewerImage[]
  /** Tile size classes; defaults to 64px squares. */
  tileClassName?: string
  /** Layout of the tiles; defaults to a wrapping row. */
  className?: string
}

/** A row of small thumbnails that open in the full-screen viewer, paging between them. */
export function ImageThumbnails({
  images,
  tileClassName = "size-16",
  className = "flex flex-wrap gap-2",
}: ImageThumbnailsProps) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)

  if (images.length === 0) return null

  return (
    <>
      <div className={className}>
        {images.map((image, i) => (
          <button
            key={`${image.src}-${i}`}
            type="button"
            onClick={() => setViewerIndex(i)}
            aria-label={`View ${image.alt || `image ${i + 1}`} full screen`}
            className={`${tileClassName} shrink-0 cursor-zoom-in overflow-hidden rounded-md border border-(--color-neutral-200) bg-(--color-neutral-100) hover:opacity-90`}
          >
            <img
              src={image.src}
              alt={image.alt ?? ""}
              className="size-full object-cover"
            />
          </button>
        ))}
      </div>
      <ImageViewer
        images={images}
        index={viewerIndex ?? 0}
        isOpen={viewerIndex !== null}
        onOpenChange={(open) => !open && setViewerIndex(null)}
      />
    </>
  )
}
