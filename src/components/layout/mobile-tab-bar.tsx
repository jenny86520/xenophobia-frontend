"use client";

import { House, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { PendingCount } from "@/components/brand/pending-count";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, type NavGroup, type NavLink } from "./nav-items";
import { isNavLinkCurrent } from "./nav-links";

const GAMES_MENU_ID = "tab-bar-games-menu";

/** The bar's items, taken from NAV_ITEMS: Home first, then everything but the Community group. */
const TAB_ITEMS: readonly (NavLink | NavGroup)[] = [
  { kind: "link", href: "/", label: "Home", lang: "en", icon: House },
  ...NAV_ITEMS.filter((item) => item.kind === "link" || item.id === "nav-games"),
];

const TAB_CLASSES =
  "tab-bar-item relative flex min-h-14 w-full flex-col items-center justify-center gap-1 px-1 text-caption text-ink-secondary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none data-current:text-ink";

function TabFace({ icon: Icon, label, after }: { icon: LucideIcon; label: string; after?: ReactNode }) {
  return (
    <>
      <span className="relative inline-flex">
        <Icon aria-hidden="true" className="size-5" />
        {after && <span className="absolute -top-2 left-3.5">{after}</span>}
      </span>
      <span lang="en">{label}</span>
    </>
  );
}

/**
 * The phone's bottom navigation (spec visual-design-system 手機底部導覽列): Home, Games, Party, Shop and Member
 * fixed at the bottom below 768px; the header's full-screen menu stays for Community. Games opens its games in a
 * native popover above the bar (no JavaScript needed). Space for the bar comes from `--tab-bar-space` in
 * globals.css, which the body and the other floating controls add.
 */
export function MobileTabBar({ memberIceCreams = 0 }: { memberIceCreams?: number }) {
  const pathname = usePathname() ?? "/";
  const isCurrent = (item: NavLink) => (item.href === "/" ? pathname === "/" : isNavLinkCurrent(pathname, item));
  // Choosing a game navigates without a reload, so the popover is closed by hand.
  const closeOnLink = (event: MouseEvent<HTMLUListElement>) => {
    if ((event.target as HTMLElement).closest("a")) event.currentTarget.hidePopover?.();
  };

  return (
    <nav aria-label="快捷導覽" className="tab-bar fixed inset-x-0 bottom-0 z-40 md:hidden">
      <ul className="grid grid-cols-5">
        {TAB_ITEMS.map((item) => {
          if (item.kind === "link") {
            const current = isCurrent(item);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  data-current={current || undefined}
                  className={TAB_CLASSES}
                >
                  <TabFace
                    icon={item.icon}
                    label={item.label}
                    after={item.count === "iceCreams" ? <PendingCount count={memberIceCreams} /> : undefined}
                  />
                </Link>
              </li>
            );
          }
          const current = item.items.some((game) => isNavLinkCurrent(pathname, game));
          return (
            <li key={item.id}>
              <button
                type="button"
                popoverTarget={GAMES_MENU_ID}
                data-current={current || undefined}
                className={cn(TAB_CLASSES, "cursor-pointer")}
              >
                <TabFace icon={item.icon} label={item.label} />
              </button>
              <ul id={GAMES_MENU_ID} popover="auto" className="tab-bar-menu" onClick={closeOnLink}>
                {item.items.map((game) => {
                  const gameCurrent = isNavLinkCurrent(pathname, game);
                  return (
                    <li key={game.href}>
                      <Link
                        href={game.href}
                        lang="en"
                        aria-current={gameCurrent ? "page" : undefined}
                        className="flex min-h-11 items-center gap-3 text-body text-ink-secondary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-[current=page]:text-ink"
                      >
                        <game.icon aria-hidden="true" className="size-5 shrink-0" />
                        {game.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
