import type { RatingHistoryChange } from "@/types/match";
import { ratingTrend, trendPath, trendSummary } from "@/utils/rating-trend";

const WIDTH = 240;
const HEIGHT = 64;
const PAD = 4;

/**
 * 評分走勢 (spec player-ratings 玩家自己的評分紀錄): the last 30 changes as a line, the drawing
 * hidden from assistive tech and the caption saying the same in words. Nothing without changes.
 */
export function RatingTrend({ changes }: { changes: readonly RatingHistoryChange[] }) {
  const trend = ratingTrend(changes);
  if (!trend) return null;
  return (
    <figure data-rating-trend className="flex flex-col gap-2">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="h-16 w-full max-w-sm text-signal"
      >
        <path
          d={trendPath(trend.points, WIDTH, HEIGHT, PAD)}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <figcaption className="text-caption text-ink-muted">{trendSummary(trend)}</figcaption>
    </figure>
  );
}
