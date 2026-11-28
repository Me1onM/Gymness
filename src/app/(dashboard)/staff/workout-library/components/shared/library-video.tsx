"use client"

import React, { useEffect, useState } from "react"

const FRAME =
  "aspect-video w-full rounded-lg border border-(--color-neutral-200)"

/** The extension of the file a URL points at, ignoring any query string. */
function extensionOf(url: string): string {
  const path = url.split(/[?#]/)[0] ?? ""
  return path.includes(".") ? (path.split(".").pop() ?? "").toLowerCase() : ""
}

/** An embeddable player URL for a YouTube or Vimeo link, else null. */
function embedUrlOf(url: string): string | null {
  const youtube = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/,
  )
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
  return null
}

interface LibraryVideoProps {
  src: string
  /** What the clip shows, e.g. the exercise name. */
  title: string
  /** Shown instead of the "can't be played" notice, e.g. the still photo. */
  fallback?: React.ReactNode
}

type Mode = "video" | "image" | "failed"

/**
 * An exercise's demo clip. Storage accepts mp4, webm, mov and gif under
 * "video", and a gif only renders as an image: a clip the player rejects is
 * tried as an image before giving up, so a gif plays whatever its URL looks
 * like.
 */
export function LibraryVideo({ src, title, fallback }: LibraryVideoProps) {
  const firstMode: Mode = extensionOf(src) === "gif" ? "image" : "video"
  const [mode, setMode] = useState<Mode>(firstMode)

  useEffect(() => {
    setMode(firstMode)
  }, [src, firstMode])

  const embedUrl = embedUrlOf(src)
  if (embedUrl) {
    return (
      <iframe
        src={embedUrl}
        title={`${title} video`}
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className={`${FRAME} bg-black`}
      />
    )
  }

  if (mode === "failed") {
    if (fallback) return <>{fallback}</>
    return (
      <div
        className={`${FRAME} flex flex-col items-center justify-center gap-1.5 bg-(--color-neutral-100)`}
      >
        <p className="text-body-s text-(--color-neutral-role-strong)">
          This video can’t be played here.
        </p>
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          className="text-label-m text-(--color-teal-600) underline"
        >
          Open video in a new tab
        </a>
      </div>
    )
  }

  if (mode === "image") {
    return (
      <img
        src={src}
        alt={`${title} demonstration`}
        onError={() => setMode("failed")}
        className={`${FRAME} bg-(--color-neutral-0) object-contain`}
      />
    )
  }

  return (
    <video
      key={src}
      src={src}
      controls
      playsInline
      preload="metadata"
      onError={() => setMode("image")}
      className={`${FRAME} bg-black`}
    />
  )
}
