// Ba chiêu Hóa Thần đầu tiên (D1 #1466 lát C, `shared/src/skills-hoa-than.ts`): khung `skillViolations`, độ hiếm / bậc, nguồn rơi hợp bậc (`book-drop-realm.test.ts` canh luật chung),
// sách trỏ đúng chiêu, và dòng nguồn ở `docs/NGUON_NOI_DUNG.md` mục 3. DPS thật do `server/src/balance/skills-dps.test.ts` giữ, chạy cả chiêu thật qua `cast` do `server/src/systems/skill-kit.test.ts`.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  ITEM_BY_ID,
  LEARNABLE_SKILLS,
  MONSTER_BY_ID,
  MONSTER_REALM,
  SKILL_BY_ID,
  SKILL_MULT_CAP,
  bookIdOf,
} from "./index";
import { SKILLS_HOA_THAN } from "./skills-hoa-than";
import { skillViolations } from "./skill-violations";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const IDS = ["xich_luyen_doan_hon", "tam_kiem_vo_hinh", "thai_son_ap_dinh"] as const;
const UY_VAN = ["huyet_ma_thon_thien", "am_hoa_thieu_cot", "huyet_lao_khon_thien"] as const;
const QUAI_UY_VAN = [
  "luyen_huyet_de_tu",
  "nga_quy",
  "cuong_thi",
  "huyet_mi",
  "huyet_anh",
  "huyet_sat_chan_truyen",
] as const;
const SOI = [
  "da_lang",
  "hac_phong_lang",
  "huyet_nguyet_lang",
  "xich_diem_lang",
  "thuong_nguyet_lang",
  "ngan_nguyet_lang",
] as const;

describe("ba chiêu Hóa Thần (D1 #1466 lát C)", () => {
  it("đúng ba chiêu, đều trong LEARNABLE_SKILLS, `reqRealm` 5, Địa phẩm (grade 2), độ hiếm >= 3, qua `skillViolations`", () => {
    expect(SKILLS_HOA_THAN.map((s) => s.id).slice(0, IDS.length)).toEqual([...IDS]); // ba chiêu Lang Hoang đứng đầu; ba chiêu Uy Vân (lát F) ở mô tả bên dưới
    for (const id of IDS) {
      const s = SKILL_BY_ID[id];
      expect(s, id).toBeDefined();
      expect(LEARNABLE_SKILLS.includes(s), id).toBe(true);
      expect(s.reqRealm, id).toBe(5);
      expect(s.grade, id).toBe(2);
      expect(s.rarity, id).toBeGreaterThanOrEqual(3);
    }
    expect(skillViolations(SKILLS_HOA_THAN).join("\n")).toBe("");
    expect(SKILLS_HOA_THAN).toHaveLength(IDS.length + UY_VAN.length);
    // trần khung Hóa Thần (KHUNG mục 5): hit 4,1 / total 7
    expect(SKILL_MULT_CAP[5]).toEqual({ hit: 4.1, total: 7 });
    for (const s of SKILLS_HOA_THAN)
      expect(s.mult, s.id).toBeLessThanOrEqual(SKILL_MULT_CAP[5].hit);
  });

  it("mô tả nguyên văn nguồn: không chữ Hán, không xưng 'bạn', không tên môn phái / địa danh riêng của nguồn", () => {
    for (const s of SKILLS_HOA_THAN) {
      expect(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(s.desc), s.id).toBe(false);
      expect(s.desc.toLowerCase().includes("bạn"), s.id).toBe(false);
      for (const ten of ["Thanh Vân", "Kim Đạo Tự", "Huyền Vũ Môn", "Đan Hà Cốc", "Bắc Minh"])
        expect(s.desc.includes(ten) || s.name.includes(ten), `${s.id}: ${ten}`).toBe(false);
    }
  });

  it("sách dựng tự động (kinh_<id>) và rơi từ quái bậc 5 của Lang Hoang: sói thường 0,6-1,2 %, trùm 5-25 % (Thiên Lang Vương rơi cả ba); KHÔNG rơi từ quái thấp bậc", () => {
    const TRUM = ["lang_vuong", "thien_lang_vuong"];
    for (const id of IDS) {
      const book = ITEM_BY_ID[bookIdOf(id)];
      expect(book, id).toBeDefined();
      const nguon = Object.entries(DROP_TABLES).filter(([, rows]) =>
        rows.some((d) => d.itemId === bookIdOf(id)),
      );
      expect(nguon.length, `${id}: có nơi rơi`).toBeGreaterThan(0);
      // mỗi chiêu rơi từ ít nhất một sói thường (người chơi đơn lẻ cũng kiếm được) và từ Thiên Lang Vương
      expect(
        nguon.some(([mon]) => (SOI as readonly string[]).includes(mon)),
        `${id}: có sói thường rơi`,
      ).toBe(true);
      expect(
        nguon.some(([mon]) => mon === "thien_lang_vuong"),
        `${id}: Thiên Lang Vương rơi`,
      ).toBe(true);
      for (const [mon, rows] of nguon) {
        expect(MONSTER_REALM[mon], `${id} <- ${mon}`).toBeGreaterThanOrEqual(5);
        const laTrum = TRUM.includes(mon);
        expect(
          [...SOI, ...TRUM] as readonly string[],
          `${id} <- ${mon}: chỉ quái Lang Hoang`,
        ).toContain(mon);
        const d = rows.find((x) => x.itemId === bookIdOf(id))!;
        expect(d.chance, `${id} <- ${mon}`).toBeGreaterThanOrEqual(laTrum ? 0.05 : 0.006);
        expect(d.chance, `${id} <- ${mon}`).toBeLessThanOrEqual(laTrum ? 0.25 : 0.012);
        expect(!!MONSTER_BY_ID[mon].boss, mon).toBe(laTrum);
      }
    }
  });

  it("mỗi chiêu có ĐÚNG MỘT dòng `cong_phap` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #1466, KHONG_AP_DUNG, trỏ id trong skills-hoa-than.ts)", () => {
    for (const id of IDS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(`\`shared/src/skills-hoa-than.ts\` id \`${id}\``),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["cong_phap", "#1466", "KHONG_AP_DUNG"]);
    }
  });
});

describe("ba chiêu Hóa Thần của Uy Vân Kinh (D1 #1466 lát F)", () => {
  it("đúng ba chiêu cuối của SKILLS_HOA_THAN: hỏa cone (chưởng), hỏa zone (lửa thi), thủy trap (lồng máu); `reqRealm` 5, Địa phẩm, độ hiếm 3; mọi số trong khung Hóa Thần", () => {
    expect(SKILLS_HOA_THAN.slice(-UY_VAN.length).map((s) => s.id)).toEqual([...UY_VAN]);
    const SHAPE = {
      huyet_ma_thon_thien: "cone",
      am_hoa_thieu_cot: "zone",
      huyet_lao_khon_thien: "trap",
    } as const;
    const HE = {
      huyet_ma_thon_thien: "hoa",
      am_hoa_thieu_cot: "hoa",
      huyet_lao_khon_thien: "thuy",
    } as const;
    for (const id of UY_VAN) {
      const s = SKILL_BY_ID[id];
      expect(LEARNABLE_SKILLS.includes(s), id).toBe(true);
      expect(s.shape, id).toBe(SHAPE[id]);
      expect(s.element, id).toBe(HE[id]);
      expect(s.reqRealm, id).toBe(5);
      expect(s.grade, id).toBe(2);
      expect(s.rarity, id).toBe(3);
      expect(s.mult, id).toBeLessThanOrEqual(SKILL_MULT_CAP[5].hit);
    }
    // vùng lửa thi: tổng sát thương cả đợt (số nhịp x mult) trong trần total
    const z = SKILL_BY_ID.am_hoa_thieu_cot;
    expect((z.durationMs! / z.tickMs!) * z.mult).toBeLessThanOrEqual(SKILL_MULT_CAP[5].total);
  });

  it("sách rơi CHỈ từ quái chương 6 (bậc 5, Uy Vân Kinh): quái thường 0,6-1,2 %, trùm 20-30 %; mỗi chiêu có ít nhất một nguồn người chơi đơn lẻ kiếm được; Hộ Pháp rơi cả ba", () => {
    const TRUM = ["huyet_hai_lao_ma", "huyet_ma_ho_phap"];
    for (const id of UY_VAN) {
      expect(ITEM_BY_ID[bookIdOf(id)], id).toBeDefined();
      const nguon = Object.entries(DROP_TABLES).filter(([, rows]) =>
        rows.some((d) => d.itemId === bookIdOf(id)),
      );
      expect(nguon.length, `${id}: có nơi rơi`).toBeGreaterThan(0);
      for (const [mon, rows] of nguon) {
        expect(MONSTER_REALM[mon], `${id} <- ${mon}`).toBeGreaterThanOrEqual(5);
        expect(
          [...QUAI_UY_VAN, ...TRUM] as readonly string[],
          `${id} <- ${mon}: chỉ quái Uy Vân`,
        ).toContain(mon);
        const laTrum = TRUM.includes(mon);
        expect(!!MONSTER_BY_ID[mon].boss, mon).toBe(laTrum);
        const d = rows.find((x) => x.itemId === bookIdOf(id))!;
        expect(d.chance, `${id} <- ${mon}`).toBeGreaterThanOrEqual(laTrum ? 0.2 : 0.006);
        expect(d.chance, `${id} <- ${mon}`).toBeLessThanOrEqual(laTrum ? 0.3 : 0.012);
      }
      expect(
        nguon.some(([mon]) => !TRUM.includes(mon)) || id === "huyet_lao_khon_thien",
        `${id}: có quái thường rơi (trừ lồng máu của riêng lão ma)`,
      ).toBe(true);
      expect(
        nguon.some(([mon]) => mon === "huyet_ma_ho_phap"),
        `${id}: Hộ Pháp rơi`,
      ).toBe(true);
    }
  });

  it("mỗi chiêu có ĐÚNG MỘT dòng `cong_phap` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #1466, KHONG_AP_DUNG, trỏ id trong skills-hoa-than.ts)", () => {
    for (const id of UY_VAN) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(`\`shared/src/skills-hoa-than.ts\` id \`${id}\``),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["cong_phap", "#1466", "KHONG_AP_DUNG"]);
    }
  });
});
