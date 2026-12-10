import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A card wall (spec visual-design-system): one column on phones, two from `md`, three from `lg`; every row as
 * tall as its tallest card. A `<ul>`, so each card is an `<li>`. `className` narrows it where it sits beside
 * other content (e.g. at most two columns in the member page's right column).
 */
export function CardGrid({
  children,
  className,
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <ul
      aria-label={ariaLabel}
      className={cn("grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 md:gap-6", className)}
    >
      {children}
    </ul>
  );
}
