import { fireEvent, render, screen } from "@testing-library/react";
import { PaletteAction } from "./palette-forms";

jest.mock("@/app/member/actions", () => ({}));

describe("PaletteAction", () => {
  it("clears its answer when another palette tab is chosen, and shows the next answer again", async () => {
    const apply = jest
      .fn()
      .mockResolvedValueOnce({ ok: true, message: "已換回原色" })
      .mockResolvedValueOnce({ ok: true, message: "已換回原色" });
    render(
      <div className="pick-scope">
        <input type="radio" name="tab" data-pick-input="0" aria-label="原色" defaultChecked />
        <input type="radio" name="tab" data-pick-input="1" aria-label="冰藍" />
        <PaletteAction
          apply={apply}
          dialogId="buy-palette-x"
          itemName="派對常客"
          paletteName="原色"
          price={null}
          owned
          current={false}
        />
      </div>,
    );

    fireEvent.click(screen.getByRole("button", { name: "套用" }));
    expect(await screen.findByText("已換回原色")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "冰藍" }));
    expect(screen.queryByText("已換回原色")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "原色" }));
    fireEvent.click(screen.getByRole("button", { name: "套用" }));
    expect(await screen.findByText("已換回原色")).toBeInTheDocument();
  });
});
