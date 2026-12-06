import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { PageHeader } from "@/components/brand/page-header";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { GuideButton } from "@/components/guide/guide-button";
import { CreateRaceEventForm } from "@/components/racing/event-forms";
import { fetchRaceEventOptions } from "@/lib/member-session";
import { fetchGuide } from "@/lib/public-content-client";
import { createRaceEventAction } from "../actions";

export const metadata: Metadata = pageMetadata({
  title: "開設賽事",
  description: "開設 XenoPhobiA 的 Assetto Corsa 賽車賽事。",
  path: "/games/assetto-corsa/new",
  robots: { index: false },
});

/** Opening a racing event: members with race.host (spec race-events「開場與快照」). */
export default async function NewRaceEventPage() {
  const [read, hostGuide] = await Promise.all([fetchRaceEventOptions(), fetchGuide("race-host").catch(() => null)]);

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <TextLink href="/games/assetto-corsa" className="text-body text-ink-secondary hover:text-ink">
          <span aria-hidden="true">←</span> Assetto Corsa 賽事
        </TextLink>
        <div className="mt-10">
          <PageHeader
            eyebrow="GAMES / ASSETTO CORSA / NEW"
            title="開設賽事"
            description={
              read.status === "ok"
                ? "開場時會把設定檔拍成快照，之後改設定檔不影響這場。"
                : read.status === "signed-out"
                  ? "開設賽事需要先登入會員。"
                  : "目前的角色不能開設賽車賽事。需要的話請聯絡管理員。"
            }
            actions={
              read.status === "signed-out" ? (
                <TextLink href="/member/login">會員登入</TextLink>
              ) : read.status === "ok" && hostGuide ? (
                <GuideButton guide={hostGuide} label="怎麼管理？" />
              ) : undefined
            }
          />
        </div>
        {read.status === "ok" && (
          <div className="mt-section-tight">
            {read.data.servers.length === 0 ? (
              <p className="text-body text-ink-secondary">
                目前沒有可以開賽事的 AC 伺服器，請管理員先在後台設定格位上限。
              </p>
            ) : (
              <CreateRaceEventForm action={createRaceEventAction} options={read.data} />
            )}
          </div>
        )}
      </Section>
    </main>
  );
}
