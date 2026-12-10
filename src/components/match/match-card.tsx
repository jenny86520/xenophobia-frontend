import Link from "next/link";
import { ArrowRight, Crosshair, Users } from "lucide-react";
import { CardMedia } from "@/components/brand/card-media";
import { MetaLabel } from "@/components/brand/meta-label";
import { formatTaipeiDateTime } from "@/utils/datetime";
import type { MatchSummary } from "@/types/match";
import { MatchStatusLabel } from "./match-status";

/**
 * A match on a card wall (spec scrim-matches 前台場次頁): the decided map's picture (or the brand wash with a
 * crosshair), title, game, party and map name, who created it and when (Taiwan time), status, head count and an
 * optional note; the whole card links to the match. Render inside a CardGrid.
 */
export function MatchCard({
  match,
  titleAs: Title = "h3",
  note,
}: {
  match: MatchSummary;
  titleAs?: "h2" | "h3";
  /** Extra text beside the status, e.g. the viewer's team. */
  note?: string;
}) {
  const where = [match.game.name, match.party?.title, match.finalMap?.name].filter(Boolean).join(" / ");
  return (
    <li className="h-full">
      <Link
        href={`/matches/${match.id}`}
        className="link-card flex h-full flex-col overflow-clip rounded-sm border bg-surface focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <CardMedia src={match.finalMap?.imageUrl} icon={Crosshair} />
        <div className="flex flex-1 flex-col gap-3 p-5">
          <Title className="font-heading text-h3 text-ink">{match.title}</Title>
          <div className="flex flex-col gap-1">
            <MetaLabel>{where}</MetaLabel>
            <MetaLabel>
              {match.createdBy}・{formatTaipeiDateTime(match.createdAt)}
            </MetaLabel>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <MatchStatusLabel status={match.status} />
            <span className="inline-flex items-center gap-1.5 font-mono text-label text-ink-secondary tabular-nums">
              <Users aria-hidden="true" className="size-3.5 shrink-0" />
              {match.playerCount} / {match.capacity}
            </span>
          </div>
          {note && <p className="text-body text-ink">{note}</p>}
          <ArrowRight aria-hidden="true" className="link-card-arrow mt-auto size-5 self-end" />
        </div>
      </Link>
    </li>
  );
}
