import type { RaceEventStatus } from "@/types/race-event";

/** Words only: every rule (who may join, when it starts) is the backend's. */
export const RACE_EVENT_STATUS_TEXT: Record<RaceEventStatus, string> = {
  registering: "報名中",
  locked: "名單已鎖定",
  scheduled: "即將開始",
  starting: "開服中",
  running: "進行中",
  finished: "已完賽",
  aborted: "已中止",
  not_held: "未舉行",
};

export const SESSION_TEXT: Record<string, string> = { PRACTICE: "練習", QUALIFY: "排位", RACE: "正賽" };

/** The list's sections, in order (spec race-events「Assetto Corsa 遊戲頁」). */
export const EVENT_SECTIONS: { title: string; statuses: RaceEventStatus[] }[] = [
  { title: "進行中", statuses: ["running", "starting"] },
  { title: "報名中", statuses: ["registering", "locked"] },
  { title: "即將開始", statuses: ["scheduled"] },
  { title: "最近完賽", statuses: ["finished", "not_held", "aborted"] },
];

/** 1:23.456 (minutes, seconds, milliseconds); 「—」 for none. */
export function lapTime(ms: number | null): string {
  if (ms === null || ms <= 0) return "—";
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  const millis = ms % 1000;
  return `${minutes}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
}

/** Whether the page should keep refreshing itself (the server is on its way or running). */
export function isLive(status: RaceEventStatus): boolean {
  return status === "starting" || status === "running";
}

/** An instant as a datetime-local value in Taiwan time ("2026-11-20T21:30"). */
export function toTaipeiLocal(iso: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(iso))
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}
