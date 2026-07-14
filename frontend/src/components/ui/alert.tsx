import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

/**
 * Alert — Youth Computing Design System
 * Navy #010B40 | Fuchsia #F13544
 * WCAG 2.1 : role="alert", contrastes ≥ 4.5:1
 */
const alertVariants = cva(
    [
        "relative w-full rounded-xl border p-4",
        "font-sans text-sm",
        "[&>svg~*]:pl-8 [&>svg+div]:translate-y-[-3px]",
        "[&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:size-4",
    ],
    {
        variants: {
            variant: {
                // ── Info / par défaut — Navy léger ───────────────────────────────────
                default:
                    "border-[#C5C9F2] bg-[#E8EAFA] text-[#010B40] [&>svg]:text-[#010B40]",

                // ── Erreur / Destructive — Fuchsia (couleur accent de la charte) ─────
                destructive:
                    "border-[#FCBFC5] bg-[#FEE8EA] text-[#7D121F] [&>svg]:text-[#F13544]",

                // ── Succès — vert sémantique sobre ──────────────────────────────────
                success:
                    "border-emerald-200 bg-emerald-50 text-emerald-800 [&>svg]:text-emerald-600",

                // ── Avertissement — ambre sémantique sobre ───────────────────────────
                warning:
                    "border-amber-200 bg-amber-50 text-amber-800 [&>svg]:text-amber-600",

                // ── Primaire Navy plein (annonces importantes) ───────────────────────
                navy:
                    "border-[#010B40] bg-[#010B40] text-white [&>svg]:text-[#F13544]",

                // ── Accent Fuchsia plein ─────────────────────────────────────────────
                accent:
                    "border-[#F13544] bg-[#F13544] text-white [&>svg]:text-white",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

const Alert = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
    <div
        ref={ref}
        role="alert"
        className={cn(alertVariants({ variant }), className)}
        {...props}
    />
))
Alert.displayName = "Alert"

const AlertTitle = React.forwardRef<
    HTMLParagraphElement,
    React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
    <h5
        ref={ref}
        className={cn(
            "mb-1 font-ubuntu font-semibold leading-none tracking-tight",
            className
        )}
        {...props}
    />
))
AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef<
    HTMLParagraphElement,
    React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("font-sans text-sm [&_p]:leading-relaxed", className)}
        {...props}
    />
))
AlertDescription.displayName = "AlertDescription"

export { Alert, AlertTitle, AlertDescription }