import type { RaceEventDetail, RaceEventStatus } from "@/types/race-event";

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

type Rules = RaceEventDetail["rules"];

const yesNo = (value: boolean, yes: string, no: string) => (value ? yes : no);

/** 「練習 10 分鐘・排位 15 分鐘・正賽 12 圈・第二場正賽（前 8 名反轉）」 */
export function sessionsText(sessions: Rules["params"]["sessions"]): string {
  return [
    sessions.practice && `練習 ${sessions.practice.minutes} 分鐘`,
    sessions.qualify && `排位 ${sessions.qualify.minutes} 分鐘`,
    sessions.race && (sessions.race.laps ? `正賽 ${sessions.race.laps} 圈` : `正賽 ${sessions.race.minutes} 分鐘`),
    sessions.secondRace &&
      `第二場正賽（${sessions.secondRace.reversedPositions === -1 ? "全部" : `前 ${sessions.secondRace.reversedPositions} 名`}反轉）`,
  ]
    .filter(Boolean)
    .join("・");
}

/**
 * The event's rules as table rows (spec race-events「成績頁」), in reading order. Wording only: the values and
 * the options' names come from the backend's snapshot and labels.
 */
export function ruleRows(rules: Rules, profileName: string): { label: string; value: string }[] {
  const { params, labels } = rules;
  const weather = params.weather
    .map((item, index) => `${labels.weathers[index] ?? item.graphics} ${item.ambientC}°C`)
    .join("、");
  const penalties = [
    yesNo(params.penalties.kick, "可以踢人", "不踢人"),
    yesNo(params.penalties.money, "金錢系統開啟", "金錢系統關閉"),
  ].join("・");
  const points = params.points
    ? `${params.points.table.join(", ")}${params.points.poleBonus ? `（桿位 +${params.points.poleBonus}）` : ""}`
    : "不計分";
  return [
    { label: "賽道", value: rules.track.name },
    { label: "節次", value: sessionsText(params.sessions) },
    { label: "ABS", value: labels.abs },
    { label: "循跡控制", value: labels.tc },
    { label: "車身穩定", value: yesNo(params.assists.stability, "允許", "禁用") },
    { label: "自動離合", value: yesNo(params.assists.autoClutch, "允許", "禁用") },
    { label: "輪胎預熱", value: yesNo(params.assists.tyreBlankets, "有", "沒有") },
    { label: "損壞", value: `${params.damagePercent}%` },
    { label: "輪胎耗損", value: `${params.tyreWearPercent}%` },
    { label: "油耗", value: `${params.fuelPercent}%` },
    { label: "抓地力", value: labels.grip },
    { label: "天氣", value: weather },
    { label: "遊戲時間", value: `${params.timeOfDay}（${params.timeMultiplier} 倍速）` },
    { label: "起步規則", value: labels.startRule },
    { label: "可出界輪數", value: `${params.allowedTyresOut} 輪` },
    { label: "判罰外掛", value: penalties },
    { label: "積分", value: points },
    { label: "設定檔", value: profileName },
  ];
}

/** A car's BOP cell texts; none = written as such, never 0 kg. */
export function bopCells(bop: Rules["cars"][number]["bop"]): { ballast: string; restrictor: string } {
  return bop
    ? { ballast: `${bop.ballastKg} kg`, restrictor: `${bop.restrictor}%` }
    : { ballast: "沒有 BOP", restrictor: "—" };
}

/** Statuses the backend accepts a reapplied profile in (shown only; the backend decides). */
export const REAPPLY_STATUSES: RaceEventStatus[] = ["registering", "locked", "scheduled"];
