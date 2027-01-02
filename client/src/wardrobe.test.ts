import { describe, it, expect } from "vitest";
import {
  ACHIEVEMENT_BY_ID,
  COSMETICS,
  COSMETIC_SLOT_NAMES,
  DYE_COLOR_COUNT,
  LOOK_MODE_KEYS,
  LOOK_PALETTE_MAX,
  LOOK_SALON_FEE,
  MONSTERS,
  QUEST_BY_ID,
  WARDROBE_MAX,
  decodeLook,
  defaultLook,
  encodeLook,
  parseWardrobeMsg,
  type CosmeticDef,
  type CosmeticSource,
  type Gender,
  type Look,
} from "@tien-gioi/shared";
import { AVATAR_ART_L0 } from "./gfx/avatar/look-assets";
import {
  NO_ART_NOTE,
  SENT_LOOK_HOLD_MS,
  WARDROBE_FEE_MAX,
  WARDROBE_SLOTS,
  HIDDEN_WEAR_SLOTS,
  ROOT_PALETTE_KEYS,
  WARDROBE_PALETTE_KEYS,
  clickedCode,
  dyeChange,
  paletteChange,
  hasLayerArt,
  itemBadge,
  itemHint,
  lookSetPayload,
  pickSlot,
  readWardrobe,
  reconcileLook,
  sourceText,
  wardrobeView,
  wearChange,
  type SentLook,
  type WardrobeItem,
} from "./wardrobe";

const def = (
  id: string,
  slot: CosmeticDef["slot"],
  code: number,
  name: string,
  forWho: CosmeticDef["for"],
  source: CosmeticSource,
  retired?: true,
): CosmeticDef => ({
  id,
  slot,
  code,
  name,
  desc: `Mô tả ${name}.`,
  for: forWho,
  source,
  ...(retired ? { retired } : {}),
});

/** Bảng thử: mặt / tóc khởi đầu, y phục: một khởi đầu + một bán + một thành tựu + một nữ riêng + một đã gỡ; mũ bán; hài khởi đầu. */
const T: readonly CosmeticDef[] = [
  def("face_a", "face", 1, "Mặt A", "chung", { kind: "start" }),
  def("hair_a", "hair", 1, "Tóc A", "chung", { kind: "start" }),
  def("o_start", "outfit", 1, "Y phục thường", "chung", { kind: "start" }),
  def("o_shop", "outfit", 2, "Y phục bán", "chung", { kind: "shop", price: 1500 }),
  def("o_ach", "outfit", 3, "Y phục thành tựu", "chung", { kind: "achievement", id: "trum_han_5" }),
  def("o_nu", "outfit", 4, "Y phục nữ", "nu", { kind: "start" }),
  def("o_cu", "outfit", 5, "Y phục đã gỡ", "chung", { kind: "start" }, true),
  def("h_shop", "hat", 1, "Mũ bán", "chung", { kind: "shop", price: 900 }),
  def("b_start", "boots", 1, "Hài thường", "chung", { kind: "start" }),
];
const base = (g: Gender = "nam"): Look => defaultLook(g, T);
const NONE = new Set<string>();

describe("readWardrobe (tin wardrobe không tin)", () => {
  it("tin hợp lệ: owned, salonFree, salonFee", () => {
    const w = readWardrobe({ owned: ["o_shop", "h_shop"], salonFree: true, salonFee: 200 })!;
    expect([...w.owned]).toEqual(["o_shop", "h_shop"]);
    expect(w.salonFree).toBe(true);
    expect(w.salonFee).toBe(200);
  });

  it("owned không phải mảng / không phải object / thiếu -> bỏ cả tin", () => {
    for (const bad of [
      undefined,
      null,
      0,
      "x",
      [],
      {},
      { owned: "o_shop" },
      { owned: {} },
      { owned: null },
    ])
      expect(readWardrobe(bad), JSON.stringify(bad)).toBeUndefined();
  });

  it("giữ id đúng văn phạm, bỏ trùng; bỏ mục sai kiểu / sai văn phạm / quá dài; KHÔNG lọc theo bảng của client (máy chủ có thể mới hơn)", () => {
    const w = readWardrobe({
      owned: [
        "o_shop",
        "o_shop",
        "",
        "A",
        "1abc",
        5,
        null,
        {},
        "x".repeat(60),
        "id_chua_biet",
        "constructor",
      ],
    })!;
    expect([...w.owned]).toEqual(["o_shop", "id_chua_biet", "constructor"]);
  });

  it("cắt ở WARDROBE_MAX", () => {
    const owned = Array.from({ length: WARDROBE_MAX + 50 }, (_, i) => `item_${i}`);
    expect(readWardrobe({ owned })!.owned.size).toBe(WARDROBE_MAX);
  });

  it("salonFree chỉ đúng khi đúng là true; phí không hợp lệ (thiếu / rác / âm / số lẻ) = LOOK_SALON_FEE như bộ đọc của shared; phí hợp lệ giữ, kẹp trần WARDROBE_FEE_MAX", () => {
    for (const v of ["true", 1, "yes", {}, null, undefined, 0])
      expect(readWardrobe({ owned: [], salonFree: v })!.salonFree).toBe(false);
    const fee = (v: unknown) => readWardrobe({ owned: [], salonFee: v })!.salonFee;
    expect(fee(250)).toBe(250);
    expect(fee(0)).toBe(0);
    expect(fee(1e12)).toBe(WARDROBE_FEE_MAX);
    for (const v of [250.9, -5, Number.NaN, Infinity, "200", null, undefined, {}])
      expect(fee(v), String(v)).toBe(LOOK_SALON_FEE);
  });

  it("đi qua CHÍNH parseWardrobeMsg của shared: cùng kết quả cho cùng tin (owned, salonFree)", () => {
    const raw = { owned: ["o_shop", "o_shop", "A", 5, "h_shop"], salonFree: true, salonFee: 150 };
    const msg = parseWardrobeMsg(raw)!;
    const w = readWardrobe(raw)!;
    expect([...w.owned]).toEqual(msg.owned);
    expect(w.salonFree).toBe(msg.salonFree);
    expect(w.salonFee).toBe(msg.salonFee);
  });

  it("mảng mang thuộc tính riêng `owned` cũng không phải tin hợp lệ", () => {
    expect(readWardrobe(Object.assign([], { owned: ["o_shop"] }))).toBeUndefined();
  });

  it("thuộc tính thừa kế không phải trường của tin", () => {
    const proto = { owned: ["o_shop"], salonFree: true };
    expect(readWardrobe(Object.create(proto))).toBeUndefined();
  });
});

describe("sourceText", () => {
  it("mỗi nguồn một câu có đủ thông tin", () => {
    expect(sourceText({ kind: "start" })).toBe("Có sẵn cho mọi người.");
    expect(sourceText({ kind: "shop", price: 1500 })).toBe(
      "Mua ở người bán phục sức: 1500 Linh thạch.",
    );
    expect(sourceText({ kind: "duyen", cost: 30 })).toBe("Đổi bằng 30 Duyên ở Tam Sinh Thạch.");
    expect(sourceText({ kind: "sect_level", level: 3 })).toBe("Tông môn của ngươi đạt cấp 3.");
    expect(sourceText({ kind: "event", tag: "tet" })).toBe("Nhận trong sự kiện.");
  });

  it("thành tựu / nhiệm vụ / trùm nêu TÊN có thật; id lạ thì nói chung chung, không ném", () => {
    const ach = Object.keys(ACHIEVEMENT_BY_ID)[0]!;
    expect(sourceText({ kind: "achievement", id: ach })).toBe(
      `Đạt thành tựu "${ACHIEVEMENT_BY_ID[ach]!.name}".`,
    );
    expect(sourceText({ kind: "achievement", id: "khong_co" })).toBe("Đạt một thành tựu.");
    expect(sourceText({ kind: "achievement", id: "constructor" })).toBe("Đạt một thành tựu.");
    const q = Object.keys(QUEST_BY_ID)[0]!;
    expect(sourceText({ kind: "quest", id: q })).toBe(
      `Trả xong nhiệm vụ "${QUEST_BY_ID[q]!.title}".`,
    );
    const boss = MONSTERS.find((m) => m.boss)!;
    expect(sourceText({ kind: "boss", id: boss.id })).toBe(`Lần đầu hạ trùm ${boss.name}.`);
    expect(sourceText({ kind: "boss", id: "constructor" })).toBe("Lần đầu hạ một trùm.");
    expect(sourceText({ kind: "quest", id: "khong_co" })).toBe("Trả xong một nhiệm vụ.");
    expect(sourceText({ kind: "quest", id: "toString" })).toBe("Trả xong một nhiệm vụ.");
    expect(sourceText({ kind: "boss", id: "khong_co" })).toBe("Lần đầu hạ một trùm.");
    expect(sourceText({ kind: "boss", id: "__proto__" })).toBe("Lần đầu hạ một trùm.");
  });
});

describe("hasLayerArt", () => {
  it("mỗi ô tra danh sách mã có hình của gói; quần váy chưa có lớp; MỌI món đang có trong `COSMETICS` đều có hình (không ai thấy `NO_ART_NOTE` oan)", () => {
    for (const c of [1, 7, 13, 70])
      expect(hasLayerArt("face", c, AVATAR_ART_L0), `mặt ${c}`).toBe(true);
    expect(hasLayerArt("face", 71, AVATAR_ART_L0)).toBe(false);
    for (const c of [1, 9, 15, 75])
      expect(hasLayerArt("hair", c, AVATAR_ART_L0), `tóc ${c}`).toBe(true);
    expect(hasLayerArt("hair", 76, AVATAR_ART_L0)).toBe(false);
    expect(hasLayerArt("boots", 1, AVATAR_ART_L0)).toBe(true);
    expect(hasLayerArt("weaponSkin", 1, AVATAR_ART_L0)).toBe(true);
    for (const [s, co, khong] of [
      ["outfit", 55, 56],
      ["cloak", 34, 35],
      ["hat", 36, 22],
      ["accessory", 60, 61],
    ] as const) {
      expect(hasLayerArt(s, co, AVATAR_ART_L0), `${s} ${co}`).toBe(true);
      expect(hasLayerArt(s, khong, AVATAR_ART_L0), `${s} ${khong}`).toBe(false);
      const thieu = {
        ...AVATAR_ART_L0,
        outfitCodes: undefined,
        cloak: undefined,
        hat: undefined,
        accessory: undefined,
      };
      expect(hasLayerArt(s, co, thieu), `${s}: gói không khai`).toBe(false);
    }
    expect(hasLayerArt("legs", 1, AVATAR_ART_L0)).toBe(false);
    for (const c of COSMETICS) expect(hasLayerArt(c.slot, c.code), c.id).toBe(true);
    const rich = { ...AVATAR_ART_L0, hair: [1, 2, 3] };
    expect(hasLayerArt("hair", 3, rich)).toBe(true);
  });
});

describe("wardrobeView", () => {
  it("tủ đồ phủ ĐỦ chế độ wear của shared: ô mã (WARDROBE_SLOTS) + ba ô màu diện mạo + hai màu nhuộm = LOOK_MODE_KEYS.wear, không ô nào hai lần (thêm ô mới ở shared/ mà quên giao diện thì đỏ)", () => {
    const v = wardrobeView(base(), "nam", NONE, T);
    expect(v.map((s) => s.slot)).toEqual([...WARDROBE_SLOTS]);
    const all = [...WARDROBE_SLOTS, ...HIDDEN_WEAR_SLOTS, ...ROOT_PALETTE_KEYS, "dyeA", "dyeB"];
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual([...LOOK_MODE_KEYS.wear].sort());
    // bảy ô ngoại trang đứng trước (ô mặc định cũ không đổi), hai ô gốc đứng sau
    expect([...WARDROBE_SLOTS].slice(0, 7)).toEqual([
      "outfit",
      "legs",
      "boots",
      "hat",
      "cloak",
      "accessory",
      "weaponSkin",
    ]);
    expect([...WARDROBE_SLOTS].slice(7)).toEqual(["hair", "face"]);
    for (const s of v) expect(s.label).toBe(COSMETIC_SLOT_NAMES[s.slot]);
  });

  it("ô gốc (mặt, tóc) đánh dấu `required`, ô ngoại trang thì không; mặt / tóc đang dùng hiện là `worn`", () => {
    const v = wardrobeView(base(), "nam", NONE, T);
    for (const s of v) expect(s.required, s.slot).toBe(s.slot === "face" || s.slot === "hair");
    const hair = v.find((s) => s.slot === "hair")!;
    expect(hair.worn).toBe(1);
    expect(hair.items.map((i) => [i.name, i.status])).toEqual([["Tóc A", "worn"]]);
  });

  it("trạng thái từng mục: đang đeo / mặc được (khởi đầu hoặc đã sở hữu) / khoá (kèm cách mở)", () => {
    const look = { ...base(), outfit: 1 };
    const outfit = wardrobeView(look, "nam", new Set(["o_ach"]), T).find(
      (s) => s.slot === "outfit",
    )!;
    expect(outfit.worn).toBe(1);
    const by = Object.fromEntries(outfit.items.map((i) => [i.id, i]));
    expect(by.o_start.status).toBe("worn");
    expect(by.o_ach.status).toBe("owned"); // đã sở hữu
    expect(by.o_shop.status).toBe("locked");
    expect(by.o_shop.how).toBe("Mua ở người bán phục sức: 1500 Linh thạch.");
    expect(by.o_start.how).toBe("Có sẵn cho mọi người.");
  });

  it("lọc theo giới: y phục nữ chỉ hiện cho nữ; mục đã gỡ chỉ hiện khi ĐANG đeo", () => {
    const nam = wardrobeView(base("nam"), "nam", NONE, T).find((s) => s.slot === "outfit")!;
    expect(nam.items.map((i) => i.id)).toEqual(["o_start", "o_shop", "o_ach"]);
    const nu = wardrobeView(base("nu"), "nu", NONE, T).find((s) => s.slot === "outfit")!;
    expect(nu.items.map((i) => i.id)).toContain("o_nu");
    const wearingOld = wardrobeView({ ...base(), outfit: 5 }, "nam", NONE, T).find(
      (s) => s.slot === "outfit",
    )!;
    expect(wearingOld.items.map((i) => i.id)).toContain("o_cu");
    expect(wearingOld.items.find((i) => i.id === "o_cu")!.status).toBe("worn");
  });

  it("mục đã gỡ đã tháo ra thì không mặc lại được: ẩn hẳn", () => {
    const outfit = wardrobeView(base(), "nam", NONE, T).find((s) => s.slot === "outfit")!;
    expect(outfit.items.map((i) => i.id)).not.toContain("o_cu");
  });

  it("xếp theo MÃ tăng dần dù bảng nguồn sắp xếp thế nào", () => {
    const shuffled: readonly CosmeticDef[] = [
      def("o3", "outfit", 3, "C", "chung", { kind: "start" }),
      def("o1", "outfit", 1, "A", "chung", { kind: "start" }),
      def("o2", "outfit", 2, "B", "chung", { kind: "start" }),
    ];
    const outfit = wardrobeView(defaultLook("nam", shuffled), "nam", NONE, shuffled).find(
      (s) => s.slot === "outfit",
    )!;
    expect(outfit.items.map((i) => i.code)).toEqual([1, 2, 3]);
  });

  it("xếp theo mã tăng dần; ô không có mục nào hợp giới vẫn có mặt với danh sách rỗng", () => {
    const outfit = wardrobeView(base(), "nam", NONE, T).find((s) => s.slot === "outfit")!;
    expect(outfit.items.map((i) => i.code)).toEqual(
      [...outfit.items.map((i) => i.code)].sort((a, b) => a - b),
    );
    const cloak = wardrobeView(base(), "nam", NONE, T).find((s) => s.slot === "cloak")!;
    expect(cloak.items).toEqual([]);
  });

  it("cờ art theo gói hình: hài 1 và mũ 1 có hình, y phục 1 (mã không có tờ) chưa", () => {
    const v = wardrobeView(base(), "nam", NONE, T);
    expect(v.find((s) => s.slot === "boots")!.items[0].art).toBe(true);
    expect(v.find((s) => s.slot === "hat")!.items[0].art).toBe(true);
    expect(v.find((s) => s.slot === "outfit")!.items[0].art).toBe(false);
  });

  it("không sửa đầu vào", () => {
    const look = base();
    const owned = new Set(["o_shop"]);
    const before = JSON.stringify([look, [...owned]]);
    wardrobeView(look, "nam", owned, T);
    expect(JSON.stringify([look, [...owned]])).toBe(before);
  });

  it("bảng THẬT của game: dựng được cho cả hai giới, mọi mục có tên và cách mở, mã duy nhất trong từng ô", () => {
    for (const g of ["nam", "nu"] as Gender[]) {
      const v = wardrobeView(defaultLook(g), g, NONE);
      for (const s of v) {
        const codes = s.items.map((i) => i.code);
        expect(new Set(codes).size, `${g}/${s.slot}`).toBe(codes.length);
        for (const i of s.items) {
          expect(i.name.length).toBeGreaterThan(0);
          expect(i.how.length).toBeGreaterThan(0);
        }
      }
    }
    expect(COSMETICS.length).toBeGreaterThan(0);
  });
});

describe("wearChange (cùng luật wear của máy chủ)", () => {
  it("mặc mục khởi đầu / đã sở hữu: ra ngoại hình mới đúng ô, các ô khác giữ nguyên", () => {
    const a = wearChange(base(), "nam", NONE, "outfit", 1, T)!;
    expect(a.outfit).toBe(1);
    expect(a.face).toBe(base().face);
    const b = wearChange(base(), "nam", new Set(["o_shop"]), "outfit", 2, T)!;
    expect(b.outfit).toBe(2);
  });

  it("mục CHƯA sở hữu, sai giới, đã gỡ, mã không có trong bảng: undefined (không gửi)", () => {
    expect(wearChange(base(), "nam", NONE, "outfit", 2, T)).toBeUndefined(); // bán, chưa mua
    expect(wearChange(base(), "nam", new Set(["o_ach"]), "outfit", 4, T)).toBeUndefined(); // áo nữ, người nam
    expect(wearChange(base(), "nam", NONE, "outfit", 5, T)).toBeUndefined(); // đã gỡ
    expect(wearChange(base(), "nam", NONE, "outfit", 99, T)).toBeUndefined(); // không có
    expect(wearChange(base(), "nam", NONE, "hat", 1, T)).toBeUndefined(); // mũ bán, chưa mua
  });

  it("gỡ (mã 0) được với ô ngoại trang; gỡ ô đang trống / đeo cùng mã: undefined", () => {
    const worn = { ...base(), outfit: 1 };
    expect(wearChange(worn, "nam", NONE, "outfit", 0, T)!.outfit).toBe(0);
    expect(wearChange(base(), "nam", NONE, "outfit", 0, T)).toBeUndefined();
    expect(wearChange(worn, "nam", NONE, "outfit", 1, T)).toBeUndefined();
  });

  it("ô gốc (face / hair), ô màu hay khoá lạ KHÔNG đổi được ở tủ đồ", () => {
    for (const slot of ["face", "hair", "skin", "dyeA", "constructor", "__proto__"] as never[])
      expect(wearChange(base(), "nam", NONE, slot, 1, T), String(slot)).toBeUndefined();
  });

  it("mục đã gỡ mà ĐANG đeo: đổi sang mục khác được, gửi lại chính nó thì không đổi gì", () => {
    const old = { ...base(), outfit: 5 };
    expect(wearChange(old, "nam", NONE, "outfit", 1, T)!.outfit).toBe(1);
    expect(wearChange(old, "nam", NONE, "outfit", 5, T)).toBeUndefined();
  });

  it("không sửa đầu vào", () => {
    const look = base();
    const before = JSON.stringify(look);
    wearChange(look, "nam", NONE, "outfit", 1, T);
    expect(JSON.stringify(look)).toBe(before);
  });
});

describe("dyeChange", () => {
  it("nhích một nấc, vòng tròn 0..DYE_COLOR_COUNT", () => {
    expect(dyeChange(base(), "nam", "dyeA", 1, T)!.dyeA).toBe(1);
    expect(dyeChange(base(), "nam", "dyeB", -1, T)!.dyeB).toBe(DYE_COLOR_COUNT);
    expect(dyeChange({ ...base(), dyeA: DYE_COLOR_COUNT }, "nam", "dyeA", 1, T)!.dyeA).toBe(0);
    expect(dyeChange(base(), "nam", "dyeA", 99, T)!.dyeA).toBe(1);
  });

  it("khoá KHÔNG phải ô nhuộm (kể cả ô ngoại trang) không được nhích ở đây", () => {
    for (const k of ["outfit", "hat", "boots", "face", "hair", "constructor"] as never[])
      expect(dyeChange(base(), "nam", k, 1, T), String(k)).toBeUndefined();
  });

  it("hướng 0 / NaN / khoá lạ: không đổi", () => {
    expect(dyeChange(base(), "nam", "dyeA", 0, T)).toBeUndefined();
    expect(dyeChange(base(), "nam", "dyeA", Number.NaN, T)).toBeUndefined();
    expect(dyeChange(base(), "nam", "skin" as never, 1, T)).toBeUndefined();
  });
});

describe("ô gốc ở tủ đồ (#2658 phần c)", () => {
  it("clickedCode: bấm mục ĐANG dùng của mặt / tóc không gỡ được, và không có 'không đeo'; mục khác thì đổi", () => {
    const T2: readonly CosmeticDef[] = [
      ...T,
      def("hair_b", "hair", 2, "Tóc B", "chung", { kind: "start" }),
      def("hair_shop", "hair", 3, "Tóc bán", "chung", { kind: "shop", price: 300 }),
    ];
    const hair = wardrobeView(defaultLook("nam", T2), "nam", NONE, T2).find(
      (s) => s.slot === "hair",
    )!;
    expect(clickedCode(hair, 1)).toBeUndefined(); // đang dùng: không gỡ
    expect(clickedCode(hair, 0)).toBeUndefined(); // không có "không đeo"
    expect(clickedCode(hair, 2)).toBe(2); // mục khởi đầu khác: đổi
    expect(clickedCode(hair, 3)).toBeUndefined(); // bán, chưa mua: khoá
    const owned = wardrobeView(defaultLook("nam", T2), "nam", new Set(["hair_shop"]), T2).find(
      (s) => s.slot === "hair",
    )!;
    expect(clickedCode(owned, 3)).toBe(3);
    // ô ngoại trang vẫn gỡ được (không đổi hành vi cũ)
    const outfit = wardrobeView({ ...base(), outfit: 1 }, "nam", NONE, T).find(
      (s) => s.slot === "outfit",
    )!;
    expect(clickedCode(outfit, 1)).toBe(0);
  });

  it("đổi tóc / mặt qua wearChange theo luật wear của máy chủ: mục khởi đầu nhận, mục bán chưa mua bị bác, 0 bị bác", () => {
    const T2: readonly CosmeticDef[] = [
      ...T,
      def("hair_b", "hair", 2, "Tóc B", "chung", { kind: "start" }),
      def("hair_shop", "hair", 3, "Tóc bán", "chung", { kind: "shop", price: 300 }),
    ];
    const look = defaultLook("nam", T2);
    expect(wearChange(look, "nam", NONE, "hair", 2, T2)!.hair).toBe(2);
    expect(wearChange(look, "nam", NONE, "hair", 3, T2)).toBeUndefined();
    expect(wearChange(look, "nam", new Set(["hair_shop"]), "hair", 3, T2)!.hair).toBe(3);
    expect(wearChange(look, "nam", NONE, "hair", 0, T2)).toBeUndefined();
    expect(wearChange(look, "nam", NONE, "face", 0, T2)).toBeUndefined();
  });
});

describe("paletteChange (da, màu mắt, màu tóc, nhuộm)", () => {
  it("nhích một nấc, vòng tròn 0..LOOK_PALETTE_MAX của từng ô", () => {
    expect(paletteChange(base(), "nam", "skin", 1, T)!.skin).toBe(1);
    expect(paletteChange(base(), "nam", "skin", -1, T)!.skin).toBe(LOOK_PALETTE_MAX.skin);
    expect(
      paletteChange({ ...base(), skin: LOOK_PALETTE_MAX.skin }, "nam", "skin", 1, T)!.skin,
    ).toBe(0);
    expect(paletteChange(base(), "nam", "eyeColor", -1, T)!.eyeColor).toBe(
      LOOK_PALETTE_MAX.eyeColor,
    );
    expect(paletteChange(base(), "nam", "hairColor", -1, T)!.hairColor).toBe(
      LOOK_PALETTE_MAX.hairColor,
    );
    expect(paletteChange(base(), "nam", "dyeA", -1, T)!.dyeA).toBe(LOOK_PALETTE_MAX.dyeA);
    // chỉ đổi đúng ô đó
    const n = paletteChange(base(), "nam", "skin", 1, T)!;
    expect({ ...n, skin: 0 }).toEqual(base());
  });

  it("hướng 0 / NaN và khoá KHÔNG phải ô bảng màu của tủ đồ: không đổi", () => {
    expect(paletteChange(base(), "nam", "skin", 0, T)).toBeUndefined();
    expect(paletteChange(base(), "nam", "skin", Number.NaN, T)).toBeUndefined();
    for (const k of ["outfit", "hair", "face", "constructor", "__proto__"] as never[])
      expect(paletteChange(base(), "nam", k, 1, T), String(k)).toBeUndefined();
  });

  it("hợp nhất các ô bảng màu: WARDROBE_PALETTE_KEYS = ba ô diện mạo + hai ô nhuộm, đều có trong LOOK_PALETTE_MAX", () => {
    expect([...WARDROBE_PALETTE_KEYS]).toEqual([...ROOT_PALETTE_KEYS, "dyeA", "dyeB"]);
    for (const k of WARDROBE_PALETTE_KEYS) expect(LOOK_PALETTE_MAX[k]).toBeGreaterThan(0);
  });
});

describe("lookSetPayload", () => {
  it("chuỗi công khai đọc lại được", () => {
    const look = { ...base(), outfit: 1, dyeA: 3 };
    const p = lookSetPayload(look);
    expect(p.look).toBe(encodeLook(look));
    expect(decodeLook(p.look, "nam", T)).toEqual(look);
  });
});

describe("giao diện Ngoại trang: nhãn, chú thích, mã bấm, ô chọn sẵn (lát 3b)", () => {
  const item = (over: Partial<WardrobeItem>): WardrobeItem => ({
    id: "x",
    name: "X",
    desc: "d",
    code: 1,
    status: "owned",
    how: "Mua ở người bán phục sức: 900 Linh thạch.",
    art: true,
    ...over,
  });

  it("itemBadge: ba trạng thái ba nhãn khác nhau", () => {
    expect(itemBadge("worn")).toBe("Đang đeo");
    expect(itemBadge("owned")).toBe("Đeo");
    expect(itemBadge("locked")).toBe("Chưa có");
  });

  it("itemHint: mục khoá nói cách mở (kể cả khi có hình); mục đeo được mà chưa có hình riêng thì nhắc NO_ART_NOTE; có hình thì rỗng", () => {
    expect(itemHint(item({ status: "locked", art: true }))).toBe(
      "Mua ở người bán phục sức: 900 Linh thạch.",
    );
    expect(itemHint(item({ status: "locked", art: false }))).toContain("Linh thạch");
    expect(itemHint(item({ status: "owned", art: false }))).toBe(NO_ART_NOTE);
    expect(itemHint(item({ status: "worn", art: false }))).toBe(NO_ART_NOTE);
    expect(itemHint(item({ status: "owned", art: true }))).toBe("");
    expect(itemHint(item({ status: "worn", art: true }))).toBe("");
  });

  const views = (look: Look, owned: ReadonlySet<string> = NONE) =>
    wardrobeView(look, "nam", owned, T);
  const outfit = (look: Look, owned: ReadonlySet<string> = NONE) =>
    views(look, owned).find((v) => v.slot === "outfit")!;

  it("clickedCode: bấm mục đeo được thì đeo, bấm mục ĐANG đeo thì gỡ (0), mục khoá / mã lạ thì không gửi gì", () => {
    const owned = new Set(["o_shop"]);
    const none = outfit(base(), owned); // chưa đeo gì (mã 0)
    expect(clickedCode(none, 2)).toBe(2); // o_shop: sở hữu
    expect(clickedCode(none, 1)).toBe(1); // o_start: mục khởi đầu
    expect(clickedCode(none, 3)).toBeUndefined(); // o_ach: chưa có
    expect(clickedCode(none, 99)).toBeUndefined(); // mã không có trong bảng
    expect(clickedCode(none, 0)).toBeUndefined(); // đã không đeo: bấm "Không đeo" không đổi gì
    const wearing = outfit({ ...base(), outfit: 2 }, owned);
    expect(clickedCode(wearing, 2)).toBe(0); // bấm lại mục đang đeo = gỡ
    expect(clickedCode(wearing, 0)).toBe(0); // "Không đeo" khi đang đeo = gỡ
    expect(clickedCode(wearing, 1)).toBe(1);
  });

  it("clickedCode: mục đã gỡ mà ĐANG đeo vẫn gỡ được; mục đã gỡ không đang đeo thì không đeo vào được", () => {
    const wearingOld = outfit({ ...base(), outfit: 5 }); // o_cu retired nhưng đang đeo: vẫn hiện
    expect(clickedCode(wearingOld, 5)).toBe(0);
    expect(wearingOld.items.some((i) => i.code === 5)).toBe(true);
    expect(outfit(base()).items.some((i) => i.code === 5)).toBe(false); // không đeo thì ẩn hẳn
    expect(clickedCode(outfit(base()), 5)).toBeUndefined();
  });

  it("clickedCode đi cùng wearChange: mọi mã nó trả (khác 0) đều đổi được ngoại hình, gỡ (0) cũng đổi khi đang đeo", () => {
    const owned = new Set(["o_shop"]);
    const look = { ...base(), outfit: 2 };
    const sv = outfit(look, owned);
    for (const it of sv.items) {
      const to = clickedCode(sv, it.code);
      if (to === undefined) {
        expect(it.status).toBe("locked");
        continue;
      }
      expect(wearChange(look, "nam", owned, "outfit", to, T)?.outfit).toBe(to);
    }
  });

  it("pickSlot: giữ ô được hỏi nếu còn; ô lạ / không hỏi thì lấy ô đầu tiên có mục; không ô nào có mục thì ô đầu", () => {
    const vs = views(base());
    expect(pickSlot(vs, "hat")).toBe("hat");
    expect(pickSlot(vs, "nonsense")).toBe("outfit");
    expect(pickSlot(vs)).toBe("outfit");
    const hatsOnly = vs.map((v) => (v.slot === "hat" ? v : { ...v, items: [] }));
    expect(pickSlot(hatsOnly, "nonsense")).toBe("hat");
    const empty = vs.map((v) => ({ ...v, items: [] }));
    expect(pickSlot(empty)).toBe(WARDROBE_SLOTS[0]);
  });
});

describe("reconcileLook (không nháy về bản cũ trong lúc chờ máy chủ)", () => {
  const sent: SentLook = { prev: "A", next: "B", at: 1000 };

  it("không có lệnh đang chờ: theo máy chủ", () => {
    expect(reconcileLook("A", null, 5000)).toEqual({ look: "A", sent: null });
  });

  it("máy chủ đã khớp bản mới: xong, bỏ nhớ lệnh", () => {
    expect(reconcileLook("B", sent, 1100)).toEqual({ look: "B", sent: null });
  });

  it("máy chủ còn là bản CŨ trong hạn: giữ bản vừa chọn và giữ nhớ lệnh", () => {
    expect(reconcileLook("A", sent, 1000 + SENT_LOOK_HOLD_MS - 1)).toEqual({ look: "B", sent });
  });

  it("máy chủ còn là bản cũ mà QUÁ hạn (đúng bằng hạn tính là quá): máy chủ từ chối, hiện lại bản cũ", () => {
    expect(reconcileLook("A", sent, 1000 + SENT_LOOK_HOLD_MS)).toEqual({ look: "A", sent: null });
    expect(reconcileLook("A", sent, 99_999)).toEqual({ look: "A", sent: null });
  });

  it("máy chủ trả một bản KHÁC cả hai (đổi từ nơi khác / làm sạch lại): theo máy chủ ngay", () => {
    expect(reconcileLook("C", sent, 1100)).toEqual({ look: "C", sent: null });
  });
});
