import { render, screen, within } from "@testing-library/react";
import { Start } from "./start";

describe("Start", () => {
  it("offers three ways in, each one link with a hidden icon", () => {
    render(<Start index={1} />);
    expect(screen.getByRole("heading", { level: 2, name: "從這裡開始" })).toBeInTheDocument();
    const links = within(screen.getByRole("list")).getAllByRole("link");
    expect(links.map((a) => [a.querySelector("h3")?.textContent, a.getAttribute("href")])).toEqual([
      ["加入內戰", "/games/cs2/queue"],
      ["社群活動", "/party"],
      ["點數商店", "/shop"],
    ]);
    for (const link of links) {
      expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      expect(link.querySelector("p")?.textContent).not.toBe("");
    }
  });
});
