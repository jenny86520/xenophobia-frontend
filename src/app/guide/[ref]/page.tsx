import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Eyebrow } from "@/components/brand/eyebrow";
import { PlainText } from "@/components/brand/plain-text";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { Heading } from "@/components/brand/typography";
import { GuideMedia } from "@/components/guide/guide-media";
import { pageMetadata } from "@/lib/page-metadata";
import { fetchGuide } from "@/lib/public-content-client";
import { mediaUrl } from "@/utils/media";

const GUIDE_DESCRIPTION = "XenoPhobiA 使用手冊：每日簽到、冰炫風等功能怎麼用。";

export async function generateMetadata({ params }: PageProps<"/guide/[ref]">): Promise<Metadata> {
  const { ref } = await params;
  const path = `/guide/${ref}`;
  const guide = await fetchGuide(ref);
  if (!guide) {
    return pageMetadata({ title: "找不到這篇手冊", description: GUIDE_DESCRIPTION, path, robots: { index: false } });
  }
  return pageMetadata({
    title: guide.title,
    description: `XenoPhobiA 使用手冊：${guide.title}。`,
    path,
    image: guide.imageUrl ? { url: mediaUrl(guide.imageUrl), alt: guide.imageAlt || guide.title } : null,
  });
}

/** One guide in full. Unknown and unpublished ones are a real 404. */
export default async function GuideItemPage({ params }: PageProps<"/guide/[ref]">) {
  const { ref } = await params;
  const guide = await fetchGuide(ref);
  if (!guide) notFound();

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <TextLink href="/guide" className="text-body text-ink-secondary hover:text-ink">
          <span aria-hidden="true">←</span> 使用手冊
        </TextLink>
        <article className="mt-10 flex max-w-[65ch] flex-col gap-6">
          <Eyebrow>GUIDE</Eyebrow>
          <Heading level={1} id="page-title">
            {guide.title}
          </Heading>
          <GuideMedia guide={guide} />
          <PlainText text={guide.content} headingLevel={2} />
        </article>
      </Section>
    </main>
  );
}
