import Link from "next/link";
import { cn } from "@/lib/utils";
import type { GamePage } from "@/utils/game-pages";

/**
 * The tabs a game's pages share (CS2: 場次 at /matches, 排行與戰績 at /games/cs2), under the page
 * header. Plain links in a <nav> named after the game, with aria-current, like LegendTabs: they
 * work without JavaScript, and the row scrolls sideways on narrow screens instead of wrapping.
 */
export function GameTabs({
  game,
  current,
  canManageRaceProfiles = false,
}: {
  game: GamePage;
  current: string;
  /** The backend's answer for the viewer; a tab that requires it is left out otherwise. */
  canManageRaceProfiles?: boolean;
}) {
  const tabs = game.tabs.filter((tab) => !("requires" in tab) || canManageRaceProfiles);
  return (
    <nav aria-label={game.name} lang="en" className="relative mt-10 overflow-x-auto">
      <ul className="flex min-w-max gap-x-8 border-b border-line">
        {tabs.map((tab) => {
          const active = tab.href === current;
          return (
            <li key={tab.href} className="shrink-0">
              <Link
                href={tab.href}
                lang="zh-Hant"
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex items-center border-b-2 py-3 text-body whitespace-nowrap",
                  "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset",
                  active
                    ? "border-signal font-medium text-ink"
                    : "border-transparent text-ink-secondary hover:border-line-strong hover:text-ink",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
