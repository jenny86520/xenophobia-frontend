import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CardGrid } from "@/components/brand/card-grid";
import { PageHeader } from "@/components/brand/page-header";
import { Section } from "@/components/brand/section";
import { fetchGuides } from "@/lib/public-content-client";
import { guideIcon } from "@/utils/guide-icons";

export const metadata: Metadata = pageMetadata({
  title: "Guide",
  description: "XenoPhobiA 使用手冊：每日簽到、冰炫風等功能怎麼用。",
  path: "/guide",
});

/** Every published guide: the features' own first, then the admins' articles. Open to everyone. */
export default async function GuidePage() {
  const guides = await fetchGuides();
  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <PageHeader eyebrow="GUIDE / HOW TO" title="使用手冊" description="網站各項功能怎麼用，附教學影片。" />
      </Section>
      <Section spacing="tight">
        {guides.length === 0 ? (
          <p className="text-body text-ink-secondary">使用手冊還在準備中。</p>
        ) : (
          <CardGrid aria-label="使用手冊">
            {guides.map((guide) => {
              const Icon = guideIcon(guide.ref);
              return (
                <li key={guide.ref} className="h-full">
                  <Link
                    href={`/guide/${guide.ref}`}
                    className="link-card flex h-full items-center gap-4 rounded-sm border bg-surface p-5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <Icon aria-hidden="true" className="size-8 shrink-0 text-ink-secondary" />
                    <h2 className="flex-1 font-heading text-h3 text-ink">{guide.title}</h2>
                    <ArrowRight aria-hidden="true" className="link-card-arrow size-5 shrink-0" />
                  </Link>
                </li>
              );
            })}
          </CardGrid>
        )}
      </Section>
    </main>
  );
}
