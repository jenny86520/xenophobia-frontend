import { HOME_TITLE, pageMetadata } from "./page-metadata";

describe("pageMetadata", () => {
  it("gives the page its own preview with the site name, locale and the default card", () => {
    const metadata = pageMetadata({ title: "Legends", description: "傳奇榜", path: "/legends" });
    expect(metadata.title).toBe("Legends");
    expect(metadata.description).toBe("傳奇榜");
    expect(metadata.openGraph).toEqual({
      type: "website",
      siteName: "XenoPhobiA",
      locale: "zh_TW",
      title: "Legends | XenoPhobiA",
      description: "傳奇榜",
      url: "/legends",
      images: [{ url: "/og/default", alt: "XenoPhobiA", width: 1200, height: 630 }],
    });
    expect(metadata.twitter).toEqual({
      card: "summary_large_image",
      title: "Legends | XenoPhobiA",
      description: "傳奇榜",
      images: [{ url: "/og/default", alt: "XenoPhobiA" }],
    });
    expect(metadata).not.toHaveProperty("robots");
  });

  it("uses the content's own picture", () => {
    const image = { url: "https://api.example.com/media/images/a.jpg", alt: "週五派對 封面" };
    const metadata = pageMetadata({ title: "週五派對", description: "說明", path: "/party/1", image });
    expect(metadata.openGraph?.images).toEqual([image]);
    expect(metadata.twitter?.images).toEqual([image]);
  });

  it("falls back to the default card for a null picture and passes robots through", () => {
    const metadata = pageMetadata({
      title: "Member",
      description: "會員頁",
      path: "/member",
      image: null,
      robots: { index: false },
    });
    expect(metadata.openGraph?.images).toEqual([expect.objectContaining({ url: "/og/default" })]);
    expect(metadata.robots).toEqual({ index: false });
  });

  it("keeps the home page's title as it is", () => {
    const metadata = pageMetadata({ title: HOME_TITLE, description: "首頁", path: "/", absoluteTitle: true });
    expect(metadata.title).toEqual({ absolute: HOME_TITLE });
    expect(metadata.openGraph?.title).toBe(HOME_TITLE);
  });

  it("turns line breaks in plain-text content into single spaces", () => {
    const metadata = pageMetadata({ title: "派對", description: "19:30 排位賽\n\n20:00  正賽\n", path: "/party/3" });
    expect(metadata.description).toBe("19:30 排位賽 20:00 正賽");
    expect(metadata.openGraph?.description).toBe("19:30 排位賽 20:00 正賽");
  });
});
