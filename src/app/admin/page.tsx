import { Square, SquareCheck } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { BrandName } from "@/components/brand/brand-name";
import { ctaPrimaryClasses } from "@/components/brand/cta-link";
import { Eyebrow } from "@/components/brand/eyebrow";
import { PopoverDialog } from "@/components/brand/popover-dialog";
import { Section } from "@/components/brand/section";
import { Heading } from "@/components/brand/typography";
import { ADMIN_LETTER_QUALIFICATIONS, pickEnding } from "@/components/easter-eggs/admin-letter-content";
import { fetchMemberProfile } from "@/lib/member-session";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "管理員榮譽推薦函",
  description: "恭喜你找到了管理員的入口……的推薦函。本推薦函不具任何效力。",
  path: "/admin",
  robots: { index: false, follow: false },
});

const ENDING_DIALOG_ID = "admin-letter-ending";

/** The member's nickname, else 閣下: visitors, Steam guests and a failed read alike. */
async function addressee(): Promise<string> {
  try {
    return (await fetchMemberProfile())?.nickname ?? "閣下";
  } catch {
    return "閣下";
  }
}

/**
 * A joke letter at /admin (spec site-easter-eggs 管理員榮譽推薦函頁): the real admin lives on its
 * own domain and is never linked here. No field, no form, nothing sent: 送出申請 only opens a
 * popover with an ending picked on the server, so the whole page works without JavaScript.
 */
export default async function AdminLetterPage() {
  await connection();
  const name = await addressee();
  const ending = pickEnding();

  return (
    <main id="main">
      <Section spacing="loose" labelledBy="admin-letter-title">
        <article className="relative mx-auto flex max-w-2xl flex-col gap-6 rounded-sm border border-line bg-surface px-6 py-10 sm:px-12">
          <header className="flex flex-col items-center gap-3 text-center">
            <Eyebrow>Admin / Recommendation</Eyebrow>
            <p className="font-heading text-h3 text-ink">
              <BrandName name="XenoPhobiA" /> 管理員
            </p>
            <Heading level={1} id="admin-letter-title" className="tracking-[0.3em]">
              榮譽推薦函
            </Heading>
          </header>

          <div className="flex flex-col gap-4 border-t border-line-subtle pt-6 text-body text-ink-secondary">
            <p className="text-lead text-ink">
              茲推薦 <strong className="font-semibold text-signal">{name}</strong>
            </p>
            <p>擔任本站「榮譽管理員（無給職、無權限、無存在感）」。經審核小組（一隻貓）嚴格評估，該員具備下列資格：</p>
            <ul className="flex flex-col gap-2">
              {ADMIN_LETTER_QUALIFICATIONS.map(({ text, met }) => (
                <li key={text} className="flex items-start gap-3">
                  {met ? (
                    <SquareCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-signal" />
                  ) : (
                    <Square aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-ink-muted" />
                  )}
                  <span>
                    <span className="sr-only">{met ? "已符合：" : "未符合："}</span>
                    {text}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-caption text-ink-muted">本推薦函不具任何法律效力、權限或點數，僅供裱框、炫耀與截圖。</p>
          </div>

          <footer className="flex items-end justify-between gap-6">
            <p className="text-caption text-ink-secondary">推薦人：XPA 全體成員（未經同意）</p>
            <div
              aria-hidden="true"
              className="flex size-20 shrink-0 -rotate-12 items-center justify-center rounded-full border-4 border-double border-signal"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a small static seal */}
              <img src="/brand/xpa-logo.png" alt="" width={48} height={48} className="size-12 opacity-90" />
            </div>
          </footer>

          <div className="flex justify-center">
            <button
              type="button"
              popoverTarget={ENDING_DIALOG_ID}
              className={ctaPrimaryClasses("large", "cursor-pointer")}
            >
              送出申請
            </button>
          </div>
        </article>
      </Section>
      <PopoverDialog id={ENDING_DIALOG_ID} title="申請結果">
        <p data-letter-ending>{ending}</p>
      </PopoverDialog>
    </main>
  );
}
