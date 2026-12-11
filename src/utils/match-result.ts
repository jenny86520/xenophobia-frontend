/** What the member API says about a match's result. */
export type MatchResultFacts = {
  team?: "A" | "B" | null;
  scoreA?: number | null;
  scoreB?: number | null;
  winner?: "A" | "B" | null;
};

/**
 * A finished match's score from the member's side: their team's score first and 勝, 負 or 平手
 * ("13 : 8・勝"); without a team only the score ("13 : 8"); nothing before there is a score. Who won
 * is the backend's `winner`, only worded here.
 */
export function matchResultText({ team, scoreA, scoreB, winner }: MatchResultFacts): string | undefined {
  if (scoreA == null || scoreB == null) return undefined;
  if (!team) return `${scoreA} : ${scoreB}`;
  const [own, other] = team === "A" ? [scoreA, scoreB] : [scoreB, scoreA];
  const outcome = winner == null ? "平手" : winner === team ? "勝" : "負";
  return `${own} : ${other}・${outcome}`;
}
