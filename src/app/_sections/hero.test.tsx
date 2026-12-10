import { render, screen } from "@testing-library/react";
import type { TeamProfile } from "@/types/about";
import { Hero } from "./hero";

jest.mock("@/components/party/countdown", () => ({ Countdown: () => null }));

const profile = (name: string): TeamProfile => ({
  name,
  introduction: "",
  mission: "",
  tagline: "",
  brandStatement: "",
  foundedYear: 2020,
  primaryCtaLabel: "",
  primaryCtaUrl: "",
  secondaryCtaLabel: "",
  secondaryCtaUrl: "",
});

const wordmark = () => screen.getByRole("heading", { level: 1 });

describe("Hero wordmark", () => {
  it("passes the name's length to the size", () => {
    render(<Hero profile={profile("XenoPhobiA")} nextParty={null} />);
    expect(wordmark().style.getPropertyValue("--hero-chars")).toBe("10");
  });

  it("gives a longer name a smaller share of the width, with a floor, and lets it wrap", () => {
    render(<Hero profile={profile("Xenophobia Team")} nextParty={null} />);
    const heading = wordmark();
    expect(heading.style.getPropertyValue("--hero-chars")).toBe("15");
    // Sized by the column (cqi), not the viewport: up to ten characters 13.6cqi each; floors 2.5rem and 6rem from lg.
    expect(heading.className).toContain(
      "max-lg:text-[length:max(2.5rem,min(13rem,calc(136cqi/max(var(--hero-chars),10))))]",
    );
    expect(heading.className).toContain("lg:text-[length:max(6rem,min(13rem,calc(136cqi/max(var(--hero-chars),10))))]");
    // The query container is the wordmark's own wrapper, so other hero parts keep their breakpoints.
    expect(heading.parentElement).toHaveClass("@container");
    expect(heading.className).toContain("text-balance");
    expect(heading.className).not.toContain("whitespace-nowrap");
  });
});

describe("Hero buttons", () => {
  it("has no call-to-action buttons: the header above it and the closing section carry them", () => {
    render(
      <Hero
        profile={{
          ...profile("XenoPhobiA"),
          primaryCtaLabel: "Youtube",
          primaryCtaUrl: "https://www.youtube.com/@xpa_game",
          secondaryCtaLabel: "Party",
          secondaryCtaUrl: "/party",
        }}
        nextParty={null}
      />,
    );
    expect(screen.queryByRole("link", { name: /Youtube/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Party/ })).not.toBeInTheDocument();
    expect(document.querySelector('[data-placeholder$="-cta"]')).toBeNull();
  });
});
