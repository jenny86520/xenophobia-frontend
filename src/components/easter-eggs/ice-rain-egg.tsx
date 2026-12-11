import { IceCreamIcon } from "@/components/brand/ice-cream-icon";
import { EggCard, EggEnding, EggOverlay, type FallSpot, fallStyle } from "./egg-parts";

const DROPS: readonly FallSpot[] = [
  { x: 6, delayMs: 0, spinDeg: 40 },
  { x: 18, delayMs: 350, spinDeg: -30 },
  { x: 29, delayMs: 120, spinDeg: 60 },
  { x: 41, delayMs: 600, spinDeg: -50 },
  { x: 52, delayMs: 220, spinDeg: 30 },
  { x: 63, delayMs: 480, spinDeg: -70 },
  { x: 74, delayMs: 80, spinDeg: 45 },
  { x: 85, delayMs: 700, spinDeg: -40 },
  { x: 93, delayMs: 300, spinDeg: 55 },
  { x: 12, delayMs: 900, spinDeg: -25 },
  { x: 47, delayMs: 1000, spinDeg: 35 },
  { x: 80, delayMs: 1100, spinDeg: -60 },
];

/** 冰炫風雨: cups falling from the top, then a reminder that they are not real. */
export function IceRainEgg() {
  return (
    <EggOverlay>
      {DROPS.map((spot, i) => (
        <span key={i} className="egg-piece text-ink" style={fallStyle(spot)} data-egg-piece>
          <IceCreamIcon className="size-10" />
        </span>
      ))}
      <EggCard>
        <IceCreamIcon className="size-10 text-signal" />
        <p className="text-h3 text-ink">天降冰炫風！</p>
        <EggEnding delayMs={1500}>這些冰炫風是假的，真的要去商店買</EggEnding>
      </EggCard>
    </EggOverlay>
  );
}
