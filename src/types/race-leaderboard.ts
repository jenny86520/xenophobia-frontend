/** The backend's lap leaderboards (spec race-leaderboards); places come computed, never SteamIDs. */
export interface LapBoardEntry {
  place: number;
  nickname: string;
  carFolder: string;
  carName: string;
  lapMs: number;
  lapAt: string | null;
  event: { id: string; code: string; title: string } | null;
  sessionType: string;
}

export interface LapBoard {
  track: { id: string; name: string };
  cars: { folder: string; name: string }[];
  entries: LapBoardEntry[];
  filtered: boolean;
}

export interface TrackSummary {
  id: string;
  name: string;
  record: { nickname: string; lapMs: number; carName: string } | null;
  lineCount: number;
}

/** One best lap of a member (「我的最佳圈」 and the friend page). */
export interface MemberBestLap {
  trackId: string;
  trackName: string;
  carFolder: string;
  carName: string;
  lapMs: number;
  place: number;
  lapAt: string | null;
}

export interface MemberRaceLaps {
  steamLinked: boolean;
  entries: MemberBestLap[];
}
