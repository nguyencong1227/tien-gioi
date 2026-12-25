// Mô hình cửa hàng phục sức "cosshop" (#2658 phần d): danh sách bán, trạng thái từng dòng, chữ nút, và tin `lookBuy` KHỚP luật của máy chủ (`server/src/systems/look.ts`).
import {
  COSMETIC_NPCS,
  COSMETICS,
  defaultLook,
  parseLookBuy,
  type CosmeticDef,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import {
  shopBuyPayload,
  shopButtonLabel,
  shopCatalog,
  shopGroups,
  shopMissingText,
  shopPrice,
  shopPriceText,
  shopRowAria,
  shopRows,
  shopTryOn,
} from "./cosshop-model";

const mk = (
  over: Partial<CosmeticDef> & Pick<CosmeticDef, "id" | "slot" | "code">,
): CosmeticDef => ({
  name: over.id,
  desc: "Mô tả đủ câu.",
  for: "chung",
  source: { kind: "shop", price: 1000 },
  ...over,
});

/** Bảng mẫu: hai mũ (giá khác nhau), hai phụ kiện, một mục dành riêng nữ, một mục đã gỡ, một mục không bán (khởi đầu, thành tựu). */
const TABLE: CosmeticDef[] = [
  mk({ id: "acc_b", slot: "accessory", code: 3, source: { kind: "shop", price: 2600 } }),
  mk({ id: "hat_dat", slot: "hat", code: 3, source: { kind: "shop", price: 3500 } }),
  mk({ id: "hat_re", slot: "hat", code: 2, source: { kind: "shop", price: 1800 } }),
  mk({ id: "acc_a", slot: "accessory", code: 2, source: { kind: "shop", price: 1800 } }),
  mk({ id: "hat_nu", slot: "hat", code: 4, for: "nu", source: { kind: "shop", price: 900 } }),
  mk({ id: "hat_go", slot: "hat", code: 5, retired: true, source: { kind: "shop", price: 100 } }),
  mk({ id: "hat_dau", slot: "hat", code: 1, source: { kind: "start" } }),
  mk({ id: "acc_tt", slot: "accessory", code: 4, source: { kind: "achievement", id: "x" } }),
];

describe("cosshop-model: danh sách bán", () => {
  it("chỉ mục `shop` chưa gỡ và hợp giới; xếp theo ô, giá tăng dần, mã", () => {
    const nam = shopCatalog("nam", TABLE).map((d) => d.id);
    // thứ tự ô theo COSMETIC_SLOTS: mũ trước phụ kiện; trong ô: giá tăng dần
    expect(nam).toEqual(["hat_re", "hat_dat", "acc_a", "acc_b"]);
    // mục dành riêng nữ chỉ hiện cho nữ, và chen đúng chỗ theo giá
    expect(shopCatalog("nu", TABLE).map((d) => d.id)).toEqual([
      "hat_nu",
      "hat_re",
      "hat_dat",
      "acc_a",
      "acc_b",
    ]);
  });

  it("không bán mục đã gỡ, mục khởi đầu, mục nguồn thành tựu; bảng không có hàng thì rỗng", () => {
    const ids = shopCatalog("nam", TABLE).map((d) => d.id);
    for (const khong of ["hat_go", "hat_dau", "acc_tt"]) expect(ids).not.toContain(khong);
    expect(shopCatalog("nam", [])).toEqual([]);
    expect(shopRows("nam", new Set(), 99999, [])).toEqual([]);
  });

  it("bảng thật: mọi mục bán có giá nguyên dương, id không trùng, mã duy nhất trong ô", () => {
    const cat = shopCatalog("nam").concat(shopCatalog("nu"));
    for (const d of cat) {
      expect(Number.isInteger(shopPrice(d)), d.id).toBe(true);
      expect(shopPrice(d), d.id).toBeGreaterThan(0);
    }
    const seen = new Set<string>();
    for (const d of COSMETICS) {
      const k = `${d.slot}:${d.code}`;
      expect(seen.has(k), `${d.id}: mã trùng trong ô`).toBe(false);
      seen.add(k);
    }
  });
});

describe("cosshop-model: dữ liệu thật", () => {
  it("có người bán (vai `shop`) thì cửa hàng KHÔNG rỗng ở cả hai giới, và mỗi món bán có mã ô hợp lệ để mặc thử", () => {
    const co = COSMETIC_NPCS.some((n) => n.role === "shop");
    for (const g of ["nam", "nu"] as const) {
      const cat = shopCatalog(g);
      if (co) expect(cat.length, `${g}: có NPC bán mà cửa hàng rỗng`).toBeGreaterThan(0);
      for (const d of cat) {
        const thu = shopTryOn(defaultLook(g), d);
        expect(thu[d.slot as keyof typeof thu], d.id).toBe(d.code);
      }
    }
  });
});

describe("cosshop-model: trạng thái từng dòng", () => {
  it("đủ tiền, đã có, thiếu tiền (kể cả đúng bằng giá)", () => {
    const rows = shopRows("nam", new Set(["hat_dat"]), 1800, TABLE);
    const by = Object.fromEntries(rows.map((r) => [r.def.id, r]));
    expect(by.hat_re).toMatchObject({ owned: false, affordable: true, missing: 0, canBuy: true });
    expect(by.hat_dat).toMatchObject({ owned: true, affordable: false, missing: 0, canBuy: false });
    expect(by.acc_b).toMatchObject({
      owned: false,
      affordable: false,
      missing: 800,
      canBuy: false,
    });
    expect(by.acc_a.canBuy).toBe(true); // đúng bằng giá vẫn mua được
  });

  it("ví hỏng (NaN, âm, Infinity không phải số hữu hạn) coi như 0: không dòng nào mua được", () => {
    for (const coin of [Number.NaN, -5, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const rows = shopRows("nam", new Set(), coin, TABLE);
      expect(
        rows.every((r) => !r.canBuy),
        String(coin),
      ).toBe(true);
      expect(
        rows.every((r) => Number.isFinite(r.missing)),
        String(coin),
      ).toBe(true);
    }
  });

  it("giá hỏng trong bảng (NaN, âm, phân số) không làm hiện số vô lý", () => {
    expect(
      shopPrice(mk({ id: "x", slot: "hat", code: 9, source: { kind: "shop", price: Number.NaN } })),
    ).toBe(0);
    expect(
      shopPrice(mk({ id: "x", slot: "hat", code: 9, source: { kind: "shop", price: -3 } })),
    ).toBe(0);
    expect(
      shopPrice(mk({ id: "x", slot: "hat", code: 9, source: { kind: "shop", price: 12.9 } })),
    ).toBe(12);
    expect(shopPrice(mk({ id: "x", slot: "hat", code: 9, source: { kind: "start" } }))).toBe(0);
  });

  it("nhóm theo ô, giữ thứ tự, tiêu đề lấy từ bảng tên ô", () => {
    const g = shopGroups(shopRows("nam", new Set(), 0, TABLE));
    expect(g.map((x) => [x.slot, x.name, x.rows.length])).toEqual([
      ["hat", "Mũ phát quan", 2],
      ["accessory", "Phụ kiện", 2],
    ]);
    expect(shopGroups([])).toEqual([]);
  });
});

describe("cosshop-model: chữ", () => {
  it("giá có nhóm nghìn theo vi-VN (dấu chấm); số lạ in 0", () => {
    expect(shopPriceText(1800)).toBe("1.800 Linh thạch");
    expect(shopPriceText(1234567)).toBe("1.234.567 Linh thạch");
    expect(shopPriceText(950)).toBe("950 Linh thạch");
    expect(shopPriceText(Number.NaN)).toBe("0 Linh thạch");
    expect(shopPriceText(-7)).toBe("0 Linh thạch");
  });

  it("nút: Mua / Đã có / Thiếu tiền (số thiếu ở dòng phụ); câu đọc màn hình nêu tên, ô, giá, tình trạng", () => {
    const rows = shopRows("nam", new Set(["hat_dat"]), 1800, TABLE);
    const by = Object.fromEntries(rows.map((r) => [r.def.id, r]));
    expect(shopButtonLabel(by.hat_re)).toBe("Mua");
    expect(shopButtonLabel(by.hat_dat)).toBe("Đã có");
    expect(shopButtonLabel(by.acc_b)).toBe("Thiếu tiền"); // ngắn: số thiếu ghi ở dòng phụ dưới giá
    expect(shopMissingText(by.acc_b)).toBe("Thiếu 800 Linh thạch");
    expect(shopMissingText(by.hat_re)).toBe(""); // đủ tiền
    expect(shopMissingText(by.hat_dat)).toBe(""); // đã có
    expect(shopRowAria(by.hat_re)).toBe("hat_re, Mũ phát quan, giá 1.800 Linh thạch, mua được");
    expect(shopRowAria(by.hat_dat)).toContain("đã có");
    expect(shopRowAria(by.acc_b)).toContain("thiếu 800 Linh thạch");
  });
});

describe("cosshop-model: tin lookBuy", () => {
  const rows = shopRows("nam", new Set(["hat_dat"]), 1800, TABLE);
  const by = Object.fromEntries(rows.map((r) => [r.def.id, r]));

  it("chỉ gửi khi mua được; tin KHỚP bộ đọc `parseLookBuy` của máy chủ", () => {
    const msg = shopBuyPayload("tong_cam_nhi", by.hat_re);
    expect(msg).toEqual({ npcId: "tong_cam_nhi", id: "hat_re" });
    expect(parseLookBuy(msg)).toEqual(msg);
  });

  it("không gửi thứ chắc chắn bị từ chối: đã có, thiếu tiền, id NPC / món sai văn phạm", () => {
    expect(shopBuyPayload("tong_cam_nhi", by.hat_dat)).toBeUndefined(); // đã có
    expect(shopBuyPayload("tong_cam_nhi", by.acc_b)).toBeUndefined(); // thiếu tiền
    for (const npc of ["", "Tong Cam Nhi", "1abc", "a".repeat(41), "tong-cam-nhi"])
      expect(shopBuyPayload(npc, by.hat_re), npc).toBeUndefined();
    const hong = shopRows("nam", new Set(), 99999, [mk({ id: "Hat Hong", slot: "hat", code: 9 })]);
    expect(shopBuyPayload("tong_cam_nhi", hong[0])).toBeUndefined(); // id món sai văn phạm
  });
});

describe("cosshop-model: mặc thử", () => {
  const look = defaultLook("nam");
  const hat = TABLE.find((d) => d.id === "hat_re")!;

  it("đặt mã của món vào đúng ô, giữ nguyên mọi ô khác và KHÔNG sửa ngoại hình gốc", () => {
    const thu = shopTryOn(look, hat);
    expect(thu.hat).toBe(hat.code);
    expect({ ...thu, hat: look.hat }).toEqual(look);
    expect(look.hat).not.toBe(hat.code); // bản gốc không bị đổi
    expect(thu).not.toBe(look);
  });

  it("không có món thì trả đúng ngoại hình hiện có; mỗi ô mã đều đặt được", () => {
    expect(shopTryOn(look, undefined)).toBe(look);
    for (const slot of [
      "outfit",
      "legs",
      "boots",
      "hat",
      "cloak",
      "accessory",
      "weaponSkin",
    ] as const) {
      const d = mk({ id: `x_${slot}`, slot, code: 7 });
      expect(shopTryOn(look, d)[slot], slot).toBe(7);
    }
  });
});
