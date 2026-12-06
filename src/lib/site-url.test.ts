import { LOCAL_SITE_URL, siteUrl } from "./site-url";

describe("siteUrl", () => {
  it("uses SITE_URL without a trailing slash", () => {
    expect(siteUrl({ SITE_URL: "https://xenophobia-official.com/" })).toBe("https://xenophobia-official.com");
  });

  it("falls back to local development when unset or blank", () => {
    expect(siteUrl({})).toBe(LOCAL_SITE_URL);
    expect(siteUrl({ SITE_URL: "  " })).toBe(LOCAL_SITE_URL);
  });
});
