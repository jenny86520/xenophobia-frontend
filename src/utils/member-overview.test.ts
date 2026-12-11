import type { MemberPartySummary } from "@/types/member";
import type { MemberRaceEntry } from "@/types/race-event";
import {
  gapToTopText,
  myBoardText,
  overallGapText,
  overallText,
  placeText,
  upcomingItems,
  valueText,
} from "./member-overview";

const party = (id: string, startDate: string, startTime: string, upcoming = true): MemberPartySummary => ({
  id,
  title: id,
  startDate,
  startTime,
  endDate: "",
  endTime: "",
  status: "active",
  upcoming,
  registeredAt: "2026-11-01T00:00:00.000Z",
  subParties: [],
});
const race = (code: string, startsAt: string | null): MemberRaceEntry => ({
  eventId: code,
  code,
  title: code,
  kind: "race",
  status: "registering",
  startsAt,
  trackName: "Spa",
  car: { id: "c", name: "BMW M4" },
  skinName: null,
  party: null,
});
const order = (items: ReturnType<typeof upcomingItems>) =>
  items.map((item) => (item.kind === "party" ? item.party.id : item.entry.code));

describe("upcomingItems", () => {
  it("merges parties and races by start, Taiwan time", () => {
    const items = upcomingItems(
      [party("冬季聚會", "2026-11-22", "19:00")],
      // 11/20 20:00 and 11/22 20:00 in Taiwan.
      [race("R12", "2026-11-20T12:00:00.000Z"), race("R13", "2026-11-22T12:00:00.000Z")],
    );
    expect(order(items)).toEqual(["R12", "冬季聚會", "R13"]);
  });

  it("puts a date-only party after that day's timed ones, and undecided starts last", () => {
    const items = upcomingItems(
      [party("只有日期", "2026-11-22", ""), party("待定", "", "")],
      [race("R14", null), race("R12", "2026-11-22T15:00:00.000Z")],
    );
    expect(order(items)).toEqual(["R12", "只有日期", "R14", "待定"]);
  });

  it("leaves out parties the backend says are over, and those from an older backend", () => {
    const old = { ...party("舊後端", "2099-01-01", "") };
    delete old.upcoming;
    expect(order(upcomingItems([party("秋季聚會", "2026-10-01", "", false), old], []))).toEqual([]);
  });
});

describe("legends wording", () => {
  it("words places, values and the gap to the first 10", () => {
    expect(placeText(14)).toBe("第 14 名");
    expect(valueText(12, "次")).toBe("12 次");
    expect(gapToTopText(2, "場")).toBe("再 2 場進前 10");
    expect(gapToTopText(null, "場")).toBeUndefined();
  });

  it("words the overall place", () => {
    const base = { title: "傳奇總榜", points: 9 };
    expect(overallText({ ...base, rank: 12, gapToPrevious: 3 })).toBe("第 12 名・距上一名 3 分");
    expect(overallText({ ...base, rank: 1, gapToPrevious: null })).toBe("第 1 名");
    expect(overallText({ ...base, rank: null, points: 0, gapToPrevious: null })).toBe("尚未進總排行");
  });

  it("words the Legends page's own line under a board", () => {
    const board = {
      code: "scrim-matches",
      title: "內戰鐵人",
      metric: "參加內戰次數",
      unit: "場",
      countsTowardOverall: true,
    };
    expect(myBoardText({ ...board, rank: 14, value: 8, gapToTop: 2 })).toBe("你：第 14 名・8 場・再 2 場進前 10");
    expect(myBoardText({ ...board, rank: 4, value: 12, gapToTop: null })).toBe("你：第 4 名・12 場");
  });

  it("words the 我的排名 card's gap", () => {
    const base = { title: "傳奇總榜", points: 9 };
    expect(overallGapText({ ...base, rank: 12, gapToPrevious: 3 })).toBe("距上一名 3 分");
    expect(overallGapText({ ...base, rank: 1, gapToPrevious: null })).toBe("目前第一");
    expect(overallGapText({ ...base, rank: null, points: 0, gapToPrevious: null })).toBeUndefined();
  });
});
