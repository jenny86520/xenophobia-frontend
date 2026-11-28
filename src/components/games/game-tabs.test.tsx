import { render, screen, within } from "@testing-library/react";
import nextConfig from "../../../next.config";
import { GAME_PAGES } from "@/utils/game-pages";
import { GameTabs } from "./game-tabs";

describe("GameTabs", () => {
  it("shows the Assetto Corsa 設定檔 tab only to members who may manage racing profiles", () => {
    const { unmount } = render(<GameTabs game={GAME_PAGES.ac} current="/games/assetto-corsa" />);
    const tabs = () => within(screen.getByRole("navigation", { name: "Assetto Corsa" })).getAllByRole("link");
    expect(tabs().map((a) => a.textContent)).toEqual(["賽事", "盃賽", "計時排行"]);
    expect(tabs()[0]).toHaveAttribute("aria-current", "page");
    unmount();

    render(<GameTabs game={GAME_PAGES.ac} current="/games/assetto-corsa/profiles" canManageRaceProfiles />);
    expect(tabs().map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["賽事", "/games/assetto-corsa"],
      ["盃賽", "/games/assetto-corsa/championships"],
      ["計時排行", "/games/assetto-corsa/tracks"],
      ["設定檔", "/games/assetto-corsa/profiles"],
    ]);
  });
});

describe("old racing profile addresses", () => {
  it("move to the Assetto Corsa game page", async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects).toEqual(
      expect.arrayContaining([
        { source: "/racing/profiles/:path*", destination: "/games/assetto-corsa/profiles/:path*", permanent: true },
      ]),
    );
  });
});
