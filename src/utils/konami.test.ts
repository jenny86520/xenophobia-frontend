import { isKonami, pickEgg, pushKey } from "./konami";

const FULL = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

function type(keys: string[]): boolean[] {
  let history: string[] = [];
  return keys.map((key) => {
    history = pushKey(history, key);
    return isKonami(history);
  });
}

describe("Konami code", () => {
  it("matches the full sequence on its last key", () => {
    const hits = type(FULL);
    expect(hits.at(-1)).toBe(true);
    expect(hits.slice(0, -1)).not.toContain(true);
  });

  it("matches a full entry typed after a wrong key", () => {
    const hits = type(["ArrowUp", "ArrowUp", "ArrowDown", "x", ...FULL]);
    expect(hits.filter(Boolean)).toHaveLength(1);
    expect(hits.at(-1)).toBe(true);
  });

  it("matches with an extra up arrow in front", () => {
    expect(type(["ArrowUp", ...FULL]).at(-1)).toBe(true);
  });

  it("takes B and A in upper case", () => {
    expect(type([...FULL.slice(0, 8), "B", "A"]).at(-1)).toBe(true);
  });

  it("does not match a wrong last key", () => {
    expect(type([...FULL.slice(0, 9), "b"]).at(-1)).toBe(false);
  });
});

describe("pickEgg", () => {
  it("splits [0, 1) into three equal parts", () => {
    expect(pickEgg(() => 0).id).toBe("defuse");
    expect(pickEgg(() => 0.34).id).toBe("ice-rain");
    expect(pickEgg(() => 0.67).id).toBe("legend");
    expect(pickEgg(() => 0.9999).id).toBe("legend");
  });
});
