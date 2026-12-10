import { render, screen, within } from "@testing-library/react";
import { MobileTabBar } from "./mobile-tab-bar";

let pathname = "/party";
jest.mock("next/navigation", () => ({ usePathname: () => pathname }));

describe("MobileTabBar", () => {
  it("offers Home, Games, Party, Shop and Member in English, hidden from 768px", () => {
    pathname = "/party";
    render(<MobileTabBar />);
    const nav = screen.getByRole("navigation", { name: "快捷導覽" });
    expect(nav).toHaveClass("md:hidden", "fixed");
    const names = within(nav)
      .getAllByRole("listitem")
      .filter((li) => li.parentElement?.parentElement === nav)
      .map((li) => li.querySelector("a, button")!.textContent);
    expect(names).toEqual(["Home", "Games", "Party", "Shop", "Member"]);
    expect(within(nav).getByRole("link", { name: "Party" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
    expect(within(nav).getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/shop");
    for (const label of within(nav).getAllByText(/^(Home|Games|Party|Shop|Member)$/)) {
      expect(label).toHaveAttribute("lang", "en");
    }
  });

  it("marks Home only on the home page", () => {
    pathname = "/";
    render(<MobileTabBar />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  });

  it("opens the games in a popover and marks Games on a game's page", () => {
    pathname = "/games/cs2/queue";
    render(<MobileTabBar />);
    const games = screen.getByRole("button", { name: "Games" });
    expect(games).toHaveAttribute("data-current", "true");
    const menu = document.getElementById(games.getAttribute("popovertarget")!)!;
    expect(menu).toHaveAttribute("popover", "auto");
    const links = within(menu).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Counter-Strike 2", "/matches"],
      ["Assetto Corsa", "/games/assetto-corsa"],
    ]);
    expect(links[0]).toHaveAttribute("aria-current", "page");
  });

  it("shows the member's waiting ice creams beside Member", () => {
    pathname = "/";
    render(<MobileTabBar memberIceCreams={2} />);
    expect(screen.getByRole("link", { name: /Member/ })).toHaveTextContent("（2 件待處理）");
  });
});
