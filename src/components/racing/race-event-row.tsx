import Link from "next/link";
import { Users } from "lucide-react";
import { CoverBackdrop } from "@/components/brand/cover-backdrop";
import { MetaLabel } from "@/components/brand/meta-label";
import { RaceEventStatusBadge } from "@/components/racing/race-event-status-badge";
import type { RaceEventSummary } from "@/types/race-event";
import { formatTaipeiDateTime } from "@/utils/datetime";

/**
 * One race event on its party's page (spec party-catalog「派對詳情頁」): status, code and title linking to the
 * event, its start, the race's head count and its championship round linking to the season. Two links, so the
 * row is not one stretched link like a match row. The track's photo, when it has one, sits behind the row
 * (spec race-events 賽事的賽道照片).
 */
export function RaceEventRow({ event }: { event: RaceEventSummary }) {
  const time =
    event.kind === "timed" && event.startsAt && event.endsAt
      ? `${formatTaipeiDateTime(event.startsAt)} – ${formatTaipeiDateTime(event.endsAt)}`
      : event.startsAt
        ? formatTaipeiDateTime(event.startsAt)
        : null;
  return (
    <li className="list-row relative isolate grid grid-cols-4 overflow-hidden gap-x-4 gap-y-3 border-t border-line px-2 py-6 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
      <CoverBackdrop src={event.trackImageUrl} />
      <div className="col-span-4 flex flex-col gap-1 md:col-span-5 lg:col-span-7">
        <h3 className="font-heading text-h3 text-ink">
          <Link
            href={`/games/assetto-corsa/events/${event.id}`}
            className="underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span className="font-mono text-ink-muted">{event.code}</span> {event.title}
          </Link>
        </h3>
        <MetaLabel>
          {event.kind === "timed" ? "計時賽" : "正賽"}・{event.trackName}
          {time ? `・${time}` : ""}
        </MetaLabel>
        {event.championship && (
          <Link
            href={`/games/assetto-corsa/championships/${event.championship.id}`}
            className="w-fit text-caption text-ink-secondary underline underline-offset-4 hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {event.championship.title}・第 {event.championship.round} 站
          </Link>
        )}
      </div>
      <div className="col-span-4 flex flex-wrap items-center gap-x-6 gap-y-2 md:col-span-3 lg:col-span-5">
        <RaceEventStatusBadge status={event.status} />
        {event.kind === "race" && (
          <span className="inline-flex items-center gap-1.5 font-mono text-label text-ink-secondary tabular-nums">
            <Users aria-hidden="true" className="size-3.5 shrink-0" />
            {event.entryCount}
            <span className="sr-only"> 人報名</span>
          </span>
        )}
      </div>
    </li>
  );
}
