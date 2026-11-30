import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/brand/page-header";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { MEDALS } from "@/components/legends/medals";
import { DownloadAction } from "@/components/racing/prepare-list";
import { fetchRaceTrack } from "@/lib/public-content-client";
import { cn } from "@/lib/utils";
import type { LapBoard } from "@/types/race-leaderboard";
import { formatTaipeiDateTime } from "@/utils/datetime";
import { lapBoardHref, queryValue } from "@/utils/lap-board";
import { lapTime, SESSION_TEXT } from "@/utils/race-event";

export const metadata: Metadata = { title: "Assetto Corsa 計時排行" };

const filterLinkClasses = (active: boolean) =>
  cn(
    "rounded-sm border px-3 py-1 text-caption focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
    active ? "border-signal text-ink" : "border-line text-ink-secondary hover:border-line-strong hover:text-ink",
  );

/** The car filter as links (no JavaScript), keeping the driver filter. */
function CarFilter({ board, car, driver }: { board: LapBoard; car?: string; driver?: string }) {
  if (board.cars.length < 2 && !car) return null;
  return (
    <nav aria-label="車種篩選" className="mt-8 flex flex-wrap gap-2">
      <Link
        href={lapBoardHref(board.track.id, { driver })}
        aria-current={!car ? "page" : undefined}
        className={filterLinkClasses(!car)}
      >
        全部車種
      </Link>
      {board.cars.map((item) => {
        const active = car?.toLowerCase() === item.folder.toLowerCase();
        return (
          <Link
            key={item.folder}
            href={lapBoardHref(board.track.id, { car: item.folder, driver })}
            aria-current={active ? "page" : undefined}
            className={filterLinkClasses(active)}
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

/** One track's lap leaderboard (spec race-leaderboards「排行榜的列與名次」「篩選」): public. */
export default async function LapBoardPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const car = queryValue(query.car);
  const driver = queryValue(query.driver);
  const board = await fetchRaceTrack(id, car, driver);
  if (!board) notFound();

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <TextLink href="/games/assetto-corsa/tracks" className="text-body text-ink-secondary hover:text-ink">
          <span aria-hidden="true">←</span> Assetto Corsa 計時排行
        </TextLink>
        <div className="mt-10">
          <PageHeader
            eyebrow="ASSETTO CORSA / LAP TIMES"
            title={board.track.name}
            description="每位會員每種車的最佳一圈；名次是全榜的名次，篩選不會改變。"
          />
        </div>
        {board.track.download && (
          <p className="mt-4 text-body" data-track-download>
            <span className="text-ink-muted">賽道下載：</span>
            <DownloadAction download={board.track.download} label={board.track.name} />
          </p>
        )}
        <CarFilter board={board} car={car} driver={driver} />
        {driver && (
          <p className="mt-4 text-body text-ink-secondary">
            只看 {driver}・<TextLink href={lapBoardHref(board.track.id, { car })}>清除車手篩選</TextLink>
          </p>
        )}

        {board.entries.length === 0 ? (
          <p className="mt-section-tight text-body text-ink-secondary">
            {board.filtered ? (
              <>
                沒有符合的成績。<TextLink href={lapBoardHref(board.track.id)}>清除篩選</TextLink>
              </>
            ) : (
              "這條賽道還沒有圈速。"
            )}
          </p>
        ) : (
          <div
            role="region"
            aria-label={`${board.track.name}計時排行`}
            tabIndex={0}
            className="relative mt-8 overflow-x-auto focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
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
                    圈速
                  </th>
                  <th scope="col" className="py-2 pr-6 font-normal">
                    車種
                  </th>
                  <th scope="col" className="py-2 font-normal">
                    來源
                  </th>
                </tr>
              </thead>
              <tbody>
                {board.entries.map((entry) => (
                  <tr key={`${entry.place}`} className="border-b border-line-subtle">
                    <td className="py-3 pr-4">
                      <span className="inline-flex items-center gap-2 font-mono">
                        {MEDALS[entry.place] && (
                          <Trophy aria-hidden="true" className={cn("size-4 shrink-0", MEDALS[entry.place].text)} />
                        )}
                        {entry.place}
                      </span>
                    </td>
                    <th scope="row" className="sticky left-0 z-10 bg-background py-3 pr-6 text-left font-normal">
                      <Link
                        href={lapBoardHref(board.track.id, { car, driver: entry.nickname })}
                        className="underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                      >
                        {entry.nickname}
                      </Link>
                    </th>
                    <td className="py-3 pr-6 font-mono font-semibold tabular-nums">{lapTime(entry.lapMs)}</td>
                    <td className="py-3 pr-6">{entry.carName}</td>
                    <td className="py-3 text-caption text-ink-secondary">
                      {entry.event ? (
                        <TextLink href={`/games/assetto-corsa/events/${entry.event.id}`}>
                          {entry.event.code} {entry.event.title}
                        </TextLink>
                      ) : (
                        "已刪除的賽事"
                      )}
                      ・{SESSION_TEXT[entry.sessionType] ?? entry.sessionType}
                      {entry.lapAt ? `・${formatTaipeiDateTime(entry.lapAt)}` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </main>
  );
}
