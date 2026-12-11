import { render, screen, within } from "@testing-library/react";
import type { CompletedMatch, MatchSummary } from "@/types/match";
import { LiveMatches, QueueLobbyHero, RecentMatches } from "./queue-lobby";

const completed = (id: string, scoreA: number | null, scoreB: number | null): CompletedMatch => ({
  id,
  title: `場次 ${id}`,
  party: null,
  mapName: "Mirage",
  teams: { A: "紅龍", B: "藍鯨" },
  scoreA,
  scoreB,
  winner: scoreA !== null && scoreB !== null && scoreA > scoreB ? "A" : null,
  completedAt: "2026-11-22T13:00:00.000Z",
});

describe("QueueLobbyHero", () => {
  it("says the servers' state, the count and the seats still needed", () => {
    render(
      <QueueLobbyHero
        maps={[
          { key: "de_mirage", name: "Mirage", imageUrl: "/media/images/a.jpg" },
          { key: "de_nuke", name: "Nuke", imageUrl: null },
        ]}
        enabled
        players={8}
        needed={2}
        servers={{ state: "available", available: 1 }}
      />,
    );
    const lobby = screen.getByRole("region", { name: "內戰大廳" });
    expect(lobby).toHaveTextContent("可以開局・可開 1 場");
    expect(lobby).toHaveTextContent("排隊中 8 人");
    expect(lobby).toHaveTextContent("還差 2 人成局");
    const seats = lobby.querySelectorAll("[data-seat]");
    expect(seats).toHaveLength(10);
    expect(lobby.querySelectorAll('[data-seat="taken"]')).toHaveLength(8);
    expect(lobby.querySelector("[data-seat-bar]")).toHaveAttribute("aria-hidden", "true");
    // Only maps with a picture, all decoration.
    const pictures = lobby.querySelectorAll("[data-lobby-maps] img");
    expect(pictures).toHaveLength(1);
    expect(pictures[0]).toHaveAttribute("alt", "");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("words the other server states and a paused queue", () => {
    const { rerender } = render(
      <QueueLobbyHero maps={[]} enabled={false} players={0} needed={10} servers={{ state: "down", available: 0 }} />,
    );
    const lobby = screen.getByRole("region", { name: "內戰大廳" });
    expect(lobby).toHaveTextContent("內戰伺服器維修中");
    expect(lobby).toHaveTextContent("排隊目前暫停");
    expect(lobby.querySelector("[data-lobby-maps]")).toBeNull();

    rerender(<QueueLobbyHero maps={[]} enabled players={10} needed={0} servers={{ state: "busy", available: 0 }} />);
    expect(lobby).toHaveTextContent("伺服器都在使用中");
    expect(lobby).toHaveTextContent("人數已夠，等待成局");
  });

  it("shows only the count when an older backend sends no lobby facts", () => {
    render(<QueueLobbyHero maps={[]} enabled players={3} />);
    const lobby = screen.getByRole("region", { name: "內戰大廳" });
    expect(lobby).toHaveTextContent("排隊中 3 人");
    expect(lobby.querySelector("[data-seat-bar]")).toBeNull();
    expect(lobby.querySelector("[data-server-state]")).toBeNull();
  });
});

describe("LiveMatches", () => {
  it("lists the live matches as cards, and nothing when there are none", () => {
    const match = {
      id: "m1",
      title: "排隊對戰 11/22 21:30",
      status: "in_game",
      game: { id: "cs2", name: "Counter-Strike 2" },
      party: null,
      playerCount: 10,
      createdBy: "系統",
      createdAt: "2026-11-22T13:30:00.000Z",
      finalMap: { name: "Mirage", imageUrl: null },
    } as unknown as MatchSummary;
    const { unmount } = render(<LiveMatches matches={[match]} />);
    const live = screen.getByRole("region", { name: "進行中" });
    expect(within(live).getByRole("link", { name: /排隊對戰 11\/22 21:30/ })).toHaveAttribute("href", "/matches/m1");
    unmount();

    render(<LiveMatches matches={[]} />);
    expect(screen.queryByRole("region", { name: "進行中" })).not.toBeInTheDocument();
  });
});

describe("RecentMatches", () => {
  it("lists the map, both names and the score, linking to the scoreboard", () => {
    render(<RecentMatches matches={[completed("m1", 13, 8), completed("m2", null, null)]} />);
    const recent = screen.getByRole("region", { name: "近期比賽" });
    const rows = within(within(recent).getByRole("list", { name: "近期比賽" })).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Mirage紅龍 13 : 8 藍鯨");
    expect(rows[1]).toHaveTextContent("紅龍 vs 藍鯨・未記錄比分");
    expect(within(rows[0]).getByRole("link", { name: /^查看數據\s*：場次 m1$/ })).toHaveAttribute(
      "href",
      "/matches/m1#scoreboard-title",
    );
    expect(within(recent).getByRole("link", { name: "查看全部" })).toHaveAttribute("href", "/games/cs2");
  });

  it("lists five at most, and says when there are none or the read failed", () => {
    const { unmount, rerender } = render(
      <RecentMatches matches={Array.from({ length: 7 }, (_, i) => completed(`m${i}`, 13, i))} />,
    );
    expect(within(screen.getByRole("list", { name: "近期比賽" })).getAllByRole("listitem")).toHaveLength(5);
    rerender(<RecentMatches matches={[]} />);
    expect(screen.getByRole("region", { name: "近期比賽" })).toHaveTextContent("還沒有完成的比賽");
    rerender(<RecentMatches matches={null} />);
    expect(screen.getByRole("region", { name: "近期比賽" })).toHaveTextContent("暫時無法載入");
    unmount();
  });
});
