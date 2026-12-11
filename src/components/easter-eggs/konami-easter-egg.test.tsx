import { act, fireEvent, render, screen } from "@testing-library/react";
import { EGG_DURATION_MS, KonamiEasterEgg } from "./konami-easter-egg";

const KEYS = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

function typeCode(target: Element = document.body) {
  for (const key of KEYS) fireEvent.keyDown(target, { key });
}

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = jest.fn().mockReturnValue({ matches: reduce }) as unknown as typeof window.matchMedia;
}

const overlays = (container: HTMLElement) => container.querySelectorAll("[data-easter-egg-overlay]");

describe("KonamiEasterEgg", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, "random").mockReturnValue(0.9); // 傳奇登場
    mockReducedMotion(false);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    window.matchMedia = originalMatchMedia;
  });

  it("plays an egg and announces it after the code", () => {
    const { container } = render(<KonamiEasterEgg />);
    expect(overlays(container)).toHaveLength(0);

    typeCode();

    expect(overlays(container)).toHaveLength(1);
    expect(container).toHaveTextContent("你是傳奇！");
    expect(screen.getByRole("status")).toHaveTextContent("彩蛋：傳奇登場");
  });

  it("ignores keys typed into a field", () => {
    const { container } = render(
      <>
        <input aria-label="搜尋" />
        <KonamiEasterEgg />
      </>,
    );

    typeCode(screen.getByRole("textbox", { name: "搜尋" }));

    expect(overlays(container)).toHaveLength(0);
  });

  it("goes away by itself", () => {
    const { container } = render(<KonamiEasterEgg />);
    typeCode();

    act(() => jest.advanceTimersByTime(EGG_DURATION_MS));

    expect(overlays(container)).toHaveLength(0);
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("ends at once on Esc", () => {
    const { container } = render(<KonamiEasterEgg />);
    typeCode();

    fireEvent.keyDown(document.body, { key: "Escape" });

    expect(overlays(container)).toHaveLength(0);
  });

  it("ignores the code while one is playing", () => {
    const { container } = render(<KonamiEasterEgg />);
    typeCode();
    typeCode();

    expect(overlays(container)).toHaveLength(1);
  });

  it("shows a still card with reduced motion", () => {
    mockReducedMotion(true);
    const { container } = render(<KonamiEasterEgg />);
    typeCode();

    expect(container.querySelector("[data-egg-static]")).toBeInTheDocument();
    expect(container.querySelector("[data-egg-piece]")).toBeNull();
  });

  it("stops listening once unmounted", () => {
    const remove = jest.spyOn(document, "removeEventListener");
    const { unmount } = render(<KonamiEasterEgg />);

    unmount();

    expect(remove).toHaveBeenCalledWith("keydown", expect.any(Function));
  });
});
