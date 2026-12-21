// Vật phẩm Hợp Thể của U Hồn Điện, lát 8-B1 của #1663 (mục 75 đợt 2; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5.1 / 5.3, khung `docs/KHUNG_HOA_THAN.md` mục 4.2): năm nguyên liệu Hạt tộc,
// bộ VII (kiếm, bào, phù, hài, ngọc bội), năm công thức rèn ở thợ rèn Sa Lão Thiết (Vọng Quan) và bảng rơi của sáu loài thường + hai trùm Hạt. Bộ VII TÁCH khỏi `HOA_THAN_RECIPES` và `LUYEN_HU_RECIPES`.
// Bảng rơi và công thức chỉ cần "đủ dùng, không chết": số cân bằng đo ở lát cho sinh (8-A3, `docs/CAN_BANG.md`), vì quái CHƯA sinh.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  HOA_THAN_RECIPES,
  HOP_THE_RECIPES,
  ITEM_BY_ID,
  ITEM_VALUE,
  LUYEN_HU_RECIPES,
  NPC_BY_ID,
  NPCS,
  RECIPES,
  U_HON_DIEN_ID,
  getMap,
  sellPrice,
} from "./index";
import { adoptTiledMapFiles } from "./map-files";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const MATS = [
  "nang_doc_hat",
  "gai_doc_hat_vuong",
  "duoi_cuu_tiet",
  "tuy_tu_sa",
  "kim_vi_cat",
] as const;
const GEAR = ["kiem_hat_vi", "bao_sa_giap", "kim_sa_phu", "sa_hanh_ngoa", "tu_sa_boi"] as const;
const THUONG = [
  "sa_hat",
  "me_hat_ve",
  "thiet_giap_hat",
  "huyet_vi_hat",
  "cuu_tiet_hat",
  "thien_doc_hat",
] as const;
const TRUM = ["tu_sa_hat_vuong", "hat_hoang_thu_lang"] as const;
/** Nguyên liệu CHỈ rơi từ trùm (tủy Tử Sa): không tính số lần hạ quái thường. */
const CHI_TRUM = ["tuy_tu_sa"] as const;
const avgDrop = (d: { chance: number; min: number; max: number }) =>
  d.chance * ((d.min + d.max) / 2);
/** Số lần hạ `monsterId` trung bình để đủ `qty` nguyên liệu; Infinity nếu loài đó không rơi. */
const killsOf = (monsterId: string, itemId: string, qty: number) => {
  const d = DROP_TABLES[monsterId].find((x) => x.itemId === itemId);
  return d ? qty / avgDrop(d) : Infinity;
};
const killsFor = (itemId: string, qty: number) =>
  Math.min(...THUONG.map((m) => killsOf(m, itemId, qty)));

describe("Hợp Thể U Hồn Điện: nguyên liệu, bộ VII, thợ rèn Vọng Quan (#1663 lát 8-B1)", () => {
  it("năm nguyên liệu (material, độ hiếm >= 3, có giá, có mô tả) và năm món bộ VII (equip, độ hiếm 4, reqRealm 7, có giá) có thật", () => {
    for (const id of MATS) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("material");
      expect(it.rarity, id).toBeGreaterThanOrEqual(3);
      expect(it.desc.length, id).toBeGreaterThan(20);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
    expect(ITEM_BY_ID.tuy_tu_sa.rarity).toBe(4); // tủy Tử Sa: món hiếm nhất, chỉ từ trùm
    for (const id of GEAR) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("equip");
      expect(it.rarity, id).toBe(4);
      expect([it.equip!.reqRealm, it.equip!.reqTier], id).toEqual([7, 0]);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
  });

  it("chỉ số bộ VII đúng KHUNG 4.2: kiếm công 295, bào máu 3.693, phù mp 605 + tốc độ 28 (giữ +28), cao hơn bộ VI; hài tốc độ GIỮ +24, giáp +1; ngọc bội theo tỉ lệ bào / phù", () => {
    expect(ITEM_BY_ID.kiem_hat_vi.equip).toMatchObject({ slot: "weapon", stats: { atk: 295 } });
    expect(ITEM_BY_ID.bao_sa_giap.equip).toMatchObject({ slot: "robe", stats: { hp: 3693 } });
    expect(ITEM_BY_ID.kim_sa_phu.equip).toMatchObject({
      slot: "talisman",
      stats: { mp: 605, speed: 28 },
    });
    expect(ITEM_BY_ID.kim_sa_phu.equip!.stats.speed).toBe(
      ITEM_BY_ID.phu_cot_long.equip!.stats.speed,
    );
    expect(ITEM_BY_ID.kiem_hat_vi.equip!.stats.atk!).toBeGreaterThan(
      ITEM_BY_ID.kiem_giac_giao.equip!.stats.atk!,
    );
    expect(ITEM_BY_ID.bao_sa_giap.equip!.stats.hp!).toBeGreaterThan(
      ITEM_BY_ID.bao_lan_giao.equip!.stats.hp!,
    );
    expect(ITEM_BY_ID.kim_sa_phu.equip!.stats.mp!).toBeGreaterThan(
      ITEM_BY_ID.phu_cot_long.equip!.stats.mp!,
    );
    const hai = ITEM_BY_ID.sa_hanh_ngoa.equip!;
    const hai6 = ITEM_BY_ID.trieu_hanh_ngoa.equip!;
    const hai5 = ITEM_BY_ID.huyet_anh_ngoa.equip!;
    const boi = ITEM_BY_ID.tu_sa_boi.equip!;
    const boi6 = ITEM_BY_ID.vong_xuyen_boi.equip!;
    const boi5 = ITEM_BY_ID.huyet_tinh_boi.equip!;
    expect([hai.slot, boi.slot]).toEqual(["boots", "jade"]);
    expect(hai.stats.speed).toBe(hai6.stats.speed);
    expect(hai.stats.speed).toBe(hai5.stats.speed);
    expect(hai.stats.guard!).toBe(hai6.stats.guard! + 1);
    // ngọc bội: hp x(3693 / 1168), mp x(605 / 262) so với bộ V (làm tròn), cùng tỉ lệ bào / phù VII so với bộ V
    expect(boi.stats.hp).toBe(Math.round((boi5.stats.hp! * 3693) / 1168));
    expect(boi.stats.mp).toBe(Math.round((boi5.stats.mp! * 605) / 262));
    expect(boi.stats.cdr!).toBe(boi6.stats.cdr! + 1);
    expect(boi.stats.hp!).toBeGreaterThan(boi6.stats.hp!);
    expect(boi.stats.mp!).toBeGreaterThan(boi6.stats.mp!);
  });

  it("bảng rơi: nang độc từ Sa Hạt / Thiết Giáp / Huyết Vĩ; gai độc từ Mê Hạt Vệ / Cửu Tiết + Tử Sa; đuôi Cửu Tiết từ Cửu Tiết / Thiên Độc + CẢ hai trùm; kim đuôi cát CHỈ từ Thiên Độc; tủy Tử Sa CHỈ từ hai trùm (Hạt Hoàng 100 %)", () => {
    const has = (m: string, i: string) => DROP_TABLES[m].some((d) => d.itemId === i);
    for (const t of ["sa_hat", "thiet_giap_hat", "huyet_vi_hat"])
      expect(has(t, "nang_doc_hat"), t).toBe(true);
    for (const t of ["me_hat_ve", "cuu_tiet_hat", "tu_sa_hat_vuong"])
      expect(has(t, "gai_doc_hat_vuong"), t).toBe(true);
    for (const t of ["cuu_tiet_hat", "thien_doc_hat", ...TRUM])
      expect(has(t, "duoi_cuu_tiet"), t).toBe(true);
    expect(THUONG.filter((t) => has(t, "kim_vi_cat"))).toEqual(["thien_doc_hat"]);
    for (const t of TRUM) expect(has(t, "kim_vi_cat"), t).toBe(false);
    const tuy = DROP_TABLES.hat_hoang_thu_lang.find((x) => x.itemId === "tuy_tu_sa")!;
    expect(tuy, "Hạt Hoàng -> tuy_tu_sa").toBeDefined();
    expect(tuy.chance).toBe(1);
    expect(has("tu_sa_hat_vuong", "tuy_tu_sa")).toBe(true);
    // quái thường KHÔNG rơi nguyên liệu chỉ-từ-trùm
    for (const t of THUONG) for (const m of CHI_TRUM) expect(has(t, m), `${t} -> ${m}`).toBe(false);
    // ngoài vai thì không rơi: Sa Hạt / Thiết Giáp / Huyết Vĩ chỉ rơi nang độc
    for (const t of ["sa_hat", "thiet_giap_hat", "huyet_vi_hat"])
      for (const m of ["gai_doc_hat_vuong", "duoi_cuu_tiet", "tuy_tu_sa", "kim_vi_cat"])
        expect(has(t, m), `${t} -> ${m}`).toBe(false);
    // trùm chương rơi CHẮC đuôi Cửu Tiết; trùm nhỏ rơi đuôi ít hơn trùm chương
    const duoiHoang = DROP_TABLES.hat_hoang_thu_lang.find((d) => d.itemId === "duoi_cuu_tiet")!;
    expect(duoiHoang.chance).toBe(1);
    expect(
      avgDrop(DROP_TABLES.tu_sa_hat_vuong.find((d) => d.itemId === "duoi_cuu_tiet")!),
    ).toBeLessThan(avgDrop(duoiHoang));
    for (const id of [...THUONG, ...TRUM])
      for (const d of DROP_TABLES[id])
        expect(ITEM_BY_ID[d.itemId], `${id} -> ${d.itemId}`).toBeDefined();
    // loài ngoài U Hồn Điện (Triều Khư, Uy Vân, Lang Hoang) KHÔNG rơi các nguyên liệu này
    for (const id of [
      "giao_hoang",
      "han_giao_ho_ve",
      "nich_hon",
      "cuong_thi",
      "huyet_ma_ho_phap",
      "da_lang",
      "thien_lang_vuong",
    ])
      for (const m of MATS) expect(has(id, m), `${id} -> ${m}`).toBe(false);
  });

  it("rèn: đúng năm công thức ở thợ rèn Vọng Quan, mỗi món một công thức, CÓ phí, bán lại thành phẩm luôn lỗ, dùng ĐỦ năm nguyên liệu (không nguyên liệu chết), gom được trong 10-80 lần hạ quái", () => {
    expect(HOP_THE_RECIPES).toHaveLength(5);
    expect(RECIPES.filter((r) => r.npcId === "tho_ren_vong_quan")).toEqual(HOP_THE_RECIPES);
    expect(HOP_THE_RECIPES.map((r) => r.output.itemId).sort()).toEqual([...GEAR].sort());
    const used = new Map<string, number>();
    for (const r of HOP_THE_RECIPES) {
      expect(r.coin ?? 0, r.id).toBeGreaterThan(0);
      let mats = 0;
      for (const i of r.inputs) {
        expect(MATS as readonly string[], `${r.id}: ${i.itemId}`).toContain(i.itemId);
        expect(i.qty, r.id).toBeLessThanOrEqual(ITEM_BY_ID[i.itemId].stack);
        used.set(i.itemId, (used.get(i.itemId) ?? 0) + i.qty);
        mats += (ITEM_VALUE[i.itemId] ?? 0) * i.qty;
      }
      expect(
        sellPrice(r.output.itemId),
        `${r.id}: bán lại phải lỗ so với phí + nguyên liệu`,
      ).toBeLessThan(mats + r.coin!);
    }
    for (const m of MATS) {
      expect(used.get(m) ?? 0, `${m}: không công thức nào dùng`).toBeGreaterThan(0);
      if ((CHI_TRUM as readonly string[]).includes(m)) continue;
      const kills = killsFor(m, used.get(m)!);
      expect(kills, `${m}: số lần hạ quái để đủ một bộ`).toBeGreaterThanOrEqual(10);
      expect(kills, `${m}: số lần hạ quái để đủ một bộ`).toBeLessThanOrEqual(80);
      for (const t of THUONG) {
        const k = killsOf(t, m, used.get(m)!);
        if (Number.isFinite(k)) expect(k, `${t} -> ${m}: số lần hạ quái`).toBeLessThanOrEqual(150);
      }
    }
    // tủy Tử Sa chỉ từ trùm: một bộ ba món chính cần đúng 1 tủy (phù); đuôi Cửu Tiết: kiếm 2 + bào 2 + phù 1
    expect(used.get("tuy_tu_sa")).toBe(1);
    expect(used.get("duoi_cuu_tiet")).toBe(5);
    // Ghim TỔNG nguyên liệu của cả bộ năm món (đổi công thức thì phải đổi số này CÓ CHỦ Ý, và đo lại `can-bang`): nang 20 + 10 + 6, gai 10 + 6, kim 4 + 3
    expect(Object.fromEntries(used)).toEqual({
      nang_doc_hat: 36,
      gai_doc_hat_vuong: 16,
      duoi_cuu_tiet: 5,
      tuy_tu_sa: 1,
      kim_vi_cat: 7,
    });
  });

  it("bộ VII KHÔNG vào phí bộ V / bộ VI của mô hình kinh tế (HOA_THAN_RECIPES giữ đúng ba món chính, LUYEN_HU_RECIPES giữ năm món bộ VI)", () => {
    expect(HOA_THAN_RECIPES).toHaveLength(3);
    expect(LUYEN_HU_RECIPES).toHaveLength(5);
    for (const r of [...HOA_THAN_RECIPES, ...LUYEN_HU_RECIPES])
      expect(GEAR as readonly string[]).not.toContain(r.output.itemId);
    for (const r of HOP_THE_RECIPES) expect(LUYEN_HU_RECIPES.map((x) => x.id)).not.toContain(r.id);
  });

  it("thợ rèn Sa Lão Thiết: đứng ở U Hồn Điện, trong trạm Vọng Quan, ô đi lại được; lời thoại 5 dòng nhắc cả năm nguyên liệu", () => {
    adoptTiledMapFiles();
    const n = NPC_BY_ID.tho_ren_vong_quan;
    expect(n).toBeDefined();
    expect(n.name).toBe("Sa Lão Thiết");
    expect(n.mapId).toBe(U_HON_DIEN_ID);
    const map = getMap(U_HON_DIEN_ID)!;
    expect(map.inTown(n.x, n.y)).toBe(true);
    expect(map.isBlockedPx(n.x, n.y)).toBe(false);
    // từ lát 8-C: thợ rèn + năm NPC chương 8 (thợ rèn đứng đầu bảng vì khai trước); lát 3 (#2037): hai ẩn giả kỳ ngộ đứng cuối (khai sau)
    expect(NPCS.filter((x) => x.mapId === U_HON_DIEN_ID).map((x) => x.id)).toEqual([
      "tho_ren_vong_quan",
      "quan_uy_vong_quan",
      "bang_that",
      "tho_mo_ho_tam_chi",
      "lai_buon_vong_quan",
      "thu_bia_hat",
      "an_gia_thanh_xa",
      "an_gia_tam_thuy",
    ]);
    expect(n.dialog).toHaveLength(5);
    for (const ten of [
      "Nang Độc Hạt",
      "Gai Độc Hạt Vương",
      "Đuôi Cửu Tiết",
      "Tủy Tử Sa",
      "Kim Đuôi Cát",
    ])
      expect(n.dialog.join("\n"), ten).toContain(ten);
  });

  it("mỗi nguyên liệu có ĐÚNG MỘT dòng `nguyen_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #1663, KHONG_AP_DUNG, trỏ id trong items.ts)", () => {
    for (const id of MATS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) =>
          r.startsWith("|") &&
          r.includes(`\`shared/src/items.ts\` id \`${id}\``) &&
          r.includes("#1663"),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["nguyen_lieu", "#1663", "KHONG_AP_DUNG"]);
    }
  });
});
