import { notificationsHref, parseNotificationCategory, parseNotificationPage } from "./notifications";

describe("notification query helpers", () => {
  it("parses the category, falling back to 全部", () => {
    expect(parseNotificationCategory("social")).toBe("social");
    expect(parseNotificationCategory("other")).toBe("all");
    expect(parseNotificationCategory(undefined)).toBe("all");
  });

  it("parses the page, falling back to 1", () => {
    expect(parseNotificationPage("3")).toBe(3);
    expect(parseNotificationPage("0")).toBe(1);
    expect(parseNotificationPage("1.5")).toBe(1);
    expect(parseNotificationPage(["2"])).toBe(1);
  });

  it("leaves the defaults out of the address", () => {
    expect(notificationsHref("all")).toBe("/member/notifications");
    expect(notificationsHref("match")).toBe("/member/notifications?category=match");
    expect(notificationsHref("news", 2)).toBe("/member/notifications?category=news&page=2");
  });
});
