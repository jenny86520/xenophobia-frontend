"use client";

import { useActionState } from "react";
import { CheckboxField, FormField, FormMessage, SelectField, SubmitButton } from "@/components/member/form-controls";
import { cn } from "@/lib/utils";
import type { Choice, ProfileActionState } from "@/types/race-profile";
import type { ProfileFormAction } from "./profile-form";

/** Copy a profile under a new name, shared or private (the only way to change its scope). */
export function CopyProfileForm({
  action,
  visibilities,
  defaultName,
}: {
  action: ProfileFormAction;
  visibilities: Choice[];
  defaultName: string;
}) {
  const [state, formAction, pending] = useActionState<ProfileActionState, FormData>(action, {});
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <FormField
        id="copy-name"
        name="name"
        label="新名稱"
        required
        maxLength={40}
        defaultValue={state.values?.name ?? defaultName}
        error={state.fields?.name}
      />
      <SelectField
        id="copy-visibility"
        name="visibility"
        label="範圍"
        required
        placeholder="請選擇"
        options={visibilities.map((item) => ({ value: item.code, label: item.label }))}
        defaultValue={state.values?.visibility ?? "private"}
        error={state.fields?.visibility}
      />
      <SubmitButton pending={pending} className="self-start">
        複製
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}

/** Delete needs its box ticked first (no dialog without JavaScript). */
export function DeleteProfileForm({ action, name }: { action: ProfileFormAction; name: string }) {
  const [state, formAction, pending] = useActionState<ProfileActionState, FormData>(action, {});
  return (
    <form action={formAction} className="flex flex-col items-start gap-3">
      <CheckboxField id="delete-confirm" name="confirm" required>
        確定要刪除「{name}」，這個動作無法復原
      </CheckboxField>
      <button
        type="submit"
        disabled={pending}
        className={cn(
          "inline-flex items-center justify-center rounded-sm border border-line-strong px-5 py-3 text-body text-ink",
          "hover:border-destructive focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-60",
        )}
      >
        {pending ? "處理中…" : "刪除設定檔"}
      </button>
      <FormMessage state={state} />
    </form>
  );
}
