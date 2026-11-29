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
}

export interface RaceEventDetail extends RaceEventSummary {
  profileName: string;
  rules: {
    params: ProfileParams;
    track: { folder: string; layout: string; name: string };
    cars: {
      carId: string;
      name: string;
      maxCount: number | null;
      bop: { ballastKg: number; restrictor: number } | null;
      /** Restricted: the allowed skins; else what may be picked beside 自選. Older events: none. */
      skins: RaceEventSkin[];
      skinsRestricted: boolean;
      /** The car's picture (its own, else its first skin with a preview); null = none. */
      pictureUrl: string | null;
      /** Sign-ups on this car, and whether this viewer may no longer pick it: both the backend's. */
      taken: number;
      full: boolean;
    }[];
    /** The chosen options' Chinese names, from the backend (one per weather). */
    labels: { abs: string; tc: string; grip: string; startRule: string; weathers: string[] };
  };
  /** `skin` null = 自選; `skinName` is what to show either way. */
  entries: { nickname: string; carId: string; carName: string; skin: string | null; skinName: string }[];
  results: {
    sessionType: "PRACTICE" | "QUALIFY" | "RACE";
    index: number;
    rows: {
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
    }[];
  }[];
  didNotStart: string[];
  /** The championship this event is a round of. */
  championship: { id: string; title: string; round: number } | null;
  /** The track in the content list, for 「本賽道計時排行」; null when it left the list. */
  trackId: string | null;
  viewer: {
    entry: { carId: string; skin: string | null } | null;
    canManage: boolean;
    /** The profile the rules came from; managers only, else null. */
    profileId: string | null;
    join: { address: string; httpPort: number; password: string; link: string } | null;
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
  }[];
  servers: { id: string; name: string; maxClients: number }[];
}

export type RaceEventActionState = {
  ok?: boolean;
  message?: string;
  fields?: Record<string, string>;
  values?: Record<string, string>;
};
