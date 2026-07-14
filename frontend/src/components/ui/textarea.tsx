import * as React from "react"
import { cn } from "../../lib/utils"

export interface TextareaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> { }

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, ...props }, ref) => {
        return (
            <textarea
                className={cn(
                    // Layout
                    "flex min-h-[88px] w-full rounded-xl px-4 py-3",
                    // Typographie Century Gothic
                    "font-sans text-sm text-[#010B40] leading-relaxed",
                    // Fond & bordure
                    "border border-[#C5C9F2] bg-white",
                    // Placeholder
                    "placeholder:text-[#6B7280]",
                    // Transition
                    "transition-all duration-200 outline-none resize-y",
                    // Hover
                    "hover:border-[#5965D4]",
                    // Focus — ring Navy (WCAG AAA)
                    "focus-visible:border-[#010B40] focus-visible:ring-2 focus-visible:ring-[#010B40]/20",
                    // Disabled
                    "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[#F5F7FA]",
                    // Erreur — Fuchsia
                    "aria-invalid:border-[#F13544] aria-invalid:ring-2 aria-invalid:ring-[#F13544]/20",
                    // Dark mode
                    "dark:bg-[#010B40]/90 dark:border-[#202988] dark:text-white dark:placeholder:text-[#9FA6E8]",
                    "dark:focus-visible:border-[#F13544] dark:focus-visible:ring-[#F13544]/30",
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Textarea.displayName = "Textarea"

export { Textarea }
