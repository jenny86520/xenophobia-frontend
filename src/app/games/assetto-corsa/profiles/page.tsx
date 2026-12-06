import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { CtaLink } from "@/components/brand/cta-link";
import { PageHeader } from "@/components/brand/page-header";
import { GuideButton } from "@/components/guide/guide-button";
import { GameTabs } from "@/components/games/game-tabs";
import { GAME_PAGES } from "@/utils/game-pages";
import { Section } from "@/components/brand/section";
import { ProfileAccessNote } from "@/components/racing/profile-access";
import { PrivateQuotaLine } from "@/components/racing/private-quota";
import { fetchRaceProfileOptions, fetchRaceProfiles } from "@/lib/member-session";
import { fetchGuide } from "@/lib/public-content-client";
import { formatTaipeiDateTime } from "@/utils/datetime";

export const metadata: Metadata = pageMetadata({
  title: "賽車設定檔",
  description: "XenoPhobiA 的 Assetto Corsa 賽車設定檔。",
  path: "/games/assetto-corsa/profiles",
  robots: { index: false },
});

/** The racing profiles a member with race.manage may see: shared ones and their own private ones. */
export default async function RaceProfilesPage() {
  const [read, optionsRead, hostGuide] = await Promise.all([
    fetchRaceProfiles(),
    fetchRaceProfileOptions(),
    fetchGuide("race-host").catch(() => null),
  ]);
  if (read.status === "signed-out" || read.status === "denied") return <ProfileAccessNote reason={read.status} />;
  const profiles = read.status === "ok" ? read.data : [];
  const quota = optionsRead.status === "ok" ? optionsRead.data.privateQuota : undefined;

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <PageHeader
          eyebrow="RACING / PROFILES"
          title="賽車設定檔"
          description="一份設定檔描述一場 Assetto Corsa 比賽怎麼跑。共用的是正式規則，由管理員開放權限的人修改，其他人可以複製成自己的；私人的只有你看得到。"
          actions={
            <>
              <GuideButton guide={hostGuide} label="怎麼設定？" />
              <CtaLink href="/games/assetto-corsa/profiles/new" label="新增設定檔" />
            </>
          }
        />
        <GameTabs game={GAME_PAGES.ac} current="/games/assetto-corsa/profiles" canManageRaceProfiles />
        <div className="mt-6">
          <PrivateQuotaLine quota={quota} />
        </div>
        {profiles.length === 0 ? (
          <p className="mt-section-tight text-body text-ink-secondary">目前還沒有設定檔。</p>
        ) : (
          <ul className="mt-section-tight divide-y divide-line-subtle border-y border-line-subtle">
            {profiles.map((profile) => (
              <li
                key={profile.id}
                className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <Link
                    href={`/games/assetto-corsa/profiles/${profile.id}`}
                    className="text-lead text-ink underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {profile.name}
                  </Link>
                  <p className="text-caption text-ink-secondary">
                    {profile.visibility === "private" ? "私人" : "共用"}・{profile.trackName ?? "賽道已不在清單"}・
                    {profile.carCount} 台車・{profile.timeAttack ? "計時賽" : profile.sessionSummary}
                  </p>
                </div>
                <p className="text-caption text-ink-muted">
                  {profile.updatedBy ?? "已離開的會員"}・{formatTaipeiDateTime(profile.updatedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </main>
  );
}
