import { render, screen } from "@testing-library/react";
import type { MemberMatches } from "@/types/match";
import { MemberMatchesPanel } from "./member-matches-panel";

const base: MemberMatches = { steamLinked: true, rating: 1050, items: [], adjustments: [] };

describe("MemberMatchesPanel", () => {
  it("shows the rating trend beside the rating", () => {
    render(
      <MemberMatchesPanel
        matches={{
          ...base,
          history: [
            {
              kind: "match",
              before: 1000,
              after: 1050,
              delta: 50,
              teamPart: 40,
              personalPart: 10,
              note: null,
              at: "2026-12-01T00:00:00Z",
              match: { id: "m1", title: "週五晚場" },
            },
          ],
        }}
      />,
    );
    expect(screen.getByRole("figure")).toHaveTextContent("最近 1 次變動：1000 → 1050，最高 1050，最低 1000");
  });

  it("draws no trend without changes or from an older backend", () => {
    render(<MemberMatchesPanel matches={base} />);
    expect(screen.queryByRole("figure")).toBeNull();
  });
});
