import { formatCount } from "@/components/brand/meta-label";
import { TextLink } from "@/components/brand/text-link";
import { MemberTabPanel } from "@/components/member/member-tabs";
import type { MemberRaceLaps } from "@/types/race-leaderboard";
import { memberTabHref } from "@/utils/member-tabs";
import { BestLapList } from "./best-lap-list";

/**
 * The member page's 我的最佳圈 tab (spec race-leaderboards「會員頁「我的最佳圈」」): the member's best lap per
 * track and car with the place on the whole board; without Steam, how to link it first.
 */
export function MemberLapsPanel({ laps, nickname }: { laps: MemberRaceLaps; nickname: string }) {
  return (
    <MemberTabPanel id="laps-title" eyebrow={`Laps / ${formatCount(laps.entries.length)}`} title="我的最佳圈">
      {laps.steamLinked ? (
        <BestLapList laps={laps.entries} nickname={nickname} />
      ) : (
        <p className="mt-6 text-body text-ink-secondary">
          圈速依 Steam 帳號對到會員，請先在<TextLink href={memberTabHref("profile")}>個人資料</TextLink>
          綁定 Steam；綁定後，以前用這個 Steam 帳號跑的圈也會算進來。
        </p>
      )}
      <p className="mt-6 text-body">
        <TextLink href="/games/assetto-corsa/tracks">看所有賽道的計時排行</TextLink>
      </p>
    </MemberTabPanel>
  );
}
