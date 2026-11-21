import { render, screen, within } from "@testing-library/react";
import { fetchRecentScrims, fetchScrimLadder } from "@/lib/public-content-client";
import type { CompletedMatch } from "@/types/match";
import Cs2GamePage from "./page";

jest.mock("@/lib/public-content-client", () => ({ fetchRecentScrims: jest.fn(), fetchScrimLadder: jest.fn() }));

const result: CompletedMatch = {
  id: "m1",
  title: "週五晚場",
  party: null,
  mapName: "Inferno",
  teams: { A: "紅龍", B: "B 隊" },
  scoreA: 13,
  scoreB: 9,
  winner: "A",
  completedAt: "2026-11-06T13:00:00.000Z",
};

beforeEach(() => {
  jest.clearAllMocks();
  (fetchRecentScrims as jest.Mock).mockResolvedValue([result]);
});

describe("/games/cs2", () => {
  it("shows everyone the ladder and the latest results, under the CS2 tabs", async () => {
    (fetchScrimLadder as jest.Mock).mockResolvedValue([
      { place: 1, playerId: "a", name: "阿強", rating: 1050, matches: 2, wins: 2 },
      { place: 2, playerId: "b", name: "小明", rating: 1000, matches: 2, wins: 1 },
      { place: 2, playerId: "c", name: "訪客C", rating: 1000, matches: 1, wins: 0 },
    ]);
    render(await Cs2GamePage());

    const ladder = screen.getByRole("table", { name: "評分排行" });
    const rows = within(ladder).getAllByRole("row").slice(1);
    expect(rows.map((row) => row.textContent)).toEqual(["1阿強105022", "2小明100021", "2訪客C100010"]);

    const results = screen.getByRole("list", { name: "最近的比賽" });
    const row = within(results).getByRole("link", { name: /週五晚場/ });
    expect(row).toHaveAttribute("href", "/matches/m1");
    expect(row).toHaveTextContent("紅龍13 : 9B 隊");
    expect(row).toHaveTextContent("紅龍獲勝");
    expect(row).toHaveTextContent("Inferno");

    const tabs = screen.getByRole("navigation", { name: "Counter-Strike 2" });
    expect(within(tabs).getByRole("link", { name: "排行與戰績" })).toHaveAttribute("aria-current", "page");
    expect(within(tabs).getByRole("link", { name: "場次" })).toHaveAttribute("href", "/matches");
    expect(screen.queryByText(/登入/)).not.toBeInTheDocument();
  });

  it("says when nothing has been rated or finished yet", async () => {
    (fetchScrimLadder as jest.Mock).mockResolvedValue([]);
    (fetchRecentScrims as jest.Mock).mockResolvedValue([]);
    render(await Cs2GamePage());
    expect(screen.getByText(/還沒有已計分的場次/)).toBeInTheDocument();
    expect(screen.getByText("還沒有完成的比賽。")).toBeInTheDocument();
  });

  it("says 未記錄比分 for a match completed without a score, never 平手", async () => {
    (fetchScrimLadder as jest.Mock).mockResolvedValue([]);
    (fetchRecentScrims as jest.Mock).mockResolvedValue([{ ...result, scoreA: null, scoreB: null, winner: null }]);
    render(await Cs2GamePage());
    const row = within(screen.getByRole("list", { name: "最近的比賽" })).getByRole("link", { name: /週五晚場/ });
    expect(row).toHaveTextContent("未記錄比分");
    expect(row).not.toHaveTextContent("平手");
  });
});
