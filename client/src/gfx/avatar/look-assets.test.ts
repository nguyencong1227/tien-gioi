// Từ ngoại hình tới tệp lớp / khoá chung hàng / bảng nhuộm (mục 81, L2): mã chưa có hình quy về bộ khởi đầu của ô; khoá gom người cùng hình + cùng màu.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { COSMETICS, defaultLook, ITEMS, RARITY_COLORS, type Look } from "@tien-gioi/shared";
import { LAYER_NAMES } from "./anchors";
import { rampOf } from "./dye";
import { greyHairRamp } from "./grey-hair";
import {
  artCode,
  AVATAR_ART_L0,
  avatarLookKey,
  BOOTS_COLORS,
  BOOTS_MAIN,
  BOOTS_SUB,
  DEFAULT_MAIN,
  DEFAULT_SUB,
  layerFilesOf,
  layerPalettesOf,
  CLOAK_COLORS,
  cloakCodeOf,
  ACCESSORY_COLORS,
  accessoryCodeOf,
  HAT_COLORS,
  hatCodeOf,
  OUTFIT_BAC,
  OUTFIT_COLORS,
  OUTFIT_ITEM_COLORS,
  outfitFallbackOf,
  WEAPON_SKIN_COLORS,
  weaponArtOf,
  outfitByBac,
  robeBacOf,
  robeDefaults,
  type AvatarArtManifest,
  type AvatarLookSpec,
} from "./look-assets";
import { dyePaletteOf } from "./palettes";

const spec = (
  over: Partial<Look> = {},
  gender: "nam" | "nu" = "nam",
  main = DEFAULT_MAIN,
): AvatarLookSpec => ({
  gender,
  look: { ...defaultLook(gender), skin: 2, eyeColor: 1, hairColor: 3, dyeA: 0, dyeB: 0, ...over },
  defaults: { main, sub: DEFAULT_SUB },
});

/** Dãy mã liền nhau `a`..`b`. */
const dai = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** Mã mũ có hình (mục 116 bỏ 22, 26, 28, 29, 35). */
const MU_CO = [...dai(1, 21), 23, 24, 25, 27, ...dai(30, 34), 36];

describe("artCode / layerFilesOf", () => {
  it("mã có hình giữ nguyên; mã chưa có hình / rác / ngoài danh sách quy về MỤC ĐẦU; danh sách rỗng không ném", () => {
    expect(artCode(3, [3, 5])).toBe(3);
    for (const v of [0, 1, 99, -1, 1.5, NaN, "3", null, undefined, {}, []])
      expect(artCode(v, [3, 5]), String(v)).toBe(3);
    expect(artCode(7, [])).toBe(1);
  });

  it("mẫu L0: đủ bảy lớp, tên tệp đúng quy ước của I (thân / hài / y phục riêng giới; tóc, mặt, kiếm dùng chung); tóc 1..75 và mặt 1..70 CÓ hình (#2001, #2845, #2986), mã ngoài danh sách về mục đầu", () => {
    const m = AVATAR_ART_L0;
    expect(layerFilesOf(spec({ hair: 5, face: 4 }, "nu"), m)).toEqual({
      body: "body-nu.png",
      boots: "boots-1-nu.png",
      outfit: "outfit-dao_bao-nu.png",
      hairBack: "hair-5-back.png",
      hairFront: "hair-5-front.png",
      face: "face-4.png",
      weapon: "weapon-1.png",
    });
    expect(m.hair).toEqual(Array.from({ length: 75 }, (_, i) => i + 1));
    expect(m.face).toEqual(Array.from({ length: 70 }, (_, i) => i + 1));
    const out = layerFilesOf(spec({ hair: 76, face: 71 }, "nam"), m);
    expect([out.hairBack, out.hairFront, out.face]).toEqual([
      "hair-1-back.png",
      "hair-1-front.png",
      "face-1.png",
    ]);
    // `cloak` (áo choàng), `hat` (mũ) và `accessory` (phụ kiện) là lớp TÙY CHỌN: người mặc mặc định không có nên đủ MỌI lớp TRỪ ba lớp đó
    expect(Object.keys(layerFilesOf(spec(), m)).sort()).toEqual(
      LAYER_NAMES.filter((n) => n !== "cloak" && n !== "hat" && n !== "accessory").sort(),
    );
  });

  it("MỌI tệp mà mẫu L0 trỏ tới CÓ THẬT trong `docs/art/ngoai-hinh/l0/<cỡ>/` (hai giới)", () => {
    const d = fileURLToPath(
      new URL(`../../../../docs/art/ngoai-hinh/l0/${AVATAR_ART_L0.size}/`, import.meta.url),
    );
    for (const g of ["nam", "nu"] as const)
      for (const f of Object.values(layerFilesOf(spec({}, g), AVATAR_ART_L0)))
        expect(fs.existsSync(d + f), `${g}: ${f}`).toBe(true);
  });

  it("bộ hình có nhiều kiểu: mã có trong danh sách được dùng, mã khác về mục đầu", () => {
    const m: AvatarArtManifest = { ...AVATAR_ART_L0, hair: [2, 4], face: [3] };
    const f = (hair: number, face: number) => layerFilesOf(spec({ hair, face }), m);
    expect(f(4, 3).hairBack).toBe("hair-4-back.png");
    expect(f(1, 9).hairBack).toBe("hair-2-back.png");
    expect(f(1, 9).face).toBe("face-3.png");
  });
});

describe("avatarLookKey", () => {
  it("cùng hình + cùng màu -> CÙNG khoá, kể cả khi mã tóc / mặt khác nhau nhưng đều chưa có hình; mã CÓ hình khác nhau -> khoá KHÁC", () => {
    expect(avatarLookKey(spec({ hair: 1, face: 1 }), AVATAR_ART_L0)).toBe(
      avatarLookKey(spec({ hair: 76, face: 71 }), AVATAR_ART_L0),
    );
    expect(avatarLookKey(spec({ hair: 1, face: 1 }), AVATAR_ART_L0)).toBe(
      avatarLookKey(spec({ hair: 99, face: 99 }), AVATAR_ART_L0),
    );
    expect(avatarLookKey(spec({ hair: 2, face: 1 }), AVATAR_ART_L0)).not.toBe(
      avatarLookKey(spec({ hair: 3, face: 1 }), AVATAR_ART_L0),
    );
    expect(avatarLookKey(spec({ hair: 1, face: 2 }), AVATAR_ART_L0)).not.toBe(
      avatarLookKey(spec({ hair: 1, face: 3 }), AVATAR_ART_L0),
    );
  });

  it("khác giới / da / mắt / màu tóc / nhuộm A / nhuộm B / màu mặc định y phục / cỡ khung -> khoá KHÁC nhau", () => {
    const base = avatarLookKey(spec(), AVATAR_ART_L0);
    const others = [
      avatarLookKey(spec({}, "nu"), AVATAR_ART_L0),
      avatarLookKey(spec({ skin: 3 }), AVATAR_ART_L0),
      avatarLookKey(spec({ eyeColor: 2 }), AVATAR_ART_L0),
      avatarLookKey(spec({ hairColor: 4 }), AVATAR_ART_L0),
      avatarLookKey(spec({ dyeA: 5 }), AVATAR_ART_L0),
      avatarLookKey(spec({ dyeB: 5 }), AVATAR_ART_L0),
      avatarLookKey(spec({}, "nam", 0x123456), AVATAR_ART_L0),
      avatarLookKey({ ...spec(), defaults: { main: DEFAULT_MAIN, sub: 0x654321 } }, AVATAR_ART_L0), // cùng màu chính, màu phụ (độ hiếm) khác
      avatarLookKey(spec(), { ...AVATAR_ART_L0, size: "48x64" }), // cỡ khác cỡ U mặc định (40x52, mục 89)
    ];
    expect(new Set([base, ...others]).size).toBe(others.length + 1);
  });

  it("khoá tất định (cùng đầu vào, cùng khoá) và không chứa ký tự xuống dòng", () => {
    const k = avatarLookKey(spec({ dyeA: 9 }), AVATAR_ART_L0);
    expect(avatarLookKey(spec({ dyeA: 9 }), AVATAR_ART_L0)).toBe(k);
    expect(k).not.toMatch(/\n/);
  });
});

describe("hài theo mã ngoại trang `boots` (#2001: mã 3 = hài Xích Mãng, B 23/12)", () => {
  it("mã CÓ hình ra đúng tệp `boots-<mã>-<giới>.png`; mã 0 / 1 / 2 chưa có hình / rác về hài mẫu (mục đầu)", () => {
    expect(AVATAR_ART_L0.boots).toEqual([1, ...Array.from({ length: 17 }, (_, i) => i + 3)]);
    expect(Object.keys(BOOTS_COLORS).map(Number)).toEqual(AVATAR_ART_L0.boots);
    expect(layerFilesOf(spec({ boots: 19 }, "nu"), AVATAR_ART_L0).boots).toBe("boots-19-nu.png");
    expect(layerFilesOf(spec({ boots: 3 }, "nu"), AVATAR_ART_L0).boots).toBe("boots-3-nu.png");
    expect(layerFilesOf(spec({ boots: 3 }, "nam"), AVATAR_ART_L0).boots).toBe("boots-3-nam.png");
    for (const v of [0, 1, 2, 20, 99, -1, 2.5, NaN])
      expect(layerFilesOf(spec({ boots: v }), AVATAR_ART_L0).boots, String(v)).toBe(
        "boots-1-nam.png",
      );
  });

  it("khoá nhận dạng ĐỔI theo hài mã 3, KHÔNG đổi khi mã chưa có hình", () => {
    const k = (boots: number) => avatarLookKey(spec({ boots }), AVATAR_ART_L0);
    expect(k(3)).not.toBe(k(0));
    expect(k(0)).toBe(k(1));
    expect(k(0)).toBe(k(2));
  });

  it("bảng nhuộm hài theo MÃ (không theo dyeA / dyeB): mã 3 = HAI_MAU của I (da đỏ, viền cổ + mũi vàng); mã 1 / chưa có hình = hài mẫu", () => {
    expect(BOOTS_COLORS[3]).toEqual([0xa83a30, 0xe6bc62]);
    const b3 = layerPalettesOf(spec({ boots: 3, dyeA: 2, dyeB: 9 }), AVATAR_ART_L0).boots!;
    expect(b3.main).toEqual(rampOf(0xa83a30));
    expect(b3.sub).toEqual(rampOf(0xe6bc62));
    const b3b = layerPalettesOf(spec({ boots: 3, dyeA: 7, dyeB: 1 }), AVATAR_ART_L0).boots!;
    expect(b3b.main).toEqual(b3.main);
    for (const v of [0, 1, 2, 99]) {
      const b = layerPalettesOf(spec({ boots: v }), AVATAR_ART_L0).boots!;
      expect(b.main, String(v)).toEqual(rampOf(BOOTS_MAIN));
      expect(b.sub, String(v)).toEqual(rampOf(BOOTS_SUB));
    }
    // bộ hình KHÔNG khai mã 3: mặc mã 3 vẫn ra hài mẫu (cả tệp lẫn màu)
    const old: AvatarArtManifest = { ...AVATAR_ART_L0, boots: [1] };
    expect(layerFilesOf(spec({ boots: 3 }), old).boots).toBe("boots-1-nam.png");
    expect(layerPalettesOf(spec({ boots: 3 }), old).boots!.main).toEqual(rampOf(BOOTS_MAIN));
  });
});

describe("áo choàng (lớp `cloak`, ô ngoại trang `cloak`; B, 23/12)", () => {
  const withCloak: AvatarArtManifest = { ...AVATAR_ART_L0, cloak: [2, 3] };
  /** Gói CHƯA có áo choàng nào (gói L0 thật khai áo choàng 2..34). */
  const noCloak: AvatarArtManifest = { ...AVATAR_ART_L0, cloak: undefined };

  it("mặc áo choàng CÓ hình: thêm lớp `cloak` = `cloak-<mã>-<giới>.png` (riêng giới); mọi lớp khác giữ nguyên", () => {
    const f = layerFilesOf(spec({ cloak: 3 }, "nu"), withCloak);
    expect(f.cloak).toBe("cloak-3-nu.png");
    expect(layerFilesOf(spec({ cloak: 2 }, "nam"), withCloak).cloak).toBe("cloak-2-nam.png");
    const base = layerFilesOf(spec({}, "nu"), withCloak);
    const { cloak: _c, ...rest } = f;
    expect(rest).toEqual(base);
  });

  it("không có áo choàng khi: mã 0, mã chưa có hình, mã rác, bộ hình không khai `cloak`, danh sách rỗng", () => {
    for (const v of [0, 1, 4, 99, -1, 2.5, NaN])
      expect(layerFilesOf(spec({ cloak: v }), withCloak), String(v)).not.toHaveProperty("cloak");
    expect(layerFilesOf(spec({ cloak: 2 }), noCloak)).not.toHaveProperty("cloak");
    expect(layerFilesOf(spec({ cloak: 2 }), { ...AVATAR_ART_L0, cloak: [] })).not.toHaveProperty(
      "cloak",
    );
  });

  it("khoá nhận dạng ĐỔI theo áo choàng (hai người khác áo choàng không dùng chung hàng ghép) và KHÔNG đổi khi mã chưa có hình", () => {
    const k = (cloak: number, m = withCloak) => avatarLookKey(spec({ cloak }), m);
    expect(k(2)).not.toBe(k(3));
    expect(k(2)).not.toBe(k(0));
    expect(k(1)).toBe(k(0)); // mã 1 chưa có hình: coi như không mặc
    expect(avatarLookKey(spec({ cloak: 2 }), noCloak)).toBe(avatarLookKey(spec({}), noCloak));
  });

  it("không mặc áo choàng có hình (gói không khai `cloak`, mã chưa có hình): lớp `cloak` dùng CHUNG bảng nhuộm của y phục (không vẽ nên vô hại)", () => {
    const p = layerPalettesOf(spec({ dyeA: 4, dyeB: 6, cloak: 2 }), noCloak);
    expect(p.cloak).toBe(p.outfit);
    const q = layerPalettesOf(spec({ cloak: 4 }), withCloak);
    expect(q.cloak).toBe(q.outfit);
  });

  it("mặc áo choàng CÓ hình: bảng nhuộm RIÊNG theo mã (`CLOAK_COLORS`), KHÔNG theo màu pháp bào, KHÔNG theo `dyeA` / `dyeB`; các lớp khác giữ bảng chung", () => {
    for (const code of [2, 3]) {
      const dyed = { ...spec({ dyeA: 4, dyeB: 6, cloak: code }), defaults: { main: 1, sub: 2 } };
      const plain = spec({ cloak: code });
      const p = layerPalettesOf(dyed, withCloak);
      const q = layerPalettesOf(plain, withCloak);
      expect(p.cloak, String(code)).not.toBe(p.outfit);
      expect(p.cloak!.main).toEqual(rampOf(CLOAK_COLORS[code]![0]));
      expect(p.cloak!.sub).toEqual(rampOf(CLOAK_COLORS[code]![1]));
      expect(q.cloak!.main).toEqual(p.cloak!.main);
      expect(q.cloak!.sub).toEqual(p.cloak!.sub);
      expect(p.body).toBe(p.outfit);
      expect(p.outfit!.main).not.toEqual(p.cloak!.main);
    }
    expect(layerPalettesOf(spec({ cloak: 2 }), withCloak).cloak!.main).not.toEqual(
      layerPalettesOf(spec({ cloak: 3 }), withCloak).cloak!.main,
    );
  });

  it("gói L0 thật khai áo choàng 2..34 (đủ tờ ở game: `goi-avatar-game.test.ts`): mặc áo choàng 2 / 3 / 4 thì có lớp `cloak` + bảng nhuộm riêng", () => {
    expect([...(AVATAR_ART_L0.cloak ?? [])]).toEqual(dai(2, 34));
    expect(layerFilesOf(spec({ cloak: 4 }), AVATAR_ART_L0).cloak).toBe("cloak-4-nam.png");
    expect(layerFilesOf(spec({ cloak: 3 }, "nu"), AVATAR_ART_L0).cloak).toBe("cloak-3-nu.png");
    expect(layerPalettesOf(spec({ cloak: 2 }), AVATAR_ART_L0).cloak!.main).toEqual(
      rampOf(CLOAK_COLORS[2]![0]),
    );
  });

  it("`cloakCodeOf`: mã áo choàng CÓ hình đang mặc, 0 = không mặc", () => {
    expect(cloakCodeOf(spec({ cloak: 3 }), withCloak)).toBe(3);
    for (const v of [0, 1, 4, 99, -1, 2.5, NaN])
      expect(cloakCodeOf(spec({ cloak: v }), withCloak), String(v)).toBe(0);
    expect(cloakCodeOf(spec({ cloak: 2 }), noCloak)).toBe(0);
  });
});

describe("mức tóc bạc (AvatarLookSpec.grey, #3351)", () => {
  const m = AVATAR_ART_L0;
  const bac = (grey?: number): AvatarLookSpec => ({ ...spec(), grey });

  it("bốn mức cho bốn khoá khác nhau; thiếu / 0 / số lạ trùng khoá người chưa bạc", () => {
    expect(new Set([0, 1, 2, 3].map((g) => avatarLookKey(bac(g), m))).size).toBe(4);
    for (const g of [undefined, 0, -1, 4, 1.5, NaN])
      expect(avatarLookKey(bac(g), m), String(g)).toBe(avatarLookKey(spec(), m));
  });

  it("chỉ dải tóc đổi, và đổi ở MỌI lớp dùng dải tóc (tóc sau, tóc trước, mặt có râu mày)", () => {
    const goc = layerPalettesOf(spec(), m);
    for (const g of [1, 2, 3]) {
      const p = layerPalettesOf(bac(g), m);
      for (const lop of LAYER_NAMES) {
        expect(p[lop]!.hair, `${lop} mức ${g}`).toEqual(greyHairRamp(goc[lop]!.hair!, g));
        expect({ ...p[lop], hair: 0 }, `${lop} mức ${g}`).toEqual({ ...goc[lop], hair: 0 });
      }
      expect(p.hairFront!.hair).not.toEqual(goc.hairFront!.hair);
    }
    expect(layerPalettesOf(bac(4), m)).toEqual(goc);
  });

  it("áo theo tên món tải lỗi, lùi về áo theo bậc: vẫn giữ mức bạc", () => {
    const co = { ...m, outfitItems: ["xich_lan_bao"] };
    const lui = outfitFallbackOf({ ...bac(2), robe: "xich_lan_bao" }, co);
    expect(lui?.grey).toBe(2);
  });
});

describe("layerPalettesOf / robeDefaults", () => {
  it("một bảng nhuộm dùng chung cho mọi lớp (cùng định danh, để bộ ghép chỉ dựng bảng tra một lần), riêng hài có bảng RIÊNG màu cố định", () => {
    const p = layerPalettesOf(spec({ dyeA: 4, dyeB: 6 }));
    const same = [p.body, p.outfit, p.hairBack, p.hairFront, p.face, p.weapon];
    expect(new Set(same).size).toBe(1);
    expect(p.boots).not.toBe(p.body);
    expect(p.boots!.main).toEqual(rampOf(BOOTS_MAIN));
    expect(p.boots!.sub).toEqual(rampOf(BOOTS_SUB));
    expect(p.boots!.skin).toEqual(p.body!.skin);
    expect(p.body).toEqual(dyePaletteOf(spec({ dyeA: 4, dyeB: 6 }).look, spec().defaults));
  });

  it("hài KHÔNG đổi theo dyeA / dyeB", () => {
    const a = layerPalettesOf(spec({ dyeA: 1, dyeB: 1 })).boots;
    const b = layerPalettesOf(spec({ dyeA: 9, dyeB: 12 })).boots;
    expect(a!.main).toEqual(b!.main);
    expect(a!.sub).toEqual(b!.sub);
  });

  it("robeDefaults: pháp bào thật -> màu vật phẩm + màu độ hiếm; không mặc / id lạ / khoá prototype -> màu mặc định", () => {
    const robe =
      ITEMS.find((i) => i.equip && /bao|robe/i.test(i.id)) ?? ITEMS.find((i) => i.equip)!;
    expect(robeDefaults(robe.id)).toEqual({ main: robe.color, sub: RARITY_COLORS[robe.rarity] });
    for (const v of [
      "",
      undefined,
      null,
      5,
      "khong_co",
      "constructor",
      "__proto__",
      "toString",
      {},
      [],
    ])
      expect(robeDefaults(v), String(v)).toEqual({ main: DEFAULT_MAIN, sub: DEFAULT_SUB });
  });
});

/** Hình đã duyệt vào gói TRƯỚC bảng `COSMETICS` (lô 2-15, trang phục đợt 2-16, #2986; G thêm món ở #2999): mã chưa có món thì `displayLook` bỏ, không ai mặc được. Thêm món rồi thì xoá mã khỏi đây cũng được, không bắt buộc. */
const CHO_MON: Record<string, readonly number[]> = {
  outfit: dai(13, 55),
  cloak: dai(5, 34),
  weaponSkin: dai(8, 55),
};
const coMon = (slot: string, code: string) =>
  COSMETICS.some((c) => c.slot === slot && c.code === Number(code)) ||
  CHO_MON[slot]!.includes(Number(code));

// ---- Y phục: theo BẬC áo bào và theo MÃ ngoại trang `outfit` (#2542 PR 2, B 24/12) ----
const BO_DU: AvatarArtManifest = { ...AVATAR_ART_L0, outfitCodes: [3, 4, 5] };
const outfitOf = (s: AvatarLookSpec, m: AvatarArtManifest = BO_DU) => layerFilesOf(s, m).outfit;
const withBac = (bac: number | undefined, over: Partial<Look> = {}, g: "nam" | "nu" = "nam") => ({
  ...spec(over, g),
  ...(bac === undefined ? {} : { bac }),
});

describe("bảng y phục khớp công cụ sinh hình của I", () => {
  let compose: { OUTFIT_BAC: string[]; Y_PHUC_MAU: Record<number, number[]> };
  let shop: { SHOP_MAU: Record<"outfit" | "cloak" | "weaponSkin", Record<number, number[]>> };
  let khoiDau: { OUTFITS_KD_MAU: Record<number, number[]> };
  let aoChoang: { CHOANG_MAU: Record<number, number[]> };
  let kiem: { KIEM: Record<string, unknown>; KIEM_MAU: Record<number, number[]> };
  let mu: { MU: Record<string, { id: string }>; MU_MAU: Record<number, number[]> };
  /** Bảng màu của lô ngoại hình 2-15 và trang phục đợt 2-16, gộp theo loại, chỉ món được giữ (`duocGiu`, mục 116). */
  let lo: Record<"outfit" | "cloak" | "hat" | "accessory" | "weaponSkin", Record<number, number[]>>;
  let phuKien: {
    PHU_KIEN: Record<string, { id: string }>;
    PHU_KIEN_MAU: Record<number, number[]>;
  };
  beforeAll(async () => {
    compose = (await import(
      fileURLToPath(new URL("../../../scripts/avatar/compose.mjs", import.meta.url))
    )) as typeof compose;
    aoChoang = (await import(
      fileURLToPath(new URL("../../../scripts/avatar/ao-choang.mjs", import.meta.url))
    )) as typeof aoChoang;
    shop = (await import(
      fileURLToPath(new URL("../../../scripts/avatar/shop.mjs", import.meta.url))
    )) as typeof shop;
    khoiDau = (await import(
      fileURLToPath(new URL("../../../scripts/avatar/do-khoi-dau.mjs", import.meta.url))
    )) as typeof khoiDau;
    kiem = (await import(
      fileURLToPath(new URL("../../../scripts/avatar/kiem.mjs", import.meta.url))
    )) as typeof kiem;
    mu = (await import(
      fileURLToPath(new URL("../../../scripts/avatar/mu.mjs", import.meta.url))
    )) as typeof mu;
    phuKien = (await import(
      fileURLToPath(new URL("../../../scripts/avatar/phu-kien.mjs", import.meta.url))
    )) as typeof phuKien;
    const tep = ["phu-kien-2", "phu-kien-3", ...dai(3, 15).map((n) => `lo-${n}`)];
    for (const n of dai(2, 16)) tep.push(`trang-phuc-${n}`);
    const bang: Record<string, Record<number, number[]>> = {};
    for (const t of tep)
      Object.assign(
        bang,
        await import(fileURLToPath(new URL(`../../../scripts/avatar/${t}.mjs`, import.meta.url))),
      );
    const { duocGiu } = (await import(
      fileURLToPath(new URL("../../../scripts/avatar/mon-giu.mjs", import.meta.url))
    )) as { duocGiu: (tep: string) => boolean };
    const gom = (lop: string, ten: RegExp): Record<number, number[]> =>
      Object.fromEntries(
        Object.keys(bang)
          .filter((k) => ten.test(k))
          .flatMap((k) => Object.entries(bang[k]!))
          .filter(([ma]) => duocGiu(`${lop}-${ma}.png`)),
      );
    lo = {
      outfit: gom("outfit", /^OUTFITS_TP\d+_MAU$/),
      cloak: gom("cloak", /^CHOANG_TP\d+_MAU$/),
      hat: gom("hat", /^MU_TP\d+_MAU$/),
      accessory: gom("accessory", /^PHU_KIEN_\d+_MAU$/),
      weaponSkin: gom("weapon", /^KIEM_LO_\d+_MAU$/),
    };
  });

  it("`ACCESSORY_COLORS` giống `PHU_KIEN_MAU` của phu-kien.mjs (màu phụ kiện ngoại trang); mọi mã là mã phụ kiện thật của bảng `PHU_KIEN`", () => {
    const mau = { ...phuKien.PHU_KIEN_MAU, ...lo.accessory };
    expect(Object.keys(ACCESSORY_COLORS).map(Number)).toEqual(AVATAR_ART_L0.accessory);
    expect(Object.keys(ACCESSORY_COLORS).sort()).toEqual(Object.keys(mau).sort());
    expect(Object.keys(phuKien.PHU_KIEN_MAU)).toEqual(Object.keys(phuKien.PHU_KIEN));
    for (const [code, pair] of Object.entries(mau))
      expect([...ACCESSORY_COLORS[Number(code)]!], code).toEqual(pair);
  });

  it("`HAT_COLORS` giống `MU_MAU` của mu.mjs (màu mũ ngoại trang); mọi mã là mã mũ thật của bảng `MU`", () => {
    const mau = { ...mu.MU_MAU, ...lo.hat };
    expect(Object.keys(HAT_COLORS).map(Number)).toEqual(AVATAR_ART_L0.hat);
    expect(Object.keys(HAT_COLORS).sort()).toEqual(Object.keys(mau).sort());
    expect(Object.keys(mu.MU_MAU)).toEqual(Object.keys(mu.MU));
    for (const [code, pair] of Object.entries(mau))
      expect([...HAT_COLORS[Number(code)]!], code).toEqual(pair);
  });

  it("`WEAPON_SKIN_COLORS` giống `KIEM_MAU` của kiem.mjs + `SHOP_MAU` của shop.mjs; `weapon` (mã) = kiếm mẫu + mã ngoại trang; `weaponItems` = mọi vũ khí có hình của I", () => {
    const mau = { ...kiem.KIEM_MAU, ...shop.SHOP_MAU.weaponSkin, ...lo.weaponSkin };
    expect(Object.keys(WEAPON_SKIN_COLORS).sort()).toEqual(Object.keys(mau).sort());
    for (const [code, pair] of Object.entries(mau))
      expect([...WEAPON_SKIN_COLORS[Number(code)]!], code).toEqual(pair);
    const khoa = Object.keys(kiem.KIEM);
    expect([...AVATAR_ART_L0.weapon].map(String).sort()).toEqual(
      [
        "1",
        ...khoa.filter((k) => /^\d+$/.test(k)),
        ...Object.keys(shop.SHOP_MAU.weaponSkin),
        ...Object.keys(lo.weaponSkin),
      ].sort(),
    );
    expect([...(AVATAR_ART_L0.weaponItems ?? [])].sort()).toEqual(
      khoa.filter((k) => !/^\d+$/.test(k)).sort(),
    );
  });

  it("MỌI mã trong `WEAPON_SKIN_COLORS` là mã ngoại trang `weaponSkin` thật của `COSMETICS`", () => {
    for (const code of Object.keys(WEAPON_SKIN_COLORS))
      expect(coMon("weaponSkin", code), code).toBe(true);
  });

  it("`CLOAK_COLORS` giống `CHOANG_MAU` của ao-choang.mjs + `SHOP_MAU` của shop.mjs (màu áo choàng ngoại trang)", () => {
    const mau = { ...aoChoang.CHOANG_MAU, ...shop.SHOP_MAU.cloak, ...lo.cloak };
    expect(Object.keys(CLOAK_COLORS).sort()).toEqual(Object.keys(mau).sort());
    for (const [code, pair] of Object.entries(mau))
      expect([...CLOAK_COLORS[Number(code)]!], code).toEqual(pair);
  });

  it("MỌI mã trong `CLOAK_COLORS` là mã áo choàng thật của `COSMETICS` (ô cloak)", () => {
    for (const code of Object.keys(CLOAK_COLORS)) expect(coMon("cloak", code), code).toBe(true);
  });

  it("`OUTFIT_BAC` giống `OUTFIT_BAC` của compose.mjs (cùng id, cùng thứ tự bậc)", () => {
    expect([...OUTFIT_BAC]).toEqual(compose.OUTFIT_BAC);
  });

  it("`OUTFIT_COLORS` giống `Y_PHUC_MAU` của compose.mjs + `SHOP_MAU` + `OUTFITS_KD_MAU` (màu gốc áo ngoại trang)", () => {
    const mau = {
      ...compose.Y_PHUC_MAU,
      ...shop.SHOP_MAU.outfit,
      ...khoiDau.OUTFITS_KD_MAU,
      ...lo.outfit,
    };
    expect(Object.keys(OUTFIT_COLORS).sort()).toEqual(Object.keys(mau).sort());
    for (const [code, pair] of Object.entries(mau))
      expect([...OUTFIT_COLORS[Number(code)]!], code).toEqual(pair);
  });
});

describe("robeBacOf: bậc áo bào từ id pháp bào", () => {
  it("pháp bào thật: bậc = reqRealm của món (1 Luyện Khí ... 9 Độ Kiếp)", () => {
    const eg: Record<string, number> = {
      tho_nhung_bao: 1,
      xich_lan_bao: 2,
      suong_ho_bao: 3,
      han_lang_bao: 4,
      bao_huyet_nguyet: 5,
      bao_lan_giao: 6,
      bao_hao_quang: 9,
    };
    for (const [id, bac] of Object.entries(eg)) expect(robeBacOf(id), id).toBe(bac);
  });

  it("không mặc / id lạ / khoá prototype / không phải chuỗi / món KHÔNG phải áo bào -> 0 (Phàm Nhân)", () => {
    for (const v of [
      "",
      "khong_co",
      "constructor",
      "__proto__",
      "toString",
      7,
      null,
      undefined,
      {},
    ])
      expect(robeBacOf(v), String(v)).toBe(0);
    expect(robeBacOf("lang_nha_kiem")).toBe(0); // kiếm
    expect(ITEMS.find((i) => i.id === "lang_nha_kiem")?.equip?.slot).toBe("weapon");
  });
});

describe("outfitByBac: bộ theo bậc áo bào, thiếu hình thì lùi bậc", () => {
  it("mẫu L0 có đủ sáu bộ: bậc 0..5 ra đúng bộ, bậc cao hơn (Hóa Thần trở lên) dùng bộ cuối", () => {
    expect(AVATAR_ART_L0.outfits.slice().sort()).toEqual([...OUTFIT_BAC].sort());
    OUTFIT_BAC.forEach((id, bac) => expect(outfitByBac(AVATAR_ART_L0, bac), id).toBe(id));
    for (const bac of [6, 7, 9, 99])
      expect(outfitByBac(AVATAR_ART_L0, bac), String(bac)).toBe("tien_bao");
  });

  it("CHƯA BIẾT bậc (thiếu, âm, lẻ, NaN, chuỗi) -> bộ mẫu (mục đầu = dao_bao); bậc 0 là bậc THẬT = vai_tho", () => {
    expect(AVATAR_ART_L0.outfits[0]).toBe("dao_bao");
    for (const v of [undefined, null, -1, 1.5, NaN, Infinity, "2", {}])
      expect(outfitByBac(AVATAR_ART_L0, v), String(v)).toBe("dao_bao");
    expect(outfitByBac(AVATAR_ART_L0, 0)).toBe("vai_tho");
  });

  it("bậc thiếu hình lùi về bậc thấp hơn gần nhất CÓ hình; không có bậc thấp hơn thì mục đầu; danh sách rỗng -> dao_bao", () => {
    const m: AvatarArtManifest = { ...AVATAR_ART_L0, outfits: ["dao_bao", "kim_van"] };
    expect(outfitByBac(m, 3)).toBe("kim_van");
    expect(outfitByBac(m, 4)).toBe("kim_van"); // vu_y thiếu -> kim_van
    expect(outfitByBac(m, 9)).toBe("kim_van"); // tien_bao, vu_y thiếu -> kim_van
    expect(outfitByBac(m, 2)).toBe("dao_bao"); // phap_y thiếu -> dao_bao
    expect(outfitByBac(m, 0)).toBe("dao_bao"); // vai_tho thiếu, không có bậc thấp hơn -> mục đầu
    const k: AvatarArtManifest = { ...AVATAR_ART_L0, outfits: ["kim_van", "dao_bao"] };
    expect(outfitByBac(k, 0)).toBe("kim_van"); // mục đầu của bộ này
    expect(outfitByBac({ ...AVATAR_ART_L0, outfits: [] }, 3)).toBe("dao_bao");
  });
});

describe("layerFilesOf: ô y phục theo bậc áo bào và theo mã ngoại trang", () => {
  it("không có áo ngoại trang: tệp y phục theo bậc, riêng giới; bậc không rõ giữ bộ mẫu (như trước #2542)", () => {
    expect(outfitOf(withBac(0))).toBe("outfit-vai_tho-nam.png");
    expect(outfitOf(withBac(1, {}, "nu"))).toBe("outfit-dao_bao-nu.png");
    expect(outfitOf(withBac(3, {}, "nu"))).toBe("outfit-kim_van-nu.png");
    expect(outfitOf(withBac(7))).toBe("outfit-tien_bao-nam.png");
    expect(outfitOf(withBac(undefined))).toBe("outfit-dao_bao-nam.png");
  });

  it("áo ngoại trang CÓ hình (mã 3 / 4 / 5): `outfit-<mã>-<giới>.png`, đè lên bộ theo bậc ở MỌI bậc", () => {
    for (const bac of [0, 1, 3, 9])
      for (const g of ["nam", "nu"] as const)
        for (const code of [3, 4, 5])
          expect(outfitOf(withBac(bac, { outfit: code }, g)), `${bac} ${g} ${code}`).toBe(
            `outfit-${code}-${g}.png`,
          );
  });

  it("mã ngoại trang CHƯA có hình (0, 1, 2, 6, rác) hoặc bộ hình không khai `outfitCodes` -> bộ theo bậc; gói L0 khai đủ mã 3..55 có tờ", () => {
    for (const v of [0, 1, 2, 6, 99, -3, 2.5, NaN])
      expect(outfitOf(withBac(2, { outfit: v })), String(v)).toBe("outfit-phap_y-nam.png");
    expect(AVATAR_ART_L0.outfitCodes).toEqual(dai(3, 55));
    expect(outfitOf(withBac(2, { outfit: 12 }, "nu"), AVATAR_ART_L0)).toBe("outfit-12-nu.png");
    expect(outfitOf(withBac(2, { outfit: 3 }), AVATAR_ART_L0)).toBe("outfit-3-nam.png");
    expect(outfitOf(withBac(2, { outfit: 3 }), { ...AVATAR_ART_L0, outfitCodes: undefined })).toBe(
      "outfit-phap_y-nam.png",
    );
    expect(outfitOf(withBac(2, { outfit: 3 }), { ...AVATAR_ART_L0, outfitCodes: [] })).toBe(
      "outfit-phap_y-nam.png",
    );
  });

  it("các lớp khác KHÔNG đổi theo ô y phục (chỉ `outfit` đổi)", () => {
    const a = layerFilesOf(withBac(1), BO_DU);
    const b = layerFilesOf(withBac(4, { outfit: 5 }), BO_DU);
    expect({ ...b, outfit: "" }).toEqual({ ...a, outfit: "" });
  });
});

describe("avatarLookKey / layerPalettesOf theo y phục", () => {
  const key = (s: AvatarLookSpec, m: AvatarArtManifest = BO_DU) => avatarLookKey(s, m);
  const mainOf = (s: AvatarLookSpec, m: AvatarArtManifest = BO_DU) =>
    layerPalettesOf(s, m).outfit!.main;

  it("khoá ĐỔI theo bộ y phục (bậc khác bộ), KHÔNG đổi khi hai bậc cùng ra một bộ (bậc 5 và 9 = tien_bao)", () => {
    expect(key(withBac(1))).not.toBe(key(withBac(2)));
    expect(key(withBac(0))).not.toBe(key(withBac(1)));
    expect(key(withBac(5))).toBe(key(withBac(9)));
    expect(key(withBac(1, { outfit: 3 }))).not.toBe(key(withBac(1, { outfit: 4 })));
    expect(key(withBac(1, { outfit: 3 }))).not.toBe(key(withBac(1)));
  });

  it("áo ngoại trang CÓ hình: màu gốc là của áo (OUTFIT_COLORS), màu pháp bào không còn tác dụng; hai người khác pháp bào cùng áo cùng nhuộm DÙNG CHUNG hàng", () => {
    const a = withBac(1, { outfit: 4 });
    const b = { ...withBac(3, { outfit: 4 }), defaults: { main: 0x123456, sub: 0x654321 } };
    expect(mainOf(a)).toEqual(rampOf(OUTFIT_COLORS[4]![0]));
    expect(layerPalettesOf(a, BO_DU).outfit!.sub).toEqual(rampOf(OUTFIT_COLORS[4]![1]));
    expect(mainOf(b)).toEqual(mainOf(a));
    // khác bậc áo bào thì tệp y phục đã khác nhưng áo NGOẠI TRANG không phụ thuộc bậc: khoá trùng
    expect(key(b)).toBe(key({ ...a, defaults: b.defaults }));
    expect(key(b)).toBe(key(withBac(3, { outfit: 4 })));
  });

  it("áo ngoại trang: nhuộm (dyeA / dyeB 1..16) vẫn THẮNG màu gốc của áo", () => {
    const dyed = withBac(1, { outfit: 5, dyeA: 2 });
    expect(mainOf(dyed)).not.toEqual(rampOf(OUTFIT_COLORS[5]![0]));
    expect(mainOf(dyed)).toEqual(dyePaletteOf(dyed.look, dyed.defaults).main);
    expect(layerPalettesOf(dyed, BO_DU).outfit!.sub).toEqual(rampOf(OUTFIT_COLORS[5]![1]));
  });

  it("không mặc áo ngoại trang có hình: màu gốc vẫn là của pháp bào (spec.defaults); mã chưa có hình không đổi màu", () => {
    const s = { ...withBac(2, { outfit: 6 }), defaults: { main: 0x445566, sub: 0x665544 } };
    expect(mainOf(s)).toEqual(rampOf(0x445566));
    expect(key(s)).toContain("445566.665544");
    const khongKhai = { ...AVATAR_ART_L0, outfitCodes: [] };
    expect(mainOf({ ...s, look: { ...s.look, outfit: 3 } }, khongKhai)).toEqual(rampOf(0x445566));
  });

  it("MỌI mã trong `OUTFIT_COLORS` là mã áo ngoại trang thật của `COSMETICS` (ô outfit)", () => {
    for (const code of Object.keys(OUTFIT_COLORS)) expect(coMon("outfit", code), code).toBe(true);
  });
});

// ---- Kiếm: theo vũ khí đang trang bị và theo ngoại trang `weaponSkin` (#2001, B 24/12) ----
describe("weaponArtOf / layerFilesOf / layerPalettesOf: kiếm", () => {
  const withW = (weapon: string | undefined, over: Partial<Look> = {}): AvatarLookSpec => ({
    ...spec(over),
    ...(weapon === undefined ? {} : { weapon }),
  });
  const mauItem = (id: string): [number, number] => {
    const d = ITEMS.find((i) => i.id === id)!;
    return [d.color, RARITY_COLORS[d.rarity]!];
  };

  it("không trang bị / chưa biết / id lạ / khoá prototype / không phải chuỗi / món KHÔNG phải vũ khí -> kiếm mẫu `1`, không có bảng màu riêng", () => {
    for (const v of [
      undefined,
      "",
      "khong_co",
      "constructor",
      "__proto__",
      "toString",
      "tho_nhung_bao", // áo bào
      7,
      null,
      {},
    ])
      expect(weaponArtOf(withW(v as string | undefined), AVATAR_ART_L0), String(v)).toEqual({
        key: "1",
      });
    expect(layerFilesOf(withW(undefined), AVATAR_ART_L0).weapon).toBe("weapon-1.png");
  });

  it("vũ khí trang bị CÓ hình: tờ `weapon-<id>.png` (dùng chung hai giới), màu chính = `ItemDef.color`, phụ = màu độ hiếm", () => {
    for (const id of AVATAR_ART_L0.weaponItems!)
      for (const g of ["nam", "nu"] as const) {
        const sp = { ...withW(id), gender: g };
        const a = weaponArtOf(sp, AVATAR_ART_L0);
        expect(a.key, id).toBe(id);
        expect([...a.colors!], id).toEqual(mauItem(id));
        expect(layerFilesOf(sp, AVATAR_ART_L0).weapon).toBe(`weapon-${id}.png`);
      }
  });

  it("bộ hình không khai `weaponItems` (hoặc rỗng): vũ khí nào cũng dùng kiếm mẫu", () => {
    for (const m of [
      { ...AVATAR_ART_L0, weaponItems: undefined },
      { ...AVATAR_ART_L0, weaponItems: [] },
    ])
      expect(layerFilesOf(withW("han_vu_kiem"), m).weapon).toBe("weapon-1.png");
    // vũ khí có trong bảng nhưng thiếu hình ở bộ này: kiếm mẫu
    const m: AvatarArtManifest = { ...AVATAR_ART_L0, weaponItems: ["han_vu_kiem"] };
    expect(layerFilesOf(withW("han_vu_kiem"), m).weapon).toBe("weapon-han_vu_kiem.png");
    expect(layerFilesOf(withW("hac_ho_kiem"), m).weapon).toBe("weapon-1.png");
  });

  it("bộ hình khai nhầm id không phải vũ khí / không có trong bảng vật phẩm: kiếm mẫu, không ném", () => {
    const m: AvatarArtManifest = { ...AVATAR_ART_L0, weaponItems: ["tho_nhung_bao", "khong_co"] };
    for (const id of ["tho_nhung_bao", "khong_co"])
      expect(weaponArtOf(withW(id), m), id).toEqual({ key: "1" });
  });

  it("ngoại trang `weaponSkin` CÓ hình (mã 4..55) THẮNG vũ khí trang bị, màu theo `WEAPON_SKIN_COLORS`; mã chưa có hình / rác thì theo vũ khí", () => {
    const a = weaponArtOf(withW("han_vu_kiem", { weaponSkin: 4 }), AVATAR_ART_L0);
    expect(a.key).toBe("4");
    expect([...a.colors!]).toEqual([...WEAPON_SKIN_COLORS[4]!]);
    expect(layerFilesOf(withW(undefined, { weaponSkin: 4 }), AVATAR_ART_L0).weapon).toBe(
      "weapon-4.png",
    );
    for (const ma of dai(5, 55)) {
      const b = weaponArtOf(withW("han_vu_kiem", { weaponSkin: ma }), AVATAR_ART_L0);
      expect([b.key, ...b.colors!]).toEqual([String(ma), ...WEAPON_SKIN_COLORS[ma]!]);
    }
    for (const v of [0, 1, 2, 3, 56, 99, -4, 4.5, NaN])
      expect(
        weaponArtOf(withW("han_vu_kiem", { weaponSkin: v }), AVATAR_ART_L0).key,
        String(v),
      ).toBe("han_vu_kiem");
    // gói chưa khai mã 4: không ai bị vẽ kiếm ngoại trang
    const m: AvatarArtManifest = { ...AVATAR_ART_L0, weapon: [1] };
    expect(weaponArtOf(withW("han_vu_kiem", { weaponSkin: 4 }), m).key).toBe("han_vu_kiem");
  });

  it("khoá nhận dạng ĐỔI theo kiếm (hai người khác vũ khí không dùng chung hàng ghép), KHÔNG đổi khi vũ khí không có hình hoặc không có vũ khí", () => {
    const k = (w: string | undefined, over: Partial<Look> = {}) =>
      avatarLookKey(withW(w, over), AVATAR_ART_L0);
    expect(k("han_vu_kiem")).not.toBe(k("hac_ho_kiem"));
    expect(k("han_vu_kiem")).not.toBe(k(undefined));
    expect(k("han_vu_kiem", { weaponSkin: 4 })).toBe(k(undefined, { weaponSkin: 4 }));
    expect(k("khong_co")).toBe(k(undefined));
    expect(k("")).toBe(k(undefined));
  });

  it("bảng nhuộm kiếm: RIÊNG (không theo màu pháp bào, không theo `dyeA` / `dyeB`) khi kiếm khác mẫu; kiếm mẫu dùng bảng chung; các lớp khác không đổi", () => {
    const sp = {
      ...withW("han_vu_kiem", { dyeA: 4, dyeB: 6 }),
      defaults: { main: 0x123456, sub: 0x654321 },
    };
    const p = layerPalettesOf(sp, AVATAR_ART_L0);
    const [main, sub] = mauItem("han_vu_kiem");
    expect(p.weapon).not.toBe(p.outfit);
    expect(p.weapon!.main).toEqual(rampOf(main));
    expect(p.weapon!.sub).toEqual(rampOf(sub));
    expect(p.body).toBe(p.outfit);
    // cùng vũ khí, màu áo / nhuộm khác: cùng bảng kiếm
    const q = layerPalettesOf(withW("han_vu_kiem"), AVATAR_ART_L0);
    expect(q.weapon!.main).toEqual(p.weapon!.main);
    expect(q.weapon!.sub).toEqual(p.weapon!.sub);
    // kiếm mẫu: bảng chung
    const m = layerPalettesOf(withW(undefined), AVATAR_ART_L0);
    expect(m.weapon).toBe(m.outfit);
    // ngoại trang 4: màu của ngoại trang, không phải của vũ khí đang cầm
    const s4 = layerPalettesOf(withW("han_vu_kiem", { weaponSkin: 4 }), AVATAR_ART_L0);
    expect(s4.weapon!.main).toEqual(rampOf(WEAPON_SKIN_COLORS[4]![0]));
    expect(s4.weapon!.sub).toEqual(rampOf(WEAPON_SKIN_COLORS[4]![1]));
  });
});

// ---- Mũ (lớp `hat`, ô ngoại trang `hat`; #2581, B 24/12) ----
describe("mũ (lớp `hat`)", () => {
  const withHat = AVATAR_ART_L0;
  const noHat: AvatarArtManifest = { ...AVATAR_ART_L0, hat: undefined };

  it("đội mũ CÓ hình: thêm lớp `hat` = `hat-<mã>.png` (CHUNG hai giới); mọi lớp khác giữ nguyên", () => {
    for (const g of ["nam", "nu"] as const) {
      const f = layerFilesOf(spec({ hat: 3 }, g), withHat);
      expect(f.hat).toBe("hat-3.png");
      const { hat: _h, ...rest } = f;
      expect(rest).toEqual(layerFilesOf(spec({}, g), withHat));
    }
    expect(layerFilesOf(spec({ hat: 3 }, "nam"), withHat).hat).toBe(
      layerFilesOf(spec({ hat: 3 }, "nu"), withHat).hat,
    );
  });

  it("không có mũ khi: mã 0, mã chưa có hình, mã rác, bộ hình không khai `hat`, danh sách rỗng; gói L0 khai đủ các mũ có tờ (mã 22, 26, 28, 29, 35 không được giữ)", () => {
    for (const v of [0, 22, 35, 37, 99, -1, 2.5, NaN])
      expect(layerFilesOf(spec({ hat: v }), withHat), String(v)).not.toHaveProperty("hat");
    expect(AVATAR_ART_L0.hat).toEqual(MU_CO);
    expect(layerFilesOf(spec({ hat: 2 }), AVATAR_ART_L0).hat).toBe("hat-2.png");
    expect(layerFilesOf(spec({ hat: 2 }), noHat)).not.toHaveProperty("hat");
    expect(layerFilesOf(spec({ hat: 2 }), { ...AVATAR_ART_L0, hat: [] })).not.toHaveProperty("hat");
    expect(hatCodeOf(spec({ hat: 4 }), withHat)).toBe(4);
    expect(hatCodeOf(spec({ hat: 4 }), noHat)).toBe(0);
  });

  it("khoá nhận dạng ĐỔI theo mũ (hai người khác mũ không dùng chung hàng ghép) và KHÔNG đổi khi mã chưa có hình", () => {
    const k = (hat: number, m = withHat) => avatarLookKey(spec({ hat }), m);
    expect(k(1)).not.toBe(k(2));
    expect(k(1)).not.toBe(k(0));
    expect(k(22)).toBe(k(0)); // mã 22 không có hình: coi như không đội
    expect(avatarLookKey(spec({ hat: 2 }), noHat)).toBe(avatarLookKey(spec({}), noHat));
  });

  it("bảng nhuộm mũ: RIÊNG theo mã (`HAT_COLORS`), KHÔNG theo màu pháp bào, KHÔNG theo `dyeA` / `dyeB`; không đội mũ có hình thì dùng bảng chung", () => {
    for (const code of MU_CO) {
      const dyed = { ...spec({ dyeA: 4, dyeB: 6, hat: code }), defaults: { main: 1, sub: 2 } };
      const p = layerPalettesOf(dyed, withHat);
      const q = layerPalettesOf(spec({ hat: code }), withHat);
      expect(p.hat, String(code)).not.toBe(p.outfit);
      expect(p.hat!.main).toEqual(rampOf(HAT_COLORS[code]![0]));
      expect(p.hat!.sub).toEqual(rampOf(HAT_COLORS[code]![1]));
      expect(q.hat!.main).toEqual(p.hat!.main);
      expect(p.body).toBe(p.outfit);
    }
    const none = layerPalettesOf(spec({ hat: 2 }), noHat);
    expect(none.hat).toBe(none.outfit);
    expect(layerPalettesOf(spec({ hat: 1 }), withHat).hat!.main).not.toEqual(
      layerPalettesOf(spec({ hat: 2 }), withHat).hat!.main,
    );
  });
});

// ---- Phụ kiện (lớp `accessory`, ô ngoại trang `accessory`; #2582, B 24/12) ----
describe("phụ kiện (lớp `accessory`)", () => {
  const withAcc = AVATAR_ART_L0;
  const noAcc: AvatarArtManifest = { ...AVATAR_ART_L0, accessory: undefined };

  it("đeo phụ kiện CÓ hình: thêm lớp `accessory` = `accessory-<mã>-<giới>.png` (RIÊNG giới); mọi lớp khác giữ nguyên", () => {
    for (const g of ["nam", "nu"] as const) {
      const f = layerFilesOf(spec({ accessory: 4 }, g), withAcc);
      expect(f.accessory).toBe(`accessory-4-${g}.png`);
      const { accessory: _a, ...rest } = f;
      expect(rest).toEqual(layerFilesOf(spec({}, g), withAcc));
    }
  });

  it("không có phụ kiện khi: mã 0, mã chưa có hình, mã rác, bộ hình không khai `accessory`, danh sách rỗng; gói L0 khai đủ sáu mươi món có tờ; đeo cùng mũ và áo choàng thì đủ cả ba lớp tùy chọn", () => {
    for (const v of [0, 61, 99, -1, 2.5, NaN])
      expect(layerFilesOf(spec({ accessory: v }), withAcc), String(v)).not.toHaveProperty(
        "accessory",
      );
    expect(AVATAR_ART_L0.accessory).toEqual(dai(1, 60));
    expect(layerFilesOf(spec({ accessory: 2 }), noAcc)).not.toHaveProperty("accessory");
    expect(
      layerFilesOf(spec({ accessory: 2 }), { ...AVATAR_ART_L0, accessory: [] }),
    ).not.toHaveProperty("accessory");
    expect(accessoryCodeOf(spec({ accessory: 5 }), withAcc)).toBe(5);
    expect(accessoryCodeOf(spec({ accessory: 5 }), noAcc)).toBe(0);
    const all = layerFilesOf(spec({ accessory: 1, hat: 2, cloak: 3 }), {
      ...withAcc,
      hat: [1, 2],
      cloak: [2, 3],
    });
    expect(Object.keys(all).sort()).toEqual([...LAYER_NAMES].sort());
  });

  it("khoá nhận dạng ĐỔI theo phụ kiện và KHÔNG đổi khi mã chưa có hình", () => {
    const k = (accessory: number, m = withAcc) => avatarLookKey(spec({ accessory }), m);
    expect(k(1)).not.toBe(k(2));
    expect(k(1)).not.toBe(k(0));
    expect(k(61)).toBe(k(0));
    expect(avatarLookKey(spec({ accessory: 2 }), noAcc)).toBe(avatarLookKey(spec({}), noAcc));
  });

  it("bảng nhuộm phụ kiện: RIÊNG theo mã (`ACCESSORY_COLORS`), KHÔNG theo màu pháp bào, KHÔNG theo `dyeA` / `dyeB`; không đeo phụ kiện có hình thì dùng bảng chung", () => {
    for (const code of dai(1, 60)) {
      const dyed = {
        ...spec({ dyeA: 4, dyeB: 6, accessory: code }),
        defaults: { main: 1, sub: 2 },
      };
      const p = layerPalettesOf(dyed, withAcc);
      const q = layerPalettesOf(spec({ accessory: code }), withAcc);
      expect(p.accessory, String(code)).not.toBe(p.outfit);
      expect(p.accessory!.main).toEqual(rampOf(ACCESSORY_COLORS[code]![0]));
      expect(p.accessory!.sub).toEqual(rampOf(ACCESSORY_COLORS[code]![1]));
      expect(q.accessory!.main).toEqual(p.accessory!.main);
      expect(p.body).toBe(p.outfit);
    }
    const none = layerPalettesOf(spec({ accessory: 2 }), noAcc);
    expect(none.accessory).toBe(none.outfit);
  });
});

// ---- Áo bào theo TÊN MÓN (#2378): tắt tới khi người dùng tick ----
describe("y phục theo tên món đang mặc (`outfitItems`)", () => {
  const AO = ITEMS.filter((i) => i.equip?.slot === "robe").map((i) => i.id);
  const BAT: AvatarArtManifest = { ...AVATAR_ART_L0, outfitItems: AO };
  const TAT: AvatarArtManifest = { ...AVATAR_ART_L0, outfitItems: [] };
  const mac = (
    robe: string,
    over: Partial<Look> = {},
    g: "nam" | "nu" = "nam",
  ): AvatarLookSpec => ({
    ...spec(over, g),
    defaults: robeDefaults(robe),
    bac: robeBacOf(robe),
    robe,
  });

  it("`OUTFIT_ITEM_COLORS` giống bảng màu trên trang duyệt (`AO_TB_MAU` + `AO_TB2_MAU`), đủ mọi áo bào của game", async () => {
    const [a, b] = await Promise.all(
      ["ao-trang-bi.mjs", "ao-trang-bi-2.mjs"].map(
        (f) =>
          import(
            fileURLToPath(new URL(`../../../scripts/avatar/${f}`, import.meta.url))
          ) as Promise<Record<string, Record<string, number[]>>>,
      ),
    );
    expect(OUTFIT_ITEM_COLORS).toEqual({ ...a!.AO_TB_MAU, ...b!.AO_TB2_MAU });
    expect(Object.keys(OUTFIT_ITEM_COLORS).sort()).toEqual([...AO].sort());
  });

  it("CHƯA bật món nào: tệp, khoá và bảng nhuộm của MỌI áo bào y như khi không biết tên món (game không đổi)", () => {
    for (const m of [TAT, { ...AVATAR_ART_L0, outfitItems: undefined }])
      for (const g of ["nam", "nu"] as const)
        for (const id of AO) {
          const { robe: _, ...cu } = mac(id, {}, g);
          expect(layerFilesOf(mac(id, {}, g), m), id).toEqual(layerFilesOf(cu, m));
          expect(avatarLookKey(mac(id, {}, g), m), id).toBe(avatarLookKey(cu, m));
          expect(layerPalettesOf(mac(id, {}, g), m).outfit, id).toEqual(
            layerPalettesOf(cu, m).outfit,
          );
          expect(outfitFallbackOf(mac(id, {}, g), m)).toBeNull();
        }
  });

  it("bật rồi: mỗi áo một tờ + màu của món; chỉ đúng món đã bật đổi; nhuộm vẫn thắng màu món", () => {
    for (const id of AO) {
      expect(layerFilesOf(mac(id, {}, "nu"), BAT).outfit).toBe(`outfit-${id}-nu.png`);
      const [main, sub] = OUTFIT_ITEM_COLORS[id]!;
      const p = layerPalettesOf(mac(id), BAT).outfit!;
      expect([p.main, p.sub], id).toEqual([rampOf(main), rampOf(sub)]);
    }
    expect(new Set(AO.map((id) => avatarLookKey(mac(id), BAT))).size).toBe(AO.length);
    const mot = { ...AVATAR_ART_L0, outfitItems: ["xich_lan_bao"] };
    expect(layerFilesOf(mac("xich_lan_bao"), mot).outfit).toBe("outfit-xich_lan_bao-nam.png");
    expect(layerFilesOf(mac("tho_nhung_bao"), mot).outfit).toBe("outfit-dao_bao-nam.png");
    const nhuom = layerPalettesOf(mac("xich_lan_bao", { dyeA: 1 }), mot).outfit!;
    expect(nhuom.main).not.toEqual(rampOf(OUTFIT_ITEM_COLORS.xich_lan_bao![0]));
  });

  it("y phục ngoại trang thắng áo theo tên món (cả tờ lẫn màu)", () => {
    const s = mac("xich_lan_bao", { outfit: 4 });
    expect(layerFilesOf(s, BAT).outfit).toBe("outfit-4-nam.png");
    expect(layerPalettesOf(s, BAT).outfit!.main).toEqual(rampOf(OUTFIT_COLORS[4]![0]));
    expect(outfitFallbackOf(s, BAT)).toBeNull();
  });

  it("id rác, khoá prototype, món không phải áo bào: không ném, về bộ theo bậc kể cả khi danh sách khai bậy", () => {
    const bay = ["constructor", "__proto__", "lang_nha_kiem", "khong_co", ""];
    const m = { ...AVATAR_ART_L0, outfitItems: bay };
    for (const id of [...bay, 7 as unknown as string, null as unknown as string])
      expect(layerFilesOf({ ...spec(), bac: 0, robe: id }, m).outfit, String(id)).toBe(
        "outfit-vai_tho-nam.png",
      );
  });
});
