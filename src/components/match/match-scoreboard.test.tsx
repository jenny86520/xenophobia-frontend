import { render, screen, within } from "@testing-library/react";
import type { MatchServer } from "@/types/match";
import type { ScoreboardRow } from "@/utils/scoreboard";
import { MatchScoreboard } from "./match-scoreboard";

const row = (name: string, team: "A" | "B"): ScoreboardRow => ({
  playerId: name,
  name,
  team,
  kills: 10,
  deaths: 10,
  assists: 2,
  damage: 2000,
  roundsPlayed: 24,
  adr: 80,
  headshotPercent: 40,
  kdDiff: 0,
  kdRatio: 1,
  kastPercent: 70,
  multiKillRounds: 2,
  headshotKills: 4,
  multiKills: { 2: 2, 3: 0, 4: 0, 5: 0 },
  clutches: 0,
  firstKills: 1,
  firstDeaths: 1,
  tradeKills: 0,
  mvp: 0,
  swing: 1.5,
  ratingChange: null,
});

const server: MatchServer = {
  serverName: "CS2 #1",
  scoreA: 11,
  scoreB: 13,
  winner: "B",
  resultSource: "server",
  liveAt: null,
  completedAt: null,
};

describe("MatchScoreboard", () => {
  it("makes each team's scroll region the box its hidden headings are placed in, so they never widen the page", () => {
    render(
      <MatchScoreboard
        matchId="m1"
        server={server}
        teamNames={{ A: "龍恩的傳人", B: "雲影大戲院" }}
        rows={[row("甲", "A"), row("乙", "B")]}
        players={new Map()}
        detail="full"
        sorts={{ A: { key: "swing", direction: "desc" }, B: { key: "swing", direction: "desc" } }}
      />,
    );

    // The team's <section> is a region of the same name too; the scroller is the one with a table.
    const scrollers = screen.getAllByRole("table").map((table) => table.closest('[role="region"]'));
    expect(scrollers).toHaveLength(2);
    for (const region of scrollers) {
      expect(region).toHaveClass("overflow-x-auto");
      // An absolutely placed sr-only heading text escapes a scroller that is not positioned.
      expect(region).toHaveClass("relative");
    }
  });
});

describe("MatchScoreboard extras", () => {
  const sorts = { A: { key: "swing", direction: "desc" as const }, B: { key: "adr", direction: "asc" as const } };
  const renderBoard = (showAll: boolean, mvpIds = new Set<string>()) =>
    render(
      <MatchScoreboard
        matchId="m1"
        server={server}
        teamNames={{ A: "A 隊", B: "B 隊" }}
        rows={[row("甲", "A"), row("乙", "B")]}
        players={new Map()}
        detail="full"
        sorts={sorts}
        showAll={showAll}
        mvpIds={mvpIds}
      />,
    );

  it("hides the non-core columns below md and offers to show them all", () => {
    renderBoard(false);
    const [tableA] = screen.getAllByRole("table");
    const adr = within(tableA).getByRole("columnheader", { name: /每回合平均傷害/ });
    const kast = within(tableA).getByRole("columnheader", { name: /KAST/ });
    expect(adr).not.toHaveClass("hidden");
    expect(kast).toHaveClass("hidden", "md:table-cell");
    expect(screen.getByRole("link", { name: "顯示全部數據" })).toHaveAttribute(
      "href",
      "/matches/m1?sortA=swing&dirA=desc&sortB=adr&dirB=asc&stats=all#scoreboard-title",
    );
  });

  it("shows every column with stats=all and keeps it on the sort links", () => {
    renderBoard(true);
    const [tableA] = screen.getAllByRole("table");
    expect(within(tableA).getByRole("columnheader", { name: /KAST/ })).not.toHaveClass("hidden");
    expect(
      within(tableA)
        .getByRole("link", { name: /擊殺死亡比/ })
        .getAttribute("href"),
    ).toContain("stats=all");
    expect(screen.getByRole("link", { name: "只看核心數據" })).toHaveAttribute(
      "href",
      "/matches/m1?sortA=swing&dirA=desc&sortB=adr&dirB=asc#scoreboard-title",
    );
  });

  it("explains every column in 數據說明", () => {
    renderBoard(false);
    expect(screen.getByRole("button", { name: "數據說明" })).toBeInTheDocument();
    expect(screen.getByText("SWING（每回合 SWING）")).toBeInTheDocument();
    expect(screen.getByText("拿下回合第一個擊殺的次數。")).toBeInTheDocument();
  });

  it("marks the MVP's row", () => {
    renderBoard(false, new Set(["乙"]));
    const rowB = screen.getByRole("rowheader", { name: /乙/ });
    expect(within(rowB).getByText("MVP")).toBeInTheDocument();
    expect(within(screen.getByRole("rowheader", { name: /甲/ })).queryByText("MVP")).toBeNull();
  });
});
