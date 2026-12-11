import type { RatingHistoryChange } from "@/types/match";

/** How many changes the trend covers at most (spec player-ratings 玩家自己的評分紀錄). */
export const TREND_LIMIT = 30;

export type RatingTrend = {
  /** Ratings oldest first: the first change's before, then every after. */
  points: number[];
  from: number;
  to: number;
  high: number;
  low: number;
  /** Changes covered. */
  count: number;
};

/** The last 30 changes of a newest-first history as a line, or null when there are none. */
export function ratingTrend(changes: readonly RatingHistoryChange[]): RatingTrend | null {
  const recent = changes.slice(0, TREND_LIMIT).reverse();
  if (recent.length === 0) return null;
  const points = [recent[0].before, ...recent.map((change) => change.after)];
  return {
    points,
    from: points[0],
    to: points[points.length - 1],
    high: Math.max(...points),
    low: Math.min(...points),
    count: recent.length,
  };
}

/**
 * An SVG path through the points in a `width` × `height` box with `pad` around it: left to right in
 * equal steps, the highest at the top. A flat line sits in the middle.
 */
export function trendPath(points: readonly number[], width: number, height: number, pad: number): string {
  const high = Math.max(...points);
  const low = Math.min(...points);
  const span = high - low;
  const step = points.length > 1 ? (width - pad * 2) / (points.length - 1) : 0;
  const round = (value: number) => Math.round(value * 10) / 10;
  return points
    .map((value, index) => {
      const x = pad + step * index;
      const y = span === 0 ? height / 2 : pad + ((high - value) / span) * (height - pad * 2);
      return `${index === 0 ? "M" : "L"}${round(x)} ${round(y)}`;
    })
    .join(" ");
}

/** 「最近 N 次變動：1000 → 1052，最高 1080，最低 990」, what the drawing shows in words. */
export function trendSummary(trend: RatingTrend): string {
  return `最近 ${trend.count} 次變動：${trend.from} → ${trend.to}，最高 ${trend.high}，最低 ${trend.low}`;
}
