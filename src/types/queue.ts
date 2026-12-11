/** The matchmaking queue, as /api/member/queue and /api/queue return it (spec scrim-matchmaking). */

/** Why the member may or may not queue (the backend decides). */
export type QueueAccess = "allowed" | "paused" | "denied" | "no-steam";

export type QueuePerson = { memberId: string; nickname: string };

/** The scrim servers as the lobby shows them (the backend decides; never a server's name). */
export type LobbyServers = { state: "none" | "down" | "busy" | "available"; available: number };

/** What the lobby's top shows to everyone: missing from an older backend. */
export type LobbyFacts = {
  /** Players the next match still needs, 0–10 (the backend applies the pop rules). */
  needed?: number;
  servers?: LobbyServers;
};

export type QueueView = LobbyFacts & {
  enabled: boolean;
  access: QueueAccess;
  /** Everyone in the pool, as counts only. */
  pool: { players: number; parties: number };
  /** Queued, but no free scrim server for another match right now. */
  waitingForServer: boolean;
  /** Every scrim server's last health check failed (the backend decides): matches wait for a repair. */
  serversDown: boolean;
  party: {
    id: string;
    isLeader: boolean;
    members: (QueuePerson & { isLeader: boolean })[];
    queuedAt: string | null;
    invites: { id: string; to: QueuePerson }[];
  } | null;
  invites: { id: string; partyId: string; from: QueuePerson; size: number }[];
  pop: {
    id: string;
    expiresAt: string;
    accepted: boolean;
    seats: { nickname: string; accepted: boolean }[];
  } | null;
  /** The member's queue match that is not over yet. */
  match: { id: string; title: string } | null;
  friends: QueuePerson[];
};

export type PublicQueue = LobbyFacts & { enabled: boolean; players: number };

/** /api/member/queue/status: only what the floating notice shows (spec scrim-matchmaking 排隊狀態查詢). */
export type QueueStatus =
  | { state: "idle" }
  | { state: "queued"; queuedAt: string; waitingForServer: boolean }
  | { state: "pop"; expiresAt: string; accepted: boolean }
  | { state: "match"; match: { id: string; title: string } };
