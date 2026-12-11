import { Bell } from "lucide-react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { PendingCount } from "@/components/brand/pending-count";
import { FriendsSidebarCloser } from "@/components/friends/friends-sidebar-closer";
import { markAllNotificationsReadAction } from "@/app/member/notifications/actions";
import type { NotificationSummary } from "@/types/notification";
import { NOTIFICATION_SMALL_BUTTON, NotificationItem } from "./notification-item";

export const NOTIFICATION_PANEL_ID = "notification-panel";

/**
 * The header's notification bell (spec member-notifications 頁首的通知鈴鐺): a native popover
 * button with the unread total (「99+」 past 99) and a panel of the latest notifications, 查看全部通知
 * and 全部標記已讀. Server component, so its forms work without JavaScript. Only for signed-in
 * members whose summary loaded: the layout passes null otherwise and nothing is drawn.
 */
export function NotificationBell({ summary }: { summary: NotificationSummary | null }) {
  if (!summary) return null;
  const unread = summary.unread.total;
  return (
    <>
      <button
        type="button"
        popoverTarget={NOTIFICATION_PANEL_ID}
        style={{ anchorName: "--notification-bell" } as CSSProperties}
        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-sm text-ink-secondary hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <Bell aria-hidden="true" className="size-5 shrink-0" />
        {/* Visible text would crowd the header; the name stays readable with the count after it. */}
        <span className="sr-only">通知</span>
        <PendingCount count={unread} unit="則未讀通知" max={99} />
      </button>
      <section
        id={NOTIFICATION_PANEL_ID}
        popover="auto"
        aria-label="通知"
        style={{ positionAnchor: "--notification-bell" } as CSSProperties}
        className="notification-panel"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line-subtle pb-2">
          <h2 className="text-label text-ink">通知</h2>
          {unread > 0 && (
            <form action={markAllNotificationsReadAction.bind(null, "all")}>
              <button type="submit" className={NOTIFICATION_SMALL_BUTTON}>
                全部標記已讀
              </button>
            </form>
          )}
        </div>
        {summary.latest.length === 0 ? (
          <p className="py-4 text-caption text-ink-muted">目前沒有通知</p>
        ) : (
          <ul aria-label="最近的通知" className="divide-y divide-line-subtle">
            {summary.latest.map((item) => (
              <NotificationItem key={`${item.source}:${item.id}`} item={item} />
            ))}
          </ul>
        )}
        <Link
          href="/member/notifications"
          className="mt-1 block border-t border-line-subtle pt-3 text-caption text-ink-secondary hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          查看全部通知
        </Link>
        <FriendsSidebarCloser panelId={NOTIFICATION_PANEL_ID} />
      </section>
    </>
  );
}
