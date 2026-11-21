"use client";

import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { formatCount, MetaLabel } from "@/components/brand/meta-label";
import { Placeholder } from "@/components/brand/placeholder";
import { TextLink } from "@/components/brand/text-link";
import type { Game } from "@/types/about";
import { GameHighlightPlayer } from "./game-highlight-player";
import { GameVideoControls } from "./game-video-controls";
import { gamePageOf } from "@/utils/game-pages";
import { videoTitle } from "@/utils/video-title";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(REDUCED_MOTION).matches
    : false;
}

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener?.("change", onChange);
  return () => query.removeEventListener?.("change", onChange);
}

const noSubscription = () => () => {};

/** Keys that move focus between panel buttons, mapped to the target index. */
function targetIndex(key: string, index: number, total: number): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return Math.min(total - 1, index + 1);
    case "ArrowLeft":
    case "ArrowUp":
      return Math.max(0, index - 1);
    case "Home":
      return 0;
    case "End":
      return total - 1;
    default:
      return null;
  }
}

/**
 * Expanding games carousel (visual-design-system「遊戲輪播」): every game is a panel,
 * exactly one is expanded. Panels sit side by side from 768px (the expanded one takes
 * the width) and stack below it (layout in globals.css `.game-panels`); switching is
 * instant, with no transition. The first panel is expanded in
 * the server HTML, so it is open without JavaScript too. Collapsed bodies are `inert`.
 * Only the expanded panel mounts a player, and only after hydration, so autoplay can
 * respect prefers-reduced-motion. It never switches games by itself. Inside the expanded game it
 * plays the featured videos in order, once: an ended video moves to the next and the last one
 * stays at its end; previous/next (wrapping around) and numbered buttons switch by hand. A YouTube
 * video shows only its thumbnail and a play button until the visitor presses play in that game;
 * after that the game's YouTube videos load their player directly. Expanding another game asks
 * again, so an idle home page never keeps loading YouTube embeds.
 */
export function GameCarousel({ games }: { games: Game[] }) {
  const [active, setActive] = useState(0);
  // Index into the expanded game's videos; every newly expanded game starts at its first.
  const [activeVideo, setActiveVideo] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  // The visitor pressed play on a YouTube video in the expanded game.
  const [youtubeOptIn, setYoutubeOptIn] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const total = games.length;
  // False on the server and during hydration, so the player (and any autoplay) only
  // appears once the client knows the visitor's motion preference.
  const mounted = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);

  function expand(index: number) {
    if (index === active) return;
    setActive(index);
    setActiveVideo(0);
    setYoutubeOptIn(false);
    setAnnouncement(`${games[index].name}（第 ${index + 1} 個，共 ${total} 個）`);
  }

  /** Manual switch: announced politely, unlike the automatic move after a video ends. */
  function selectVideo(index: number) {
    const videos = games[active].videos;
    setActiveVideo(index);
    setAnnouncement(`第 ${index + 1} 部，共 ${videos.length} 部：${videoTitle(videos[index])}`);
  }

  /** Automatic move after a video ends: one round only, the last video stays at its end. */
  function playNext() {
    const total = games[active].videos.length;
    setActiveVideo((index) => (index + 1 < total ? index + 1 : index));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const target = targetIndex(event.key, index, total);
    if (target === null) return;
    event.preventDefault();
    buttons.current[target]?.focus();
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label="遊戲項目輪播">
      <div className="game-panels">
        {games.map((game, index) => {
          const expanded = index === active;
          const videos = game.videos;
          const videoIndex = expanded ? activeVideo : 0;
          const video = videos[videoIndex] ?? null;
          const buttonId = `${baseId}-button-${index}`;
          const bodyId = `${baseId}-body-${index}`;
          return (
            <div
              key={game.id}
              className="game-panel"
              data-expanded={expanded}
              role="group"
              aria-roledescription="slide"
              aria-label={`第 ${index + 1} 個，共 ${total} 個：${game.name}`}
            >
              <h3 className="game-panel-heading">
                <button
                  ref={(element) => {
                    buttons.current[index] = element;
                  }}
                  id={buttonId}
                  type="button"
                  className="game-panel-button"
                  aria-expanded={expanded}
                  aria-controls={bodyId}
                  onClick={() => expand(index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  <span className="font-mono text-meta text-signal">{formatCount(index + 1)}</span>
                  <span className="game-panel-name font-heading text-h3 text-ink">{game.name}</span>
                </button>
              </h3>
              <div id={bodyId} role="region" aria-labelledby={buttonId} className="game-panel-body" inert={!expanded}>
                <div className="game-panel-inner">
                  <div className="flex flex-col gap-4 pb-6">
                    <div className="relative aspect-video overflow-hidden bg-surface">
                      {video && expanded && mounted ? (
                        <GameHighlightPlayer
                          key={video.id}
                          gameName={game.name}
                          video={video}
                          autoplay={!reducedMotion}
                          youtubeOptIn={youtubeOptIn}
                          onRequestPlay={() => setYoutubeOptIn(true)}
                          onEnded={playNext}
                        />
                      ) : video ? (
                        <div className="absolute inset-0 flex flex-col items-start justify-end gap-2 border border-line p-5">
                          <MetaLabel className="text-ink-secondary">▶ Highlight</MetaLabel>
                          <span className="text-body text-ink">{videoTitle(video)}</span>
                        </div>
                      ) : (
                        <Placeholder
                          name={`game.${game.id}.video`}
                          label="最新 highlight 影片"
                          className="absolute inset-0"
                        />
                      )}
                    </div>
                    {expanded && mounted && videos.length > 1 && (
                      <GameVideoControls videos={videos} active={videoIndex} onSelect={selectVideo} />
                    )}
                    <p className="max-w-[60ch] text-body text-ink-secondary">
                      {game.summary || <Placeholder name={`game.${game.id}.summary`} label="遊戲短述" inline />}
                    </p>
                    <GamePageLink code={game.pageCode} />
                    {video && (
                      <MetaLabel>
                        {videos.length > 1 && `${videoIndex + 1} / ${videos.length} · `}
                        {videoTitle(video)} · {video.recordedOn}
                      </MetaLabel>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

/** The game's own pages, where the Games nav item also goes; nothing for a game without one. */
function GamePageLink({ code }: { code: string | null | undefined }) {
  const page = gamePageOf(code);
  if (!page) return null;
  return (
    <p>
      <TextLink href={page.href} className="text-body">
        <span lang="en">{page.name}</span> {page.linkLabel}
      </TextLink>
    </p>
  );
}
