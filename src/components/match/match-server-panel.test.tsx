import { render, screen } from "@testing-library/react";
import type { MatchServer } from "@/types/match";
import { LOADING_TEXT, MatchServerPanel } from "./match-server-panel";

const server = (extra: Partial<MatchServer> = {}): MatchServer => ({
  serverName: "CS2 #1",
  scoreA: null,
  scoreB: null,
  winner: null,
  resultSource: null,
  liveAt: null,
  completedAt: null,
  ...extra,
});
const connect = {
  address: "cs.example.com:27015",
  password: "abc123XYZ0",
  url: "steam://connect/cs.example.com:27015/abc123XYZ0",
};
const teamNames = { A: "紅龍", B: "B 隊" };

describe("MatchServerPanel", () => {
  it("says the server is still loading and offers no way in before it can be joined", () => {
    render(
      <MatchServerPanel
        status="server_ready"
        server={server({ joinable: false })}
        connect={null}
        teamNames={teamNames}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(LOADING_TEXT);
    expect(screen.queryByRole("link", { name: /進入遊戲/ })).not.toBeInTheDocument();
  });

  it("says how the match starts and gives the way in once it can be joined", () => {
    render(
      <MatchServerPanel
        status="server_ready"
        server={server({ joinable: true })}
        connect={connect}
        teamNames={teamNames}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/伺服器已就緒/);
    expect(screen.getByRole("link", { name: /進入遊戲/ })).toHaveAttribute("href", connect.url);
  });

  it("keeps the ready text for an older backend that sends no joinable", () => {
    render(<MatchServerPanel status="server_ready" server={server()} connect={connect} teamNames={teamNames} />);
    expect(screen.getByRole("status")).toHaveTextContent(/伺服器已就緒/);
  });
});

describe("the match MVP", () => {
  const done = { ...server(), scoreA: 13, scoreB: 8, winner: "A" as const, resultSource: "server" as const };

  it("names every MVP under the final score", () => {
    render(
      <MatchServerPanel
        status="completed"
        server={done}
        connect={null}
        teamNames={teamNames}
        mvp={[
          { playerId: "p1", name: "甲", team: "A", swing: 8 },
          { playerId: "p2", name: "乙", team: "B", swing: 8 },
        ]}
      />,
    );
    expect(screen.getByText("MVP：甲、乙（SWING +8.0%）")).toBeInTheDocument();
  });

  it("says nothing without an MVP or before the match is over", () => {
    const { rerender } = render(
      <MatchServerPanel status="completed" server={done} connect={null} teamNames={teamNames} />,
    );
    expect(screen.queryByText(/MVP/)).toBeNull();
    rerender(
      <MatchServerPanel
        status="in_game"
        server={done}
        connect={null}
        teamNames={teamNames}
        mvp={[{ playerId: "p1", name: "甲", team: "A", swing: 8 }]}
      />,
    );
    expect(screen.queryByText(/MVP/)).toBeNull();
  });
});
