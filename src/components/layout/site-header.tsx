import Image from "next/image";
import Link from "next/link";
import { BrandName } from "@/components/brand/brand-name";
import { Container } from "@/components/brand/container";
import { CtaLink } from "@/components/brand/cta-link";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

type SiteHeaderProps = {
  brandName: string;
  /** Primary CTA from the team profile; null hides the button. */
  cta: { label: string; href: string } | null;
  /** Ice creams waiting for the signed-in member, beside Member (0 when none or signed out). */
  memberIceCreams?: number;
  /** Messages the signed-in member has not read (0 when none or signed out). */
  newsUnread?: number;
};

/**
 * Brand, primary navigation and CTA (design §1). Below 1280px (xl) nav and CTA move into MobileMenu:
 * the five items with their counts fit at 1024px only beside a short CTA, and the CTA's label is
 * whatever the admins type (measured in nav-regroup).
 * On the home page `.site-header` (globals.css) is hidden over the hero and fades in fixed at
 * the top once the hero scrolls away (a mouse at the top of the hero unrolls it at once); without
 * support for that it stays an ordinary header.
 */
export function SiteHeader({ brandName, cta, memberIceCreams = 0, newsUnread = 0 }: SiteHeaderProps) {
  return (
    <header className="site-header border-b border-line-subtle">
      <Container className="flex min-h-16 items-center justify-between gap-6 py-3">
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-3 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Image src="/brand/xpa-logo.png" alt="" width={32} height={32} priority />
          <span className="font-mono text-label tracking-[0.12em] text-ink uppercase">
            <BrandName name={brandName} />
          </span>
        </Link>
        <div className="hidden items-center gap-6 xl:flex 2xl:gap-10">
          <nav aria-label="主要導覽">
            <NavLinks
              className="gap-6 2xl:gap-8"
              linkClassName="text-body text-ink-secondary hover:text-ink aria-[current=page]:text-ink"
              memberIceCreams={memberIceCreams}
              newsUnread={newsUnread}
            />
          </nav>
          {cta && <CtaLink href={cta.href} label={cta.label} />}
        </div>
        <MobileMenu cta={cta} memberIceCreams={memberIceCreams} newsUnread={newsUnread} />
      </Container>
    </header>
  );
}
