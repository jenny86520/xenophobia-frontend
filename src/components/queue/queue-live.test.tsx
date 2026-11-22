import { act, render, screen } from "@testing-library/react";
import { NotificationOptIn, PopCountdown, POP_TITLE, QUEUE_REFRESH_MS, QueueLive } from "./queue-live";

const mockRefresh = jest.fn();
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mockRefresh, push: mockPush }) }));

const notifications: string[] = [];
class FakeNotification {
  static permission: NotificationPermission = "granted";
  static requestPermission = jest.fn(() => Promise.resolve<NotificationPermission>("granted"));
  constructor(title: string) {
    notifications.push(title);
  }
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  notifications.length = 0;
  document.title = "排隊";
  FakeNotification.permission = "granted";
  Object.defineProperty(window, "Notification", { value: FakeNotification, configurable: true, writable: true });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
  });
});

afterEach(() => {
  jest.useRealTimers();
});

describe("QueueLive", () => {
  it("refreshes every 3 seconds while queued, and not otherwise", () => {
    const { rerender } = render(<QueueLive active popId={null} matchHref={null} />);
    act(() => jest.advanceTimersByTime(QUEUE_REFRESH_MS * 2));
    expect(mockRefresh).toHaveBeenCalledTimes(2);
    rerender(<QueueLive active={false} popId={null} matchHref={null} />);
    mockRefresh.mockClear();
    act(() => jest.advanceTimersByTime(QUEUE_REFRESH_MS * 2));
    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it("flashes the title and notifies once when a pop appears, restoring the title afterwards", () => {
    const { rerender } = render(<QueueLive active popId={null} matchHref={null} />);
    rerender(<QueueLive active popId="pop1" matchHref={null} />);
    expect(notifications).toEqual([POP_TITLE]);
    act(() => jest.advanceTimersByTime(1000));
    expect(document.title).toBe(`【${POP_TITLE}】`);
    rerender(<QueueLive active popId="pop1" matchHref={null} />);
    expect(notifications).toHaveLength(1);
    rerender(<QueueLive active popId={null} matchHref={null} />);
    expect(document.title).toBe("排隊");
  });

  it("never notifies without permission", () => {
    FakeNotification.permission = "default";
    render(<QueueLive active popId="pop1" matchHref={null} />);
    expect(notifications).toHaveLength(0);
  });

  it("goes to the match once it is made", () => {
    render(<QueueLive active={false} popId={null} matchHref="/matches/m9" />);
    expect(mockPush).toHaveBeenCalledWith("/matches/m9");
  });
});

describe("PopCountdown", () => {
  it("counts down to the deadline after hydration", () => {
    jest.setSystemTime(new Date("2026-11-22T13:30:00.000Z"));
    render(<PopCountdown expiresAt="2026-11-22T13:31:00.000Z" />);
    act(() => jest.advanceTimersByTime(10));
    expect(screen.getByText("60")).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(20_000));
    expect(screen.getByText("40")).toBeInTheDocument();
  });
});

describe("NotificationOptIn", () => {
  it("offers to switch notifications on while the browser has not asked", () => {
    FakeNotification.permission = "default";
    render(<NotificationOptIn />);
    act(() => screen.getByRole("button", { name: "開啟成局通知" }).click());
    expect(FakeNotification.requestPermission).toHaveBeenCalled();
  });

  it("says so once allowed", () => {
    render(<NotificationOptIn />);
    expect(screen.getByText("成局時會跳出系統通知。")).toBeInTheDocument();
  });
});
