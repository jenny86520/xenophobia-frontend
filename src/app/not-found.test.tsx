import { render, screen } from "@testing-library/react";
import NotFound from "./not-found";

describe("site-wide 404", () => {
  it("shows the bomb line and the ways back home and to the parties", () => {
    render(<NotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "Bomb has been planted." })).toBeInTheDocument();
    expect(screen.getByText(/你要找的頁面不存在/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /回首頁/ })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "看看派對" })).toHaveAttribute("href", "/party");
  });
});
