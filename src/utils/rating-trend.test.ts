import type { RatingHistoryChange } from "@/types/match";
import { ratingTrend, trendPath, trendSummary } from "./rating-trend";

const change = (before: number, after: number): RatingHistoryChange => ({
  kind: "match",
  before,
  after,
  delta: after - before,
  teamPart: null,
  personalPart: null,
  note: null,
  at: "2026-12-01T00:00:00Z",
  match: null,
});

describe("ratingTrend", () => {
  it("is nothing without changes", () => {
    expect(ratingTrend([])).toBeNull();
  });

  it("runs oldest to newest from the first before", () => {
    // newest first, as the backend sends them
    const trend = ratingTrend([change(1025, 990), change(1000, 1025)]);
    expect(trend).toEqual({ points: [1000, 1025, 990], from: 1000, to: 990, high: 1025, low: 990, count: 2 });
    expect(trendSummary(trend!)).toBe("最近 2 次變動：1000 → 990，最高 1025，最低 990");
  });

  it("keeps only the last 30 changes", () => {
    const changes = Array.from({ length: 40 }, (_, i) => change(1000 + 39 - i, 1000 + 40 - i));
    const trend = ratingTrend(changes)!;
    expect(trend.count).toBe(30);
    expect(trend.points).toHaveLength(31);
    expect(trend.to).toBe(1040);
    expect(trend.from).toBe(1010);
  });
});

describe("trendPath", () => {
  it("puts the highest at the top and steps evenly", () => {
    expect(trendPath([0, 10, 5], 100, 50, 5)).toBe("M5 45 L50 5 L95 25");
  });

  it("draws a flat line in the middle", () => {
    expect(trendPath([7, 7], 100, 40, 4)).toBe("M4 20 L96 20");
  });
});
