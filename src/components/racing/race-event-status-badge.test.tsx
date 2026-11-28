import { render, screen } from "@testing-library/react";
import type { RaceEventStatus } from "@/types/race-event";
import { RaceEventStatusBadge } from "./race-event-status-badge";

describe("RaceEventStatusBadge", () => {
  it.each<[RaceEventStatus, string]>([
    ["registering", "報名中"],
    ["locked", "名單已鎖定"],
    ["scheduled", "即將開始"],
    ["starting", "開服中"],
    ["running", "進行中"],
    ["finished", "已完賽"],
    ["not_held", "未舉行"],
    ["aborted", "已中止"],
  ])("labels %s as %s with an icon", (status, text) => {
    const { container } = render(<RaceEventStatusBadge status={status} />);
    const badge = screen.getByText(text);
    expect(badge.closest("[data-status]")).toHaveAttribute("data-status", status);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[data-live-dot]") !== null).toBe(status === "running");
  });
});
