import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaLink } from "@/components/brand/cta-link";
import { Eyebrow } from "@/components/brand/eyebrow";
import { PlainText } from "@/components/brand/plain-text";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { Heading } from "@/components/brand/typography";
import { MarkNewsSeen } from "@/components/news/mark-news-seen";
import { NewsCategoryBadge, NewsMeta } from "@/components/news/news-labels";
import { memberToken } from "@/lib/member-session";
import { pageMetadata } from "@/lib/page-metadata";
import { fetchNews } from "@/lib/public-content-client";
import { newsCta } from "@/utils/news-cta";

/** The news pages' fixed description, for a message without an excerpt (an older backend). */
const NEWS_DESCRIPTION = "XenoPhobiA 最新消息與網站更新紀錄。";

export async function generateMetadata({ params }: PageProps<"/news/[id]">): Promise<Metadata> {
  const { id } = await params;
  const path = `/news/${id}`;
  const item = await fetchNews(id);
  if (!item) {
    return pageMetadata({ title: "找不到這則消息", description: NEWS_DESCRIPTION, path, robots: { index: false } });
  }
  if (item.visibility === "members") {
    // Members-only messages stay out of search results, and their preview carries nothing of them even
    // when a member opens the page (spec link-previews); the member's own tab keeps the title.
    const preview = pageMetadata({
      title: "會員限定消息",
      description: "這是 XenoPhobiA 的會員限定消息，登入會員後即可查看。",
      path,
      robots: { index: false },
    });
    return { ...preview, title: item.title };
  }
  return pageMetadata({ title: item.title, description: item.excerpt || NEWS_DESCRIPTION, path });
}

/** One message in full. Unknown, scheduled and (for visitors) members-only ones are a real 404. */
export default async function NewsItemPage({ params }: PageProps<"/news/[id]">) {
  const { id } = await params;
  const [item, signedIn] = await Promise.all([fetchNews(id), memberToken()]);
  if (!item) notFound();
  const cta = newsCta(item);

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <TextLink href="/news" className="text-body text-ink-secondary hover:text-ink">
          <span aria-hidden="true">←</span> 最新消息
        </TextLink>
        {/* Full width: the text runs across the whole container, like the page header. */}
        <article className="mt-10 flex flex-col gap-6">
          <Eyebrow>NEWS</Eyebrow>
          <div className="flex flex-wrap items-center gap-3">
            <NewsCategoryBadge category={item.category} />
            <NewsMeta item={item} />
          </div>
          <Heading level={1} id="page-title">
            {item.title}
          </Heading>
          <PlainText text={item.content} headingLevel={2} className="max-w-none text-lead" />
          {cta && <CtaLink href={cta.url} label={cta.label} className="self-start" />}
        </article>
        {signedIn && <MarkNewsSeen ids={[item.id]} />}
      </Section>
    </main>
  );
}
