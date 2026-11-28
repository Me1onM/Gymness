"use client"

import React, { useEffect, useState } from "react"
import { HiOutlinePhoto } from "react-icons/hi2"

interface LibraryThumbnailProps {
  src?: string | null
  alt?: string
}

/** A 36px image for a library row; an icon stands in when there is no image or it fails to load. */
export function LibraryThumbnail({ src, alt = "" }: LibraryThumbnailProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  if (!src || failed) {
    return (
      <div className="flex size-9 shrink-0 items-center justify-center rounded-[6px] bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500">
        <HiOutlinePhoto className="size-4" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="size-9 shrink-0 rounded-[6px] bg-neutral-100 object-cover dark:bg-neutral-800"
    />
  )
}
