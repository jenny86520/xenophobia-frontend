import { cn } from "@/lib/utils";
import type { RaceRules, RuleCar } from "@/types/race-event";
import { bopCells, ruleGroups, skinCell } from "@/utils/race-event";

/**
 * An event's rules (or a profile's preview, which has the same shape): the four groups as description lists and
 * the cars with their BOP as a table (spec race-events「成績頁」「開設賽事頁的設定檔預覽」). Wording only.
 */
export function RuleGroupList({
  rules,
  profileName,
  headingLevel,
  idPrefix,
  className,
}: {
  rules: RaceRules;
  profileName: string;
  headingLevel: "h3" | "h4";
  /** Keeps the group headings' ids unique on the page. */
  idPrefix: string;
  /** The grid's columns, e.g. four side by side on the event page. */
  className?: string;
}) {
  const Group = headingLevel;
  return (
    <div className={cn("grid gap-x-8 gap-y-6 border-t border-line-subtle pt-4", className)}>
      {ruleGroups(rules, profileName).map((group) => (
        <section key={group.title} aria-labelledby={`${idPrefix}-${group.title}`} data-rule-group={group.title}>
          <Group id={`${idPrefix}-${group.title}`} className="font-mono text-meta text-ink-muted">
            {group.title}
          </Group>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-body">
            {group.rows.map((row) => (
              <div key={row.label} className="contents">
                <dt className="text-ink-muted">{row.label}</dt>
                <dd className="text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

/** Each car's limit, BOP and skins; scrolls sideways in its own region when narrow. */
export function RuleCarsTable({ cars, label = "車種表" }: { cars: RuleCar[]; label?: string }) {
  return (
    <div className="relative overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full min-w-[34rem] border-collapse text-left text-body">
        <caption className="mb-2 text-left text-lead">車種</caption>
        <thead>
          <tr className="border-b border-line text-caption text-ink-muted">
            <th scope="col" className="py-2 pr-4 font-normal">
              車種
            </th>
            <th scope="col" className="py-2 pr-4 font-normal">
              台數上限
            </th>
            <th scope="col" className="py-2 pr-4 font-normal">
              加重
            </th>
            <th scope="col" className="py-2 pr-4 font-normal">
              進氣限制
            </th>
            <th scope="col" className="py-2 font-normal">
              車漆
            </th>
          </tr>
        </thead>
        <tbody>
          {cars.map((car) => {
            const bop = bopCells(car.bop);
            return (
              <tr key={car.carId} className="border-b border-line-subtle">
                <th scope="row" className="py-2 pr-4 font-normal">
                  {car.name}
                </th>
                <td className="py-2 pr-4 font-mono">{car.maxCount ?? "不限"}</td>
                <td className="py-2 pr-4 font-mono">{bop.ballast}</td>
                <td className="py-2 pr-4 font-mono">{bop.restrictor}</td>
                <td className="py-2">{skinCell(car)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
