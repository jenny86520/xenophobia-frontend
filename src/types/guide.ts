/**
 * A fixed entry's key, one per feature with a guide button beside it (the backend's GUIDE_SLOTS):
 * 「怎麼玩？」 for check-in and ice creams, 「安全嗎？」 for Steam, 「怎麼管理？」 beside a scrim match's 管理.
 */
export type GuideSlot = "checkin" | "ice-cream" | "steam" | "scrim-host";

/** /guide's list: published guides, fixed ones first. */
export type GuideSummary = { ref: string; title: string; kind: "fixed" | "free" };

export type GuideVideo = { source: "youtube"; youtubeId: string } | { source: "upload"; url: string; mimeType: string };

export type Guide = {
  /** The fixed key (e.g. "checkin") or a free entry's id; its page is /guide/<ref>. */
  ref: string;
  title: string;
  /** Plain text in the legal documents' format (blank line, "# ", "- "). */
  content: string;
  imageUrl: string | null;
  imageAlt: string;
  video: GuideVideo | null;
};
