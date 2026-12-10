/**
 * The site's game pages, by the code a game item carries (`pageCode`, the backend's GAME_PAGES):
 * where the game's entry is (the Games nav item and the home carousel link both go there), which
 * paths belong to it, and the tabs its pages share. Add a code in the backend first, then here.
 */
export type GameTab = {
  href: string;
  label: string;
  /** Shown only to members whose role grants this (the page decides from the backend's answer). */
  requires?: "race.manage";
};

export type GamePage = {
  /** The game's name in the Games nav group (English, like the other nav labels). */
  name: string;
  /** Where the game's entry is: its first tab. */
  href: string;
  /** The words of the home carousel's link after the name, e.g. 「場次與排行」. */
  linkLabel: string;
  /** One sentence on what the site offers for the game, for its home card. */
  summary: string;
  /** Every path prefix that belongs to this game, so the nav marks it as current there. */
  sections: readonly string[];
  /** The tabs at the top of the game's pages, in order. */
  tabs: readonly GameTab[];
};

export const GAME_PAGES = {
  cs2: {
    name: "Counter-Strike 2",
    href: "/matches",
    linkLabel: "場次與排行",
    summary: "五對五內戰：報名或排隊成局，系統分隊、Ban 圖、開服，賽後看成績與評分。",
    sections: ["/matches", "/games/cs2"],
    tabs: [
      { href: "/matches", label: "場次" },
      { href: "/games/cs2/queue", label: "排隊" },
      { href: "/games/cs2", label: "排行與戰績" },
    ],
  },
  ac: {
    name: "Assetto Corsa",
    href: "/games/assetto-corsa",
    linkLabel: "賽事",
    summary: "模擬賽車：報名正賽與計時賽，累積盃賽積分，挑戰各賽道的圈速排行。",
    sections: ["/games/assetto-corsa"],
    tabs: [
      { href: "/games/assetto-corsa", label: "賽事" },
      { href: "/games/assetto-corsa/championships", label: "盃賽" },
      { href: "/games/assetto-corsa/tracks", label: "計時排行" },
      { href: "/games/assetto-corsa/profiles", label: "設定檔", requires: "race.manage" },
    ],
  },
} as const satisfies Record<string, GamePage>;

export type GamePageCode = keyof typeof GAME_PAGES;

/** The page of a game item's code; null for none or a code this site does not know. */
export function gamePageOf(code: string | null | undefined): GamePage | null {
  if (!code || !Object.hasOwn(GAME_PAGES, code)) return null;
  return GAME_PAGES[code as GamePageCode];
}
