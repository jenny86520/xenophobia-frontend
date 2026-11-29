import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MetaLabel } from "@/components/brand/meta-label";
import { PageHeader } from "@/components/brand/page-header";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { Heading } from "@/components/brand/typography";
import { MatchAutoRefresh } from "@/components/match/veto-live";
import { Countdown } from "@/components/party/countdown";
import { RaceEventStatusBadge } from "@/components/racing/race-event-status-badge";
import {
  ExtendRaceEventForm,
  JoinRaceEventForm,
  RaceEventStepForm,
  ReapplyProfileForm,
} from "@/components/racing/event-forms";
import { fetchMemberProfile, fetchRaceEvent, fetchRaceEventOptions } from "@/lib/member-session";
import type { RaceEventDetail } from "@/types/race-event";
import { formatTaipeiDateTime } from "@/utils/datetime";
import { lapBoardHref } from "@/utils/lap-board";
import { mediaUrl } from "@/utils/media";
import {
  bopCells,
  entryChoiceOf,
  entryChoices,
  skinCell,
  keepsRefreshing,
  lapTime,
  REAPPLY_STATUSES,
  eventPhase,
  nextStepText,
  orderSessions,
  ruleGroups,
  SESSION_TEXT,
  toTaipeiLocal,
} from "@/utils/race-event";
import {
  extendRaceEventAction,
  joinRaceEventAction,
  leaveRaceEventAction,
  manageRaceEventAction,
  reapplyRaceEventProfileAction,
} from "../../actions";

export const metadata: Metadata = { title: "Assetto Corsa 賽事" };

/**
 * The snapshot's rules (spec race-events「成績頁」): four groups side by side as description lists, then the cars
 * with their BOP as a table. `headingLevel` drops a level inside the folded block of a finished event.
 */
function RulesSection({ event, folded = false }: { event: RaceEventDetail; folded?: boolean }) {
  const Group = folded ? "h4" : "h3";
  return (
    <section aria-labelledby="event-rules" className={folded ? "mt-6" : "mt-section-tight"}>
      {folded ? (
        <h3 id="event-rules" className="text-lead text-ink">
          規則
        </h3>
      ) : (
        <Heading level={2} id="event-rules">
          規則
        </Heading>
      )}
      <div className="mt-4 grid gap-x-8 gap-y-6 border-t border-line-subtle pt-4 md:grid-cols-2 xl:grid-cols-4">
        {ruleGroups(event.rules, event.profileName).map((group) => (
          <section key={group.title} aria-labelledby={`rules-${group.title}`} data-rule-group={group.title}>
            <Group id={`rules-${group.title}`} className="font-mono text-meta text-ink-muted">
              {group.title}
            </Group>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-body">
              {group.rows.map((row) => (
                <div key={row.label} className="contents">
                  <dt className="text-ink-muted">{row.label}</dt>
                  <dd className="text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <div className="relative mt-6 overflow-x-auto" role="region" aria-label="車種表" tabIndex={0}>
        <table className="w-full min-w-[34rem] border-collapse text-left text-body">
          <caption className="mb-2 text-left text-lead">車種</caption>
          <thead>
            <tr className="border-b border-line text-caption text-ink-muted">
              <th scope="col" className="py-2 pr-4 font-normal">
                車種
              </th>
              <th scope="col" className="py-2 pr-4 font-normal">
                台數上限
              </th>
              <th scope="col" className="py-2 pr-4 font-normal">
                加重
              </th>
              <th scope="col" className="py-2 pr-4 font-normal">
                進氣限制
              </th>
              <th scope="col" className="py-2 font-normal">
                車漆
              </th>
            </tr>
          </thead>
          <tbody>
            {event.rules.cars.map((car) => {
              const bop = bopCells(car.bop);
              return (
                <tr key={car.carId} className="border-b border-line-subtle">
                  <th scope="row" className="py-2 pr-4 font-normal">
                    {car.name}
                  </th>
                  <td className="py-2 pr-4 font-mono">{car.maxCount ?? "不限"}</td>
                  <td className="py-2 pr-4 font-mono">{bop.ballast}</td>
                  <td className="py-2 pr-4 font-mono">{bop.restrictor}</td>
                  <td className="py-2">{skinCell(car)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {event.trackId && (
        <p className="mt-4 text-body">
          <TextLink href={lapBoardHref(event.trackId)}>本賽道計時排行</TextLink>
        </p>
      )}
    </section>
  );
}

const JOIN_NOTES: Record<RaceEventDetail["kind"], string> = {
  race: "請用在會員頁綁定的 Steam 帳號加入，伺服器會給你報名時選的車。出現「handshake failed」多半是目前登入的 Steam 帳號和報名時不同。",
  timed:
    "計時賽不用報名：進伺服器時挑一台還有空位的車，中途離開再回來可以換車。請用在會員頁綁定的 Steam 帳號加入，圈速才會算進你的計時排行；沒有空位時會出現「handshake failed」。",
};

function Join({ join, kind }: { join: NonNullable<RaceEventDetail["viewer"]["join"]>; kind: RaceEventDetail["kind"] }) {
  return (
    <section aria-labelledby="event-join" className="mt-section-tight border-l-2 border-signal pl-4">
      <Heading level={2} id="event-join">
        加入伺服器
      </Heading>
      <p className="mt-3">
        <a
          href={join.link}
          className="cta-primary inline-flex items-center rounded-sm bg-cta px-5 py-3 text-body font-medium text-cta-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          用 Content Manager 加入
        </a>
      </p>
      <dl className="mt-4 grid gap-x-8 gap-y-2 text-body sm:grid-cols-[8rem_1fr]">
        <dt className="text-ink-muted">位址</dt>
        <dd className="font-mono">{join.address}</dd>
        <dt className="text-ink-muted">HTTP 埠</dt>
        <dd className="font-mono">{join.httpPort}</dd>
        <dt className="text-ink-muted">密碼</dt>
        <dd className="font-mono">{join.password}</dd>
      </dl>
      <p className="mt-4 text-caption text-ink-secondary">
        {JOIN_NOTES[kind]}連結沒反應時，在 Content Manager 手動輸入上面的位址、HTTP 埠與密碼。
      </p>
    </section>
  );
}

function ResultsSection({ event }: { event: RaceEventDetail }) {
  if (event.results.length === 0 && event.didNotStart.length === 0) return null;
  const racesOf = event.results.filter((session) => session.sessionType === "RACE").length;
  return (
    <section aria-labelledby="event-results" className="mt-section-tight">
      <Heading level={2} id="event-results">
        成績
      </Heading>
      {orderSessions(event.results).map((session) => {
        const title = `${SESSION_TEXT[session.sessionType] ?? session.sessionType}${
          session.sessionType === "RACE" && racesOf > 1 ? ` ${session.index}` : ""
        }`;
        return (
          <div key={`${session.sessionType}-${session.index}`} className="relative mt-6 overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-left text-body">
              <caption className="mb-2 text-left text-lead">{title}</caption>
              <thead>
                <tr className="border-b border-line text-caption text-ink-muted">
                  <th scope="col" className="py-2 pr-4 font-normal">
                    名次
                  </th>
                  <th scope="col" className="py-2 pr-4 font-normal">
                    車手
                  </th>
                  <th scope="col" className="py-2 pr-4 font-normal">
                    車種
                  </th>
                  <th scope="col" className="py-2 pr-4 font-normal">
                    圈數
                  </th>
                  <th scope="col" className="py-2 pr-4 font-normal">
                    總時間
                  </th>
                  <th scope="col" className="py-2 font-normal">
                    最快圈
                  </th>
                </tr>
              </thead>
              <tbody>
                {session.rows.map((row) => (
                  <tr key={row.rowId} className="border-b border-line-subtle">
                    <td className="py-2 pr-4 font-mono">{row.dsq ? "DSQ" : row.position}</td>
                    <td className="py-2 pr-4">
                      {row.name}
                      {row.penalties.length > 0 && (
                        <ul className="mt-1 text-caption text-warning">
                          {row.penalties.map((penalty) => (
                            <li key={penalty.id}>
                              <span className="sr-only">判罰：</span>
                              {penalty.label}：{penalty.reason}
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td className="py-2 pr-4">{row.carName}</td>
                    <td className="py-2 pr-4 font-mono">{row.laps}</td>
                    <td className="py-2 pr-4 font-mono">{lapTime(row.totalTimeMs)}</td>
                    <td className="py-2 font-mono">{lapTime(row.bestLapMs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
      {event.didNotStart.length > 0 && (
        <p className="mt-6 text-body text-ink-secondary">未出賽：{event.didNotStart.join("、")}</p>
      )}
    </section>
  );
}

/**
 * The profiles the host may reapply, as the open form lists them (only while the backend allows it, and only of
 * the same kind; the backend still checks everything). Null hides the form: not a manager, too late, or the
 * options were refused.
 */
async function profilesToReapply(event: RaceEventDetail): Promise<{ id: string; label: string }[] | null> {
  if (!event.viewer.canManage || !REAPPLY_STATUSES.includes(event.status)) return null;
  const options = await fetchRaceEventOptions();
  if (options.status !== "ok") return null;
  return options.data.profiles
    .filter((profile) => profile.timeAttack === (event.kind === "timed"))
    .map((profile) => ({
      id: profile.id,
      label: `${profile.name}（${profile.visibility === "private" ? "私人" : "共用"}・${profile.trackName ?? "賽道已不在清單"}）`,
    }));
}

/** The sign-up list, with the form while registering (race events only). */
function EntrySection({
  event,
  signedIn,
  folded = false,
}: {
  event: RaceEventDetail;
  signedIn: boolean;
  folded?: boolean;
}) {
  if (event.kind !== "race") return null;
  const taken = (carId: string) => event.entries.filter((entry) => entry.carId === carId).length;
  return (
    <section aria-labelledby="event-entries" className={folded ? "mt-6" : "mt-section-tight"}>
      {folded ? (
        <h3 id="event-entries" className="text-lead text-ink">
          報名名單
        </h3>
      ) : (
        <Heading level={2} id="event-entries">
          報名名單
        </Heading>
      )}
      <MetaLabel className="mt-2">{event.entries.length} 人</MetaLabel>
      {event.status === "registering" &&
        (signedIn ? (
          <div className="mt-6 flex flex-col gap-6">
            <JoinRaceEventForm
              action={joinRaceEventAction.bind(null, event.id)}
              choices={entryChoices(event.rules.cars.map((car) => ({ ...car, taken: taken(car.carId) })))}
              current={event.viewer.entry ? entryChoiceOf(event.viewer.entry) : null}
              previews={event.rules.cars.flatMap((car) =>
                car.skins.flatMap((skin) =>
                  skin.imageUrl ? [{ carName: car.name, name: skin.name, imageUrl: mediaUrl(skin.imageUrl) }] : [],
                ),
              )}
            />
            {event.viewer.entry && (
              <RaceEventStepForm id="event-leave" action={leaveRaceEventAction.bind(null, event.id)} label="取消報名" />
            )}
          </div>
        ) : (
          <p className="mt-6">
            <TextLink href="/member/login">登入會員後即可報名</TextLink>
          </p>
        ))}
      {event.entries.length > 0 && (
        <ul className="mt-6 divide-y divide-line-subtle border-y border-line-subtle">
          {event.entries.map((entry) => (
            <li key={entry.nickname} className="flex justify-between gap-4 py-3">
              <span>{entry.nickname}</span>
              <span className="text-ink-secondary">
                {entry.carName}・{entry.skinName}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** A timed event before its start: when it opens and closes, with a countdown once JavaScript runs. */
function TimedScheduleSection({ event }: { event: RaceEventDetail }) {
  if (event.kind !== "timed" || !event.startsAt || !event.endsAt) return null;
  const [startDate, startTime] = toTaipeiLocal(event.startsAt).split("T");
  return (
    <section aria-labelledby="event-schedule" className="mt-section-tight border-l-2 border-signal pl-4">
      <Heading level={2} id="event-schedule">
        開放時間
      </Heading>
      <p className="mt-3 text-body">
        {formatTaipeiDateTime(event.startsAt)} – {formatTaipeiDateTime(event.endsAt)}（台灣時間）
      </p>
      {event.status === "scheduled" && (
        <p className="mt-2 text-caption text-ink-secondary">
          距離開服 <Countdown startDate={startDate} startTime={startTime} className="font-mono text-ink" />
          ，時間到網站會自動開服，不用報名。
        </p>
      )}
    </section>
  );
}

function ManageSection({
  event,
  reapplyProfiles,
}: {
  event: RaceEventDetail;
  reapplyProfiles: { id: string; label: string }[] | null;
}) {
  if (!event.viewer.canManage) return null;
  return (
    <section aria-labelledby="event-manage" className="mt-section-tight flex flex-col gap-6">
      <Heading level={2} id="event-manage">
        管理
      </Heading>
      {event.status === "registering" && (
        <RaceEventStepForm
          id="event-lock"
          action={manageRaceEventAction.bind(null, event.id, "lock")}
          label="鎖定名單"
        />
      )}
      {event.status === "locked" && (
        <>
          <RaceEventStepForm
            id="event-start"
            action={manageRaceEventAction.bind(null, event.id, "start")}
            label="開服"
          />
          <RaceEventStepForm
            id="event-unlock"
            action={manageRaceEventAction.bind(null, event.id, "unlock")}
            label="解除鎖定"
          />
        </>
      )}
      {reapplyProfiles && (
        <ReapplyProfileForm
          action={reapplyRaceEventProfileAction.bind(null, event.id)}
          profiles={reapplyProfiles}
          currentProfileId={event.viewer.profileId}
        />
      )}
      {(event.status === "starting" || event.status === "running") && (
        <RaceEventStepForm
          id="event-abort"
          action={manageRaceEventAction.bind(null, event.id, "abort")}
          label="中止賽事"
          confirm="確定要中止，伺服器會立刻關閉"
        />
      )}
      {event.kind === "timed" && ["scheduled", "starting", "running"].includes(event.status) && event.endsAt && (
        <>
          <ExtendRaceEventForm
            action={extendRaceEventAction.bind(null, event.id)}
            endsAt={toTaipeiLocal(event.endsAt)}
          />
          <RaceEventStepForm
            id="event-finish"
            action={manageRaceEventAction.bind(null, event.id, "finish")}
            label="提早結束"
            confirm="確定要提早結束這場計時賽"
          />
        </>
      )}
    </section>
  );
}

/**
 * One racing event (spec race-events「賽事頁依階段排版」「成績頁」「加入伺服器」「正賽報名與挑車」): what leads
 * depends on the phase. Getting ready: the sign-ups (a race) or the opening times (timed). Live: how to join,
 * then results so far. Over: the results, with the rules and sign-ups folded away. Managing always comes last.
 */
export default async function RaceEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [event, member] = await Promise.all([fetchRaceEvent(id), fetchMemberProfile()]);
  if (!event) notFound();
  const reapplyProfiles = await profilesToReapply(event);
  const phase = eventPhase(event.status);
  const nextStep = nextStepText(event);
  const signedIn = !!member;

  return (
    <main id="main">
      <MatchAutoRefresh active={keepsRefreshing(event.status)} />
      <Section spacing="tight" labelledBy="page-title">
        <TextLink href="/games/assetto-corsa" className="text-body text-ink-secondary hover:text-ink">
          <span aria-hidden="true">←</span> Assetto Corsa 賽事
        </TextLink>
        <div className="mt-10">
          <PageHeader
            eyebrow={`ASSETTO CORSA / ${event.code}`}
            title={event.title}
            description={`${event.kind === "timed" ? "計時賽" : "正賽"}・${event.rules.track.name}・${
              event.serverName
            }・開場者 ${event.hostName}`}
          />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2" data-event-status>
          <RaceEventStatusBadge status={event.status} className="text-body" />
          {nextStep && <p className="text-body text-ink-secondary">{nextStep}</p>}
        </div>
        {event.championship && (
          <p className="mt-4 text-body">
            <TextLink href={`/games/assetto-corsa/championships/${event.championship.id}`}>
              {event.championship.title}・第 {event.championship.round} 站
            </TextLink>
          </p>
        )}

        {phase === "prepare" && (
          <>
            <EntrySection event={event} signedIn={signedIn} />
            <TimedScheduleSection event={event} />
            <RulesSection event={event} />
          </>
        )}

        {phase === "live" && (
          <>
            {event.viewer.join && <Join join={event.viewer.join} kind={event.kind} />}
            <ResultsSection event={event} />
            <RulesSection event={event} />
            <EntrySection event={event} signedIn={signedIn} />
          </>
        )}

        {phase === "over" && (
          <>
            <ResultsSection event={event} />
            <details className="mt-section-tight border-y border-line-subtle py-4" data-folded-details>
              <summary className="cursor-pointer text-lead text-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                規則、車種與報名名單
              </summary>
              <RulesSection event={event} folded />
              <EntrySection event={event} signedIn={signedIn} folded />
            </details>
          </>
        )}

        <ManageSection event={event} reapplyProfiles={reapplyProfiles} />
      </Section>
    </main>
  );
}
