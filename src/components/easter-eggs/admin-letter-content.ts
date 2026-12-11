/**
 * The words of the /admin letter (spec site-easter-eggs 管理員榮譽推薦函頁). A joke: it grants
 * nothing, and the page that shows it has no field and sends nothing.
 */

export type LetterQualification = { text: string; met: boolean };

export const ADMIN_LETTER_QUALIFICATIONS: readonly LetterQualification[] = [
  { text: "內戰報名後準時出現（至少一次）", met: true },
  { text: "C4 剩 1 秒仍堅持拆彈，精神可嘉", met: true },
  { text: "冰炫風債務已全數清償", met: false },
  { text: "從未在隊伍語音說「我的我的」後消失", met: false },
];

/** What the 送出申請 dialog says; one is picked per page load. */
export const ADMIN_LETTER_ENDINGS: readonly string[] = [
  "申請已送達！審核期約 87 個工作天。",
  "時間到，系統隨機 Ban 掉了你的申請。",
  "審核小組（一隻貓）在睡覺，請改天再來。",
  "你的申請已被放鳥大師接手處理，請耐心等候。",
];

/** `random` is in [0, 1), like Math.random; tests pass a fixed one. */
export function pickEnding(random: () => number = Math.random): string {
  const index = Math.min(Math.floor(random() * ADMIN_LETTER_ENDINGS.length), ADMIN_LETTER_ENDINGS.length - 1);
  return ADMIN_LETTER_ENDINGS[index];
}
