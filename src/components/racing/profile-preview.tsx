"use client";

import { Heading } from "@/components/brand/typography";
import type { RaceEventOptions } from "@/types/race-event";
import { RuleCarsTable, RuleGroupList } from "./rule-tables";

type ProfileOption = RaceEventOptions["profiles"][number];

/**
 * The chosen profile's rules as the event would open with them (spec race-events「開設賽事頁的設定檔預覽」).
 * Everything shown is the backend's preview; without JavaScript only a note, since following the select needs it.
 */
export function ProfilePreview({ profile, hydrated }: { profile: ProfileOption | null; hydrated: boolean }) {
  return (
    <section aria-labelledby="profile-preview-title" className="flex flex-col gap-4" data-profile-preview>
      <Heading level={2} id="profile-preview-title" size={3}>
        設定檔內容
      </Heading>
      <PreviewBody profile={profile} hydrated={hydrated} />
    </section>
  );
}

function PreviewBody({ profile, hydrated }: { profile: ProfileOption | null; hydrated: boolean }) {
  if (!hydrated) return <p className="text-body text-ink-secondary">啟用 JavaScript 才能預覽設定檔。</p>;
  if (!profile) return <p className="text-body text-ink-secondary">選擇設定檔後會在這裡顯示內容。</p>;
  const { rules, missing } = profile.preview;
  if (!rules) {
    return (
      <div role="note" className="border-l-2 border-destructive pl-4 text-body">
        <p className="text-ink">這份設定檔目前不能開場，請先修改設定檔：</p>
        <ul className="mt-2 list-disc pl-5 text-ink-secondary">
          {missing.track && <li>賽道已不在清單</li>}
          {missing.carCount > 0 && <li>有 {missing.carCount} 台車種已不在清單</li>}
        </ul>
      </div>
    );
  }
  return (
    <>
      <p className="text-body text-ink-secondary">{profile.name}：開場時會照這份內容拍成快照，BOP 是現在的值。</p>
      <RuleGroupList
        rules={rules}
        profileName={profile.name}
        headingLevel="h3"
        idPrefix="preview"
        className="sm:grid-cols-2"
      />
      <RuleCarsTable cars={rules.cars} label="設定檔的車種表" />
    </>
  );
}
