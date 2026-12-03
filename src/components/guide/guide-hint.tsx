import { InfoDialog } from "@/components/brand/info-dialog";
import { TextLink } from "@/components/brand/text-link";

/**
 * A short ⓘ hint pointing at the user guide (spec member-guides 內戰場次頁指向使用手冊, 賽車頁面指向使用手冊): fixed
 * text naming a free entry, which has no fixed address, so it links to /guide. It reads no guide and always shows.
 */
export function GuideHint({ id, title, text }: { id: string; title: string; text: string }) {
  return (
    <InfoDialog id={id} title={title}>
      <p className="text-body text-ink-secondary">{text}</p>
      <TextLink href="/guide" className="self-start">
        前往使用手冊
      </TextLink>
    </InfoDialog>
  );
}
