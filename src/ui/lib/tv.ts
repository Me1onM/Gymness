import { createTV } from "tailwind-variants"

/**
 * tailwind-variants instance that knows the custom text-size tokens from
 * apps/dash globals.css. Without this, tailwind-merge reads `text-label-s`
 * as a colour and silently drops it — or the real colour — whenever both
 * appear in one class list.
 *
 * HeroUI runs its own default merge on `className`, so classes passed into
 * HeroUI components should set colour via a CSS variable or `[color:…]`
 * rather than `text-(…)` when they also carry a text-size token.
 */
export const tv = createTV({
  twMergeConfig: {
    extend: {
      theme: {
        text: [
          "display",
          "heading-xl",
          "heading-l",
          "heading-m",
          "heading-s",
          "body-l",
          "body-m",
          "body-s",
          "label-m",
          "label-s",
          "micro",
          "data-m",
          "data-xl",
        ],
      },
    },
  },
})
