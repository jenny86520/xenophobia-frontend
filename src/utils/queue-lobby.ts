import type { LobbyServers } from "@/types/queue";

/** Seats in one match. */
export const LOBBY_SEATS = 10;

/** The servers' state in words (spec scrim-matchmaking 排隊頁); the backend decided the state. */
export function serverStatusText(servers: LobbyServers): string {
  switch (servers.state) {
    case "available":
      return `可以開局・可開 ${servers.available} 場`;
    case "busy":
      return "伺服器都在使用中";
    case "down":
      return "內戰伺服器維修中";
    default:
      return "尚未設定內戰伺服器";
  }
}

/** 「還差 N 人成局」, or 「人數已夠，等待成局」 at 0. */
export function neededText(needed: number): string {
  return needed > 0 ? `還差 ${needed} 人成局` : "人數已夠，等待成局";
}

/** How many of the ten seats light up: the backend's `needed` drawn, kept within 0–10. */
export function seatsFilled(needed: number): number {
  return LOBBY_SEATS - Math.min(LOBBY_SEATS, Math.max(0, needed));
}
