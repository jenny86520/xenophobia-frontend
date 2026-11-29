/**
 * @jest-environment node
 */
// The node environment has the Request/Response globals a Route Handler uses, and the handler talks
// to a real local HTTP server standing in for the backend.
import http from "node:http";
import type { AddressInfo } from "node:net";

const cookieStore = { get: jest.fn(), set: jest.fn(), delete: jest.fn() };
const requestHeaders = new Headers();
jest.mock("next/server", () => ({ connection: jest.fn().mockResolvedValue(undefined) }));
jest.mock("next/headers", () => ({
  cookies: () => Promise.resolve(cookieStore),
  headers: () => Promise.resolve(requestHeaders),
}));

import { GET } from "./route";

let backend: http.Server;
let received: { url?: string; headers: http.IncomingHttpHeaders }[] = [];
let answer = { status: 200, body: "" };

beforeAll(async () => {
  backend = http.createServer((req, res) => {
    received.push({ url: req.url, headers: req.headers });
    res.writeHead(answer.status, { "content-type": "application/json" });
    res.end(answer.body);
  });
  await new Promise<void>((resolve) => backend.listen(0, "127.0.0.1", resolve));
  process.env.BACKEND_URL = `http://127.0.0.1:${(backend.address() as AddressInfo).port}`;
});

afterAll(async () => {
  delete process.env.BACKEND_URL;
  await new Promise<void>((resolve) => backend.close(() => resolve()));
});

const signedIn = (token?: string) =>
  cookieStore.get.mockImplementation((name: string) => (name === "xpa_member" && token ? { value: token } : undefined));

beforeEach(() => {
  jest.clearAllMocks();
  received = [];
  answer = {
    status: 200,
    body: JSON.stringify({ state: "queued", queuedAt: "2026-11-30T12:00:00.000Z", waitingForServer: false }),
  };
  requestHeaders.set("x-forwarded-for", "203.0.113.5");
});

describe("GET /games/cs2/queue/status", () => {
  it("answers 401 without a session, before reaching the backend", async () => {
    signedIn();
    const response = await GET();
    expect(response.status).toBe(401);
    expect(received).toHaveLength(0);
  });

  it("passes the backend's state on, asking as the member, never cached", async () => {
    signedIn("jwt");
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      state: "queued",
      queuedAt: "2026-11-30T12:00:00.000Z",
      waitingForServer: false,
    });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(received[0].url).toBe("/api/member/queue/status");
    expect(received[0].headers.authorization).toBe("Bearer jwt");
    expect(received[0].headers["x-forwarded-for"]).toBe("203.0.113.5");
  });

  it("drops the cookie when the backend refuses the token, and passes failures on", async () => {
    signedIn("jwt");
    answer = { status: 401, body: JSON.stringify({ message: "Unauthorized" }) };
    expect((await GET()).status).toBe(401);
    expect(cookieStore.delete).toHaveBeenCalledWith("xpa_member");

    answer = { status: 500, body: "oops" };
    expect((await GET()).status).toBe(500);
  });
});
