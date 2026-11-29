import type { ProfileOptions } from "@/types/race-profile";

type Quota = NonNullable<ProfileOptions["privateQuota"]>;

/** The backend's count of the member's private profiles (spec race-profiles「前台的設定檔頁」). */
export function PrivateQuotaLine({ quota }: { quota: Quota | undefined }) {
  if (!quota) return null;
  return (
    <p className="text-caption text-ink-secondary" data-private-quota>
      私人設定檔 {quota.used} / {quota.limit}
    </p>
  );
}

/** Shown where a private profile would be added once the member has as many as allowed; the backend still refuses. */
export function PrivateQuotaFullNote({ quota }: { quota: Quota | undefined }) {
  if (!quota || quota.used < quota.limit) return null;
  return (
    <p role="note" className="border-l-2 border-signal pl-3 text-body text-ink">
      私人設定檔已達 {quota.limit} 份上限，請先刪除不用的；常用的設定檔可以聯絡管理員加成共用設定檔。
    </p>
  );
}
