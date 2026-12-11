import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Shared pieces of the Konami animations (spec site-easter-eggs). The overlay lies over the page
 * without moving it and never takes clicks; everything inside is decorative (the island announces
 * the egg through its own status region).
 */
export function EggOverlay({ children }: { children: ReactNode }) {
  return (
    <div className="egg-overlay" aria-hidden="true" data-easter-egg-overlay>
      {children}
    </div>
  );
}

/** The centred card each animation ends on. */
export function EggCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "egg-card flex flex-col items-center gap-3 rounded-sm border border-signal bg-surface-elevated px-8 py-6 text-center shadow-2xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** A falling piece: fixed positions and delays from the caller, never random, so nothing differs per render. */
export type FallSpot = { x: number; delayMs: number; durationMs?: number; spinDeg?: number };

export function fallStyle({ x, delayMs, durationMs, spinDeg }: FallSpot): CSSProperties {
  return {
    "--fall-x": `${x}%`,
    "--fall-delay": `${delayMs}ms`,
    ...(durationMs === undefined ? {} : { "--fall-duration": `${durationMs}ms` }),
    ...(spinDeg === undefined ? {} : { "--fall-spin": `${spinDeg}deg` }),
  } as CSSProperties;
}

/** The ending line, faded in after `delayMs` while the animation plays. */
export function EggEnding({ children, delayMs = 0 }: { children: ReactNode; delayMs?: number }) {
  return (
    <p
      className="egg-ending text-lead font-semibold text-ink"
      style={{ "--ending-delay": `${delayMs}ms` } as CSSProperties}
    >
      {children}
    </p>
  );
}
