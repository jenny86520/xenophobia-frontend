"use client";

import { Check } from "lucide-react";
import { useActionState, useState, type ReactNode } from "react";
import { CheckboxField, FormField, FormMessage, SelectField, SubmitButton } from "@/components/member/form-controls";
import { CarThumb } from "@/components/racing/car-thumb";
import { cn } from "@/lib/utils";
import type { Choice, ProfileActionState, ProfileOptions } from "@/types/race-profile";
import { mediaUrl } from "@/utils/media";
import { rowPicture, type ProfileFormValues } from "@/utils/race-profile-form";

export type ProfileFormAction = (state: ProfileActionState, form: FormData) => Promise<ProfileActionState>;

interface ProfileFormProps {
  /** Bound by the page (create, or update with the id). */
  action: ProfileFormAction;
  options: ProfileOptions;
  initial: ProfileFormValues;
  submitLabel: string;
  /** The version read, sent back with an update. */
  version?: number;
  /** Shared/private is chosen only when creating (copy to change it later). */
  chooseVisibility?: boolean;
}

const choices = (items: { code: string; label: string }[]) =>
  items.map((item) => ({ value: item.code, label: item.label }));

/**
 * The racing profile form (spec race-profiles「前台的設定檔頁」): plain named fields, so it works without
 * JavaScript. Every car in the list is a row (tick it, set its limit and BOP), the second weather has its
 * own box, and the points are one comma-separated field. After a refusal it shows what was sent.
 */
export function ProfileForm({ action, options, initial, submitLabel, version, chooseVisibility }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState<ProfileActionState, FormData>(action, {});
  const values = state.values ?? initial;
  const errors = state.fields ?? {};
  const text = (name: string) => values[name] ?? "";
  const checked = (name: string) => values[name] === "on";
  const pointHint = options.pointTables.map((table) => `${table.label}：${table.table.join(",")}`).join("；");

  return (
    <form action={formAction} className="flex flex-col gap-10">
      <input type="hidden" name="carIds" value={options.cars.map((car) => car.id).join(",")} />
      {version !== undefined && <input type="hidden" name="version" value={version} />}

      <Group title="基本資料">
        <FormField
          id="profile-name"
          name="name"
          label="名稱"
          required
          maxLength={40}
          defaultValue={text("name")}
          error={errors.name}
        />
        {chooseVisibility && options.visibilities.length > 1 ? (
          <SelectField
            id="profile-visibility"
            name="visibility"
            label="範圍"
            required
            placeholder="請選擇"
            options={choices(options.visibilities)}
            defaultValue={text("visibility")}
            error={errors.visibility}
          />
        ) : chooseVisibility ? (
          <OnlyScope scope={options.visibilities[0]} error={errors.visibility} />
        ) : (
          <input type="hidden" name="visibility" value={text("visibility")} />
        )}
        <SelectField
          id="profile-track"
          name="trackId"
          label="賽道"
          required
          placeholder="請選擇賽道"
          options={options.tracks.map((track) => ({
            value: track.id,
            label: track.layout
              ? `${track.name}（${track.folder} / ${track.layout}）`
              : `${track.name}（${track.folder}）`,
          }))}
          defaultValue={text("trackId")}
          error={errors.trackId}
        />
      </Group>

      <Group
        title="車種"
        note="勾選要開放的車。台數上限留空＝不限；加重與進氣限制留空＝開場時依 BOP 表帶入，要覆寫時兩個都要填。"
      >
        {errors.cars && <FieldError id="profile-cars-error">{errors.cars}</FieldError>}
        {options.cars.length === 0 ? (
          <p className="text-body text-ink-secondary">車種清單還是空的，請管理員先在後台新增車種。</p>
        ) : (
          <div className="border-t border-line-subtle">
            {options.cars.map((car) => {
              const base = `car.${car.id}`;
              const picked = (car.skins ?? []).filter((skin) => checked(`${base}.skin.${skin.id}`)).map((s) => s.id);
              return (
                <ProfileCarRow
                  // Remount when the form comes back with other values, so the thumbnail follows them.
                  key={`${car.id}:${picked.join(",")}`}
                  car={car}
                  selected={checked(`${base}.selected`)}
                  picked={picked}
                  text={text}
                  errors={errors}
                />
              );
            })}
          </div>
        )}
      </Group>

      <Group title="節次" note="練習、排位、正賽各至多一節，順序固定。只有練習節＝計時賽（不計積分）。">
        {errors.sessions && <FieldError id="profile-sessions-error">{errors.sessions}</FieldError>}
        <SessionRow
          box={
            <CheckboxField id="profile-practice" name="practice.enabled" defaultChecked={checked("practice.enabled")}>
              練習
            </CheckboxField>
          }
        >
          <FormField
            id="profile-practice-minutes"
            name="practice.minutes"
            label="練習時長（分鐘）"
            type="number"
            min={1}
            defaultValue={text("practice.minutes")}
            error={errors["practice.minutes"]}
          />
        </SessionRow>
        <SessionRow
          box={
            <CheckboxField id="profile-qualify" name="qualify.enabled" defaultChecked={checked("qualify.enabled")}>
              排位
            </CheckboxField>
          }
        >
          <FormField
            id="profile-qualify-minutes"
            name="qualify.minutes"
            label="排位時長（分鐘）"
            type="number"
            min={1}
            defaultValue={text("qualify.minutes")}
            error={errors["qualify.minutes"]}
          />
        </SessionRow>
        <SessionRow
          box={
            <CheckboxField id="profile-race" name="race.enabled" defaultChecked={checked("race.enabled")}>
              正賽
            </CheckboxField>
          }
        >
          <SelectField
            id="profile-race-mode"
            name="race.mode"
            label="正賽長度單位"
            placeholder="請選擇"
            options={[
              { value: "laps", label: "圈數" },
              { value: "minutes", label: "分鐘" },
            ]}
            defaultValue={text("race.mode")}
          />
          <FormField
            id="profile-race-value"
            name="race.value"
            label="正賽圈數或分鐘"
            type="number"
            min={1}
            defaultValue={text("race.value")}
            error={errors["race.value"]}
          />
        </SessionRow>
        <SessionRow
          box={
            <CheckboxField
              id="profile-second-race"
              name="secondRace.enabled"
              defaultChecked={checked("secondRace.enabled")}
            >
              第二場正賽（反轉發車）
            </CheckboxField>
          }
        >
          <SelectField
            id="profile-second-race-positions"
            name="secondRace.positions"
            label="反轉前幾名"
            placeholder="請選擇"
            options={[
              { value: "all", label: "全部反轉" },
              ...Array.from({ length: 29 }, (_, i) => ({ value: String(i + 2), label: `前 ${i + 2} 名` })),
            ]}
            defaultValue={text("secondRace.positions")}
            error={errors["secondRace.positions"]}
          />
        </SessionRow>
      </Group>

      <Group title="輔助與損壞">
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField
            id="profile-abs"
            name="assists.abs"
            label="ABS"
            required
            placeholder="請選擇"
            options={choices(options.assistLevels)}
            defaultValue={text("assists.abs")}
            error={errors["assists.abs"]}
          />
          <SelectField
            id="profile-tc"
            name="assists.tc"
            label="TC"
            required
            placeholder="請選擇"
            options={choices(options.assistLevels)}
            defaultValue={text("assists.tc")}
            error={errors["assists.tc"]}
          />
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <CheckboxField id="profile-stability" name="assists.stability" defaultChecked={checked("assists.stability")}>
            允許車身穩定
          </CheckboxField>
          <CheckboxField
            id="profile-autoclutch"
            name="assists.autoClutch"
            defaultChecked={checked("assists.autoClutch")}
          >
            允許自動離合
          </CheckboxField>
          <CheckboxField
            id="profile-blankets"
            name="assists.tyreBlankets"
            defaultChecked={checked("assists.tyreBlankets")}
          >
            輪胎預熱毯
          </CheckboxField>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          <FormField
            id="profile-damage"
            name="damagePercent"
            label="損壞倍率（%）"
            type="number"
            required
            min={0}
            max={100}
            defaultValue={text("damagePercent")}
            error={errors.damagePercent}
          />
          <FormField
            id="profile-tyre-wear"
            name="tyreWearPercent"
            label="輪胎磨耗（%）"
            type="number"
            required
            min={0}
            max={500}
            hint="0＝不磨耗"
            defaultValue={text("tyreWearPercent")}
            error={errors.tyreWearPercent}
          />
          <FormField
            id="profile-fuel"
            name="fuelPercent"
            label="油耗（%）"
            type="number"
            required
            min={0}
            max={500}
            hint="0＝不耗油"
            defaultValue={text("fuelPercent")}
            error={errors.fuelPercent}
          />
        </div>
      </Group>

      <Group title="賽道與天氣">
        <SelectField
          id="profile-grip"
          name="grip"
          label="抓地力"
          required
          placeholder="請選擇"
          options={choices(options.gripPresets)}
          defaultValue={text("grip")}
          error={errors.grip}
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField
            id="profile-weather-0"
            name="weather.0.graphics"
            label="天氣"
            required
            placeholder="請選擇天氣"
            options={choices(options.weathers)}
            defaultValue={text("weather.0.graphics")}
            error={errors["weather.0.graphics"]}
          />
          <FormField
            id="profile-weather-0-ambient"
            name="weather.0.ambientC"
            label="氣溫（°C）"
            type="number"
            required
            min={0}
            max={40}
            defaultValue={text("weather.0.ambientC")}
            error={errors["weather.0.ambientC"]}
          />
        </div>
        <CheckboxField id="profile-weather-1" name="weather.1.enabled" defaultChecked={checked("weather.1.enabled")}>
          使用第二組天氣
        </CheckboxField>
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField
            id="profile-weather-1-graphics"
            name="weather.1.graphics"
            label="第二組天氣"
            placeholder="請選擇天氣"
            options={choices(options.weathers)}
            defaultValue={text("weather.1.graphics")}
            error={errors["weather.1.graphics"]}
          />
          <FormField
            id="profile-weather-1-ambient"
            name="weather.1.ambientC"
            label="第二組天氣的氣溫（°C）"
            type="number"
            min={0}
            max={40}
            defaultValue={text("weather.1.ambientC")}
            error={errors["weather.1.ambientC"]}
          />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            id="profile-time"
            name="timeOfDay"
            label="比賽時刻"
            required
            maxLength={5}
            hint="08:00 到 18:00，例如 14:00"
            defaultValue={text("timeOfDay")}
            error={errors.timeOfDay}
          />
          <FormField
            id="profile-time-mult"
            name="timeMultiplier"
            label="時間流逝倍率"
            type="number"
            required
            min={1}
            max={10}
            defaultValue={text("timeMultiplier")}
            error={errors.timeMultiplier}
          />
        </div>
      </Group>

      <Group title="規則與判罰">
        <div className="grid gap-6 sm:grid-cols-3">
          <FormField
            id="profile-over-time"
            name="raceOverTimeSeconds"
            label="完賽等待（秒）"
            type="number"
            required
            min={30}
            max={600}
            hint="冠軍完賽後，其他人還有多久可以跑完"
            defaultValue={text("raceOverTimeSeconds")}
            error={errors.raceOverTimeSeconds}
          />
          <FormField
            id="profile-result-screen"
            name="resultScreenSeconds"
            label="成績畫面時間（秒）"
            type="number"
            required
            min={0}
            max={300}
            hint="每節結束後停在成績畫面多久"
            defaultValue={text("resultScreenSeconds")}
            error={errors.resultScreenSeconds}
          />
          <SelectField
            id="profile-start-rule"
            name="startRule"
            label="起步規則"
            required
            placeholder="請選擇"
            options={choices(options.startRules)}
            defaultValue={text("startRule")}
            error={errors.startRule}
          />
          <FormField
            id="profile-tyres-out"
            name="allowedTyresOut"
            label="允許出界輪數"
            type="number"
            required
            min={0}
            max={4}
            defaultValue={text("allowedTyresOut")}
            error={errors.allowedTyresOut}
          />
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <CheckboxField id="profile-kick" name="penalties.kick" defaultChecked={checked("penalties.kick")}>
            判罰外掛可以踢人
          </CheckboxField>
          <CheckboxField id="profile-money" name="penalties.money" defaultChecked={checked("penalties.money")}>
            開啟判罰外掛的金錢系統
          </CheckboxField>
        </div>
      </Group>

      <Group title="積分" note="計時賽不計積分。">
        <CheckboxField id="profile-points" name="points.enabled" defaultChecked={checked("points.enabled")}>
          計算積分
        </CheckboxField>
        <FormField
          id="profile-points-table"
          name="points.table"
          label="各名次積分"
          hint={`第 1 名起，以逗號分隔。可以複製內建的積分表：${pointHint}`}
          defaultValue={text("points.table")}
          error={errors["points.table"]}
        />
        <FormField
          id="profile-pole"
          name="points.poleBonus"
          label="Pole 加分"
          type="number"
          min={0}
          max={10}
          defaultValue={text("points.poleBonus")}
          error={errors["points.poleBonus"]}
        />
      </Group>

      <div className="flex flex-col items-start gap-3">
        <SubmitButton pending={pending}>{submitLabel}</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-6 border-t border-line pt-6">
      <legend className="pr-3 text-h3">{title}</legend>
      {note && <p className="text-caption text-ink-secondary">{note}</p>}
      {children}
    </fieldset>
  );
}

function SessionRow({ box, children }: { box: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[12rem_1fr_1fr] sm:items-end">
      <div className="sm:pb-3">{box}</div>
      {children}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="text-caption text-destructive">
      {children}
    </p>
  );
}

const CAR_NUMBERS = [
  ["maxCount", "台數上限"],
  ["ballastKg", "加重（kg）"],
  ["restrictor", "進氣限制（%）"],
] as const;

type ProfileCar = ProfileOptions["cars"][number];

/**
 * One car on the form (spec race-profiles「前台的設定檔頁」): tick, thumbnail, name and folder, the three numbers,
 * then its skins as picture tiles, shown only while the car is ticked (CSS `:has()` in globals.css, so without
 * JavaScript too). The inputs stay uncontrolled; the state only picks the thumbnail (`rowPicture()`).
 */
function ProfileCarRow({
  car,
  selected,
  picked: initialPicked,
  text,
  errors,
}: {
  car: ProfileCar;
  selected: boolean;
  picked: string[];
  text: (name: string) => string;
  errors: Record<string, string>;
}) {
  const [picked, setPicked] = useState(() => new Set(initialPicked));
  const [pointed, setPointed] = useState<string | null>(null);
  const base = `car.${car.id}`;
  const id = `profile-car-${car.id}`;
  const skins = car.skins ?? [];
  const selectError = errors[`${base}.selected`];
  const skinError = errors[`${base}.skinIds`];
  const picture = rowPicture(car.pictureUrl, skins, picked, pointed);
  const shownSkin = skins.find((skin) => skin.id === picture.skinId);

  const toggle = (skinId: string, on: boolean) =>
    setPicked((current) => {
      const next = new Set(current);
      if (on) next.add(skinId);
      else next.delete(skinId);
      return next;
    });

  return (
    <div data-profile-car={car.id} className="flex flex-col gap-4 border-b border-line-subtle py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-start gap-3">
            <input
              id={id}
              name={`${base}.selected`}
              type="checkbox"
              data-car-select
              defaultChecked={selected}
              aria-invalid={selectError ? true : undefined}
              aria-describedby={selectError ? `${id}-error` : undefined}
              className="mt-1 size-4 shrink-0 accent-signal focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            />
            <CarThumb url={picture.url} alt={shownSkin ? `${car.name}・${shownSkin.name}` : car.name} size="lg" />
            <label htmlFor={id} className="min-w-0 text-body text-ink">
              {car.name}
              <span className="block font-mono text-caption break-all text-ink-muted">{car.folder}</span>
            </label>
          </div>
          {selectError && (
            <p id={`${id}-error`} className="text-caption text-destructive">
              {selectError}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-4 pl-7 sm:shrink-0 sm:pl-0">
          {CAR_NUMBERS.map(([field, label]) => (
            <CellNumber
              key={field}
              id={`${id}-${field}`}
              name={`${base}.${field}`}
              carName={car.name}
              label={label}
              defaultValue={text(`${base}.${field}`)}
              error={errors[`${base}.${field}`]}
            />
          ))}
        </div>
      </div>
      {skins.length > 0 && (
        <fieldset
          data-car-skins
          className="pl-7"
          aria-describedby={skinError ? `${id}-skins-error` : undefined}
          onMouseLeave={() => setPointed(null)}
        >
          <legend className="text-caption text-ink-muted">
            {car.name} 允許的車漆（都不勾＝不限；只勾一款＝固定顏色）
          </legend>
          <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
            {skins.map((skin) => (
              <label
                key={skin.id}
                data-skin-tile={skin.id}
                className={cn(
                  "group relative flex cursor-pointer flex-col gap-1.5 rounded-sm border border-line p-2",
                  "hover:border-line-strong has-checked:border-signal",
                  "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                )}
                onMouseEnter={() => setPointed(skin.id)}
              >
                <input
                  type="checkbox"
                  name={`${base}.skin.${skin.id}`}
                  defaultChecked={initialPicked.includes(skin.id)}
                  onChange={(event) => toggle(skin.id, event.currentTarget.checked)}
                  onFocus={() => setPointed(skin.id)}
                  onBlur={() => setPointed(null)}
                  className="sr-only"
                />
                {skin.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- uploaded media from the backend
                  <img
                    src={mediaUrl(skin.imageUrl)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full rounded-sm bg-surface-elevated object-cover"
                  />
                ) : (
                  <span className="flex aspect-video w-full items-center justify-center rounded-sm bg-surface-elevated text-caption text-ink-muted">
                    沒有預覽圖
                  </span>
                )}
                <span className="text-body text-ink">{skin.name}</span>
                <span className="font-mono text-caption break-all text-ink-muted">{skin.folder}</span>
                <span
                  aria-hidden
                  className="absolute top-3 right-3 hidden size-6 items-center justify-center rounded-full bg-signal text-cta-ink group-has-checked:flex"
                >
                  <Check className="size-4" />
                </span>
              </label>
            ))}
          </div>
          {skinError && <FieldError id={`${id}-skins-error`}>{skinError}</FieldError>}
        </fieldset>
      )}
    </div>
  );
}

/** A small number input of a car, labelled on screen by its column and for assistive tech by car and column. */
function CellNumber({
  id,
  name,
  carName,
  label,
  defaultValue,
  error,
}: {
  id: string;
  name: string;
  carName: string;
  label: string;
  defaultValue: string;
  error?: string;
}) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="flex w-24 flex-col gap-1">
      <label htmlFor={id} className="text-caption text-ink-muted">
        <span className="sr-only">{carName} </span>
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="number"
        min={0}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        defaultValue={defaultValue}
        className={cn(
          "w-24 rounded-sm border border-line-strong bg-surface px-2 py-1.5 text-body text-ink",
          "focus-visible:border-signal focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          "aria-invalid:border-destructive",
        )}
      />
      {error && (
        <p id={errorId} className="text-caption text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** The backend offers one scope only (private, without race.manage.shared): sent as it is and said in words. */
function OnlyScope({ scope, error }: { scope: Choice | undefined; error?: string }) {
  if (!scope) return null;
  return (
    <div className="flex flex-col gap-1" data-only-scope>
      <input type="hidden" name="visibility" value={scope.code} />
      <p className="text-body text-ink-secondary">範圍：{scope.label}</p>
      {error && <p className="text-caption text-destructive">{error}</p>}
    </div>
  );
}
