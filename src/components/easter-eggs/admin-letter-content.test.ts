import { ADMIN_LETTER_ENDINGS, ADMIN_LETTER_QUALIFICATIONS, pickEnding } from "./admin-letter-content";

describe("admin letter content", () => {
  it("has qualifications and at least three endings", () => {
    expect(ADMIN_LETTER_QUALIFICATIONS.length).toBeGreaterThan(0);
    expect(ADMIN_LETTER_ENDINGS.length).toBeGreaterThanOrEqual(3);
  });

  it("picks the first ending at 0 and the last just below 1", () => {
    expect(pickEnding(() => 0)).toBe(ADMIN_LETTER_ENDINGS[0]);
    expect(pickEnding(() => 0.999)).toBe(ADMIN_LETTER_ENDINGS[ADMIN_LETTER_ENDINGS.length - 1]);
  });
});
