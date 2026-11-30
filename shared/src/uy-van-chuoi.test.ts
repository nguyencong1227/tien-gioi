// Chuỗi chính chương 6 (Uy Vân Kinh, #1465 giai đoạn 2 lát 3; `docs/KICH_BAN_CHUONG_5_6.md` mục 4): ba nhiệm vụ chính nối sau `lang_hoang_duong_mau`, hai việc phụ, năm NPC đứng TRONG trạm Uy Vân Kinh,
// vật phẩm cốt truyện `manh_so_tran` (rơi từ Huyết Ảnh / Huyết Mị, KHÔNG bán được). Chốt chặn: đột biến dữ liệu phải làm đỏ ít nhất một ca.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  ITEM_BY_ID,
  MONSTER_BY_ID,
  NPC_BY_ID,
  QUESTS,
  QUEST_BY_ID,
  UY_VAN_ID,
  expToNext,
  getMap,
  sellPrice,
  type QuestDef,
} from "./index";

/** Chữ Hán (CJK): lời thoại / mô tả Tiên Giới tiếng Việt, KHÔNG được có. */
const CJK = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/;

const CHAIN = ["uy_van_vao_thanh", "uy_van_so_tran", "uy_van_phong_chu"] as const;
const SIDE = ["uv_dan_huyet_te", "uv_chuong_thu_hon"] as const;
const NPC_IDS = ["do_uy_uy_van", "dam_ba", "co_tan", "dao_co_do_tin", "phong_chu"] as const;
const q = (id: string): QuestDef => QUEST_BY_ID[id];

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("chuỗi chính chương 6, Uy Vân Kinh (#1465 giai đoạn 2 lát 3)", () => {
  it("nối liền: lang_hoang_duong_mau -> vao_thanh -> so_tran -> phong_chu, nhiệm vụ cuối KHÔNG có next (chương 7 là đợt 2); mỗi nhiệm vụ có đúng một nhiệm vụ đứng trước, không lặp, không phải việc phụ", () => {
    expect(q("lang_hoang_duong_mau").next).toBe("uy_van_vao_thanh");
    expect(q("uy_van_vao_thanh").next).toBe("uy_van_so_tran");
    expect(q("uy_van_so_tran").next).toBe("uy_van_phong_chu");
    expect(q("uy_van_phong_chu").next).toBe("trieu_khu_cong_bac"); // chương 7 Triều Khư (#1663 lát 7-C)
    for (const id of CHAIN) {
      expect(
        QUESTS.filter((o) => o.next === id).length,
        `${id}: đúng một nhiệm vụ đứng trước`,
      ).toBe(1);
      expect(q(id).daily, id).toBeFalsy();
      expect(q(id).desc.startsWith("Việc phụ"), `${id}: là nhiệm vụ CHÍNH`).toBe(false);
    }
  });

  it("người giao đứng ở Uy Vân Kinh: Đô úy Lỗ Trọng giao 6.1 và 6.3, Đạo cô Thanh Tố giao 6.2", () => {
    expect(q("uy_van_vao_thanh").giver).toBe("do_uy_uy_van");
    expect(q("uy_van_so_tran").giver).toBe("dao_co_do_tin");
    expect(q("uy_van_phong_chu").giver).toBe("do_uy_uy_van");
    for (const id of CHAIN) expect(NPC_BY_ID[q(id).giver].mapId, id).toBe(UY_VAN_ID);
  });

  it("bước đúng kịch bản (bản 2): 6.1 talk Đàm bà -> kill Huyết Ảnh x25 -> collect mảnh sổ x6; 6.2 collect mảnh sổ x6 -> talk Cố Tẫn -> kill Luyện Huyết Đệ Tử x15; 6.3 talk Phong chủ -> kill Hộ Pháp -> talk Cố Tẫn", () => {
    expect(q("uy_van_vao_thanh").steps).toEqual([
      { kind: "talk", npcId: "dam_ba" },
      { kind: "kill", monster: "huyet_anh", count: 25 },
      { kind: "collect", itemId: "manh_so_tran", count: 6 },
    ]);
    expect(q("uy_van_so_tran").steps).toEqual([
      { kind: "collect", itemId: "manh_so_tran", count: 6 },
      { kind: "talk", npcId: "co_tan" },
      { kind: "kill", monster: "luyen_huyet_de_tu", count: 15 },
    ]);
    expect(q("uy_van_phong_chu").steps).toEqual([
      { kind: "talk", npcId: "phong_chu" },
      { kind: "kill", monster: "huyet_ma_ho_phap", count: 1 },
      { kind: "talk", npcId: "co_tan" },
    ]);
  });

  it("bậc nhận: 6.1 Trung kỳ, 6.2 và 6.3 Hậu kỳ (Huyết Mị chỉ an toàn solo từ Hậu kỳ, nơi nhặt mảnh sổ của 6.2); chuỗi chương 6 tăng dần, tiếp nối chương 5 ({5,1})", () => {
    expect(q("uy_van_vao_thanh").minRealm).toEqual({ realm: 5, tier: 1 });
    expect(q("uy_van_so_tran").minRealm).toEqual({ realm: 5, tier: 2 });
    expect(q("uy_van_phong_chu").minRealm).toEqual({ realm: 5, tier: 2 });
  });

  it("steps: quái SINH ở Uy Vân Kinh, vật phẩm thu được RƠI từ quái ở đó (mảnh sổ từ Huyết Ảnh / Huyết Mị), NPC talk đứng ở Uy Vân Kinh", () => {
    const uv = getMap(UY_VAN_ID)!;
    for (const id of [...CHAIN, ...SIDE]) {
      for (const st of q(id).steps) {
        if (st.kind === "kill") {
          expect(MONSTER_BY_ID[st.monster], `${id}: ${st.monster}`).toBeDefined();
          expect(
            uv.monsterCapOf(st.monster),
            `${id}: ${st.monster} sinh ở Uy Vân Kinh`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "collect") {
          expect(ITEM_BY_ID[st.itemId], `${id}: ${st.itemId}`).toBeDefined();
          const nguon = Object.entries(DROP_TABLES).filter(
            ([m, drops]) => uv.monsterCapOf(m) > 0 && drops.some((d) => d.itemId === st.itemId),
          );
          expect(
            nguon.length,
            `${id}: ${st.itemId} phải rơi từ quái sinh ở Uy Vân Kinh`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "talk")
          expect(NPC_BY_ID[st.npcId]?.mapId, `${id}: ${st.npcId}`).toBe(UY_VAN_ID);
      }
    }
    for (const m of ["huyet_anh", "huyet_mi"])
      expect(
        DROP_TABLES[m].some((d) => d.itemId === "manh_so_tran"),
        m,
      ).toBe(true);
  });

  it("đủ mảnh sổ cho từng nhiệm vụ: kỳ vọng hạ 25 Huyết Ảnh cho >= 6 mảnh (6.1); Huyết Mị rơi chắc chắn đủ để gom sáu mảnh (6.2) trong vài chục con", () => {
    const ha = DROP_TABLES.huyet_anh.find((d) => d.itemId === "manh_so_tran")!;
    expect(25 * ha.chance * ((ha.min + ha.max) / 2)).toBeGreaterThanOrEqual(6);
    const hm = DROP_TABLES.huyet_mi.find((d) => d.itemId === "manh_so_tran")!;
    expect(6 / (hm.chance * ((hm.min + hm.max) / 2))).toBeLessThanOrEqual(25);
  });

  it("thưởng tu vi: chuỗi >= sàn 5 % thanh bậc nhận; TỔNG hai chương <= 10 % thanh Hóa Thần (588.000 / 6.000.480 = 9,8 %); việc phụ >= sàn 2 % và tổng việc phụ cả cảnh giới <= 4 %", () => {
    let tong = 0;
    for (const id of CHAIN) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.05 * expToNext(m.realm, m.tier)),
      );
      tong += q(id).rewards.exp!;
    }
    expect(tong, "tổng chuỗi chương 6").toBe(330_000);
    const bars = [0, 1, 2].reduce((a, t) => a + expToNext(5, t), 0);
    const chuong5 = ["lang_hoang_vong_quan", "lang_hoang_lang_con", "lang_hoang_duong_mau"].reduce(
      (a, id) => a + q(id).rewards.exp!,
      0,
    );
    expect((tong + chuong5) / bars).toBeLessThanOrEqual(0.1);
    let phu = 0;
    for (const id of SIDE) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.02 * expToNext(m.realm, m.tier)),
      );
      phu += q(id).rewards.exp!;
    }
    for (const id of ["lh_phi_qua_ai", "lh_hang_lau", "lh_linh_ai_sach_nhieu"])
      phu += q(id).rewards.exp!;
    expect(phu / bars).toBeLessThanOrEqual(0.04);
  });

  it("thưởng đan có thật và KHÔNG thưởng kinh quyển; hai việc phụ mô tả mở đầu 'Việc phụ (không bắt buộc)', giao ở Thanh Tố / Đàm bà, không có người đứng trước", () => {
    for (const id of [...CHAIN, ...SIDE]) {
      for (const it of q(id).rewards.items ?? []) {
        expect(ITEM_BY_ID[it.itemId], `${id}: ${it.itemId}`).toBeDefined();
        expect(ITEM_BY_ID[it.itemId].type, `${id}: ${it.itemId} không phải sách`).not.toBe("book");
      }
    }
    expect(q("uv_dan_huyet_te").giver).toBe("dao_co_do_tin");
    expect(q("uv_chuong_thu_hon").giver).toBe("dam_ba");
    for (const id of SIDE) {
      expect(q(id).desc.startsWith("Việc phụ (không bắt buộc)"), id).toBe(true);
      expect(
        QUESTS.some((o) => o.next === id),
        `${id}: không được là next`,
      ).toBe(false);
      expect(q(id).next, id).toBeUndefined();
    }
  });

  it("Mảnh sổ huyết trận: nguyên liệu KHÔNG bán được; không rơi từ quái nào khác Huyết Ảnh / Huyết Mị", () => {
    expect(ITEM_BY_ID.manh_so_tran.type).toBe("material");
    expect(sellPrice("manh_so_tran")).toBe(0);
    for (const [mon, drops] of Object.entries(DROP_TABLES))
      if (mon !== "huyet_anh" && mon !== "huyet_mi")
        expect(
          drops.some((d) => d.itemId === "manh_so_tran"),
          `${mon} không được rơi vật phẩm cốt truyện`,
        ).toBe(false);
  });

  it("năm NPC đứng ở Uy Vân Kinh, 4-5 dòng thoại, không chữ Hán, không xưng 'bạn'; Phong chủ nhắc 'ghi sổ', Cố Tẫn nhắc 'mặt trời'", () => {
    for (const id of NPC_IDS) {
      const n = NPC_BY_ID[id];
      expect(n, id).toBeDefined();
      expect(n.mapId, id).toBe(UY_VAN_ID);
      expect(n.dialog.length, id).toBeGreaterThanOrEqual(4);
      expect(n.dialog.length, id).toBeLessThanOrEqual(5);
      for (const line of n.dialog) {
        expect(CJK.test(line), `${id}: "${line}" có chữ Hán`).toBe(false);
        expect(line.toLowerCase().includes("bạn"), `${id}: xưng 'bạn'`).toBe(false);
      }
    }
    expect(NPC_BY_ID.phong_chu.dialog.join(" ")).toContain("ghi sổ");
    expect(NPC_BY_ID.co_tan.dialog.join(" ")).toContain("mặt trời");
  });

  it("đủ ba nhóm lời thoại cho mỗi nhiệm vụ; mô tả và lời thoại không chữ Hán, không xưng 'bạn'", () => {
    for (const id of [...CHAIN, ...SIDE]) {
      const def = q(id);
      for (const g of ["offer", "progress", "complete"] as const)
        expect(def.talk[g].length, `${id}: ${g}`).toBeGreaterThan(0);
      expect(CJK.test(def.title) || CJK.test(def.desc), `${id}: có chữ Hán`).toBe(false);
      for (const line of [...def.talk.offer, ...def.talk.progress, ...def.talk.complete]) {
        expect(CJK.test(line), `${id}: "${line}" có chữ Hán`).toBe(false);
        expect(line.toLowerCase().includes("bạn"), `${id}: xưng 'bạn'`).toBe(false);
      }
    }
  });

  it("nguồn: ở docs/NGUON_NOI_DUNG.md mục 3 có `lore.huyet_luong_tran_khac_truoc` (su_kien), `npc.co_tan` (du_lieu), NPC gốc Tiên Giới, ghi #1465, KHONG_AP_DUNG", () => {
    const rowsOf = (key: string) =>
      NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(key) && r.includes("#1465"),
      );
    const CASES: [string, string][] = [
      ["`lore.huyet_luong_tran_khac_truoc`", "su_kien"],
      ["`npc.co_tan`", "du_lieu"],
      ["`phong_chu`", "du_lieu"],
    ];
    for (const [key, loai] of CASES) {
      const rows = rowsOf(key);
      expect(rows.length, `${key}: số dòng nguồn ghi #1465`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], key).toEqual([loai, "#1465", "KHONG_AP_DUNG"]);
    }
  });
});
