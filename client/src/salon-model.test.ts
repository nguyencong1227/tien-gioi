import { describe, it, expect } from "vitest";
import {
  COSMETICS,
  EYE_COLOR_COUNT,
  HAIR_COLOR_COUNT,
  LOOK_KEYS,
  LOOK_MODE_KEYS,
  LOOK_PALETTE_MAX,
  LOOK_SALON_FEE,
  SKIN_TONE_COUNT,
  decodeLook,
  defaultLook,
  encodeLook,
  parseLookSalon,
  sanitizeLook,
  type CosmeticDef,
  type Gender,
  type Look,
} from "@tien-gioi/shared";
import {
  SALON_KEYS,
  normalizeSalonLook,
  salonChangedKeys,
  salonChoiceLabel,
  salonOptions,
  salonPayload,
  salonPickableKeys,
  salonQuote,
  salonStep,
} from "./salon-model";

/** Bảng thử: mặt / tóc cho từng giới, mục khởi đầu + bán + thành tựu + đã gỡ, và một y phục (ô ngoài Thợ Tóc). */
const def = (
  id: string,
  slot: CosmeticDef["slot"],
  code: number,
  name: string,
  forWho: CosmeticDef["for"],
  source: CosmeticDef["source"],
  retired?: boolean,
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
const START = { kind: "start" } as const;
const TABLE: readonly CosmeticDef[] = [
  def("f_chung", "face", 1, "Mặt chung", "chung", START),
  def("f_nam", "face", 2, "Mặt nam", "nam", START),
  def("f_nu", "face", 3, "Mặt nữ", "nu", START),
  def("f_ban", "face", 4, "Mặt bán", "chung", { kind: "shop", price: 500 }),
  def("f_thanh_tuu", "face", 5, "Mặt thành tựu", "chung", { kind: "achievement", id: "x_y" }),
  def("f_go", "face", 6, "Mặt đã gỡ", "chung", START, true),
  def("h_1", "hair", 1, "Tóc một", "chung", START),
  def("h_2", "hair", 2, "Tóc hai", "chung", START),
  def("o_1", "outfit", 1, "Y phục", "chung", START),
  def("o_2", "outfit", 2, "Y phục bán", "chung", { kind: "shop", price: 900 }),
];
const NONE: ReadonlySet<string> = new Set();
const base = (g: Gender = "nam"): Look => defaultLook(g, TABLE);
const labels = (g: Gender, owned: ReadonlySet<string> = NONE, key: "face" | "hair" = "face") =>
  salonOptions(key, g, owned, TABLE).map((o) => o.label);

describe("salon-model: lựa chọn ở Thợ Tóc", () => {
  it("ô đổi được lấy từ shared (da, mặt, màu mắt, tóc, màu tóc; da từ #2658), không chép lại", () => {
    expect(SALON_KEYS).toBe(LOOK_MODE_KEYS.salon);
    expect([...SALON_KEYS]).toEqual(["skin", "face", "eyeColor", "hair", "hairColor"]);
  });

  it("tông da (#2658): cả bảng như màu mắt / màu tóc, không phụ thuộc kho; có trong ô chọn được", () => {
    expect(salonOptions("skin", "nu", NONE, TABLE).map((o) => o.value)).toEqual(
      Array.from({ length: SKIN_TONE_COUNT }, (_, i) => i),
    );
    expect(salonPickableKeys("nam", NONE, TABLE)[0]).toBe("skin");
  });

  it("ô bảng màu: cả bảng (0..max), không phụ thuộc kho", () => {
    expect(salonOptions("eyeColor", "nam", NONE, TABLE).map((o) => o.value)).toEqual(
      Array.from({ length: EYE_COLOR_COUNT }, (_, i) => i),
    );
    expect(salonOptions("hairColor", "nu", new Set(["f_ban"]), TABLE)).toHaveLength(
      HAIR_COLOR_COUNT,
    );
    expect(LOOK_PALETTE_MAX.eyeColor).toBe(EYE_COLOR_COUNT - 1);
  });

  it("ô mã (mặt, tóc): mục khởi đầu + mục ĐÃ SỞ HỮU, hợp giới, chưa gỡ, xếp theo mã", () => {
    expect(labels("nam")).toEqual(["Mặt chung", "Mặt nam"]);
    expect(labels("nu")).toEqual(["Mặt chung", "Mặt nữ"]);
    // có mặt bán trong kho: hiện; mục thành tựu chưa có: không hiện; mục đã gỡ: không hiện kể cả khi có trong kho
    expect(labels("nam", new Set(["f_ban", "f_go"]))).toEqual(["Mặt chung", "Mặt nam", "Mặt bán"]);
    expect(labels("nam", new Set(["f_ban", "f_thanh_tuu"]))).toEqual([
      "Mặt chung",
      "Mặt nam",
      "Mặt bán",
      "Mặt thành tựu",
    ]);
    expect(labels("nam", NONE, "hair")).toEqual(["Tóc một", "Tóc hai"]);
  });

  it("ô KHÔNG thuộc Thợ Tóc (y phục, nhuộm) và khoá lạ -> rỗng", () => {
    for (const k of [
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
      expect(salonOptions(k, "nam", new Set(["o_2"]), TABLE), k).toEqual([]);
    expect(salonOptions("constructor" as never, "nam", NONE, TABLE)).toEqual([]);
    expect(salonOptions("__proto__" as never, "nam", NONE, TABLE)).toEqual([]);
  });

  it("salonPickableKeys: chỉ ô có từ 2 lựa chọn trở lên", () => {
    // bảng thử: mặt có 2 (chung + giới), tóc 2, hai ô màu đầy đủ
    expect(salonPickableKeys("nam", NONE, TABLE)).toEqual([
      "skin",
      "face",
      "eyeColor",
      "hair",
      "hairColor",
    ]);
    const one = TABLE.filter((d) => d.id !== "h_2"); // tóc chỉ còn MỘT lựa chọn
    expect(salonPickableKeys("nam", NONE, one)).toEqual(["skin", "face", "eyeColor", "hairColor"]);
  });

  it("bảng THẬT: cả hai giới chọn được da, mặt, tóc, màu mắt, màu tóc ngay từ đầu", () => {
    for (const g of ["nam", "nu"] as const)
      expect(salonPickableKeys(g, NONE, COSMETICS), g).toEqual([
        "skin",
        "face",
        "eyeColor",
        "hair",
        "hairColor",
      ]);
  });
});

describe("salon-model: bước chọn và nhãn", () => {
  it("salonStep: vòng tròn, không sửa đầu vào, ô khác giữ nguyên", () => {
    const l = base();
    const owned = new Set(["f_ban"]); // mặt nam: 1, 2, 4
    const a = salonStep(l, "face", 1, "nam", owned, TABLE);
    expect(a.face).toBe(2);
    expect(l.face).toBe(1); // không sửa đầu vào
    expect(salonStep(a, "face", 1, "nam", owned, TABLE).face).toBe(4);
    expect(salonStep({ ...l, face: 4 }, "face", 1, "nam", owned, TABLE).face).toBe(1); // hết cuối quay về đầu
    expect(salonStep(l, "face", -1, "nam", owned, TABLE).face).toBe(4); // lui từ đầu về cuối
    expect(a.hair).toBe(l.hair);
  });

  it("salonStep: giá trị hiện có không nằm trong danh sách thì nhảy về đầu (tiến) / cuối (lui)", () => {
    const l = { ...base(), face: 6 }; // mặt đã gỡ
    expect(salonStep(l, "face", 1, "nam", NONE, TABLE).face).toBe(1);
    expect(salonStep(l, "face", -1, "nam", NONE, TABLE).face).toBe(2);
  });

  it("salonStep: một lựa chọn / hướng 0 / ô ngoài Thợ Tóc / khoá lạ -> không đổi", () => {
    const one = TABLE.filter((d) => d.id !== "h_2");
    const l = base();
    expect(salonStep(l, "hair", 1, "nam", NONE, one)).toEqual(l);
    expect(salonStep(l, "face", 0, "nam", NONE, TABLE)).toEqual(l);
    expect(salonStep({ ...l, outfit: 1 }, "outfit", 1, "nam", new Set(["o_2"]), TABLE).outfit).toBe(
      1,
    );
    expect(salonStep(l, "dyeA", 1, "nam", NONE, TABLE)).toEqual(l);
    expect(salonStep(l, "constructor" as never, 1, "nam", NONE, TABLE)).toEqual(l);
  });

  it("salonChoiceLabel: tên mục; rỗng khi không có trong danh sách", () => {
    const l = base();
    expect(salonChoiceLabel(l, "face", "nam", NONE, TABLE)).toBe("Mặt chung");
    expect(salonChoiceLabel({ ...l, face: 6 }, "face", "nam", NONE, TABLE)).toBe("");
    expect(salonChoiceLabel(l, "outfit", "nam", NONE, TABLE)).toBe("");
  });
});

describe("salon-model: làm sạch bản nháp = luật của shared", () => {
  it("ô ngoài Thợ Tóc và ô chưa sở hữu giữ giá trị hiện có", () => {
    const cur = { ...base(), outfit: 1 };
    const draft = { ...cur, face: 4, hair: 2, outfit: 2, skin: 5, dyeA: 3 }; // mặt bán CHƯA có; y phục / nhuộm không thuộc Thợ Tóc; da thuộc Thợ Tóc (#2658)
    const clean = normalizeSalonLook(draft, cur, "nam", NONE, TABLE);
    expect(clean.face).toBe(cur.face); // chưa sở hữu -> giữ
    expect(clean.hair).toBe(2); // tóc khởi đầu -> nhận
    expect(clean.outfit).toBe(1);
    expect(clean.skin).toBe(5); // da đổi được ở Thợ Tóc (A chốt 24/12)
    expect(clean.dyeA).toBe(cur.dyeA);
    expect(normalizeSalonLook(draft, cur, "nam", new Set(["f_ban"]), TABLE).face).toBe(4); // có rồi -> nhận
  });

  it("KHỚP từng ô với sanitizeLook(mode salon) của shared, và là điểm bất động (làm sạch lần hai không đổi)", () => {
    const owned = new Set(["f_ban", "f_thanh_tuu"]);
    const cur = base("nu");
    const drafts: unknown[] = [
      { face: 3, hair: 2, eyeColor: 7, hairColor: 11 },
      { face: 99, hair: -1, eyeColor: 1e9, hairColor: 1.5 },
      encodeLook({ ...cur, face: 4, hairColor: 3 }),
      "rác",
      null,
      [],
      { face: "2", hair: Number.NaN },
    ];
    for (const d of drafts) {
      const ours = normalizeSalonLook(d, cur, "nu", owned, TABLE);
      expect(ours, JSON.stringify(d)).toEqual(
        sanitizeLook(d, { gender: "nu", owned, prev: cur, mode: "salon", table: TABLE }),
      );
      expect(normalizeSalonLook(ours, cur, "nu", owned, TABLE)).toEqual(ours);
      for (const k of LOOK_KEYS) expect(Number.isInteger(ours[k]) && ours[k] >= 0).toBe(true);
    }
  });

  it("hiện có chứa RÁC ở ô ngoài Thợ Tóc (hồ sơ hỏng): vẫn không tính là 'đã đổi' ô đó (chỉ xét ô Thợ Tóc)", () => {
    const dirty = { ...base(), outfit: 1.5, dyeA: -3, hat: 1e9 } as Look; // sanitizeLook làm sạch cả `prev`, nên bản sạch khác bản rác ở các ô này
    expect(salonChangedKeys(dirty, dirty, "nam", NONE, TABLE)).toEqual([]);
    expect(salonQuote(dirty, dirty, { free: true, fee: 200 }, 0, "nam", NONE, TABLE).block).toBe(
      "unchanged",
    );
    expect(salonChangedKeys(dirty, { ...dirty, hair: 2 }, "nam", NONE, TABLE)).toEqual(["hair"]);
  });

  it("salonChangedKeys: chỉ ô Thợ Tóc khác hiện có SAU khi làm sạch", () => {
    const cur = base();
    expect(salonChangedKeys(cur, cur, "nam", NONE, TABLE)).toEqual([]);
    expect(salonChangedKeys(cur, { ...cur, hair: 2, eyeColor: 3 }, "nam", NONE, TABLE)).toEqual([
      "eyeColor",
      "hair",
    ]);
    // chỉ đổi ô ngoài Thợ Tóc, hoặc ô bị từ chối (chưa sở hữu): coi như không đổi gì
    expect(salonChangedKeys(cur, { ...cur, outfit: 1, dyeA: 4 }, "nam", NONE, TABLE)).toEqual([]);
    // da là ô của Thợ Tóc: đổi da được tính là có đổi
    expect(salonChangedKeys(cur, { ...cur, skin: 4 }, "nam", NONE, TABLE)).toEqual(["skin"]);
    expect(salonChangedKeys(cur, { ...cur, face: 4 }, "nam", NONE, TABLE)).toEqual([]);
  });
});

describe("salon-model: báo giá (khớp luật lookSalon của máy chủ)", () => {
  const cur = base();
  const changed = { ...cur, hair: 2 };

  it("KHÔNG đổi được gì: không thu, không tiêu lần miễn phí, nút khoá (lý do 'unchanged')", () => {
    for (const free of [true, false]) {
      const q = salonQuote(cur, cur, { free, fee: 200 }, 10_000, "nam", NONE, TABLE);
      expect(q).toEqual({
        changedKeys: [],
        cost: 0,
        free: false,
        canApply: false,
        block: "unchanged",
      });
    }
    // đổi một ô bị từ chối cũng là "không đổi gì"
    expect(
      salonQuote(cur, { ...cur, face: 4 }, { free: true, fee: 200 }, 0, "nam", NONE, TABLE).block,
    ).toBe("unchanged");
  });

  it("còn lần miễn phí: có đổi thì 0 Linh thạch kể cả ví rỗng", () => {
    const q = salonQuote(cur, changed, { free: true, fee: 200 }, 0, "nam", NONE, TABLE);
    expect(q).toEqual({ changedKeys: ["hair"], cost: 0, free: true, canApply: true, block: "" });
  });

  it("hết lần miễn phí: thu `fee`, đủ tiền thì bấm được, thiếu thì khoá (lý do 'coin')", () => {
    const offer = { free: false, fee: 200 };
    expect(salonQuote(cur, changed, offer, 200, "nam", NONE, TABLE)).toMatchObject({
      cost: 200,
      free: false,
      canApply: true,
      block: "",
    }); // đúng bằng phí
    expect(salonQuote(cur, changed, offer, 199, "nam", NONE, TABLE)).toMatchObject({
      cost: 200,
      canApply: false,
      block: "coin",
    });
    expect(salonQuote(cur, changed, offer, 0, "nam", NONE, TABLE).block).toBe("coin");
  });

  it("dữ liệu lạ không báo rẻ hơn thật: ví rác coi là 0, phí rác coi là LOOK_SALON_FEE", () => {
    for (const coin of [Number.NaN, -5, 1.5, Infinity, "9999" as never])
      expect(
        salonQuote(cur, changed, { free: false, fee: 200 }, coin, "nam", NONE, TABLE).block,
        String(coin),
      ).toBe("coin");
    for (const fee of [Number.NaN, -1, 0.5, Infinity, "0" as never]) {
      const q = salonQuote(
        cur,
        changed,
        { free: false, fee },
        LOOK_SALON_FEE - 1,
        "nam",
        NONE,
        TABLE,
      );
      expect(q.cost, String(fee)).toBe(LOOK_SALON_FEE);
      expect(q.block).toBe("coin");
    }
    // phí 0 hợp lệ (máy chủ báo 0) thì miễn phí thật
    expect(salonQuote(cur, changed, { free: false, fee: 0 }, 0, "nam", NONE, TABLE)).toMatchObject({
      cost: 0,
      canApply: true,
    });
  });
});

describe("salon-model: tin lookSalon", () => {
  const cur = { ...base(), outfit: 1, skin: 2 };

  it("đóng gói bản nháp ĐÃ làm sạch; ô ngoài Thợ Tóc giữ như hiện có; bộ đọc của shared nhận lại đúng", () => {
    const draft = { ...cur, hair: 2, eyeColor: 5, outfit: 2, skin: 7, dyeA: 9 };
    const p = salonPayload("tho_toc", cur, draft, "nam", NONE, TABLE);
    expect(p).toBeDefined();
    expect(parseLookSalon(p)).toEqual(p); // đúng hợp đồng tin (shared)
    const sent = decodeLook(p!.look, "nam");
    expect(sent.hair).toBe(2);
    expect(sent.eyeColor).toBe(5);
    expect(sent.outfit).toBe(1); // không đổi
    expect(sent.skin).toBe(7); // da đổi được ở Thợ Tóc (#2658)
    expect(sent.dyeA).toBe(cur.dyeA); // nhuộm không thuộc Thợ Tóc: giữ
    expect(p!.look).toBe(encodeLook(normalizeSalonLook(draft, cur, "nam", NONE, TABLE)));
  });

  it("npcId sai dạng -> không gửi (undefined)", () => {
    for (const id of [
      "",
      "Tho_Toc",
      "1abc",
      "a b",
      "x".repeat(41),
      "../etc",
      "constructor ",
      null as never,
      5 as never,
    ])
      expect(salonPayload(id, cur, cur, "nam", NONE, TABLE), String(id)).toBeUndefined();
    expect(salonPayload("a", cur, cur, "nam", NONE, TABLE)).toBeDefined();
    expect(salonPayload("x".repeat(40), cur, cur, "nam", NONE, TABLE)).toBeDefined();
  });
});
