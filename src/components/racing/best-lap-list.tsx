import { TextLink } from "@/components/brand/text-link";
import type { MemberBestLap } from "@/types/race-leaderboard";
import { lapBoardHref } from "@/utils/lap-board";
import { lapTime } from "@/utils/race-event";

/**
 * A member's best laps (「我的最佳圈」 and the friend page): one hairline row per track and car with the lap
 * time and the place on the whole board, linking to that board filtered to this member and car.
 */
export function BestLapList({ laps, nickname }: { laps: MemberBestLap[]; nickname: string }) {
  if (laps.length === 0) return <p className="mt-6 text-body text-ink-secondary">還沒有圈速。</p>;
  return (
    <ul className="mt-6 divide-y divide-line-subtle border-y border-line-subtle">
      {laps.map((lap) => (
        <li
          key={`${lap.trackId}-${lap.carFolder}`}
          className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4"
        >
          <TextLink href={lapBoardHref(lap.trackId, { car: lap.carFolder, driver: nickname })}>
            {lap.trackName}・{lap.carName}
          </TextLink>
          <span className="flex items-baseline gap-4">
            <span className="font-mono text-lead text-ink tabular-nums">{lapTime(lap.lapMs)}</span>
            <span className="text-caption text-ink-secondary">第 {lap.place} 名</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
