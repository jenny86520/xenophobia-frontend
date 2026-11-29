"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearMemberToken, memberFetch } from "@/lib/member-session";
import type { MatchActionState } from "@/types/match";

/**
 * Server Actions of the matchmaking queue (spec scrim-matchmaking). They only forward to the
 * backend and hand back its message; who may do what is decided there. Members only.
 */

type BackendError = { message?: string | string[]; fields?: Record<string, string> };

const UNREACHABLE: MatchActionState = { ok: false, message: "目前無法連線，請稍後再試" };

async function send(path: string, init: RequestInit, success: string): Promise<MatchActionState> {
  let response: Response;
  try {
    response = await memberFetch(`/api/member/queue${path}`, init);
  } catch {
    return UNREACHABLE;
  }
  if (response.status === 401) {
    await clearMemberToken();
    redirect("/member/login");
  }
  // The member must first agree to renewed terms, which the member page asks for.
  if (response.status === 428) redirect("/member");
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as BackendError;
    const message = Array.isArray(body.message) ? body.message.join("；") : body.message;
    return { ok: false, message: message || "操作失敗，請稍後再試", fields: body.fields };
  }
  // The whole layout: the floating queue notice on every page follows the new state at once.
  revalidatePath("/", "layout");
  return { ok: true, message: success };
}

export async function createQueuePartyAction(): Promise<MatchActionState> {
  return send("/party", { method: "POST" }, "已建立排隊小隊。");
}

export async function leaveQueuePartyAction(): Promise<MatchActionState> {
  return send("/party/me", { method: "DELETE" }, "已離開小隊。");
}

export async function kickQueueMemberAction(memberId: string): Promise<MatchActionState> {
  return send(`/party/members/${encodeURIComponent(memberId)}`, { method: "DELETE" }, "已移出小隊。");
}

export async function inviteToQueuePartyAction(_: MatchActionState, form: FormData): Promise<MatchActionState> {
  const memberId = String(form.get("memberId") ?? "");
  return send("/party/invites", { method: "POST", body: JSON.stringify({ memberId }) }, "已送出邀請。");
}

export async function withdrawQueueInviteAction(inviteId: string): Promise<MatchActionState> {
  return send(`/party/invites/${encodeURIComponent(inviteId)}`, { method: "DELETE" }, "已收回邀請。");
}

export async function acceptQueueInviteAction(inviteId: string): Promise<MatchActionState> {
  return send(`/invites/${encodeURIComponent(inviteId)}/accept`, { method: "POST" }, "已加入小隊。");
}

export async function declineQueueInviteAction(inviteId: string): Promise<MatchActionState> {
  return send(`/invites/${encodeURIComponent(inviteId)}`, { method: "DELETE" }, "已婉拒邀請。");
}

export async function enqueueAction(): Promise<MatchActionState> {
  return send("/enqueue", { method: "POST" }, "開始排隊。");
}

export async function dequeueAction(): Promise<MatchActionState> {
  return send("/enqueue", { method: "DELETE" }, "已離開排隊。");
}

export async function acceptPopAction(): Promise<MatchActionState> {
  return send("/pop/accept", { method: "POST" }, "已接受，等其他人接受。");
}

export async function declinePopAction(): Promise<MatchActionState> {
  return send("/pop/decline", { method: "POST" }, "已拒絕這次對戰。");
}
