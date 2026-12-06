import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { PageHeader } from "@/components/brand/page-header";
import { Section } from "@/components/brand/section";
import { GameTabs } from "@/components/games/game-tabs";
import { GuideHint } from "@/components/guide/guide-hint";
import { fetchMemberProfile } from "@/lib/member-session";
import { fetchRaceTracks } from "@/lib/public-content-client";
import { GAME_PAGES } from "@/utils/game-pages";
import { lapBoardHref } from "@/utils/lap-board";
import { lapTime } from "@/utils/race-event";

export const metadata: Metadata = pageMetadata({
  title: "Assetto Corsa 計時排行",
  description: "XenoPhobiA 的 Assetto Corsa 計時排行：每條賽道一張榜，收錄賽事中的有效圈。",
  path: "/games/assetto-corsa/tracks",
});

/*
 * The ⓘ hint names the free guide entry 「賽車盃賽與排行」 (spec member-guides 賽車頁面指向使用手冊); keep it in step
 * with that entry's title if it is renamed (the championships' hint names it too).
 */
const LAP_BOARD_HELP = "哪些圈會列入排行（切彎的圈不算）、怎麼依車種篩選，寫在使用手冊的「賽車盃賽與排行」。";

/** The Assetto Corsa 計時排行 tab (spec race-leaderboards「計時排行頁」): every track with lap times. */
export default async function LapBoardsPage() {
  const [tracks, member] = await Promise.all([fetchRaceTracks(), fetchMemberProfile()]);

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <PageHeader
          eyebrow="GAMES / ASSETTO CORSA"
          title="Assetto Corsa 計時排行"
          description="每條賽道一張榜，收錄網站上所有賽事的有效圈（切彎不算），只列會員。"
          actions={<GuideHint id="lap-board-help" title="計時排行" text={LAP_BOARD_HELP} />}
        />
        <GameTabs
          game={GAME_PAGES.ac}
          current="/games/assetto-corsa/tracks"
          canManageRaceProfiles={member?.canManageRaceProfiles ?? false}
        />
        {tracks.length === 0 ? (
          <p className="mt-section-tight text-body text-ink-secondary">目前還沒有圈速。</p>
        ) : (
          <ul className="mt-section-tight divide-y divide-line-subtle border-y border-line-subtle">
            {tracks.map((track) => (
              <li key={track.id} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between">
                <Link
                  href={lapBoardHref(track.id)}
                  className="text-lead text-ink underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {track.name}
                </Link>
                <p className="text-caption text-ink-secondary">
                  {track.record && (
                    <>
                      紀錄：{track.record.nickname}・
                      <span className="font-mono tabular-nums">{lapTime(track.record.lapMs)}</span>・
                      {track.record.carName}・
                    </>
                  )}
                  {track.lineCount} 筆
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </main>
  );
}
