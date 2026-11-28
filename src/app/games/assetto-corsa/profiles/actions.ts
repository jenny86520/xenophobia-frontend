"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearMemberToken, memberFetch } from "@/lib/member-session";
import type { ProfileActionState } from "@/types/race-profile";
import { formFieldErrors, formValues, profilePayload } from "@/utils/race-profile-form";

/**
 * Server Actions for racing profiles (spec race-profiles). They only reshape the form (utils/race-profile-form.ts)
 * and forward it; every rule is the backend's. A refused form gets its values back to show again.
 * Pages bind the ids in; the car list's order comes in a hidden field.
 */

type BackendError = { message?: string | string[]; fields?: Record<string, string> };
const UNREACHABLE: ProfileActionState = { ok: false, message: "目前無法連線，請稍後再試" };
const BASE = "/api/member/race-profiles";

async function send(path: string, init: RequestInit): Promise<Response | null> {
  try {
    return await memberFetch(path, init);
  } catch {
    return null;
  }
}

/** 401 signs in again, 428 goes to the terms; anything else becomes the form's message and field errors. */
async function refused(response: Response, form: FormData, sentCars: string[] = []): Promise<ProfileActionState> {
  if (response.status === 401) {
    await clearMemberToken();
    redirect("/member/login");
  }
  if (response.status === 428) redirect("/member");
  const body = (await response.json().catch(() => ({}))) as BackendError;
  const message = Array.isArray(body.message) ? body.message.join("；") : body.message;
  return {
    ok: false,
    message: message || "儲存失敗，請稍後再試",
    fields: formFieldErrors(body.fields, sentCars),
    values: formValues(form),
  };
}

/** The form lists every car; their ids, in order, ride along as one hidden field. */
const carIdsOf = (form: FormData) =>
  String(form.get("carIds") ?? "")
    .split(",")
    .filter(Boolean);

export async function createRaceProfileAction(_: ProfileActionState, form: FormData): Promise<ProfileActionState> {
  const { payload, sentCars } = profilePayload(formValues(form), carIdsOf(form));
  const response = await send(BASE, { method: "POST", body: JSON.stringify(payload) });
  if (!response) return { ...UNREACHABLE, values: formValues(form) };
  if (!response.ok) return refused(response, form, sentCars);
  const created = (await response.json()) as { id: string };
  revalidatePath("/games/assetto-corsa/profiles");
  redirect(`/games/assetto-corsa/profiles/${created.id}`);
}

export async function updateRaceProfileAction(
  id: string,
  _: ProfileActionState,
  form: FormData,
): Promise<ProfileActionState> {
  const { payload, sentCars } = profilePayload(formValues(form), carIdsOf(form));
  const version = Number(form.get("version"));
  const response = await send(`${BASE}/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ ...payload, version }),
  });
  if (!response) return { ...UNREACHABLE, values: formValues(form) };
  if (!response.ok) return refused(response, form, sentCars);
  revalidatePath("/games/assetto-corsa/profiles");
  revalidatePath(`/games/assetto-corsa/profiles/${id}`);
  return { ok: true, message: "已儲存設定檔" };
}

export async function copyRaceProfileAction(
  id: string,
  _: ProfileActionState,
  form: FormData,
): Promise<ProfileActionState> {
  const response = await send(`${BASE}/${encodeURIComponent(id)}/copy`, {
    method: "POST",
    body: JSON.stringify({ name: String(form.get("name") ?? ""), visibility: String(form.get("visibility") ?? "") }),
  });
  if (!response) return { ...UNREACHABLE, values: formValues(form) };
  if (!response.ok) return refused(response, form);
  const copy = (await response.json()) as { id: string };
  revalidatePath("/games/assetto-corsa/profiles");
  redirect(`/games/assetto-corsa/profiles/${copy.id}`);
}

export async function deleteRaceProfileAction(
  id: string,
  version: number,
  _: ProfileActionState,
  form: FormData,
): Promise<ProfileActionState> {
  const response = await send(`${BASE}/${encodeURIComponent(id)}?version=${version}`, { method: "DELETE" });
  if (!response) return UNREACHABLE;
  if (!response.ok) return refused(response, form);
  revalidatePath("/games/assetto-corsa/profiles");
  redirect("/games/assetto-corsa/profiles");
}
