import type { ReactNode } from "react";
import { TextLink } from "@/components/brand/text-link";
import { CosmeticPreview } from "@/components/cosmetics/cosmetic-preview";
import type { CosmeticLook, ShopPalette } from "@/types/cosmetic";
import { swatchVars } from "@/utils/cosmetics";

/** The parts of a shop card that preview its palettes. */
export type PaletteCardParts = { picture: ReactNode; pictureOverlay: ReactNode; extra: ReactNode };

/**
 * A shop card's palette preview (spec point-shop 外觀卡片的配色預覽): the picture holds 原色 and every
 * palette on sale, one panel each, and the picture's bottom-right corner holds a colour swatch per
 * option (sr-only radios, 原色 checked), with the chosen option's name and price above them.
 * Choosing a swatch swaps the picture through `.pick-scope` in globals.css, so it works without
 * JavaScript. A swatch shows the look's first two colours; the chosen one is outlined, and each
 * radio is named by its palette and price, so colour is never the only signal. The terms gain one
 * line saying palettes are bought in the collection once the item is owned. Null when the item has
 * no palette on sale. `id` is unique per card on the page (it carries the section scope).
 */
export function paletteCardParts({
  id,
  kind,
  name,
  look,
  palettes,
  sampleName,
}: {
  id: string;
  kind: string;
  name: string;
  look: CosmeticLook;
  palettes: ShopPalette[] | undefined;
  sampleName: string | null;
}): PaletteCardParts | null {
  if (!palettes || palettes.length === 0) return null;
  const options = [{ id: "original", name: "原色", price: null as number | null, look }, ...palettes];
  const priceText = (price: number | null) => (price === null ? "免費" : `${price} 點`);
  const radioName = `${id}-palette`;
  return {
    picture: options.map((option, index) => (
      <div key={option.id} data-pick-panel={index}>
        <CosmeticPreview kind={kind} look={option.look} sampleName={sampleName} />
      </div>
    )),
    pictureOverlay: (
      <>
        <span aria-hidden="true" className="text-caption text-ink-secondary">
          {options.map((option, index) => (
            <span key={option.id} data-pick-panel={index}>
              {option.name}・{priceText(option.price)}
            </span>
          ))}
        </span>
        <fieldset className="flex max-w-36 flex-wrap-reverse justify-end gap-1.5">
          <legend className="sr-only">預覽「{name}」的配色</legend>
          {options.map((option, index) => (
            <label key={option.id} className="block size-7 cursor-pointer">
              <input
                type="radio"
                name={radioName}
                data-pick-input={index}
                defaultChecked={index === 0}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                data-swatch
                style={swatchVars(option.look.params)}
                className="block size-full rounded-sm border border-line-strong bg-surface bg-[linear-gradient(135deg,var(--swatch-a)_50%,var(--swatch-b)_50%)] peer-checked:outline-2 peer-checked:outline-offset-2 peer-checked:outline-ink peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50"
              />
              <span className="sr-only">
                {option.name}（{priceText(option.price)}）
              </span>
            </label>
          ))}
        </fieldset>
      </>
    ),
    extra: (
      <p className="text-caption text-ink-secondary">
        {palettes.length} 種加購配色，擁有後到
        <TextLink href="/member?tab=cosmetics">收藏</TextLink>
        購買
      </p>
    ),
  };
}
