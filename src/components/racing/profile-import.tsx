"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/member/form-controls";
import type { ProfileImportState, ProfileOptions } from "@/types/race-profile";
import type { ProfileFormValues } from "@/utils/race-profile-form";
import { ProfileForm, type ProfileFormAction } from "./profile-form";

export type ProfileImportAction = (state: ProfileImportState, form: FormData) => Promise<ProfileImportState>;

interface ProfileImportSectionProps {
  importAction: ProfileImportAction;
  createAction: ProfileFormAction;
  options: ProfileOptions;
  /** The template (or blank) values the form shows before anything is imported. */
  initial: ProfileFormValues;
  /** Remounts the form when the template changes. */
  formKey: string;
}

const FILE_CLASS =
  "text-body text-ink file:mr-4 file:rounded-sm file:border file:border-line-strong file:bg-surface-elevated file:px-3 file:py-2 file:text-ink";

function IniFileField({
  name,
  label,
  required,
  hint,
  error,
}: {
  name: string;
  label: string;
  required: boolean;
  hint: string;
  error?: string;
}) {
  const id = `import-${name}`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline gap-2">
        <label htmlFor={id} className="text-body text-ink">
          {label}
        </label>
        <span aria-hidden="true" className="font-mono text-meta text-signal">
          {required ? "必填" : "選填"}
        </span>
      </div>
      <input
        id={id}
        name={name}
        type="file"
        accept=".ini,text/plain"
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={[`${id}-hint`, error ? `${id}-error` : ""].filter(Boolean).join(" ")}
        className={FILE_CLASS}
      />
      <p id={`${id}-hint`} className="text-caption text-ink-muted">
        {hint}
      </p>
      {error && (
        <p id={`${id}-error`} className="text-caption text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * 從 ini 匯入 on the new profile page (spec race-profiles「新增設定檔頁的匯入」): the two files go to a Server
 * Action, the backend's draft fills the profile form below and its notes are listed above it. Nothing is saved until
 * the form is. Works without JavaScript: useActionState renders the answer on the server. The import is the
 * form's first `before` block, so it heads the profile page's contents.
 */
export function ProfileImportSection({
  importAction,
  createAction,
  options,
  initial,
  formKey,
}: ProfileImportSectionProps) {
  const [state, formAction, pending] = useActionState<ProfileImportState, FormData>(importAction, {});
  const imported = state.values !== undefined;

  const importSection = (
    <section aria-labelledby="profile-import-title" className="flex flex-col gap-4 border-t border-line-subtle pt-6">
      <h2 id="profile-import-title" className="text-h3 text-ink">
        從 ini 匯入
      </h2>
      <p className="text-caption text-ink-secondary">
        選伺服器的 server_cfg.ini 與
        entry_list.ini，表單會依檔案預先填好；車種、賽道與車漆要先在清單裡。加重與進氣限制會成為這份設定檔每台車的
        BOP。按下儲存才會建立設定檔，檔案裡的密碼與車手資料不會被讀取。
      </p>
      <form action={formAction} className="flex flex-col gap-4">
        <IniFileField
          name="serverCfg"
          label="server_cfg.ini"
          required
          hint="伺服器的 cfg 資料夾裡，64 KB 以內"
          error={state.fields?.serverCfg}
        />
        <IniFileField
          name="entryList"
          label="entry_list.ini"
          required={false}
          hint="有它才會帶入台數上限、BOP 與車漆"
          error={state.fields?.entryList}
        />
        <div className="flex flex-wrap items-center gap-4">
          <SubmitButton pending={pending}>匯入</SubmitButton>
          {!imported && <FormMessage state={{ ok: false, message: state.message }} />}
        </div>
      </form>
      {imported && (
        <div role="status" className="flex flex-col gap-2">
          <p className="text-body text-ink">已依檔案填好下方的表單，確認後再儲存。</p>
          {state.notes && state.notes.length > 0 && (
            <ul aria-label="匯入說明" className="list-disc pl-6 text-caption text-ink-secondary">
              {state.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );

  return (
    <ProfileForm
      key={state.importId ?? formKey}
      action={createAction}
      options={options}
      initial={state.values ?? initial}
      submitLabel="建立設定檔"
      chooseVisibility
      before={[{ id: "profile-import", label: "從 ini 匯入", content: importSection }]}
    />
  );
}
