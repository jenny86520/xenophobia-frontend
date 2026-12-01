import type { DriverLooks } from "./race-driver";
import type { DownloadView } from "./race-event";

/** The backend's lap leaderboards (spec race-leaderboards); places come computed, never SteamIDs. */
/** A board line is a driver row (spec race-driver-display) with the driver's looks. */
export interface LapBoardEntry extends DriverLooks {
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
  /** `download`: the track's download (url only for active members); null = stock, nothing to download. */
  track: { id: string; name: string; download: DownloadView | null };
  /** The viewer is not an active member, so `track.download.url` is null. */
  downloadLocked: boolean;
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
