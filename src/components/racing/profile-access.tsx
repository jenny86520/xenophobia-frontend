import { PageHeader } from "@/components/brand/page-header";
import { Section } from "@/components/brand/section";
import { TextLink } from "@/components/brand/text-link";

/** The racing profile pages for someone who may not use them: signed out, or a role without race.manage. */
export function ProfileAccessNote({ reason }: { reason: "signed-out" | "denied" }) {
  return (
    <main id="main">
      <Section spacing="tight" labelledBy="page-title">
        <PageHeader
          eyebrow="RACING / PROFILES"
          title="賽車設定檔"
          description={
            reason === "signed-out"
              ? "賽車設定檔需要先登入會員。"
              : "目前的角色不能管理賽車設定檔。需要的話請聯絡管理員開放權限。"
          }
          actions={
            reason === "signed-out" ? (
              <TextLink href="/member/login">會員登入</TextLink>
            ) : (
              <TextLink href="/member">回到會員頁</TextLink>
            )
          }
        />
      </Section>
    </main>
  );
}
