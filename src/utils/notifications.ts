import type { NotificationCategory, NotificationItem } from "@/types/notification";

/** Category tabs on /member/notifications, in order (spec member-notifications 通知頁). */
export const NOTIFICATION_CATEGORIES: { key: NotificationCategory; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "match", label: "比賽" },
  { key: "social", label: "社群" },
  { key: "news", label: "公告" },
];

/** The word shown beside each item's icon, so the category never rests on the icon alone. */
export const CATEGORY_LABELS: Record<NotificationItem["category"], string> = {
  match: "比賽",
  social: "社群",
  news: "公告",
};

/** `?category=`: anything unknown or missing is 全部. */
export function parseNotificationCategory(value: unknown): NotificationCategory {
  return NOTIFICATION_CATEGORIES.some((c) => c.key === value) ? (value as NotificationCategory) : "all";
}

/** `?page=`: a positive whole number, else 1. */
export function parseNotificationPage(value: unknown): number {
  const page = typeof value === "string" ? Number(value) : NaN;
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/** The notification page's address, leaving the defaults (全部, page 1) out. */
export function notificationsHref(category: NotificationCategory, page = 1): string {
  const query = new URLSearchParams();
  if (category !== "all") query.set("category", category);
  if (page > 1) query.set("page", String(page));
  const search = query.toString();
  return search ? `/member/notifications?${search}` : "/member/notifications";
}
