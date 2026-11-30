// Hạt tộc của U Hồn Điện, lát 8-A của #1663 (mục 75 đợt 2; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 4, khung `docs/KHUNG_HOA_THAN.md` mục 4.1): sáu loài thường (Sa Hạt, Mê Hạt Vệ, Thiết Giáp Hạt, Huyết Vĩ Hạt, Cửu Tiết Hạt, Thiên Độc Hạt)
// + hai trùm (Tử Sa Hạt Vương ~45 %, Hạt Hoàng Thủ Lăng = hàng Trùm Hợp Thể 698.886 / 1.265 / 8.294.400 / cấp 30). CHƯA SINH (`monsterCap` của `u_hon_dien` rỗng). Test canh: số liệu bám vai Hợp Thể của khung, hành vi theo vai,
// cấp trong trần chặn đường Hợp Thể, thứ tự `minDanger` theo `exp`, bậc `MONSTER_REALM` 7, bảng rơi + tiền, bộ chiêu hai trùm qua `bossViolations`, KHÔNG sinh ở bản đồ nào, ảnh tạm là bí danh, và dòng nguồn ở `NGUON_NOI_DUNG.md`.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  AMBUSH_FOE_LEVEL_CAP,
  BOSS_BY_KIND,
  BOSS_MIN_TELEGRAPH_MS,
  COIN_DROPS,
  DROP_TABLES,
  ITEM_BY_ID,
  MAPS,
  MONSTER_BY_ID,
  MONSTER_CAP,
  MONSTER_REALM,
  WILD_MONSTERS,
  bossViolations,
  getMap,
} from "./index";

/** Vai Hợp Thể của khung (mục 4.1): máu / công / tu vi khi hạ; cấp (mẫu Hàn Lang, Cốt Tượng, Độc Tước). */
const ROLE = {
  gong: { hp: 24717, atk: 1391, exp: 285120, level: 25 },
  day: { hp: 100571, atk: 648, exp: 557280, level: 26 },
  nang: { hp: 40058, atk: 2698, exp: 596160, level: 27 },
} as const;
const KHUNG_TRUM = { hp: 698886, atk: 1265, exp: 8294400, level: 30 };

/** Sáu loài thường: vai + hệ số vai (tài liệu đề xuất mục 4) + hành vi + bán kính (B vẽ gói `atlas:hop_the` theo các bán kính này). */
const LOAI = [
  { id: "sa_hat", vai: "gong", he: 0.85, behavior: "charger", r: 14 },
  { id: "me_hat_ve", vai: "gong", he: 1.1, behavior: "charger", r: 15 },
  { id: "thiet_giap_hat", vai: "day", he: 0.95, behavior: undefined, r: 22 },
  { id: "huyet_vi_hat", vai: "nang", he: 0.9, behavior: "charger", r: 16 },
  { id: "cuu_tiet_hat", vai: "day", he: 1.0, behavior: undefined, r: 22 },
  { id: "thien_doc_hat", vai: "nang", he: 1.1, behavior: "charger", r: 16 },
] as const;
const TRUM = ["tu_sa_hat_vuong", "hat_hoang_thu_lang"] as const;
const TAT_CA = [...LOAI.map((l) => l.id), ...TRUM] as string[];

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("quái Hợp Thể U Hồn Điện (#1663 lát 8-A)", () => {
  it("tám loài có thật, bậc `MONSTER_REALM` 7 (Hợp Thể), hệ thổ; sáu loài thường không phải trùm, hai trùm là trùm", () => {
    for (const id of TAT_CA) {
      expect(MONSTER_BY_ID[id], id).toBeDefined();
      expect(MONSTER_REALM[id], `${id}: MONSTER_REALM`).toBe(7);
      expect(MONSTER_BY_ID[id].element, `${id}: hệ`).toBe("tho");
    }
    for (const l of LOAI) expect(MONSTER_BY_ID[l.id].boss, l.id).toBeFalsy();
    for (const id of TRUM) expect(MONSTER_BY_ID[id].boss, id).toBe(true);
  });

  it("máu / công / tu vi loài thường = vai Hợp Thể x hệ số (trong +-2 % làm tròn); cấp đúng vai (<= trần chặn đường Hợp Thể); bán kính đúng danh sách B vẽ", () => {
    const cap = AMBUSH_FOE_LEVEL_CAP[7]!;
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
      expect(m.radius, `${l.id}: bán kính`).toBe(l.r);
    }
  });

  it("hai trùm: Hạt Hoàng Thủ Lăng = hàng Trùm Hợp Thể (cấp 30); Tử Sa Hạt Vương ~45 % máu / tu vi, công x0,9, cấp thấp hơn, minDanger thấp hơn; cả hai trên trần chặn đường (ngoại lệ như KHUNG mục 5); đứng gần như yên", () => {
    const hh = MONSTER_BY_ID.hat_hoang_thu_lang;
    const ts = MONSTER_BY_ID.tu_sa_hat_vuong;
    for (const k of ["hp", "atk", "exp", "level"] as const)
      expect(hh[k], `hat_hoang.${k}`).toBe(KHUNG_TRUM[k]);
    expect(Math.abs(ts.hp / hh.hp - 0.45)).toBeLessThan(0.005);
    expect(Math.abs(ts.exp / hh.exp - 0.45)).toBeLessThan(0.005);
    expect(Math.abs(ts.atk / hh.atk - 0.9)).toBeLessThan(0.005);
    expect(ts.level).toBeLessThan(hh.level);
    expect(ts.minDanger).toBeLessThan(hh.minDanger);
    for (const m of [ts, hh]) {
      expect(m.level, m.id).toBeGreaterThan(AMBUSH_FOE_LEVEL_CAP[7]!);
      expect(m.speed, `${m.id}: bám chỗ`).toBeLessThanOrEqual(60);
      expect(m.slam, `${m.id}: đập đất dự phòng khi BOSS_MOVES tắt`).toBeDefined();
    }
    // bán kính theo danh sách B (r32 trùm nhỏ, r36 trùm chương) trừ Hạt Hoàng đổi 36 -> 34 ở lát 8-A3 (trùm cỡ 36 kẹt ở một chỗ hẹp của bản đồ thật: `nav-real-maps.test.ts`)
    expect([ts.radius, hh.radius]).toEqual([32, 34]);
  });

  it("`minDanger` loài thường tăng CÙNG `exp`, trong (0, 1), không trùng nhau; hai trùm sâu hơn mọi loài thường chọn lọc (Tử Sa 0,80 < Hạt Hoàng 0,90)", () => {
    const theoExp = [...LOAI].sort((a, b) => MONSTER_BY_ID[a.id].exp - MONSTER_BY_ID[b.id].exp);
    for (let i = 0; i + 1 < theoExp.length; i++)
      expect(
        MONSTER_BY_ID[theoExp[i + 1].id].minDanger,
        `${theoExp[i + 1].id} sâu hơn ${theoExp[i].id}`,
      ).toBeGreaterThan(MONSTER_BY_ID[theoExp[i].id].minDanger);
    for (const id of TAT_CA) {
      expect(MONSTER_BY_ID[id].minDanger, id).toBeGreaterThan(0);
      expect(MONSTER_BY_ID[id].minDanger, id).toBeLessThan(1);
    }
    expect(MONSTER_BY_ID.tu_sa_hat_vuong.minDanger).toBeLessThan(
      MONSTER_BY_ID.hat_hoang_thu_lang.minDanger,
    );
  });

  it("hành vi theo vai: Gồng lao / Đòn nặng lao thẳng (gồng 600-1200 ms), hai loài Dày dày + chậm + công thấp hơn mọi loài khác; chỉ Cửu Tiết Hạt đập đất (vòng rộng hơn tầm đánh, gồng kịp tránh)", () => {
    for (const l of LOAI) {
      const m = MONSTER_BY_ID[l.id];
      expect(m.behavior, `${l.id}: behavior`).toBe(l.behavior);
      expect(m.speed, `${l.id}: speed`).toBeLessThanOrEqual(200);
      if (l.behavior === "charger") {
        expect(m.windupMs!, l.id).toBeGreaterThanOrEqual(600);
        expect(m.windupMs!, l.id).toBeLessThanOrEqual(1200);
      }
    }
    const DAY = LOAI.filter((l) => l.vai === "day").map((l) => MONSTER_BY_ID[l.id]);
    for (const d of DAY)
      for (const l of LOAI) {
        const o = MONSTER_BY_ID[l.id];
        if (DAY.includes(o)) continue;
        expect(d.hp, `${d.id} dày hơn ${l.id}`).toBeGreaterThan(o.hp);
        expect(d.speed, `${d.id} chậm hơn ${l.id}`).toBeLessThan(o.speed);
        expect(d.atk, `${d.id} công thấp hơn ${l.id}`).toBeLessThan(o.atk);
      }
    expect(MONSTER_BY_ID.thiet_giap_hat.slam).toBeUndefined();
    const s = MONSTER_BY_ID.cuu_tiet_hat.slam!;
    expect(s).toBeDefined();
    expect(s.radius).toBeGreaterThan(MONSTER_BY_ID.cuu_tiet_hat.attackRange);
    expect(182 * (s.windupMs / 1000)).toBeGreaterThan(s.radius);
  });

  it("CHỈ sinh ở U Hồn Điện (từ lát 8-A3): `MONSTER_CAP` mặc định 0, ngoài `WILD_MONSTERS`, `monsterCap` > 0 ở `u_hon_dien` và đúng 0 ở mọi bản đồ khác; mỗi trùm đúng một con", () => {
    for (const id of TAT_CA) {
      expect(MONSTER_CAP[id], `${id}: MONSTER_CAP mặc định`).toBe(0);
      expect(
        WILD_MONSTERS.some((m) => m.id === id),
        `${id}: WILD_MONSTERS`,
      ).toBe(false);
      for (const map of MAPS) {
        const cap = getMap(map.id)!.monsterCapOf(id);
        if (map.id !== "u_hon_dien") expect(cap, `${id} @ ${map.id}`).toBe(0);
        else if ((TRUM as readonly string[]).includes(id)) expect(cap, `${id} @ ${map.id}`).toBe(1);
        else expect(cap, `${id} @ ${map.id}`).toBeGreaterThan(0);
      }
    }
    const uh = MAPS.find((m) => m.id === "u_hon_dien");
    expect(uh, "u_hon_dien đã đăng ký (lát 7-D)").toBeDefined();
    expect(Object.keys(uh!.monsterCap ?? {}).length, "u_hon_dien: có quái sinh (lát 8-A3)").toBe(8);
  });

  it("bảng rơi có thật (đan cấp 3 tạm), tiền rơi hợp lệ, trung bình tăng theo `exp` trong nhóm Hạt và trên mọi quái thường Triều Khư; trùm chia cho đội (chắc), trùm nhỏ ít đan hơn trùm chương", () => {
    const avg = (id: string) =>
      COIN_DROPS[id]!.chance * ((COIN_DROPS[id]!.min + COIN_DROPS[id]!.max) / 2);
    for (const id of TAT_CA) {
      expect(DROP_TABLES[id]?.length ?? 0, `${id}: bảng rơi`).toBeGreaterThan(0);
      for (const d of DROP_TABLES[id]!)
        expect(ITEM_BY_ID[d.itemId], `${id} -> ${d.itemId}`).toBeDefined();
      expect(COIN_DROPS[id], `${id}: COIN_DROPS`).toBeDefined();
    }
    const theoExp = [...TAT_CA].sort((a, b) => MONSTER_BY_ID[a].exp - MONSTER_BY_ID[b].exp);
    for (let i = 0; i + 1 < theoExp.length; i++)
      expect(avg(theoExp[i + 1]), `${theoExp[i + 1]} >= ${theoExp[i]}`).toBeGreaterThan(
        avg(theoExp[i]),
      );
    for (const q of [
      "han_giao_au",
      "nich_hon",
      "hai_u_linh",
      "thuy_thi",
      "huyen_bang_giao",
      "han_giao_ho_ve",
    ])
      expect(avg("sa_hat"), `sa_hat > ${q}`).toBeGreaterThan(avg(q));
    for (const id of TRUM) expect(COIN_DROPS[id].chance, id).toBe(1);
    for (const d of DROP_TABLES.hat_hoang_thu_lang) {
      // kinh quyển Hợp Thể (#1663 lát 8-B2) rơi theo xác suất (20-25 %), không chắc
      if (ITEM_BY_ID[d.itemId].type === "book") continue;
      expect(d.chance, d.itemId).toBe(1);
    }
    for (const d of DROP_TABLES.tu_sa_hat_vuong) expect(d.chance, d.itemId).toBeLessThan(1);
    // trùm chương Hợp Thể phải trên trùm chương Luyện Hư
    expect(avg("hat_hoang_thu_lang")).toBeGreaterThan(avg("giao_hoang"));
  });

  it("bộ chiêu hai trùm: có thật, qua bossViolations, mọi đòn báo trước >= 800 ms, không triệu hồi / hồi máu; Hạt Hoàng hai giai đoạn (cuồng bạo từ 50 %, Sa Giáp Hộ Thân là giáp CHỈ ở giai đoạn 2); Tử Sa một giai đoạn; độc có thật", () => {
    const defs = TRUM.map((id) => BOSS_BY_KIND[id]);
    for (const d of defs) expect(d, "thiếu bộ chiêu").toBeDefined();
    expect(bossViolations(defs).join("\n")).toBe("");
    for (const d of defs) {
      expect(d.maxAdds, `${d.kind}: maxAdds`).toBe(0);
      expect(d.enrage, `${d.kind}: cuồng nộ`).toBeDefined();
      expect(
        d.abilities.some((a) => a.effect?.status === "poison"),
        `${d.kind}: có độc`,
      ).toBe(true);
      for (const a of d.abilities) {
        expect(["summon", "heal"], `${d.kind}/${a.id}`).not.toContain(a.shape.t);
        if (a.dmgMult > 0)
          expect(a.telegraphMs, `${d.kind}/${a.id}`).toBeGreaterThanOrEqual(BOSS_MIN_TELEGRAPH_MS);
      }
    }
    const hh = BOSS_BY_KIND.hat_hoang_thu_lang;
    expect(hh.phases.map((p) => p.fromHp)).toEqual([1, 0.5]);
    expect(hh.abilities.find((a) => a.id === "sa_giap")!.shape.t).toBe("buff");
    expect(hh.phases[0].abilities).not.toContain("sa_giap");
    expect(hh.phases[1].abilities).toContain("sa_giap");
    expect(hh.phases[1].atkMult).toBeGreaterThan(hh.phases[0].atkMult);
    expect(BOSS_BY_KIND.tu_sa_hat_vuong.phases).toHaveLength(1);
    // Tử Sa Hạt Vương dùng mưa (Vạn Độc Phệ Tâm) và bão cát kéo (Hoàng Sa Phong Bạo)
    expect(BOSS_BY_KIND.tu_sa_hat_vuong.abilities.map((a) => a.shape.t).sort()).toEqual([
      "cone",
      "pull",
      "rain",
    ]);
  });

  it("ảnh TẠM là BÍ DANH (atlas chính chạm trần): mỗi loài có đủ khung `mon-<id>` ở atlas.json nhưng KHÔNG thêm điểm ảnh (khung trùng toạ độ với khung mượn)", () => {
    const atlas = JSON.parse(
      readFileSync(
        resolve(dirname(fileURLToPath(import.meta.url)), "../../client/public/assets/atlas.json"),
        "utf8",
      ),
    ) as { frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> };
    const MUON: Record<string, string> = {
      sa_hat: "doc_thiem",
      me_hat_ve: "han_lang",
      thiet_giap_hat: "thach_quy",
      huyet_vi_hat: "doc_tuoc",
      cuu_tiet_hat: "cot_tuong",
      thien_doc_hat: "doc_tuoc",
      tu_sa_hat_vuong: "hac_giao",
      hat_hoang_thu_lang: "thien_han_vuong",
    };
    for (const id of TAT_CA) {
      const mine = atlas.frames[`mon-${id}`];
      const target = atlas.frames[`mon-${MUON[id]}`];
      expect(mine, `${id}: khung`).toBeDefined();
      expect(target, `${MUON[id]}: khung mượn`).toBeDefined();
      expect(mine.frame, `${id}: trùng toạ độ khung ${MUON[id]}`).toEqual(target.frame);
    }
  });

  it("mỗi loài có ĐÚNG MỘT dòng `du_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (khoá `enemy.<khoá nguồn>`, ghi #1663, KHONG_AP_DUNG, trỏ id trong `game.ts`)", () => {
    for (const id of TAT_CA) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes("(lát 8-A chương 8") && r.includes(`id \`${id}\``),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["du_lieu", "#1663", "KHONG_AP_DUNG"]);
      expect(rows[0].includes("`enemy."), `${id}: khoá nguồn`).toBe(true);
    }
  });
});
