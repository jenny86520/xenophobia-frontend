import type { ChangeEvent, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";
import type { MemberActionState } from "@/types/member";

export type FormFieldProps = {
  id: string;
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "password" | "url" | "date" | "datetime-local" | "number";
  min?: number;
  max?: number;
  autoComplete?: string;
  required?: boolean;
  defaultValue?: string;
  maxLength?: number;
  minLength?: number;
  hint?: ReactNode;
  /** The backend's message for this field. */
  error?: string;
  /** Shows the 必填 tag without the required attribute (for a field only needed in some cases). */
  markRequired?: boolean;
  /** A control drawn inside the input's right edge (the password toggle); the input leaves room for it. */
  trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

/**
 * A labelled input in the brand style; the hint and the error are linked through aria-describedby.
 * A 必填/選填 tag sits beside the label (outside it, so the accessible name stays the label text);
 * assistive tech gets "required" from the input itself.
 */
export function FormField({
  id,
  name,
  label,
  type = "text",
  hint,
  error,
  markRequired,
  trailing,
  ...input
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const requiredTag = input.required || markRequired;
  const field = (
    <input
      id={id}
      name={name}
      type={type}
      aria-invalid={error ? true : undefined}
      aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
      className={cn(
        "w-full rounded-sm border border-line-strong bg-surface px-3 py-2.5 text-body text-ink",
        "placeholder:text-ink-muted focus-visible:border-signal focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        "aria-invalid:border-destructive",
        trailing !== undefined && "pr-12",
      )}
      {...input}
    />
  );
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline gap-2">
        <label htmlFor={id} className="text-body text-ink">
          {label}
        </label>
        <span aria-hidden="true" className={cn("font-mono text-meta", requiredTag ? "text-signal" : "text-ink-muted")}>
          {requiredTag ? "必填" : "選填"}
        </span>
      </div>
      {/* Wrapped whenever a trailing slot is given (even an empty one), so the input keeps its
          place in the tree when the slot fills in after hydration. */}
      {trailing === undefined ? (
        field
      ) : (
        <div className="relative">
          {field}
          {trailing}
        </div>
      )}
      {hint && (
        <p id={hintId} className="text-caption text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-caption text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

type SelectFieldProps = {
  id: string;
  name: string;
  label: string;
  options: { value: string; label: string }[];
  required?: boolean;
  defaultValue?: string;
  /** Controlled use (the options depend on other fields); otherwise leave both out. */
  value?: string;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  /** The empty first option, e.g. 「請選擇遊戲」. */
  placeholder: string;
  error?: string;
};

/** A native <select> styled and labelled like FormField. */
export function SelectField({ id, name, label, options, placeholder, error, ...select }: SelectFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline gap-2">
        <label htmlFor={id} className="text-body text-ink">
          {label}
        </label>
        <span
          aria-hidden="true"
          className={cn("font-mono text-meta", select.required ? "text-signal" : "text-ink-muted")}
        >
          {select.required ? "必填" : "選填"}
        </span>
      </div>
      <select
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={cn(
          "w-full rounded-sm border border-line-strong bg-surface px-3 py-2.5 text-body text-ink",
          "focus-visible:border-signal focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          "aria-invalid:border-destructive",
        )}
        {...select}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="text-caption text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

type CheckboxFieldProps = {
  id: string;
  name: string;
  /** The label, which may hold buttons (e.g. ones opening the legal dialogs). */
  children: ReactNode;
  required?: boolean;
  defaultChecked?: boolean;
  /** The backend's message for this field. */
  error?: string;
};

/** A labelled checkbox with the 必填 tag and its error linked through aria-describedby, like FormField. */
export function CheckboxField({ id, name, children, required, defaultChecked, error }: CheckboxFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          required={required}
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="mt-1 size-4 shrink-0 accent-signal focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        />
        <label htmlFor={id} className="text-body text-ink">
          {children}
        </label>
        {required && (
          <span aria-hidden="true" className="mt-0.5 shrink-0 font-mono text-meta text-signal">
            必填
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-caption text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** Primary submit button in the CTA style. */
export function SubmitButton({
  pending,
  children,
  className,
  form,
}: {
  pending: boolean;
  children: ReactNode;
  className?: string;
  /** The id of the form it submits, when it sits outside that form. */
  form?: string;
}) {
  return (
    <button
      type="submit"
      form={form}
      disabled={pending}
      className={cn(
        "cta-primary inline-flex items-center justify-center gap-3 rounded-sm bg-cta px-5 py-3 text-body font-medium text-cta-ink",
        "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-60",
        className,
      )}
    >
      {pending ? "處理中…" : children}
    </button>
  );
}

/** The action's overall result: an alert for errors, a status for success. */
export function FormMessage({ state }: { state: MemberActionState }) {
  if (!state.message) return null;
  return state.ok ? (
    <p role="status" className="border-l-2 border-signal pl-3 text-body text-ink">
      {state.message}
    </p>
  ) : (
    <p role="alert" className="border-l-2 border-destructive pl-3 text-body text-destructive">
      {state.message}
    </p>
  );
}
