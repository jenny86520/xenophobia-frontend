import { render, screen } from "@testing-library/react";
import { CarThumb } from "./car-thumb";

describe("CarThumb", () => {
  it("shows the picture named after the car", () => {
    render(<CarThumb url="/media/images/bayro.jpg" alt="URD Bayro GT3" />);
    const img = screen.getByRole("img", { name: "URD Bayro GT3" });
    expect(img.tagName).toBe("IMG");
    expect(img).toHaveAttribute("src", expect.stringMatching(/\/media\/images\/bayro\.jpg$/));
    expect(img).toHaveAttribute("loading", "lazy");
  });

  it("without a picture stands in an icon still named after the car", () => {
    render(<CarThumb url={null} alt="Mazda MX-5 Cup" />);
    const placeholder = screen.getByRole("img", { name: "Mazda MX-5 Cup" });
    expect(placeholder.tagName).toBe("SPAN");
  });
});
