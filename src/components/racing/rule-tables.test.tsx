import { render, screen, within } from "@testing-library/react";
import type { RuleCar } from "@/types/race-event";
import { RuleCarsTable } from "./rule-tables";

const cars: RuleCar[] = [
  {
    carId: "bayro",
    name: "URD Bayro GT3",
    maxCount: 2,
    bop: { ballastKg: 30, restrictor: 5 },
    skins: [
      { folder: "xpa_red", name: "XPA 紅", imageUrl: "/media/images/red.jpg" },
      { folder: "xpa_plain", name: "XPA 素色", imageUrl: null },
    ],
    skinsRestricted: true,
    pictureUrl: "/media/images/bayro.jpg",
  },
  {
    carId: "mx5",
    name: "Mazda MX-5 Cup",
    maxCount: null,
    bop: null,
    skins: [{ folder: "blue", name: "藍", imageUrl: "/media/images/blue.jpg" }],
    skinsRestricted: false,
    pictureUrl: null,
  },
];

describe("RuleCarsTable", () => {
  it("puts each car's picture beside its name, or an icon named after it", () => {
    render(<RuleCarsTable cars={cars} />);
    const bayro = screen.getByRole("rowheader", { name: /URD Bayro GT3/ });
    expect(within(bayro).getByRole("img", { name: "URD Bayro GT3" })).toHaveAttribute(
      "src",
      expect.stringMatching(/bayro\.jpg$/),
    );
    const mx5 = screen.getByRole("rowheader", { name: /Mazda MX-5 Cup/ });
    expect(within(mx5).getByRole("img", { name: "Mazda MX-5 Cup" }).tagName).toBe("SPAN");
  });

  it("shows a restricted car's skins with their pictures and names, and 不限 otherwise", () => {
    render(<RuleCarsTable cars={cars} />);
    const [, bayroRow, mx5Row] = screen.getAllByRole("row");
    const skins = within(bayroRow).getByRole("list");
    expect(within(skins).getByRole("img", { name: "URD Bayro GT3・XPA 紅" })).toHaveAttribute(
      "src",
      expect.stringMatching(/red\.jpg$/),
    );
    expect(within(skins).getByText("XPA 素色")).toBeInTheDocument();
    expect(within(skins).getAllByRole("img")).toHaveLength(1);
    expect(within(mx5Row).getAllByRole("cell").at(-1)).toHaveTextContent(/^不限$/);
    expect(within(mx5Row).queryByRole("img", { name: /藍/ })).toBeNull();
  });
});
