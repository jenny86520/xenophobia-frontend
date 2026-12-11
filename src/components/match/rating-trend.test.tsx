import { render, screen } from "@testing-library/react";
import type { RatingHistoryChange } from "@/types/match";
import { RatingTrend } from "./rating-trend";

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

describe("RatingTrend", () => {
  it("draws the line and says it in words", () => {
    const { container } = render(<RatingTrend changes={[change(1025, 1050), change(1000, 1025)]} />);
    expect(screen.getByRole("figure")).toHaveTextContent("最近 2 次變動：1000 → 1050，最高 1050，最低 1000");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("shows nothing without changes", () => {
    const { container } = render(<RatingTrend changes={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
