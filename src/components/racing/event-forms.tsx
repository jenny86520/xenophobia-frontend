"use client";

import { Car } from "lucide-react";
import { useActionState, useEffect } from "react";
import { ctaPrimaryClasses } from "@/components/brand/cta-link";
import { PopoverDialog } from "@/components/brand/popover-dialog";
import { CheckboxField, FormField, FormMessage, SelectField, SubmitButton } from "@/components/member/form-controls";
import { cn } from "@/lib/utils";
import type { RaceEventActionState, RaceEventOptions } from "@/types/race-event";
import { entryLabel, type EntryCard } from "@/utils/race-event";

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

/** The dialog's id; one sign-up form per page. */
export const ENTRY_PICKER_ID = "entry-picker";

/**
 * Sign-up (spec race-events「賽事頁顯示車漆」): the current choice and a button outside, the cars in a native
 * popover dialog inside the same form, so it opens, picks and sends without JavaScript. Each card's big picture
 * is the checked skin's preview, laid over the car's picture by CSS alone (`.skin-option:has(input:checked)` in
 * globals.css); 自選 and skins without one leave the car's picture showing. The submit button sits in the dialog:
 * a required radio in a closed popover would block a submit from outside without saying why.
 */
export function JoinRaceEventForm({
  action,
  cards,
  current,
}: {
  action: EventFormAction;
  /** From entryCards(). */
  cards: EntryCard[];
  /** The viewer's choice when signed up, from entryChoiceOf(). */
  current: string | null;
}) {
  const [state, formAction, pending] = useActionState<RaceEventActionState, FormData>(action, {});
  useEffect(() => {
    if (state.ok) document.getElementById(ENTRY_PICKER_ID)?.hidePopover?.();
  }, [state]);
  const checked = state.values?.entry ?? current;
  const chosen = current ? entryLabel(cards, current) : null;
  const error = state.fields?.carId ?? state.fields?.skin;
  return (
    <form action={formAction} className="flex flex-col items-start gap-4">
      <p className="text-body text-ink-secondary">
        目前的選擇：<span className="text-ink">{chosen ?? "尚未報名"}</span>
      </p>
      <button type="button" popoverTarget={ENTRY_PICKER_ID} popoverTargetAction="show" className={ctaPrimaryClasses()}>
        <Car aria-hidden="true" className="size-5" />
        {current ? "更改車種與車漆" : "選擇車種與車漆報名"}
      </button>
      {state.ok ? (
        <FormMessage state={state} />
      ) : (
        // Repeated outside for a page rendered after a no-JavaScript submit, where the dialog starts closed.
        state.message && <p className="text-body text-destructive">{error ?? state.message}</p>
      )}
      <PopoverDialog id={ENTRY_PICKER_ID} title="選擇車種與車漆" size="wide">
        <ul className="grid gap-4 md:grid-cols-2" aria-label="車種">
          {cards.map((card) => (
            <EntryCardItem
              key={card.carId}
              card={card}
              checked={checked}
              describedBy={error ? "entry-error" : undefined}
            />
          ))}
        </ul>
        {error && (
          <p id="entry-error" className="text-caption text-destructive">
            {error}
          </p>
        )}
        {/* Pinned to the bottom of the scrolling body, so 報名 stays in reach however many cars there are. */}
        <div className="sticky -bottom-5 -mx-6 -mb-5 flex flex-wrap items-center gap-4 border-t border-line-subtle bg-surface-elevated px-6 py-4">
          <SubmitButton pending={pending}>{current ? "更改" : "報名"}</SubmitButton>
          {!state.ok && <FormMessage state={state} />}
        </div>
      </PopoverDialog>
    </form>
  );
}

function EntryCardItem({
  card,
  checked,
  describedBy,
}: {
  card: EntryCard;
  checked: string | null;
  describedBy: string | undefined;
}) {
  const headingId = `entry-${card.carId}-name`;
  return (
    <li className="car-pick" data-full={card.full ? "" : undefined}>
      <div className="car-pick-picture">
        {card.pictureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={card.pictureUrl} alt={card.name} loading="lazy" className="size-full object-cover" />
        ) : (
          <span className="px-4 text-center text-lead text-ink-secondary">{card.name}</span>
        )}
      </div>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id={headingId} className="text-lead text-ink">
            {card.name}
          </h3>
          <span className="font-mono text-caption text-ink-secondary">
            {card.count}
            {card.full && <span className="ml-2 font-sans text-destructive">已額滿</span>}
          </span>
        </div>
        <fieldset aria-labelledby={headingId} disabled={card.full} className="flex flex-wrap gap-2">
          {card.options.map((option) => (
            // The big preview sits beside the label, not in it, so its alt text never joins the radio's name.
            <span key={option.value} className="skin-option">
              <label className="skin-option-label">
                <input
                  type="radio"
                  name="entry"
                  value={option.value}
                  required
                  defaultChecked={checked === option.value}
                  aria-describedby={describedBy}
                  className="sr-only"
                />
                {option.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={option.imageUrl} alt="" loading="lazy" className="skin-option-thumb" />
                )}
                <span>{option.label}</span>
              </label>
              {option.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={option.imageUrl}
                  alt={`${card.name}・${option.label}`}
                  loading="lazy"
                  className="skin-option-picture"
                />
              )}
            </span>
          ))}
        </fieldset>
      </div>
    </li>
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
