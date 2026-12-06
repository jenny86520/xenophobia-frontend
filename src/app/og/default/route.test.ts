/**
 * @jest-environment node
 */
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GET } from "./route";

// ImageResponse loads its renderer with a dynamic ESM import Jest cannot run, so the test checks what
// the handler hands it; the PNG itself is checked after `npm run build` (tasks 2.2).
const imageResponse = jest.fn();
jest.mock("next/og", () => ({
  ImageResponse: class {
    constructor(element: ReactElement, options: unknown) {
      imageResponse(element, options);
    }
  },
}));

describe("GET /og/default", () => {
  it("draws the brand card at 1200×630 with the logo inlined", async () => {
    await GET();
    const [element, options] = imageResponse.mock.calls[0] as [ReactElement, unknown];
    expect(options).toEqual({ width: 1200, height: 630 });
    const markup = renderToStaticMarkup(element);
    expect(markup).toContain('src="data:image/png;base64,');
    expect(markup).toContain("Official Site");
    // The brand name, its originally uppercase letters (X, P, A) in signal red.
    expect(markup.replace(/<[^>]+>/g, "")).toContain("XenoPhobiAOfficial Site");
    expect(markup.match(/color:#fb2c36/g)).toHaveLength(3);
  });
});
