import { render, screen } from "@testing-library/react";
import { GuideHint } from "./guide-hint";

describe("GuideHint", () => {
  it("names the entry in its dialog and links to the guide", () => {
    render(<GuideHint id="sample-help" title="範例" text="詳細內容寫在使用手冊的「範例篇」。" />);
    expect(screen.getByText("詳細內容寫在使用手冊的「範例篇」。")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "前往使用手冊" })).toHaveAttribute("href", "/guide");
  });
});
