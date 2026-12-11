import type { Metadata } from "next";
import { Container } from "@/components/brand/container";
import { Eyebrow } from "@/components/brand/eyebrow";
import { TextLink } from "@/components/brand/text-link";
import { Heading } from "@/components/brand/typography";
import { pageMetadata } from "@/lib/page-metadata";

// Next adds noindex itself to every 404 response.
export const metadata: Metadata = pageMetadata({
  title: "找不到頁面",
  description: "你要找的頁面不存在，或已經被拆走了。",
  path: "/404",
});

/**
 * The site-wide 404 (spec site-easter-eggs 全站的自訂 404 頁): unmatched addresses and every
 * `notFound()` without a closer not-found file. The party page keeps its own.
 */
export default function NotFound() {
  return (
    <main id="main" className="py-section-loose">
      <Container className="flex flex-col items-start gap-6">
        <Eyebrow>404 / Not found</Eyebrow>
        <Heading level={1}>
          <span lang="en">Bomb has been planted.</span>
        </Heading>
        <p className="max-w-[50ch] text-lead text-ink-secondary">
          這一頁已經被炸掉了。你要找的頁面不存在，或已經被拆走了。
        </p>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <TextLink href="/" className="text-body text-ink">
            <span aria-hidden="true">←</span> 回首頁
          </TextLink>
          <TextLink href="/party" className="text-body text-ink">
            看看派對
          </TextLink>
        </div>
      </Container>
    </main>
  );
}
