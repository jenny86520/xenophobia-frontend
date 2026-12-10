import { render, screen } from "@testing-library/react";
import { MatchCard } from "./match-card";
import type { MatchSummary } from "@/types/match";

const match: MatchSummary = {
  id: "m1",
  title: "週五晚場",
  status: "completed",
  game: { id: "cs2", name: "Counter-Strike 2" },
  party: { id: "p1", title: "週末對戰夜" },
  playerCount: 10,
  capacity: 10,
  createdAt: "2026-10-31T13:30:00.000Z",
  createdBy: "阿明",
  finalMap: { name: "Dust II", imageUrl: "/media/images/dust2.jpg" },
};

function renderCard(props: Partial<React.ComponentProps<typeof MatchCard>> = {}) {
  return render(
    <ul>
      <MatchCard match={match} {...props} />
    </ul>,
  );
}

describe("MatchCard", () => {
  it("shows the decided map's picture and names the map, as one link", () => {
    const { container } = renderCard();
    const image = container.querySelector("img")!;
    expect(image).toHaveAttribute("alt", "");
    expect(image.getAttribute("src")).toMatch(/\/media\/images\/dust2\.jpg$/);
    expect(screen.getByText("Counter-Strike 2 / 週末對戰夜 / Dust II")).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/matches/m1");
    expect(screen.getByText("10 / 10")).toBeInTheDocument();
  });

  it("falls back to the brand wash before a map is decided, or when the map has no picture", () => {
    const { container, unmount } = renderCard({ match: { ...match, party: null, finalMap: null } });
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("[data-card-fallback]")).not.toBeNull();
    expect(screen.getByText("Counter-Strike 2")).toBeInTheDocument();
    unmount();

    const noImage = renderCard({ match: { ...match, finalMap: { name: "Nuke", imageUrl: null } } });
    expect(noImage.container.querySelector("img")).toBeNull();
    expect(screen.getByText("Counter-Strike 2 / 週末對戰夜 / Nuke")).toBeInTheDocument();
  });

  it("treats an older backend without finalMap as no map", () => {
    const older: MatchSummary = { ...match };
    delete older.finalMap;
    const { container } = renderCard({ match: older });
    expect(container.querySelector("[data-card-fallback]")).not.toBeNull();
  });

  it("names the creator with the Taiwan time and shows the note", () => {
    renderCard({ note: "A 隊・隊長" });
    expect(screen.getByText("阿明・2026/10/31 21:30")).toBeInTheDocument();
    expect(screen.getByText("A 隊・隊長")).toBeInTheDocument();
  });
});
