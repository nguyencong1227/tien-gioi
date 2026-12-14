// Tin nhắn ngoại hình (mục 81): bộ đọc KHÔNG TIN, sai kiểu thì `undefined` (bỏ tin, không trả lời).
import { describe, expect, it } from "vitest";
import {
  LOOK_MSG,
  LOOK_SALON_FEE,
  LOOK_STR_MAX,
  WARDROBE_MAX,
  encodeLook,
  defaultLook,
  parseLookBuy,
  parseLookSalon,
  parseLookSet,
  parseWardrobeMsg,
} from "./index";

const LOOK = encodeLook(defaultLook("nam"));
const NON_OBJECTS: unknown[] = [undefined, null, 0, 1, "x", true, [], [LOOK], () => 1];

describe("tên tin", () => {
  it("không trùng nhau và không trùng tin cũ đã dùng (titleSet, achievements, gender ...)", () => {
    const names = Object.values(LOOK_MSG);
    expect(new Set(names).size).toBe(names.length);
    for (const old of [
      "titleSet",
      "achievements",
      "input",
      "attack",
      "skill",
      "chat",
      "inv",
      "wallet",
    ])
      expect(names).not.toContain(old);
  });
});

describe("parseLookSet", () => {
  it("nhận { look } hợp lệ và CHỈ giữ trường look", () => {
    expect(parseLookSet({ look: LOOK, junk: 1 })).toEqual({ look: LOOK });
  });
  it("bỏ tin sai kiểu / rỗng / quá dài / thiếu trường / thừa hưởng từ prototype", () => {
    for (const bad of [
      ...NON_OBJECTS,
      {},
      { look: 5 },
      { look: "" },
      { look: null },
      { look: ["a"] },
      { look: "x".repeat(LOOK_STR_MAX + 1) },
      Object.create({ look: LOOK }),
    ])
      expect(parseLookSet(bad)).toBeUndefined();
    expect(parseLookSet({ look: "x".repeat(LOOK_STR_MAX) })).toBeDefined(); // đúng trần thì nhận (nội dung do sanitizeLook quyết)
  });
});

describe("parseLookSalon", () => {
  it("nhận { npcId, look } hợp lệ", () => {
    expect(parseLookSalon({ npcId: "tho_toc", look: LOOK })).toEqual({
      npcId: "tho_toc",
      look: LOOK,
    });
  });
  it("bỏ tin có npcId sai khuôn hoặc look sai", () => {
    for (const bad of [
      ...NON_OBJECTS,
      {},
      { look: LOOK },
      { npcId: "tho_toc" },
      { npcId: "Tho Toc", look: LOOK },
      { npcId: "", look: LOOK },
      { npcId: "../x", look: LOOK },
      { npcId: 5, look: LOOK },
      { npcId: "a".repeat(41), look: LOOK },
      { npcId: "tho_toc", look: "" },
    ])
      expect(parseLookSalon(bad)).toBeUndefined();
  });
});

describe("parseLookBuy", () => {
  it("nhận { npcId, id } hợp lệ", () => {
    expect(parseLookBuy({ npcId: "phuc_suc", id: "hat_ngoc_quan", x: 1 })).toEqual({
      npcId: "phuc_suc",
      id: "hat_ngoc_quan",
    });
  });
  it("bỏ tin có id ngoại trang hoặc npcId sai khuôn", () => {
    for (const bad of [
      ...NON_OBJECTS,
      {},
      { npcId: "phuc_suc" },
      { id: "hat_a" },
      { npcId: "phuc_suc", id: "Hat A" },
      { npcId: "phuc_suc", id: "constructor!" },
      { npcId: "phuc_suc", id: 3 },
      { npcId: "PHUC", id: "hat_a" },
    ])
      expect(parseLookBuy(bad)).toBeUndefined();
  });
});

describe("parseWardrobeMsg (client đọc tin của máy chủ, có thể mới hơn / lạ)", () => {
  it("đọc id hợp lệ, bỏ id sai khuôn / trùng, mặc định phí khi thiếu", () => {
    expect(
      parseWardrobeMsg({
        owned: ["hat_a", "Hat B", 5, "hat_a", "cloak_x"],
        salonFree: true,
        salonFee: 300,
      }),
    ).toEqual({
      owned: ["hat_a", "cloak_x"],
      salonFree: true,
      salonFee: 300,
    });
    expect(parseWardrobeMsg({ owned: [] })).toEqual({
      owned: [],
      salonFree: false,
      salonFee: LOOK_SALON_FEE,
    });
  });
  it("phí lạ (âm / lẻ / chữ) -> phí mặc định; salonFree chỉ nhận đúng true", () => {
    for (const fee of [-1, 1.5, "200", NaN, null])
      expect(parseWardrobeMsg({ owned: [], salonFee: fee })?.salonFee).toBe(LOOK_SALON_FEE);
    for (const f of [1, "true", {}, undefined])
      expect(parseWardrobeMsg({ owned: [], salonFree: f })?.salonFree).toBe(false);
  });
  it("cắt ở WARDROBE_MAX; không phải đối tượng / thiếu owned thì undefined", () => {
    const ids = Array.from({ length: WARDROBE_MAX + 10 }, (_, i) => `acc_${i}`);
    expect(parseWardrobeMsg({ owned: ids })?.owned).toHaveLength(WARDROBE_MAX);
    for (const bad of [...NON_OBJECTS, {}, { owned: "hat_a" }, { owned: null }])
      expect(parseWardrobeMsg(bad)).toBeUndefined();
  });
});
