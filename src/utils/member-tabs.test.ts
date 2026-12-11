import { collectionTabHref, memberTabHref, parseCollectionKind, parseMemberTab, pointsTabHref } from "./member-tabs";

describe("parseMemberTab", () => {
  it("reads a known tab and falls back to the overview", () => {
    expect(parseMemberTab("videos")).toBe("videos");
    expect(parseMemberTab("profile")).toBe("profile");
    expect(parseMemberTab("parties")).toBe("parties");
    // Friends moved to the sidebar every page has; the old tab is unknown now.
    expect(parseMemberTab("friends")).toBe("overview");
    expect(parseMemberTab("points")).toBe("points");
    expect(parseMemberTab(undefined)).toBe("overview");
    expect(parseMemberTab("abc")).toBe("overview");
    expect(parseMemberTab(["videos", "parties"])).toBe("overview");
  });
});

describe("memberTabHref", () => {
  it("keeps the default tab on plain /member", () => {
    expect(memberTabHref("overview")).toBe("/member");
    expect(memberTabHref("profile")).toBe("/member?tab=profile");
    expect(memberTabHref("parties")).toBe("/member?tab=parties");
    expect(memberTabHref("videos")).toBe("/member?tab=videos");
    expect(memberTabHref("points")).toBe("/member?tab=points");
  });
});

describe("pointsTabHref", () => {
  it("leaves the defaults out", () => {
    expect(pointsTabHref({})).toBe(memberTabHref("points"));
    expect(pointsTabHref({ page: 1 })).toBe(memberTabHref("points"));
  });

  it("keeps the ledger page and the stamp card together", () => {
    expect(pointsTabHref({ page: 3 })).toBe("/member?tab=points&page=3");
    expect(pointsTabHref({ card: 2 })).toBe("/member?tab=points&card=2");
    expect(pointsTabHref({ page: 3, card: 2 })).toBe("/member?tab=points&page=3&card=2");
  });

  it("keeps card 1, which is not always the default card", () => {
    expect(pointsTabHref({ page: 1, card: 1 })).toBe("/member?tab=points&card=1");
  });
});

describe("parseCollectionKind", () => {
  it("keeps a known kind, even one the member owns none of", () => {
    expect(parseCollectionKind("cup", { title: 2 })).toBe("cup");
    expect(parseCollectionKind("stamp", { title: 2 })).toBe("stamp");
  });

  it("falls back to the first kind with something in it for a missing or unknown kind", () => {
    expect(parseCollectionKind(undefined, { title: 0, frame: 1, cup: 3 })).toBe("frame");
    expect(parseCollectionKind("", { helmet: 1 })).toBe("helmet");
    expect(parseCollectionKind("xyz", { frame: 0, cup: 2 })).toBe("cup");
    expect(parseCollectionKind(["frame", "cup"], { stamp: 1 })).toBe("stamp");
  });

  it("falls back to 稱號 when the member owns nothing", () => {
    expect(parseCollectionKind(undefined, {})).toBe("title");
    expect(parseCollectionKind("xyz", { title: 0, cup: 0 })).toBe("title");
  });
});

describe("collectionTabHref", () => {
  it("links a kind tab and lands on its items", () => {
    expect(collectionTabHref("helmet")).toBe("/member?tab=cosmetics&kind=helmet#collection-items");
  });
});
