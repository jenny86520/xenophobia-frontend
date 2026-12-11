import { render, screen } from "@testing-library/react";
import { MyBoardStanding, MyLegendStanding } from "./my-legend-standing";

const board = {
  code: "scrim-matches",
  title: "內戰鐵人",
  metric: "參加內戰次數",
  unit: "場",
  countsTowardOverall: true,
};

describe("MyLegendStanding", () => {
  it("shows the place, the points and the gap to the place above", () => {
    render(<MyLegendStanding overall={{ title: "傳奇總榜", rank: 12, points: 9, gapToPrevious: 3 }} />);
    const card = screen.getByRole("region", { name: "我的排名" });
    expect(card).toHaveTextContent("第 12 名");
    expect(card).toHaveTextContent("9 分");
    expect(card).toHaveTextContent("距上一名 3 分");
  });

  it("says 目前第一 for the first place", () => {
    render(<MyLegendStanding overall={{ title: "傳奇總榜", rank: 1, points: 30, gapToPrevious: null }} />);
    const card = screen.getByRole("region", { name: "我的排名" });
    expect(card).toHaveTextContent("第 1 名");
    expect(card).toHaveTextContent("目前第一");
    expect(card).not.toHaveTextContent("距上一名");
  });

  it("explains how to score without an overall place", () => {
    render(<MyLegendStanding overall={{ title: "傳奇總榜", rank: null, points: 0, gapToPrevious: null }} />);
    expect(screen.getByRole("region", { name: "我的排名" })).toHaveTextContent(
      "還沒有總積分：在計入總排行的排行榜進入前 10 名，就能得分。",
    );
  });
});

describe("MyBoardStanding", () => {
  it("adds the gap past the first 10 places", () => {
    render(<MyBoardStanding board={{ ...board, rank: 14, value: 8, gapToTop: 2 }} />);
    expect(screen.getByText("你：第 14 名・8 場・再 2 場進前 10")).toBeInTheDocument();
  });

  it("leaves the gap out within the first 10", () => {
    render(<MyBoardStanding board={{ ...board, rank: 4, value: 12, gapToTop: null }} />);
    expect(screen.getByText("你：第 4 名・12 場")).toBeInTheDocument();
  });
});
