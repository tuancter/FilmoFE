"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"

export default function PasswordStrengthBar({
    className,
    value,
    ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
    return (
        <ProgressPrimitive.Root
            data-slot="progress"
            className={cn(
                "relative h-2 w-full overflow-hidden rounded-full bg-primary/20",
                className
            )}
            {...props}
        >
            <ProgressPrimitive.Indicator
                data-slot="progress-indicator"
                className={cn(
                    "h-full w-full flex-1 transition-all",
                    value! >= 0 && "bg-red-400",
                    value! >= 20 && "bg-orange-400",
                    value! >= 40 && "bg-amber-400",
                    value! >= 60 && "bg-yellow-400",
                    value! >= 80 && "bg-lime-400",
                    value! == 100 && "bg-green-400"
                )}
                style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
            />
        </ProgressPrimitive.Root>
    )
}
