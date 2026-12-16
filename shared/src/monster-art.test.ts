// `monsterArtViolations` (A4, mục 83 / 82): MỖI luật bắt được bảng hỏng tương ứng, bảng thật sạch.
import { describe, expect, it } from "vitest";
import { MONSTERS, monsterArtViolations, type MonsterKind } from "./index";

const base = MONSTERS[0]!;
const other = MONSTERS[1]!;
const mk = (id: string, art?: unknown): MonsterKind =>
  ({ ...base, id, ...(art === undefined ? {} : { art }) }) as MonsterKind;

describe("monsterArtViolations", () => {
  it("bảng thật sạch; quái không có `art` thì không bị đụng", () => {
    expect(monsterArtViolations()).toEqual([]);
    expect(monsterArtViolations([base, other])).toEqual([]);
  });

  it("hợp lệ: mượn quái có tranh thật, có hoặc không có tint (kể cả 0 và 0xffffff)", () => {
    for (const art of [
      { like: base.id },
      { like: base.id, tint: 0 },
      { like: base.id, tint: 0xffffff },
      { like: base.id, tint: 0xffaa88 },
    ])
      expect(monsterArtViolations([base, mk("moi", art)]), JSON.stringify(art)).toEqual([]);
  });

  const BAD: [string, unknown, RegExp][] = [
    ["tự mượn chính mình", { like: "moi" }, /tự mượn/],
    ["mượn quái không có", { like: "khong_co" }, /không có/],
    ["mượn khoá prototype", { like: "constructor" }, /không có/],
    ["thiếu like", {}, /like: phải là id quái/],
    ["like sai kiểu", { like: 5 }, /like: phải là id quái/],
    ["like rỗng", { like: "" }, /like: phải là id quái/],
    ["tint âm", { like: base.id, tint: -1 }, /tint/],
    ["tint lẻ", { like: base.id, tint: 1.5 }, /tint/],
    ["tint quá lớn", { like: base.id, tint: 0x1000000 }, /tint/],
    ["tint chữ", { like: base.id, tint: "#fff" }, /tint/],
    ["art không phải đối tượng", "lang", /phải là đối tượng/],
    ["art là mảng", [base.id], /phải là đối tượng/],
    ["art null", null, /phải là đối tượng/],
  ];
  it.each(BAD)("bắt: %s", (_ten, art, re) => {
    expect(monsterArtViolations([base, mk("moi", art)]).join("\n")).toMatch(re);
  });

  it("bắt chuỗi mượn (like cũng đang mượn)", () => {
    const a = mk("a", { like: base.id });
    const b = mk("b", { like: "a" });
    expect(monsterArtViolations([base, a, b]).join("\n")).toMatch(/cũng đang mượn hình/);
  });

  it("không ném lỗi với mục không phải đối tượng", () => {
    expect(() => monsterArtViolations([base, null as never, 5 as never])).not.toThrow();
  });
});
