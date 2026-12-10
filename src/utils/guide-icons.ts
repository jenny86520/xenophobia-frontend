import type { ComponentType } from "react";
import { BookOpen, CalendarCheck, Car, Crosshair, Flag } from "lucide-react";
import { IceCreamIcon } from "@/components/brand/ice-cream-icon";
import { SteamIcon } from "@/components/player/steam-icon";

type GuideIcon = ComponentType<{ className?: string }>;

/** Each fixed guide's icon on /guide, keyed by its slot (presentation only; spec member-guides). */
const SLOT_ICONS: Record<string, GuideIcon> = {
  checkin: CalendarCheck,
  "ice-cream": IceCreamIcon,
  steam: SteamIcon,
  "scrim-host": Crosshair,
  "race-join": Car,
  "race-host": Flag,
};

/** The icon for a guide card: its slot's, else (a free entry or a slot added later) a book. */
export function guideIcon(ref: string): GuideIcon {
  return Object.hasOwn(SLOT_ICONS, ref) ? SLOT_ICONS[ref] : BookOpen;
}
