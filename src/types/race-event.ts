import type { DriverLooks } from "./race-driver";
import type { ProfileParams } from "./race-profile";

/** Racing events as the backend sends them (spec race-events). The site only shows them. */

export type RaceEventStatus =
  "registering" | "locked" | "scheduled" | "starting" | "running" | "finished" | "aborted" | "not_held";

export interface RaceEventSummary {
  id: string;
  code: string;
  title: string;
  kind: "race" | "timed";
  status: RaceEventStatus;
  trackName: string;
  serverName: string;
  hostName: string;
  entryCount: number;
  startsAt: string | null;
  endsAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  /** The games party it belongs to; a members-only one reads 會員限定派對 for visitors (the backend's). */
  party: { id: string; title: string } | null;
  /** The championship this event is a round of. */
  championship: { id: string; title: string; round: number } | null;
  /** The track's photo as listed now (spec race-events 賽事的賽道照片); null or missing (older backends) = none. */
  trackImageUrl?: string | null;
}

/** A car of an event's rules (or of a profile's preview). */
export interface RuleCar {
  carId: string;
  name: string;
  maxCount: number | null;
  bop: { ballastKg: number; restrictor: number } | null;
  /** Restricted: the allowed skins; else what may be picked beside 自選. Older events: none. */
  skins: RaceEventSkin[];
  skinsRestricted: boolean;
  /** The car's picture (its own, else its first skin with a preview); null = none. */
  pictureUrl: string | null;
}

/** An event's rules as the backend snapshots them; a profile's preview has the same shape. */
export interface RaceRules {
  params: ProfileParams;
  track: { folder: string; layout: string; name: string };
  cars: RuleCar[];
  /** The chosen options' Chinese names, from the backend (one per weather). */
  /** `bopTable`: the BOP table the cars were read from (跟著賽道, 通用組 or a track). */
  labels: { abs: string; tc: string; grip: string; startRule: string; weathers: string[]; bopTable?: string };
}

export interface RaceEventDetail extends RaceEventSummary {
  profileName: string;
  rules: RaceRules & {
    /** Sign-ups on each car, and whether this viewer may no longer pick it: both the backend's. */
    cars: (RuleCar & { taken: number; full: boolean })[];
  };
  /** `skin` null = 自選; `skinName` is what to show either way. Each a driver row with its looks. */
  entries: (DriverLooks & {
    /** The sign-up's id, for the host's assignment forms. */
    id: string;
    nickname: string;
    carId: string;
    carName: string;
    skin: string | null;
    skinName: string;
    /** The host assigned this car (spec race-events「名單標示主辦指定」). */
    assigned: boolean;
  })[];
  results: {
    sessionType: "PRACTICE" | "QUALIFY" | "RACE";
    index: number;
    rows: (DriverLooks & {
      rowId: string;
      /** The final place (race sessions after penalties). */
      position: number;
      name: string;
      carName: string;
      laps: number;
      totalTimeMs: number;
      bestLapMs: number | null;
      dsq: boolean;
      /** Every penalty on the line with its public reason; `label` is 「+5 秒」「扣 3 分」「DSQ」. */
      penalties: {
        id: string;
        kind: string;
        seconds: number | null;
        points: number | null;
        reason: string;
        label: string;
      }[];
    })[];
  }[];
  /**
   * A timed event's one table, every lap live or from a file (spec race-events 成績頁); null for race events,
   * whose `results` are per session. `position` and `bestLapMs` are null for a line with only cut laps.
   */
  timedStandings:
    | (DriverLooks & {
        position: number | null;
        name: string;
        carName: string;
        bestLapMs: number | null;
        laps: number;
      })[]
    | null;
  /** Signed-up members who did not drive the race, as driver rows (spec race-driver-display). */
  didNotStart: (DriverLooks & { nickname: string })[];
  /** The track in the content list, for 「本賽道計時排行」; null when it left the list. */
  trackId: string | null;
  /** 準備清單; null once the event is over. */
  downloads: EventDownloads | null;
  viewer: {
    entry: { carId: string; skin: string | null; assigned: boolean } | null;
    canManage: boolean;
    /** The profile the rules came from; managers only, else null. */
    profileId: string | null;
    join: { address: string; httpPort: number; password: string; link: string } | null;
    /** A signed-in member not on the event's party: sign up there first (the backend decides). */
    partyRequired: boolean;
  };
}

export interface RaceEventSkin {
  folder: string;
  name: string;
  imageUrl: string | null;
}

export interface RaceEventOptions {
  profiles: {
    id: string;
    name: string;
    visibility: "shared" | "private";
    trackName: string | null;
    timeAttack: boolean;
    preview: ProfilePreview;
  }[];
  servers: { id: string; name: string; maxClients: number; bookings: ServerBooking[] }[];
  /** Every games party an event may be put under, newest first. */
  parties: { id: string; title: string; startDate: string }[];
}

/** What a profile would open as now (spec race-events「開設賽事頁的設定檔預覽」); rules null = content missing. */
export interface ProfilePreview {
  rules: RaceRules | null;
  missing: { track: boolean; carCount: number };
}

/** An event holding time on a server; a race's end is the backend's estimate. */
export interface ServerBooking {
  eventId: string;
  code: string;
  title: string;
  startsAt: string;
  endsAt: string;
}

export type RaceEventActionState = {
  ok?: boolean;
  message?: string;
  fields?: Record<string, string>;
  values?: Record<string, string>;
};

/**
 * A download as the backend sends it: present = something to download, `url` only for an active member;
 * null = nothing to download (stock content, or no installer link).
 */
export interface DownloadView {
  url: string | null;
}

/** What to install for an event (準備清單); `locked` = the viewer is not an active member, so no `url`. */
export interface EventDownloads {
  locked: boolean;
  install: DownloadView | null;
  track: { name: string; download: DownloadView | null };
  cars: { carId: string; name: string; download: DownloadView | null }[];
}

/** One of the member's own race sign-ups that is not over (GET /api/member/race-entries). */
export type MemberRaceEntry = {
  eventId: string;
  code: string;
  title: string;
  kind: string;
  status: RaceEventStatus;
  startsAt: string | null;
  trackName: string;
  car: { id: string; name: string };
  /** null = the driver's own choice (自選). */
  skinName: string | null;
  party: { id: string; title: string } | null;
};
