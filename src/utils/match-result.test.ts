import { matchResultText } from "./match-result";

describe("matchResultText", () => {
  it("puts the member's team first with the outcome", () => {
    expect(matchResultText({ team: "A", scoreA: 13, scoreB: 8, winner: "A" })).toBe("13 : 8・勝");
    expect(matchResultText({ team: "B", scoreA: 13, scoreB: 8, winner: "A" })).toBe("8 : 13・負");
    expect(matchResultText({ team: "B", scoreA: 8, scoreB: 13, winner: "B" })).toBe("13 : 8・勝");
  });

  it("calls an even score with no winner a draw", () => {
    expect(matchResultText({ team: "A", scoreA: 12, scoreB: 12, winner: null })).toBe("12 : 12・平手");
  });

  it("gives only the score without a team", () => {
    expect(matchResultText({ team: null, scoreA: 13, scoreB: 8, winner: "A" })).toBe("13 : 8");
  });

  it("says nothing before there is a score, or from an older backend", () => {
    expect(matchResultText({ team: "A", scoreA: null, scoreB: null, winner: null })).toBeUndefined();
    expect(matchResultText({ team: "A" })).toBeUndefined();
  });
});
