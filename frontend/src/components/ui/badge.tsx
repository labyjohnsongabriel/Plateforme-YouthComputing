"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  [
    // Layout & dimensions
    "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1",
    "overflow-hidden rounded-full border px-2.5 py-0.5",
    // Typographie
    "font-ubuntu text-xs font-semibold whitespace-nowrap",
    // Transitions
    "transition-all duration-200 ease-out",
    // Focus
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
    // Icons
    "[&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0",
    // Disabled
    "disabled:opacity-50 disabled:pointer-events-none",
  ],
  {
    variants: {
      variant: {
        // ── Primaire Navy ────────────────────────────────────────────────────
        default:
          "bg-navy text-white border-navy shadow-soft hover:shadow-medium hover:bg-navy-800",

        // ── Accent Fuchsia ───────────────────────────────────────────────────
        accent:
          "bg-fuchsia text-white border-fuchsia shadow-soft hover:shadow-glow hover:bg-fuchsia-600",

        // ── Navy léger (tag, catégorie) ──────────────────────────────────────
        secondary:
          "bg-navy-50 text-navy border-navy-100 hover:bg-navy-100 hover:border-navy-200",

        // ── Fuchsia léger ────────────────────────────────────────────────────
        "secondary-accent":
          "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-100 hover:bg-fuchsia-100 hover:text-fuchsia-800",

        // ── Destructive ──────────────────────────────────────────────────────
        destructive:
          "bg-red-50 text-red-700 border-red-200 hover:bg-red-100 hover:text-red-800",

        // ── Outline Navy ─────────────────────────────────────────────────────
        outline:
          "border-navy text-navy bg-transparent hover:bg-navy-50",

        // ── Outline Fuchsia ──────────────────────────────────────────────────
        "outline-accent":
          "border-fuchsia text-fuchsia bg-transparent hover:bg-fuchsia-50",

        // ── Ghost neutre ─────────────────────────────────────────────────────
        ghost:
          "bg-muted text-muted-foreground border-transparent hover:bg-navy-50 hover:text-navy",

        // ── Succès ───────────────────────────────────────────────────────────
        success:
          "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",

        // ── Avertissement ────────────────────────────────────────────────────
        warning:
          "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100",
      },

      // ── Taille ─────────────────────────────────────────────────────────────
      size: {
        sm: "h-5 px-2 text-[10px] [&>svg]:size-2.5",
        default: "h-6 px-2.5 text-xs [&>svg]:size-3",
        lg: "h-7 px-3 text-sm [&>svg]:size-3.5",
      },

      // ── Variante de bordure ────────────────────────────────────────────────
      rounded: {
        default: "rounded-full",
        md: "rounded-md",
        lg: "rounded-lg",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
      rounded: "default",
    },
  }
)

interface BadgeProps
  extends React.ComponentPropsWithoutRef<"span">,
  VariantProps<typeof badgeVariants> {
  asChild?: boolean
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, rounded, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "span"

    return (
      <Comp
        ref={ref}
        data-slot="badge"
        data-variant={variant}
        data-size={size}
        className={cn(
          badgeVariants({ variant, size, rounded }),
          className
        )}
        {...props}
      />
    )
  }
)

Badge.displayName = "Badge"

export { Badge, badgeVariants }