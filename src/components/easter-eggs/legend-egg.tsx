import { Trophy } from "lucide-react";
import { EggCard, EggEnding, EggOverlay, type FallSpot, fallStyle } from "./egg-parts";

const CONFETTI: readonly FallSpot[] = [
  { x: 5, delayMs: 300, durationMs: 2600, spinDeg: 540 },
  { x: 11, delayMs: 650, durationMs: 2200, spinDeg: -420 },
  { x: 17, delayMs: 400, durationMs: 2800, spinDeg: 360 },
  { x: 24, delayMs: 800, durationMs: 2400, spinDeg: -600 },
  { x: 30, delayMs: 350, durationMs: 2500, spinDeg: 480 },
  { x: 37, delayMs: 900, durationMs: 2300, spinDeg: -360 },
  { x: 43, delayMs: 450, durationMs: 2700, spinDeg: 600 },
  { x: 50, delayMs: 700, durationMs: 2400, spinDeg: -480 },
  { x: 56, delayMs: 300, durationMs: 2600, spinDeg: 420 },
  { x: 62, delayMs: 850, durationMs: 2200, spinDeg: -540 },
  { x: 68, delayMs: 500, durationMs: 2800, spinDeg: 360 },
  { x: 74, delayMs: 950, durationMs: 2300, spinDeg: -420 },
  { x: 80, delayMs: 400, durationMs: 2500, spinDeg: 600 },
  { x: 86, delayMs: 750, durationMs: 2400, spinDeg: -360 },
  { x: 91, delayMs: 550, durationMs: 2700, spinDeg: 480 },
  { x: 96, delayMs: 1000, durationMs: 2200, spinDeg: -600 },
];

/** 傳奇登場: a gold trophy pops up under falling confetti. */
export function LegendEgg() {
  return (
    <EggOverlay>
      {CONFETTI.map((spot, i) => (
        <span key={i} className="egg-piece egg-confetti" style={fallStyle(spot)} data-egg-piece />
      ))}
      <EggCard>
        <Trophy aria-hidden="true" className="egg-trophy size-16 text-gold" />
        <EggEnding delayMs={500}>你是傳奇！</EggEnding>
      </EggCard>
    </EggOverlay>
  );
}
