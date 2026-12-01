import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { CosmeticLook } from "@/types/cosmetic";
import { HelmetIcon } from "./helmet-icon";

/**
 * The member's equipped helmet as the avatar beside a page title (spec member-cosmetics 頭盔頭像,
 * member-friends 好友的頭盔): 80px, 56px on narrow screens, decorative (the title names the member).
 * Without a helmet it is the grey line helmet, so the avatar's place never moves.
 */
export function HelmetAvatar({ look, className }: { look?: CosmeticLook | null; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-helmet-avatar
      className={cn(
        "flex size-14 shrink-0 items-center justify-center rounded-sm border border-line-subtle bg-surface p-1.5 md:size-20 md:p-2",
        look ? "text-ink" : "text-ink-muted",
        className,
      )}
    >
      <HelmetIcon look={look ?? null} size={80} className="size-full" />
    </span>
  );
}

/** A page header with the helmet avatar on its left, on every width. */
export function WithHelmetAvatar({ look, children }: { look?: CosmeticLook | null; children: ReactNode }) {
  return (
    <div className="flex items-start gap-4 md:gap-6">
      <HelmetAvatar look={look} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
