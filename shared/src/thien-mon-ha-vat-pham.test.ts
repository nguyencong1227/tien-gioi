// Vật phẩm Độ Kiếp của Thiên Môn Hạ, lát 10-B của #1703 (mục 75 đợt 3; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 5.1 / 5.3, khung `docs/KHUNG_HOA_THAN.md` mục 4.2): năm nguyên liệu, năm món
// bộ IX (kiếm, bào, phù, hài, ngọc bội), năm công thức rèn ở thợ rèn Băng Lão Thiết (Bến Cuối) và bảng rơi của sáu loài thường + ba trùm. Bộ IX TÁCH khỏi bộ VIII. Bảng rơi và công thức
// chỉ cần "đủ dùng, không chết": số cân bằng đo ở lát cho sinh (10-D, `docs/CAN_BANG.md`), vì quái CHƯA sinh.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DAI_THUA_RECIPES,
  DO_KIEP_RECIPES,
  DROP_TABLES,
  ITEM_BY_ID,
  ITEM_VALUE,
  NPC_BY_ID,
  NPCS,
  RECIPES,
  THIEN_MON_HA_ID,
  getMap,
  sellPrice,
} from "./index";
import { adoptTiledMapFiles } from "./map-files";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const MATS = [
  "tan_anh_phach",
  "khoen_xich_phong_an",
  "manh_hao_quang",
  "con_bang_tan_vu",
  "bach_ho_sat_cot",
] as const;
/** Hai vật của trùm nguồn (Tàn Bằng Lão Tổ, Hổ Hoàng Tàn Hồn): CHỈ rơi từ trùm, độ hiếm 4. */
const CUA_TRUM = ["con_bang_tan_vu", "bach_ho_sat_cot"] as const;
const GEAR = [
  "kiem_pha_an",
  "bao_hao_quang",
  "phu_phong_an",
  "thien_giai_ngoa",
  "thien_mon_boi",
] as const;
const THUONG = [
  "tan_anh_am_binh",
  "tan_anh_giao",
  "tan_anh_lang",
  "hao_quang_linh",
  "xich_anh_thu",
  "tan_anh_hat",
] as const;
const TRUM = ["tan_bang_lao_to", "ho_hoang_tan_hon", "tan_hon_yeu_hoang"] as const;
const has = (m: string, i: string) => DROP_TABLES[m].some((d) => d.itemId === i);

describe("Độ Kiếp Thiên Môn Hạ: nguyên liệu, bộ IX, thợ rèn Bến Cuối (#1703 lát 10-B)", () => {
  it("năm nguyên liệu (material, độ hiếm >= 3, có giá, có mô tả) và năm món bộ IX (equip, độ hiếm 4, reqRealm 9, có giá) có thật; hai vật của trùm hiếm nhất (độ hiếm 4)", () => {
    for (const id of MATS) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("material");
      expect(it.rarity, id).toBe((CUA_TRUM as readonly string[]).includes(id) ? 4 : 3);
      expect(it.desc.length, id).toBeGreaterThan(20);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
    for (const id of GEAR) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("equip");
      expect(it.rarity, id).toBe(4);
      expect([it.equip!.reqRealm, it.equip!.reqTier], id).toEqual([9, 0]);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
  });

  it("chỉ số bộ IX đúng KHUNG 4.2: kiếm công 868, bào máu 11.429, phù mp 1.368 + tốc độ 28 (giữ +28), cao hơn bộ VIII; hài tốc độ GIỮ +24, giáp +1; ngọc bội theo tỉ lệ khung", () => {
    expect(ITEM_BY_ID.kiem_pha_an.equip).toMatchObject({ slot: "weapon", stats: { atk: 868 } });
    expect(ITEM_BY_ID.bao_hao_quang.equip).toMatchObject({ slot: "robe", stats: { hp: 11429 } });
    expect(ITEM_BY_ID.phu_phong_an.equip).toMatchObject({
      slot: "talisman",
      stats: { mp: 1368, speed: 28 },
    });
    expect(ITEM_BY_ID.phu_phong_an.equip!.stats.speed).toBe(
      ITEM_BY_ID.phu_khoi_hach.equip!.stats.speed,
    );
    expect(ITEM_BY_ID.kiem_pha_an.equip!.stats.atk!).toBeGreaterThan(
      ITEM_BY_ID.kiem_tan_y.equip!.stats.atk!,
    );
    expect(ITEM_BY_ID.bao_hao_quang.equip!.stats.hp!).toBeGreaterThan(
      ITEM_BY_ID.bao_khoi_giap.equip!.stats.hp!,
    );
    const hai = ITEM_BY_ID.thien_giai_ngoa.equip!;
    const hai8 = ITEM_BY_ID.hanh_quan_ngoa.equip!;
    const boi = ITEM_BY_ID.thien_mon_boi.equip!;
    const boi5 = ITEM_BY_ID.huyet_tinh_boi.equip!;
    const boi8 = ITEM_BY_ID.tuong_lenh_boi.equip!;
    expect([hai.slot, boi.slot]).toEqual(["boots", "jade"]);
    expect(hai.stats.speed).toBe(hai8.stats.speed);
    expect(hai.stats.guard!).toBe(hai8.stats.guard! + 1);
    // ngọc bội: hp x(11.429 / 1.168), mp x(1.368 / 262) so với bộ V (làm tròn)
    expect(boi.stats.hp).toBe(Math.round((boi5.stats.hp! * 11429) / 1168));
    expect(boi.stats.mp).toBe(Math.round((boi5.stats.mp! * 1368) / 262));
    expect(boi.stats.cdr!).toBe(boi8.stats.cdr! + 1);
    expect(boi.stats.hp!).toBeGreaterThan(boi8.stats.hp!);
  });

  it("bảng rơi: tàn ảnh phách từ bốn loài tàn ảnh + Tàn Bằng + Hổ Hoàng; khoen xích từ Xích Ảnh Thủ + Yêu Hoàng; mảnh hào quang từ Hào Quang Linh + Yêu Hoàng; hai vật của trùm CHỈ từ trùm", () => {
    for (const t of ["tan_anh_am_binh", "tan_anh_giao", "tan_anh_lang", "tan_anh_hat"])
      expect(has(t, "tan_anh_phach"), t).toBe(true);
    for (const t of ["tan_bang_lao_to", "ho_hoang_tan_hon"])
      expect(has(t, "tan_anh_phach"), t).toBe(true);
    for (const t of ["xich_anh_thu", "tan_hon_yeu_hoang"])
      expect(has(t, "khoen_xich_phong_an"), t).toBe(true);
    for (const t of ["hao_quang_linh", "tan_hon_yeu_hoang"])
      expect(has(t, "manh_hao_quang"), t).toBe(true);
    // Côn Bằng Tàn Vũ: Tàn Bằng (chủ) + Yêu Hoàng; Bạch Hổ Sát Cốt: Hổ Hoàng (chủ) + Yêu Hoàng; quái thường KHÔNG rơi
    for (const t of ["tan_bang_lao_to", "tan_hon_yeu_hoang"])
      expect(has(t, "con_bang_tan_vu"), t).toBe(true);
    for (const t of ["ho_hoang_tan_hon", "tan_hon_yeu_hoang"])
      expect(has(t, "bach_ho_sat_cot"), t).toBe(true);
    expect(has("ho_hoang_tan_hon", "con_bang_tan_vu")).toBe(false);
    expect(has("tan_bang_lao_to", "bach_ho_sat_cot")).toBe(false);
    for (const t of THUONG) for (const m of CUA_TRUM) expect(has(t, m), `${t} -> ${m}`).toBe(false);
    // Xích Ảnh Thủ rơi khoen xích nhiều nhất, Hào Quang Linh rơi mảnh hào quang nhiều nhất trong sáu loài thường
    const avgOf = (m: string, i: string) => {
      const d = DROP_TABLES[m].find((x) => x.itemId === i);
      return d ? d.chance * ((d.min + d.max) / 2) : 0;
    };
    for (const t of THUONG.filter((x) => x !== "xich_anh_thu"))
      expect(avgOf("xich_anh_thu", "khoen_xich_phong_an"), `xích > ${t}`).toBeGreaterThan(
        avgOf(t, "khoen_xich_phong_an"),
      );
    for (const t of THUONG.filter((x) => x !== "hao_quang_linh"))
      expect(avgOf("hao_quang_linh", "manh_hao_quang"), `hào quang > ${t}`).toBeGreaterThan(
        avgOf(t, "manh_hao_quang"),
      );
    // trùm chương rơi CHẮC khoen xích + mảnh hào quang; hai vật của trùm cũ theo xác suất < 1; trùm nhỏ rơi vật của mình ít hơn hoặc bằng trùm chương
    for (const m of ["khoen_xich_phong_an", "manh_hao_quang"])
      expect(DROP_TABLES.tan_hon_yeu_hoang.find((d) => d.itemId === m)!.chance, m).toBe(1);
    for (const m of CUA_TRUM)
      expect(DROP_TABLES.tan_hon_yeu_hoang.find((d) => d.itemId === m)!.chance, m).toBeLessThan(1);
    for (const id of [...THUONG, ...TRUM])
      for (const d of DROP_TABLES[id])
        expect(ITEM_BY_ID[d.itemId], `${id} -> ${d.itemId}`).toBeDefined();
    // loài ngoài Thiên Môn Hạ KHÔNG rơi các nguyên liệu này
    for (const id of [
      "ngu_to_tan_tran",
      "co_chien_khoi_loi",
      "tu_sa_hat_vuong",
      "giao_hoang",
      "cuong_thi",
      "da_lang",
    ])
      for (const m of MATS) expect(has(id, m), `${id} -> ${m}`).toBe(false);
  });

  it("rèn: đúng năm công thức ở thợ rèn Bến Cuối, mỗi món một công thức, CÓ phí, bán lại thành phẩm luôn lỗ, dùng ĐỦ năm nguyên liệu (không nguyên liệu chết)", () => {
    expect(DO_KIEP_RECIPES).toHaveLength(5);
    expect(RECIPES.filter((r) => r.npcId === "tho_ren_ben_cuoi")).toEqual(DO_KIEP_RECIPES);
    expect(DO_KIEP_RECIPES.map((r) => r.output.itemId).sort()).toEqual([...GEAR].sort());
    const used = new Map<string, number>();
    for (const r of DO_KIEP_RECIPES) {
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
    for (const m of MATS)
      expect(used.get(m) ?? 0, `${m}: không công thức nào dùng`).toBeGreaterThan(0);
    // Bạch Hổ Sát Cốt chỉ vào kiếm (2 mảnh); Côn Bằng Tàn Vũ vào phù (1) + ngọc bội (2): một bộ cần đúng số đó
    expect(used.get("bach_ho_sat_cot")).toBe(2);
    expect(used.get("con_bang_tan_vu")).toBe(3);
    // phí ~x2,8 bộ VIII (cùng cách chương 7-9)
    for (const [bo9, bo8] of [
      ["kiem_pha_an", "kiem_tan_y"],
      ["bao_hao_quang", "bao_khoi_giap"],
      ["phu_phong_an", "phu_khoi_hach"],
      ["thien_giai_ngoa", "hanh_quan_ngoa"],
      ["thien_mon_boi", "tuong_lenh_boi"],
    ] as const) {
      const c9 = DO_KIEP_RECIPES.find((r) => r.output.itemId === bo9)!.coin!;
      const c8 = DAI_THUA_RECIPES.find((r) => r.output.itemId === bo8)!.coin!;
      expect(c9 / c8, `${bo9} / ${bo8}`).toBeGreaterThan(2.79);
      expect(c9 / c8, `${bo9} / ${bo8}`).toBeLessThan(2.81);
    }
    expect(DO_KIEP_RECIPES.find((r) => r.output.itemId === "kiem_pha_an")!.coin).toBe(1548932);
  });

  it("bộ IX KHÔNG lẫn vào công thức bộ VIII (DAI_THUA_RECIPES giữ đúng năm món, rèn ở Tiểu Phong Quan)", () => {
    expect(DAI_THUA_RECIPES).toHaveLength(5);
    for (const r of DAI_THUA_RECIPES) {
      expect(r.npcId).toBe("tho_ren_tieu_phong_quan");
      expect(GEAR as readonly string[]).not.toContain(r.output.itemId);
    }
  });

  it("thợ rèn Băng Lão Thiết: đứng ở Thiên Môn Hạ, trong trạm Bến Cuối, ô đi lại được; lời thoại 5 dòng nhắc cả năm nguyên liệu", () => {
    adoptTiledMapFiles();
    const n = NPC_BY_ID.tho_ren_ben_cuoi;
    expect(n).toBeDefined();
    expect(n.name).toBe("Băng Lão Thiết");
    expect(n.mapId).toBe(THIEN_MON_HA_ID);
    const map = getMap(THIEN_MON_HA_ID)!;
    expect(map.inTown(n.x, n.y)).toBe(true);
    expect(map.isBlockedPx(n.x, n.y)).toBe(false);
    // thợ rèn đứng đầu danh sách NPC của bản đồ (NPC giao việc thêm ở lát 10-C)
    expect(NPCS.filter((x) => x.mapId === THIEN_MON_HA_ID).map((x) => x.id)[0]).toBe(
      "tho_ren_ben_cuoi",
    );
    expect(n.dialog).toHaveLength(5);
    for (const ten of [
      "Tàn Ảnh Phách",
      "Khoen Xích Phong Ấn",
      "Mảnh Hào Quang",
      "Côn Bằng Tàn Vũ",
      "Bạch Hổ Sát Cốt",
    ])
      expect(n.dialog.join("\n"), ten).toContain(ten);
  });

  it("mỗi nguyên liệu có ĐÚNG MỘT dòng `nguyen_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #1703, KHONG_AP_DUNG, trỏ id trong items.ts); hai vật của trùm có khoá `item.<id>` của nguồn, ba món còn lại ghi vật phẩm GỐC", () => {
    for (const id of MATS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) =>
          r.startsWith("|") &&
          r.includes(`\`shared/src/items.ts\` id \`${id}\``) &&
          r.includes("lát 10-B"),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["nguyen_lieu", "#1703", "KHONG_AP_DUNG"]);
      if ((CUA_TRUM as readonly string[]).includes(id))
        expect(rows[0].includes(`\`item.${id}\``), `${id}: khoá nguồn`).toBe(true);
      else expect(rows[0].includes("vật phẩm GỐC Tiên Giới"), `${id}: vật phẩm gốc`).toBe(true);
    }
  });
});
