import { render, screen, within } from "@testing-library/react";
import { fetchGuide, fetchGuides } from "@/lib/public-content-client";
import type { Guide } from "@/types/guide";
import GuideItemPage, { generateMetadata } from "./[ref]/page";
import GuidePage from "./page";

jest.mock("@/lib/public-content-client", () => ({ fetchGuides: jest.fn(), fetchGuide: jest.fn() }));
const mockNotFound = jest.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
jest.mock("next/navigation", () => ({ notFound: () => mockNotFound() }));

const guide = (overrides: Partial<Guide> = {}): Guide => ({
  ref: "checkin",
  title: "每日簽到",
  content: "# 怎麼簽到\n\n- 到點數分頁\n- 按「簽到」",
  imageUrl: null,
  imageAlt: "每日簽到",
  video: null,
  ...overrides,
});

const itemProps = (ref: string) =>
  ({ params: Promise.resolve({ ref }), searchParams: Promise.resolve({}) }) as unknown as PageProps<"/guide/[ref]">;

describe("/guide", () => {
  it("lists the published guides in the backend's order, each linking to its page", async () => {
    (fetchGuides as jest.Mock).mockResolvedValue([
      { ref: "checkin", title: "每日簽到", kind: "fixed" },
      { ref: "f1", title: "新手入門", kind: "free" },
    ]);
    render(await GuidePage());

    const links = within(screen.getByRole("list", { name: "使用手冊" })).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["每日簽到", "/guide/checkin"],
      ["新手入門", "/guide/f1"],
    ]);
    // Each card leads with a hidden icon: the slot's own, a book for free entries.
    expect(links.map((a) => a.querySelector("svg")?.getAttribute("aria-hidden"))).toEqual(["true", "true"]);
    expect(links[0].querySelector("svg")).toHaveClass("lucide-calendar-check");
    expect(links[1].querySelector("svg")).toHaveClass("lucide-book-open");
  });

  it("says when nothing is published yet", async () => {
    (fetchGuides as jest.Mock).mockResolvedValue([]);
    render(await GuidePage());
    expect(screen.getByText("使用手冊還在準備中。")).toBeInTheDocument();
  });
});

describe("/guide/[ref]", () => {
  it("shows the title, the video and the laid-out text", async () => {
    (fetchGuide as jest.Mock).mockResolvedValue(
      guide({
        video: { source: "youtube", youtubeId: "dQw4w9WgXcQ" },
        imageUrl: "/media/images/a.png",
        imageAlt: "簽到按鈕",
      }),
    );
    render(await GuideItemPage(itemProps("checkin")));

    expect(screen.getByRole("heading", { level: 1, name: "每日簽到" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "怎麼簽到" })).toBeInTheDocument();
    expect(screen.getByTitle("每日簽到教學影片")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?playsinline=1&rel=0",
    );
    expect(screen.getByRole("img", { name: "簽到按鈕" })).toHaveAttribute(
      "src",
      expect.stringMatching(/\/media\/images\/a\.png$/),
    );
  });

  it("puts the way back to the guide above the title", async () => {
    (fetchGuide as jest.Mock).mockResolvedValue(guide());
    render(await GuideItemPage(itemProps("checkin")));

    const back = screen.getByRole("link", { name: "使用手冊" });
    expect(back).toHaveAttribute("href", "/guide");
    const title = screen.getByRole("heading", { level: 1 });
    expect(back.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByRole("link", { name: "回到使用手冊" })).not.toBeInTheDocument();
  });

  it("plays an uploaded video with controls and no autoplay", async () => {
    (fetchGuide as jest.Mock).mockResolvedValue(
      guide({ video: { source: "upload", url: "/media/videos/v.mp4", mimeType: "video/mp4" } }),
    );
    const { container } = render(await GuideItemPage(itemProps("checkin")));

    const video = container.querySelector("video");
    expect(video).toHaveAttribute("controls");
    expect(video).not.toHaveAttribute("autoplay");
  });

  it("is a real 404 for a guide that is not published", async () => {
    (fetchGuide as jest.Mock).mockResolvedValue(null);
    await expect(GuideItemPage(itemProps("ice-cream"))).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

describe("/guide/[ref] link preview (spec link-previews)", () => {
  it("uses the guide's own picture and alternative text", async () => {
    (fetchGuide as jest.Mock).mockResolvedValue(
      guide({ imageUrl: "/media/images/checkin.png", imageAlt: "點數分頁的簽到按鈕" }),
    );
    expect((await generateMetadata(itemProps("checkin"))).openGraph).toMatchObject({
      title: "每日簽到 | XenoPhobiA",
      url: "/guide/checkin",
      images: [{ url: "http://localhost:3001/media/images/checkin.png", alt: "點數分頁的簽到按鈕" }],
    });
  });

  it("uses the default card for a guide without a picture", async () => {
    (fetchGuide as jest.Mock).mockResolvedValue(guide());
    expect((await generateMetadata(itemProps("checkin"))).openGraph?.images).toEqual([
      expect.objectContaining({ url: "/og/default" }),
    ]);
  });
});
