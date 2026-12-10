import { render, screen, within } from "@testing-library/react";
import { GameCards } from "./game-cards";

describe("GameCards", () => {
  it("gives each game a card whose title links to its page, with its open tabs", () => {
    render(<GameCards />);
    expect(screen.getByRole("list", { name: "遊戲" }).children).toHaveLength(2);

    expect(screen.getByRole("link", { name: "Counter-Strike 2" })).toHaveAttribute("href", "/matches");
    const cs2Tabs = within(screen.getByRole("list", { name: "Counter-Strike 2 分頁" })).getAllByRole("link");
    expect(cs2Tabs.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["場次", "/matches"],
      ["排隊", "/games/cs2/queue"],
      ["排行與戰績", "/games/cs2"],
    ]);

    expect(screen.getByRole("link", { name: "Assetto Corsa" })).toHaveAttribute("href", "/games/assetto-corsa");
    const acTabs = within(screen.getByRole("list", { name: "Assetto Corsa 分頁" })).getAllByRole("link");
    // 設定檔 needs a permission, so it is not offered here.
    expect(acTabs.map((a) => a.textContent)).toEqual(["賽事", "盃賽", "計時排行"]);
  });
});
