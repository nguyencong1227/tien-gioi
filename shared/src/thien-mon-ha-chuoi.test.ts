// Chuỗi chính chương 10 (Thiên Môn Hạ, #1703 lát 10-C; `docs/KICH_BAN_CHUONG_9_10.md` mục 4): ba nhiệm vụ chính nối sau `kiem_trach_tan_bia`, ba việc phụ, bốn NPC mới đứng TRONG trạm Bến Cuối (cùng thợ rèn ở lát 10-B),
// hai vật phẩm cốt truyện `manh_xich_phong_an` / `la_kho_hinh_cua` (KHÔNG bán được). Bậc nhận chọn theo bảng an toàn solo của `docs/CAN_BANG.md` mục "Độ Kiếp sau nội dung" (Tàn Ảnh Âm Binh / Giao / Xích Ảnh Thủ
// an toàn từ Sơ kỳ Độ Kiếp; Tàn Ảnh Lang / Hào Quang Linh từ Trung kỳ; Tàn Ảnh Hạt không an toàn solo ở bậc nào nên KHÔNG là bước kill; kiểm ở `server/src/balance/do-kiep-kinh-te.test.ts`).
// Chốt chặn: đột biến dữ liệu phải làm đỏ ít nhất một ca.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  ITEM_BY_ID,
  KIEM_TRACH_ID,
  MONSTER_BY_ID,
  NPC_BY_ID,
  QUESTS,
  QUEST_BY_ID,
  THIEN_MON_HA_ID,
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

const CHAIN = [
  "thien_mon_ha_cong_bac",
  "thien_mon_ha_tam_thien_hoi",
  "thien_mon_ha_chan_tuong",
] as const;
const SIDE = ["tmh_dem_nam_tren_dai", "tmh_khach_ao_xam", "tmh_ngon_den_hao_quang"] as const;
const NPC_IDS = [
  "lao_do_ben_cuoi",
  "ninh_tam_sinh",
  "phong_chu_tam_thien",
  "nguoi_dem_nam",
] as const;
const q = (id: string): QuestDef => QUEST_BY_ID[id];

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

beforeAll(() => adoptTiledMapFiles());

describe("chuỗi chính chương 10, Thiên Môn Hạ (#1703 lát 10-C)", () => {
  it("nối liền: kiem_trach_tan_bia -> cong_bac -> tam_thien_hoi -> chan_tuong, nhiệm vụ cuối KHÔNG có next (ba lựa chọn cuối là lát 10-E); mỗi nhiệm vụ có đúng một nhiệm vụ đứng trước, không phải việc phụ", () => {
    expect(q("kiem_trach_tan_bia").next).toBe("thien_mon_ha_cong_bac");
    expect(q("thien_mon_ha_cong_bac").next).toBe("thien_mon_ha_tam_thien_hoi");
    expect(q("thien_mon_ha_tam_thien_hoi").next).toBe("thien_mon_ha_chan_tuong");
    expect(q("thien_mon_ha_chan_tuong").next).toBeUndefined();
    for (const id of CHAIN) {
      expect(
        QUESTS.filter((o) => o.next === id).length,
        `${id}: đúng một nhiệm vụ đứng trước`,
      ).toBe(1);
      expect(q(id).daily, id).toBeFalsy();
      expect(q(id).desc.startsWith("Việc phụ"), `${id}: là nhiệm vụ CHÍNH`).toBe(false);
    }
  });

  it("người giao: Quan thủ Chu Kiếm (Kiếm Trạch) giao 10.1; Ninh Tam Sinh giao 10.2; Lão Đò giao 10.3 (cả hai đứng ở Bến Cuối); việc phụ giao ở Người đếm năm và Ninh Tam Sinh", () => {
    expect(q("thien_mon_ha_cong_bac").giver).toBe("quan_thu_tieu_phong");
    expect(NPC_BY_ID.quan_thu_tieu_phong.mapId).toBe(KIEM_TRACH_ID);
    expect(q("thien_mon_ha_tam_thien_hoi").giver).toBe("ninh_tam_sinh");
    expect(q("thien_mon_ha_chan_tuong").giver).toBe("lao_do_ben_cuoi");
    for (const id of ["thien_mon_ha_tam_thien_hoi", "thien_mon_ha_chan_tuong"])
      expect(NPC_BY_ID[q(id).giver].mapId, id).toBe(THIEN_MON_HA_ID);
    expect(q("tmh_dem_nam_tren_dai").giver).toBe("nguoi_dem_nam");
    expect(q("tmh_khach_ao_xam").giver).toBe("nguoi_dem_nam");
    expect(q("tmh_ngon_den_hao_quang").giver).toBe("ninh_tam_sinh");
  });

  it("lời nối chương 9 -> 10: lời trả của `kiem_trach_tan_bia` bảo quay lại Chu Kiếm khi đạt Độ Kiếp; 10.1 chỉ có bước đạt cảnh giới và lời trả bảo xuống Bến Cuối tìm Ninh Tam Sinh", () => {
    expect(q("kiem_trach_tan_bia").talk.complete.join(" ")).toMatch(
      /đạt Độ Kiếp thì quay lại gặp ta/,
    );
    expect(q("thien_mon_ha_cong_bac").steps).toEqual([{ kind: "reachRealm", realm: 9, tier: 0 }]);
    expect(q("thien_mon_ha_cong_bac").talk.complete.join(" ")).toMatch(/Ninh Tam Sinh/);
  });

  it("bước đúng kịch bản: 10.2 talk Phong chủ -> kill Hổ Hoàng Tàn Hồn -> collect mảnh xích x4 -> talk Ninh Tam Sinh; 10.3 kill Tàn Bằng Lão Tổ -> kill Tàn hồn Yêu Hoàng -> talk Lão Đò; việc phụ theo bảng an toàn solo", () => {
    expect(q("thien_mon_ha_tam_thien_hoi").steps).toEqual([
      { kind: "talk", npcId: "phong_chu_tam_thien" },
      { kind: "kill", monster: "ho_hoang_tan_hon", count: 1 },
      { kind: "collect", itemId: "manh_xich_phong_an", count: 4 },
      { kind: "talk", npcId: "ninh_tam_sinh" },
    ]);
    expect(q("thien_mon_ha_chan_tuong").steps).toEqual([
      { kind: "kill", monster: "tan_bang_lao_to", count: 1 },
      { kind: "kill", monster: "tan_hon_yeu_hoang", count: 1 },
      { kind: "talk", npcId: "lao_do_ben_cuoi" },
    ]);
    expect(q("tmh_dem_nam_tren_dai").steps).toEqual([
      { kind: "kill", monster: "tan_anh_giao", count: 25 },
      { kind: "collect", itemId: "manh_xich_phong_an", count: 4 },
    ]);
    expect(q("tmh_khach_ao_xam").steps).toEqual([
      { kind: "kill", monster: "tan_anh_lang", count: 25 },
      { kind: "collect", itemId: "la_kho_hinh_cua", count: 3 },
    ]);
    expect(q("tmh_ngon_den_hao_quang").steps).toEqual([
      { kind: "kill", monster: "hao_quang_linh", count: 15 },
      { kind: "collect", itemId: "manh_hao_quang", count: 6 },
    ]);
  });

  it("bậc nhận theo bảng an toàn solo: 10.1 nhận từ {8,2} (nối từ chương 9), 10.2 Trung kỳ, 10.3 Hậu kỳ; việc phụ: Tàn Ảnh Giao Sơ kỳ, Tàn Ảnh Lang Trung kỳ, Hào Quang Linh Hậu kỳ; KHÔNG bước kill nào là Tàn Ảnh Hạt (không an toàn solo)", () => {
    expect(q("thien_mon_ha_cong_bac").minRealm).toEqual({ realm: 8, tier: 2 });
    expect(q("thien_mon_ha_tam_thien_hoi").minRealm).toEqual({ realm: 9, tier: 1 });
    expect(q("thien_mon_ha_chan_tuong").minRealm).toEqual({ realm: 9, tier: 2 });
    expect(q("tmh_dem_nam_tren_dai").minRealm).toEqual({ realm: 9, tier: 0 });
    expect(q("tmh_khach_ao_xam").minRealm).toEqual({ realm: 9, tier: 1 });
    expect(q("tmh_ngon_den_hao_quang").minRealm).toEqual({ realm: 9, tier: 2 });
    for (const id of [...CHAIN, ...SIDE])
      for (const st of q(id).steps)
        if (st.kind === "kill") expect(st.monster, id).not.toBe("tan_anh_hat");
  });

  it("steps: quái SINH ở Thiên Môn Hạ, vật phẩm thu được RƠI từ quái sinh ở đó, NPC talk đứng ở Thiên Môn Hạ; ba bước trùm của chuỗi chính là trùm", () => {
    const tmh = getMap(THIEN_MON_HA_ID)!;
    for (const id of [...CHAIN.slice(1), ...SIDE]) {
      for (const st of q(id).steps) {
        if (st.kind === "kill") {
          expect(MONSTER_BY_ID[st.monster], `${id}: ${st.monster}`).toBeDefined();
          expect(
            tmh.monsterCapOf(st.monster),
            `${id}: ${st.monster} sinh ở Thiên Môn Hạ`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "collect") {
          expect(ITEM_BY_ID[st.itemId], `${id}: ${st.itemId}`).toBeDefined();
          const nguon = Object.entries(DROP_TABLES).filter(
            ([m, drops]) => tmh.monsterCapOf(m) > 0 && drops.some((d) => d.itemId === st.itemId),
          );
          expect(
            nguon.length,
            `${id}: ${st.itemId} phải rơi từ quái sinh ở Thiên Môn Hạ`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "talk")
          expect(NPC_BY_ID[st.npcId]?.mapId, `${id}: ${st.npcId}`).toBe(THIEN_MON_HA_ID);
      }
    }
    for (const t of ["ho_hoang_tan_hon", "tan_bang_lao_to", "tan_hon_yeu_hoang"])
      expect(MONSTER_BY_ID[t].boss).toBeTruthy();
  });

  it("vật phẩm cốt truyện: Mảnh xích phong ấn CHỈ Xích Ảnh Thủ (cày được một mình) và Hổ Hoàng Tàn Hồn (CHẮC 2-3) rơi; Lá khô CHỈ Tàn Ảnh Lang rơi; nguyên liệu các bước thu thập đủ sau khi hạ đủ số quái", () => {
    const rois = (item: string) =>
      Object.entries(DROP_TABLES)
        .filter(([, drops]) => drops.some((x) => x.itemId === item))
        .map(([m]) => m)
        .sort();
    expect(rois("manh_xich_phong_an")).toEqual(["ho_hoang_tan_hon", "xich_anh_thu"]);
    expect(rois("la_kho_hinh_cua")).toEqual(["tan_anh_lang"]);
    const d = DROP_TABLES.ho_hoang_tan_hon.find((x) => x.itemId === "manh_xich_phong_an")!;
    expect([d.chance, d.min, d.max]).toEqual([1, 2, 3]);
    const du = (mon: string, item: string, kills: number, need: number) => {
      const r = DROP_TABLES[mon].find((x) => x.itemId === item)!;
      expect(kills * r.chance * ((r.min + r.max) / 2), `${mon} -> ${item}`).toBeGreaterThanOrEqual(
        need,
      );
    };
    du("tan_anh_lang", "la_kho_hinh_cua", 25, 3);
    du("hao_quang_linh", "manh_hao_quang", 15, 6);
    du("xich_anh_thu", "manh_xich_phong_an", 10, 4); // cày được một mình: ~10 con Xích Ảnh Thủ đủ bốn mảnh
  });

  it("thưởng tu vi: chuỗi >= sàn 5 % thanh bậc nhận, TỔNG đúng 388.900.000 (5,0 % thanh Độ Kiếp, trần 10 %); việc phụ >= sàn 2 %, tổng 155.700.000 (2,0 %, trần 4 %)", () => {
    let tong = 0;
    for (const id of CHAIN) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.05 * expToNext(m.realm, m.tier)),
      );
      tong += q(id).rewards.exp!;
    }
    // 10.1 tính vào Độ Kiếp (bước reachRealm): sàn 5 % thanh sơ kỳ Độ Kiếp
    expect(q("thien_mon_ha_cong_bac").rewards.exp!).toBeGreaterThanOrEqual(
      Math.ceil(0.05 * expToNext(9, 0)),
    );
    expect(tong, "tổng chuỗi chương 10").toBe(388_900_000);
    const bars = [0, 1, 2].reduce((a, t) => a + expToNext(9, t), 0);
    expect(tong / bars).toBeLessThanOrEqual(0.1);
    let phu = 0;
    for (const id of SIDE) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.02 * expToNext(m.realm, m.tier)),
      );
      phu += q(id).rewards.exp!;
    }
    expect(phu, "tổng việc phụ chương 10").toBe(155_700_000);
    expect(phu / bars).toBeLessThanOrEqual(0.04);
  });

  it("thưởng đan có thật và KHÔNG thưởng kinh quyển; ba việc phụ mô tả mở đầu 'Việc phụ (không bắt buộc)', không có người đứng trước", () => {
    for (const id of [...CHAIN, ...SIDE])
      for (const it of q(id).rewards.items ?? []) {
        expect(ITEM_BY_ID[it.itemId], `${id}: ${it.itemId}`).toBeDefined();
        expect(ITEM_BY_ID[it.itemId].type, `${id}: ${it.itemId} không phải sách`).not.toBe("book");
      }
    for (const id of SIDE) {
      expect(q(id).desc.startsWith("Việc phụ (không bắt buộc)"), id).toBe(true);
      expect(
        QUESTS.some((o) => o.next === id),
        `${id}: không được là next`,
      ).toBe(false);
      expect(q(id).next, id).toBeUndefined();
    }
  });

  it("hai vật phẩm cốt truyện: nguyên liệu KHÔNG bán được (sellPrice 0) và KHÁC Khoen Xích Phong Ấn (nguyên liệu rèn bộ IX, bán được)", () => {
    for (const id of ["manh_xich_phong_an", "la_kho_hinh_cua"]) {
      expect(ITEM_BY_ID[id].type, id).toBe("material");
      expect(sellPrice(id), id).toBe(0);
    }
    expect(sellPrice("khoen_xich_phong_an")).toBeGreaterThan(0);
  });

  it("bốn NPC mới đứng ở Thiên Môn Hạ, trong trạm, ô đi lại được, cách nhau và cách thợ rèn > 64 px, 4 dòng thoại, không chữ Hán, không xưng 'bạn'; tên thật Thích Không CHỈ lộ ở lời trả 10.3", () => {
    const tmh = getMap(THIEN_MON_HA_ID)!;
    const ids = [...NPC_IDS, "tho_ren_ben_cuoi"];
    for (const id of NPC_IDS) {
      const n = NPC_BY_ID[id];
      expect(n, id).toBeDefined();
      expect(n.mapId, id).toBe(THIEN_MON_HA_ID);
      expect(tmh.inTown(n.x, n.y), `${id}: trong trạm`).toBe(true);
      expect(tmh.isBlockedPx(n.x, n.y), `${id}: ô đi lại được`).toBe(false);
      expect(n.dialog.length, id).toBe(4);
      for (const line of n.dialog) {
        expect(CJK.test(line), `${id}: "${line}" có chữ Hán`).toBe(false);
        expect(line.toLowerCase().includes("bạn"), `${id}: xưng 'bạn'`).toBe(false);
        expect(line.includes("Thích Không"), `${id}: lộ tên thật sớm`).toBe(false);
      }
    }
    for (const a of ids)
      for (const b of ids)
        if (a < b)
          expect(
            Math.hypot(NPC_BY_ID[a].x - NPC_BY_ID[b].x, NPC_BY_ID[a].y - NPC_BY_ID[b].y),
            `${a} / ${b}`,
          ).toBeGreaterThan(64);
    expect(NPC_BY_ID.phong_chu_tam_thien.dialog.join(" ")).toContain("Cửa mở thì hồn lên được");
    expect(NPC_BY_ID.ninh_tam_sinh.dialog.join(" ")).toContain("hồn không chịu tan");
    expect(NPC_BY_ID.nguoi_dem_nam.dialog.join(" ")).toContain("đếm năm");
    expect(q("thien_mon_ha_chan_tuong").talk.complete.join(" ")).toContain(
      "Bần tăng là Thích Không",
    );
    expect(q("thien_mon_ha_chan_tuong").talk.complete.join(" ")).toContain("do chính tay ta khoá");
    expect(q("thien_mon_ha_tam_thien_hoi").talk.complete.join(" ")).toContain("hồn không chịu tan");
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

  it("nguồn: ở docs/NGUON_NOI_DUNG.md mục 3 có dòng lore (Tầm Thiên Hội + Lão Đò, chuỗi chính + mảnh xích), bốn NPC gốc, việc phụ đài / khách áo xám và việc phụ ngọn đèn, ghi #1703, KHONG_AP_DUNG", () => {
    const rowsOf = (key: string) =>
      NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(key) && r.includes("#1703"),
      );
    const CASES: [string, string][] = [
      ["`lore.thien_mon_tam_thien` (Tầm Thiên Hội muốn mở lại Thiên Môn", "su_kien"],
      ["ids `lao_do_ben_cuoi` (Lão Đò, cùng người với `lao_do` ở Triều Khư)", "du_lieu"],
      ["`ev.cx_tam_thien_su` (Khách áo xám)", "su_kien"],
      ["id `tmh_ngon_den_hao_quang`", "su_kien"],
    ];
    for (const [key, loai] of CASES) {
      const rows = rowsOf(key);
      expect(rows.length, `${key}: số dòng nguồn ghi #1703`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], key).toEqual([loai, "#1703", "KHONG_AP_DUNG"]);
    }
  });
});
