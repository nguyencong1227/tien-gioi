// Vật phẩm Luyện Hư của Triều Khư, lát 7-B1 của #1663 (mục 75 đợt 2; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5.1 / 5.3, khung `docs/KHUNG_HOA_THAN.md` mục 4.2): năm nguyên liệu Giao tộc + hồn nước,
// bộ VI (kiếm, bào, phù, hài, ngọc bội), năm công thức rèn ở thợ rèn Hải Lão Thiết (Bến Vong Xuyên) và bảng rơi của sáu loài thường + ba trùm Giao. Bộ VI TÁCH khỏi `HOA_THAN_RECIPES` (mô hình kinh tế
// bộ V không đổi). Bảng rơi và công thức chỉ cần "đủ dùng, không chết": số cân bằng đo ở lát cho sinh (7-A3, `docs/CAN_BANG.md`), vì quái CHƯA sinh.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  HOA_THAN_RECIPES,
  ITEM_BY_ID,
  ITEM_VALUE,
  LUYEN_HU_RECIPES,
  NPC_BY_ID,
  NPCS,
  RECIPES,
  TRIEU_KHU_ID,
  getMap,
  sellPrice,
} from "./index";
import { adoptTiledMapFiles } from "./map-files";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const MATS = [
  "gan_giao_han",
  "lan_giao_long",
  "giac_giao_long",
  "cot_long_huyet",
  "xac_tram_ho",
] as const;
const GEAR = [
  "kiem_giac_giao",
  "bao_lan_giao",
  "phu_cot_long",
  "trieu_hanh_ngoa",
  "vong_xuyen_boi",
] as const;
const THUONG = [
  "han_giao_au",
  "nich_hon",
  "hai_u_linh",
  "thuy_thi",
  "huyen_bang_giao",
  "han_giao_ho_ve",
] as const;
const TRUM = ["tram_uyen_lao_giao", "long_huyet_giao_vuong", "giao_hoang"] as const;
/** Nguyên liệu CHỈ rơi từ trùm (sừng giao, xương long huyết): không tính số lần hạ quái thường. */
const CHI_TRUM = ["giac_giao_long", "cot_long_huyet"] as const;
const avgDrop = (d: { chance: number; min: number; max: number }) =>
  d.chance * ((d.min + d.max) / 2);
/** Số lần hạ `monsterId` trung bình để đủ `qty` nguyên liệu; Infinity nếu loài đó không rơi. */
const killsOf = (monsterId: string, itemId: string, qty: number) => {
  const d = DROP_TABLES[monsterId].find((x) => x.itemId === itemId);
  return d ? qty / avgDrop(d) : Infinity;
};
const killsFor = (itemId: string, qty: number) =>
  Math.min(...THUONG.map((m) => killsOf(m, itemId, qty)));

describe("Luyện Hư Triều Khư: nguyên liệu, bộ VI, thợ rèn Bến Vong Xuyên (#1663 lát 7-B1)", () => {
  it("năm nguyên liệu (material, độ hiếm >= 3, có giá, có mô tả) và năm món bộ VI (equip, độ hiếm 4, reqRealm 6, có giá) có thật", () => {
    for (const id of MATS) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("material");
      expect(it.rarity, id).toBeGreaterThanOrEqual(3);
      expect(it.desc.length, id).toBeGreaterThan(20);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
    expect(ITEM_BY_ID.cot_long_huyet.rarity).toBe(4); // xương long huyết: món hiếm nhất, chỉ từ trùm
    for (const id of GEAR) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("equip");
      expect(it.rarity, id).toBe(4);
      expect([it.equip!.reqRealm, it.equip!.reqTier], id).toEqual([6, 0]);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
  });

  it("chỉ số bộ VI đúng KHUNG 4.2: kiếm công 171, bào máu 2.083, phù mp 399 + tốc độ 28 (giữ +28 như bộ V), cao hơn bộ V; hài tốc độ GIỮ +24, giáp +1; ngọc bội theo tỉ lệ bào / phù", () => {
    expect(ITEM_BY_ID.kiem_giac_giao.equip).toMatchObject({ slot: "weapon", stats: { atk: 171 } });
    expect(ITEM_BY_ID.bao_lan_giao.equip).toMatchObject({ slot: "robe", stats: { hp: 2083 } });
    expect(ITEM_BY_ID.phu_cot_long.equip).toMatchObject({
      slot: "talisman",
      stats: { mp: 399, speed: 28 },
    });
    expect(ITEM_BY_ID.phu_cot_long.equip!.stats.speed).toBe(
      ITEM_BY_ID.phu_hon_thien_lang.equip!.stats.speed,
    );
    expect(ITEM_BY_ID.kiem_giac_giao.equip!.stats.atk!).toBeGreaterThan(
      ITEM_BY_ID.kiem_nanh_nguyet.equip!.stats.atk!,
    );
    const hai = ITEM_BY_ID.trieu_hanh_ngoa.equip!;
    const hai5 = ITEM_BY_ID.huyet_anh_ngoa.equip!;
    const boi = ITEM_BY_ID.vong_xuyen_boi.equip!;
    const boi5 = ITEM_BY_ID.huyet_tinh_boi.equip!;
    expect([hai.slot, boi.slot]).toEqual(["boots", "jade"]);
    expect(hai.stats.speed).toBe(hai5.stats.speed);
    expect(hai.stats.guard!).toBe(hai5.stats.guard! + 1);
    // ngọc bội: hp x(2083 / 1168), mp x(399 / 262) so với bộ V (làm tròn)
    expect(boi.stats.hp).toBe(Math.round((boi5.stats.hp! * 2083) / 1168));
    expect(boi.stats.mp).toBe(Math.round((boi5.stats.mp! * 399) / 262));
    expect(boi.stats.cdr!).toBe(boi5.stats.cdr! + 1);
  });

  it("bảng rơi: gân giao hàn + xác trầm hồ từ loài thường đúng vai; lân giao long từ giao nặng / hộ vệ + cả ba trùm; sừng từ Trầm Uyên + Giao Hoàng; xương long huyết CHẮC từ Long Huyết + Giao Hoàng; mọi dòng trỏ vật phẩm có thật", () => {
    const has = (m: string, i: string) => DROP_TABLES[m].some((d) => d.itemId === i);
    for (const t of ["han_giao_au", "huyen_bang_giao", "han_giao_ho_ve"])
      expect(has(t, "gan_giao_han"), t).toBe(true);
    for (const t of ["nich_hon", "thuy_thi", "hai_u_linh"])
      expect(has(t, "xac_tram_ho"), t).toBe(true);
    for (const t of ["huyen_bang_giao", "han_giao_ho_ve", ...TRUM])
      expect(has(t, "lan_giao_long"), t).toBe(true);
    for (const t of ["tram_uyen_lao_giao", "giao_hoang"])
      expect(has(t, "giac_giao_long"), t).toBe(true);
    for (const t of ["long_huyet_giao_vuong", "giao_hoang"]) {
      const d = DROP_TABLES[t].find((x) => x.itemId === "cot_long_huyet")!;
      expect(d, `${t} -> cot_long_huyet`).toBeDefined();
      expect(d.chance, t).toBe(1);
    }
    // ngoài vai thì không rơi: hồn nước không rơi gân / lân; Giao không rơi xác trầm hồ
    for (const t of ["nich_hon", "thuy_thi", "hai_u_linh"])
      for (const m of ["gan_giao_han", "lan_giao_long", "giac_giao_long", "cot_long_huyet"])
        expect(has(t, m), `${t} -> ${m}`).toBe(false);
    for (const t of ["han_giao_au", "huyen_bang_giao", "han_giao_ho_ve", ...TRUM])
      expect(has(t, "xac_tram_ho"), `${t} -> xac_tram_ho`).toBe(false);
    // quái thường KHÔNG rơi hai nguyên liệu chỉ-từ-trùm
    for (const t of THUONG) for (const m of CHI_TRUM) expect(has(t, m), `${t} -> ${m}`).toBe(false);
    // trùm chương rơi CHẮC lân + sừng; trùm nhỏ rơi lân ít hơn trùm chương
    for (const m of ["lan_giao_long", "giac_giao_long"])
      expect(DROP_TABLES.giao_hoang.find((d) => d.itemId === m)!.chance, `Giao Hoàng -> ${m}`).toBe(
        1,
      );
    const lanHoang = DROP_TABLES.giao_hoang.find((d) => d.itemId === "lan_giao_long")!;
    for (const t of ["tram_uyen_lao_giao", "long_huyet_giao_vuong"])
      expect(avgDrop(DROP_TABLES[t].find((d) => d.itemId === "lan_giao_long")!), t).toBeLessThan(
        avgDrop(lanHoang),
      );
    for (const id of [...THUONG, ...TRUM])
      for (const d of DROP_TABLES[id])
        expect(ITEM_BY_ID[d.itemId], `${id} -> ${d.itemId}`).toBeDefined();
    // loài ngoài Triều Khư (Uy Vân, Lang Hoang) KHÔNG rơi các nguyên liệu này
    for (const id of ["cuong_thi", "huyet_anh", "huyet_ma_ho_phap", "da_lang", "thien_lang_vuong"])
      for (const m of MATS) expect(has(id, m), `${id} -> ${m}`).toBe(false);
  });

  it("rèn: đúng năm công thức ở thợ rèn Bến Vong Xuyên, mỗi món một công thức, CÓ phí, bán lại thành phẩm luôn lỗ, dùng ĐỦ năm nguyên liệu (không nguyên liệu chết), gom được trong 10-80 lần hạ quái thường (nguyên liệu quái thường rơi)", () => {
    expect(LUYEN_HU_RECIPES).toHaveLength(5);
    expect(RECIPES.filter((r) => r.npcId === "tho_ren_ben_vong_xuyen")).toEqual(LUYEN_HU_RECIPES);
    expect(LUYEN_HU_RECIPES.map((r) => r.output.itemId).sort()).toEqual([...GEAR].sort());
    const used = new Map<string, number>();
    for (const r of LUYEN_HU_RECIPES) {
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
    // sừng + xương chỉ từ trùm: một bộ ba món chính cần 3 sừng + 2 xương, đủ trong vài lần hạ trùm
    expect(used.get("giac_giao_long")).toBe(3);
    expect(used.get("cot_long_huyet")).toBe(2);
  });

  it("bộ VI KHÔNG vào phí bộ V của mô hình kinh tế (HOA_THAN_RECIPES giữ đúng ba món chính, rèn ở Tuyết Đao)", () => {
    expect(HOA_THAN_RECIPES).toHaveLength(3);
    for (const r of HOA_THAN_RECIPES) {
      expect(r.npcId).toBe("tho_ren_tuyet_dao");
      expect(GEAR as readonly string[]).not.toContain(r.output.itemId);
    }
  });

  it("thợ rèn Hải Lão Thiết: đứng ở Triều Khư, trong trạm Bến Vong Xuyên, ô đi lại được; lời thoại 5 dòng nhắc cả năm nguyên liệu", () => {
    adoptTiledMapFiles();
    const n = NPC_BY_ID.tho_ren_ben_vong_xuyen;
    expect(n).toBeDefined();
    expect(n.name).toBe("Hải Lão Thiết");
    expect(n.mapId).toBe(TRIEU_KHU_ID);
    const map = getMap(TRIEU_KHU_ID)!;
    expect(map.inTown(n.x, n.y)).toBe(true);
    expect(map.isBlockedPx(n.x, n.y)).toBe(false);
    // từ lát 7-C: thợ rèn + năm NPC chương 7 (thợ rèn đứng đầu bảng vì khai trước)
    // lát 2 #2037: ẩn giả Tro Viễn (kỳ ngộ) được khai sớm trong NPCS nên đứng đầu danh sách lọc
    expect(NPCS.filter((x) => x.mapId === TRIEU_KHU_ID).map((x) => x.id)).toEqual([
      "an_gia_binh_tro",
      "tho_ren_ben_vong_xuyen",
      "lao_do",
      "minh_do",
      "ong_chai_trieu_khu",
      "quy_tram",
      "nguoi_giu_den_ben",
    ]);
    expect(n.dialog).toHaveLength(5);
    for (const ten of [
      "Gân Giao Hàn",
      "Lân Giao Long",
      "Sừng Giao Long",
      "Cốt Long Huyết",
      "Xác Trầm Hồ",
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
