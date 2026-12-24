import { describe, it, expect } from "vitest";
import {
  COSMETICS,
  DYE_COLOR_COUNT,
  EYE_COLOR_COUNT,
  HAIR_COLOR_COUNT,
  LOOK_KEYS,
  LOOK_STR_MAX,
  SKIN_TONE_COUNT,
  decodeLook,
  defaultLook,
  encodeLook,
  type CosmeticDef,
  type Gender,
  type Look,
} from "@tien-gioi/shared";
import {
  LOOK_KEY_LABELS,
  LOOK_TAB_DEFS,
  PENDING_LOOK_KEY,
  clearPendingLook,
  lookChoiceLabel,
  lookOptions,
  lookTabs,
  normalizeCreateLook,
  pickableLookKeys,
  readPendingLook,
  setLookChoice,
  writePendingLook,
  type LookStorage,
} from "./look-pick";

class MemStorage implements LookStorage {
  readonly data = new Map<string, string>();
  getItem(k: string) {
    return this.data.has(k) ? this.data.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

/** Bảng thử: mặt / tóc cho từng giới, một y phục khởi đầu nữ, một y phục có phí, một mũ đã gỡ. */
const def = (
  id: string,
  slot: CosmeticDef["slot"],
  code: number,
  name: string,
  forWho: CosmeticDef["for"],
  source: CosmeticDef["source"],
  retired?: true,
): CosmeticDef => ({
  id,
  slot,
  code,
  name,
  desc: "Mô tả thử.",
  for: forWho,
  source,
  ...(retired ? { retired } : {}),
});
const TABLE: readonly CosmeticDef[] = [
  def("face_a", "face", 1, "Mặt A", "chung", { kind: "start" }),
  def("face_b", "face", 2, "Mặt B", "chung", { kind: "start" }),
  def("face_c", "face", 3, "Mặt C bán", "chung", { kind: "shop", price: 50 }),
  def("hair_nam", "hair", 1, "Tóc nam", "nam", { kind: "start" }),
  def("hair_nu1", "hair", 2, "Tóc nữ 1", "nu", { kind: "start" }),
  def("hair_nu2", "hair", 3, "Tóc nữ 2", "nu", { kind: "start" }),
  def("hair_cu", "hair", 4, "Tóc cũ", "chung", { kind: "start" }, true),
  def("outfit_nu", "outfit", 5, "Áo nữ khởi đầu", "nu", { kind: "start" }),
  def("outfit_shop", "outfit", 6, "Áo bán", "chung", { kind: "shop", price: 100 }),
  def("hat_cu", "hat", 7, "Mũ đã gỡ", "chung", { kind: "start" }, true),
];

describe("lookOptions", () => {
  it("ô bảng màu: đủ 0..max, tên theo loại (tông / màu, nhuộm có 'Màu gốc')", () => {
    const skin = lookOptions("skin", "nam", TABLE);
    expect(skin.map((o) => o.value)).toEqual(Array.from({ length: SKIN_TONE_COUNT }, (_, i) => i));
    expect(skin[0].label).toBe("Tông 1");
    expect(lookOptions("eyeColor", "nam", TABLE)).toHaveLength(EYE_COLOR_COUNT);
    expect(lookOptions("hairColor", "nu", TABLE)).toHaveLength(HAIR_COLOR_COUNT);
    const dye = lookOptions("dyeA", "nam", TABLE);
    expect(dye).toHaveLength(DYE_COLOR_COUNT + 1);
    expect(dye[0]).toEqual({ value: 0, label: "Màu gốc" });
    expect(dye[1]).toEqual({ value: 1, label: "Màu 1" });
    expect(lookOptions("dyeB", "nam", TABLE)).toHaveLength(DYE_COLOR_COUNT + 1);
  });

  it("ô mã: chỉ mục KHỞI ĐẦU, hợp giới, chưa gỡ, xếp theo mã; mặt / tóc không có 'Theo trang bị'", () => {
    expect(lookOptions("face", "nam", TABLE)).toEqual([
      { value: 1, label: "Mặt A" },
      { value: 2, label: "Mặt B" },
    ]); // mặt C là hàng bán: không chọn được lúc tạo
    expect(lookOptions("hair", "nam", TABLE)).toEqual([{ value: 1, label: "Tóc nam" }]);
    expect(lookOptions("hair", "nu", TABLE).map((o) => o.value)).toEqual([2, 3]); // tóc nam không hợp nữ, tóc cũ đã gỡ
  });

  it("ô ngoại trang: 'Theo trang bị' (0) đứng đầu rồi tới mục khởi đầu hợp giới; ô không có mục khởi đầu chỉ còn 0", () => {
    expect(lookOptions("outfit", "nu", TABLE)).toEqual([
      { value: 0, label: "Theo trang bị" },
      { value: 5, label: "Áo nữ khởi đầu" },
    ]);
    expect(lookOptions("outfit", "nam", TABLE)).toEqual([{ value: 0, label: "Theo trang bị" }]);
    expect(lookOptions("hat", "nam", TABLE)).toEqual([{ value: 0, label: "Theo trang bị" }]); // mũ duy nhất đã gỡ
    expect(lookOptions("cloak", "nu", TABLE)).toEqual([{ value: 0, label: "Theo trang bị" }]);
  });

  it("xếp theo MÃ tăng dần dù bảng nguồn sắp xếp thế nào", () => {
    const shuffled = [
      def("face_z", "face", 9, "Mặt Z", "chung", { kind: "start" }),
      def("face_x", "face", 3, "Mặt X", "chung", { kind: "start" }),
      def("face_y", "face", 7, "Mặt Y", "chung", { kind: "start" }),
      def("hair_a", "hair", 1, "Tóc A", "chung", { kind: "start" }),
    ];
    expect(lookOptions("face", "nam", shuffled).map((o) => o.value)).toEqual([3, 7, 9]);
  });

  it("khoá lạ (kể cả khoá của Object.prototype) -> rỗng", () => {
    for (const k of ["constructor", "__proto__", "toString", "x", ""])
      expect(lookOptions(k as never, "nam", TABLE)).toEqual([]);
  });

  it("bảng thật của game: mỗi giới có >= 1 mặt và >= 1 kiểu tóc chọn được, và mọi lựa chọn đều qua luật tạo của shared", () => {
    for (const g of ["nam", "nu"] as Gender[]) {
      expect(lookOptions("face", g).length).toBeGreaterThanOrEqual(1);
      expect(lookOptions("hair", g).length).toBeGreaterThanOrEqual(1);
      for (const k of LOOK_KEYS)
        for (const o of lookOptions(k, g)) {
          const l = { ...defaultLook(g), [k]: o.value } as Look;
          expect(normalizeCreateLook(l, g)[k], `${g}/${k}/${o.value}`).toBe(o.value);
        }
    }
  });
});

describe("pickableLookKeys", () => {
  it("chỉ gồm ô có từ 2 lựa chọn, theo thứ tự LOOK_KEYS", () => {
    const keys = pickableLookKeys("nu", TABLE);
    expect(keys).toEqual([
      "skin",
      "face",
      "eyeColor",
      "hair",
      "hairColor",
      "outfit",
      "dyeA",
      "dyeB",
    ]);
    // nam: không có y phục khởi đầu -> ô y phục ẩn; tóc chỉ một kiểu -> ẩn
    expect(pickableLookKeys("nam", TABLE)).toEqual([
      "skin",
      "face",
      "eyeColor",
      "hairColor",
      "dyeA",
      "dyeB",
    ]);
  });

  it("mọi ô đều có chữ tên", () => {
    for (const k of LOOK_KEYS) expect(LOOK_KEY_LABELS[k], k).toBeTruthy();
  });
});

describe("setLookChoice", () => {
  const base = defaultLook("nu", TABLE);

  it("đặt thẳng một lựa chọn hợp lệ (ô màu, ô mã, nhuộm) và chỉ đổi đúng ô đó", () => {
    expect(setLookChoice(base, "skin", 5, "nu", TABLE)).toEqual({ ...base, skin: 5 });
    expect(setLookChoice(base, "outfit", 5, "nu", TABLE)).toEqual({ ...base, outfit: 5 });
    expect(setLookChoice(base, "hair", 3, "nu", TABLE)).toEqual({ ...base, hair: 3 });
    expect(setLookChoice(base, "dyeA", DYE_COLOR_COUNT, "nu", TABLE).dyeA).toBe(DYE_COLOR_COUNT);
    // về "Theo trang bị" / "Màu gốc"
    expect(setLookChoice({ ...base, outfit: 5 }, "outfit", 0, "nu", TABLE).outfit).toBe(0);
    expect(setLookChoice({ ...base, dyeB: 4 }, "dyeB", 0, "nu", TABLE).dyeB).toBe(0);
  });

  it("giá trị KHÔNG nằm trong lựa chọn thì không đổi: mã bán / đã gỡ / sai giới, số lẻ / âm / NaN / vượt bảng màu, khoá lạ", () => {
    for (const r of [
      setLookChoice(base, "face", 3, "nu", TABLE), // mặt C là hàng bán, không chọn được lúc tạo
      setLookChoice(base, "hair", 1, "nu", TABLE), // tóc nam trên thân nữ
      setLookChoice(base, "hair", 4, "nu", TABLE), // tóc đã gỡ
      setLookChoice(base, "outfit", 6, "nu", TABLE), // áo bán
      setLookChoice(base, "skin", SKIN_TONE_COUNT, "nu", TABLE),
      setLookChoice(base, "skin", -1, "nu", TABLE),
      setLookChoice(base, "skin", 1.5, "nu", TABLE),
      setLookChoice(base, "skin", Number.NaN, "nu", TABLE),
      setLookChoice(base, "dyeA", DYE_COLOR_COUNT + 1, "nu", TABLE),
      setLookChoice(base, "constructor" as never, 1, "nu", TABLE),
    ]) {
      expect(r).toEqual(base);
      expect(r).not.toBe(base); // luôn đối tượng MỚI
    }
  });

  it("không sửa đầu vào", () => {
    const before = JSON.stringify(base);
    setLookChoice(base, "skin", 3, "nu", TABLE);
    expect(JSON.stringify(base)).toBe(before);
  });
});

describe("lookTabs", () => {
  it("mỗi LookKey thuộc đúng MỘT thẻ (thêm ô mới ở shared/ mà quên xếp vào LOOK_TAB_DEFS thì đỏ)", () => {
    const seen = LOOK_TAB_DEFS.flatMap((t) => t.keys);
    expect(new Set(seen).size).toBe(seen.length);
    expect([...seen].sort()).toEqual([...LOOK_KEYS].sort());
    expect(new Set(LOOK_TAB_DEFS.map((t) => t.id)).size).toBe(LOOK_TAB_DEFS.length);
  });

  it("chỉ giữ ô chọn được lúc tạo và bỏ thẻ rỗng, theo thứ tự thẻ", () => {
    const nu = lookTabs("nu", TABLE);
    expect(nu.map((t) => t.id)).toEqual(["than", "toc", "y-phuc", "nhuom"]); // nữ có áo khởi đầu; không có thẻ phụ kiện
    expect(nu.find((t) => t.id === "than")!.keys).toEqual(["skin", "face", "eyeColor"]);
    expect(nu.find((t) => t.id === "y-phuc")!.keys).toEqual(["outfit"]); // legs / boots / cloak chỉ có "Theo trang bị"
    // nam: tóc chỉ có một kiểu nhưng còn ô màu tóc; chưa có y phục khởi đầu nên không có thẻ y phục
    const nam = lookTabs("nam", TABLE);
    expect(nam.map((t) => t.id)).toEqual(["than", "toc", "nhuom"]);
    expect(nam.find((t) => t.id === "toc")!.keys).toEqual(["hairColor"]);
  });

  it("mọi ô chọn được đều nằm trong đúng một thẻ hiện ra", () => {
    for (const g of ["nam", "nu"] as const) {
      const inTabs = lookTabs(g, TABLE).flatMap((t) => t.keys);
      expect([...inTabs].sort()).toEqual([...pickableLookKeys(g, TABLE)].sort());
    }
  });
});

describe("lookChoiceLabel", () => {
  it("tên của lựa chọn hiện tại; giá trị lạ -> rỗng", () => {
    const l = { ...defaultLook("nu", TABLE), outfit: 5, skin: 2 };
    expect(lookChoiceLabel(l, "outfit", "nu", TABLE)).toBe("Áo nữ khởi đầu");
    expect(lookChoiceLabel(l, "skin", "nu", TABLE)).toBe("Tông 3");
    expect(lookChoiceLabel({ ...l, outfit: 99 }, "outfit", "nu", TABLE)).toBe("");
  });
});

describe("normalizeCreateLook (cùng luật tạo của máy chủ)", () => {
  it("giữ lựa chọn hợp lệ, trả ô sai về bộ khởi đầu của giới", () => {
    const l = { ...defaultLook("nu", TABLE), skin: 3, hair: 3, outfit: 5, dyeA: 9 };
    expect(normalizeCreateLook(l, "nu", TABLE)).toEqual(l);
    // đổi sang nam: tóc nữ / áo nữ không còn hợp -> về mặc định của nam; màu giữ
    const toMale = normalizeCreateLook(l, "nam", TABLE);
    expect(toMale.hair).toBe(1);
    expect(toMale.outfit).toBe(0);
    expect(toMale.skin).toBe(3);
    expect(toMale.dyeA).toBe(9);
  });

  it("không cho mục KHÔNG phải khởi đầu (hàng bán), mục đã gỡ, màu ngoài bảng", () => {
    const l = {
      ...defaultLook("nu", TABLE),
      face: 3,
      outfit: 6,
      hat: 7,
      skin: SKIN_TONE_COUNT,
      dyeB: DYE_COLOR_COUNT + 1,
    };
    const r = normalizeCreateLook(l, "nu", TABLE);
    expect(r.face).toBe(1);
    expect(r.outfit).toBe(0);
    expect(r.hat).toBe(0);
    expect(r.skin).toBe(0);
    expect(r.dyeB).toBe(0);
  });

  it("rác (không phải chuỗi / đối tượng) -> bộ khởi đầu", () => {
    for (const bad of [null, undefined, 7, [], "!!", true])
      expect(normalizeCreateLook(bad, "nam", TABLE)).toEqual(defaultLook("nam", TABLE));
  });
});

describe("tg.pendingLook (bộ nhớ không tin)", () => {
  it("chưa chọn -> undefined (không gửi look)", () => {
    expect(readPendingLook(new MemStorage(), "nam", TABLE)).toBeUndefined();
  });

  it("ghi rồi đọc ra đúng chuỗi đã làm sạch; ghi đè lần trước; trả chuỗi đã ghi", () => {
    const st = new MemStorage();
    const l = { ...defaultLook("nu", TABLE), skin: 4, hair: 3, outfit: 5 };
    const written = writePendingLook(st, l, "nu", TABLE);
    expect(written).toBe(encodeLook(l));
    expect(st.getItem(PENDING_LOOK_KEY)).toBe(written);
    expect(readPendingLook(st, "nu", TABLE)).toBe(written);
    writePendingLook(st, { ...l, skin: 1 }, "nu", TABLE);
    expect(decodeLook(readPendingLook(st, "nu", TABLE), "nu", TABLE).skin).toBe(1);
  });

  it("ghi một ngoại hình sai: đã làm sạch TRƯỚC khi lưu (không lưu mục bán / sai giới)", () => {
    const st = new MemStorage();
    writePendingLook(st, { ...defaultLook("nu", TABLE), face: 3, hair: 1 }, "nu", TABLE);
    const l = decodeLook(st.getItem(PENDING_LOOK_KEY), "nu", TABLE);
    expect(l.face).toBe(1);
    expect(l.hair).toBe(2);
  });

  it("đọc theo giới KHÁC lúc ghi: làm sạch lại theo giới đang chờ (tóc nữ không lọt cho nam)", () => {
    const st = new MemStorage();
    writePendingLook(st, { ...defaultLook("nu", TABLE), hair: 3 }, "nu", TABLE);
    const asMale = decodeLook(readPendingLook(st, "nam", TABLE), "nam", TABLE);
    expect(asMale.hair).toBe(1);
  });

  it("khoá lưu là tg.pendingLook (hợp đồng với màn tạo nhân vật và tài liệu)", () => {
    expect(PENDING_LOOK_KEY).toBe("tg.pendingLook");
  });

  it("chuỗi đúng dạng nhưng DÀI quá LOOK_STR_MAX (nhiều ô thừa) -> undefined, ngay cả khi mọi ô đều hợp lệ", () => {
    const st = new MemStorage();
    const ok = "1.".repeat(47) + "1"; // 95 ký tự: dạng đúng, vừa trần
    expect(ok.length).toBeLessThanOrEqual(LOOK_STR_MAX);
    st.setItem(PENDING_LOOK_KEY, ok);
    expect(readPendingLook(st, "nam", TABLE)).toBeDefined();
    const tooLong = "1.".repeat(60) + "1"; // 121 ký tự, 61 ô
    expect(tooLong.length).toBeGreaterThan(LOOK_STR_MAX);
    st.setItem(PENDING_LOOK_KEY, tooLong);
    expect(readPendingLook(st, "nam", TABLE)).toBeUndefined();
  });

  it("bộ nhớ chứa rác -> undefined, không ném: chữ hoa, dấu lạ, rỗng, quá dài, ô quá 3 ký tự, không phải chuỗi", () => {
    for (const raw of [
      "",
      "ABC",
      "1.2.X",
      "1,2,3",
      "1..2",
      ".1",
      "1.",
      "1234.1",
      "javascript:alert(1)",
      "1.".repeat(LOOK_STR_MAX),
      "9".repeat(LOOK_STR_MAX + 1),
      '{"skin":3}',
    ]) {
      const st = new MemStorage();
      st.setItem(PENDING_LOOK_KEY, raw);
      expect(readPendingLook(st, "nam", TABLE), JSON.stringify(raw)).toBeUndefined();
    }
  });

  it("chuỗi đúng dạng nhưng nội dung ngoài khoảng: làm sạch về giá trị hợp lệ (không gửi số tuỳ ý)", () => {
    const st = new MemStorage();
    st.setItem(PENDING_LOOK_KEY, "zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz");
    const out = decodeLook(readPendingLook(st, "nam", TABLE), "nam", TABLE);
    expect(out).toEqual(defaultLook("nam", TABLE));
  });

  it("bộ nhớ bị chặn (getItem / setItem / removeItem ném lỗi) không làm hỏng việc vào game", () => {
    const boom = {
      getItem: () => {
        throw new Error("chặn");
      },
      setItem: () => {
        throw new Error("chặn");
      },
      removeItem: () => {
        throw new Error("chặn");
      },
    } satisfies LookStorage;
    expect(readPendingLook(boom, "nam", TABLE)).toBeUndefined();
    expect(() => writePendingLook(boom, defaultLook("nam", TABLE), "nam", TABLE)).not.toThrow();
    expect(() => clearPendingLook(boom)).not.toThrow();
  });

  it("clearPendingLook xoá hẳn; không đụng khoá khác", () => {
    const st = new MemStorage();
    st.setItem("tg.pendingGender", "nu");
    writePendingLook(st, defaultLook("nam", TABLE), "nam", TABLE);
    clearPendingLook(st);
    expect(st.getItem(PENDING_LOOK_KEY)).toBeNull();
    expect(st.getItem("tg.pendingGender")).toBe("nu");
    expect(readPendingLook(st, "nam", TABLE)).toBeUndefined();
  });

  it("bảng thật: bộ khởi đầu đi qua đọc / ghi nguyên vẹn cho cả hai giới", () => {
    for (const g of ["nam", "nu"] as Gender[]) {
      const st = new MemStorage();
      const s = writePendingLook(st, defaultLook(g), g);
      expect(readPendingLook(st, g)).toBe(s);
      expect(s).toBe(encodeLook(defaultLook(g, COSMETICS)));
    }
  });
});
