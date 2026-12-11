/**
 * A small count of items waiting for the member (friend requests, scrim invites, unread news): the
 * number for sighted users, 「（N 件待處理）」 (or another `unit`, e.g. 則未讀) for assistive tech;
 * nothing at 0. CTA colours, measured AA as buttons.
 */
export function PendingCount({ count, unit = "件待處理", max }: { count: number; unit?: string; max?: number }) {
  if (count <= 0) return null;
  // A long count (e.g. the notification bell's) is cut to 「99+」 for sighted users; the sr-only text keeps the number.
  const shown = max !== undefined && count > max ? `${max}+` : count;
  return (
    <>
      <span
        aria-hidden="true"
        className="inline-flex min-w-5 items-center justify-center rounded-sm bg-cta px-1.5 font-mono text-label leading-5 text-cta-ink tabular-nums"
      >
        {shown}
      </span>
      <span lang="zh-Hant-TW" className="sr-only">
        （{count} {unit}）
      </span>
    </>
  );
}
