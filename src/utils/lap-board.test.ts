import { lapBoardHref, queryValue } from "./lap-board";

describe("lapBoardHref", () => {
  it("leaves out unset filters and encodes the rest", () => {
    expect(lapBoardHref("spa")).toBe("/games/assetto-corsa/tracks/spa");
    expect(lapBoardHref("spa", { car: "urd_bayro_gt3_v2", driver: "阿明" })).toBe(
      "/games/assetto-corsa/tracks/spa?car=urd_bayro_gt3_v2&driver=%E9%98%BF%E6%98%8E",
    );
  });

  it("reads one query value", () => {
    expect(queryValue(["a", "b"])).toBe("a");
    expect(queryValue("  ")).toBeUndefined();
    expect(queryValue(undefined)).toBeUndefined();
  });
});
