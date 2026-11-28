import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/brand/page-header";
import { PlainText } from "@/components/brand/plain-text";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { Heading } from "@/components/brand/typography";
import { MEDALS } from "@/components/legends/medals";
import { fetchRaceChampionship } from "@/lib/public-content-client";
import { cn } from "@/lib/utils";
import type { RaceChampionshipDetail } from "@/types/race-championship";
import type { RaceEventStatus } from "@/types/race-event";
import { formatTaipeiDate, formatTaipeiDateTime } from "@/utils/datetime";
import { RACE_EVENT_STATUS_TEXT } from "@/utils/race-event";

export const metadata: Metadata = { title: "Assetto Corsa 盃賽" };

/** Shown for a round without points for that driver (did not race, or the round gave none yet). */
const NO_POINTS = "—";

function Rounds({ championship }: { championship: RaceChampionshipDetail }) {
  return (
    <section aria-labelledby="championship-rounds" className="mt-section-tight">
      <Heading level={2} id="championship-rounds">
        賽程
      </Heading>
      {championship.rounds.length === 0 ? (
        <p className="mt-4 text-body text-ink-secondary">還沒有加入任何賽事。</p>
      ) : (
        <ol className="mt-4 divide-y divide-line-subtle border-y border-line-subtle">
          {championship.rounds.map((round) => (
            <li
              key={round.eventId}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between"
            >
              <div className="flex flex-col gap-1">
                <span className="text-caption text-ink-muted">第 {round.round} 站</span>
                <Link
                  href={`/games/assetto-corsa/events/${round.eventId}`}
                  className="text-lead text-ink underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className="font-mono text-ink-muted">{round.code}</span> {round.title}
                </Link>
              </div>
              <p className="text-caption text-ink-secondary">
                {RACE_EVENT_STATUS_TEXT[round.status as RaceEventStatus] ?? round.status}・{round.trackName}
                {round.startsAt ? `・${formatTaipeiDateTime(round.startsAt)}` : ""}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Standings({ championship }: { championship: RaceChampionshipDetail }) {
  return (
    <section aria-labelledby="championship-standings" className="mt-section-tight">
      <Heading level={2} id="championship-standings">
        車手排名
      </Heading>
      {championship.standings.length === 0 ? (
        <p className="mt-4 text-body text-ink-secondary">還沒有積分。完賽的正賽才會計分。</p>
      ) : (
        <div
          role="region"
          aria-label="車手排名表"
          tabIndex={0}
          className="relative mt-4 overflow-x-auto focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <table className="w-full min-w-max border-collapse text-left text-body">
            <thead>
              <tr className="border-b border-line text-caption text-ink-muted">
                <th scope="col" className="py-2 pr-4 font-normal">
                  名次
                </th>
                <th scope="col" className="sticky left-0 z-10 bg-background py-2 pr-6 font-normal">
                  車手
                </th>
                <th scope="col" className="py-2 pr-6 font-normal">
                  總積分
                </th>
                {championship.rounds.map((round) => (
                  <th key={round.eventId} scope="col" className="py-2 pr-4 font-normal whitespace-nowrap">
                    第 {round.round} 站<span className="sr-only">（{round.code}）</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {championship.standings.map((entry) => (
                <tr key={`${entry.place}-${entry.nickname}`} className="border-b border-line-subtle">
                  <td className="py-3 pr-4">
                    <span className="inline-flex items-center gap-2 font-mono">
                      {MEDALS[entry.place] && (
                        <Trophy aria-hidden="true" className={cn("size-4 shrink-0", MEDALS[entry.place].text)} />
                      )}
                      {entry.place}
                    </span>
                  </td>
                  <th scope="row" className="sticky left-0 z-10 bg-background py-3 pr-6 text-left font-normal">
                    {entry.nickname}
                  </th>
                  <td className="py-3 pr-6 font-mono font-semibold">{entry.total}</td>
                  {entry.perRound.map((points, index) => (
                    <td key={championship.rounds[index]?.eventId ?? index} className="py-3 pr-4 font-mono">
                      {points === null ? (
                        <>
                          <span aria-hidden="true">{NO_POINTS}</span>
                          <span className="sr-only">沒有積分</span>
                        </>
                      ) : (
                        points
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** One championship: its rounds and the drivers' standings (spec race-championships「前台盃賽頁」). */
export default async function RaceChampionshipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const championship = await fetchRaceChampionship(id);
  if (!championship) notFound();

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <TextLink href="/games/assetto-corsa/championships" className="text-body text-ink-secondary hover:text-ink">
          <span aria-hidden="true">←</span> Assetto Corsa 盃賽
        </TextLink>
        <div className="mt-10">
          <PageHeader
            eyebrow="ASSETTO CORSA / CHAMPIONSHIP"
            title={championship.title}
            description={`${championship.endedAt ? `已結束（${formatTaipeiDate(championship.endedAt)}）・` : ""}共 ${championship.rounds.length} 站・已完賽 ${
              championship.rounds.filter((round) => round.status === "finished").length
            } 站`}
          />
        </div>
        {championship.description && (
          <PlainText text={championship.description} headingLevel={2} className="mt-8 max-w-none" />
        )}
        <Rounds championship={championship} />
        <Standings championship={championship} />
      </Section>
    </main>
  );
}
