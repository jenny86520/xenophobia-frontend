import { Bomb } from "lucide-react";
import { EggCard, EggEnding, EggOverlay } from "./egg-parts";

/** 下包拆彈: BOMB PLANTED, a DEFUSING bar filling up, then DEFUSED. */
export function DefuseEgg() {
  return (
    <EggOverlay>
      <EggCard className="w-[min(22rem,90vw)]">
        <Bomb aria-hidden="true" className="size-10 text-signal" />
        <p lang="en" className="font-mono text-caption tracking-[0.3em] text-signal">
          BOMB PLANTED
        </p>
        <div className="h-2 w-full overflow-clip rounded-full bg-line-subtle">
          <div className="egg-defuse-bar h-full w-full bg-signal" />
        </div>
        <p lang="en" className="grid font-mono text-h3 text-ink">
          <span className="egg-defuse-progress [grid-area:1/1]">DEFUSING…</span>
          <span className="egg-defuse-done [grid-area:1/1]">DEFUSED</span>
        </p>
        <EggEnding delayMs={2900}>反恐小組獲勝</EggEnding>
      </EggCard>
    </EggOverlay>
  );
}
