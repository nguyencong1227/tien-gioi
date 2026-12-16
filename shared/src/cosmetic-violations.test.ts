// Bộ kiểm cấu trúc bảng ngoại trang (mục 81): bảng thật sạch, và MỖI luật đều bắt được bảng hỏng tương ứng.
import { describe, expect, it } from "vitest";
import {
  COSMETICS,
  COSMETIC_NPCS,
  NPC_BY_ID,
  QUEST_BY_ID,
  cosmeticViolations,
  type CosmeticDef,
  type CosmeticNpcDef,
} from "./index";

const OK_FACE: CosmeticDef = {
  id: "face_ok",
  slot: "face",
  code: 1,
  name: "Mặt thử",
  desc: "Mặt khởi đầu thử.",
  for: "chung",
  source: { kind: "start" },
};
const OK_HAIR: CosmeticDef = {
  id: "hair_ok",
  slot: "hair",
  code: 1,
  name: "Tóc thử",
  desc: "Tóc khởi đầu thử.",
  for: "chung",
  source: { kind: "start" },
};
const BASE = [OK_FACE, OK_HAIR];
const QUEST_ID = Object.keys(QUEST_BY_ID)[0];
const NPC_ID = Object.keys(NPC_BY_ID)[0];
const SHOP_NPC: CosmeticNpcDef = { npcId: NPC_ID, role: "shop" };

const hat = (over: Partial<CosmeticDef> & Record<string, unknown> = {}): CosmeticDef =>
  ({
    id: "hat_x",
    slot: "hat",
    code: 1,
    name: "Mũ thử",
    desc: "Mũ thử nghiệm.",
    for: "chung",
    source: { kind: "shop", price: 300 },
    ...over,
  }) as CosmeticDef;

function errsOf(...extra: CosmeticDef[]): string[] {
  return cosmeticViolations([...BASE, ...extra], [SHOP_NPC]); // có người bán: các ca dưới không dính luật "mục shop cần NPC"
}

describe("cosmeticViolations", () => {
  it("bảng thật sạch", () => {
    expect(cosmeticViolations()).toEqual([]);
    expect(cosmeticViolations(COSMETICS)).toEqual([]);
    // Bảng NPC thật (hiện RỖNG theo ràng buộc mục 82) kết hợp bảng thật cũng phải sạch.
    expect(cosmeticViolations(COSMETICS, COSMETIC_NPCS)).toEqual([]);
  });

  it("bảng nền + một mục hợp lệ mỗi loại nguồn đều sạch", () => {
    const good = [
      hat({ id: "hat_shop", code: 1 }),
      hat({ id: "hat_ach", code: 2, source: { kind: "achievement", id: "kiep_2" } }),
      hat({ id: "hat_quest", code: 3, source: { kind: "quest", id: QUEST_ID } }),
      hat({ id: "hat_duyen", code: 4, source: { kind: "duyen", cost: 5 } }),
      hat({ id: "hat_start", code: 5, source: { kind: "start" } }),
      hat({ id: "hat_ev", code: 6, source: { kind: "event", tag: "le_hoi_1" } }),
      hat({ id: "hat_gone", code: 7, retired: true }),
    ];
    expect(errsOf(...good)).toEqual([]);
  });

  const BAD: [string, CosmeticDef, RegExp][] = [
    ["id sai khuôn", hat({ id: "Hat X" }), /id sai khuôn/],
    ["id quá ngắn", hat({ id: "h" }), /id sai khuôn/],
    ["ô lạ", hat({ slot: "constructor" as never }), /ô lạ/],
    ["code 0", hat({ code: 0 }), /code phải là số nguyên/],
    ["code âm", hat({ code: -1 }), /code phải là số nguyên/],
    ["code lẻ", hat({ code: 1.5 }), /code phải là số nguyên/],
    ["code quá lớn", hat({ code: 4096 }), /code phải là số nguyên/],
    ["tên rỗng", hat({ name: "  " }), /name rỗng/],
    ["tên quá dài", hat({ name: "x".repeat(41) }), /name dài quá/],
    ["mô tả thừa khoảng trắng", hat({ desc: "hai  dấu cách" }), /desc thừa khoảng trắng/],
    ["tên có chữ Hán", hat({ name: "Mũ \u5E3D" }), /name có chữ Hán/],
    ["mô tả có chữ Hán", hat({ desc: "Mũ \u5E3D thử." }), /desc có chữ Hán/],
    ["for lạ", hat({ for: "khac" as never }), /for lạ/],
    ["retired sai kiểu", hat({ retired: "yes" as never }), /retired phải là boolean/],
    ["thiếu source", hat({ source: undefined as never }), /thiếu source/],
    ["nguồn lạ", hat({ source: { kind: "mua_bang_tien_that" } as never }), /nguồn lạ/],
    ["giá quá thấp", hat({ source: { kind: "shop", price: 1 } }), /shop\.price/],
    ["giá quá cao", hat({ source: { kind: "shop", price: 1e9 } }), /shop\.price/],
    ["giá lẻ", hat({ source: { kind: "shop", price: 10.5 } }), /shop\.price/],
    ["Duyên 0", hat({ source: { kind: "duyen", cost: 0 } }), /duyen\.cost/],
    ["thành tựu không có", hat({ source: { kind: "achievement", id: "khong_co" } }), /thành tựu/],
    [
      "thành tựu là khoá prototype",
      hat({ source: { kind: "achievement", id: "constructor" } }),
      /thành tựu/,
    ],
    ["nhiệm vụ không có", hat({ source: { kind: "quest", id: "khong_co" } }), /nhiệm vụ/],
    ["nhiệm vụ là khoá prototype", hat({ source: { kind: "quest", id: "__proto__" } }), /nhiệm vụ/],
    ["trùm không có", hat({ source: { kind: "boss", id: "khong_co" } }), /trùm/],
    ["cấp tông quá thấp", hat({ source: { kind: "sect_level", level: 1 } }), /sect_level/],
    ["cấp tông quá cao", hat({ source: { kind: "sect_level", level: 99 } }), /sect_level/],
    ["nhãn sự kiện sai", hat({ source: { kind: "event", tag: "Le Hoi" } }), /event\.tag/],
  ];
  it.each(BAD)("bắt: %s", (_ten, d, re) => {
    expect(errsOf(d).join("\n")).toMatch(re);
  });

  it("bắt id trùng và mã trùng trong CÙNG ô (nhưng cùng mã ở ô khác thì được)", () => {
    expect(errsOf(hat({ id: "hat_a", code: 1 }), hat({ id: "hat_a", code: 2 })).join("\n")).toMatch(
      /id trùng/,
    );
    expect(errsOf(hat({ id: "hat_a", code: 1 }), hat({ id: "hat_b", code: 1 })).join("\n")).toMatch(
      /code 1 trùng trong ô hat/,
    );
    expect(
      errsOf(hat({ id: "hat_a", code: 1 }), hat({ id: "cloak_a", slot: "cloak", code: 1 })),
    ).toEqual([]);
  });

  it("mã của mục ĐÃ GỠ vẫn chiếm chỗ (không dùng lại)", () => {
    expect(
      errsOf(hat({ id: "hat_old", code: 1, retired: true }), hat({ id: "hat_new", code: 1 })).join(
        "\n",
      ),
    ).toMatch(/không được dùng lại/);
  });

  it("mỗi giới phải có mặt và tóc khởi đầu chưa gỡ", () => {
    expect(cosmeticViolations([])).toHaveLength(4); // nam + nữ x mặt + tóc
    expect(cosmeticViolations([OK_HAIR]).join("\n")).toMatch(
      /giới nam không có mục khởi đầu nào cho ô face/,
    );
    expect(cosmeticViolations([{ ...OK_FACE, retired: true }, OK_HAIR]).join("\n")).toMatch(
      /ô face/,
    );
    expect(
      cosmeticViolations([{ ...OK_FACE, source: { kind: "shop", price: 100 } }, OK_HAIR]).join(
        "\n",
      ),
    ).toMatch(/ô face/);
    // mặt riêng nam: nữ thiếu
    const out = cosmeticViolations([{ ...OK_FACE, for: "nam" }, OK_HAIR]).join("\n");
    expect(out).toMatch(/giới nu không có mục khởi đầu nào cho ô face/);
    expect(out).not.toMatch(/giới nam không có mục khởi đầu nào cho ô face/);
  });

  describe("NPC phục sức (COSMETIC_NPCS)", () => {
    const shopHat = hat({ id: "hat_shop", code: 1 });
    it("bảng thật có NPC thì id phải có trong NPCS; bảng RỖNG hợp lệ (E chưa thêm)", () => {
      expect(cosmeticViolations([...BASE], [])).toEqual([]);
      expect(cosmeticViolations([...BASE, shopHat], [SHOP_NPC])).toEqual([]);
      expect(cosmeticViolations([...BASE], [{ npcId: NPC_ID, role: "salon" }, SHOP_NPC])).toEqual(
        [],
      ); // một NPC hai vai
    });
    it("bắt NPC không có, vai lạ, trùng dòng, mục không phải đối tượng", () => {
      expect(
        cosmeticViolations(BASE, [{ npcId: "khong_co_npc", role: "shop" }]).join("\n"),
      ).toMatch(/không có trong NPCS/);
      expect(cosmeticViolations(BASE, [{ npcId: "constructor", role: "shop" }]).join("\n")).toMatch(
        /không có trong NPCS/,
      );
      expect(
        cosmeticViolations(BASE, [{ npcId: NPC_ID, role: "ban_hang" as never }]).join("\n"),
      ).toMatch(/vai lạ/);
      expect(cosmeticViolations(BASE, [SHOP_NPC, { ...SHOP_NPC }]).join("\n")).toMatch(
        /trùng vai shop/,
      );
      expect(() => cosmeticViolations(BASE, [null as never, 5 as never])).not.toThrow();
    });
    it("có mục shop (chưa gỡ) mà không NPC nào bán thì báo; chỉ có Thợ Tóc không đủ; mục shop đã gỡ thì không đòi", () => {
      expect(cosmeticViolations([...BASE, shopHat], []).join("\n")).toMatch(/không có NPC nào bán/);
      expect(
        cosmeticViolations([...BASE, shopHat], [{ npcId: NPC_ID, role: "salon" }]).join("\n"),
      ).toMatch(/không có NPC nào bán/);
      expect(cosmeticViolations([...BASE, { ...shopHat, retired: true }], [])).toEqual([]);
    });
  });

  it("không ném lỗi với mục không phải đối tượng", () => {
    expect(() => cosmeticViolations([null as never, 5 as never, ...BASE])).not.toThrow();
    expect(cosmeticViolations([null as never, ...BASE]).join("\n")).toMatch(/không phải đối tượng/);
  });
});

// Mục tiêu NỘI DUNG đợt 1 (mục 81 L6, #2003): guard số mục mỗi ô, tránh tụt lùi khi sửa tay.
// Sau ràng buộc mục 82 (14/12): COSMETICS chỉ còn mục NGUỒN THÀNH TỰU của ô E (y phục / hài / áo choàng / vũ khí);
// mọi mục shop + NPC chưa vào main (chuyển sang docs/NGOAI_TRANG_DE_XUAT.md), nên KHÔNG guard NPC nữa.
// Mũ (hat) + phụ kiện (accessory) là ô của D — dữ liệu để D thêm khi làm phần của D (xem docs/NGOAI_TRANG_DE_XUAT.md).
// Đây là NGƯỠNG tối thiểu (đủ mở tính năng); thêm sau không bị red. Màu (da / màu tóc / màu mắt / nhuộm) là bảng màu của I/B, KHÔNG ở COSMETICS.
describe("mục tiêu ngoại trang đợt 1 (#2003 L6)", () => {
  const countSlot = (slot: string): number =>
    COSMETICS.filter((c) => c.slot === slot && c.retired !== true).length;
  it("đạt số mục tối thiểu mỗi ô của E (legs = 0 ở đợt 1 theo thiết kế)", () => {
    expect(countSlot("face")).toBeGreaterThanOrEqual(6); // tóc / mặt của D (đã có trên main)
    expect(countSlot("hair")).toBeGreaterThanOrEqual(8);
    expect(countSlot("outfit")).toBeGreaterThanOrEqual(3);
    expect(countSlot("boots")).toBeGreaterThanOrEqual(1);
    expect(countSlot("cloak")).toBeGreaterThanOrEqual(2);
    expect(countSlot("weaponSkin")).toBeGreaterThanOrEqual(1);
    expect(countSlot("legs")).toBe(0);
  });
});
