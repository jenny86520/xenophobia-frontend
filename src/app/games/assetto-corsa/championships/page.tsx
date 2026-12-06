import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { PageHeader } from "@/components/brand/page-header";
import { Section } from "@/components/brand/section";
import { GameTabs } from "@/components/games/game-tabs";
import { GuideHint } from "@/components/guide/guide-hint";
import { fetchMemberProfile } from "@/lib/member-session";
import { fetchRaceChampionships } from "@/lib/public-content-client";
import { formatTaipeiDate } from "@/utils/datetime";
import { GAME_PAGES } from "@/utils/game-pages";

export const metadata: Metadata = pageMetadata({
  title: "Assetto Corsa 盃賽",
  description: "XenoPhobiA 的 Assetto Corsa 盃賽：幾場正賽串成一季，依積分表累積車手的積分。",
  path: "/games/assetto-corsa/championships",
});

/*
 * The ⓘ hint names the free guide entry 「賽車盃賽與排行」 (spec member-guides 賽車頁面指向使用手冊); keep it in step
 * with that entry's title if it is renamed (the lap boards' hint names it too).
 */
const CHAMPIONSHIP_HELP =
  "盃賽積分怎麼算、同分怎麼比，以及賽後判罰怎麼影響名次和積分，寫在使用手冊的「賽車盃賽與排行」。";

/** The Assetto Corsa game page's 盃賽 tab (spec race-championships「前台盃賽頁」): public. */
export default async function RaceChampionshipsPage() {
  const [championships, member] = await Promise.all([fetchRaceChampionships(), fetchMemberProfile()]);

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <PageHeader
          eyebrow="GAMES / ASSETTO CORSA"
          title="Assetto Corsa 盃賽"
          description="幾場正賽串成一季，依每場的積分表累積車手的積分。"
          actions={<GuideHint id="championship-help" title="賽車盃賽" text={CHAMPIONSHIP_HELP} />}
        />
        <GameTabs
          game={GAME_PAGES.ac}
          current="/games/assetto-corsa/championships"
          canManageRaceProfiles={member?.canManageRaceProfiles ?? false}
        />
        {championships.length === 0 ? (
          <p className="mt-section-tight text-body text-ink-secondary">目前還沒有盃賽。</p>
        ) : (
          <ul className="mt-section-tight divide-y divide-line-subtle border-y border-line-subtle">
            {championships.map((championship) => (
              <li
                key={championship.id}
                className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <Link
                    href={`/games/assetto-corsa/championships/${championship.id}`}
                    className="text-lead text-ink underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {championship.title}
                  </Link>
                  <p className="text-caption text-ink-secondary">
                    {championship.endedAt ? `已結束（${formatTaipeiDate(championship.endedAt)}）・` : ""}共{" "}
                    {championship.roundCount} 站・已完賽 {championship.finishedCount} 站
                  </p>
                </div>
                <p className="text-caption text-ink-muted">
                  {championship.leader
                    ? `${championship.endedAt ? "冠軍" : "目前領先"}：${championship.leader.nickname}（${championship.leader.total} 分）`
                    : "還沒有積分"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </main>
  );
}
