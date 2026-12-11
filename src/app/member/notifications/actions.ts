"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearMemberToken, memberFetch } from "@/lib/member-session";
import type { NotificationCategory } from "@/types/notification";
import { isSitePath } from "@/utils/site-path";

/**
 * Server Actions for the notification center (the header bell and /member/notifications). They only
 * forward to the backend, which decides what is unread; every form works without JavaScript.
 */

type Source = "notification" | "news";

/** Posts to the backend; a refused session goes to sign-in, pending consent to the member page. */
async function post(path: string, body: unknown): Promise<void> {
  let response: Response;
  try {
    response = await memberFetch(path, { method: "POST", body: JSON.stringify(body) });
  } catch {
    // Unreachable backend: the notifications simply stay unread.
    return;
  }
  if (response.status === 401) {
    await clearMemberToken();
    redirect("/member/login");
  }
  if (response.status === 428) redirect("/member");
}

/** Marks one item read: personal notifications and news messages keep their own read records. */
async function markOne(source: Source, id: string): Promise<void> {
  const path = source === "news" ? "/api/member/news/read" : "/api/member/notifications/read";
  await post(path, { ids: [id] });
}

const sourceOf = (value: FormDataEntryValue | null): Source | null =>
  value === "notification" || value === "news" ? value : null;

/**
 * One item's link: marks it read, re-renders the layout (the bell's count) and then goes to its
 * page. Only paths on this site are followed, so a tampered form never leads elsewhere.
 */
export async function openNotificationAction(formData: FormData): Promise<void> {
  const source = sourceOf(formData.get("source"));
  const id = formData.get("id");
  if (source && typeof id === "string" && id) await markOne(source, id);
  revalidatePath("/", "layout");
  const href = formData.get("href");
  if (isSitePath(href)) redirect(href);
}

/** Marks one item read without leaving the page (items without a page of their own). */
export async function markNotificationReadAction(source: Source, id: string): Promise<void> {
  await markOne(source, id);
  revalidatePath("/", "layout");
}

/** 全部標記已讀 for one category (or all); the backend also marks news when it is included. */
export async function markAllNotificationsReadAction(category: NotificationCategory): Promise<void> {
  await post("/api/member/notifications/read-all", { category });
  revalidatePath("/", "layout");
}
