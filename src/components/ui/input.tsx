import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3.5 py-2 text-sm text-[#1A2420] placeholder:text-[#7A8781] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B45] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";
