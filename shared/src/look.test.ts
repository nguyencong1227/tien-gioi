// Ngoại hình theo lớp (mục 81, docs/THIET_KE_NGOAI_HINH.md mục 5.1): chuỗi công khai, `defaultLook`, `displayLook`, `sanitizeLook`.
// Giá trị từ client / tệp lưu là KHÔNG TIN: không hàm nào ném lỗi, ô sai thì giữ giá trị hiện có.
import { describe, expect, it } from "vitest";
import {
  CODE_LOOK_KEYS,
  COSMETICS,
  DYE_COLOR_COUNT,
  LOOK_KEYS,
  LOOK_MODE_KEYS,
  LOOK_PALETTE_MAX,
  LOOK_STR_MAX,
  PALETTE_LOOK_KEYS,
  SKIN_TONE_COUNT,
  decodeLook,
  defaultLook,
  displayLook,
  encodeLook,
  newLook,
  sanitizeLook,
  type CosmeticDef,
  type Gender,
  type Look,
  type LookMode,
} from "./index";

/** Bảng thử: đủ mọi nguồn, giới, và mục đã gỡ. */
const TABLE: readonly CosmeticDef[] = [
  {
    id: "face_a",
    slot: "face",
    code: 1,
    name: "Mặt A",
    desc: "Mặt khởi đầu A.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "face_nu",
    slot: "face",
    code: 2,
    name: "Mặt nữ",
    desc: "Mặt khởi đầu riêng nữ.",
    for: "nu",
    source: { kind: "start" },
  },
  {
    id: "face_shop",
    slot: "face",
    code: 3,
    name: "Mặt bán",
    desc: "Mặt bán ở tiệm.",
    for: "chung",
    source: { kind: "shop", price: 500 },
  },
  {
    id: "hair_a",
    slot: "hair",
    code: 1,
    name: "Tóc A",
    desc: "Tóc khởi đầu A.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "hair_nam",
    slot: "hair",
    code: 2,
    name: "Tóc nam",
    desc: "Tóc khởi đầu riêng nam.",
    for: "nam",
    source: { kind: "start" },
  },
  {
    id: "outfit_start",
    slot: "outfit",
    code: 1,
    name: "Áo khởi đầu",
    desc: "Áo ai cũng có.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "outfit_shop",
    slot: "outfit",
    code: 2,
    name: "Áo bán",
    desc: "Áo bán ở tiệm.",
    for: "chung",
    source: { kind: "shop", price: 900 },
  },
  {
    id: "outfit_nu",
    slot: "outfit",
    code: 3,
    name: "Váy nữ",
    desc: "Váy riêng nữ.",
    for: "nu",
    source: { kind: "shop", price: 900 },
  },
  {
    id: "outfit_gone",
    slot: "outfit",
    code: 4,
    name: "Áo đã gỡ",
    desc: "Áo không còn bán.",
    for: "chung",
    source: { kind: "shop", price: 900 },
    retired: true,
  },
  {
    id: "hat_ach",
    slot: "hat",
    code: 1,
    name: "Mũ thành tựu",
    desc: "Mũ của thành tựu.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_2" },
  },
];

const SHOP = new Set(["outfit_shop", "outfit_nu", "outfit_gone", "face_shop", "hat_ach"]);
const NONE = new Set<string>();

function ctx(
  mode: LookMode,
  over: Partial<{ gender: Gender; owned: ReadonlySet<string>; prev: Look }> = {},
) {
  const gender = over.gender ?? "nam";
  return {
    gender,
    owned: over.owned ?? NONE,
    prev: over.prev ?? defaultLook(gender, TABLE),
    mode,
    table: TABLE,
  };
}

describe("LOOK_KEYS", () => {
  it("không trùng; thứ tự khoá cứng (chuỗi công khai đã phát hành dựa vào đây, chỉ được thêm ở cuối)", () => {
    expect(new Set(LOOK_KEYS).size).toBe(LOOK_KEYS.length);
    expect(LOOK_KEYS).toEqual([
      "skin",
      "face",
      "eyeColor",
      "hair",
      "hairColor",
      "outfit",
      "legs",
      "boots",
      "hat",
      "cloak",
      "accessory",
      "weaponSkin",
      "dyeA",
      "dyeB",
      "mount",
    ]);
  });

  it("mỗi ô là ô bảng màu HOẶC ô mã, không ô nào là cả hai, không ô nào bị sót", () => {
    const all = [...PALETTE_LOOK_KEYS, ...CODE_LOOK_KEYS].sort();
    expect(all).toEqual([...LOOK_KEYS].sort());
    for (const k of PALETTE_LOOK_KEYS)
      expect((CODE_LOOK_KEYS as readonly string[]).includes(k)).toBe(false);
  });

  it("chế độ đổi: tạo = mọi ô; tiệm tóc = năm ô gốc (có da), không đụng ngoại trang; tủ đồ = năm ô gốc + mọi ô ngoại trang + nhuộm (A chốt 24/12, #2658)", () => {
    const ROOT = ["skin", "face", "eyeColor", "hair", "hairColor"] as const;
    expect(LOOK_MODE_KEYS.create).toEqual(LOOK_KEYS);
    expect([...LOOK_MODE_KEYS.salon]).toEqual([...ROOT]);
    expect(LOOK_MODE_KEYS.salon).not.toContain("outfit");
    for (const k of ROOT) expect(LOOK_MODE_KEYS.wear).toContain(k);
    // tủ đồ = MỌI ô (không còn ô nào chỉ có ở tạo nhân vật: giới tính không phải một ô của `Look`)
    expect([...LOOK_MODE_KEYS.wear].sort()).toEqual([...LOOK_KEYS].sort());
    // tủ đồ gồm trọn bộ của tiệm tóc; không ô nào lặp trong một chế độ
    for (const k of LOOK_MODE_KEYS.salon) expect(LOOK_MODE_KEYS.wear).toContain(k);
    for (const m of ["create", "salon", "wear"] as const)
      expect(new Set(LOOK_MODE_KEYS[m]).size).toBe(LOOK_MODE_KEYS[m].length);
  });
});

describe("defaultLook (bảng thật)", () => {
  it("mỗi giới có mặt và tóc khởi đầu thật, ô ngoại trang trống, màu đầu bảng", () => {
    for (const g of ["nam", "nu"] as const) {
      const l = defaultLook(g);
      expect(l.face).toBeGreaterThan(0);
      expect(l.hair).toBeGreaterThan(0);
      for (const k of [
        "skin",
        "eyeColor",
        "hairColor",
        "outfit",
        "legs",
        "boots",
        "hat",
        "cloak",
        "accessory",
        "weaponSkin",
        "dyeA",
        "dyeB",
      ] as const)
        expect(l[k]).toBe(0);
      // bộ khởi đầu của chính bảng thật phải qua `sanitizeLook` lúc tạo (không bị coi là sai)
      expect(sanitizeLook(l, { gender: g, owned: NONE, prev: l, mode: "create" })).toEqual(l);
    }
  });

  it("theo giới trong bảng thử: mặt / tóc mã nhỏ nhất dùng được cho giới đó", () => {
    expect(defaultLook("nam", TABLE)).toMatchObject({ face: 1, hair: 1 });
    // nữ: mặt 1 (chung) vẫn nhỏ hơn mặt 2 (riêng nữ); tóc 2 là riêng nam nên nữ chỉ có tóc 1
    expect(defaultLook("nu", TABLE)).toMatchObject({ face: 1, hair: 1 });
  });

  it("bảng không có mục khởi đầu thì mã 0 (bộ kiểm dữ liệu báo, không ném lỗi)", () => {
    expect(defaultLook("nam", [])).toMatchObject({ face: 0, hair: 0 });
  });
});

describe("newLook (chỉ nhân vật tạo mới, #3985)", () => {
  const thay = (code: number, slot: string, over: Partial<CosmeticDef>) =>
    COSMETICS.map((d) => (d.slot === slot && d.code === code ? { ...d, ...over } : d));

  it("nam = defaultLook; nữ = tóc 11 + mặt 4, các ô khác như defaultLook", () => {
    expect(newLook("nam")).toEqual(defaultLook("nam"));
    expect(newLook("nu")).toEqual({ ...defaultLook("nu"), hair: 11, face: 4 });
    expect(newLook()).toEqual(newLook("nam"));
  });

  it("hai giới mới tạo khác cả tóc lẫn mặt", () => {
    expect(newLook("nu").hair).not.toBe(newLook("nam").hair);
    expect(newLook("nu").face).not.toBe(newLook("nam").face);
  });

  it("qua được luật tạo nhân vật: gửi bộ này lên từ defaultLook thì nhận nguyên", () => {
    for (const gender of ["nam", "nu"] as const)
      expect(
        sanitizeLook(encodeLook(newLook(gender)), {
          gender,
          owned: new Set(),
          prev: defaultLook(gender),
          mode: "create",
        }),
      ).toEqual(newLook(gender));
  });

  it("mã không còn là mục khởi đầu dùng được (gỡ, đổi nguồn, sai giới, vắng) thì riêng ô đó về defaultLook", () => {
    const cu = defaultLook("nu").hair;
    for (const over of [
      { retired: true },
      { source: { kind: "shop", price: 10 } },
      { for: "nam" },
    ] as const)
      expect(newLook("nu", thay(11, "hair", over))).toEqual({ ...newLook("nu"), hair: cu });
    const vang = COSMETICS.filter((d) => !(d.slot === "face" && d.code === 4));
    expect(newLook("nu", vang)).toEqual({ ...newLook("nu"), face: defaultLook("nu").face });
  });

  it("hồ sơ cũ KHÔNG đổi hình: không có look / look rác / thiếu ô vẫn ra mặt 1 + tóc 1", () => {
    for (const gender of ["nam", "nu"] as const) {
      expect(defaultLook(gender)).toMatchObject({ face: 1, hair: 1 });
      for (const s of [undefined, "", "!!"]) {
        expect(decodeLook(s, gender)).toEqual(defaultLook(gender));
        expect(displayLook(s, gender)).toEqual(defaultLook(gender));
      }
      expect(decodeLook("3", gender)).toEqual({ ...defaultLook(gender), skin: 3 });
    }
  });
});

describe("encodeLook / decodeLook", () => {
  it("vòng khứ hồi, số hệ 36 nối bằng '.', đúng thứ tự LOOK_KEYS", () => {
    const l: Look = {
      ...defaultLook("nu", TABLE),
      skin: 7,
      hairColor: 11,
      outfit: 35,
      hat: 36,
      dyeA: 16,
      weaponSkin: 4095,
    };
    const s = encodeLook(l);
    expect(s.split(".")).toHaveLength(LOOK_KEYS.length);
    expect(s.split(".")[0]).toBe("7"); // skin đứng đầu
    expect(s.split(".")[5]).toBe("z"); // outfit 35 = "z"
    expect(s.split(".")[8]).toBe("10"); // hat 36 = "10"
    expect(decodeLook(s, "nu", TABLE)).toEqual(l);
    expect(s.length).toBeLessThanOrEqual(LOOK_STR_MAX);
  });

  it("mỗi ô tối đa 3 ký tự dù giá trị khổng lồ (không bao giờ vượt trần của chuỗi công khai)", () => {
    const huge = {
      ...defaultLook("nam", TABLE),
      hat: 1e9,
      skin: 2 ** 40,
      dyeA: Number.MAX_SAFE_INTEGER,
    } as Look;
    for (const part of encodeLook(huge).split(".")) expect(part.length).toBeLessThanOrEqual(3);
  });

  it("chuỗi ngắn nhất / dài nhất đều nằm trong LOOK_STR_MAX", () => {
    const max = Object.fromEntries(LOOK_KEYS.map((k) => [k, 46655])) as Look;
    expect(encodeLook(max).length).toBeLessThanOrEqual(LOOK_STR_MAX);
  });

  it("encode coi giá trị không phải số nguyên >= 0 là 0 (không ném lỗi)", () => {
    const bad = {
      ...defaultLook("nam", TABLE),
      skin: -3,
      eyeColor: 1.5,
      hairColor: NaN,
      dyeA: Infinity,
    } as Look;
    expect(encodeLook(bad).split(".").slice(0, 5)).toEqual(["0", "1", "0", "1", "0"]);
  });

  const GARBAGE: unknown[] = [
    undefined,
    null,
    0,
    7,
    NaN,
    true,
    {},
    [],
    ["1"],
    "",
    "...",
    "x y",
    "A.B",
    "-1.-1",
    "1..2",
    "é",
    "constructor",
    "__proto__",
    "9".repeat(LOOK_STR_MAX + 1),
  ];
  it.each(GARBAGE.map((g, i) => [i, g] as const))(
    "rác #%i: về bộ khởi đầu, không ném lỗi",
    (_i, g) => {
      expect(() => decodeLook(g, "nam", TABLE)).not.toThrow();
      const out = decodeLook(g, "nam", TABLE);
      // chuỗi toàn rác / sai kiểu: giống bộ khởi đầu (ô nào đọc được thì có thể khác, nên chỉ kiểm các ca không có phần đọc được)
      if (typeof g !== "string" || g === "" || g.length > LOOK_STR_MAX || /^[.\s]*$/.test(g))
        expect(out).toEqual(defaultLook("nam", TABLE));
      for (const k of LOOK_KEYS) expect(Number.isInteger(out[k]) && out[k] >= 0).toBe(true);
    },
  );

  it("chuỗi dài quá LOOK_STR_MAX bị bác cả chuỗi (chặn chuỗi khổng lồ), dù các ô đầu đọc được", () => {
    const def = defaultLook("nam", TABLE);
    const okLen = encodeLook({ ...def, skin: 5 }) + ".1".repeat(20);
    expect(okLen.length).toBeLessThanOrEqual(LOOK_STR_MAX);
    expect(decodeLook(okLen, "nam", TABLE).skin).toBe(5); // vừa trần: đọc bình thường, phần thừa bị bỏ
    const tooLong = encodeLook({ ...def, skin: 5 }) + ".1".repeat(60);
    expect(tooLong.length).toBeGreaterThan(LOOK_STR_MAX);
    expect(decodeLook(tooLong, "nam", TABLE)).toEqual(def);
    // `sanitizeLook` cũng bác: không ô nào đổi
    expect(
      sanitizeLook(tooLong, {
        gender: "nam",
        owned: new Set(),
        prev: def,
        mode: "create",
        table: TABLE,
      }),
    ).toEqual(def);
  });

  it("thiếu ô cuối (bản cũ) lấy giá trị khởi đầu của ô; thừa ô (bản mới) bị bỏ", () => {
    const def = defaultLook("nam", TABLE);
    const short = decodeLook("3.2.1.2", "nam", TABLE); // chỉ 4 ô đầu
    expect(short).toMatchObject({ skin: 3, face: 2, eyeColor: 1, hair: 2 });
    expect(short.outfit).toBe(def.outfit);
    const long = decodeLook(encodeLook(def) + ".5.6.7", "nam", TABLE);
    expect(long).toEqual(def);
  });

  it("một ô hỏng chỉ làm hỏng ô đó (về giá trị khởi đầu của ô), các ô khác giữ", () => {
    const parts = encodeLook({ ...defaultLook("nam", TABLE), skin: 5, hairColor: 9 }).split(".");
    parts[3] = "ZZ"; // hair hỏng (chữ hoa)
    const out = decodeLook(parts.join("."), "nam", TABLE);
    expect(out.skin).toBe(5);
    expect(out.hairColor).toBe(9);
    expect(out.hair).toBe(defaultLook("nam", TABLE).hair);
  });
});

describe("displayLook (client vẽ người bất kỳ)", () => {
  it("màu ngoài bảng -> 0; mã lạ -> 0, riêng mặt / tóc -> khởi đầu; không kiểm sở hữu / hợp giới", () => {
    const s = encodeLook({
      ...defaultLook("nam", TABLE),
      skin: 99,
      outfit: 777,
      hat: 1,
      face: 3,
      hair: 999,
      dyeB: DYE_COLOR_COUNT + 1,
    });
    const l = displayLook(s, "nam", TABLE);
    expect(l.skin).toBe(0);
    expect(l.outfit).toBe(0);
    expect(l.hat).toBe(1); // mục có thật (thành tựu): người khác đã đeo hợp lệ rồi, client không kiểm
    expect(l.face).toBe(3); // mặt bán ở tiệm: client không kiểm sở hữu
    expect(l.hair).toBe(defaultLook("nam", TABLE).hair);
    expect(l.dyeB).toBe(0);
  });

  it("chuỗi trống / máy chủ cũ không gửi look -> bộ khởi đầu của giới", () => {
    expect(displayLook("", "nu", TABLE)).toEqual(defaultLook("nu", TABLE));
    expect(displayLook(undefined, "nu", TABLE)).toEqual(defaultLook("nu", TABLE));
  });

  it("mặt / tóc bằng 0 (không hợp lệ cho ô gốc) cũng được thay bằng khởi đầu", () => {
    const l = displayLook(
      encodeLook({ ...defaultLook("nam", TABLE), face: 0, hair: 0 }),
      "nam",
      TABLE,
    );
    expect(l.face).toBe(1);
    expect(l.hair).toBe(1);
  });
});

describe("sanitizeLook: chế độ tủ đồ (wear)", () => {
  const prev = defaultLook("nam", TABLE);

  it("mục khởi đầu thì nhận; mục bán CHƯA sở hữu thì giữ giá trị cũ; có trong kho thì nhận", () => {
    expect(sanitizeLook({ outfit: 1 }, ctx("wear")).outfit).toBe(1);
    expect(sanitizeLook({ outfit: 2 }, ctx("wear")).outfit).toBe(prev.outfit); // chưa sở hữu
    expect(sanitizeLook({ outfit: 2 }, ctx("wear", { owned: SHOP })).outfit).toBe(2);
    expect(sanitizeLook({ hat: 1 }, ctx("wear", { owned: new Set(["hat_ach"]) })).hat).toBe(1);
    expect(sanitizeLook({ hat: 1 }, ctx("wear")).hat).toBe(0);
  });

  it("sai giới: váy nữ không mặc được ở thân nam, mặc được ở thân nữ", () => {
    expect(sanitizeLook({ outfit: 3 }, ctx("wear", { owned: SHOP })).outfit).toBe(0);
    expect(sanitizeLook({ outfit: 3 }, ctx("wear", { gender: "nu", owned: SHOP })).outfit).toBe(3);
  });

  it("mục đã gỡ: không nhận mới kể cả khi có trong kho, nhưng ai ĐANG đeo thì vẫn giữ", () => {
    expect(sanitizeLook({ outfit: 4 }, ctx("wear", { owned: SHOP })).outfit).toBe(0);
    const wearing = { ...prev, outfit: 4 };
    expect(sanitizeLook({ outfit: 4, hat: 0 }, ctx("wear", { prev: wearing })).outfit).toBe(4);
    // gỡ ra rồi thì không mặc lại được
    const off = sanitizeLook({ outfit: 0 }, ctx("wear", { prev: wearing }));
    expect(off.outfit).toBe(0);
    expect(sanitizeLook({ outfit: 4 }, ctx("wear", { prev: off, owned: SHOP })).outfit).toBe(0);
  });

  it("0 là hợp lệ ở ô ngoại trang (gỡ đồ), nhưng KHÔNG ở mặt / tóc", () => {
    const worn = { ...prev, outfit: 1 };
    expect(sanitizeLook({ outfit: 0 }, ctx("wear", { prev: worn })).outfit).toBe(0);
    expect(sanitizeLook({ face: 0, hair: 0 }, ctx("create")).face).toBe(1); // 0 bị bác, giữ ô cũ
    expect(sanitizeLook({ face: 0, hair: 0 }, ctx("create")).hair).toBe(1);
  });

  it("màu da: đủ 12 tông (8..11 người dùng duyệt 25/12), tạo nhân vật và người khác nhìn đều giữ; tông 12 trở đi thì không", () => {
    expect(SKIN_TONE_COUNT).toBe(12);
    for (let skin = 0; skin < 12; skin++) {
      expect(sanitizeLook({ skin }, ctx("create")).skin, `${skin}`).toBe(skin);
      const l = { ...defaultLook("nu", TABLE), skin };
      expect(displayLook(encodeLook(l), "nu", TABLE).skin, `${skin}`).toBe(skin);
    }
    expect(sanitizeLook({ skin: 12 }, ctx("create")).skin).toBe(defaultLook("nam", TABLE).skin);
    expect(displayLook(encodeLook({ ...defaultLook("nam", TABLE), skin: 12 }), "nam", TABLE).skin).toBe(0); // prettier-ignore
  });

  it("tủ đồ đổi được da / mặt / mắt / tóc / màu tóc (ô gốc, #2658): bảng màu theo khoảng, ô mã theo sở hữu + hợp giới", () => {
    const out = sanitizeLook(
      { skin: 5, face: 3, eyeColor: 4, hair: 1, hairColor: 6, outfit: 1 },
      ctx("wear", { owned: SHOP }),
    );
    expect(out).toEqual({
      ...prev,
      skin: 5,
      face: 3,
      eyeColor: 4,
      hair: 1,
      hairColor: 6,
      outfit: 1,
    });
    // mặt bán chưa mua thì bị bác (như ở tiệm tóc); ô bảng màu ngoài khoảng bị bác
    const bad = sanitizeLook({ skin: SKIN_TONE_COUNT, face: 3, hairColor: -1 }, ctx("wear"));
    expect(bad).toEqual(prev);
    // mặt / tóc không có "0": gửi 0 thì giữ giá trị hiện có
    expect(sanitizeLook({ face: 0, hair: 0 }, ctx("wear"))).toEqual(prev);
  });

  it("màu nhuộm: 0..16 nhận, 17 trở lên / âm / lẻ bị bác", () => {
    expect(sanitizeLook({ dyeA: 16, dyeB: 1 }, ctx("wear"))).toMatchObject({ dyeA: 16, dyeB: 1 });
    for (const bad of [17, 99, -1, 1.5, NaN, Infinity, "3", null]) {
      const out = sanitizeLook({ dyeA: bad }, ctx("wear"));
      expect(out.dyeA).toBe(0);
    }
    expect(LOOK_PALETTE_MAX.dyeA).toBe(DYE_COLOR_COUNT);
  });
});

describe("sanitizeLook: chế độ tiệm tóc (salon) và tạo nhân vật (create)", () => {
  it("tiệm tóc đổi da / mặt / mắt / tóc / màu tóc (mục có sở hữu), KHÔNG đổi ngoại trang", () => {
    const out = sanitizeLook(
      { skin: 6, face: 3, eyeColor: 5, hair: 1, hairColor: 8, outfit: 1 },
      ctx("salon", { owned: SHOP }),
    );
    expect(out).toMatchObject({ skin: 6, face: 3, eyeColor: 5, hairColor: 8, outfit: 0 });
    // mặt bán chưa mua thì bị bác
    expect(sanitizeLook({ face: 3 }, ctx("salon")).face).toBe(1);
  });

  it("tạo nhân vật: đổi được MỌI ô (kể cả da) nhưng CHỈ mục khởi đầu, mục bán / thành tựu bị bác dù có trong kho", () => {
    const out = sanitizeLook(
      { skin: 6, face: 2, hair: 1, outfit: 1, hairColor: 3, dyeA: 4 },
      ctx("create", { gender: "nu", owned: SHOP }),
    );
    expect(out).toMatchObject({ skin: 6, face: 2, hair: 1, outfit: 1, hairColor: 3, dyeA: 4 });
    expect(
      sanitizeLook({ face: 3, outfit: 2, hat: 1 }, ctx("create", { owned: SHOP })),
    ).toMatchObject({ face: 1, outfit: 0, hat: 0 });
    // mặt riêng nữ không chọn được ở thân nam
    expect(sanitizeLook({ face: 2 }, ctx("create")).face).toBe(1);
    // tóc riêng nam không chọn được ở thân nữ
    expect(sanitizeLook({ hair: 2 }, ctx("create", { gender: "nu" })).hair).toBe(1);
  });

  it("tạo nhân vật: mục khởi đầu ĐÃ GỠ không chọn mới được (mã vẫn chiếm chỗ, không ai nhận thêm)", () => {
    const old: CosmeticDef = {
      id: "face_old",
      slot: "face",
      code: 4,
      name: "Mặt cũ",
      desc: "Mặt khởi đầu đã gỡ.",
      for: "chung",
      source: { kind: "start" },
      retired: true,
    };
    const table = [...TABLE, old];
    const prev = defaultLook("nam", table);
    expect(
      sanitizeLook({ face: 4 }, { gender: "nam", owned: NONE, prev, mode: "create", table }).face,
    ).toBe(prev.face);
    // người ĐANG đeo mặt đã gỡ (hồ sơ cũ) vẫn giữ được khi đổi ô khác
    const wearing = { ...prev, face: 4 };
    expect(
      sanitizeLook(
        { skin: 3 },
        { gender: "nam", owned: NONE, prev: wearing, mode: "create", table },
      ),
    ).toMatchObject({ face: 4, skin: 3 });
  });

  it("chuỗi công khai cũng được nhận như đối tượng", () => {
    const want = { ...defaultLook("nam", TABLE), skin: 4, outfit: 1 };
    expect(sanitizeLook(encodeLook(want), ctx("create"))).toEqual(want);
  });
});

describe("sanitizeLook: mặt và tóc luôn dùng được", () => {
  it("prev hỏng có sẵn mặt / tóc = 0 thì kết quả được kéo về khởi đầu ở MỌI chế độ, kể cả khi yêu cầu rác", () => {
    const broken = { ...defaultLook("nam", TABLE), face: 0, hair: 0 };
    for (const mode of ["create", "salon", "wear"] as const) {
      for (const raw of [undefined, "", {}, { outfit: 1 }]) {
        const out = sanitizeLook(raw, {
          gender: "nam",
          owned: NONE,
          prev: broken,
          mode,
          table: TABLE,
        });
        expect(out.face, `${mode}`).toBe(1);
        expect(out.hair, `${mode}`).toBe(1);
      }
    }
  });
  it("bảng không có mục khởi đầu thì giữ 0 (bộ kiểm dữ liệu báo, không ném lỗi)", () => {
    const out = sanitizeLook(
      {},
      { gender: "nam", owned: NONE, prev: defaultLook("nam", []), mode: "wear", table: [] },
    );
    expect(out.face).toBe(0);
  });
});

describe("sanitizeLook: giá trị ĐỘC (không tin client)", () => {
  const MODES: LookMode[] = ["create", "salon", "wear"];
  const prev = { ...defaultLook("nam", TABLE), outfit: 1, skin: 2 };
  const HOSTILE: unknown[] = [
    undefined,
    null,
    0,
    1,
    NaN,
    true,
    [],
    [1, 2, 3],
    "constructor",
    "__proto__",
    "toString",
    "",
    ".",
    "..",
    "x".repeat(5000),
    "-1.-1.-1",
    "999.999.999.999.999.999.999.999.999.999.999.999.999.999",
    "zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz",
    {},
    { outfit: -1 },
    { outfit: 1.5 },
    { outfit: NaN },
    { outfit: Infinity },
    { outfit: "1" },
    { outfit: null },
    { outfit: [1] },
    { outfit: { valueOf: () => 1 } },
    { outfit: 99999 },
    { outfit: 2 ** 53 },
    { skin: 2 ** 31 },
    { hat: 1e9 },
    { constructor: 1, __proto__: { outfit: 2 }, toString: 5 },
    JSON.parse('{"__proto__": {"outfit": 2}}'),
    Object.create({ outfit: 2 }),
  ];

  it.each(MODES)(
    "chế độ %s: mọi giá trị độc đều không ném lỗi và không đổi ngoại hình ngoài ô hợp lệ",
    (mode) => {
      HOSTILE.forEach((h, i) => {
        let out!: Look;
        expect(
          () => (out = sanitizeLook(h, { gender: "nam", owned: NONE, prev, mode, table: TABLE })),
          `độc #${i}`,
        ).not.toThrow();
        for (const k of LOOK_KEYS) {
          expect(Number.isInteger(out[k]) && out[k] >= 0, `${mode} độc #${i} -> ${k}`).toBe(true);
          // chỉ có mục khởi đầu của bảng thử mới có thể xuất hiện ở ô mã; da / màu thì trong khoảng
          if (k === "skin") expect(out.skin).toBeLessThanOrEqual(LOOK_PALETTE_MAX.skin);
        }
        // ngoài ô thuộc chế độ: luôn nguyên vẹn
        for (const k of LOOK_KEYS)
          if (!LOOK_MODE_KEYS[mode].includes(k)) expect(out[k]).toBe(prev[k]);
      });
    },
  );

  it("thuộc tính thừa hưởng (prototype) không được tính như thuộc tính riêng", () => {
    expect(sanitizeLook(Object.create({ outfit: 1 }), ctx("wear")).outfit).toBe(0);
    expect(sanitizeLook(JSON.parse('{"__proto__": {"outfit": 1}}'), ctx("wear")).outfit).toBe(0);
  });

  it("chế độ lạ -> không đổi gì", () => {
    const out = sanitizeLook(
      { outfit: 1, skin: 3 },
      { gender: "nam", owned: NONE, prev, mode: "constructor" as LookMode, table: TABLE },
    );
    expect(out).toEqual(prev);
    expect(sanitizeLook({ outfit: 1 }, { ...ctx("wear"), mode: "__proto__" as LookMode })).toEqual(
      defaultLook("nam", TABLE),
    );
  });

  it("không sửa `prev`, và `prev` hỏng (tệp lưu sửa tay) cũng được làm sạch kiểu số", () => {
    const frozen = Object.freeze({ ...prev });
    expect(() =>
      sanitizeLook(
        { outfit: 1 },
        { gender: "nam", owned: NONE, prev: frozen, mode: "wear", table: TABLE },
      ),
    ).not.toThrow();
    expect(frozen).toEqual(prev);
    const broken = { ...prev, skin: NaN, outfit: -4, hat: "x", dyeA: 1.5 } as unknown as Look;
    const out = sanitizeLook(
      {},
      { gender: "nam", owned: NONE, prev: broken, mode: "wear", table: TABLE },
    );
    for (const k of LOOK_KEYS) expect(Number.isInteger(out[k]) && out[k] >= 0).toBe(true);
    expect(out.face).toBe(prev.face);
  });
});

describe("bảng thật", () => {
  it("mọi mục khởi đầu của bảng thật đều qua chế độ tạo nhân vật cho giới của nó", () => {
    for (const d of COSMETICS) {
      if (d.source.kind !== "start") continue;
      for (const g of ["nam", "nu"] as const) {
        if (d.for !== "chung" && d.for !== g) continue;
        const out = sanitizeLook(
          { [d.slot]: d.code },
          { gender: g, owned: NONE, prev: defaultLook(g), mode: "create" },
        );
        expect(out[d.slot], d.id).toBe(d.code);
      }
    }
  });
});
