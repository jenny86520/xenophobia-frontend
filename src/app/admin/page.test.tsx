import { render, screen } from "@testing-library/react";
import { ADMIN_LETTER_ENDINGS } from "@/components/easter-eggs/admin-letter-content";
import { fetchMemberProfile } from "@/lib/member-session";
import type { MemberProfile } from "@/types/member";
import AdminLetterPage, { metadata } from "./page";

jest.mock("next/server", () => ({ connection: jest.fn().mockResolvedValue(undefined) }));
jest.mock("@/lib/member-session", () => ({ fetchMemberProfile: jest.fn() }));

const profileMock = fetchMemberProfile as jest.MockedFunction<typeof fetchMemberProfile>;

async function renderLetter() {
  const { container } = render(await AdminLetterPage());
  return container;
}

describe("/admin joke letter", () => {
  it("names the signed-in member", async () => {
    profileMock.mockResolvedValue({ nickname: "小明" } as MemberProfile);
    await renderLetter();

    expect(screen.getByText("小明")).toBeInTheDocument();
    expect(screen.getByText(/茲推薦/)).toHaveTextContent("茲推薦 小明");
  });

  it("addresses visitors as 閣下", async () => {
    profileMock.mockResolvedValue(null);
    await renderLetter();

    expect(screen.getByText(/茲推薦/)).toHaveTextContent("茲推薦 閣下");
  });

  it("still renders when the member read fails", async () => {
    profileMock.mockRejectedValue(new Error("backend down"));
    await renderLetter();

    expect(screen.getByText(/茲推薦/)).toHaveTextContent("茲推薦 閣下");
  });

  it("has no field and no form that sends anything", async () => {
    profileMock.mockResolvedValue(null);
    const container = await renderLetter();

    expect(container.querySelector("input, textarea, select")).toBeNull();
    expect(container.querySelector("form")).toBeNull();
  });

  it("opens an ending in a popover from 送出申請", async () => {
    profileMock.mockResolvedValue(null);
    const container = await renderLetter();

    const button = screen.getByRole("button", { name: "送出申請" });
    const dialogId = button.getAttribute("popovertarget");
    expect(dialogId).toBeTruthy();
    const ending = container.querySelector(`#${dialogId} [data-letter-ending]`);
    expect(ADMIN_LETTER_ENDINGS).toContain(ending?.textContent);
  });

  it("keeps search engines out", () => {
    expect(metadata.robots).toMatchObject({ index: false });
  });
});
