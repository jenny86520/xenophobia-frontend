import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import type { QueueStatus } from "@/types/queue";

let pathname = "/news";
jest.mock("next/navigation", () => ({ usePathname: () => pathname }));
const alertStop = jest.fn();
jest.mock("./pop-alert", () => ({ alertPop: jest.fn(() => alertStop) }));

import { alertPop } from "./pop-alert";
import { INDICATOR_REFRESH_MS, QueueIndicator, resetAnnouncedPops } from "./queue-indicator";

const queued: QueueStatus = { state: "queued", queuedAt: "2026-11-30T12:00:00.000Z", waitingForServer: false };
const pop: QueueStatus = { state: "pop", expiresAt: "2026-11-30T12:05:00.000Z", accepted: false };

/** The status route answers these in turn (the last one again after that). */
function answers(...bodies: QueueStatus[]) {
  const queue = [...bodies];
  global.fetch = jest.fn(() => {
    const body = queue.length > 1 ? queue.shift()! : queue[0];
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
  }) as unknown as typeof fetch;
}

async function poll() {
  await act(async () => {
    jest.advanceTimersByTime(INDICATOR_REFRESH_MS);
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date("2026-11-30T12:03:05.000Z"));
  jest.clearAllMocks();
  resetAnnouncedPops();
  pathname = "/news";
  Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
});

afterEach(() => {
  jest.useRealTimers();
});

describe("QueueIndicator", () => {
  it("is in the server HTML, so it shows without JavaScript", () => {
    const html = renderToString(<QueueIndicator initial={queued} />);
    expect(html).toContain("排隊中");
    expect(html).toContain('href="/games/cs2/queue"');
  });

  it("says queued with the time waited and links to the queue page", () => {
    render(<QueueIndicator initial={queued} />);
    const link = screen.getByRole("link", { name: /排隊中/ });
    expect(link).toHaveAttribute("href", "/games/cs2/queue");
    expect(link).toHaveTextContent("3:05");
  });

  it("says when the pool waits for a server", () => {
    render(<QueueIndicator initial={{ ...queued, waitingForServer: true }} />);
    expect(screen.getByRole("link")).toHaveTextContent("排隊中・等待伺服器");
  });

  it("shows a pop with the seconds left and the member's answer", () => {
    render(<QueueIndicator initial={pop} />);
    expect(screen.getByRole("link", { name: /找到對戰了・前往接受/ })).toHaveTextContent("115 秒");
  });

  it("links to the match once it is made", () => {
    render(<QueueIndicator initial={{ state: "match", match: { id: "m9", title: "排隊對戰 11/30 20:00" } }} />);
    expect(screen.getByRole("link", { name: "對戰已成立：排隊對戰 11/30 20:00" })).toHaveAttribute(
      "href",
      "/matches/m9",
    );
  });

  it("is left out on the queue page itself, and when idle", () => {
    pathname = "/games/cs2/queue";
    const { container, rerender } = render(<QueueIndicator initial={queued} />);
    expect(container).toBeEmptyDOMElement();
    pathname = "/news";
    rerender(<QueueIndicator initial={{ state: "idle" }} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("follows the state through the status route and alerts once per pop", async () => {
    answers(pop, pop, { ...pop, accepted: true });
    const { unmount } = render(<QueueIndicator initial={queued} />);
    expect(alertPop).not.toHaveBeenCalled();
    await poll();
    expect(global.fetch).toHaveBeenCalledWith("/games/cs2/queue/status", { cache: "no-store" });
    expect(screen.getByRole("link")).toHaveTextContent("找到對戰了");
    expect(alertPop).toHaveBeenCalledTimes(1);
    await poll();
    expect(alertPop).toHaveBeenCalledTimes(1);
    // Answering stops the flashing.
    await poll();
    expect(screen.getByRole("link")).toHaveTextContent("已接受");
    expect(alertStop).toHaveBeenCalled();
    unmount();

    // A remount (the layout re-rendering after an action) never announces the same pop again.
    render(<QueueIndicator initial={pop} />);
    expect(alertPop).toHaveBeenCalledTimes(1);
  });

  it("disappears once the member is out of the pool or signed out", async () => {
    answers({ state: "idle" });
    const { container } = render(<QueueIndicator initial={queued} />);
    await poll();
    expect(container).toBeEmptyDOMElement();
    await poll();
    expect(global.fetch).toHaveBeenCalledTimes(1);

    global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 401 })) as unknown as typeof fetch;
    const again = render(<QueueIndicator initial={queued} />);
    await poll();
    expect(again.container).toBeEmptyDOMElement();
  });

  it("asks only while the tab is visible, unless a pop waits", async () => {
    answers(queued);
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    const { unmount } = render(<QueueIndicator initial={queued} />);
    await poll();
    expect(global.fetch).not.toHaveBeenCalled();
    unmount();

    answers(pop);
    render(<QueueIndicator initial={pop} />);
    await poll();
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
