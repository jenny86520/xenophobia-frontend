const revalidatePath = jest.fn();
jest.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args) }));
jest.mock("next/navigation", () => ({ redirect: jest.fn() }));
const memberFetch = jest.fn();
jest.mock("@/lib/member-session", () => ({
  memberFetch: (...args: unknown[]) => memberFetch(...args),
  clearMemberToken: jest.fn(),
}));

import { enqueueAction } from "./actions";

describe("queue actions", () => {
  beforeEach(() => jest.clearAllMocks());

  it("revalidate the whole layout, so the floating notice on every page follows the new state", async () => {
    memberFetch.mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve({}) });
    await expect(enqueueAction()).resolves.toMatchObject({ ok: true });
    expect(memberFetch).toHaveBeenCalledWith("/api/member/queue/enqueue", { method: "POST" });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("revalidate nothing when the backend refuses", async () => {
    memberFetch.mockResolvedValue({ ok: false, status: 409, json: () => Promise.resolve({ message: "不能排隊" }) });
    await expect(enqueueAction()).resolves.toEqual({ ok: false, message: "不能排隊", fields: undefined });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
