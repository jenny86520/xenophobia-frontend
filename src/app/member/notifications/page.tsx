import type { Metadata } from "next";
import { Bell, CheckCheck, Megaphone, Swords, UsersRound, type LucideIcon } from "lucide-react";
import { CtaLink } from "@/components/brand/cta-link";
import { MetaLabel } from "@/components/brand/meta-label";
import { PageHeader } from "@/components/brand/page-header";
import { PendingCount } from "@/components/brand/pending-count";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { NotificationItem } from "@/components/notifications/notification-item";
import { Button } from "@/components/ui/button";
import { markAllNotificationsReadAction } from "@/app/member/notifications/actions";
import { fetchMemberNotifications } from "@/lib/member-session";
import { pageMetadata } from "@/lib/page-metadata";
import { cn } from "@/lib/utils";
import type { NotificationCategory, UnreadCounts } from "@/types/notification";
import {
  NOTIFICATION_CATEGORIES,
  notificationsHref,
  parseNotificationCategory,
  parseNotificationPage,
} from "@/utils/notifications";

export const metadata: Metadata = pageMetadata({
  title: "通知",
  description: "會員的通知中心：比賽、社群與公告。",
  path: "/member/notifications",
  robots: { index: false },
});

/** The same icons as each row's category, so a tab and its items read alike. */
const TAB_ICONS: Record<NotificationCategory, LucideIcon> = {
  all: Bell,
  match: Swords,
  social: UsersRound,
  news: Megaphone,
};

const unreadOf = (unread: UnreadCounts, key: string): number =>
  key === "all" ? unread.total : (unread[key as keyof UnreadCounts] ?? 0);

/**
 * The notification centre (spec member-notifications 通知頁): category tabs and pages are links
 * (state in the URL), every item a form, so it all works without JavaScript. The backend decides
 * what is listed and what is unread; 全部標記已讀 acts on the open category only.
 */
export default async function NotificationsPage({ searchParams }: PageProps<"/member/notifications">) {
  const query = await searchParams;
  const category = parseNotificationCategory(query.category);
  const page = parseNotificationPage(query.page);
  const list = await fetchMemberNotifications(category, page);

  if (!list) {
    return (
      <main id="main">
        <Section spacing="tight" labelledBy="page-title">
          <PageHeader
            eyebrow="NOTIFICATIONS"
            title="通知"
            description="比賽、好友、冰炫風與公告的通知都在這裡。登入會員後即可查看。"
            actions={<CtaLink href="/member/login" label="會員登入" />}
          />
        </Section>
      </main>
    );
  }

  const pages = Math.max(1, Math.ceil(list.total / list.pageSize));
  const currentUnread = unreadOf(list.unread, category);

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <PageHeader eyebrow="NOTIFICATIONS" title="通知" description="比賽、好友、冰炫風與公告的通知，保留 90 天。" />
      </Section>
      <Section spacing="tight">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-line pb-4">
          <nav aria-label="通知分類" className="flex flex-wrap gap-x-8 gap-y-2">
            {NOTIFICATION_CATEGORIES.map((tab) => (
              <TextLink
                key={tab.key}
                href={notificationsHref(tab.key)}
                current={tab.key === category}
                icon={TAB_ICONS[tab.key]}
                after={<PendingCount count={unreadOf(list.unread, tab.key)} unit="則未讀" max={99} />}
                className={cn("text-body", tab.key === category ? "text-ink" : "text-ink-secondary hover:text-ink")}
              >
                {tab.label}
              </TextLink>
            ))}
          </nav>
          {currentUnread > 0 && (
            <form action={markAllNotificationsReadAction.bind(null, category)}>
              <Button type="submit" variant="outline">
                <CheckCheck aria-hidden="true" />
                全部標記已讀
              </Button>
            </form>
          )}
        </div>
        {list.items.length === 0 ? (
          <p className="mt-8 text-body text-ink-secondary">目前沒有通知</p>
        ) : (
          <ul aria-label="通知列表" className="divide-y divide-line-subtle border-b border-line-subtle">
            {list.items.map((item) => (
              <NotificationItem key={`${item.source}:${item.id}`} item={item} />
            ))}
          </ul>
        )}
        {pages > 1 && (
          <nav aria-label="通知分頁" className="mt-6 flex items-center justify-between gap-4 text-body">
            {page > 1 ? <TextLink href={notificationsHref(category, page - 1)}>較新的通知</TextLink> : <span />}
            <MetaLabel>
              {page} / {pages}
            </MetaLabel>
            {page < pages ? <TextLink href={notificationsHref(category, page + 1)}>較早的通知</TextLink> : <span />}
          </nav>
        )}
      </Section>
    </main>
  );
}
