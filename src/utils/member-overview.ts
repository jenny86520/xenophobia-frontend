import type { MemberLegendStanding } from "@/types/legends";
import type { MemberPartySummary } from "@/types/member";
import type { MemberRaceEntry } from "@/types/race-event";

/** One line of the overview's 接下來: a party or a race the member signed up for. */
export type UpcomingItem = { kind: "party"; party: MemberPartySummary } | { kind: "race"; entry: MemberRaceEntry };

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * When a line starts, as a number to sort by (Infinity when undecided). A party's date and time are
 * Taiwan wall-clock time, a date alone counting as that day's end (like the backend's 24:00); a race
 * starts at an instant. Which lines are listed is the backend's call; this only orders them.
 */
function startOf(item: UpcomingItem): number {
  if (item.kind === "race") return item.entry.startsAt ? Date.parse(item.entry.startsAt) : Infinity;
  const { startDate, startTime } = item.party;
  if (!startDate) return Infinity;
  if (!startTime) return Date.parse(`${startDate}T00:00:00+08:00`) + DAY_MS;
  return Date.parse(`${startDate}T${startTime}:00+08:00`);
}

const titleOf = (item: UpcomingItem) => (item.kind === "party" ? item.party.title : item.entry.title);

/** The upcoming parties (the backend's `upcoming`) and races together, soonest first, undecided last. */
export function upcomingItems(parties: MemberPartySummary[], races: MemberRaceEntry[]): UpcomingItem[] {
  const items: UpcomingItem[] = [
    ...parties.filter((party) => party.upcoming).map((party) => ({ kind: "party" as const, party })),
    ...races.map((entry) => ({ kind: "race" as const, entry })),
  ];
  return items.sort((a, b) => {
    const [sa, sb] = [startOf(a), startOf(b)];
    if (sa !== sb) return sa === Infinity ? 1 : sb === Infinity ? -1 : sa - sb;
    const [ta, tb] = [titleOf(a), titleOf(b)];
    return ta < tb ? -1 : ta > tb ? 1 : 0;
  });
}

/** 「第 14 名」. */
export const placeText = (rank: number) => `第 ${rank} 名`;

/** A value with its unit: 「12 次」. */
export const valueText = (value: number, unit: string) => `${value} ${unit}`;

/** 「再 2 場進前 10」 for a board place past 10th; nothing within the first 10. */
export function gapToTopText(gapToTop: number | null, unit: string): string | undefined {
  return gapToTop === null ? undefined : `再 ${gapToTop} ${unit}進前 10`;
}

/** The Legends page's own line under a board: 「你：第 14 名・8 場・再 2 場進前 10」 (no gap within the first 10). */
export function myBoardText(board: MemberLegendStanding["boards"][number]): string {
  const parts = [
    `你：${placeText(board.rank)}`,
    valueText(board.value, board.unit),
    gapToTopText(board.gapToTop, board.unit),
  ];
  return parts.filter(Boolean).join("・");
}

/** The 我的排名 card's second line: 「距上一名 3 分」, 「目前第一」, or nothing without an overall place. */
export function overallGapText(overall: NonNullable<MemberLegendStanding["overall"]>): string | undefined {
  if (overall.rank === null) return undefined;
  return overall.gapToPrevious === null ? "目前第一" : `距上一名 ${overall.gapToPrevious} 分`;
}

/** The overall line: 「第 12 名・距上一名 3 分」, 「第 1 名」, or 「尚未進總排行」. */
export function overallText(overall: NonNullable<MemberLegendStanding["overall"]>): string {
  if (overall.rank === null) return "尚未進總排行";
  const place = placeText(overall.rank);
  return overall.gapToPrevious === null ? place : `${place}・距上一名 ${overall.gapToPrevious} 分`;
}
