"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/brand/confirm-dialog";
import { FormMessage, SubmitButton } from "@/components/member/form-controls";
import { ShelfStatus } from "@/components/shop/product-card";
import { isPopoverOpen } from "@/lib/popover";
import type { MemberActionState } from "@/types/member";
import { secondaryButtonClasses } from "./friend-forms";

type Action = (state: MemberActionState) => Promise<MemberActionState>;

const noAction: Action = async () => ({});

/**
 * One palette tab's action in the 收藏 tab (spec member-cosmetics 切換配色／購買配色): 使用中 for the
 * current one, 套用 for another owned one (or 原色), and for one on sale the member lacks 購買, which
 * opens a confirmation naming the price (no refund) whose 確認購買 is the only submit. Both actions are
 * bound on the server (item, palette and price) and passed in. It is one component whatever the
 * state, so a bought palette's answer 「已購買並換上這組配色」 stays on screen when the page refreshes
 * it into 使用中. Works without JavaScript; with it the dialog closes once the answer arrives, and
 * choosing another tab clears the answers shown, so an old 「已換回原色」 never sits under the next tab.
 */
export function PaletteAction({
  apply,
  buy,
  dialogId,
  itemName,
  paletteName,
  price,
  owned,
  current,
}: {
  apply: Action;
  buy?: Action;
  dialogId: string;
  itemName: string;
  paletteName: string;
  price: number | null;
  owned: boolean;
  current: boolean;
}) {
  const [applied, applyAction, applying] = useActionState<MemberActionState>(apply, {});
  const [bought, buyAction, buying] = useActionState<MemberActionState>(buy ?? noAction, {});
  const answered = useRef(bought);
  useEffect(() => {
    if (answered.current === bought) return;
    answered.current = bought;
    const dialog = document.getElementById(dialogId);
    if (dialog && isPopoverOpen(dialog)) dialog.hidePopover();
  }, [bought, dialogId]);

  // Answers dismissed by a tab change; a later answer is a new object, so it shows again.
  const [dismissed, setDismissed] = useState<MemberActionState[]>([]);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scope = root.current?.closest(".pick-scope");
    if (!scope) return;
    const dismiss = (event: Event) => {
      if (event.target instanceof HTMLInputElement && event.target.hasAttribute("data-pick-input")) {
        setDismissed([bought, applied]);
      }
    };
    scope.addEventListener("change", dismiss);
    return () => scope.removeEventListener("change", dismiss);
  }, [bought, applied]);
  const shown = (state: MemberActionState) => (dismissed.includes(state) ? {} : state);

  let control;
  if (current) control = <ShelfStatus kind="done">使用中</ShelfStatus>;
  else if (owned) {
    control = (
      <form action={applyAction}>
        <button type="submit" disabled={applying} className={secondaryButtonClasses}>
          {applying ? "處理中…" : "套用"}
        </button>
      </form>
    );
  } else {
    control = (
      <>
        <button type="button" popoverTarget={dialogId} className={secondaryButtonClasses}>
          購買
        </button>
        <ConfirmDialog
          id={dialogId}
          title="確認購買配色"
          confirm={
            <form action={buyAction}>
              <SubmitButton pending={buying} className="px-4 py-2">
                確認購買
              </SubmitButton>
            </form>
          }
        >
          <p className="text-ink">
            要用 {price} 點購買「{itemName}」的「{paletteName}」配色嗎？
          </p>
          <p>購買後不能退點。買到的配色永久保留，可以隨時換回原色。</p>
        </ConfirmDialog>
      </>
    );
  }
  return (
    <div ref={root} className="flex flex-col items-end gap-2">
      {control}
      <FormMessage state={shown(bought)} />
      <FormMessage state={shown(applied)} />
    </div>
  );
}
