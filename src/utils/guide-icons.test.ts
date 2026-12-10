import { BookOpen, CalendarCheck, Car, Crosshair, Flag } from "lucide-react";
import { IceCreamIcon } from "@/components/brand/ice-cream-icon";
import { SteamIcon } from "@/components/player/steam-icon";
import { guideIcon } from "./guide-icons";

describe("guideIcon", () => {
  it("gives each fixed guide its own icon", () => {
    expect(guideIcon("checkin")).toBe(CalendarCheck);
    expect(guideIcon("ice-cream")).toBe(IceCreamIcon);
    expect(guideIcon("steam")).toBe(SteamIcon);
    expect(guideIcon("scrim-host")).toBe(Crosshair);
    expect(guideIcon("race-join")).toBe(Car);
    expect(guideIcon("race-host")).toBe(Flag);
  });

  it("gives free entries and unknown refs a book", () => {
    expect(guideIcon("2f6b0c1e-free")).toBe(BookOpen);
    expect(guideIcon("toString")).toBe(BookOpen);
  });
});
