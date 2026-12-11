import { Bomb, Trophy } from "lucide-react";
import { IceCreamIcon } from "@/components/brand/ice-cream-icon";
import type { EasterEgg } from "@/utils/konami";
import { EggOverlay } from "./egg-parts";

const ICONS = {
  defuse: <Bomb aria-hidden="true" className="size-10 text-signal" />,
  "ice-rain": <IceCreamIcon className="size-10 text-signal" />,
  legend: <Trophy aria-hidden="true" className="size-12 text-gold" />,
} as const;

/**
 * The egg with reduced motion (spec site-easter-eggs Konami 動畫的播放與無障礙): the same ending on a
 * card that never moves or scales; it still goes away by itself or with Esc.
 */
export function EggStaticCard({ egg }: { egg: EasterEgg }) {
  return (
    <EggOverlay>
      <div
        className="flex flex-col items-center gap-3 rounded-sm border border-signal bg-surface-elevated px-8 py-6 text-center shadow-2xl"
        data-egg-static
      >
        {ICONS[egg.id]}
        <p className="text-lead font-semibold text-ink">{egg.ending}</p>
      </div>
    </EggOverlay>
  );
}
