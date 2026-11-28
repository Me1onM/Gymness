import React from "react"

export type IconProps = React.SVGProps<SVGSVGElement>

export type IconComponent = React.FC<IconProps>

/**
 * Stroke-only icon on the Figma §02 canvas. Renders at its native size by
 * default; a size-* class scales it (stroke scales with it, as in Figma).
 * Decorative unless an aria-label is passed.
 */
export function createIcon(
  displayName: string,
  size: number,
  strokeWidth: number,
  children: React.ReactNode,
): IconComponent {
  function Icon(props: IconProps) {
    const labelled = props["aria-label"] !== undefined
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={labelled ? undefined : true}
        role={labelled ? "img" : undefined}
        focusable="false"
        {...props}
      >
        {children}
      </svg>
    )
  }
  Icon.displayName = displayName
  return Icon
}
