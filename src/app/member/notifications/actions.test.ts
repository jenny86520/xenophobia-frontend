const mockMemberFetch = jest.fn();
const mockRedirect = jest.fn();
const mockClear = jest.fn();
const mockRevalidate = jest.fn();

jest.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => mockRevalidate(...args) }));
jest.mock("next/navigation", () => ({
  redirect: (path: string) => {
    mockRedirect(path);
    throw new Error(`REDIRECT ${path}`);
  },
}));
jest.mock("@/lib/member-session", () => ({
  memberFetch: (path: string, init: RequestInit) => mockMemberFetch(path, init),
  clearMemberToken: () => mockClear(),
}));

import { markAllNotificationsReadAction, markNotificationReadAction, openNotificationAction } from "./actions";

function itemForm(source: string, id: string, href?: string): FormData {
  const form = new FormData();
  form.append("source", source);
  form.append("id", id);
  if (href !== undefined) form.append("href", href);
  return form;
}

beforeEach(() => {
  mockMemberFetch.mockReset().mockResolvedValue({ ok: true, status: 204 });
  mockRedirect.mockReset();
  mockClear.mockReset();
  mockRevalidate.mockReset();
});

describe("openNotificationAction", () => {
  it("marks a personal notification read, then opens its page", async () => {
    await expect(openNotificationAction(itemForm("notification", "n1", "/matches/m1"))).rejects.toThrow(
      "REDIRECT /matches/m1",
    );
    expect(mockMemberFetch).toHaveBeenCalledWith("/api/member/notifications/read", {
      method: "POST",
      body: JSON.stringify({ ids: ["n1"] }),
    });
    expect(mockRevalidate).toHaveBeenCalledWith("/", "layout");
  });

  it("marks a news message through the news read records", async () => {
    await expect(openNotificationAction(itemForm("news", "x1", "/news/x1"))).rejects.toThrow();
    expect(mockMemberFetch).toHaveBeenCalledWith("/api/member/news/read", {
      method: "POST",
      body: JSON.stringify({ ids: ["x1"] }),
    });
  });

  it("never leaves the site for a tampered link", async () => {
    for (const href of ["https://evil.example", "//evil.example", "/\\evil.example"]) {
      await openNotificationAction(itemForm("notification", "n1", href));
    }
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("ignores an unknown source", async () => {
    await openNotificationAction(itemForm("other", "n1"));
    expect(mockMemberFetch).not.toHaveBeenCalled();
  });

  it("signs in again on 401 and goes to the member page on 428", async () => {
    mockMemberFetch.mockResolvedValueOnce({ ok: false, status: 401 });
    await expect(openNotificationAction(itemForm("notification", "n1", "/shop"))).rejects.toThrow(
      "REDIRECT /member/login",
    );
    expect(mockClear).toHaveBeenCalled();
    mockMemberFetch.mockResolvedValueOnce({ ok: false, status: 428 });
    await expect(openNotificationAction(itemForm("notification", "n1", "/shop"))).rejects.toThrow("REDIRECT /member");
  });

  it("still opens the page when the backend cannot be reached", async () => {
    mockMemberFetch.mockRejectedValueOnce(new Error("down"));
    await expect(openNotificationAction(itemForm("notification", "n1", "/shop"))).rejects.toThrow("REDIRECT /shop");
  });
});

describe("markNotificationReadAction and markAllNotificationsReadAction", () => {
  it("marks one item without leaving the page", async () => {
    await markNotificationReadAction("notification", "n2");
    expect(mockMemberFetch).toHaveBeenCalledWith("/api/member/notifications/read", {
      method: "POST",
      body: JSON.stringify({ ids: ["n2"] }),
    });
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("marks a whole category", async () => {
    await markAllNotificationsReadAction("social");
    expect(mockMemberFetch).toHaveBeenCalledWith("/api/member/notifications/read-all", {
      method: "POST",
      body: JSON.stringify({ category: "social" }),
    });
    expect(mockRevalidate).toHaveBeenCalledWith("/", "layout");
  });
});
