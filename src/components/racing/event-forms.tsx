"use client";

import { useActionState } from "react";
import { CheckboxField, FormField, FormMessage, SelectField, SubmitButton } from "@/components/member/form-controls";
import { cn } from "@/lib/utils";
import type { RaceEventActionState, RaceEventOptions } from "@/types/race-event";

/**
 * Racing event forms: <form action> with useActionState, so they work without JavaScript. Actions arrive bound
 * by the page (a server component); the backend decides, these only show its message and field errors.
 */
export type EventFormAction = (state: RaceEventActionState, form: FormData) => Promise<RaceEventActionState>;

const secondaryButton = cn(
  "inline-flex items-center justify-center gap-2 rounded-sm border border-line-strong px-5 py-3 text-body text-ink",
  "hover:border-signal focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-60",
);

export function CreateRaceEventForm({ action, options }: { action: EventFormAction; options: RaceEventOptions }) {
  const [state, formAction, pending] = useActionState<RaceEventActionState, FormData>(action, {});
  const values = state.values ?? {};
  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-6">
      <FormField
        id="event-title"
        name="title"
        label="標題"
        required
        maxLength={60}
        defaultValue={values.title}
        error={state.fields?.title}
      />
      <SelectField
        id="event-profile"
        name="profileId"
        label="設定檔"
        required
        placeholder="請選擇設定檔"
        options={options.profiles.map((profile) => ({
          value: profile.id,
          label: `${profile.name}（${profile.visibility === "private" ? "私人" : "共用"}・${profile.trackName ?? "賽道已不在清單"}${
            profile.timeAttack ? "・計時賽" : ""
          }）`,
        }))}
        defaultValue={values.profileId}
        error={state.fields?.profileId}
      />
      <SelectField
        id="event-server"
        name="serverId"
        label="伺服器"
        required
        placeholder="請選擇伺服器"
        options={options.servers.map((server) => ({
          value: server.id,
          label: `${server.name}（最多 ${server.maxClients} 格）`,
        }))}
        defaultValue={values.serverId}
        error={state.fields?.serverId}
      />
      <p className="text-caption text-ink-muted">
        計時賽（只有練習節的設定檔）要填開始與結束時間；正賽的開始時間選填，只用來顯示。
      </p>
      <FormField
        id="event-starts"
        name="startsAt"
        label="開始時間"
        type="datetime-local"
        defaultValue={values.startsAt}
        error={state.fields?.startsAt}
      />
      <FormField
        id="event-ends"
        name="endsAt"
        label="結束時間（計時賽）"
        type="datetime-local"
        defaultValue={values.endsAt}
        error={state.fields?.endsAt}
      />
      <SubmitButton pending={pending} className="self-start">
        開設賽事
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}

/**
 * Sign up or change car and skin: one select of 「車種・車漆」 choices (spec race-events「正賽報名與挑車」), so it
 * works without JavaScript; the skins with a preview are shown under it.
 */
export function JoinRaceEventForm({
  action,
  choices,
  current,
  previews = [],
}: {
  action: EventFormAction;
  /** From entryChoices(). */
  choices: { value: string; label: string }[];
  /** The viewer's choice when signed up, from entryChoiceOf(). */
  current: string | null;
  previews?: { carName: string; name: string; imageUrl: string }[];
}) {
  const [state, formAction, pending] = useActionState<RaceEventActionState, FormData>(action, {});
  return (
    <form action={formAction} className="flex flex-col items-start gap-4">
      <SelectField
        id="entry-car"
        name="entry"
        label="車種與車漆"
        required
        placeholder="請選擇車種與車漆"
        options={choices}
        defaultValue={state.values?.entry ?? current ?? undefined}
        error={state.fields?.carId ?? state.fields?.skin}
      />
      {previews.length > 0 && (
        <ul aria-label="車漆預覽" className="flex flex-wrap gap-4">
          {previews.map((preview) => (
            <li key={`${preview.carName}-${preview.name}`}>
              <figure className="flex w-36 flex-col gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview.imageUrl}
                  alt={`${preview.carName}・${preview.name}`}
                  className="aspect-video w-full rounded-sm bg-surface-elevated object-cover"
                />
                <figcaption className="text-caption text-ink-secondary">
                  {preview.carName}・{preview.name}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
      <SubmitButton pending={pending}>{current ? "更改" : "報名"}</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}

/** One step for the host or an admin; `confirm` asks for a ticked box first (no dialog without JavaScript). */
export function RaceEventStepForm({
  id,
  action,
  label,
  confirm,
}: {
  id: string;
  action: EventFormAction;
  label: string;
  confirm?: string;
}) {
  const [state, formAction, pending] = useActionState<RaceEventActionState, FormData>(action, {});
  return (
    <form action={formAction} className="flex flex-col items-start gap-3">
      {confirm && (
        <CheckboxField id={`${id}-confirm`} name="confirm" required>
          {confirm}
        </CheckboxField>
      )}
      <button type="submit" disabled={pending} className={secondaryButton}>
        {pending ? "處理中…" : label}
      </button>
      <FormMessage state={state} />
    </form>
  );
}

export function ExtendRaceEventForm({ action, endsAt }: { action: EventFormAction; endsAt: string }) {
  const [state, formAction, pending] = useActionState<RaceEventActionState, FormData>(action, {});
  return (
    <form action={formAction} className="flex flex-col items-start gap-3">
      <FormField
        id="event-extend"
        name="endsAt"
        label="新的結束時間"
        type="datetime-local"
        required
        defaultValue={state.values?.endsAt ?? endsAt}
        error={state.fields?.endsAt}
      />
      <button type="submit" disabled={pending} className={secondaryButton}>
        {pending ? "處理中…" : "延長"}
      </button>
      <FormMessage state={state} />
    </form>
  );
}

/**
 * Reapplies a profile before the server starts (spec race-events「開服前重新套用設定檔」): the current one is
 * preselected (it may have been edited since), a ticked box confirms. The backend refuses rules that would
 * leave a driver without a car and says who.
 */
export function ReapplyProfileForm({
  action,
  profiles,
  currentProfileId,
}: {
  action: EventFormAction;
  profiles: { id: string; label: string }[];
  currentProfileId: string | null;
}) {
  const [state, formAction, pending] = useActionState<RaceEventActionState, FormData>(action, {});
  const current = profiles.some((profile) => profile.id === currentProfileId) ? currentProfileId : null;
  return (
    <form action={formAction} className="flex max-w-xl flex-col items-start gap-4">
      <SelectField
        id="event-reapply-profile"
        name="profileId"
        label="重新套用設定檔"
        required
        placeholder="請選擇設定檔"
        options={profiles.map((profile) => ({ value: profile.id, label: profile.label }))}
        defaultValue={state.values?.profileId ?? current ?? undefined}
        error={state.fields?.profileId}
      />
      <p className="text-caption text-ink-muted">
        用設定檔現在的規則與 BOP 取代這場賽事的規則，報名名單不變；會讓已報名的人沒有車位時無法套用。
      </p>
      <CheckboxField id="event-reapply-confirm" name="confirm" required>
        確定要用這份設定檔取代目前的規則
      </CheckboxField>
      <button type="submit" disabled={pending} className={secondaryButton}>
        {pending ? "處理中…" : "重新套用"}
      </button>
      <FormMessage state={state} />
    </form>
  );
}
