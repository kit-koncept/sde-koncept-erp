"use client";
// Barre de progression — d'après shadcn/ui (https://ui.shadcn.com/docs/components/progress).
import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "./utils";

export function Progress({ className, value, indicateur, ...props }: React.ComponentProps<typeof ProgressPrimitive.Root> & { indicateur?: string }) {
  return (
    <ProgressPrimitive.Root data-slot="progress" className={cn("relative h-2 w-full overflow-hidden rounded-full bg-muted", className)} {...props}>
      <ProgressPrimitive.Indicator data-slot="progress-indicator" className={cn("h-full w-full flex-1 rounded-full bg-primary transition-all", indicateur)} style={{ transform: `translateX(-${100 - Math.min(100, Math.max(0, value ?? 0))}%)` }} />
    </ProgressPrimitive.Root>
  );
}
