import React from "react";
import { cn } from "@/lib/utils";

export function BrandName({
  className,
  accentClassName,
}: {
  className?: string;
  accentClassName?: string;
}) {
  return (
    <span className={cn("font-editorial font-semibold tracking-tight", className)}>
      <span lang="hi" className={cn("text-[#C59B45]", accentClassName)}>
        कला
      </span>
      <span>Setu</span>
    </span>
  );
}
