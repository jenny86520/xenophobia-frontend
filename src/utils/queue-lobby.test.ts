import { neededText, seatsFilled, serverStatusText } from "./queue-lobby";

describe("queue lobby wording", () => {
  it("words each server state the backend sends", () => {
    expect(serverStatusText({ state: "available", available: 2 })).toBe("可以開局・可開 2 場");
    expect(serverStatusText({ state: "busy", available: 0 })).toBe("伺服器都在使用中");
    expect(serverStatusText({ state: "down", available: 0 })).toBe("內戰伺服器維修中");
    expect(serverStatusText({ state: "none", available: 0 })).toBe("尚未設定內戰伺服器");
  });

  it("words the players still needed", () => {
    expect(neededText(2)).toBe("還差 2 人成局");
    expect(neededText(0)).toBe("人數已夠，等待成局");
  });

  it("lights the seats the backend says are taken", () => {
    expect(seatsFilled(10)).toBe(0);
    expect(seatsFilled(2)).toBe(8);
    expect(seatsFilled(0)).toBe(10);
    expect(seatsFilled(-1)).toBe(10);
    expect(seatsFilled(12)).toBe(0);
  });
});
