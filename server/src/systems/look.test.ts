// Ngoại hình theo lớp + kho ngoại trang ở máy chủ (mục 81, docs/THIET_KE_NGOAI_HINH.md mục 5.2): làm sạch, `lookSet`, cổng cấp `grantCosmetic`.
import { describe, expect, it } from "vitest";
import {
  LOOK_SALON_FEE,
  defaultLook,
  encodeLook,
  newSoul,
  type CosmeticDef,
  type Look,
  type Soul,
} from "@tien-gioi/shared";
import { addPlayer, makeWorld } from "./test-helpers";
import {
  applyLook,
  currentLook,
  grantCosmetic,
  loadLook,
  lookSet,
  ownedOf,
  sendWardrobe,
  wardrobeMsgOf,
} from "./look";

/** Bảng thử: mặt / tóc khởi đầu, áo khởi đầu, áo bán, váy riêng nữ, mũ thành tựu. */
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
    id: "face_b",
    slot: "face",
    code: 2,
    name: "Mặt B",
    desc: "Mặt bán ở tiệm.",
    for: "chung",
    source: { kind: "shop", price: 300 },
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
    id: "outfit_a",
    slot: "outfit",
    code: 1,
    name: "Áo A",
    desc: "Áo khởi đầu A.",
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
    id: "hat_ach",
    slot: "hat",
    code: 1,
    name: "Mũ thành tựu",
    desc: "Mũ của thành tựu.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_2" },
  },
];

/** Thế giới thử dùng bảng thử + một người chơi tên "a". */
function setup(gender: "nam" | "nu" = "nam") {
  const t = makeWorld();
  t.w.cosmetics = TABLE;
  const { p, c } = addPlayer(t.w, "a");
  c.save = { ...c.save, gender };
  p.look = encodeLook(defaultLook(gender, TABLE));
  return { ...t, p, c };
}

/** Kho chân linh trong bộ nhớ (đủ cho `grantCosmetic`: `update` đọc - sửa - ghi). */
function memorySouls(c: { soul: Soul }) {
  let cur = c.soul;
  let writes = 0;
  return {
    get writes() {
      return writes;
    },
    update: async (_id: string, fn: (s: Soul) => Soul) => {
      cur = fn(cur);
      writes++;
      return cur;
    },
  };
}

describe("loadLook (hồ sơ KHÔNG tin)", () => {
  const owned = new Set<string>();

  it("hồ sơ cũ không có look -> bộ khởi đầu của giới", () => {
    expect(loadLook({}, owned, TABLE)).toEqual(defaultLook("nam", TABLE));
    expect(loadLook({ gender: "nu" }, owned, TABLE)).toEqual(defaultLook("nu", TABLE));
  });

  it("look hợp lệ (mục khởi đầu, màu trong bảng) được giữ", () => {
    const want: Look = { ...defaultLook("nam", TABLE), skin: 5, hairColor: 9, outfit: 1, dyeA: 4 };
    expect(loadLook({ look: encodeLook(want) }, owned, TABLE)).toEqual(want);
  });

  it("mục MUA nhưng CHƯA sở hữu bị gạt về mặc định dù tệp lưu ghi có (không ai tự thêm đồ bằng cách sửa tệp)", () => {
    const hacked: Look = { ...defaultLook("nam", TABLE), outfit: 2, hat: 1, face: 2 };
    const out = loadLook({ look: encodeLook(hacked) }, owned, TABLE);
    expect(out.outfit).toBe(0);
    expect(out.hat).toBe(0);
    expect(out.face).toBe(1); // mặt bán chưa mua -> mặt khởi đầu
  });

  it("có trong kho thì giữ: mặt / tóc (tiệm tóc) VÀ ngoại trang (tủ đồ)", () => {
    const own = new Set(["outfit_shop", "face_b", "hat_ach"]);
    const want: Look = { ...defaultLook("nam", TABLE), outfit: 2, hat: 1, face: 2 };
    expect(loadLook({ look: encodeLook(want) }, own, TABLE)).toEqual(want);
  });

  it("sai giới: váy nữ ở hồ sơ nam bị gạt, ở hồ sơ nữ được giữ", () => {
    const own = new Set(["outfit_nu"]);
    const l = { ...defaultLook("nam", TABLE), outfit: 3 };
    expect(loadLook({ gender: "nam", look: encodeLook(l) }, own, TABLE).outfit).toBe(0);
    expect(loadLook({ gender: "nu", look: encodeLook(l) }, own, TABLE).outfit).toBe(3);
  });

  it("rác không ném lỗi: chuỗi hỏng, sai kiểu, giới lạ", () => {
    for (const look of [
      undefined,
      null,
      7,
      {},
      [],
      "",
      "x",
      "....",
      "zzzz.zzzz",
      "constructor",
      "9".repeat(500),
    ])
      for (const gender of [undefined, "nam", "nu", "constructor", 5, null]) {
        expect(() => loadLook({ look, gender }, owned, TABLE)).not.toThrow();
        const out = loadLook({ look, gender }, owned, TABLE);
        expect(out.face).toBeGreaterThan(0);
        expect(out.hair).toBeGreaterThan(0);
      }
  });
});

describe("lookSet", () => {
  it("đổi sang áo khởi đầu: state công khai + hồ sơ đổi, gửi lại kho, lưu ngay", () => {
    const { w, p, c, wardrobes } = setup();
    let saved = 0;
    w.onSaveNow = async () => {
      saved++;
      return true;
    };
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 1 }) });
    expect(currentLook(w, "a")?.outfit).toBe(1);
    expect(p.look).toBe(encodeLook({ ...defaultLook("nam", TABLE), outfit: 1 }));
    expect(c.save.look).toBe(p.look);
    expect(saved).toBe(1);
    expect(wardrobes).toHaveLength(1);
    expect(wardrobes[0].msg).toEqual({ owned: [], salonFree: true, salonFee: LOOK_SALON_FEE });
  });

  it("mục bán CHƯA sở hữu: giữ ngoại hình cũ, không lưu, vẫn gửi lại kho", () => {
    const { w, p, c, wardrobes } = setup();
    let saved = 0;
    w.onSaveNow = async () => {
      saved++;
      return true;
    };
    const before = p.look;
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 2, hat: 1 }) });
    expect(p.look).toBe(before);
    expect(c.save.look).toBeUndefined();
    expect(saved).toBe(0);
    expect(wardrobes).toHaveLength(1);
  });

  it("có trong kho thì mặc được; váy nữ ở thân nam thì không", () => {
    const { w, p, c } = setup();
    c.soul = { ...c.soul, wardrobe: { owned: ["outfit_shop", "outfit_nu"] } };
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 2 }) });
    expect(currentLook(w, "a")?.outfit).toBe(2);
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 3 }) });
    expect(currentLook(w, "a")?.outfit).toBe(2); // váy nữ bị bác: giữ áo đang mặc
    expect(p.look).toBe(c.save.look);
  });

  it("tủ đồ KHÔNG đổi được ô gốc (da, mặt, tóc, màu tóc, mắt)", () => {
    const { w, p } = setup();
    const before = p.look;
    lookSet(w, "a", {
      look: encodeLook({ ...defaultLook("nam", TABLE), skin: 6, eyeColor: 3, hairColor: 5 }),
    });
    expect(p.look).toBe(before);
  });

  it("nhuộm: màu trong khoảng thì nhận, ngoài khoảng bị bác", () => {
    const { w } = setup();
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), dyeA: 16, dyeB: 3 }) });
    expect(currentLook(w, "a")).toMatchObject({ dyeA: 16, dyeB: 3 });
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), dyeA: 17 }) });
    expect(currentLook(w, "a")?.dyeA).toBe(16);
  });

  it("không đổi gì thì không ghi hồ sơ, không lưu, không patch", () => {
    const { w, p } = setup();
    let saved = 0;
    w.onSaveNow = async () => {
      saved++;
      return true;
    };
    lookSet(w, "a", { look: p.look });
    expect(saved).toBe(0);
    expect(applyLook(w, "a", defaultLook("nam", TABLE))).toBe(false);
  });

  it("tin sai kiểu bị bỏ KHÔNG trả lời; người gục không đổi được và không nhận trả lời", () => {
    const { w, p, wardrobes } = setup();
    for (const bad of [
      undefined,
      null,
      5,
      "x",
      [],
      {},
      { look: 5 },
      { look: "" },
      { look: "x".repeat(5000) },
      { look: ["a"] },
    ])
      lookSet(w, "a", bad);
    expect(wardrobes).toHaveLength(0);
    p.dead = true;
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 1 }) });
    expect(wardrobes).toHaveLength(0);
    expect(p.look).toBe(encodeLook(defaultLook("nam", TABLE)));
    lookSet(w, "người_lạ", { look: p.look }); // không có trong phòng
    expect(wardrobes).toHaveLength(0);
  });

  it("ở Hoàng Tuyền (limbo) không đổi được", () => {
    const { w, p, c } = setup();
    c.limbo = {} as never;
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 1 }) });
    expect(p.look).toBe(encodeLook(defaultLook("nam", TABLE)));
  });

  it("giá trị độc: không ném lỗi, không bao giờ cho đồ chưa sở hữu", () => {
    const { w, p } = setup();
    const before = p.look;
    const evil = [
      "constructor",
      "__proto__",
      "9.9.9.9.9.9.9.9.9.9.9.9.9.9",
      "zzz.".repeat(14),
      "-1.-1",
      "0.0.0.0.0.0.0.0.0.0.0.0.0.0",
      "1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1",
    ];
    for (const look of evil) {
      expect(() => lookSet(w, "a", { look })).not.toThrow();
      const out = currentLook(w, "a")!;
      expect(out.outfit === 0 || out.outfit === 1).toBe(true); // chỉ áo khởi đầu hoặc trống
      expect(out.hat).toBe(0); // mũ thành tựu chưa sở hữu
    }
    expect(p.look === before || p.look.length > 0).toBe(true);
  });
});

describe("wardrobeMsgOf / sendWardrobe", () => {
  it("báo kho theo chân linh và còn lần miễn phí hay không", () => {
    const { w, c, wardrobes } = setup();
    c.soul = { ...c.soul, wardrobe: { owned: ["hat_ach"] } };
    expect(ownedOf(c)).toEqual(new Set(["hat_ach"]));
    expect(wardrobeMsgOf(c)).toEqual({
      owned: ["hat_ach"],
      salonFree: true,
      salonFee: LOOK_SALON_FEE,
    });
    c.save = { ...c.save, lookFreeUsed: true };
    sendWardrobe(w, "a");
    expect(wardrobes.at(-1)?.msg).toEqual({
      owned: ["hat_ach"],
      salonFree: false,
      salonFee: LOOK_SALON_FEE,
    });
    sendWardrobe(w, "không_có"); // người chơi không có: không gửi
    expect(wardrobes).toHaveLength(1);
  });
});

describe("grantCosmetic (cổng cấp duy nhất, idempotent)", () => {
  it("cấp mục mới: ghi chân linh, toast, kiểm toán, gửi kho", async () => {
    const { w, c, toasts, wardrobes } = setup();
    const audits: unknown[] = [];
    w.audit = (ev, fields) => void audits.push([ev, fields]);
    const souls = memorySouls(c);
    expect(await grantCosmetic(w, souls, "a", "hat_ach", "achievement:kiep_2")).toBe(true);
    expect(c.soul.wardrobe).toEqual({ owned: ["hat_ach"] });
    expect(toasts.some((t) => t.msg.text.includes("Mũ thành tựu"))).toBe(true);
    expect(wardrobes.at(-1)?.msg.owned).toEqual(["hat_ach"]);
    expect(audits).toEqual([
      ["cosmetic.grant", { name: "a", id: "hat_ach", via: "achievement:kiep_2" }],
    ]);
  });

  it("nhận hai lần = một: lần hai không toast, không kiểm toán, kho không đổi", async () => {
    const { w, c, toasts } = setup();
    let audits = 0;
    w.audit = () => void audits++;
    const souls = memorySouls(c);
    await grantCosmetic(w, souls, "a", "outfit_shop", "shop");
    const n = toasts.length;
    expect(await grantCosmetic(w, souls, "a", "outfit_shop", "shop")).toBe(false);
    expect(c.soul.wardrobe).toEqual({ owned: ["outfit_shop"] });
    expect(toasts).toHaveLength(n);
    expect(audits).toBe(1);
  });

  it("id lạ, mục khởi đầu, khoá prototype: không đổi gì, không ném lỗi", async () => {
    const { w, c } = setup();
    const souls = memorySouls(c);
    for (const id of ["khong_co", "outfit_a", "constructor", "__proto__", 5, null, undefined])
      expect(await grantCosmetic(w, souls, "a", id, "x")).toBe(false);
    expect(c.soul.wardrobe).toBeUndefined();
  });

  it("người chơi không có trong phòng -> false; kho chân linh ném lỗi -> false, không ném", async () => {
    const { w } = setup();
    expect(
      await grantCosmetic(w, memorySouls({ soul: newSoul("x", "t") }), "ai_do", "hat_ach", "x"),
    ).toBe(false);
    const failing = { update: async () => Promise.reject(new Error("kho hỏng")) };
    const orig = console.error;
    console.error = () => {};
    try {
      expect(await grantCosmetic(w, failing, "a", "hat_ach", "x")).toBe(false);
    } finally {
      console.error = orig;
    }
  });

  it("cấp xong thì mục đó mặc được (kho là nguồn sự thật của `lookSet`)", async () => {
    const { w, c } = setup();
    const souls = memorySouls(c);
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 2 }) });
    expect(currentLook(w, "a")?.outfit).toBe(0);
    await grantCosmetic(w, souls, "a", "outfit_shop", "shop");
    lookSet(w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 2 }) });
    expect(currentLook(w, "a")?.outfit).toBe(2);
  });
});
