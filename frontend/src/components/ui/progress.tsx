"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"
import { cn } from "@/lib/utils"

const Progress = React.forwardRef<
    React.ElementRef<typeof ProgressPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, ...props }, ref) => (
    <ProgressPrimitive.Root
        ref={ref}
        className={cn(
            "relative h-2 w-full overflow-hidden rounded-full bg-navy-100 dark:bg-navy-800",
            className
        )}
        {...props}
    >
        <ProgressPrimitive.Indicator
            className="flex-1 w-full h-full transition-all duration-300 rounded-full"
            style={{
                transform: `translateX(-${100 - (value || 0)}%)`,
                background: "linear-gradient(135deg, #010B40 0%, #3A47C9 100%)"
            }}
        />
    </ProgressPrimitive.Root>
))

Progress.displayName = ProgressPrimitive.Root.displayName

export { Progress }