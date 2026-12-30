import { describe, expect, it } from "vitest";
import {
  KY_NGO_COIN_MAX,
  KY_NGO_STAT_MAX,
  KY_NGO_TU_VI_PCT_MAX,
  KY_NGO_WEAKEN_MS_MAX,
  kyNgoViolations,
  type SuKienKyNgo,
} from "./ky-ngo";
import { ITEMS } from "./items";
import { MONSTER_BY_ID } from "./game";

const monsterId = Object.keys(MONSTER_BY_ID)[0];

const good = (): SuKienKyNgo => ({
  id: "e1",
  title: "Đốm sáng xanh",
  noi: "duong",
  minRealm: 3,
  maxRealm: 5,
  weight: 1,
  cooldownPlayMs: 1000,
  signs: ["Một đốm sáng bám theo ngươi."],
  text: "Bóng lão già hiện ra.",
  choices: [
    {
      id: "danh",
      label: "Đánh tan",
      fight: { monsterId },
      ok: { log: "Bóng tan.", tuViPct: 2, itemId: ITEMS[0].id, stat: { thanThuc: 2 } },
      fail: { log: "Lão để lại tiếng cười.", weakenMs: 1000, setFlag: "f1" },
    },
    { id: "ne", label: "Bỏ đi", ok: { log: "Ngươi đi khỏi." } },
  ],
});

/** Sửa một bản sao hợp lệ rồi đếm lỗi. */
const broken = (f: (e: SuKienKyNgo) => void): string[] => {
  const e = good();
  f(e);
  return kyNgoViolations([e]);
};

describe("kyNgoViolations", () => {
  it("sự kiện hợp lệ không có lỗi", () => {
    expect(kyNgoViolations([good()])).toEqual([]);
  });

  it.each<[string, (e: SuKienKyNgo) => void]>([
    ["tu vi vượt trần", (e) => (e.choices[0].ok.tuViPct = KY_NGO_TU_VI_PCT_MAX + 1)],
    ["chỉ số vượt trần", (e) => (e.choices[0].ok.stat = { daoTam: KY_NGO_STAT_MAX + 1 })],
    ["chỉ số âm", (e) => (e.choices[0].ok.stat = { daoTam: -1 })],
    ["suy yếu quá dài", (e) => (e.choices[0].fail!.weakenMs = KY_NGO_WEAKEN_MS_MAX + 1)],
    ["Linh thạch vượt trần", (e) => (e.choices[0].ok.coin = KY_NGO_COIN_MAX + 1)],
    ["Linh thạch âm", (e) => (e.choices[0].ok.coin = -1)],
    ["Linh thạch lẻ", (e) => (e.choices[0].ok.coin = 1.5)],
    ["vật phẩm lạ", (e) => (e.choices[0].ok.itemId = "constructor")],
    ["quái lạ", (e) => (e.choices[0].fight = { monsterId: "constructor" })],
    // Quái trùm trong `fight`: hợp lệ về mặt cấu trúc (có trong bảng) nhưng server `fightable()` từ chối => sự kiện bị loại ngầm.
    // Răng: bỏ kiểm trùm trong `kyNgoViolations` thì ca này ĐỎ (0 lỗi). Refs #3470.
    ["quái trùm", (e) => (e.choices[0].fight = { monsterId: "huyet_hai_lao_ma" })],
    ["đánh mà không có nhánh thua", (e) => delete e.choices[0].fail],
    [
      "mọi lựa chọn đều đòi chỉ số",
      (e) => e.choices.forEach((c) => (c.requires = { stat: "daoTam", min: 1 })),
    ],
    ["trùng id lựa chọn", (e) => (e.choices[1].id = "danh")],
    ["dải cảnh giới ngược", (e) => (e.minRealm = 6)],
    ["không hồi chiêu", (e) => (e.cooldownPlayMs = 0)],
    ["cờ không ai đặt", (e) => (e.requiresFlag = "khong_co")],
    ["chữ rỗng", (e) => (e.text = " ")],
    ["chữ Hán", (e) => (e.signs = [String.fromCodePoint(0x4ed9)])],
  ])("%s", (_, f) => {
    expect(broken(f).length).toBeGreaterThan(0);
  });

  it("Linh thạch đúng trần thì qua", () => {
    expect(broken((e) => (e.choices[0].ok.coin = KY_NGO_COIN_MAX))).toEqual([]);
  });

  it("trùng id sự kiện", () => {
    expect(kyNgoViolations([good(), good()])).toContain("e1: trùng id");
  });
});
