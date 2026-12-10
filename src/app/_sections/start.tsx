import Link from "next/link";
import { ArrowRight, Crosshair, PartyPopper, Store } from "lucide-react";
import type { ComponentType } from "react";
import { CardGrid } from "@/components/brand/card-grid";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Section } from "@/components/brand/section";
import { Heading } from "@/components/brand/typography";

type Entry = { href: string; title: string; text: string; icon: ComponentType<{ className?: string }> };

/** The home page's three ways in (spec party-catalog 首頁入口); fixed, never live numbers. */
export const START_ENTRIES: readonly Entry[] = [
  {
    href: "/games/cs2/queue",
    title: "加入內戰",
    text: "排隊找人打 CS2 五對五，湊滿十人就自動成局。",
    icon: Crosshair,
  },
  {
    href: "/party",
    title: "社群活動",
    text: "看看接下來的派對、聚會與比賽，報名一起參加。",
    icon: PartyPopper,
  },
  {
    href: "/shop",
    title: "點數商店",
    text: "簽到與參加活動累積點數，換冰炫風與外觀。",
    icon: Store,
  },
];

/** Start here: one card per way in, each wholly one link, right after the Hero. */
export function Start({ index }: { index: number }) {
  return (
    <Section labelledBy="start-title" ruled className="reveal" id="start">
      <div className="flex flex-col gap-4">
        <Eyebrow index={index}>Start here</Eyebrow>
        <Heading level={2} id="start-title">
          從這裡開始
        </Heading>
      </div>
      <CardGrid className="mt-8">
        {START_ENTRIES.map(({ href, title, text, icon: Icon }) => (
          <li key={href} className="h-full">
            <Link
              href={href}
              className="link-card flex h-full flex-col gap-4 rounded-sm border bg-surface p-5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Icon aria-hidden="true" className="size-10 text-signal" />
              <h3 className="font-heading text-h3 text-ink">{title}</h3>
              <p className="text-body text-ink-secondary">{text}</p>
              <ArrowRight aria-hidden="true" className="link-card-arrow mt-auto size-5 self-end" />
            </Link>
          </li>
        ))}
      </CardGrid>
    </Section>
  );
}
