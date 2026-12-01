import { Store } from "lucide-react";
import { buyCosmeticPaletteAction, equipCosmeticAction, setCosmeticPaletteAction } from "@/app/member/actions";
import { MetaLabel } from "@/components/brand/meta-label";
import { TextLink } from "@/components/brand/text-link";
import { Heading } from "@/components/brand/typography";
import { CosmeticPreview } from "@/components/cosmetics/cosmetic-preview";
import { IceCreamIcon } from "@/components/brand/ice-cream-icon";
import { Badge } from "@/components/ui/badge";
import type { CosmeticCollection, OwnedCosmetic } from "@/types/cosmetic";
import { FriendActionButton } from "./friend-forms";
import { MemberTabColumns } from "./member-tabs";
import { PaletteAction } from "./palette-forms";

/** The collectible kinds in display order, with what each one changes. */
const SECTIONS: Array<{ kind: OwnedCosmetic["kind"]; title: string; note: string }> = [
  { kind: "title", title: "稱號", note: "顯示在暱稱旁，傳奇榜、比賽室、好友與參加者名單都看得到。" },
  { kind: "frame", title: "玩家框", note: "內戰比賽室與 Assetto Corsa 的車手名單上，你的那一列會套上這個框。" },
  { kind: "stamp", title: "集點卡外觀", note: "點數分頁的集點卡改用這個印章，只有你看得到。" },
  {
    kind: "helmet",
    title: "頭盔",
    note: "當作你的頭像，顯示在會員頁與好友頁，也出現在 Assetto Corsa 賽車的車手名單上。",
  },
];

/**
 * One owned cosmetic: its preview (a frame shows the member's own nickname, cut short with an
 * ellipsis when long) and name, 裝備中 when worn, and the form to wear or take it off. With palettes
 * the preview becomes PaletteTabs; a title's preview already shows its text, so only its badges stay
 * above, while frames (previewing the nickname) and stamps keep their name.
 */
function OwnedRow({ item, nickname }: { item: OwnedCosmetic; nickname: string }) {
  const hasPalettes = (item.palettes ?? []).length > 0;
  const badges = (item.equipped || !item.onSale) && (
    <span className="flex flex-wrap gap-2">
      {item.equipped && <Badge>裝備中</Badge>}
      {!item.onSale && <MetaLabel>已下架</MetaLabel>}
    </span>
  );
  const details = (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-lead text-ink">{item.name}</span>
      {badges}
    </div>
  );
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-line py-4">
      {hasPalettes ? (
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {item.kind === "title" ? badges : details}
          <PaletteTabs item={item} nickname={nickname} />
        </div>
      ) : (
        <div className="flex min-w-0 items-center gap-4 self-center">
          <CosmeticPreview
            kind={item.kind}
            look={item.look}
            sampleName={nickname}
            className="max-w-40 min-w-24 shrink-0"
          />
          {details}
        </div>
      )}
      <FriendActionButton
        action={equipCosmeticAction.bind(null, item.kind, item.equipped ? null : item.id)}
        label={item.equipped ? "卸下" : "裝備"}
        primary={!item.equipped}
      />
    </li>
  );
}

/**
 * 配色 of an owned cosmetic (spec member-cosmetics 會員頁「收藏」分頁), laid out like the shop's
 * upgrade card: tabs for 原色, the owned palettes and the ones on sale the member lacks (sr-only
 * radios, the current one checked, the checked tab underlined and bold), then one panel per tab with
 * its preview and its action (使用中, 套用, or the price and 購買). `.pick-scope` in globals.css shows
 * only the checked tab's panel, so it works without JavaScript. The backend lists only owned palettes
 * and those on sale, so an unowned one off sale never shows.
 */
function PaletteTabs({ item, nickname }: { item: OwnedCosmetic; nickname: string }) {
  const palettes = (item.palettes ?? []).filter((palette) => palette.owned || palette.onSale);
  const options = [
    {
      id: "",
      name: "原色",
      look: item.originalLook ?? item.look,
      price: null as number | null,
      owned: true,
      current: !palettes.some((palette) => palette.current),
    },
    ...palettes,
  ];
  const radioName = `palette-tab-${item.id}`;
  return (
    <div data-palettes={item.id} className="pick-scope flex w-full max-w-lg flex-col rounded-sm border border-line">
      <fieldset className="flex flex-wrap border-b border-line-subtle">
        <legend className="sr-only">「{item.name}」的配色</legend>
        {options.map((option, index) => (
          <label key={option.id || "original"} className="flex flex-auto cursor-pointer">
            <input
              type="radio"
              name={radioName}
              data-pick-input={index}
              defaultChecked={option.current}
              className="peer sr-only"
            />
            <span className="flex-1 border-b-2 border-transparent px-3 py-2 text-center text-caption text-ink-muted hover:text-ink peer-checked:border-signal peer-checked:font-semibold peer-checked:text-ink peer-checked:underline peer-checked:underline-offset-4 peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-signal">
              {option.name}
            </span>
          </label>
        ))}
      </fieldset>
      {options.map((option, index) => (
        <div key={option.id || "original"} data-pick-panel={index}>
          <div className="flex flex-wrap items-center justify-between gap-3 p-3">
            <CosmeticPreview
              kind={item.kind}
              look={option.look}
              sampleName={nickname}
              className="max-w-40 min-w-24 shrink-0"
            />
            <div className="flex items-center gap-3">
              {!option.owned && option.price !== null && (
                <span className="font-mono text-lead text-signal tabular-nums">{option.price} 點</span>
              )}
              <PaletteAction
                apply={setCosmeticPaletteAction.bind(null, item.id, option.id || null)}
                buy={
                  option.owned || option.price === null
                    ? undefined
                    : buyCosmeticPaletteAction.bind(null, item.id, option.id, option.price)
                }
                dialogId={`buy-palette-${option.id}`}
                itemName={item.name}
                paletteName={option.name}
                price={option.price}
                owned={option.owned}
                current={option.current}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * The 收藏 tab (spec member-cosmetics): owned titles, player frames, stamp card looks and helmets by kind,
 * each with 裝備 or 卸下 (one of a kind at a time); on the side the ice cream cups in stock, which are
 * changed onto tokens from the 冰炫風 tab. Every form works without JavaScript.
 */
export function MemberCosmeticsPanel({ collection, nickname }: { collection: CosmeticCollection; nickname: string }) {
  const empty = collection.owned.length === 0 && collection.cups.length === 0;
  return (
    <MemberTabColumns
      id="cosmetics-title"
      eyebrow="Collection"
      title="收藏"
      main={
        empty ? (
          <p className="text-body text-ink-secondary">
            還沒有任何外觀。到
            <TextLink href="/shop#shelf-cosmetics" icon={Store}>
              點數商店
            </TextLink>
            挑一個吧。
          </p>
        ) : (
          SECTIONS.map((section) => {
            const items = collection.owned.filter((item) => item.kind === section.kind);
            const headingId = `collection-${section.kind}`;
            return (
              <section key={section.kind} aria-labelledby={headingId} className="flex flex-col gap-3">
                <Heading level={3} id={headingId}>
                  {section.title}
                </Heading>
                <p className="text-caption text-ink-secondary">{section.note}</p>
                {items.length === 0 ? (
                  <p className="text-body text-ink-secondary">
                    還沒有{section.title}，可以到
                    <TextLink href={`/shop?category=${section.kind}#shelf-cosmetics`}>點數商店</TextLink>
                    購買。
                  </p>
                ) : (
                  <ul aria-labelledby={headingId} className="border-t border-line">
                    {items.map((item) => (
                      <OwnedRow key={item.id} item={item} nickname={nickname} />
                    ))}
                  </ul>
                )}
              </section>
            );
          })
        )
      }
      side={
        <section aria-labelledby="collection-cups" className="flex flex-col gap-3">
          <Heading level={3} id="collection-cups">
            冰炫風杯
          </Heading>
          <p className="text-caption text-ink-secondary">
            每個杯子換一次就用掉。到
            <TextLink href="/member?tab=ice-creams">冰炫風分頁</TextLink>
            打開手上的冰炫風就能換杯子。
          </p>
          {collection.cups.length === 0 ? (
            <p className="text-body text-ink-secondary">庫存沒有杯子。</p>
          ) : (
            <ul aria-labelledby="collection-cups" className="border-t border-line">
              {collection.cups.map((entry) => (
                <li key={entry.item.id} className="flex items-center gap-4 border-b border-line py-3">
                  <IceCreamIcon aria-hidden="true" className="size-10 text-ink-secondary" look={entry.item} />
                  <span className="flex-1 text-body text-ink">{entry.item.name}</span>
                  <span className="font-mono text-body text-ink-secondary tabular-nums">× {entry.count}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-body">
            <TextLink href="/shop#shelf-cosmetics" icon={Store}>
              點數商店
            </TextLink>
          </p>
        </section>
      }
    />
  );
}
