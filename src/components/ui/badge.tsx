import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        heritage: "border-[#163D30]/20 bg-[#163D30]/8 text-[#163D30]",
        gold: "border-[#C59B45]/45 bg-[#C59B45]/15 text-[#6D4F12]",
        demo: "border-amber-700/25 bg-amber-50 text-amber-900",
        verified: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
        outline: "border-[#DFD5BE] bg-[#FFFDF8] text-[#52615B]",
        dark: "border-[#C59B45]/40 bg-[#163D30] text-[#FAF7EF]",
      },
    },
    defaultVariants: {
      variant: "heritage",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
