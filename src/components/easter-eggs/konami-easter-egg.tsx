"use client";

import { useEffect, useRef, useState } from "react";
import { type EasterEgg, isKonami, pickEgg, pushKey } from "@/utils/konami";
import { DefuseEgg } from "./defuse-egg";
import { EggStaticCard } from "./egg-static-card";
import { IceRainEgg } from "./ice-rain-egg";
import { LegendEgg } from "./legend-egg";

/** How long an egg stays on screen (spec: gone within 5 seconds). */
export const EGG_DURATION_MS = 4000;

const ANIMATIONS = {
  defuse: DefuseEgg,
  "ice-rain": IceRainEgg,
  legend: LegendEgg,
} as const;

type Playing = { egg: EasterEgg; still: boolean };

/** Typing into a field never counts towards the code. */
function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The home page's Konami code (spec site-easter-eggs 首頁的 Konami code): ↑↑↓↓←→←→BA plays one of
 * three animations at random over the page for four seconds (Esc ends it). With reduced motion it is
 * a still card. Only the home page mounts it, so nothing happens anywhere else.
 */
export function KonamiEasterEgg() {
  const [playing, setPlaying] = useState<Playing | null>(null);
  const history = useRef<string[]>([]);
  const playingRef = useRef(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (playingRef.current) {
        if (event.key === "Escape") setPlaying(null);
        return;
      }
      if (event.ctrlKey || event.altKey || event.metaKey || isTypingTarget(event.target)) return;
      history.current = pushKey(history.current, event.key);
      if (!isKonami(history.current)) return;
      history.current = [];
      setPlaying({ egg: pickEgg(), still: prefersReducedMotion() });
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    playingRef.current = playing !== null;
    if (!playing) return;
    const timer = window.setTimeout(() => setPlaying(null), EGG_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [playing]);

  const Animation = playing && !playing.still ? ANIMATIONS[playing.egg.id] : null;
  return (
    <>
      <p role="status" className="sr-only">
        {playing ? `彩蛋：${playing.egg.name}` : ""}
      </p>
      {playing && (Animation ? <Animation /> : <EggStaticCard egg={playing.egg} />)}
    </>
  );
}
