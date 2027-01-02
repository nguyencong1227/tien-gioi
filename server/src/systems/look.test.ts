// Ngoại hình theo lớp + kho ngoại trang ở máy chủ (mục 81, docs/THIET_KE_NGOAI_HINH.md mục 5.2): làm sạch, `lookSet`, cổng cấp `grantCosmetic`.
import { describe, expect, it } from "vitest";
import {
  LOOK_SALON_FEE,
  NPC_BY_ID,
  NPC_RANGE,
  decodeLook,
  defaultLook,
  displayLook,
  encodeLook,
  newSoul,
  sanitizeGender,
  type CosmeticDef,
  type Look,
  type Soul,
} from "@tien-gioi/shared";
import { addPlayer, makeWorld } from "./test-helpers";
import { acceptQuest, talk, turnInQuest } from "./npc";
import {
  applyLook,
  currentLook,
  cosmeticsBySource,
  grantCosmetic,
  grantCosmeticResult,
  grantFromSource,
  loadLook,
  lookBuy,
  lookSalon,
  lookSet,
  ownedOf,
  sendWardrobe,
  wardrobeMsgOf,
  withAchievementCosmetics,
  cosmeticAllowed,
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

  it("tủ đồ đổi được ô gốc (da, màu mắt, màu tóc; #2658), MIỄN PHÍ, người khác thấy đúng qua Player.look", () => {
    const { w, p } = setup();
    lookSet(w, "a", {
      look: encodeLook({ ...defaultLook("nam", TABLE), skin: 6, eyeColor: 3, hairColor: 5 }),
    });
    expect(currentLook(w, "a")).toMatchObject({ skin: 6, eyeColor: 3, hairColor: 5 });
    expect(decodeLook(p.look, "nam", TABLE)).toMatchObject({ skin: 6, eyeColor: 3, hairColor: 5 });
    // giá trị ngoài khoảng bị bác, ô khác giữ nguyên
    lookSet(w, "a", {
      look: encodeLook({ ...defaultLook("nam", TABLE), skin: 6, eyeColor: 3, hairColor: 99 }),
    });
    expect(currentLook(w, "a")).toMatchObject({ skin: 6, eyeColor: 3, hairColor: 5 });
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

// ---------------------------------------------------------------------------------------------------------------
// Thợ Tóc và người bán phục sức
// ---------------------------------------------------------------------------------------------------------------

const NPC = "duoc_su"; // NPC có thật ở Lạc Hà (bản đồ mặc định của `makeWorld`); bảng vai NPC do test đặt

/** Người chơi đứng cạnh NPC với `coin` Linh thạch; NPC được đặt vai Thợ Tóc + người bán phục sức. */
function atNpc(coin = 5000, gender: "nam" | "nu" = "nam") {
  const t = setup(gender);
  t.w.cosmeticNpcs = [
    { npcId: NPC, role: "salon" },
    { npcId: NPC, role: "shop" },
  ];
  t.p.x = NPC_BY_ID[NPC]!.x + 10;
  t.p.y = NPC_BY_ID[NPC]!.y;
  t.c.coin = coin;
  const saves: string[] = [];
  let saveOk = true;
  t.w.onSaveNow = async (sid) => (saves.push(sid), saveOk);
  const audits: [string, Record<string, unknown>][] = [];
  t.w.audit = (ev, fields) => void audits.push([ev, fields as Record<string, unknown>]);
  return {
    ...t,
    saves,
    audits,
    setSaveOk: (v: boolean) => (saveOk = v),
    last: () => t.toasts.at(-1)?.msg,
  };
}
const hairColorLook = (n: number): string =>
  encodeLook({ ...defaultLook("nam", TABLE), hairColor: n });

describe("lookSalon (Thợ Tóc)", () => {
  it("lần ĐẦU miễn phí: đổi màu tóc, không mất tiền, cờ lookFreeUsed bật, lưu hồ sơ, kiểm toán, báo kho", async () => {
    const t = atNpc();
    await lookSalon(t.w, "a", { npcId: NPC, look: hairColorLook(5) });
    expect(currentLook(t.w, "a")?.hairColor).toBe(5);
    expect(t.c.coin).toBe(5000);
    expect(t.c.save.lookFreeUsed).toBe(true);
    expect(t.c.save.look).toBe(t.p.look);
    expect(t.saves).toEqual(["a"]);
    expect(t.audits).toEqual([["look.salon", { name: "a", fee: 0, free: true }]]);
    expect(t.last()?.text).toContain("miễn phí");
    expect(t.wardrobes.at(-1)?.msg.salonFree).toBe(false);
  });

  it("lần sau thu LOOK_SALON_FEE đúng MỘT lần, rồi hết tiền thì không đổi và không thu", async () => {
    const t = atNpc(LOOK_SALON_FEE + 10);
    await lookSalon(t.w, "a", { npcId: NPC, look: hairColorLook(5) }); // miễn phí
    await lookSalon(t.w, "a", { npcId: NPC, look: hairColorLook(6) }); // thu phí
    expect(t.c.coin).toBe(10);
    expect(currentLook(t.w, "a")?.hairColor).toBe(6);
    expect(t.audits.at(-1)).toEqual([
      "look.salon",
      { name: "a", fee: LOOK_SALON_FEE, free: false },
    ]);
    await lookSalon(t.w, "a", { npcId: NPC, look: hairColorLook(7) }); // hết tiền
    expect(t.c.coin).toBe(10);
    expect(currentLook(t.w, "a")?.hairColor).toBe(6);
    expect(t.last()?.text).toContain("Không đủ Linh thạch");
  });

  it("không đổi được gì (trùng hiện có, hoặc ô sai) thì KHÔNG thu tiền và KHÔNG tiêu lần miễn phí", async () => {
    const t = atNpc();
    await lookSalon(t.w, "a", { npcId: NPC, look: t.p.look });
    await lookSalon(t.w, "a", {
      npcId: NPC,
      look: encodeLook({ ...defaultLook("nam", TABLE), face: 2 }),
    }); // mặt bán chưa mua
    expect(t.c.save.lookFreeUsed).toBeUndefined();
    expect(t.c.coin).toBe(5000);
    expect(t.audits).toEqual([]);
    expect(t.saves).toEqual([]);
  });

  it("tiệm tóc đổi cả da (#2658) nhưng KHÔNG đổi ngoại trang, chỉ ô gốc", async () => {
    const t = atNpc();
    await lookSalon(t.w, "a", {
      npcId: NPC,
      look: encodeLook({
        ...defaultLook("nam", TABLE),
        skin: 6,
        outfit: 1,
        hairColor: 3,
        eyeColor: 2,
      }),
    });
    expect(currentLook(t.w, "a")).toMatchObject({ skin: 6, outfit: 0, hairColor: 3, eyeColor: 2 });
  });

  it("mặt bán chỉ chọn được khi đã sở hữu", async () => {
    const t = atNpc();
    t.c.soul = { ...t.c.soul, wardrobe: { owned: ["face_b"] } };
    await lookSalon(t.w, "a", {
      npcId: NPC,
      look: encodeLook({ ...defaultLook("nam", TABLE), face: 2 }),
    });
    expect(currentLook(t.w, "a")?.face).toBe(2);
  });

  it("không có Thợ Tóc ở gần, NPC không có vai salon, tin sai kiểu, người gục: không đổi, không thu", async () => {
    const t = atNpc();
    t.p.x += NPC_RANGE + 50;
    await lookSalon(t.w, "a", { npcId: NPC, look: hairColorLook(5) }); // xa
    t.p.x -= NPC_RANGE + 50;
    t.w.cosmeticNpcs = [{ npcId: NPC, role: "shop" }];
    await lookSalon(t.w, "a", { npcId: NPC, look: hairColorLook(5) }); // đúng NPC nhưng không phải Thợ Tóc
    t.w.cosmeticNpcs = [{ npcId: NPC, role: "salon" }];
    for (const bad of [
      undefined,
      null,
      5,
      "x",
      {},
      { npcId: NPC },
      { look: hairColorLook(5) },
      { npcId: "constructor", look: hairColorLook(5) },
      { npcId: NPC, look: "" },
    ])
      await lookSalon(t.w, "a", bad);
    t.p.dead = true;
    await lookSalon(t.w, "a", { npcId: NPC, look: hairColorLook(5) });
    expect(t.p.look).toBe(encodeLook(defaultLook("nam", TABLE)));
    expect(t.c.coin).toBe(5000);
    expect(t.c.save.lookFreeUsed).toBeUndefined();
  });

  it("hai tin sát nhau CÙNG nội dung: chỉ một lần đổi / thu (không `await` chen giữa việc trừ ví và đổi)", async () => {
    const t = atNpc(LOOK_SALON_FEE * 3);
    t.c.save = { ...t.c.save, lookFreeUsed: true }; // đã hết lần miễn phí: mỗi lần đổi thu phí
    await Promise.all([
      lookSalon(t.w, "a", { npcId: NPC, look: hairColorLook(4) }),
      lookSalon(t.w, "a", { npcId: NPC, look: hairColorLook(4) }),
    ]);
    expect(t.c.coin).toBe(LOOK_SALON_FEE * 2);
    expect(currentLook(t.w, "a")?.hairColor).toBe(4);
  });
});

describe("lookBuy (người bán phục sức)", () => {
  /** Kho chân linh có ghi thứ tự sự kiện (lưu hồ sơ trước, cấp sau). */
  function shopper(coin = 5000, gender: "nam" | "nu" = "nam") {
    const t = atNpc(coin, gender);
    const order: string[] = [];
    t.w.onSaveNow = async (sid) => (order.push(`save:${sid}`), saveOkRef.v);
    const saveOkRef = { v: true };
    let cur = t.c.soul;
    const souls = {
      writes: 0,
      fail: false,
      update: async (_id: string, fn: (s: Soul) => Soul) => {
        if (souls.fail) throw new Error("kho hỏng");
        order.push("grant");
        cur = fn(cur);
        souls.writes++;
        return cur;
      },
    };
    return { ...t, souls, order, saveOkRef };
  }

  it("mua thành công: trừ đúng giá, LƯU hồ sơ TRƯỚC khi cấp, kho có món, toast + kiểm toán + báo kho", async () => {
    const t = shopper();
    await lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" });
    expect(t.c.coin).toBe(5000 - 900);
    expect(t.order).toEqual(["save:a", "grant"]);
    expect(t.c.soul.wardrobe).toEqual({ owned: ["outfit_shop"] });
    expect(t.last()?.text).toContain("Đã mua Áo bán (-900");
    expect(t.audits.map((a) => a[0])).toEqual(["cosmetic.grant", "cosmetic.buy"]);
    expect(t.audits.at(-1)?.[1]).toEqual({ name: "a", id: "outfit_shop", price: 900 });
    expect(t.wardrobes.at(-1)?.msg.owned).toEqual(["outfit_shop"]);
    // và mặc được ngay
    lookSet(t.w, "a", { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 2 }) });
    expect(currentLook(t.w, "a")?.outfit).toBe(2);
  });

  it("hết tiền / đã có: không trừ, không cấp", async () => {
    const t = shopper(899);
    await lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" });
    expect(t.c.coin).toBe(899);
    expect(t.souls.writes).toBe(0);
    expect(t.last()?.text).toContain("Không đủ Linh thạch");
    const u = shopper();
    u.c.soul = { ...u.c.soul, wardrobe: { owned: ["outfit_shop"] } };
    await lookBuy(u.w, u.souls, "a", { npcId: NPC, id: "outfit_shop" });
    expect(u.c.coin).toBe(5000);
    expect(u.souls.writes).toBe(0);
    expect(u.last()?.text).toContain("đã có");
  });

  it("món không bán (khởi đầu, thành tựu, đã gỡ, sai giới, id lạ): không trừ, không cấp", async () => {
    const t = shopper();
    t.w.cosmetics = [
      ...TABLE,
      {
        id: "outfit_old",
        slot: "outfit",
        code: 9,
        name: "Áo cũ",
        desc: "Áo đã gỡ.",
        for: "chung",
        source: { kind: "shop", price: 100 },
        retired: true,
      },
    ];
    for (const id of [
      "outfit_a",
      "hat_ach",
      "outfit_old",
      "outfit_nu",
      "khong_co",
      "constructor",
    ]) {
      await lookBuy(t.w, t.souls, "a", { npcId: NPC, id });
      expect(t.c.coin, id).toBe(5000);
      expect(t.last()?.text, id).toContain("không bán"); // báo ĐÚNG lý do, không phải "hết tiền"
    }
    expect(t.souls.writes).toBe(0);
    // váy nữ: nữ mua được
    const f = shopper(5000, "nu");
    await lookBuy(f.w, f.souls, "a", { npcId: NPC, id: "outfit_nu" });
    expect(f.c.soul.wardrobe).toEqual({ owned: ["outfit_nu"] });
  });

  it("không có người bán ở gần, NPC không có vai shop, tin sai kiểu: không đổi gì", async () => {
    const t = shopper();
    t.p.x += NPC_RANGE + 50;
    await lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" });
    t.p.x -= NPC_RANGE + 50;
    t.w.cosmeticNpcs = [{ npcId: NPC, role: "salon" }];
    await lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" });
    t.w.cosmeticNpcs = [{ npcId: NPC, role: "shop" }];
    for (const bad of [
      undefined,
      null,
      5,
      "x",
      {},
      { npcId: NPC },
      { id: "outfit_shop" },
      { npcId: NPC, id: "Outfit Shop" },
    ])
      await lookBuy(t.w, t.souls, "a", bad);
    expect(t.c.coin).toBe(5000);
    expect(t.souls.writes).toBe(0);
  });

  it("lưu hồ sơ THẤT BẠI: hoàn ví, không cấp", async () => {
    const t = shopper();
    t.saveOkRef.v = false;
    await lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" });
    expect(t.c.coin).toBe(5000);
    expect(t.souls.writes).toBe(0);
    expect(t.c.soul.wardrobe).toBeUndefined();
    expect(t.last()?.text).toContain("huỷ");
  });

  it("cấp vào kho THẤT BẠI (kho chân linh lỗi): hoàn ví", async () => {
    const t = shopper();
    t.souls.fail = true;
    const orig = console.error;
    console.error = () => {};
    try {
      await lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" });
    } finally {
      console.error = orig;
    }
    expect(t.c.coin).toBe(5000);
    expect(t.c.soul.wardrobe).toBeUndefined();
    expect(t.last()?.text).toContain("hoàn tiền");
  });

  it("hai tin mua CÙNG món chen nhau: trừ ví đúng MỘT lần, cấp một lần", async () => {
    const t = shopper();
    await Promise.all([
      lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" }),
      lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" }),
      lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" }),
    ]);
    expect(t.c.coin).toBe(5000 - 900);
    expect(t.souls.writes).toBe(1);
    expect(t.c.soul.wardrobe).toEqual({ owned: ["outfit_shop"] });
  });

  it("mua hai món khác nhau liền nhau: trừ cả hai giá", async () => {
    const t = shopper();
    t.w.cosmetics = [
      ...TABLE,
      {
        id: "boots_x",
        slot: "boots",
        code: 1,
        name: "Hài X",
        desc: "Hài bán.",
        for: "chung",
        source: { kind: "shop", price: 400 },
      },
    ];
    await Promise.all([
      lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "outfit_shop" }),
      lookBuy(t.w, t.souls, "a", { npcId: NPC, id: "boots_x" }),
    ]);
    expect(t.c.coin).toBe(5000 - 900 - 400);
    expect(t.c.soul.wardrobe?.owned.sort()).toEqual(["boots_x", "outfit_shop"]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Nguồn thành tựu / nhiệm vụ
// ---------------------------------------------------------------------------------------------------------------

const SRC_TABLE: readonly CosmeticDef[] = [
  ...TABLE,
  {
    id: "hat_nhap_the",
    slot: "hat",
    code: 2,
    name: "Mũ nhập thế",
    desc: "Mũ thưởng nhiệm vụ nhập thế.",
    for: "chung",
    source: { kind: "quest", id: "nhap_the" },
  },
  {
    id: "cloak_kiep_2",
    slot: "cloak",
    code: 1,
    name: "Áo choàng tái sinh",
    desc: "Áo choàng của thành tựu kiếp hai.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_2" },
  },
  {
    id: "cloak_kiep_3",
    slot: "cloak",
    code: 2,
    name: "Áo choàng ba kiếp",
    desc: "Áo choàng của thành tựu kiếp ba.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_3" },
  },
  {
    id: "cloak_old",
    slot: "cloak",
    code: 3,
    name: "Áo choàng cũ",
    desc: "Áo choàng đã gỡ.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_2" },
    retired: true,
  },
];

describe("cosmeticsBySource", () => {
  it("khớp CHÍNH XÁC loại nguồn + id, bỏ mục đã gỡ", () => {
    expect(cosmeticsBySource("achievement", "kiep_2", SRC_TABLE).map((d) => d.id)).toEqual([
      "hat_ach",
      "cloak_kiep_2",
    ]);
    expect(cosmeticsBySource("quest", "nhap_the", SRC_TABLE).map((d) => d.id)).toEqual([
      "hat_nhap_the",
    ]);
    expect(cosmeticsBySource("quest", "kiep_2", SRC_TABLE)).toEqual([]); // đúng id nhưng sai loại nguồn
    expect(cosmeticsBySource("achievement", "nhap_the", SRC_TABLE)).toEqual([]);
  });
  it("id lạ / sai kiểu / khoá prototype -> rỗng, không ném lỗi", () => {
    for (const id of [
      "khong_co",
      "",
      "constructor",
      "__proto__",
      5,
      null,
      undefined,
      {},
      ["kiep_2"],
    ])
      expect(cosmeticsBySource("achievement", id, SRC_TABLE)).toEqual([]);
  });
});

describe("withAchievementCosmetics (cấp THUẦN trong cùng lần ghi thành tựu)", () => {
  const soulWith = (ach: Record<string, string>, wardrobe?: { owned: string[] }): Soul => {
    const s = newSoul("linh_hon_thu", "t");
    return {
      ...s,
      social: { v: 1, pk: { won: 0, lost: 0 }, counters: {}, ach, title: null },
      ...(wardrobe ? { wardrobe } : {}),
    };
  };

  it("thành tựu ĐÃ đạt -> cấp mục tương ứng; chưa đạt thì không; không sửa chân linh gốc", () => {
    const s = soulWith({ kiep_2: "2026-01-01" });
    const r = withAchievementCosmetics(s, SRC_TABLE);
    expect(r.added.map((d) => d.id)).toEqual(["hat_ach", "cloak_kiep_2"]);
    expect(r.soul.wardrobe).toEqual({ owned: ["hat_ach", "cloak_kiep_2"] });
    expect(s.wardrobe).toBeUndefined();
  });

  it("cấp BÙ: thành tựu đạt từ trước khi mục ra đời vẫn được cấp ở lần chạy kế", () => {
    const r = withAchievementCosmetics(
      soulWith({ kiep_2: "x", kiep_3: "y" }, { owned: ["hat_ach"] }),
      SRC_TABLE,
    );
    expect(r.added.map((d) => d.id).sort()).toEqual(["cloak_kiep_2", "cloak_kiep_3"]);
    expect(r.soul.wardrobe?.owned).toEqual(["hat_ach", "cloak_kiep_2", "cloak_kiep_3"]); // giữ thứ tự, thêm cuối
  });

  it("idempotent: đã có thì không thêm và trả đúng chân linh cũ (cùng tham chiếu, không ghi thừa)", () => {
    const s = soulWith({ kiep_2: "x" }, { owned: ["hat_ach", "cloak_kiep_2"] });
    const r = withAchievementCosmetics(s, SRC_TABLE);
    expect(r.added).toEqual([]);
    expect(r.soul).toBe(s);
  });

  it("không có phần xã hội / mục đã gỡ / khoá prototype: không cấp, không ném lỗi", () => {
    const none = newSoul("x", "t");
    expect(withAchievementCosmetics(none, SRC_TABLE)).toEqual({ soul: none, added: [] });
    expect(withAchievementCosmetics(soulWith({ kiep_2: "x" }), [SRC_TABLE.at(-1)!]).added).toEqual(
      [],
    ); // chỉ còn mục đã gỡ
    const weird = soulWith({ constructor: "x", __proto__: "y" } as never);
    expect(() => withAchievementCosmetics(weird, SRC_TABLE)).not.toThrow();
    expect(withAchievementCosmetics(weird, SRC_TABLE).added).toEqual([]);
  });
});

describe("nguồn nhiệm vụ: trả nhiệm vụ -> ngoại trang (qua World.onCosmeticDue)", () => {
  /** Đi hết "Nhập thế" tới bước trả nhiệm vụ (như `finishFirst` của quests.test.ts) */
  function questWorld() {
    const t = setup();
    t.w.cosmetics = SRC_TABLE;
    const souls = memorySouls(t.c);
    t.w.onCosmeticDue = (sid, kind, id) => void grantFromSource(t.w, souls, sid, kind, id);
    const at = (npc: string) => {
      t.p.x = NPC_BY_ID[npc]!.x + 10;
      t.p.y = NPC_BY_ID[npc]!.y;
    };
    at("truong_tran");
    acceptQuest(t.w, "a", "nhap_the");
    at("duoc_su");
    talk(t.w, "a", "duoc_su");
    at("truong_tran");
    return { ...t, souls };
  }

  it("trả xong nhiệm vụ: nhận mục có nguồn nhiệm vụ đó, kiểm toán `quest:<id>`, báo kho; mục nguồn khác không đụng", async () => {
    const t = questWorld();
    const audits: unknown[] = [];
    t.w.audit = (ev, fields) => void audits.push([ev, fields]);
    turnInQuest(t.w, "a", "nhap_the");
    await new Promise((r) => setTimeout(r, 20)); // cấp bất đồng bộ (SoulStore.update)
    expect(t.c.soul.wardrobe).toEqual({ owned: ["hat_nhap_the"] });
    expect(audits).toEqual([
      ["cosmetic.grant", { name: "a", id: "hat_nhap_the", via: "quest:nhap_the" }],
    ]);
    expect(t.wardrobes.at(-1)?.msg.owned).toEqual(["hat_nhap_the"]);
    expect(t.souls.writes).toBe(1);
  });

  it("chưa trả (túi đầy / chưa đủ bước) thì KHÔNG cấp; không có móc (test, bench) thì không cấp và không lỗi", async () => {
    const t = questWorld();
    t.w.onCosmeticDue = null;
    turnInQuest(t.w, "a", "nhap_the"); // trả được nhưng không có móc
    await new Promise((r) => setTimeout(r, 20));
    expect(t.c.soul.wardrobe).toBeUndefined();
    const u = questWorld();
    u.p.x += 500; // đứng xa NPC trả
    turnInQuest(u.w, "a", "nhap_the");
    await new Promise((r) => setTimeout(r, 20));
    expect(u.c.soul.wardrobe).toBeUndefined();
  });

  it("trả hai lần: lần hai không còn gì để trả nên không cấp lại; cấp tay hai lần cũng chỉ một", async () => {
    const t = questWorld();
    turnInQuest(t.w, "a", "nhap_the");
    turnInQuest(t.w, "a", "nhap_the");
    await grantFromSource(t.w, t.souls, "a", "quest", "nhap_the");
    await new Promise((r) => setTimeout(r, 20));
    expect(t.c.soul.wardrobe).toEqual({ owned: ["hat_nhap_the"] });
    expect(t.souls.writes).toBeGreaterThanOrEqual(1);
  });

  // -------------------------------------------------------------------------------------------------
  // Fuzz hạt cố định cho `loadLook` (hồ sơ lưu -> ngoại hình đã LÀM SẠCH): mọi ô luôn VẼ ĐƯỢC SẠCH dù hồ sơ rác thế nào.
  // Bổ sung cho `look.fuzz.test.ts` (shared, các hàm thuần): ở đây kiểm bước KẾT HỢP của máy chủ (decodeLook + sanitizeLook ×3 nối prev).
  // Bất biến: `loadLook` trả Look L mà `displayLook(encodeLook(L))` KHÔNG đổi gì (điểm bất động) => palette trong max, mã lạ -> 0, mặt/tóc khởi đầu.
  it("fuzz loadLook: hồ sơ RÁC bất kỳ -> đầu ra luôn VẼ ĐƯỢC SẠCH (displayLook là điểm bất động)", () => {
    const seeds = [11, 22, 33, 44, 55, 66, 77, 88];
    for (const seed of seeds) {
      const rand = fuzzRng(seed);
      for (let i = 0; i < 400; i++) {
        const save = fuzzSave(rand);
        const owned = fuzzOwned(rand);
        let L!: Look;
        expect(() => (L = loadLook(save, owned, TABLE)), `seed ${seed} it${i}`).not.toThrow();
        const gender = sanitizeGender(save.gender);
        // displayLook KHÔNG đổi gì => L đã sạch đủ để phát ra state công khai an toàn.
        expect(
          displayLook(encodeLook(L), gender, TABLE),
          `seed ${seed} it${i}: loadLook không sạch`,
        ).toEqual(L);
      }
    }
  });
});

/** Hạt cố định (mulberry32): kịch bản lặp lại được, KHÔNG dùng Math.random. */
function fuzzRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** id ngoại trang có thể sở hữu (để fuzz nhánh owned). */
const FUZZ_OWNED_IDS = ["outfit_shop", "outfit_nu", "hat_ach"];

/** Sinh `save { gender, look }` RÁC / ĐỘC: giới và look đủ loại (undefined, số lạ, chuỗi rác, mảng, hàm, BigInt, Symbol, prototype pollution...). */
function fuzzSave(rand: () => number): { gender?: unknown; look?: unknown } {
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)]!;
  const gstr = (): string =>
    pick(["", ".", "...", "A.B", "-1.-1", "1..2", "é ź", "z".repeat(100), String(rand()), "npc_x"]);
  return {
    gender: pick([undefined, null, "nam", "nu", "NAM", "xxx", 1, -1, NaN, "nam ", " nu"]),
    look: pick([
      undefined,
      null,
      0,
      1,
      -1,
      NaN,
      Infinity,
      1e21,
      46655,
      46656,
      1_000_000,
      "",
      ".",
      "abc",
      "abc.é",
      "z".repeat(200),
      gstr(),
      {},
      [],
      () => 1,
      10n,
      Symbol("x"),
      "constructor",
      "__proto__",
      { skin: rand() * 100, face: rand() * 1e6, outfit: pick([0, 1, 2, 999999, rand() * 100]) },
      Object.create({ outfit: 3 }),
      JSON.parse('{"__proto__":{"face":9},"constructor":1}'),
    ]),
  };
}

/** `owned` ngẫu nhiên (tập con của pool). */
function fuzzOwned(rand: () => number): Set<string> {
  const s = new Set<string>();
  for (const id of FUZZ_OWNED_IDS) if (rand() < 0.5) s.add(id);
  return s;
}

describe("vật ngự chỉ được cấp theo cờ NGU_KIEM (mục 147, cả hai đường cấp)", () => {
  const VAT: CosmeticDef = {
    id: "ngu_ho_lo",
    slot: "mount",
    code: 1,
    name: "Hồ lô",
    desc: "Hồ lô để đứng mà bay.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_2" },
    ride: { pose: "dung" },
  };
  const MUA: CosmeticDef = {
    ...VAT,
    id: "ngu_quat",
    code: 2,
    source: { kind: "shop", price: 500 },
  };
  const CASES = [
    ["cờ tắt", undefined, false, false],
    ["cờ tắt, tài khoản GM", undefined, true, false],
    ["cờ on", {}, false, true],
    ["cờ gm, người thường", { gmOnly: true }, false, false],
    ["cờ gm, tài khoản GM", { gmOnly: true }, true, true],
  ] as const;

  function prep(flight: { gmOnly?: boolean } | undefined, isGm: boolean) {
    const t = setup();
    t.w.cosmetics = [VAT, MUA];
    t.w.flight = flight;
    t.c.identity.accountId = "tk1";
    t.w.gm = { accounts: new Set(isGm ? ["tk1"] : []) } as never;
    return t;
  }

  it.each(CASES)("%s: cổng grantCosmeticResult", async (_n, flight, isGm, ok) => {
    const t = prep(flight, isGm);
    const souls = memorySouls(t.c);
    const res = await grantCosmeticResult(t.w, souls, "a", "ngu_ho_lo", "gm");
    expect(res).toBe(ok ? "added" : "off");
    expect(souls.writes).toBe(ok ? 1 : 0);
  });

  it.each(CASES)("%s: đường thành tựu", (_n, flight, isGm, ok) => {
    const t = prep(flight, isGm);
    const s: Soul = {
      ...newSoul("linh_hon_thu", "t"),
      social: { v: 1, pk: { won: 0, lost: 0 }, counters: {}, ach: { kiep_2: "x" }, title: null },
    };
    const r = withAchievementCosmetics(s, t.w.cosmetics, (d) => cosmeticAllowed(t.w, t.c, d));
    expect(r.added.map((d) => d.id)).toEqual(ok ? ["ngu_ho_lo"] : []);
  });

  it("quên truyền điều kiện thì đường thành tựu KHÔNG cấp vật ngự", () => {
    const s: Soul = {
      ...newSoul("linh_hon_thu", "t"),
      social: { v: 1, pk: { won: 0, lost: 0 }, counters: {}, ach: { kiep_2: "x" }, title: null },
    };
    expect(withAchievementCosmetics(s, [VAT]).added).toEqual([]);
  });

  it.each(CASES)("%s: cửa mua (không trừ tiền khi không được)", async (_n, flight, isGm, ok) => {
    const t = prep(flight, isGm);
    t.w.onCosmeticDue = null;
    const npc = NPC_BY_ID.tong_cam_nhi!;
    t.p.x = npc.x + 10;
    t.p.y = npc.y;
    t.c.coin = 1000;
    let saves = 0; // lưu hồ sơ chỉ xảy ra SAU khi đã trừ ví: bị chặn thì không được trừ rồi hoàn
    t.w.onSaveNow = async () => (saves++, true);
    await lookBuy(t.w, memorySouls(t.c), "a", { npcId: npc.id, id: "ngu_quat" });
    expect(saves).toBe(ok ? 1 : 0);
    expect(t.c.coin).toBe(ok ? 500 : 1000);
    expect(t.c.soul.wardrobe?.owned ?? []).toEqual(ok ? ["ngu_quat"] : []);
  });

  it("người gm không rõ là ai (không trực tuyến) thì không được", () => {
    const t = prep({ gmOnly: true }, true);
    expect(cosmeticAllowed(t.w, undefined, VAT)).toBe(false);
  });
});
