import { Download, Gamepad2 } from "lucide-react";
import { ctaPrimaryClasses } from "@/components/brand/cta-link";
import { MetaLabel } from "@/components/brand/meta-label";
import { cn } from "@/lib/utils";
import type { MatchConnect, MatchMvp, MatchServer, MatchStatus } from "@/types/match";
import { swingText } from "@/utils/rating";

/** Statuses in which the server moves on its own, so the match room refreshes itself. */
export const SERVER_LIVE_STATUSES: readonly MatchStatus[] = ["server_starting", "server_ready", "in_game"];

const STATUS_TEXT: Partial<Record<MatchStatus, string>> = {
  server_starting: "正在準備伺服器，可能需要幾分鐘（伺服器開機時會先檢查更新）。",
  server_ready:
    "伺服器已就緒：進入遊戲後會自動分到自己的隊伍，十人都進來後約 10 秒自動開始刀戰，刀戰贏的一方在聊天輸入 !stay 或 !switch 選邊。",
  in_game: "比賽進行中。",
  completed: "比賽已結束。",
};

/** server_ready before the backend saw the server answer on the final map: no way in yet. */
export const LOADING_TEXT = "伺服器正在載入比賽，馬上就能加入。";

/** The status line; an older backend sends no `joinable`, taken as joinable. */
function statusText(status: MatchStatus, server: MatchServer): string | undefined {
  if (status === "server_ready" && server.joinable === false) return LOADING_TEXT;
  return STATUS_TEXT[status];
}

function Score({
  server,
  completed,
  teamNames,
}: {
  server: MatchServer;
  completed: boolean;
  teamNames: { A: string; B: string };
}) {
  if (completed && server.resultSource === "closed") {
    return (
      <p className="text-lead text-ink">
        未記錄比分
        <span className="ml-2 text-body text-ink-muted">（管理者標記為已完成，不計入評分）</span>
      </p>
    );
  }
  if (server.scoreA === null || server.scoreB === null) return null;
  const result = !completed ? null : server.winner ? `${teamNames[server.winner]}獲勝` : "平手";
  return (
    <div className="flex flex-col gap-4">
      {/* Each team's name over its own score, so a long name (up to 20 characters, spaces or not)
          wraps inside its own column and never pushes the other team's name or the score around. */}
      <div
        role="img"
        className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-x-4 text-ink"
        aria-label={`${teamNames.A} ${server.scoreA} 比 ${teamNames.B} ${server.scoreB}`}
      >
        <ScoreSide name={teamNames.A} score={server.scoreA} won={completed && server.winner === "A"} />
        <span className="pb-1 font-mono text-h1 text-ink-muted">:</span>
        <ScoreSide name={teamNames.B} score={server.scoreB} won={completed && server.winner === "B"} />
      </div>
      {result && (
        <p className="text-lead text-ink">
          {result}
          {server.resultSource === "manual" && (
            <span className="ml-2 text-body text-ink-muted">（比分為手動輸入）</span>
          )}
          {server.resultSource === "demo" && <span className="ml-2 text-body text-ink-muted">（依 demo）</span>}
        </p>
      )}
    </div>
  );
}

/**
 * 「MVP：甲、乙（SWING +8.0%）」 under the final score (spec scrim-match-server 場次 MVP): the backend
 * decides who; ties share the line and the value.
 */
export function mvpText(mvp: readonly MatchMvp[]): string | null {
  if (mvp.length === 0) return null;
  return `MVP：${mvp.map((m) => m.name).join("、")}（SWING ${swingText(mvp[0].swing)}）`;
}

/** One team in the score: its name (wrapping, at most three lines) over its number. */
function ScoreSide({ name, score, won }: { name: string; score: number; won: boolean }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-2 text-center">
      <span
        data-team-name
        className={cn(
          "line-clamp-3 text-body [overflow-wrap:anywhere] text-balance",
          won ? "text-ink" : "text-ink-secondary",
        )}
      >
        {name}
      </span>
      <span className="font-mono text-h1 tabular-nums">{score}</span>
    </span>
  );
}

function Connect({ connect }: { connect: MatchConnect }) {
  return (
    <div className="flex flex-col gap-3">
      {/* A plain link: steam:// opens the game, which next/link cannot do. It joins only while CS2
          is running: a closed CS2 starts but stays in the menu (tested 2026-11-06), hence the hint. */}
      <a href={connect.url} className={ctaPrimaryClasses("default", "self-start")}>
        <Gamepad2 aria-hidden="true" className="size-5" />
        進入遊戲
      </a>
      <p className="text-body text-ink">
        請先開啟 CS2，進到主選單後再按「進入遊戲」；遊戲沒開時按只會打開遊戲、不會連線。
      </p>
      <p className="text-caption text-ink-muted">
        沒有反應時，在遊戲主控台輸入
        <span className="mx-1 font-mono text-ink">{`connect ${connect.address}; password ${connect.password}`}</span>
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-body">
        <dt className="text-ink-secondary">位址</dt>
        <dd className="font-mono text-ink">{connect.address}</dd>
        <dt className="text-ink-secondary">密碼</dt>
        <dd className="font-mono text-ink">{connect.password}</dd>
      </dl>
    </div>
  );
}

/**
 * The match on its game server, in the middle of the match room: what is happening, the server, the
 * live or final score by team name. The match's players and managers also get how to join. While the
 * match runs each player's numbers sit beside them in the team columns; once completed they are in
 * the scoreboard below the room.
 */
export function MatchServerPanel({
  status,
  server,
  connect,
  teamNames,
  demoHref = null,
  mvp = [],
}: {
  status: MatchStatus;
  server: MatchServer;
  connect: MatchConnect | null;
  teamNames: { A: string; B: string };
  /** Where this viewer downloads the demo (a finished match's players and creator), else null. */
  demoHref?: string | null;
  /** The completed match's MVPs (missing from an older backend). */
  mvp?: readonly MatchMvp[];
}) {
  const completed = status === "completed";
  const text = statusText(status, server);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        {text && (
          <p role="status" className="text-body text-ink">
            {text}
          </p>
        )}
        {server.serverName && <MetaLabel>{`伺服器：${server.serverName}`}</MetaLabel>}
      </div>
      <Score server={server} completed={completed} teamNames={teamNames} />
      {completed && mvpText(mvp) && (
        <p data-match-mvp className="text-lead text-gold">
          {mvpText(mvp)}
        </p>
      )}
      {connect && <Connect connect={connect} />}
      {completed && server.resultSource === "manual" && (
        <p className="text-body text-ink-secondary">手動輸入比分的場次沒有玩家數據。</p>
      )}
      {completed && demoHref && (
        // A plain link: the browser saves the file the Route Handler relays.
        <a href={demoHref} download className="link-with-icon inline-flex w-fit items-center gap-2 text-body text-ink">
          <Download aria-hidden="true" className="size-[0.9em] shrink-0" />
          <span className="link-underline">下載 demo</span>
        </a>
      )}
    </div>
  );
}
