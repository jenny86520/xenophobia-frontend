import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { PageHeader } from "@/components/brand/page-header";
import { GuideButton } from "@/components/guide/guide-button";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";
import { ProfileAccessNote } from "@/components/racing/profile-access";
import { PrivateQuotaFullNote } from "@/components/racing/private-quota";
import { ProfileImportSection } from "@/components/racing/profile-import";
import { fetchRaceProfileOptions } from "@/lib/member-session";
import { fetchGuide } from "@/lib/public-content-client";
import { cn } from "@/lib/utils";
import type { ProfileDefaults, ProfileOptions } from "@/types/race-profile";
import { profileFormValues } from "@/utils/race-profile-form";
import { createRaceProfileAction, importRaceProfileAction } from "../actions";

export const metadata: Metadata = pageMetadata({
  title: "新增賽車設定檔",
  description: "XenoPhobiA 的 Assetto Corsa 賽車設定檔。",
  path: "/games/assetto-corsa/profiles/new",
  robots: { index: false },
});

/** Blank = a template's server settings with no sessions or points chosen. */
function blankDefaults(options: ProfileOptions): ProfileDefaults {
  const base = options.templates[0].defaults;
  return {
    ...base,
    sessions: { practice: null, qualify: null, race: null, secondRace: null },
    points: null,
  };
}

/**
 * A new racing profile, from a template (`?template=`) or blank. Picking a template only fills the form;
 * nothing exists until it is saved (spec race-profiles「範本」).
 */
export default async function NewRaceProfilePage({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const [read, hostGuide] = await Promise.all([fetchRaceProfileOptions(), fetchGuide("race-host").catch(() => null)]);
  if (read.status === "signed-out" || read.status === "denied") return <ProfileAccessNote reason={read.status} />;
  if (read.status !== "ok") return <ProfileAccessNote reason="denied" />;
  const options = read.data;
  const { template: code } = await searchParams;
  const template = options.templates.find((item) => item.code === code) ?? null;
  const initial = profileFormValues(template?.defaults ?? blankDefaults(options));

  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <TextLink href="/games/assetto-corsa/profiles" className="text-body text-ink-secondary hover:text-ink">
          <span aria-hidden="true">←</span> 賽車設定檔
        </TextLink>
        <div className="mt-10">
          <PageHeader
            eyebrow="RACING / PROFILES / NEW"
            title="新增設定檔"
            description="選一個範本開始、從空白開始，或從伺服器的 ini 匯入。範本與匯入只會預先填好表單，按下儲存才會建立設定檔。"
            actions={hostGuide ? <GuideButton guide={hostGuide} label="怎麼設定？" /> : undefined}
          />
        </div>
        <nav aria-label="從範本開始" className="mt-8 flex flex-wrap gap-3">
          {[{ code: "", label: "空白", description: "" }, ...options.templates].map((item) => {
            const current = (template?.code ?? "") === item.code;
            return (
              <Link
                key={item.code || "blank"}
                href={
                  item.code
                    ? `/games/assetto-corsa/profiles/new?template=${encodeURIComponent(item.code)}`
                    : "/games/assetto-corsa/profiles/new"
                }
                aria-current={current ? "page" : undefined}
                title={item.description || undefined}
                className={cn(
                  "rounded-sm border px-4 py-2 text-body focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  current ? "border-signal text-ink" : "border-line-strong text-ink-secondary hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        {template && <p className="mt-3 text-caption text-ink-secondary">{template.description}</p>}
        <div className="mt-8 empty:hidden">
          <PrivateQuotaFullNote quota={options.privateQuota} />
        </div>
        <div className="mt-section-tight">
          <ProfileImportSection
            formKey={template?.code ?? "blank"}
            importAction={importRaceProfileAction}
            createAction={createRaceProfileAction}
            options={options}
            initial={initial}
          />
        </div>
      </Section>
    </main>
  );
}
