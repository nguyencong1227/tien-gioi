// Quái Luyện Hư của Triều Khư, lát 7-A1 của #1663 (mục 75, đợt 2; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 3, khung `docs/KHUNG_HOA_THAN.md` mục 4.1).
// Sáu loài thường khai báo ở lát 7-A1, CHƯA SINH (bản đồ `trieu_khu` chưa đăng ký; lát 7-D khai `monsterCap` tổng 62). Test canh: số liệu bám vai Luyện Hư của khung, hành vi theo vai,
// cấp trong trần chặn đường Luyện Hư, thứ tự `minDanger` theo `exp`, bậc `MONSTER_REALM` 6, bảng rơi + tiền, KHÔNG sinh ở bản đồ nào, ảnh tạm là bí danh, và dòng nguồn ở `NGUON_NOI_DUNG.md`.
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

/** Vai Luyện Hư của khung (mục 4.1): máu / công / tu vi khi hạ; cấp (mẫu Hàn Lang, Phong Nha, Cốt Tượng, Độc Tước). */
const ROLE = {
  gong: { hp: 13943, atk: 805, exp: 47520, level: 22 },
  ban: { hp: 13462, atk: 943, exp: 54720, level: 23 },
  day: { hp: 56732, atk: 375, exp: 92880, level: 23 },
  nang: { hp: 22597, atk: 1562, exp: 99360, level: 24 },
} as const;

/** Sáu loài: vai + hệ số vai (tài liệu đề xuất mục 3) + hệ + hành vi mong đợi. */
const LOAI = [
  { id: "han_giao_au", vai: "gong", he: 0.85, element: "bang", behavior: "charger" },
  { id: "nich_hon", vai: "gong", he: 0.9, element: "am", behavior: "charger" },
  { id: "hai_u_linh", vai: "ban", he: 1.0, element: "am", behavior: "ranged" },
  { id: "thuy_thi", vai: "day", he: 0.95, element: "am", behavior: undefined },
  { id: "huyen_bang_giao", vai: "nang", he: 1.0, element: "bang", behavior: "charger" },
  { id: "han_giao_ho_ve", vai: "day", he: 1.1, element: "bang", behavior: undefined },
] as const;

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("quái Luyện Hư Triều Khư (#1663 lát 7-A1)", () => {
  it("sáu loài có thật, bậc `MONSTER_REALM` 6 (Luyện Hư), không phải trùm", () => {
    expect(LOAI).toHaveLength(6);
    for (const l of LOAI) {
      const m = MONSTER_BY_ID[l.id];
      expect(m, l.id).toBeDefined();
      expect(MONSTER_REALM[l.id], `${l.id}: MONSTER_REALM`).toBe(6);
      expect(m.boss, `${l.id}: loài thường`).toBeFalsy();
    }
  });

  it("máu / công / tu vi = vai Luyện Hư của khung x hệ số vai (trong +-2 % làm tròn); cấp đúng vai và trong trần chặn đường Luyện Hư", () => {
    const cap = AMBUSH_FOE_LEVEL_CAP[6]!;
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

  it("`minDanger` tăng CÙNG `exp` (loài tu vi cao nằm sâu hơn, như Hàn Vân), trong (0, 1), không trùng nhau", () => {
    const theoExp = [...LOAI].sort((a, b) => MONSTER_BY_ID[a.id].exp - MONSTER_BY_ID[b.id].exp);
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

  it("hành vi theo vai: Hàn Giao Ấu / Nịch Hồn / Huyền Băng Giao lao (gồng 600-1200 ms), Hải U Linh bắn đạn né được, hai loài Dày (Thủy Thi, Hàn Giao Hộ Vệ) dày + chậm + công thấp hơn mọi loài khác; tốc độ <= 200", () => {
    for (const l of LOAI) {
      const m = MONSTER_BY_ID[l.id];
      expect(m.behavior, `${l.id}: behavior`).toBe(l.behavior);
      expect(m.element, `${l.id}: element`).toBe(l.element);
      expect(m.speed, `${l.id}: speed`).toBeLessThanOrEqual(200);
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
    const DAY = LOAI.filter((l) => l.vai === "day").map((l) => MONSTER_BY_ID[l.id]);
    expect(DAY).toHaveLength(2);
    for (const d of DAY) {
      expect(
        d.slam,
        `${d.id} không đập đất (nguồn chỉ nói xác trương phềnh / vảy dày, chậm)`,
      ).toBeUndefined();
      for (const l of LOAI) {
        const o = MONSTER_BY_ID[l.id];
        if (DAY.includes(o)) continue;
        expect(d.hp, `${d.id} dày hơn ${l.id}`).toBeGreaterThan(o.hp);
        expect(d.speed, `${d.id} chậm hơn ${l.id}`).toBeLessThan(o.speed);
        expect(d.atk, `${d.id} công thấp hơn ${l.id}`).toBeLessThan(o.atk);
      }
    }
  });

  it("CHƯA SINH ở đâu: `MONSTER_CAP` mặc định 0, ngoài `WILD_MONSTERS`, không bản đồ nào khai `monsterCap` cho loài này (`trieu_khu` đã đăng ký ở lát 7-D với `monsterCap` rỗng; lát 7-A3 khai)", () => {
    for (const l of LOAI) {
      expect(MONSTER_CAP[l.id], `${l.id}: MONSTER_CAP mặc định`).toBe(0);
      expect(
        WILD_MONSTERS.some((m) => m.id === l.id),
        `${l.id}: WILD_MONSTERS (bản đồ mặc định)`,
      ).toBe(false);
      for (const map of MAPS)
        expect(getMap(map.id)!.monsterCapOf(l.id), `${l.id} @ ${map.id}`).toBe(0);
    }
    // bản đồ `trieu_khu` đã đăng ký ở lát 7-D nhưng `monsterCap` còn rỗng (cho sinh ở lát 7-A3 khi có nguyên liệu + bộ VI): lúc đó đổi ca này thành 'sinh đúng monsterCap'
    const tk = MAPS.find((map) => map.id === "trieu_khu");
    expect(tk, "bản đồ trieu_khu phải đã đăng ký (lát 7-D)").toBeDefined();
    expect(tk!.monsterCap, "trieu_khu: monsterCap rỗng").toEqual({});
  });

  it("bảng rơi đồ có thật (vật phẩm trỏ đúng) và tiền rơi hợp lệ, trung bình >= Linh Hư Yêu Vương 400 (nhóm 'chưa sinh'); loài tu vi cao rơi tiền trung bình không ít hơn loài tu vi thấp", () => {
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
  });

  it("ảnh TẠM là BÍ DANH (atlas chính chạm trần): mỗi loài có đủ khung `mon-<id>` ở atlas.json nhưng KHÔNG thêm điểm ảnh (khung trùng toạ độ với khung mượn)", () => {
    const atlas = JSON.parse(
      readFileSync(
        resolve(dirname(fileURLToPath(import.meta.url)), "../../client/public/assets/atlas.json"),
        "utf8",
      ),
    ) as { frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> };
    const MUON: Record<string, string> = {
      han_giao_au: "thanh_xa",
      nich_hon: "suong_ho",
      hai_u_linh: "phong_nha",
      thuy_thi: "cot_tuong",
      huyen_bang_giao: "hac_giao",
      han_giao_ho_ve: "thach_quy",
    };
    for (const l of LOAI) {
      const mine = atlas.frames[`mon-${l.id}`];
      const target = atlas.frames[`mon-${MUON[l.id]}`];
      expect(mine, `${l.id}: khung`).toBeDefined();
      expect(target, `${MUON[l.id]}: khung mượn`).toBeDefined();
      expect(mine.frame, `${l.id}: trùng toạ độ khung ${MUON[l.id]}`).toEqual(target.frame);
    }
  });

  it("mỗi loài có ĐÚNG MỘT dòng `du_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (khoá `enemy.<khoá nguồn>`, ghi #1663, KHONG_AP_DUNG, trỏ id trong `game.ts`)", () => {
    for (const l of LOAI) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) =>
          r.startsWith("|") && r.includes(`(lát 7-A1 chương 7`) && r.includes(`id \`${l.id}\``),
      );
      expect(rows.length, `${l.id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], l.id).toEqual(["du_lieu", "#1663", "KHONG_AP_DUNG"]);
      expect(rows[0].includes("`enemy."), `${l.id}: khoá nguồn`).toBe(true);
    }
  });
});
