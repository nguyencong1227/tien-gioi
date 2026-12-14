// Quái Đại Thừa của Kiếm Trạch, lát 9-A1 của #1703 (mục 75, đợt 3; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 3, khung `docs/KHUNG_HOA_THAN.md` mục 4.1).
// Sáu loài thường khai báo ở lát 9-A1, SINH ở `kiem_trach` từ lát 9-D (`monsterCap` ở `map.ts` + `shared/maps/kiem_trach.json`). Test canh: số liệu bám vai Đại Thừa của khung, hành vi theo vai, cấp trong
// trần chặn đường Đại Thừa, thứ tự `minDanger` theo `exp` (luật như chương 5-8), bậc `MONSTER_REALM` 8, bảng rơi + tiền, chỉ sinh ở Kiếm Trạch, ảnh tạm là bí danh, và dòng nguồn.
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

/** Vai Đại Thừa của khung (mục 4.1): máu / công / tu vi khi hạ; cấp (mẫu Hàn Lang, Phong Nha, Cốt Tượng, Độc Tước). */
const ROLE = {
  gong: { hp: 43583, atk: 2392, exp: 1710720, level: 28 },
  ban: { hp: 42080, atk: 2800, exp: 1969920, level: 29 },
  day: { hp: 177337, atk: 1114, exp: 3343680, level: 29 },
  nang: { hp: 70634, atk: 4639, exp: 3576960, level: 30 },
} as const;

/** Sáu loài: vai + hệ số vai (tài liệu đề xuất mục 3) + hệ chính + hành vi mong đợi + có đập đất không. */
const LOAI = [
  { id: "am_binh", vai: "gong", he: 0.85, element: "am", behavior: "charger", slam: false },
  {
    id: "co_chien_khoi_binh",
    vai: "gong",
    he: 0.9,
    element: "kim",
    behavior: "charger",
    slam: false,
  },
  { id: "kiem_linh", vai: "ban", he: 1.0, element: "kim", behavior: "ranged", slam: false },
  {
    id: "thiet_giap_am_binh",
    vai: "day",
    he: 0.95,
    element: "am",
    behavior: undefined,
    slam: false,
  },
  { id: "am_tuong", vai: "nang", he: 0.95, element: "am", behavior: "charger", slam: false },
  { id: "co_chien_khoi_loi", vai: "day", he: 1.2, element: "kim", behavior: undefined, slam: true },
] as const;

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("quái Đại Thừa Kiếm Trạch (#1703 lát 9-A1)", () => {
  it("sáu loài có thật, bậc `MONSTER_REALM` 8 (Đại Thừa), không phải trùm", () => {
    expect(LOAI).toHaveLength(6);
    for (const l of LOAI) {
      const m = MONSTER_BY_ID[l.id];
      expect(m, l.id).toBeDefined();
      expect(MONSTER_REALM[l.id], `${l.id}: MONSTER_REALM`).toBe(8);
      expect(m.boss, `${l.id}: loài thường`).toBeFalsy();
    }
  });

  it("máu / công / tu vi = vai Đại Thừa của khung x hệ số vai (trong +-2 % làm tròn); cấp đúng vai và trong trần chặn đường Đại Thừa", () => {
    const cap = AMBUSH_FOE_LEVEL_CAP[8]!;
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

  it("`minDanger` tăng CÙNG `exp` (loài tu vi cao nằm sâu hơn), trong (0, 1), không trùng nhau; đúng thứ tự đã sửa ở tài liệu đề xuất (#1711)", () => {
    const theoExp = [...LOAI].sort((a, b) => MONSTER_BY_ID[a.id].exp - MONSTER_BY_ID[b.id].exp);
    expect(theoExp.map((l) => l.id)).toEqual([
      "am_binh",
      "co_chien_khoi_binh",
      "kiem_linh",
      "thiet_giap_am_binh",
      "am_tuong",
      "co_chien_khoi_loi",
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

  it("hành vi theo vai: Âm Binh / Cổ Chiến Khôi Binh / Âm Tướng lao (gồng 600-1200 ms), Kiếm Linh bắn đạn né được, hai loài Dày dày + chậm + công thấp hơn mọi loài khác; chỉ Cổ Chiến Khôi Lỗi đập đất", () => {
    for (const l of LOAI) {
      const m = MONSTER_BY_ID[l.id];
      expect(m.behavior, `${l.id}: behavior`).toBe(l.behavior);
      expect(m.element, `${l.id}: element`).toBe(l.element);
      expect(m.speed, `${l.id}: speed`).toBeLessThanOrEqual(200);
      expect(m.slam !== undefined, `${l.id}: đập đất`).toBe(l.slam);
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
    const co = MONSTER_BY_ID.co_chien_khoi_loi.slam!;
    expect(co.windupMs, "báo trước đập đất >= 1 giây").toBeGreaterThanOrEqual(1000);
    const DAY = LOAI.filter((l) => l.vai === "day").map((l) => MONSTER_BY_ID[l.id]);
    expect(DAY).toHaveLength(2);
    for (const d of DAY)
      for (const l of LOAI) {
        const o = MONSTER_BY_ID[l.id];
        if (DAY.includes(o)) continue;
        expect(d.hp, `${d.id} dày hơn ${l.id}`).toBeGreaterThan(o.hp);
        expect(d.speed, `${d.id} chậm hơn ${l.id}`).toBeLessThan(o.speed);
        expect(d.atk, `${d.id} công thấp hơn ${l.id}`).toBeLessThan(o.atk);
      }
  });

  it("CHỈ sinh ở Kiếm Trạch (từ lát 9-D): `MONSTER_CAP` mặc định 0, ngoài `WILD_MONSTERS`, `monsterCap` > 0 ở `kiem_trach` và đúng 0 ở mọi bản đồ khác; tổng sáu loài thường là 62 (cap đề xuất mục 6)", () => {
    let tong = 0;
    for (const l of LOAI) {
      expect(MONSTER_CAP[l.id], `${l.id}: MONSTER_CAP mặc định`).toBe(0);
      expect(
        WILD_MONSTERS.some((m) => m.id === l.id),
        `${l.id}: WILD_MONSTERS (bản đồ mặc định)`,
      ).toBe(false);
      for (const map of MAPS) {
        const cap = getMap(map.id)!.monsterCapOf(l.id);
        if (map.id !== "kiem_trach") expect(cap, `${l.id} @ ${map.id}`).toBe(0);
        else {
          expect(cap, `${l.id} @ ${map.id}`).toBeGreaterThan(0);
          tong += cap;
        }
      }
    }
    expect(tong).toBe(62);
  });

  it("bảng rơi đồ có thật (vật phẩm trỏ đúng) và tiền rơi hợp lệ, trung bình >= 400; loài tu vi cao rơi tiền trung bình không ít hơn loài tu vi thấp, và cao hơn mọi quái Hợp Thể thường", () => {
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
    const hopTheMax = Math.max(
      ...[
        "sa_hat",
        "me_hat_ve",
        "thiet_giap_hat",
        "huyet_vi_hat",
        "cuu_tiet_hat",
        "thien_doc_hat",
      ].map(avg),
    );
    for (const l of LOAI) expect(avg(l.id), `${l.id} > quái Hợp Thể`).toBeGreaterThan(hopTheMax);
  });

  it("ảnh TẠM là BÍ DANH (atlas chính chạm trần): mỗi loài có đủ khung `mon-<id>` ở atlas.json nhưng KHÔNG thêm điểm ảnh (khung trùng toạ độ với khung mượn)", () => {
    const atlas = JSON.parse(
      readFileSync(
        resolve(dirname(fileURLToPath(import.meta.url)), "../../client/public/assets/atlas.json"),
        "utf8",
      ),
    ) as { frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> };
    const MUON: Record<string, string> = {
      am_binh: "nga_quy",
      co_chien_khoi_binh: "han_lang",
      kiem_linh: "phong_nha",
      thiet_giap_am_binh: "thach_quy",
      am_tuong: "cuong_thi",
      co_chien_khoi_loi: "cot_tuong",
    };
    for (const l of LOAI) {
      const mine = atlas.frames[`mon-${l.id}`];
      const target = atlas.frames[`mon-${MUON[l.id]}`];
      expect(mine, `${l.id}: khung`).toBeDefined();
      expect(target, `${MUON[l.id]}: khung mượn`).toBeDefined();
      expect(mine.frame, `${l.id}: trùng toạ độ khung ${MUON[l.id]}`).toEqual(target.frame);
    }
  });

  it("mỗi loài có ĐÚNG MỘT dòng `du_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (khoá `enemy.<khoá nguồn>`, ghi #1703, KHONG_AP_DUNG, trỏ id trong `game.ts`)", () => {
    for (const l of LOAI) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) =>
          r.startsWith("|") && r.includes(`(lát 9-A1 chương 9`) && r.includes(`id \`${l.id}\``),
      );
      expect(rows.length, `${l.id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], l.id).toEqual(["du_lieu", "#1703", "KHONG_AP_DUNG"]);
      expect(rows[0].includes("`enemy."), `${l.id}: khoá nguồn`).toBe(true);
    }
  });
});
