// Bảng ngoại trang + kho theo linh hồn (mục 81, docs/THIET_KE_NGOAI_HINH.md mục 5, 6).
import { describe, expect, it } from "vitest";
import {
  COSMETICS,
  COSMETIC_SLOTS,
  COSMETIC_SLOT_NAMES,
  WARDROBE_MAX,
  cosmeticAt,
  cosmeticAvailable,
  cosmeticFitsGender,
  cosmeticOf,
  newSoul,
  sanitizeSoul,
  sanitizeWardrobe,
  wardrobeWith,
  type CosmeticDef,
} from "./index";

const TABLE: readonly CosmeticDef[] = [
  {
    id: "hat_a",
    slot: "hat",
    code: 1,
    name: "Mũ A",
    desc: "Mũ thử A.",
    for: "chung",
    source: { kind: "shop", price: 300 },
  },
  {
    id: "hat_b",
    slot: "hat",
    code: 2,
    name: "Mũ B",
    desc: "Mũ thử B.",
    for: "nu",
    source: { kind: "shop", price: 300 },
  },
  {
    id: "hat_start",
    slot: "hat",
    code: 3,
    name: "Mũ C",
    desc: "Mũ khởi đầu.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "hat_old",
    slot: "hat",
    code: 4,
    name: "Mũ cũ",
    desc: "Mũ đã gỡ.",
    for: "chung",
    source: { kind: "shop", price: 300 },
    retired: true,
  },
];

describe("tra bảng", () => {
  it("mọi ô có tên cho giao diện", () => {
    expect(Object.keys(COSMETIC_SLOT_NAMES).sort()).toEqual([...COSMETIC_SLOTS].sort());
    for (const s of COSMETIC_SLOTS) expect(COSMETIC_SLOT_NAMES[s].trim().length).toBeGreaterThan(0);
  });

  it("cosmeticOf / cosmeticAt đúng; id và mã lạ -> undefined, kể cả khoá của Object.prototype", () => {
    expect(cosmeticOf("hat_a", TABLE)?.code).toBe(1);
    expect(cosmeticAt("hat", 2, TABLE)?.id).toBe("hat_b");
    expect(cosmeticAt("hat", 9, TABLE)).toBeUndefined();
    expect(cosmeticAt("cloak", 1, TABLE)).toBeUndefined();
    for (const bad of [
      "constructor",
      "__proto__",
      "toString",
      "hasOwnProperty",
      "",
      7,
      null,
      undefined,
      {},
      [],
    ])
      expect(cosmeticOf(bad, TABLE)).toBeUndefined();
  });

  it("bảng thật tra được từng mục theo cả id lẫn (ô, mã)", () => {
    for (const d of COSMETICS) {
      expect(cosmeticOf(d.id)).toBe(d);
      expect(cosmeticAt(d.slot, d.code)).toBe(d);
    }
  });
});

describe("cosmeticAvailable", () => {
  const [a, b, start, old] = TABLE;
  it("mục khởi đầu ai cũng dùng; mục bán cần có trong kho; sai giới thì không; đã gỡ thì không", () => {
    const none = new Set<string>();
    expect(cosmeticAvailable(start, "nam", none)).toBe(true);
    expect(cosmeticAvailable(a, "nam", none)).toBe(false);
    expect(cosmeticAvailable(a, "nam", new Set(["hat_a"]))).toBe(true);
    expect(cosmeticAvailable(b, "nam", new Set(["hat_b"]))).toBe(false); // riêng nữ
    expect(cosmeticAvailable(b, "nu", new Set(["hat_b"]))).toBe(true);
    expect(cosmeticAvailable(old, "nam", new Set(["hat_old"]))).toBe(false);
    expect(cosmeticFitsGender(b, "nu")).toBe(true);
    expect(cosmeticFitsGender(b, "nam")).toBe(false);
    expect(cosmeticFitsGender(a, "nam")).toBe(true);
  });
});

describe("sanitizeWardrobe (tệp lưu KHÔNG tin)", () => {
  it("giữ id đúng khuôn (kể cả id CHƯA có trong bảng hiện tại: lùi bản vẫn không mất đồ), bỏ trùng và id sai khuôn, giữ thứ tự", () => {
    expect(
      sanitizeWardrobe({
        owned: ["hat_b", "bang_moi_hon", "hat_a", "hat_b", "Hat A", "x", 7, null, "a b"],
      }),
    ).toEqual({
      owned: ["hat_b", "bang_moi_hon", "hat_a"],
    });
  });

  it("rác -> undefined (không ghi trường rỗng)", () => {
    for (const bad of [
      undefined,
      null,
      0,
      "x",
      [],
      {},
      { owned: "hat_a" },
      { owned: [] },
      { owned: ["Sai Khuon", 3] },
      { owned: { length: 1, 0: "hat_a" } },
    ])
      expect(sanitizeWardrobe(bad)).toBeUndefined();
  });

  it("khoá của Object.prototype đúng khuôn vẫn chỉ là chuỗi (không gây hại), id 'constructor' / '__proto__' được giữ như mọi chuỗi đúng khuôn", () => {
    expect(sanitizeWardrobe({ owned: ["constructor"] })).toEqual({ owned: ["constructor"] });
    expect(sanitizeWardrobe({ owned: ["__proto__"] })).toBeUndefined(); // gạch dưới đầu: sai khuôn
    // và `cosmeticOf` vẫn không nhận ra chúng khi DÙNG
    expect(cosmeticOf("constructor", TABLE)).toBeUndefined();
  });

  it("cắt ở WARDROBE_MAX", () => {
    const ids = Array.from({ length: WARDROBE_MAX + 20 }, (_, i) => `acc_${i}`);
    expect(sanitizeWardrobe({ owned: ids })?.owned).toHaveLength(WARDROBE_MAX);
  });
});

describe("wardrobeWith (cổng cấp thuần, idempotent)", () => {
  it("cấp mục mới: thêm vào cuối, không sửa kho cũ", () => {
    const w = { owned: ["hat_b"] };
    const r = wardrobeWith(w, "hat_a", TABLE);
    expect(r).toEqual({ ok: true, added: true, wardrobe: { owned: ["hat_b", "hat_a"] } });
    expect(w).toEqual({ owned: ["hat_b"] });
  });

  it("nhận hai lần = một; mục khởi đầu không cần ghi", () => {
    const once = wardrobeWith(undefined, "hat_a", TABLE);
    expect(once.ok && once.added).toBe(true);
    if (!once.ok) throw new Error("unreachable");
    const twice = wardrobeWith(once.wardrobe, "hat_a", TABLE);
    expect(twice).toEqual({ ok: true, added: false, wardrobe: { owned: ["hat_a"] } });
    expect(wardrobeWith(undefined, "hat_start", TABLE)).toEqual({
      ok: true,
      added: false,
      wardrobe: { owned: [] },
    });
  });

  it("id lạ -> unknown; kho đầy -> full và KHÔNG gỡ mục nào", () => {
    for (const bad of ["nope", "constructor", 5, null, undefined])
      expect(wardrobeWith(undefined, bad, TABLE)).toEqual({ ok: false, reason: "unknown" });
    const full = { owned: Array.from({ length: WARDROBE_MAX }, (_, i) => `x${i}`) };
    expect(wardrobeWith(full, "hat_a", TABLE)).toEqual({ ok: false, reason: "full" });
    expect(full.owned).toHaveLength(WARDROBE_MAX);
  });
});

describe("Soul.wardrobe qua sanitizeSoul", () => {
  const NOW = "2026-12-14T00:00:00.000Z";
  it("hồ sơ chân linh cũ không có kho -> không có trường; kho hợp lệ được giữ, id sai khuôn bị bỏ, id đúng khuôn chưa có trong bảng vẫn giữ", () => {
    const s = newSoul("linh_hon_thu", NOW);
    expect(sanitizeSoul({ ...s }, NOW)?.wardrobe).toBeUndefined();
    const real = COSMETICS[0];
    const out = sanitizeSoul(
      { ...s, wardrobe: { owned: [real.id, "Khong Co", "id_cua_ban_moi", real.id] } },
      NOW,
    );
    expect(out?.wardrobe).toEqual({ owned: [real.id, "id_cua_ban_moi"] });
  });

  it("kho rác không làm hỏng cả chân linh", () => {
    const s = newSoul("linh_hon_thu", NOW);
    for (const bad of [null, 5, "x", [], { owned: 5 }, { owned: { length: 1, 0: "a" } }]) {
      const out = sanitizeSoul({ ...s, wardrobe: bad }, NOW);
      expect(out).not.toBeNull();
      expect(out?.wardrobe).toBeUndefined();
    }
  });
});
