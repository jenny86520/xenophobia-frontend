import { UserRound } from "lucide-react";
import type { MemberLegendStanding } from "@/types/legends";
import { myBoardText, overallGapText, placeText, valueText } from "@/utils/member-overview";

type Overall = NonNullable<MemberLegendStanding["overall"]>;
type BoardStanding = MemberLegendStanding["boards"][number];

/**
 * 我的排名 above the overall podium (spec legends 傳奇榜頁的自己名次): the member's own overall place,
 * points and the gap to the place above, from GET /api/member/legends. Only the member sees it; the
 * page passes nothing for visitors and members off the boards.
 */
export function MyLegendStanding({ overall }: { overall: Overall }) {
  const gap = overallGapText(overall);
  return (
    <section
      aria-labelledby="my-legend-standing"
      data-my-standing="overall"
      className="flex flex-col gap-3 rounded-sm border border-line bg-surface px-5 py-4"
    >
      {/* A small label rather than a serif heading: it introduces a number, not a board. */}
      <h3 id="my-legend-standing" className="flex items-center gap-2 text-label text-ink-secondary">
        <UserRound aria-hidden="true" className="size-4 shrink-0" />
        我的排名
      </h3>
      {overall.rank === null ? (
        <p className="text-body text-ink-secondary">還沒有總積分：在計入總排行的排行榜進入前 10 名，就能得分。</p>
      ) : (
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <span className="font-mono text-h3 text-ink tabular-nums">{placeText(overall.rank)}</span>
          <span className="font-mono text-body text-ink tabular-nums">{valueText(overall.points, "分")}</span>
          {gap && <span className="text-body text-ink-secondary">{gap}</span>}
        </div>
      )}
    </section>
  );
}

/** The member's own line under a board's first 10: 「你：第 14 名・8 場・再 2 場進前 10」. */
export function MyBoardStanding({ board }: { board: BoardStanding }) {
  return (
    <p data-my-standing={board.code} className="flex items-center gap-2 text-body text-ink">
      <UserRound aria-hidden="true" className="size-4 shrink-0 text-signal" />
      {myBoardText(board)}
    </p>
  );
}
