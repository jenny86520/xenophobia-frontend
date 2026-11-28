import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MetaLabel } from "@/components/brand/meta-label";
import { PageHeader } from "@/components/brand/page-header";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { Heading } from "@/components/brand/typography";
import { MatchAutoRefresh } from "@/components/match/veto-live";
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
import {
  bopCells,
  isLive,
  lapTime,
  RACE_EVENT_STATUS_TEXT,
  REAPPLY_STATUSES,
  ruleRows,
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

/** The snapshot's rules as two tables (spec race-events「成績頁」): the settings, then the cars with their BOP. */
function Rules({ event }: { event: RaceEventDetail }) {
  return (
    <section aria-labelledby="event-rules" className="mt-section-tight">
      <Heading level={2} id="event-rules">
        規則
      </Heading>
      <div className="relative mt-4 overflow-x-auto" role="region" aria-label="規則表" tabIndex={0}>
        <table className="w-full min-w-[24rem] border-collapse text-left text-body">
          <caption className="sr-only">規則</caption>
          <tbody>
            {ruleRows(event.rules, event.profileName).map((row) => (
              <tr key={row.label} className="border-b border-line-subtle">
                <th scope="row" className="w-40 py-2 pr-4 align-top font-normal text-ink-muted">
                  {row.label}
                </th>
                <td className="py-2">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="relative mt-6 overflow-x-auto" role="region" aria-label="車種表" tabIndex={0}>
        <table className="w-full min-w-[28rem] border-collapse text-left text-body">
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
              <th scope="col" className="py-2 font-normal">
                進氣限制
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
                  <td className="py-2 font-mono">{bop.restrictor}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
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

function Results({ event }: { event: RaceEventDetail }) {
  if (event.results.length === 0 && event.didNotStart.length === 0) return null;
  const racesOf = event.results.filter((session) => session.sessionType === "RACE").length;
  return (
    <section aria-labelledby="event-results" className="mt-section-tight">
      <Heading level={2} id="event-results">
        成績
      </Heading>
      {event.results.map((session) => {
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

/** One racing event (spec race-events「成績頁」「加入伺服器」「正賽報名與挑車」). */
export default async function RaceEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [event, member] = await Promise.all([fetchRaceEvent(id), fetchMemberProfile()]);
  if (!event) notFound();
  const taken = (carId: string) => event.entries.filter((entry) => entry.carId === carId).length;
  const reapplyProfiles = await profilesToReapply(event);

  return (
    <main id="main">
      <MatchAutoRefresh active={isLive(event.status)} />
      <Section spacing="tight" labelledBy="page-title">
        <TextLink href="/games/assetto-corsa" className="text-body text-ink-secondary hover:text-ink">
          <span aria-hidden="true">←</span> Assetto Corsa 賽事
        </TextLink>
        <div className="mt-10">
          <PageHeader
            eyebrow={`ASSETTO CORSA / ${event.code}`}
            title={event.title}
            description={`${RACE_EVENT_STATUS_TEXT[event.status]}・${event.kind === "timed" ? "計時賽" : "正賽"}・${
              event.serverName
            }・開場者 ${event.hostName}`}
          />
        </div>
        {event.championship && (
          <p className="mt-4 text-body">
            <TextLink href={`/games/assetto-corsa/championships/${event.championship.id}`}>
              {event.championship.title}・第 {event.championship.round} 站
            </TextLink>
          </p>
        )}
        {event.kind === "timed" && event.startsAt && event.endsAt && (
          <p className="mt-4 text-body text-ink-secondary">
            {formatTaipeiDateTime(event.startsAt)} – {formatTaipeiDateTime(event.endsAt)}（台灣時間）
          </p>
        )}

        {event.viewer.join && <Join join={event.viewer.join} kind={event.kind} />}

        <Rules event={event} />
        {event.trackId && (
          <p className="mt-4 text-body">
            <TextLink href={lapBoardHref(event.trackId)}>本賽道計時排行</TextLink>
          </p>
        )}

        {event.kind === "race" && (
          <section aria-labelledby="event-entries" className="mt-section-tight">
            <Heading level={2} id="event-entries">
              報名名單
            </Heading>
            <MetaLabel className="mt-2">{event.entries.length} 人</MetaLabel>
            {event.entries.length > 0 && (
              <ul className="mt-4 divide-y divide-line-subtle border-y border-line-subtle">
                {event.entries.map((entry) => (
                  <li key={entry.nickname} className="flex justify-between gap-4 py-3">
                    <span>{entry.nickname}</span>
                    <span className="text-ink-secondary">{entry.carName}</span>
                  </li>
                ))}
              </ul>
            )}
            {event.status === "registering" &&
              (member ? (
                <div className="mt-6 flex flex-col gap-6">
                  <JoinRaceEventForm
                    action={joinRaceEventAction.bind(null, event.id)}
                    cars={event.rules.cars.map((car) => ({
                      carId: car.carId,
                      name: car.name,
                      maxCount: car.maxCount,
                      taken: taken(car.carId),
                    }))}
                    currentCarId={event.viewer.entry?.carId ?? null}
                  />
                  {event.viewer.entry && (
                    <RaceEventStepForm
                      id="event-leave"
                      action={leaveRaceEventAction.bind(null, event.id)}
                      label="取消報名"
                    />
                  )}
                </div>
              ) : (
                <p className="mt-6">
                  <TextLink href="/member/login">登入會員後即可報名</TextLink>
                </p>
              ))}
          </section>
        )}

        {event.viewer.canManage && (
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
        )}

        <Results event={event} />
      </Section>
    </main>
  );
}
