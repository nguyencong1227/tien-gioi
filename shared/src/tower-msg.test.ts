// Tin nhắn Vô Nhai Uyên: bộ đọc KHÔNG TIN, sai kiểu thì `undefined` (bỏ tin, không trả lời).
import { describe, expect, it } from "vitest";
import { TOWER_FLOORS, TOWER_MSG, TOWER_STATE_MS, parseTowerEnter } from "./index";

const NON_OBJECTS: unknown[] = [
  undefined,
  null,
  0,
  1,
  "x",
  true,
  [],
  [{ npcId: "a", floor: 1 }],
  () => 1,
];

describe("tên tin", () => {
  it("không trùng nhau và không trùng tin cũ", () => {
    const names = Object.values(TOWER_MSG);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual(["towerEnter", "towerNext", "towerLeave", "towerState"]);
    for (const old of [
      "lookSet",
      "dungeonOpen",
      "dungeonState",
      "input",
      "attack",
      "chat",
      "travel",
    ])
      expect(names).not.toContain(old);
  });

  it("nhịp gửi trạng thái 1 giây", () => {
    expect(TOWER_STATE_MS).toBe(1000);
  });
});

describe("parseTowerEnter", () => {
  it("nhận { npcId, floor } hợp lệ và CHỈ giữ hai trường đó", () => {
    expect(parseTowerEnter({ npcId: "thu_mon_vo_nhai", floor: 7, junk: 1 })).toEqual({
      npcId: "thu_mon_vo_nhai",
      floor: 7,
    });
    expect(parseTowerEnter({ npcId: "a", floor: 1 })).toEqual({ npcId: "a", floor: 1 });
    expect(parseTowerEnter({ npcId: "a", floor: TOWER_FLOORS })?.floor).toBe(TOWER_FLOORS);
  });

  it("không phải object thường -> undefined", () => {
    for (const raw of NON_OBJECTS) expect(parseTowerEnter(raw), String(raw)).toBeUndefined();
  });

  it("tầng sai: 0, 41, âm, không nguyên, NaN, Infinity, chuỗi, null, thiếu", () => {
    for (const floor of [
      0,
      41,
      -1,
      1.5,
      NaN,
      Infinity,
      "3",
      null,
      undefined,
      {},
      [],
      true,
      2 ** 53,
    ])
      expect(parseTowerEnter({ npcId: "a", floor }), String(floor)).toBeUndefined();
    expect(parseTowerEnter({ npcId: "a" })).toBeUndefined();
  });

  it("npcId sai: rỗng, hoa, quá 40 ký tự, ký tự lạ, đường dẫn, sai kiểu, thiếu", () => {
    for (const npcId of [
      "",
      "A",
      "1a",
      "a".repeat(41),
      "a b",
      "../x",
      "a-b",
      "a\n",
      5,
      null,
      {},
      ["a"],
    ])
      expect(parseTowerEnter({ npcId, floor: 1 }), String(npcId)).toBeUndefined();
    expect(parseTowerEnter({ floor: 1 })).toBeUndefined();
    expect(parseTowerEnter({ npcId: "a".repeat(40), floor: 1 })).toBeDefined();
  });

  it("mảng mang thuộc tính npcId / floor không được nhận", () => {
    expect(parseTowerEnter(Object.assign([], { npcId: "a", floor: 1 }))).toBeUndefined();
  });

  it("không đọc trường kế thừa từ prototype", () => {
    const inherited = Object.create({ npcId: "a", floor: 1 });
    expect(parseTowerEnter(inherited)).toBeUndefined();
    const half = Object.assign(Object.create({ floor: 1 }), { npcId: "a" });
    expect(parseTowerEnter(half)).toBeUndefined();
  });

  it("JSON có khoá __proto__ không làm hỏng kết quả", () => {
    const raw = JSON.parse('{"npcId":"a","floor":2,"__proto__":{"floor":40}}');
    expect(parseTowerEnter(raw)).toEqual({ npcId: "a", floor: 2 });
  });
});
