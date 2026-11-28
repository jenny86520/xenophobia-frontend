import {
  CalendarClock,
  CircleDot,
  CircleSlash,
  ClipboardList,
  Flag,
  LoaderCircle,
  Lock,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RaceEventStatus } from "@/types/race-event";
import { RACE_EVENT_STATUS_TEXT } from "@/utils/race-event";

/** Tints only support the text and icon (spec race-events「Assetto Corsa 遊戲頁」): never colour alone. */
const LOOKS: Record<RaceEventStatus, { icon: LucideIcon; className: string }> = {
  registering: { icon: ClipboardList, className: "border-signal/50 bg-signal/10 text-ink" },
  locked: { icon: Lock, className: "border-warning/40 bg-warning/15 text-warning" },
  scheduled: { icon: CalendarClock, className: "border-warning/40 bg-warning/15 text-warning" },
  starting: { icon: LoaderCircle, className: "border-warning/40 bg-warning/15 text-warning" },
  running: { icon: CircleDot, className: "border-success/40 bg-success/15 text-success" },
  finished: { icon: Flag, className: "border-line text-ink-secondary" },
  not_held: { icon: CircleSlash, className: "border-line text-ink-muted" },
  aborted: { icon: CircleSlash, className: "border-line text-ink-muted" },
};

/** A racing event's status as a labelled badge; a running event adds a pulsing dot (still under reduced motion). */
export function RaceEventStatusBadge({ status, className }: { status: RaceEventStatus; className?: string }) {
  const look = LOOKS[status] ?? LOOKS.finished;
  const Icon = look.icon;
  return (
    <Badge variant="outline" data-status={status} className={cn(look.className, className)}>
      {status === "running" && (
        <span
          aria-hidden="true"
          data-live-dot
          className="size-1.5 rounded-full bg-success shadow-glow motion-safe:animate-pulse"
        />
      )}
      <Icon aria-hidden="true" />
      {RACE_EVENT_STATUS_TEXT[status] ?? status}
    </Badge>
  );
}
