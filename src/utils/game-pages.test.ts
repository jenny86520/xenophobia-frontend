import { GAME_PAGES, gamePageOf } from "./game-pages";

describe("gamePageOf", () => {
  it("gives the CS2 page for cs2, entering at the match list", () => {
    expect(gamePageOf("cs2")).toBe(GAME_PAGES.cs2);
    expect(gamePageOf("cs2")?.href).toBe("/matches");
  });

  it("gives nothing for no code or one the site does not know", () => {
    expect(gamePageOf(null)).toBeNull();
    expect(gamePageOf(undefined)).toBeNull();
    expect(gamePageOf("")).toBeNull();
    expect(gamePageOf("valorant")).toBeNull();
    expect(gamePageOf("toString")).toBeNull();
  });

  it("starts each game at its first tab", () => {
    for (const page of Object.values(GAME_PAGES)) expect(page.tabs[0].href).toBe(page.href);
  });
});
