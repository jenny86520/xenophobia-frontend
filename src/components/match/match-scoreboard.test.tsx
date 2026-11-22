import { render, screen } from "@testing-library/react";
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
