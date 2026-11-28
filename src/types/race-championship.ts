/** The backend's racing championships (spec race-championships); standings come computed. */
export interface RaceChampionshipSummary {
  id: string;
  title: string;
  roundCount: number;
  finishedCount: number;
  leader: { nickname: string; total: number } | null;
  createdAt: string;
}

export interface RaceChampionshipRound {
  round: number;
  eventId: string;
  code: string;
  title: string;
  trackName: string;
  startsAt: string | null;
  status: string;
}

export interface RaceChampionshipStanding {
  place: number;
  nickname: string;
  total: number;
  /** Points per round in round order; null = no line there, or the round gave no points. */
  perRound: (number | null)[];
}

export interface RaceChampionshipDetail {
  id: string;
  title: string;
  description: string;
  rounds: RaceChampionshipRound[];
  standings: RaceChampionshipStanding[];
}
