// Chuỗi chính chương 7 (Triều Khư, #1663 lát 7-C; `docs/KICH_BAN_CHUONG_7_8.md` mục 3): ba nhiệm vụ chính nối sau `uy_van_phong_chu`, ba việc phụ, năm NPC đứng TRONG trạm Bến Vong Xuyên,
// vật phẩm cốt truyện `manh_bia_vuc_sau` (rơi từ Hải U Linh / Trầm Uyên Lão Giao, KHÔNG bán được). Bậc nhận chọn theo bảng an toàn solo ở `docs/CAN_BANG.md` (mô hình `luyen-hu-hop-the-kinh-te.ts`).
// Chốt chặn: đột biến dữ liệu phải làm đỏ ít nhất một ca.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  ITEM_BY_ID,
  MONSTER_BY_ID,
  NPC_BY_ID,
  QUESTS,
  QUEST_BY_ID,
  TRIEU_KHU_ID,
  UY_VAN_ID,
  expToNext,
  getMap,
  sellPrice,
  type QuestDef,
} from "./index";
import { adoptTiledMapFiles } from "./map-files";

/** Chữ Hán (CJK): lời thoại / mô tả Tiên Giới tiếng Việt, KHÔNG được có. */
const CJK = new RegExp(
  "[" + String.fromCharCode(92) + "u4e00-" + String.fromCharCode(92) + "u9fff]",
);

const CHAIN = ["trieu_khu_cong_bac", "trieu_khu_dem_trieu_rut", "trieu_khu_mo_rong"] as const;
const SIDE = ["tk_giao_thuc_day", "tk_duong_da", "tk_den_cuoi_ben"] as const;
const NPC_IDS = [
  "lao_do",
  "minh_do",
  "ong_chai_trieu_khu",
  "quy_tram",
  "nguoi_giu_den_ben",
] as const;
const q = (id: string): QuestDef => QUEST_BY_ID[id];

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

beforeAll(() => adoptTiledMapFiles());

describe("chuỗi chính chương 7, Triều Khư (#1663 lát 7-C)", () => {
  it("nối liền: uy_van_phong_chu -> cong_bac -> dem_trieu_rut -> mo_rong, nhiệm vụ cuối nối sang chương 8 (`u_hon_dien_vong_quan`, lát 8-C); mỗi nhiệm vụ có đúng một nhiệm vụ đứng trước, không phải việc phụ", () => {
    expect(q("uy_van_phong_chu").next).toBe("trieu_khu_cong_bac");
    expect(q("trieu_khu_cong_bac").next).toBe("trieu_khu_dem_trieu_rut");
    expect(q("trieu_khu_dem_trieu_rut").next).toBe("trieu_khu_mo_rong");
    expect(q("trieu_khu_mo_rong").next).toBe("u_hon_dien_vong_quan"); // chương 8 (#1663 lát 8-C)
    for (const id of CHAIN) {
      expect(
        QUESTS.filter((o) => o.next === id).length,
        `${id}: đúng một nhiệm vụ đứng trước`,
      ).toBe(1);
      expect(q(id).daily, id).toBeFalsy();
      expect(q(id).desc.startsWith("Việc phụ"), `${id}: là nhiệm vụ CHÍNH`).toBe(false);
    }
  });

  it("người giao: Đô úy Lỗ Trọng (Uy Vân Kinh) giao 7.1; ông chài Lý Triều Sinh giao 7.2; Lão Đò giao 7.3 (hai người sau đứng ở Bến Vong Xuyên)", () => {
    expect(q("trieu_khu_cong_bac").giver).toBe("do_uy_uy_van");
    expect(NPC_BY_ID.do_uy_uy_van.mapId).toBe(UY_VAN_ID);
    expect(q("trieu_khu_dem_trieu_rut").giver).toBe("ong_chai_trieu_khu");
    expect(q("trieu_khu_mo_rong").giver).toBe("lao_do");
    for (const id of ["trieu_khu_dem_trieu_rut", "trieu_khu_mo_rong"])
      expect(NPC_BY_ID[q(id).giver].mapId, id).toBe(TRIEU_KHU_ID);
  });

  it("bước đúng kịch bản (bản 2): 7.1 reachRealm Luyện Hư sơ kỳ; 7.2 talk Minh Độ -> kill Hải U Linh x20 -> collect mảnh bia x6 -> talk Quy Trầm; 7.3 talk Minh Độ -> kill Long Huyết Giao Vương -> kill Giao Hoàng", () => {
    expect(q("trieu_khu_cong_bac").steps).toEqual([{ kind: "reachRealm", realm: 6, tier: 0 }]);
    expect(q("trieu_khu_dem_trieu_rut").steps).toEqual([
      { kind: "talk", npcId: "minh_do" },
      { kind: "kill", monster: "hai_u_linh", count: 20 },
      { kind: "collect", itemId: "manh_bia_vuc_sau", count: 6 },
      { kind: "talk", npcId: "quy_tram" },
    ]);
    expect(q("trieu_khu_mo_rong").steps).toEqual([
      { kind: "talk", npcId: "minh_do" },
      { kind: "kill", monster: "long_huyet_giao_vuong", count: 1 },
      { kind: "kill", monster: "giao_hoang", count: 1 },
    ]);
  });

  it("bậc nhận theo bảng an toàn solo: 7.1 nhận từ {5,2} (nối từ chương 6), 7.2 Trung kỳ (Hải U Linh chỉ an toàn solo từ Trung kỳ), 7.3 Hậu kỳ; việc phụ theo loài (Hàn Giao Ấu Sơ kỳ, Nịch Hồn Trung kỳ, Hàn Giao Hộ Vệ Hậu kỳ)", () => {
    expect(q("trieu_khu_cong_bac").minRealm).toEqual({ realm: 5, tier: 2 });
    expect(q("trieu_khu_dem_trieu_rut").minRealm).toEqual({ realm: 6, tier: 1 });
    expect(q("trieu_khu_mo_rong").minRealm).toEqual({ realm: 6, tier: 2 });
    expect(q("tk_giao_thuc_day").minRealm).toEqual({ realm: 6, tier: 0 });
    expect(q("tk_duong_da").minRealm).toEqual({ realm: 6, tier: 1 });
    expect(q("tk_den_cuoi_ben").minRealm).toEqual({ realm: 6, tier: 2 });
  });

  it("steps: quái SINH ở Triều Khư, vật phẩm thu được RƠI từ quái sinh ở đó, NPC talk đứng ở Triều Khư; bước trùm của 7.3 là trùm sinh ở đây", () => {
    const tk = getMap(TRIEU_KHU_ID)!;
    for (const id of [...CHAIN, ...SIDE]) {
      for (const st of q(id).steps) {
        if (st.kind === "kill") {
          expect(MONSTER_BY_ID[st.monster], `${id}: ${st.monster}`).toBeDefined();
          expect(
            tk.monsterCapOf(st.monster),
            `${id}: ${st.monster} sinh ở Triều Khư`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "collect") {
          expect(ITEM_BY_ID[st.itemId], `${id}: ${st.itemId}`).toBeDefined();
          const nguon = Object.entries(DROP_TABLES).filter(
            ([m, drops]) => tk.monsterCapOf(m) > 0 && drops.some((d) => d.itemId === st.itemId),
          );
          expect(
            nguon.length,
            `${id}: ${st.itemId} phải rơi từ quái sinh ở Triều Khư`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "talk")
          expect(NPC_BY_ID[st.npcId]?.mapId, `${id}: ${st.npcId}`).toBe(TRIEU_KHU_ID);
      }
    }
    for (const t of ["long_huyet_giao_vuong", "giao_hoang"])
      expect(MONSTER_BY_ID[t].boss).toBeTruthy();
  });

  it("đủ mảnh bia cho 7.2: hạ 20 Hải U Linh kỳ vọng >= 6 mảnh (có dư để không phải cày thêm); mảnh bia CHỈ rơi từ Hải U Linh và Trầm Uyên Lão Giao", () => {
    const d = DROP_TABLES.hai_u_linh.find((x) => x.itemId === "manh_bia_vuc_sau")!;
    expect(20 * d.chance * ((d.min + d.max) / 2)).toBeGreaterThanOrEqual(6);
    for (const [mon, drops] of Object.entries(DROP_TABLES))
      if (mon !== "hai_u_linh" && mon !== "tram_uyen_lao_giao")
        expect(
          drops.some((x) => x.itemId === "manh_bia_vuc_sau"),
          `${mon} không được rơi vật phẩm cốt truyện`,
        ).toBe(false);
    // việc phụ: kỳ vọng đủ nguyên liệu sau khi hạ số quái yêu cầu
    const du = (mon: string, item: string, kills: number, need: number) => {
      const r = DROP_TABLES[mon].find((x) => x.itemId === item)!;
      expect(kills * r.chance * ((r.min + r.max) / 2), `${mon} -> ${item}`).toBeGreaterThanOrEqual(
        need,
      );
    };
    du("han_giao_au", "gan_giao_han", 25, 8);
    du("nich_hon", "xac_tram_ho", 25, 6);
    du("han_giao_ho_ve", "lan_giao_long", 20, 8);
  });

  it("thưởng tu vi: chuỗi >= sàn 5 % thanh bậc nhận, TỔNG đúng 1.820.000 (5,06 % thanh Luyện Hư, trần 10 %); việc phụ >= sàn 2 %, tổng 730.000 (2,03 %, trần 4 %)", () => {
    let tong = 0;
    for (const id of CHAIN) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.05 * expToNext(m.realm, m.tier)),
      );
      tong += q(id).rewards.exp!;
    }
    // 7.1 tính vào Luyện Hư (bước reachRealm): sàn 5 % thanh sơ kỳ Luyện Hư
    expect(q("trieu_khu_cong_bac").rewards.exp!).toBeGreaterThanOrEqual(
      Math.ceil(0.05 * expToNext(6, 0)),
    );
    expect(tong, "tổng chuỗi chương 7").toBe(1_820_000);
    const bars = [0, 1, 2].reduce((a, t) => a + expToNext(6, t), 0);
    expect(tong / bars).toBeLessThanOrEqual(0.1);
    let phu = 0;
    for (const id of SIDE) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.02 * expToNext(m.realm, m.tier)),
      );
      phu += q(id).rewards.exp!;
    }
    expect(phu, "tổng việc phụ chương 7").toBe(730_000);
    expect(phu / bars).toBeLessThanOrEqual(0.04);
  });

  it("thưởng đan có thật và KHÔNG thưởng kinh quyển; ba việc phụ mô tả mở đầu 'Việc phụ (không bắt buộc)', giao ở ông chài / người giữ đèn, không có người đứng trước", () => {
    for (const id of [...CHAIN, ...SIDE])
      for (const it of q(id).rewards.items ?? []) {
        expect(ITEM_BY_ID[it.itemId], `${id}: ${it.itemId}`).toBeDefined();
        expect(ITEM_BY_ID[it.itemId].type, `${id}: ${it.itemId} không phải sách`).not.toBe("book");
      }
    expect(q("tk_giao_thuc_day").giver).toBe("ong_chai_trieu_khu");
    expect(q("tk_duong_da").giver).toBe("nguoi_giu_den_ben");
    expect(q("tk_den_cuoi_ben").giver).toBe("nguoi_giu_den_ben");
    for (const id of SIDE) {
      expect(q(id).desc.startsWith("Việc phụ (không bắt buộc)"), id).toBe(true);
      expect(
        QUESTS.some((o) => o.next === id),
        `${id}: không được là next`,
      ).toBe(false);
      expect(q(id).next, id).toBeUndefined();
    }
  });

  it("Mảnh bia vực sâu: nguyên liệu KHÔNG bán được (sellPrice 0)", () => {
    expect(ITEM_BY_ID.manh_bia_vuc_sau.type).toBe("material");
    expect(sellPrice("manh_bia_vuc_sau")).toBe(0);
  });

  it("năm NPC mới đứng ở Triều Khư, trong trạm, ô đi lại được, 4-5 dòng thoại, không chữ Hán, không xưng 'bạn'; Minh Độ nhắc 'bần tăng', Lão Đò nhắc 'mộ rồng' (không lộ lời thú nhận sớm), Quy Trầm nhắc 'đất sụp'", () => {
    const tk = getMap(TRIEU_KHU_ID)!;
    for (const id of NPC_IDS) {
      const n = NPC_BY_ID[id];
      expect(n, id).toBeDefined();
      expect(n.mapId, id).toBe(TRIEU_KHU_ID);
      expect(tk.inTown(n.x, n.y), `${id}: trong trạm`).toBe(true);
      expect(tk.isBlockedPx(n.x, n.y), `${id}: ô đi lại được`).toBe(false);
      expect(n.dialog.length, id).toBeGreaterThanOrEqual(4);
      expect(n.dialog.length, id).toBeLessThanOrEqual(5);
      for (const line of n.dialog) {
        expect(CJK.test(line), `${id}: "${line}" có chữ Hán`).toBe(false);
        expect(line.toLowerCase().includes("bạn"), `${id}: xưng 'bạn'`).toBe(false);
      }
    }
    expect(NPC_BY_ID.minh_do.dialog.join(" ")).toContain("bần tăng");
    // lời THÚ NHẬN ("Cửa ấy ta khoá") là cảnh kết của 7.3 (lời trả nhiệm vụ), KHÔNG được lộ sớm ở lời thoại thường (nit của B ở #1694)
    expect(NPC_BY_ID.lao_do.dialog.join(" ")).toContain("mộ rồng");
    expect(NPC_BY_ID.lao_do.dialog.join(" ")).not.toContain("Cửa ấy ta khoá");
    expect(q("trieu_khu_mo_rong").talk.complete.join(" ")).toContain("Cửa ấy ta khoá");
    expect(NPC_BY_ID.quy_tram.dialog.join(" ")).toContain("đất sụp");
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

  it("nguồn: ở docs/NGUON_NOI_DUNG.md mục 3 có lore Đêm triều rút + Rùa già nhớ đất, lore Năm người khoá cửa, `npc.lao_do`, `npc.minh_do`, NPC gốc và ba encounter việc phụ, ghi #1663, KHONG_AP_DUNG", () => {
    const rowsOf = (key: string) =>
      NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(key) && r.includes("#1663"),
      );
    const CASES: [string, string][] = [
      ["`lore.trung_chau_trieu_khu` (Đêm triều rút)", "su_kien"],
      ["`lore.doan_thien_phong_an`", "su_kien"],
      ["`npc.lao_do`", "du_lieu"],
      ["`npc.minh_do`", "du_lieu"],
      ["`ong_chai_trieu_khu` (Lý Triều Sinh)", "du_lieu"],
      ["`ev.hd_ho_giao_thuc_day` (Phường săn giao)", "su_kien"],
      ["`ev.hd_dao_duong_da_duoi_trieu`", "su_kien"],
      ["`ev.hd_dao_nguoi_giu_den`", "su_kien"],
    ];
    for (const [key, loai] of CASES) {
      const rows = rowsOf(key);
      expect(rows.length, `${key}: số dòng nguồn ghi #1663`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], key).toEqual([loai, "#1663", "KHONG_AP_DUNG"]);
    }
  });
});
