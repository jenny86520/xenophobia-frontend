import { renderToString } from "react-dom/server";

jest.mock("next/font/google", () => {
  const font = () => ({ variable: "font" });
  return { Geist: font, Geist_Mono: font, Noto_Serif_TC: font };
});
jest.mock("@/components/layout/site-header", () => ({ SiteHeader: () => null }));
jest.mock("@/components/layout/site-footer", () => ({ SiteFooter: () => null }));
jest.mock("@/components/legal/legal-dialog", () => ({ LegalDialog: () => null }));
jest.mock("@/components/news/news-reminder", () => ({ NewsReminder: () => null }));
jest.mock("@/components/friends/friends-sidebar", () => ({ FriendsSidebar: () => null }));
jest.mock("@/components/queue/queue-indicator", () => ({
  QueueIndicator: ({ initial }: { initial: { state: string } }) => <p data-queue-notice={initial.state} />,
}));
const fetchMemberQueueStatus = jest.fn();
jest.mock("@/lib/member-session", () => ({
  fetchMemberFriends: () => Promise.resolve(null),
  fetchMemberNewsSummary: () => Promise.resolve({ unread: 0, reminders: [] }),
  fetchMemberPendingSummary: () => Promise.resolve({ pending: 0, friends: 0, iceCreams: 0 }),
  fetchMemberQueueStatus: () => fetchMemberQueueStatus(),
}));
jest.mock("@/lib/public-content-client", () => ({
  fetchAboutContent: () => Promise.resolve(null),
  fetchLegalDocument: () => Promise.resolve(null),
}));

import RootLayout from "./layout";

const page = async () =>
  renderToString(await RootLayout({ children: <main />, params: Promise.resolve({}) } as LayoutProps<"/">));

describe("RootLayout", () => {
  it("renders the floating queue notice with the member's state", async () => {
    fetchMemberQueueStatus.mockResolvedValue({
      state: "queued",
      queuedAt: "2026-11-30T12:00:00.000Z",
      waitingForServer: false,
    });
    expect(await page()).toContain('data-queue-notice="queued"');
  });

  it("leaves it out when signed out or the state cannot be read", async () => {
    fetchMemberQueueStatus.mockResolvedValue(null);
    expect(await page()).not.toContain("data-queue-notice");
  });
});
