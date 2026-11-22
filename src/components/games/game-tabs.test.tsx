import { render, screen, within } from "@testing-library/react";
import { GAME_PAGES } from "@/utils/game-pages";
import { GameTabs } from "./game-tabs";

describe("GameTabs", () => {
  it.each([
    ["/matches", "場次"],
    ["/games/cs2/queue", "排隊"],
    ["/games/cs2", "排行與戰績"],
  ])("lists the CS2 tabs in order and marks %s as current", (current, label) => {
    render(<GameTabs game={GAME_PAGES.cs2} current={current} />);

    const nav = screen.getByRole("navigation", { name: "Counter-Strike 2" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["場次", "/matches"],
      ["排隊", "/games/cs2/queue"],
      ["排行與戰績", "/games/cs2"],
    ]);
    for (const link of links) {
      if (link.textContent === label) expect(link).toHaveAttribute("aria-current", "page");
      else expect(link).not.toHaveAttribute("aria-current");
    }
  });
});
