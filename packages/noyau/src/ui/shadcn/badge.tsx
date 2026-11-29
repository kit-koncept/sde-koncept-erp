// Badge — d'après shadcn/ui (https://ui.shadcn.com/docs/components/badge).
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

export const badgeVariants = cva("inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold [&>svg]:size-3", {
  variants: {
    variant: {
      default: "bg-primary/15 text-primary-strong",
      hausse: "bg-emerald-100 text-emerald-700",
      baisse: "bg-red-100 text-red-700",
      neutre: "bg-muted text-muted-foreground",
      info: "bg-sky-100 text-sky-700",
      attention: "bg-amber-100 text-amber-800",
      outline: "border text-foreground",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}
