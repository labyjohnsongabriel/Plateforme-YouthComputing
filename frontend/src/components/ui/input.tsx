"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Input — Youth Computing Design System
 * Couleurs : Bleu Marine #010B40 | Fuchsia #F13544
 * Police   : Century Gothic (corps), Ubuntu (UI)
 * WCAG 2.1 : contraste ≥ 4.5:1, touch target min 44px
 */
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        data-slot="input"
        className={cn(
          // Dimensions & layout — touch-friendly (min 44px height mobile)
          "flex h-11 w-full min-w-0 rounded-xl border bg-white px-4 py-2.5",
          // Typographie — Century Gothic pour corps, Ubuntu pour UI
          "font-sans text-sm text-navy-900",
          // Border — Navy subtil
          "border-navy-100",
          // Placeholder
          "placeholder:text-muted-foreground placeholder:font-sans",
          // Transition douce
          "transition-all duration-200 outline-none",
          // Focus — ring Bleu Marine (contraste WCAG AAA)
          "focus-visible:border-navy focus-visible:ring-2 focus-visible:ring-navy/20",
          // Hover — légère surbrillance Navy
          "hover:border-navy-400",
          // Disabled
          "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60",
          // Erreur — accent Fuchsia
          "aria-invalid:border-fuchsia aria-invalid:ring-2 aria-invalid:ring-fuchsia/20",
          // Dark mode
          "dark:bg-navy-950/90 dark:border-navy-700 dark:text-white dark:placeholder:text-navy-200",
          "dark:focus-visible:border-fuchsia dark:focus-visible:ring-fuchsia/30",
          "dark:disabled:bg-navy-900/60",
          "dark:aria-invalid:border-fuchsia-400 dark:aria-invalid:ring-fuchsia-400/30",
          className
        )}
        {...props}
      />
    )
  }
)

Input.displayName = "Input"

export { Input }