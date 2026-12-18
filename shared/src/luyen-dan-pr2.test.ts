// Lò Đan đợt 2 — đan bạo phát gắn empower (#2026 PR 2, docs/NGHE_NHO_KINH_TE.md + docs/CAN_BANG.md): ba đan uống giữa
// trận để nhân sát thương chiêu (`empower`, mục 51) trong 8 giây, luyện ở Lò đan (`lao_dan`). Hợp đồng chung (trạm hợp
// lệ, NPC tồn tại, `statusDescMatches`, nguồn vật phẩm) có ở `nghe-nho-contract.test.ts` / `item-sources.test.ts`;
// đây tập trung vào ba đan + ba công thức mới + luật hồi chiêu (nit của B). Nguồn: nhóm đan bạo phát (`tran.bao_phat`)
// của Vạn Kiếp Tu Tiên, remap nguyên liệu + đổi tên hiển thị (docs/NGUON_NOI_DUNG.md).
import { describe, expect, it } from "vitest";
import { ITEM_VALUE, SELL_RATE, sellPrice } from "./currency";
import { COIN_CAP, DROP_TABLES, ITEM_BY_ID, NPC_BY_ID, RECIPES, STATUSES } from "./index";

/** Ba đan bạo phát: id + tỉ lệ empower mong đợi (tăng dần theo bậc LK -> TC). */
const PILL_SPEC = [
  { id: "trang_dam_dan", ratio: 0.2 },
  { id: "bao_huyet_dan", ratio: 0.25 },
  { id: "loi_am_dan", ratio: 0.3 },
] as const;
const PILL_IDS = PILL_SPEC.map((p) => p.id);
const empowerStatus = STATUSES.find((s) => s.id === "empower")!;

/** Công thức luyện ba đan này ở Lò đan. */
const pillIdSet = new Set<string>(PILL_IDS);
const recipes = RECIPES.filter((r) => pillIdSet.has(r.output.itemId));

/** Nguyên liệu có rơi ra từ quái (dùng chung các ca kiểm). */
const droppable = new Set<string>();
for (const entries of Object.values(DROP_TABLES)) for (const e of entries) droppable.add(e.itemId);

/** Hồi chiêu đan cấp 1 (8000) và cấp 2 (10000) — đan lấp khe + đan bạo phát phải nằm GIỮA (nit của B). */
const LVL1_CD = ITEM_BY_ID.hoi_huyet_dan!.cooldown!; // 8000
const LVL2_CD = ITEM_BY_ID.dai_hoi_huyet_dan!.cooldown!; // 10000

describe("ba đan bạo phát (trang_dam_dan / bao_huyet_dan / loi_am_dan)", () => {
  it("mỗi đan: consumable, effect kind `status`, id `empower`, ratio đúng, ms = trần 8000", () => {
    for (const spec of PILL_SPEC) {
      const it = ITEM_BY_ID[spec.id]!;
      expect(it, spec.id).toBeDefined();
      expect(it.type, spec.id).toBe("consumable");
      const e = it.effect;
      expect(e?.kind, spec.id).toBe("status");
      expect((e as { id?: unknown })?.id, spec.id).toBe("empower");
      expect((e as { ratio: number }).ratio, spec.id).toBe(spec.ratio);
      expect((e as { ms: number }).ms, spec.id).toBe(empowerStatus.maxMs);
    }
  });

  it("ratio trong khung empower (0 < ratio <= trần), tăng dần theo bậc, KHÔNG chạm trần +50%", () => {
    const ratios = PILL_SPEC.map((p) => (ITEM_BY_ID[p.id]!.effect as { ratio: number }).ratio);
    for (const r of ratios) {
      expect(r, "ratio > 0").toBeGreaterThan(0);
      expect(r, `ratio <= trần ${empowerStatus.maxRatio}`).toBeLessThanOrEqual(
        empowerStatus.maxRatio,
      );
    }
    expect(ratios[0], "Tráng Đảm < Bạo Huyết").toBeLessThan(ratios[1]);
    expect(ratios[1], "Bạo Huyết < Lôi Âm").toBeLessThan(ratios[2]);
  });

  it("mô tả nêu đúng % + '8 giây' khớp effect (không chữ Hán)", () => {
    for (const spec of PILL_SPEC) {
      const it = ITEM_BY_ID[spec.id]!;
      expect(it.desc).toContain(`${Math.round(spec.ratio * 100)}%`);
      expect(it.desc).toContain("8 giây");
      expect(it.desc).not.toMatch(/[\u4e00-\u9fff]/);
    }
  });

  it("giá trị / giá bán > 0, khớp SELL_RATE; bán được nên coin phải >> sellPrice (luyện rồi bán KHÔNG lời)", () => {
    for (const spec of PILL_SPEC) {
      const v = ITEM_VALUE[spec.id];
      expect(v, `${spec.id}: phải có trong ITEM_VALUE`).toBeGreaterThan(0);
      expect(sellPrice(spec.id), `${spec.id}: sellPrice = floor(v x SELL_RATE)`).toBe(
        Math.floor((v ?? 0) * SELL_RATE),
      );
    }
  });

  it("hồi chiêu nằm GIỮA đan cấp 1 (8000) và cấp 2 (10000) — bao gồm cả đan lấp khe PR1 (nit của B: chặn đột biến thái quá)", () => {
    // Luật: đan lấp khe Trúc Cơ (PR1) + đan bạo phát (PR2) đều có hồi chiêu trong dải (cấp 1, cấp 2), để buff chiến
    // đấu / hồi máu tầng giữa nhịp độ tương đương. Đột biến B bắt được: đổi tai_tao_dan 9s -> 12s (> cấp 2) vẫn xanh
    // vì KHÔNG có test giữ dải -> ca này buộc mọi đan trong nhóm ở trong dải.
    const band = ["hoan_hon_dan", "tai_tao_dan", "tu_linh_dan", "nap_linh_dan", ...PILL_IDS];
    for (const id of band) {
      const cd = ITEM_BY_ID[id]!.cooldown;
      expect(cd, `${id}: hồi chiêu phải có`).toBeTypeOf("number");
      expect(cd, `${id}: > đan cấp 1 (${LVL1_CD})`).toBeGreaterThan(LVL1_CD);
      expect(cd, `${id}: < đan cấp 2 (${LVL2_CD})`).toBeLessThan(LVL2_CD);
    }
  });
});

describe("ba công thức luyện đan bạo phát (lao_dan)", () => {
  it("đủ ba công thức, NPC Lò đan, mỗi công thức ra MỘT trong ba đan", () => {
    expect(recipes, `số công thức=${recipes.length}`).toHaveLength(3);
    for (const r of recipes) {
      expect(r.npcId).toBe("lao_dan");
      expect(NPC_BY_ID.lao_dan).toBeDefined();
      expect(PILL_IDS).toContain(r.output.itemId);
    }
  });

  it("nguyên liệu tồn tại, rơi từ quái, số lượng trong (0, stack]", () => {
    for (const r of recipes)
      for (const inp of r.inputs) {
        expect(ITEM_BY_ID[inp.itemId], `${r.id}: ${inp.itemId} không tồn tại`).toBeDefined();
        expect(droppable.has(inp.itemId), `${r.id}: ${inp.itemId} không rơi từ quái`).toBe(true);
        expect(inp.qty, r.id).toBeGreaterThan(0);
        expect(inp.qty, r.id).toBeLessThanOrEqual(ITEM_BY_ID[inp.itemId]!.stack);
      }
  });

  it("phí `coin` nguyên dương <= COIN_CAP, luôn > NỬA giá bán thành phẩm (chống sinh tiền)", () => {
    for (const r of recipes) {
      expect(Number.isInteger(r.coin), r.id).toBe(true);
      expect(r.coin, r.id).toBeGreaterThan(0);
      expect(r.coin, r.id).toBeLessThanOrEqual(COIN_CAP);
      expect(
        r.coin,
        `${r.id}: coin > sellPrice/2 = ${sellPrice(r.output.itemId) / 2}`,
      ).toBeGreaterThan(sellPrice(r.output.itemId) / 2);
    }
  });

  it("KHÔNG công thức nào lời hơn bán thành phẩm: sellPrice(đầu ra) <= tổng giá bán nguyên liệu + phí", () => {
    for (const r of recipes) {
      const inputVal = r.inputs.reduce((s, i) => s + sellPrice(i.itemId) * i.qty, 0);
      const profit = sellPrice(r.output.itemId) - (inputVal + (r.coin ?? 0));
      expect(profit, `${r.id}: luyện rồi bán không được lời`).toBeLessThanOrEqual(0);
    }
  });
});

// KHOÁ DỮ LIỆU: mỗi ca dưới đây KHÓA một số liệu thật (assert trên dữ liệu, KHÔNG tự mutate). Muốn chứng minh ca có
// răng: mutate tay số liệu tương ứng (vd đổi ratio) -> ca ĐỎ -> `git checkout --` phục hồi (A dặn đổi tên: tên cũ
// "đột biến ĐỎ" dễ hiểu nhầm là ca tự chạy đột biến, thực ra chỉ khoá luật).
describe("khoá dữ liệu đan bạo phát (#2026 PR 2)", () => {
  it("(1) khoá desc: % trong desc phải khớp ratio effect (mutate ratio mà KHÔNG đổi desc -> lệch, ĐỎ)", () => {
    // Luật: desc phải nêu đúng % khớp effect. Mutate: đổi ratio (vd 0.2 -> 0.4) mà desc vẫn "20%" -> ĐỎ.
    for (const spec of PILL_SPEC) {
      const ratio = (ITEM_BY_ID[spec.id]!.effect as { ratio: number }).ratio;
      expect(ITEM_BY_ID[spec.id]!.desc).toContain(`${Math.round(ratio * 100)}%`);
    }
  });

  it("(2) khoá phí: coin phải > nửa giá bán (mutate coin = 0 -> <= nửa giá, sinh tiền, ĐỎ)", () => {
    // Luật: coin > sellPrice/2. Mutate: đặt coin = 0 -> coin <= sellPrice/2 -> ĐỎ.
    for (const r of recipes) expect(r.coin, r.id).toBeGreaterThan(sellPrice(r.output.itemId) / 2);
  });

  it("(3) khoá hồi chiêu: đan bạo phát trong dải (cấp 1 8000, cấp 2 10000) (mutate cd = 12000 -> thoát dải, ĐỎ)", () => {
    // Luật: hồi chiêu đan bạo phát trong dải (8000, 10000). Mutate: đặt cooldown = 12000 (> cấp 2) -> ĐỎ.
    for (const id of PILL_IDS) {
      const cd = ITEM_BY_ID[id]!.cooldown!;
      expect(cd, id).toBeGreaterThan(LVL1_CD);
      expect(cd, id).toBeLessThan(LVL2_CD);
    }
  });

  it("(4) khoá nguyên liệu: mọi input công thức phải có nguồn rơi (mutate input -> id không rơi, ĐỎ)", () => {
    // Luật: mọi nguyên liệu phải có nguồn rơi. Mutate: đổi ingredient thành id không rơi -> ĐỎ.
    for (const r of recipes)
      for (const inp of r.inputs)
        expect(droppable.has(inp.itemId), `${r.id}:${inp.itemId} phải có nguồn rơi`).toBe(true);
  });

  it("(5) khoá trần empower: ratio <= +50% (mutate ratio = 0.6 -> vượt trần, phá cân bằng buff sát thương, ĐỎ)", () => {
    // Luật: ratio <= EMPOWER_MAX_RATIO. Mutate: đặt ratio = 0.6 -> > trần -> ĐỎ.
    for (const id of PILL_IDS) {
      const ratio = (ITEM_BY_ID[id]!.effect as { ratio: number }).ratio;
      expect(ratio, id).toBeLessThanOrEqual(empowerStatus.maxRatio);
    }
  });
});
