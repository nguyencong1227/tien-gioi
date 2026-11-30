// Quái Độ Kiếp của Thiên Môn Hạ, lát 10-A1 của #1703 (mục 75, đợt 3; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 4, khung `docs/KHUNG_HOA_THAN.md` mục 4.1).
// Sáu loài thường khai báo ở lát 10-A1, SINH ở `thien_mon_ha` từ lát 10-D (`monsterCap` ở `map.ts` + `shared/maps/thien_mon_ha.json`). Test canh: số liệu bám vai Độ Kiếp của khung, hành vi theo vai, cấp trong
// trần chặn đường Độ Kiếp, thứ tự `minDanger` theo `exp` (luật như chương 5-9), bậc `MONSTER_REALM` 9, bảng rơi + tiền, CHƯA sinh ở đâu cả, ảnh tạm là bí danh, và dòng nguồn.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  AMBUSH_FOE_LEVEL_CAP,
  COIN_DROPS,
  DROP_TABLES,
  ITEM_BY_ID,
  MAPS,
  MONSTER_BY_ID,
  MONSTER_CAP,
  MONSTER_REALM,
  WILD_MONSTERS,
  getMap,
} from "./index";

/** Vai Độ Kiếp của khung (mục 4.1): máu / công / tu vi khi hạ; cấp (mẫu Hàn Lang, Phong Nha, Cốt Tượng, Độc Tước). */
const ROLE = {
  gong: { hp: 76490, atk: 4093, exp: 10264320, level: 31 },
  ban: { hp: 73852, atk: 4790, exp: 11819520, level: 32 },
  day: { hp: 311233, atk: 1907, exp: 20062080, level: 32 },
  nang: { hp: 123966, atk: 7937, exp: 21461760, level: 33 },
} as const;

/** Sáu loài: vai + hệ số vai (tài liệu đề xuất mục 4) + hệ chính + hành vi mong đợi. Không loài nào đập đất. */
const LOAI = [
  { id: "tan_anh_am_binh", vai: "gong", he: 0.85, element: "am", behavior: "charger" },
  { id: "tan_anh_giao", vai: "gong", he: 1.0, element: "bang", behavior: "charger" },
  { id: "tan_anh_lang", vai: "ban", he: 1.0, element: "am", behavior: "ranged" },
  { id: "hao_quang_linh", vai: "ban", he: 1.1, element: "kim", behavior: "ranged" },
  { id: "xich_anh_thu", vai: "day", he: 1.0, element: "am", behavior: undefined },
  { id: "tan_anh_hat", vai: "nang", he: 1.0, element: "am", behavior: "charger" },
] as const;

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("quái Độ Kiếp Thiên Môn Hạ (#1703 lát 10-A1)", () => {
  it("sáu loài có thật, bậc `MONSTER_REALM` 9 (Độ Kiếp), không phải trùm", () => {
    expect(LOAI).toHaveLength(6);
    for (const l of LOAI) {
      const m = MONSTER_BY_ID[l.id];
      expect(m, l.id).toBeDefined();
      expect(MONSTER_REALM[l.id], `${l.id}: MONSTER_REALM`).toBe(9);
      expect(m.boss, `${l.id}: loài thường`).toBeFalsy();
    }
  });

  it("máu / công / tu vi = vai Độ Kiếp của khung x hệ số vai (trong +-2 % làm tròn); cấp đúng vai và trong trần chặn đường Độ Kiếp", () => {
    const cap = AMBUSH_FOE_LEVEL_CAP[9]!;
    for (const l of LOAI) {
      const m = MONSTER_BY_ID[l.id];
      const r = ROLE[l.vai];
      for (const k of ["hp", "atk", "exp"] as const) {
        const want = r[k] * l.he;
        expect(
          Math.abs(m[k] - want) / want,
          `${l.id}.${k} = ${m[k]}, khung x hệ số = ${Math.round(want)}`,
        ).toBeLessThanOrEqual(0.02);
      }
      expect(m.level, `${l.id}: cấp`).toBeGreaterThanOrEqual(r.level);
      expect(m.level, `${l.id}: cấp`).toBeLessThanOrEqual(cap);
    }
  });

  it("`minDanger` tăng CÙNG `exp` (loài tu vi cao nằm sâu hơn), trong (0, 1), không trùng nhau; đúng thứ tự của tài liệu đề xuất", () => {
    const theoExp = [...LOAI].sort((a, b) => MONSTER_BY_ID[a.id].exp - MONSTER_BY_ID[b.id].exp);
    expect(theoExp.map((l) => l.id)).toEqual([
      "tan_anh_am_binh",
      "tan_anh_giao",
      "tan_anh_lang",
      "hao_quang_linh",
      "xich_anh_thu",
      "tan_anh_hat",
    ]);
    for (let i = 0; i + 1 < theoExp.length; i++)
      expect(
        MONSTER_BY_ID[theoExp[i + 1].id].minDanger,
        `${theoExp[i + 1].id} sâu hơn ${theoExp[i].id}`,
      ).toBeGreaterThan(MONSTER_BY_ID[theoExp[i].id].minDanger);
    for (const l of LOAI) {
      const d = MONSTER_BY_ID[l.id].minDanger;
      expect(d).toBeGreaterThan(0);
      expect(d).toBeLessThan(1);
    }
  });

  it("hành vi theo vai: hai bóng Gồng lao và Tàn Ảnh Hạt lao (gồng 600-1200 ms), Tàn Ảnh Lang / Hào Quang Linh bắn đạn né được, Xích Ảnh Thủ dày + chậm + công thấp hơn mọi loài khác; Tàn Ảnh Âm Binh chậm hơn Tàn Ảnh Giao; KHÔNG loài nào đập đất", () => {
    for (const l of LOAI) {
      const m = MONSTER_BY_ID[l.id];
      expect(m.behavior, `${l.id}: behavior`).toBe(l.behavior);
      expect(m.element, `${l.id}: element`).toBe(l.element);
      expect(m.speed, `${l.id}: speed`).toBeLessThanOrEqual(200);
      expect(m.slam, `${l.id}: không đập đất`).toBeUndefined();
      if (l.behavior === "charger") {
        expect(m.windupMs!, l.id).toBeGreaterThanOrEqual(600);
        expect(m.windupMs!, l.id).toBeLessThanOrEqual(1200);
      }
      if (l.behavior === "ranged") {
        expect(m.boltSpeed!, `${l.id}: đạn né được`).toBeLessThanOrEqual(640);
        expect(m.boltRange!, `${l.id}: tầm đạn`).toBeGreaterThan(3 * m.attackRange);
        expect(m.boltRange!, `${l.id}: tầm đạn`).toBeLessThanOrEqual(400);
      }
    }
    // đạn sáng của Hào Quang Linh CHẬM hơn đạn sói (báo trước dài, dễ né: đúng nét ở tài liệu đề xuất mục 4)
    expect(MONSTER_BY_ID.hao_quang_linh.boltSpeed!).toBeLessThan(
      MONSTER_BY_ID.tan_anh_lang.boltSpeed!,
    );
    expect(MONSTER_BY_ID.tan_anh_am_binh.speed).toBeLessThan(MONSTER_BY_ID.tan_anh_giao.speed);
    const xich = MONSTER_BY_ID.xich_anh_thu;
    for (const l of LOAI) {
      if (l.id === "xich_anh_thu") continue;
      const o = MONSTER_BY_ID[l.id];
      expect(xich.hp, `xích dày hơn ${l.id}`).toBeGreaterThan(o.hp);
      expect(xich.speed, `xích chậm hơn ${l.id}`).toBeLessThan(o.speed);
      expect(xich.atk, `xích công thấp hơn ${l.id}`).toBeLessThan(o.atk);
    }
  });

  it("CHỈ sinh ở Thiên Môn Hạ (từ lát 10-D): `MONSTER_CAP` mặc định 0, ngoài `WILD_MONSTERS`, `monsterCap` > 0 ở `thien_mon_ha` và đúng 0 ở mọi bản đồ khác; tổng sáu loài thường là 62 (cap đề xuất mục 6)", () => {
    let tong = 0;
    for (const l of LOAI) {
      expect(MONSTER_CAP[l.id], `${l.id}: MONSTER_CAP mặc định`).toBe(0);
      expect(
        WILD_MONSTERS.some((m) => m.id === l.id),
        `${l.id}: WILD_MONSTERS (bản đồ mặc định)`,
      ).toBe(false);
      for (const map of MAPS) {
        const cap = getMap(map.id)!.monsterCapOf(l.id);
        if (map.id !== "thien_mon_ha") expect(cap, `${l.id} @ ${map.id}`).toBe(0);
        else {
          expect(cap, `${l.id} @ ${map.id}`).toBeGreaterThan(0);
          tong += cap;
        }
      }
    }
    expect(tong).toBe(62);
  });

  it("bảng rơi đồ có thật (vật phẩm trỏ đúng) và tiền rơi hợp lệ; loài tu vi cao rơi tiền trung bình không ít hơn loài tu vi thấp, cao hơn mọi quái Kiếm Trạch thường và thấp hơn mọi trùm Kiếm Trạch", () => {
    const avg = (id: string) =>
      COIN_DROPS[id]!.chance * ((COIN_DROPS[id]!.min + COIN_DROPS[id]!.max) / 2);
    for (const l of LOAI) {
      expect(DROP_TABLES[l.id]?.length ?? 0, `${l.id}: bảng rơi`).toBeGreaterThan(0);
      for (const d of DROP_TABLES[l.id]!)
        expect(ITEM_BY_ID[d.itemId], `${l.id} -> ${d.itemId}`).toBeDefined();
      expect(COIN_DROPS[l.id], `${l.id}: COIN_DROPS`).toBeDefined();
      expect(avg(l.id), `${l.id}: tiền trung bình`).toBeGreaterThanOrEqual(400);
    }
    const theoExp = [...LOAI].sort((a, b) => MONSTER_BY_ID[a.id].exp - MONSTER_BY_ID[b.id].exp);
    for (let i = 0; i + 1 < theoExp.length; i++)
      expect(
        avg(theoExp[i + 1].id),
        `${theoExp[i + 1].id} >= ${theoExp[i].id}`,
      ).toBeGreaterThanOrEqual(avg(theoExp[i].id));
    const kiemTrachThuong = [
      "am_binh",
      "co_chien_khoi_binh",
      "kiem_linh",
      "thiet_giap_am_binh",
      "am_tuong",
      "co_chien_khoi_loi",
    ];
    const kiemTrachTrum = [
      "co_chien_khoi_tuong",
      "doan_thien_chien_hon",
      "van_kiem_oan_hon",
      "ngu_to_tan_tran",
    ];
    const maxThuong = Math.max(...kiemTrachThuong.map(avg));
    const minTrum = Math.min(...kiemTrachTrum.map(avg));
    for (const l of LOAI) {
      expect(avg(l.id), `${l.id} > quái Kiếm Trạch thường`).toBeGreaterThan(maxThuong);
      expect(avg(l.id), `${l.id} < trùm Kiếm Trạch`).toBeLessThan(minTrum);
    }
  });

  it("ảnh TẠM là BÍ DANH (atlas chính chạm trần): mỗi loài có đủ khung `mon-<id>` ở atlas.json nhưng KHÔNG thêm điểm ảnh (khung trùng toạ độ với khung mượn)", () => {
    const atlas = JSON.parse(
      readFileSync(
        resolve(dirname(fileURLToPath(import.meta.url)), "../../client/public/assets/atlas.json"),
        "utf8",
      ),
    ) as { frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> };
    const MUON: Record<string, string> = {
      tan_anh_am_binh: "nga_quy",
      tan_anh_giao: "han_giao_au",
      tan_anh_lang: "hac_phong_lang",
      hao_quang_linh: "phong_nha",
      xich_anh_thu: "thach_quy",
      tan_anh_hat: "huyet_vi_hat",
    };
    for (const l of LOAI) {
      const mine = atlas.frames[`mon-${l.id}`];
      const target = atlas.frames[`mon-${MUON[l.id]}`];
      expect(mine, `${l.id}: khung`).toBeDefined();
      expect(target, `${MUON[l.id]}: khung mượn`).toBeDefined();
      expect(mine.frame, `${l.id}: trùng toạ độ khung ${MUON[l.id]}`).toEqual(target.frame);
    }
  });

  it("nguồn: bốn tàn ảnh mỗi loài ĐÚNG MỘT dòng `du_lieu` có khoá `enemy.<nguồn>` ở docs/NGUON_NOI_DUNG.md mục 3; hai loài gốc có dòng 'nhân vật GỐC Tiên Giới' nêu cả hai id (ghi #1703, KHONG_AP_DUNG)", () => {
    const rows = NGUON_DOC.split("\n").filter(
      (r) => r.startsWith("|") && r.includes("(lát 10-A1 chương 10"),
    );
    for (const id of ["tan_anh_am_binh", "tan_anh_giao", "tan_anh_lang", "tan_anh_hat"]) {
      const mine = rows.filter((r) => r.includes(`id \`${id}\``));
      expect(mine.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = mine[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["du_lieu", "#1703", "KHONG_AP_DUNG"]);
      expect(mine[0].includes("`enemy."), `${id}: khoá nguồn`).toBe(true);
    }
    const goc = rows.filter((r) => r.includes("nhân vật GỐC Tiên Giới"));
    expect(goc).toHaveLength(1);
    expect(goc[0].includes("`hao_quang_linh`") && goc[0].includes("`xich_anh_thu`")).toBe(true);
    const cols = goc[0].split("|").map((c) => c.trim());
    expect([cols[1], cols[5], cols[6]]).toEqual(["du_lieu", "#1703", "KHONG_AP_DUNG"]);
  });
});
