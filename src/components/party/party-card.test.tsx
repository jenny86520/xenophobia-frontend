import { render, screen } from "@testing-library/react";
import { PartyCard } from "./party-card";
import type { PartyListItem, PartySummary } from "@/types/party";

const partySummary: PartySummary = {
  id: "1",
  title: "Night of Strategy",
  summary: "Strategy-focused game night.",
  category: "games",
  format: "offline",
  startDate: "2026-09-30",
  startTime: "18:30",
  endDate: "",
  endTime: "",
  isPublic: true,
  coverUrl: null,
};

const partyListItem: PartyListItem = {
  id: "1",
  title: "Night of Strategy",
  description: "A tabletop evening.",
  category: "games",
  format: "offline",
  status: "active",
  startDate: "2026-09-30",
  startTime: "18:30",
  endDate: "2026-09-30",
  endTime: "22:00",
  location: "Red Room Studio, Taipei",
  summary: "Strategy-focused game night.",
  isPublic: true,
  coverUrl: null,
};

function renderCard(element: React.ReactElement) {
  return render(<ul>{element}</ul>);
}

describe("PartyCard", () => {
  it("lists cover, date and time, title, category, badges and summary in that order", () => {
    const { container } = renderCard(<PartyCard party={partyListItem} showLifecycleBadge={true} />);
    const text = container.textContent ?? "";
    const order = ["2026-09-30", "18:30 – 22:00", "Night of Strategy", "games", "ACTIVE", "Strategy-focused"];
    const positions = order.map((part) => text.indexOf(part));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    const media = container.querySelector("[data-card-media]")!;
    expect(media.compareDocumentPosition(screen.getByRole("heading"))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByText("Strategy-focused game night.")).toHaveClass("line-clamp-3");
  });

  it("leaves the lifecycle out on the home page", () => {
    renderCard(<PartyCard party={partySummary} showLifecycleBadge={false} />);
    expect(screen.queryByText("ACTIVE")).not.toBeInTheDocument();
    expect(screen.getByText("18:30")).toBeInTheDocument();
  });

  it("says 待定 or 時間待定 and marks a members-only party", () => {
    const { rerender } = renderCard(
      <PartyCard
        party={{ ...partyListItem, startDate: "", startTime: "", endDate: "", endTime: "", isPublic: false }}
        showLifecycleBadge={true}
      />,
    );
    expect(screen.getByText("待定")).toBeInTheDocument();
    expect(screen.getByText("會員限定")).toBeInTheDocument();

    rerender(
      <ul>
        <PartyCard party={{ ...partySummary, startTime: "" }} showLifecycleBadge={false} />
      </ul>,
    );
    expect(screen.getByText("時間待定")).toBeInTheDocument();
  });

  it("shows the cover as a decorative picture and keeps the card one link", () => {
    const { container } = renderCard(
      <PartyCard party={{ ...partyListItem, coverUrl: "/media/images/cover.png" }} showLifecycleBadge={true} />,
    );
    const image = container.querySelector("img")!;
    expect(image).toHaveAttribute("alt", "");
    expect(image.getAttribute("src")).toMatch(/\/media\/images\/cover\.png$/);
    expect(screen.queryByRole("img")).toBeNull();

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/party/1");
    expect(links[0]).toHaveTextContent("Night of Strategy");
  });

  it("fills the cover area with the brand wash without a cover", () => {
    const { container } = renderCard(<PartyCard party={partySummary} showLifecycleBadge={false} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("[data-card-fallback]")).not.toBeNull();
  });
});
