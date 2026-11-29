"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { formatTaipeiMonthDayTime } from "@/utils/datetime";
import { alertPop, POP_TITLE } from "./pop-alert";

/** How often the page asks for news while queued or answering a pop. */
export const QUEUE_REFRESH_MS = 3000;
export { POP_TITLE };

/**
 * The queue page's live part (spec scrim-matchmaking 成局通知): while the member is queued or a pop
 * waits, the page refreshes every 3 seconds (a refresh re-renders without remounting). When a pop
 * appears the tab title flashes, a beep sounds and, if allowed, a system notification shows; once
 * the match exists the page goes to it. Without JavaScript none of this runs and the page still
 * works on reload.
 */
export function QueueLive({
  active,
  popId,
  matchHref,
}: {
  active: boolean;
  /** The pop waiting for the member's answer, or null. */
  popId: string | null;
  /** The member's queue match, once made. */
  matchHref: string | null;
}) {
  const router = useRouter();
  const seenPop = useRef<string | null>(null);

  useEffect(() => {
    if (!active && !popId) return;
    const timer = window.setInterval(() => {
      if (popId || document.visibilityState === "visible") router.refresh();
    }, QUEUE_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [active, popId, router]);

  useEffect(() => {
    if (!popId || seenPop.current === popId) return;
    seenPop.current = popId;
    return alertPop();
  }, [popId]);

  useEffect(() => {
    if (matchHref) router.push(matchHref);
  }, [matchHref, router]);

  return null;
}

/** Seconds left to answer a pop: the deadline (Taiwan time) from the server, counted down after hydration. */
export function PopCountdown({ expiresAt }: { expiresAt: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 250);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);
  if (now === null) return <span data-pop-countdown>{formatTaipeiMonthDayTime(expiresAt)} 前</span>;
  const left = Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 1000));
  return (
    <span className="font-mono text-h3 text-ink tabular-nums" data-pop-countdown>
      {left}
      <span className="ml-1 text-body text-ink-secondary">秒</span>
    </span>
  );
}

const noSubscription = () => () => {};
const permissionNow = (): NotificationPermission | "unsupported" =>
  typeof Notification === "undefined" ? "unsupported" : Notification.permission;

/**
 * Asks once for permission to notify; shown only while the browser has not been asked. Rendered
 * after hydration, since the server cannot know.
 */
export function NotificationOptIn() {
  // The browser's answer once known (null on the server); a click asks and keeps the new answer.
  const current = useSyncExternalStore(noSubscription, permissionNow, () => null);
  const [asked, setAsked] = useState<NotificationPermission | null>(null);
  const state = asked ?? current;
  if (state === null || state === "unsupported") return null;
  if (state === "granted") return <p className="text-caption text-ink-secondary">成局時會跳出系統通知。</p>;
  if (state === "denied") {
    return <p className="text-caption text-ink-secondary">瀏覽器已封鎖通知；成局時分頁標題會閃爍並播放提示音。</p>;
  }
  return (
    <button
      type="button"
      onClick={() => void Notification.requestPermission().then(setAsked)}
      className="self-start rounded-sm border border-line-strong px-4 py-2 text-body text-ink hover:border-signal focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      開啟成局通知
    </button>
  );
}
