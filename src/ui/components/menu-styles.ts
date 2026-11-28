import { tv } from "@/ui/lib/tv"

/**
 * Figma "Menu item" (108:2017): 32 high, 10px side padding, radius S inside a
 * radius-L surface with a 1px neutral border and Medium elevation (User menu
 * 77:1703, Payments filter menu 485:59193). States follow react-aria data
 * attributes: hovered/focused → neutral-100, selected → brand tint.
 */
export const menuSurfaceStyles = tv({
  base: "rounded-lg border border-(--color-neutral-200) bg-(--color-neutral-0) p-1 shadow-md",
})

export const menuItemStyles = tv({
  base: [
    "flex h-8 min-h-0 w-full items-center gap-2 rounded-sm px-2.5 py-0 text-body-m outline-none",
    "[color:var(--color-neutral-700)]",
    "active:transform-none data-[pressed=true]:transform-none",
    "data-[hovered=true]:not-data-[selected=true]:bg-(--color-neutral-100) data-[hovered=true]:not-data-[selected=true]:[color:var(--color-neutral-900)]",
    "data-[focused=true]:not-data-[selected=true]:bg-(--color-neutral-100) data-[focused=true]:not-data-[selected=true]:[color:var(--color-neutral-900)]",
    "data-[selected=true]:bg-(--color-teal-50) data-[selected=true]:[color:var(--color-teal-700)]",
    "data-[disabled=true]:opacity-100 data-[disabled=true]:[color:var(--color-neutral-400)]",
  ],
  variants: {
    tone: {
      default: "",
      danger:
        "[color:var(--color-danger-text)] data-[hovered=true]:not-data-[selected=true]:[color:var(--color-danger-text)] data-[focused=true]:not-data-[selected=true]:[color:var(--color-danger-text)]",
    },
  },
  defaultVariants: { tone: "default" },
})
