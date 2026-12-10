import { render, screen } from "@testing-library/react";
import { CardGrid } from "./card-grid";

describe("CardGrid", () => {
  it("is a list of one, two and three columns that takes extra classes", () => {
    render(
      <CardGrid aria-label="卡片" className="lg:grid-cols-2">
        <li>一</li>
        <li>二</li>
      </CardGrid>,
    );
    const list = screen.getByRole("list", { name: "卡片" });
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(list).toHaveClass("grid-cols-1", "md:grid-cols-2", "lg:grid-cols-2");
    expect(list).not.toHaveClass("lg:grid-cols-3");
  });
});
