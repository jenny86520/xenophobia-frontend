import { render, screen, within } from "@testing-library/react";
import { fetchMemberNotifications } from "@/lib/member-session";
import type { NotificationItem, NotificationPage } from "@/types/notification";
import NotificationsPage from "./page";

jest.mock("@/lib/member-session", () => ({ fetchMemberNotifications: jest.fn() }));
const mockMarkAll = jest.fn();
jest.mock("@/app/member/notifications/actions", () => ({
  openNotificationAction: jest.fn(),
  markNotificationReadAction: jest.fn(),
  markAllNotificationsReadAction: { bind: (_: unknown, category: string) => mockMarkAll(category) },
}));

const item = (overrides: Partial<NotificationItem> = {}): NotificationItem => ({
  source: "notification",
  id: "n1",
  category: "social",
  kind: "friend.accepted",
  text: "阿明接受了你的好友邀請",
  href: "/member/friends/m2",
  createdAt: "2026-12-11T12:30:00.000Z",
  unread: true,
  important: false,
  ...overrides,
});

const pageOf = (overrides: Partial<NotificationPage> = {}): NotificationPage => ({
  items: [item()],
  total: 1,
  page: 1,
  pageSize: 20,
  unread: { total: 3, match: 2, social: 1, news: 0 },
  ...overrides,
});

async function renderPage(data: NotificationPage | null, query: Record<string, string> = {}) {
  (fetchMemberNotifications as jest.Mock).mockResolvedValue(data);
  render(await NotificationsPage({ searchParams: Promise.resolve(query) } as PageProps<"/member/notifications">));
}

beforeEach(() => mockMarkAll.mockReset().mockReturnValue(jest.fn()));

describe("NotificationsPage", () => {
  it("asks visitors to sign in", async () => {
    await renderPage(null);
    expect(screen.getByRole("heading", { name: "通知" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /會員登入/ })).toHaveAttribute("href", "/member/login");
    expect(screen.queryByRole("list", { name: "通知列表" })).toBeNull();
  });

  it("keeps the category in the URL with each tab's unread count", async () => {
    await renderPage(pageOf(), { category: "social" });
    expect(fetchMemberNotifications).toHaveBeenCalledWith("social", 1);
    const tabs = screen.getByRole("navigation", { name: "通知分類" });
    expect(within(tabs).getByRole("link", { name: /社群/ })).toHaveAttribute("aria-current", "page");
    expect(within(tabs).getByRole("link", { name: "比賽 （2 則未讀）" })).toHaveAttribute(
      "href",
      "/member/notifications?category=match",
    );
    expect(within(tabs).getByRole("link", { name: "全部 （3 則未讀）" })).toHaveAttribute(
      "href",
      "/member/notifications",
    );
    expect(mockMarkAll).toHaveBeenCalledWith("social");
    expect(screen.getByRole("button", { name: "全部標記已讀" })).toBeInTheDocument();
  });

  it("lists items as forms and gives friend requests the sidebar button", async () => {
    await renderPage(
      pageOf({
        items: [item(), item({ id: "n2", kind: "friend.request", text: "阿華想加你好友", href: null })],
        total: 2,
      }),
    );
    const rows = within(screen.getByRole("list", { name: "通知列表" })).getAllByRole("listitem");
    expect(within(rows[0]).getByRole("button", { name: /阿明接受了你的好友邀請/ })).toHaveAttribute("type", "submit");
    expect(within(rows[1]).getByRole("button", { name: "打開好友側欄" })).toBeInTheDocument();
  });

  it("says when a category is empty and hides 全部標記已讀 without unread", async () => {
    await renderPage(pageOf({ items: [], total: 0, unread: { total: 0, match: 0, social: 0, news: 0 } }), {
      category: "news",
    });
    expect(screen.getByText("目前沒有通知")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "全部標記已讀" })).toBeNull();
  });

  it("pages older notifications through links", async () => {
    await renderPage(pageOf({ total: 45, page: 2 }), { category: "match", page: "2" });
    const pager = screen.getByRole("navigation", { name: "通知分頁" });
    expect(within(pager).getByRole("link", { name: "較新的通知" })).toHaveAttribute(
      "href",
      "/member/notifications?category=match",
    );
    expect(within(pager).getByRole("link", { name: "較早的通知" })).toHaveAttribute(
      "href",
      "/member/notifications?category=match&page=3",
    );
  });
});
