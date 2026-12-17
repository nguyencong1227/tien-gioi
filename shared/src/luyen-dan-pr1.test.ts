// Lò Đan đợt 1 — đan lấp khe Trúc Cơ (#2026 PR 1, docs/NGHE_NHO_KINH_TE.md + docs/CAN_BANG.md): bốn đan hồi máu /
// linh lực ở mức GIỮA đan cấp 1 (40/50%) và cấp 2 (70%), luyện ở Lò đan (`lao_dan`). Hợp đồng chung (trạm hợp lệ,
// NPC tồn tại, `statusDescMatches`, nguồn vật phẩm) có ở `nghe-nho-contract.test.ts` / `item-sources.test.ts`;
// đây tập trung vào bốn đan + bốn công thức mới. Nguồn: nhóm đan hồi của Vạn Kiếp Tu Tiên, đổi số cho cân bằng.
import { describe, expect, it } from "vitest";
import { ITEM_VALUE, SELL_RATE, sellPrice } from "./currency";
import { COIN_CAP, DROP_TABLES, ITEM_BY_ID, NPC_BY_ID, RECIPES } from "./index";

/** Bốn đan lấp khe Trúc Cơ: id + loại hồi + tỉ lệ mong đợi (giữa đan cấp 1 và cấp 2). */
const PILL_SPEC = [
  { id: "hoan_hon_dan", kind: "healHp" as const, pct: 0.55 },
  { id: "tai_tao_dan", kind: "healHp" as const, pct: 0.6 },
  { id: "tu_linh_dan", kind: "healMp" as const, pct: 0.57 },
  { id: "nap_linh_dan", kind: "healMp" as const, pct: 0.63 },
] as const;
const PILL_IDS = PILL_SPEC.map((p) => p.id);

/** Công thức luyện bốn đan này ở Lò đan. */
const pillIdSet = new Set<string>(PILL_IDS);
const recipes = RECIPES.filter((r) => pillIdSet.has(r.output.itemId));

/** Nguyên liệu có rơi ra từ quái (dùng chung các ca kiểm). */
const droppable = new Set<string>();
for (const entries of Object.values(DROP_TABLES)) for (const e of entries) droppable.add(e.itemId);

/** Tầng đan hiện có: cấp 1 (40/50%) sellPrice 6, cấp 2 (70%) sellPrice 30 — đan mới phải nằm GIỮA. */
const TIER1_SELL = sellPrice("hoi_huyet_dan"); // 6
const TIER2_SELL = sellPrice("dai_hoi_huyet_dan"); // 30

describe("bốn đan lấp khe Trúc Cơ", () => {
  it("mỗi đan: consumable, effect healHp / healMp, tỉ lệ GIỮA đan cấp 1 và cấp 2", () => {
    for (const spec of PILL_SPEC) {
      const it = ITEM_BY_ID[spec.id]!;
      expect(it, spec.id).toBeDefined();
      expect(it.type, spec.id).toBe("consumable");
      const e = it.effect;
      expect(e?.kind, spec.id).toBe(spec.kind);
      const pct = (e as { pct: number }).pct;
      // HP: đan cấp 1 = 40%, cấp 2 = 70%; MP: cấp 1 = 50%, cấp 2 = 70% — đan mới nằm giữa (không trùng tầng).
      const lo = spec.kind === "healHp" ? 0.4 : 0.5;
      expect(pct, `${spec.id}: pct phải > đan cấp 1`).toBeGreaterThan(lo);
      expect(pct, `${spec.id}: pct phải < đan cấp 2`).toBeLessThan(0.7);
      expect(pct, spec.id).toBe(spec.pct);
    }
  });

  it("mô tả nêu đúng tỉ lệ % khớp effect (không chữ Hán)", () => {
    for (const spec of PILL_SPEC) {
      const it = ITEM_BY_ID[spec.id]!;
      expect(it.desc).toContain(`${Math.round(spec.pct * 100)}%`);
      expect(it.desc).not.toMatch(/[\u4e00-\u9fff]/);
    }
  });

  it("giá trị / giá bán neo GIỮA đan cấp 1 và cấp 2, khớp SELL_RATE", () => {
    for (const spec of PILL_SPEC) {
      const v = ITEM_VALUE[spec.id];
      expect(v, `${spec.id}: phải có trong ITEM_VALUE`).toBeGreaterThan(0);
      const sp = sellPrice(spec.id);
      expect(sp, `${spec.id}: sellPrice > đan cấp 1 (${TIER1_SELL})`).toBeGreaterThan(TIER1_SELL);
      expect(sp, `${spec.id}: sellPrice < đan cấp 2 (${TIER2_SELL})`).toBeLessThan(TIER2_SELL);
      expect(sp, `${spec.id}: sellPrice = floor(ITEM_VALUE x SELL_RATE)`).toBe(
        Math.floor((v ?? 0) * SELL_RATE),
      );
    }
  });

  it("đan hồi máu: Hoàn Hồn (55%) < Tái Tạo (60%); đan hồi linh: Tụ Linh (57%) < Nạp Linh (63%)", () => {
    const hp = (id: string) => (ITEM_BY_ID[id]!.effect as { pct: number }).pct;
    const mp = (id: string) => (ITEM_BY_ID[id]!.effect as { pct: number }).pct;
    expect(hp("hoan_hon_dan"), "Hoàn Hồn < Tái Tạo").toBeLessThan(hp("tai_tao_dan"));
    expect(mp("tu_linh_dan"), "Tụ Linh < Nạp Linh").toBeLessThan(mp("nap_linh_dan"));
  });
});

describe("bốn công thức luyện đan lấp khe Trúc Cơ (lao_dan)", () => {
  it("đủ bốn công thức, NPC Lò đan, mỗi công thức ra MỘT trong bốn đan", () => {
    expect(recipes, `số công thức=${recipes.length}`).toHaveLength(4);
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
      // Quy tắc của A (#2026 comment): coin > nửa giá bán thành phẩm.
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

// ĐỘT BIẾN ĐỎ: mỗi luật dưới đây KHÓA một số liệu thật — mutate dữ liệu -> test ĐỎ -> `git checkout --` phục hồi.
describe("luật khoá dữ liệu đan lấp khe Trúc Cơ (#2026 PR 1)", () => {
  it("(1) đột biến ĐỎ: sửa pct trong effect mà KHÔNG sửa desc -> desc nêu số cũ, lệch", () => {
    // Luật: desc phải nêu đúng % khớp effect. Đột biến: đổi pct (vd 0.55 -> 0.9) mà desc vẫn "55%" -> ĐỎ.
    for (const spec of PILL_SPEC) {
      const pct = (ITEM_BY_ID[spec.id]!.effect as { pct: number }).pct;
      expect(ITEM_BY_ID[spec.id]!.desc).toContain(`${Math.round(pct * 100)}%`);
    }
  });

  it("(2) đột biến ĐỎ: hạ phí coin xuống <= nửa giá bán -> sinh tiền, ĐỎ", () => {
    // Luật: coin > sellPrice/2. Đột biến: đặt coin = 0 (hoặc rất nhỏ) -> coin <= sellPrice/2 -> ĐỎ.
    for (const r of recipes) expect(r.coin, r.id).toBeGreaterThan(sellPrice(r.output.itemId) / 2);
  });

  it("(3) đột biến ĐỎ: bán đan mới giá = tầng cũ (sellPrice <= đan cấp 1 hoặc >= cấp 2) -> ĐỎ", () => {
    // Luật: sellPrice đan mới nằm giữa cấp 1 (6) và cấp 2 (30), không chạm tầng. Đột biến: đặt ITEM_VALUE = 12 (cấp 1) ->
    // sellPrice 6, không > 6 -> ĐỎ.
    for (const id of PILL_IDS) {
      const sp = sellPrice(id);
      expect(sp, id).toBeGreaterThan(TIER1_SELL);
      expect(sp, id).toBeLessThan(TIER2_SELL);
    }
  });

  it("(4) đột biến ĐỎ: công thức dùng nguyên liệu không rơi từ quái -> ĐỎ", () => {
    // Luật: mọi nguyên liệu phải có nguồn rơi. Đột biến: đổi ingredient thành id không rơi -> ĐỎ.
    for (const r of recipes)
      for (const inp of r.inputs)
        expect(droppable.has(inp.itemId), `${r.id}:${inp.itemId} phải có nguồn rơi`).toBe(true);
  });
});
