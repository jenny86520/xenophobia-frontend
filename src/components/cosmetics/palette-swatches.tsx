import { cn } from "@/lib/utils";
import type { CosmeticLook } from "@/types/cosmetic";
import { swatchVars } from "@/utils/cosmetics";

/** One swatch: its look (the first two colours are drawn), its sr-only name, and whether it starts chosen. */
export type PaletteSwatch = { key: string; look: CosmeticLook; label: string; checked: boolean };

/**
 * A row of colour swatches choosing one of a cosmetic's palettes (spec point-shop 外觀卡片的配色預覽,
 * member-cosmetics 會員頁「收藏」分頁), shared by the shop's cards and the collection's: sr-only radios
 * numbered `data-pick-input` 0… in order, so `.pick-scope` in globals.css shows the matching
 * `data-pick-panel`s without JavaScript. A swatch shows the look's first two colours as a diagonal
 * split; the chosen one is outlined, and each radio is named by `label`, so colour is never the only
 * signal. `name` must be unique on the page.
 */
export function PaletteSwatches({
  legend,
  name,
  swatches,
  className,
}: {
  legend: string;
  name: string;
  swatches: PaletteSwatch[];
  className?: string;
}) {
  return (
    <fieldset className={cn("flex flex-wrap gap-1.5", className)}>
      <legend className="sr-only">{legend}</legend>
      {swatches.map((swatch, index) => (
        <label key={swatch.key} className="block size-7 cursor-pointer">
          <input
            type="radio"
            name={name}
            data-pick-input={index}
            defaultChecked={swatch.checked}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            data-swatch
            style={swatchVars(swatch.look.params)}
            className="block size-full rounded-sm border border-line-strong bg-surface bg-[linear-gradient(135deg,var(--swatch-a)_50%,var(--swatch-b)_50%)] peer-checked:outline-2 peer-checked:outline-offset-2 peer-checked:outline-ink peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50"
          />
          <span className="sr-only">{swatch.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
