const cookieStore = { get: jest.fn(), set: jest.fn(), delete: jest.fn() };
// connection() in public-content-client needs a Next request scope (and the Request global jsdom lacks).
jest.mock("next/server", () => ({ connection: jest.fn().mockResolvedValue(undefined) }));
const requestHeaders = new Headers();
jest.mock("next/headers", () => ({
  cookies: () => Promise.resolve(cookieStore),
  headers: () => Promise.resolve(requestHeaders),
}));

import {
  MEMBER_COOKIE,
  fetchMemberFriends,
  fetchMemberLegalChanges,
  fetchMemberLegends,
  fetchMemberProfile,
  fetchMemberQueue,
  fetchMemberQueueStatus,
  fetchMemberRaceEntries,
  fetchMemberVideoSubmissions,
  memberCookieOptions,
  memberFetch,
  setMemberToken,
} from "./member-session";

function respond(status: number, body: unknown = {}) {
  global.fetch = jest.fn().mockResolvedValue({
    status,
    ok: status >= 200 && status < 300,
    json: () => Promise.resolve(body),
  }) as unknown as typeof fetch;
}

beforeEach(() => {
  jest.clearAllMocks();
  cookieStore.get.mockReturnValue(undefined);
  requestHeaders.delete("x-forwarded-for");
});

describe("member cookie", () => {
  it("is httpOnly, same-site lax, site-wide and lives as long as the token", async () => {
    expect(memberCookieOptions(604800)).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 604800 });

    await setMemberToken("jwt", 604800);
    expect(cookieStore.set).toHaveBeenCalledWith(MEMBER_COOKIE, "jwt", expect.objectContaining({ httpOnly: true }));
  });
});

describe("memberFetch", () => {
  it("passes the visitor's X-Forwarded-For on to the backend", async () => {
    requestHeaders.set("x-forwarded-for", "203.0.113.5, 10.0.0.2");
    respond(200);

    await memberFetch("/api/member/auth/login", { method: "POST", body: "{}" }, null);

    const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(new Headers(init.headers).get("X-Forwarded-For")).toBe("203.0.113.5, 10.0.0.2");
  });

  it("sends no X-Forwarded-For when the request had none", async () => {
    respond(200);

    await memberFetch("/api/member/auth/login", { method: "POST", body: "{}" }, null);

    const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(new Headers(init.headers).has("X-Forwarded-For")).toBe(false);
  });

  it("sends the member token from the cookie and never caches", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(200);

    await memberFetch("/api/member/me", { method: "PATCH", body: "{}" });

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/member\/me$/);
    expect(init.cache).toBe("no-store");
    const headers = new Headers(init.headers);
    expect(headers.get("Authorization")).toBe("Bearer jwt");
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("sends no token when told not to", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(200);

    await memberFetch("/api/member/auth/login", { method: "POST", body: "{}" }, null);

    const init = (global.fetch as jest.Mock).mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).has("Authorization")).toBe(false);
  });
});

describe("fetchMemberProfile", () => {
  it("is null without a session, and without calling the backend", async () => {
    respond(200);
    await expect(fetchMemberProfile()).resolves.toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("is null when the backend refuses the token", async () => {
    cookieStore.get.mockReturnValue({ value: "expired" });
    respond(401);
    await expect(fetchMemberProfile()).resolves.toBeNull();
  });

  it("throws on other failures", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(500);
    await expect(fetchMemberProfile()).rejects.toThrow("HTTP 500");
  });
});

describe("fetchMemberQueueStatus", () => {
  it("returns the state with the member's token", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(200, { state: "idle" });
    await expect(fetchMemberQueueStatus()).resolves.toEqual({ state: "idle" });
    const [url] = (global.fetch as jest.Mock).mock.calls[0] as [string];
    expect(url).toMatch(/\/api\/member\/queue\/status$/);
  });

  it("is null signed out (no call), on a refused token, an older backend (404) or a failure", async () => {
    respond(200, { state: "idle" });
    await expect(fetchMemberQueueStatus()).resolves.toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
    cookieStore.get.mockReturnValue({ value: "jwt" });
    for (const status of [401, 404, 500]) {
      respond(status);
      await expect(fetchMemberQueueStatus()).resolves.toBeNull();
    }
    global.fetch = jest.fn().mockRejectedValue(new Error("down")) as unknown as typeof fetch;
    await expect(fetchMemberQueueStatus()).resolves.toBeNull();
  });
});

describe("fetchMemberFriends", () => {
  const overview = { memberCode: "XPA-0001", friends: [], incoming: [], outgoing: [], matchInvites: [] };

  it("returns the overview with the member's token", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(200, overview);

    await expect(fetchMemberFriends()).resolves.toEqual(overview);
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/member\/friends$/);
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer jwt");
  });

  it("is null without a session, without calling the backend", async () => {
    respond(200, overview);
    await expect(fetchMemberFriends()).resolves.toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("is null when the token is refused or the backend fails, never throwing", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(401);
    await expect(fetchMemberFriends()).resolves.toBeNull();

    respond(500);
    await expect(fetchMemberFriends()).resolves.toBeNull();

    global.fetch = jest.fn().mockRejectedValue(new Error("down")) as unknown as typeof fetch;
    await expect(fetchMemberFriends()).resolves.toBeNull();
  });
});

describe("fetchMemberLegalChanges", () => {
  it("returns what changed with the member's token", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(200, { documents: [] });

    await expect(fetchMemberLegalChanges()).resolves.toEqual({ documents: [] });
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/member\/legal-consent$/);
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer jwt");
  });

  it("is null without a session or on any failure, never throwing", async () => {
    respond(200);
    await expect(fetchMemberLegalChanges()).resolves.toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();

    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(500);
    await expect(fetchMemberLegalChanges()).resolves.toBeNull();

    global.fetch = jest.fn().mockRejectedValue(new Error("down")) as unknown as typeof fetch;
    await expect(fetchMemberLegalChanges()).resolves.toBeNull();
  });
});

describe("fetchMemberQueue", () => {
  it("returns the member's queue with their token", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(200, { enabled: true, access: "allowed" });
    await expect(fetchMemberQueue()).resolves.toMatchObject({ access: "allowed" });
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/member\/queue$/);
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer jwt");
  });

  it("is null without a session, when refused or on any failure, never throwing", async () => {
    await expect(fetchMemberQueue()).resolves.toBeNull();
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(401);
    await expect(fetchMemberQueue()).resolves.toBeNull();
    respond(500);
    await expect(fetchMemberQueue()).resolves.toBeNull();
  });
});

describe("fetchMemberVideoSubmissions", () => {
  it("is null without a session or when the backend refuses the token", async () => {
    respond(200);
    await expect(fetchMemberVideoSubmissions()).resolves.toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();

    cookieStore.get.mockReturnValue({ value: "expired" });
    respond(401);
    await expect(fetchMemberVideoSubmissions()).resolves.toBeNull();
  });

  it("returns the member's submissions with the token", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(200, { items: [], uploadsLeftToday: 5 });

    await expect(fetchMemberVideoSubmissions()).resolves.toEqual({ items: [], uploadsLeftToday: 5 });
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/member\/video-submissions$/);
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer jwt");
  });
});

describe("fetchMemberLegends and fetchMemberRaceEntries", () => {
  it("return the member's own places and race sign-ups with their token", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt" });
    respond(200, { inLegends: true, overall: null, boards: [] });
    await expect(fetchMemberLegends()).resolves.toEqual({ inLegends: true, overall: null, boards: [] });
    expect((global.fetch as jest.Mock).mock.calls[0][0]).toMatch(/\/api\/member\/legends$/);

    respond(200, { items: [{ eventId: "e1", code: "R12" }] });
    await expect(fetchMemberRaceEntries()).resolves.toEqual([{ eventId: "e1", code: "R12" }]);
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/member\/race-entries$/);
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer jwt");
  });

  it("are null without a session, when refused or on any failure, never throwing", async () => {
    await expect(fetchMemberLegends()).resolves.toBeNull();
    await expect(fetchMemberRaceEntries()).resolves.toBeNull();
    cookieStore.get.mockReturnValue({ value: "jwt" });
    for (const status of [401, 500]) {
      respond(status);
      await expect(fetchMemberLegends()).resolves.toBeNull();
      await expect(fetchMemberRaceEntries()).resolves.toBeNull();
    }
  });
});
