import { render } from "@testing-library/react";
import { HelmetIcon } from "./helmet-icon";

const look = (template: string, params: Record<string, string | boolean | null>) => ({
  template,
  params,
  imageUrl: null,
});

const layers = (container: HTMLElement) =>
  [...container.querySelectorAll("[data-helmet-layer]")].map((el) => el.getAttribute("data-helmet-layer"));

describe("HelmetIcon", () => {
  it("draws the plain line helmet without a look, hidden from assistive tech", () => {
    const { container } = render(<HelmetIcon />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).not.toHaveAttribute("data-helmet");
    expect(layers(container)).toEqual([]);
    expect(svg.getAttribute("style")).toBeNull();
  });

  it("gives each template its own fill layers", () => {
    const solid = render(
      <HelmetIcon
        look={look("helmet.solid", { lineColor: "#f4f4f5", shellColor: "#c62a2f", visorColor: "#1f2937" })}
      />,
    );
    expect(layers(solid.container)).toEqual(["shell", "visor"]);

    const stripe = render(
      <HelmetIcon
        look={look("helmet.stripe", {
          lineColor: "#f4f4f5",
          shellColor: "#1d3557",
          stripeColor: "#e63946",
          visorColor: "#0f172a",
          stripeStyle: "double",
        })}
      />,
    );
    expect(layers(stripe.container)).toEqual(["shell", "stripe", "visor"]);
    const stripes = stripe.container.querySelector('[data-helmet-layer="stripe"]')!;
    expect(stripes).toHaveAttribute("data-stripe-style", "double");
    expect(stripes.querySelectorAll("path")).toHaveLength(2);

    const split = render(
      <HelmetIcon
        look={look("helmet.split", {
          lineColor: "#f4f4f5",
          topColor: "#e63946",
          bottomColor: "#1d3557",
          visorColor: "#111827",
        })}
      />,
    );
    expect(layers(split.container)).toEqual(["bottom", "top", "visor"]);

    const pattern = render(
      <HelmetIcon
        look={look("helmet.pattern", {
          lineColor: "#f4f4f5",
          shellColor: "#1f1f23",
          patternColor: "#f4f4f5",
          visorColor: "#3b82f6",
          pattern: "checker",
        })}
      />,
    );
    expect(layers(pattern.container)).toEqual(["shell", "pattern", "visor"]);
    const flag = pattern.container.querySelector('[data-helmet-layer="pattern"]')!;
    expect(flag).toHaveAttribute("data-pattern", "checker");
    expect(flag.querySelectorAll("rect")).toHaveLength(3);
  });

  it("sets colours only as --helmet-* variables and drops anything that is not #rrggbb", () => {
    const { container } = render(
      <HelmetIcon
        look={look("helmet.solid", {
          lineColor: "#f4f4f5",
          shellColor: "red; background: url(x)",
          visorColor: "#1f2937",
        })}
      />,
    );
    const style = container.querySelector("svg")!.getAttribute("style") ?? "";
    expect(style).toContain("--helmet-visor: #1f2937");
    expect(style).toContain("color: rgb(244, 244, 245)");
    expect(style).not.toContain("--helmet-shell");
    expect(style).not.toContain("url");
  });

  it("falls back to the plain helmet for an unknown template", () => {
    const { container } = render(<HelmetIcon look={look("helmet.neon", { shellColor: "#ff0000" })} />);
    expect(layers(container)).toEqual([]);
    expect(container.querySelector("svg")).not.toHaveAttribute("data-helmet");
  });

  it("clips the fills to the shell and adds the vents and streamline only at avatar size", () => {
    const solid = look("helmet.solid", { lineColor: "#f4f4f5", shellColor: "#c62a2f" });
    const flag = look("helmet.pattern", { lineColor: "#f4f4f5", pattern: "checker" });
    const small = render(<HelmetIcon look={solid} size={24} />).container;
    const clip = small.querySelector("clipPath")!;
    expect(small.querySelector("g[clip-path]")).toHaveAttribute("clip-path", `url(#${clip.id})`);
    expect(small.querySelector("[data-helmet-streamline]")).toBeNull();
    expect(
      render(<HelmetIcon look={solid} size={80} />).container.querySelector("[data-helmet-streamline]"),
    ).not.toBeNull();
    // The chequered flag sits where the streamline would run.
    expect(render(<HelmetIcon look={flag} size={80} />).container.querySelector("[data-helmet-streamline]")).toBeNull();
  });

  it("keeps the outline thin at avatar size", () => {
    const small = render(<HelmetIcon size={24} />);
    const big = render(<HelmetIcon size={80} />);
    const outline = (c: HTMLElement) => c.querySelector("[data-helmet-outline]")!;
    expect(outline(small.container)).toHaveAttribute("stroke-width", "2");
    expect(outline(big.container)).toHaveAttribute("stroke-width", "2.5");
    expect(outline(big.container).querySelector("path")).toHaveAttribute("vector-effect", "non-scaling-stroke");
    expect(big.container.querySelector("svg")).toHaveAttribute("width", "80");
  });
});
