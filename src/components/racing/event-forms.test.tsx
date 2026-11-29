import { render, screen, within } from "@testing-library/react";
import type { EntryCard } from "@/utils/race-event";
import { ENTRY_PICKER_ID, JoinRaceEventForm } from "./event-forms";

const cards: EntryCard[] = [
  {
    carId: "gt3",
    name: "URD Bayro GT3",
    count: "2 / 2",
    full: true,
    pictureUrl: null,
    options: [{ value: "gt3|xpa_red", label: "XPA 紅", imageUrl: "https://api/red.jpg" }],
  },
  {
    carId: "mx5",
    name: "Mazda MX-5 Cup",
    count: "1 人",
    full: false,
    pictureUrl: "https://api/mx5.jpg",
    options: [
      { value: "mx5|", label: "自選", imageUrl: null },
      { value: "mx5|xpa_black", label: "XPA 黑", imageUrl: "https://api/black.jpg" },
      { value: "mx5|bare", label: "無圖", imageUrl: null },
    ],
  },
];

const action = jest.fn(async () => ({}));
const picker = () => within(document.getElementById(ENTRY_PICKER_ID)!);

describe("JoinRaceEventForm", () => {
  it("opens the cars in a popover dialog from a button, with the submit inside it", () => {
    render(<JoinRaceEventForm action={action} cards={cards} current={null} />);
    const open = screen.getByRole("button", { name: "選擇車種與車漆報名" });
    expect(open).toHaveAttribute("popovertarget", ENTRY_PICKER_ID);
    expect(document.getElementById(ENTRY_PICKER_ID)).toHaveAttribute("popover", "auto");
    expect(picker().getByRole("button", { name: "報名", hidden: true })).toHaveAttribute("type", "submit");
    expect(screen.getByText("尚未報名")).toBeInTheDocument();
  });

  it("keeps a full car listed but not pickable, marked 已額滿", () => {
    render(<JoinRaceEventForm action={action} cards={cards} current={null} />);
    const gt3 = picker().getByRole("group", { name: "URD Bayro GT3", hidden: true });
    expect(gt3).toBeDisabled();
    expect(gt3.closest("[data-full]")).not.toBeNull();
    expect(picker().getByText("已額滿")).toBeInTheDocument();
    expect(picker().getByRole("group", { name: "Mazda MX-5 Cup", hidden: true })).toBeEnabled();
  });

  it("gives each skin preview its car and skin as alt text, the car picture its name, and none to 自選", () => {
    render(<JoinRaceEventForm action={action} cards={cards} current={null} />);
    expect(picker().getByRole("img", { name: "Mazda MX-5 Cup・XPA 黑", hidden: true })).toHaveAttribute(
      "src",
      "https://api/black.jpg",
    );
    expect(picker().getByRole("img", { name: "Mazda MX-5 Cup", hidden: true })).toHaveAttribute(
      "src",
      "https://api/mx5.jpg",
    );
    // A car without a picture shows its name in the picture area.
    expect(picker().getAllByText("URD Bayro GT3")).toHaveLength(2);
    const bare = picker().getByRole("radio", { name: "無圖", hidden: true }).closest(".skin-option")!;
    expect(bare.querySelector("img")).toBeNull();
    const own = picker().getByRole("radio", { name: "自選", hidden: true }).closest(".skin-option")!;
    expect(own.querySelector("img")).toBeNull();
  });

  it("preselects and names the viewer's sign-up", () => {
    render(<JoinRaceEventForm action={action} cards={cards} current="mx5|xpa_black" />);
    expect(picker().getByRole("radio", { name: "XPA 黑", hidden: true })).toBeChecked();
    expect(screen.getByText("Mazda MX-5 Cup・XPA 黑")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "更改車種與車漆" })).toBeInTheDocument();
    expect(picker().getByRole("button", { name: "更改", hidden: true })).toBeInTheDocument();
  });
});
