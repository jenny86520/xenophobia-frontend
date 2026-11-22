import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/brand/container";
import { EditorialGrid } from "@/components/brand/editorial-grid";
import { Eyebrow } from "@/components/brand/eyebrow";
import { InfoDialog } from "@/components/brand/info-dialog";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { Heading } from "@/components/brand/typography";
import { GuideButton } from "@/components/guide/guide-button";
import { joinGroupAction } from "@/app/matches/actions";
import { LeaveButton, SignUpButtons } from "@/components/match/match-buttons";
import { JoinGroupForm } from "@/components/match/match-forms";
import { MatchInviteFriends } from "@/components/match/match-invite-friends";
import { MatchManage } from "@/components/match/match-manage";
import { MatchRoom } from "@/components/match/match-room";
import { MatchScoreboard } from "@/components/match/match-scoreboard";
import { MatchStatusLabel } from "@/components/match/match-status";
import { SteamLoginLink } from "@/components/player/steam-login-link";
import { fetchManagedMatch, fetchMatchFriends, fetchMatchServers, fetchViewerMatch } from "@/lib/player-actor";
import { fetchGuide, fetchMatchDetail } from "@/lib/public-content-client";
import type { MatchDetail, ViewerMatch } from "@/types/match";
import { parseScoreboardSort, type ScoreboardRow } from "@/utils/scoreboard";

export async function generateMetadata({ params }: PageProps<"/matches/[id]">): Promise<Metadata> {
  const { id } = await params;
  const match = await fetchMatchDetail(id).catch(() => null);
  return match ? { title: match.title, description: `${match.game.name} 內戰場次` } : { title: "找不到場次" };
}

/*
 * The ⓘ hints beside 報名 and 比賽室 name free guide entries by their titles (spec member-guides
 * 內戰場次頁指向使用手冊): free entries have no fixed address, so they link to /guide. Keep these in
 * step with the titles of the free entries 「參加內戰」 and 「內戰評分怎麼算」 if those are renamed.
 */
const SIGNUP_HELP = "報名、組小隊、Ban 圖和進入遊戲的完整步驟，寫在使用手冊的「參加內戰」。";
const ROOM_HELP = "每場評分怎麼加減、勝負分和個人分怎麼算，寫在使用手冊的「內戰評分怎麼算」。";

/** A short hint pointing at the user guide, beside a section heading. */
function GuideHint({ id, title, text }: { id: string; title: string; text: string }) {
  return (
    <InfoDialog id={id} title={title}>
      <p className="text-body text-ink-secondary">{text}</p>
      <TextLink href="/guide" className="self-start">
        前往使用手冊
      </TextLink>
    </InfoDialog>
  );
}

/** What the signed-in viewer may do now; the backend still decides when they try. */
function SignUp({ match }: { match: ViewerMatch }) {
  const { viewer } = match;
  if (!viewer.playerId) {
    return (
      <p className="text-body text-ink-secondary">
        報名內戰需要先綁定 Steam 帳號。
        <TextLink href="/member">到會員頁綁定 Steam</TextLink>
      </p>
    );
  }
  if (viewer.entryId) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-body text-ink">你已報名這場。</p>
        {viewer.inviteCode && (
          <p className="text-body text-ink-secondary">
            你的小隊邀請碼：
            <span className="ml-2 font-mono text-lead tracking-widest text-ink">{viewer.inviteCode}</span>
            <span className="block text-caption text-ink-muted">把邀請碼給隊友，小隊最多 5 人。</span>
          </p>
        )}
        {match.status === "lobby" && <LeaveButton matchId={match.id} />}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <SignUpButtons matchId={match.id} />
      <JoinGroupForm join={joinGroupAction.bind(null, match.id)} />
    </div>
  );
}

/**
 * A match: sign-up while it is open, then the match room (the roster, or the two teams around what
 * happens now) and, for the member who created it, the management area. Everyone sees ratings and
 * numbers; signed-in viewers also get their own sign-up.
 */
export default async function MatchPage({ params, searchParams }: PageProps<"/matches/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const { candidate } = query;
  const viewerMatch = await fetchViewerMatch(id);
  const match = viewerMatch ?? (await fetchMatchDetail(id));
  if (!match) notFound();
  const managed = viewerMatch?.viewer.canManage ? await fetchManagedMatch(id) : null;
  // Only signed-in members have friends, and invites only make sense while sign-up is open.
  const friends = viewerMatch && match.status === "lobby" ? await fetchMatchFriends(id) : null;
  const shown = managed ?? match;
  // The start form lists the scrim servers only while there is something to start; the management
  // guide (「怎麼管理？」) is read only for those who manage, and a failure just hides its button.
  const [servers, hostGuide] = managed
    ? await Promise.all([
        match.status === "veto_complete" ? fetchMatchServers(id) : null,
        fetchGuide("scrim-host").catch(() => null),
      ])
    : [null, null];

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <TextLink href="/matches" className="text-body text-ink-secondary hover:text-ink">
          <span aria-hidden="true">←</span> 內戰場次
        </TextLink>
        <header className="mt-10 flex flex-col gap-6">
          <Eyebrow>{`MATCH / ${match.game.name}`}</Eyebrow>
          <Heading level={1} id="page-title">
            {match.title}
          </Heading>
          <p className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <MatchStatusLabel status={match.status} />
            <span className="font-mono text-label text-ink tabular-nums">
              {match.playerCount} / {match.capacity}
            </span>
            {match.party && (
              <span className="text-body text-ink-secondary">
                派對：
                <TextLink href={`/party/${match.party.id}`}>{match.party.title}</TextLink>
              </span>
            )}
          </p>
        </header>
      </Section>

      {match.status === "lobby" && (
        <Section spacing="tight" labelledBy="signup-title" ruled>
          <EditorialGrid className="gap-y-6">
            <div className="col-span-4 flex flex-wrap items-center gap-x-2 gap-y-2 md:col-span-8 lg:col-span-4">
              <Heading level={2} id="signup-title">
                報名
              </Heading>
              <GuideHint id="match-signup-help" title="報名內戰" text={SIGNUP_HELP} />
            </div>
            <div className="col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-5">
              {viewerMatch ? (
                <SignUp match={viewerMatch} />
              ) : (
                <div className="flex flex-col gap-4">
                  <p className="text-body text-ink-secondary">
                    以 Steam 登入就能報名；會員請先登入，並在會員頁綁定 Steam。
                  </p>
                  <div className="flex flex-wrap items-center gap-6">
                    <SteamLoginLink intent="guest" label="以 Steam 登入" />
                    <TextLink href="/member/login">會員登入</TextLink>
                  </div>
                </div>
              )}
            </div>
          </EditorialGrid>
        </Section>
      )}

      {friends && (
        <Section spacing="tight" labelledBy="invite-friends-title" ruled>
          <EditorialGrid className="gap-y-6">
            <div className="col-span-4 md:col-span-8 lg:col-span-4">
              <Heading level={2} id="invite-friends-title">
                邀請好友
              </Heading>
            </div>
            <div className="col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-5">
              <MatchInviteFriends matchId={match.id} friends={friends} />
            </div>
          </EditorialGrid>
        </Section>
      )}

      {/* The room gets more width than the page's container: three columns of names, titles and cups. */}
      <Section spacing="tight" labelledBy="room-title" ruled bleed>
        <Container className="max-w-[112rem]">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
              <Heading level={2} id="room-title">
                比賽室
              </Heading>
              <GuideHint id="match-room-help" title="內戰評分" text={ROOM_HELP} />
            </div>
          </div>
          <MatchRoom
            match={shown}
            managed={managed}
            canBan={viewerMatch?.viewer.canBan ?? false}
            connect={viewerMatch?.viewer.connect ?? managed?.connect ?? null}
            stats={shown.stats}
            captainOf={viewerMatch?.viewer.captainOf ?? null}
            handOver={viewerMatch?.viewer.canHandOverCaptain ? (viewerMatch.viewer.teammates ?? []) : null}
            candidate={candidate}
            servers={servers}
            demoHref={
              viewerMatch?.viewer.canDownloadDemo && shown.status === "completed" ? `/matches/${shown.id}/demo` : null
            }
          />
        </Container>
      </Section>

      {shown.status === "completed" && shown.server && shown.server.resultSource !== "closed" && (
        <ScoreboardSection match={shown} query={query} />
      )}

      {managed && (
        <Section spacing="tight" labelledBy="manage-title" ruled>
          <EditorialGrid className="gap-y-6">
            <div className="col-span-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 md:col-span-8 lg:col-span-4">
              <Heading level={2} id="manage-title">
                管理
              </Heading>
              <GuideButton guide={hostGuide} label="怎麼管理？" />
            </div>
            <div className="col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-5">
              <MatchManage match={managed} />
            </div>
          </EditorialGrid>
        </Section>
      )}
    </main>
  );
}

/**
 * 成績 below the match room once it is completed (spec scrim-match-server 賽後成績表): both teams'
 * tables for everyone, nothing when there are no numbers.
 */
function ScoreboardSection({
  match,
  query,
}: {
  match: MatchDetail;
  query: Record<string, string | string[] | undefined>;
}) {
  const { stats, statsDetail: detail } = match;
  if (!match.server || !match.teams || stats.length === 0) return null;
  const players = new Map(match.entries.flatMap((entry) => entry.players).map((p) => [p.playerId, p]));
  const rows: ScoreboardRow[] = stats.map((row) => ({
    ...row,
    ratingChange: players.get(row.playerId)?.ratingChange ?? null,
  }));
  const sideRows = (side: "A" | "B") => rows.filter((row) => row.team === side);
  return (
    <Section spacing="tight" labelledBy="scoreboard-title" ruled bleed>
      <Container className="max-w-[112rem]">
        <Heading level={2} id="scoreboard-title" className="mb-8">
          成績
        </Heading>
        <MatchScoreboard
          matchId={match.id}
          server={match.server}
          teamNames={{ A: match.teams.A.name, B: match.teams.B.name }}
          rows={rows}
          players={players}
          detail={detail}
          sorts={{
            A: parseScoreboardSort(query, "A", sideRows("A")),
            B: parseScoreboardSort(query, "B", sideRows("B")),
          }}
        />
      </Container>
    </Section>
  );
}
