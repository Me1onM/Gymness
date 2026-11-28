"use client"

import React, { useEffect, useState } from "react"
import { Button as HeroButton, Modal } from "@heroui/react"
import {
  HiChevronLeft,
  HiChevronRight,
  HiOutlineArrowTopRightOnSquare,
  HiOutlinePhoto,
  HiXMark,
} from "react-icons/hi2"
import { tv } from "@/ui/lib/tv"

export interface ViewerImage {
  src: string
  alt?: string
}

export interface ImageViewerProps {
  images: ViewerImage[]
  /** The image shown each time the viewer opens. */
  index?: number
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

const viewerButton = tv({
  base: [
    "min-w-0 rounded-full p-0 [&_svg]:size-5",
    "[--button-bg:rgb(255_255_255/0.12)] [--button-bg-hover:rgb(255_255_255/0.22)] [--button-bg-pressed:rgb(255_255_255/0.3)] [--button-fg:var(--color-neutral-0)]",
    "active:transform-none data-[pressed=true]:transform-none",
  ],
  variants: {
    size: {
      md: "size-10",
      lg: "size-12",
    },
  },
  defaultVariants: { size: "md" },
})

/** Full-screen lightbox. Arrow keys page through several images; Esc closes. */
export function ImageViewer({
  images,
  index = 0,
  isOpen,
  onOpenChange,
}: ImageViewerProps) {
  const [active, setActive] = useState(index)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) setActive(index)
  }, [isOpen, index])

  const count = images.length
  const current = images[Math.min(Math.max(active, 0), count - 1)]
  const canPage = count > 1

  useEffect(() => {
    if (!isOpen || count < 2) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setActive((i) => (i - 1 + count) % count)
      if (e.key === "ArrowRight") setActive((i) => (i + 1) % count)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isOpen, count])

  const go = (delta: number) => setActive((i) => (i + delta + count) % count)

  if (!current) return null

  return (
    <Modal>
      <Modal.Backdrop
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        className="bg-(--color-neutral-900)/90"
      >
        <Modal.Container size="full" className="p-0">
          <Modal.Dialog
            aria-label={current.alt || "Image viewer"}
            className="relative flex size-full max-h-none max-w-none items-center justify-center rounded-none bg-transparent p-0 shadow-none outline-none"
          >
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 px-4 py-3 text-(--color-neutral-0)">
              <span className="text-label-m tabular-nums">
                {canPage ? `${active + 1} / ${count}` : ""}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={current.src}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open original in a new tab"
                  className="flex size-10 items-center justify-center rounded-full bg-white/12 hover:bg-white/22"
                >
                  <HiOutlineArrowTopRightOnSquare className="size-5" />
                </a>
                <HeroButton
                  isIconOnly
                  variant="ghost"
                  aria-label="Close"
                  className={viewerButton()}
                  onPress={() => onOpenChange(false)}
                >
                  <HiXMark />
                </HeroButton>
              </div>
            </div>

            {failedSrc === current.src ? (
              <div className="flex flex-col items-center gap-2 text-(--color-neutral-300)">
                <HiOutlinePhoto className="size-10" />
                <p className="text-body-m">The image couldn’t be loaded</p>
              </div>
            ) : (
              <img
                key={current.src}
                src={current.src}
                alt={current.alt ?? ""}
                onError={() => setFailedSrc(current.src)}
                className="max-h-[calc(100dvh-8rem)] max-w-[calc(100vw-8rem)] object-contain select-none"
              />
            )}

            {canPage && (
              <>
                <HeroButton
                  isIconOnly
                  variant="ghost"
                  aria-label="Previous image"
                  className={viewerButton({
                    size: "lg",
                    className: "absolute top-1/2 left-4 -translate-y-1/2",
                  })}
                  onPress={() => go(-1)}
                >
                  <HiChevronLeft />
                </HeroButton>
                <HeroButton
                  isIconOnly
                  variant="ghost"
                  aria-label="Next image"
                  className={viewerButton({
                    size: "lg",
                    className: "absolute top-1/2 right-4 -translate-y-1/2",
                  })}
                  onPress={() => go(1)}
                >
                  <HiChevronRight />
                </HeroButton>
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}
