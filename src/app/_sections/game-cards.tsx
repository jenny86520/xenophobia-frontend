import Link from "next/link";
import { ArrowRight, Car, Crosshair } from "lucide-react";
import type { ComponentType } from "react";
import { CardGrid } from "@/components/brand/card-grid";
import { GAME_PAGES, type GamePageCode } from "@/utils/game-pages";

const GAME_ICONS: Record<GamePageCode, ComponentType<{ className?: string }>> = {
  cs2: Crosshair,
  ac: Car,
};

/**
 * One card per game page on the home page (spec party-catalog 遊戲卡): icon, the game's name linking to its
 * entry, one sentence, then its tabs as links (those every visitor may open). A card holds several links, so the
 * card itself is not one; `.link-card` lights its border when any of them is hovered or focused.
 */
export function GameCards() {
  const codes = Object.keys(GAME_PAGES) as GamePageCode[];
  return (
    <CardGrid aria-label="遊戲" className="lg:grid-cols-2">
      {codes.map((code) => {
        const game = GAME_PAGES[code];
        const Icon = GAME_ICONS[code];
        const tabs = game.tabs.filter((tab) => !("requires" in tab));
        return (
          <li key={code} className="link-card flex h-full flex-col gap-4 rounded-sm border bg-surface p-5">
            <Icon aria-hidden="true" className="size-8 text-ink-secondary" />
            <h3 lang="en" className="font-heading text-h3 text-ink">
              <Link
                href={game.href}
                className="inline-flex items-center gap-2 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {game.name}
                <ArrowRight aria-hidden="true" className="link-card-arrow size-5 shrink-0" />
              </Link>
            </h3>
            <p className="text-body text-ink-secondary">{game.summary}</p>
            <ul aria-label={`${game.name} 分頁`} className="mt-auto flex flex-wrap gap-x-4 gap-y-2">
              {tabs.map((tab) => (
                <li key={tab.href}>
                  <Link
                    href={tab.href}
                    className="link-underline text-body text-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {tab.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </CardGrid>
  );
}
