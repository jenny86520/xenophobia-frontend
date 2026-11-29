"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearMemberToken, memberFetch } from "@/lib/member-session";
import type { ProfileActionState, ProfileImportState } from "@/types/race-profile";
import { formFieldErrors, formValues, profileFormValues, profilePayload } from "@/utils/race-profile-form";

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

/** The backend's own limit on each ini (64 KB), checked first so a wrong file is not sent. */
const INI_MAX_BYTES = 64 * 1024;

type ImportedDraft = Parameters<typeof profileFormValues>[0] & { name: string; trackId: string | null };

async function iniText(form: FormData, name: string, label: string): Promise<{ text: string | null; error?: string }> {
  const file = form.get(name);
  if (!(file instanceof File) || file.size === 0) return { text: null };
  if (file.size > INI_MAX_BYTES) return { text: null, error: `${label} 最多 64 KB` };
  return { text: await file.text() };
}

/**
 * Reads server_cfg.ini (+ entry_list.ini) from the form and asks the backend for a draft (spec race-profiles「新增設定檔
 * 頁的匯入」); nothing is saved. The draft comes back as form values for the profile form, with the backend's notes.
 */
export async function importRaceProfileAction(_: ProfileImportState, form: FormData): Promise<ProfileImportState> {
  const serverCfg = await iniText(form, "serverCfg", "server_cfg.ini");
  const entryList = await iniText(form, "entryList", "entry_list.ini");
  const fields: Record<string, string> = {};
  if (serverCfg.error) fields.serverCfg = serverCfg.error;
  else if (serverCfg.text === null) fields.serverCfg = "請選擇 server_cfg.ini";
  if (entryList.error) fields.entryList = entryList.error;
  if (Object.keys(fields).length > 0) return { message: "請檢查選擇的檔案", fields };

  const response = await send(`${BASE}/import`, {
    method: "POST",
    body: JSON.stringify({
      serverCfg: serverCfg.text,
      ...(entryList.text !== null ? { entryList: entryList.text } : {}),
    }),
  });
  if (!response) return { message: UNREACHABLE.message };
  if (!response.ok) {
    if (response.status === 401) {
      await clearMemberToken();
      redirect("/member/login");
    }
    if (response.status === 428) redirect("/member");
    const body = (await response.json().catch(() => ({}))) as BackendError;
    const message = Array.isArray(body.message) ? body.message.join("；") : body.message;
    return { message: message || "匯入失敗，請稍後再試", fields: body.fields };
  }
  const result = (await response.json()) as { draft: ImportedDraft; notes: string[] };
  return {
    values: profileFormValues(result.draft, { name: result.draft.name }),
    notes: result.notes,
    importId: crypto.randomUUID(),
  };
}
