import { forwardedForHeader } from "@/lib/forwarded-for";
import { clearMemberToken, memberToken } from "@/lib/member-session";
import { backendBaseUrl } from "@/lib/public-content-client";

/**
 * Same-site relay for the floating queue notice (GET /games/cs2/queue/status): the browser cannot
 * send the httpOnly member cookie to the API, so the notice polls here and this handler asks the
 * backend as the signed-in member. No rule lives here: the backend's answer is passed on as it is.
 * A GET changes nothing, so no Origin check is needed.
 */
export async function GET(): Promise<Response> {
  const token = await memberToken();
  if (!token) return json({ message: "請先登入" }, 401);

  let answer: Response;
  try {
    answer = await fetch(new URL("/api/member/queue/status", backendBaseUrl()), {
      headers: { ...(await forwardedForHeader()), Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch {
    return json({ message: "目前無法連線，請稍後再試" }, 502);
  }
  // The session expired or the account was disabled: drop the cookie, as the actions do.
  if (answer.status === 401) await clearMemberToken();
  const body = await answer.json().catch(() => ({ message: "無法取得排隊狀態" }));
  return json(body, answer.ok ? 200 : answer.status);
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}
