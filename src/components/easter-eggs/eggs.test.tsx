import { render } from "@testing-library/react";
import { EASTER_EGGS } from "@/utils/konami";
import { DefuseEgg } from "./defuse-egg";
import { EggStaticCard } from "./egg-static-card";
import { IceRainEgg } from "./ice-rain-egg";
import { LegendEgg } from "./legend-egg";

describe("Konami animations", () => {
  it("defuse ends on DEFUSED", () => {
    const { container } = render(<DefuseEgg />);
    expect(container).toHaveTextContent("DEFUSED");
    expect(container).toHaveTextContent("反恐小組獲勝");
  });

  it("ice rain drops cups and says they are not real", () => {
    const { container } = render(<IceRainEgg />);
    expect(container.querySelectorAll("[data-egg-piece]").length).toBeGreaterThan(0);
    expect(container).toHaveTextContent("這些冰炫風是假的，真的要去商店買");
  });

  it("legend says you are a legend", () => {
    const { container } = render(<LegendEgg />);
    expect(container).toHaveTextContent("你是傳奇！");
  });

  it("keeps the overlay out of the accessibility tree", () => {
    const { container } = render(<LegendEgg />);
    expect(container.querySelector("[data-easter-egg-overlay]")).toHaveAttribute("aria-hidden", "true");
  });

  it.each(EASTER_EGGS)("the static card shows the $name ending without moving parts", (egg) => {
    const { container } = render(<EggStaticCard egg={egg} />);
    expect(container).toHaveTextContent(egg.ending);
    expect(container.querySelector("[data-egg-piece]")).toBeNull();
  });
});
