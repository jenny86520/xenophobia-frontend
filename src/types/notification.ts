/** The notification centre (spec member-notifications): GET /api/member/notifications(/summary). */

export type NotificationCategory = "all" | "match" | "social" | "news";

export type NotificationItem = {
  /** A personal notification, or a news message listed as 公告. */
  source: "notification" | "news";
  id: string;
  category: "match" | "social" | "news";
  /** e.g. queue.pop, friend.request, news. */
  kind: string;
  text: string;
  /** A site path, or null (friend requests: open the friends sidebar instead). */
  href: string | null;
  createdAt: string;
  unread: boolean;
  /** News ticked for reminding. */
  important: boolean;
};

export type UnreadCounts = { total: number; match: number; social: number; news: number };

export type NotificationSummary = { unread: UnreadCounts; latest: NotificationItem[] };

export type NotificationPage = {
  items: NotificationItem[];
  total: number;
  page: number;
  pageSize: number;
  unread: UnreadCounts;
};
