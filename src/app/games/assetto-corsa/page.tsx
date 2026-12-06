import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { CoverBackdrop } from "@/components/brand/cover-backdrop";
import { CtaLink } from "@/components/brand/cta-link";
import { Heading } from "@/components/brand/typography";
import { PageHeader } from "@/components/brand/page-header";
import { Section } from "@/components/brand/section";
import { GameTabs } from "@/components/games/game-tabs";
import { GuideButton } from "@/components/guide/guide-button";
import { fetchMemberProfile, fetchRaceEvents } from "@/lib/member-session";
import { fetchGuide } from "@/lib/public-content-client";
import { cn } from "@/lib/utils";
import { formatTaipeiDateTime } from "@/utils/datetime";
import { GAME_PAGES } from "@/utils/game-pages";
import { RaceEventStatusBadge } from "@/components/racing/race-event-status-badge";
import { EVENT_SECTIONS } from "@/utils/race-event";

export const metadata: Metadata = pageMetadata({
  title: "Assetto Corsa 賽事",
  description: "XenoPhobiA 的 Assetto Corsa 賽車賽事：正賽在網站報名挑車，計時賽到時間自動開服。",
  path: "/games/assetto-corsa",
});

/** The Assetto Corsa game page's 賽事 tab (spec race-events「Assetto Corsa 遊戲頁」). */
export default async function AssettoCorsaPage() {
  const [events, member, joinGuide] = await Promise.all([
    fetchRaceEvents(),
    fetchMemberProfile(),
    fetchGuide("race-join").catch(() => null),
  ]);

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <PageHeader
          eyebrow="GAMES / ASSETTO CORSA"
          title="Assetto Corsa 賽事"
          description="正賽在網站報名挑車；計時賽到時間自動開服，登入的會員都能進。"
          actions={
            joinGuide || member?.canHostRaceEvents ? (
              <>
                <GuideButton guide={joinGuide} label="怎麼參加？" />
                {member?.canHostRaceEvents && <CtaLink href="/games/assetto-corsa/new" label="開設賽事" />}
              </>
            ) : undefined
          }
        />
        <GameTabs
          game={GAME_PAGES.ac}
          current="/games/assetto-corsa"
          canManageRaceProfiles={member?.canManageRaceProfiles ?? false}
        />
        {events.length === 0 && <p className="mt-section-tight text-body text-ink-secondary">目前還沒有賽事。</p>}
        {EVENT_SECTIONS.map((section) => {
          const items = events.filter((event) => section.statuses.includes(event.status));
          if (items.length === 0) return null;
          return (
            <section key={section.title} aria-labelledby={`events-${section.title}`} className="mt-section-tight">
              <Heading level={2} id={`events-${section.title}`}>
                {section.title}
              </Heading>
              <ul className="mt-4 divide-y divide-line-subtle border-y border-line-subtle">
                {items.map((event) => (
                  <li
                    key={event.id}
                    className={cn(
                      "relative isolate flex flex-col gap-1 overflow-hidden py-4 sm:flex-row sm:items-baseline sm:justify-between",
                      event.trackImageUrl && "px-3",
                    )}
                  >
                    <CoverBackdrop src={event.trackImageUrl} />
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <RaceEventStatusBadge status={event.status} />
                        <Link
                          href={`/games/assetto-corsa/events/${event.id}`}
                          className="text-lead text-ink underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                        >
                          <span className="font-mono text-ink-muted">{event.code}</span> {event.title}
                        </Link>
                      </div>
                      <p className="text-caption text-ink-secondary">
                        {event.kind === "timed" ? "計時賽" : "正賽"}・{event.trackName}
                        {event.kind === "race" ? `・${event.entryCount} 人報名` : ""}
                        {event.party && (
                          <>
                            ・
                            <Link
                              href={`/party/${event.party.id}`}
                              className="underline underline-offset-4 hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                            >
                              {event.party.title}
                            </Link>
                          </>
                        )}
                      </p>
                    </div>
                    <p className="text-caption text-ink-muted">
                      {event.kind === "timed" && event.startsAt && event.endsAt
                        ? `${formatTaipeiDateTime(event.startsAt)} – ${formatTaipeiDateTime(event.endsAt)}`
                        : event.startsAt
                          ? formatTaipeiDateTime(event.startsAt)
                          : `開場者：${event.hostName}`}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </Section>
    </main>
  );
}
