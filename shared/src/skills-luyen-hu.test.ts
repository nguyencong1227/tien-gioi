// Bốn chiêu Luyện Hư của chương 7 (#1663 lát 7-B2, `shared/src/skills-luyen-hu.ts`; khung `SKILL_MULT_CAP[6]` hit 4,4 / total 8): hình đã có (zone, bolt xuyên, self + hộ thể, trap), hệ, độ hiếm / bậc, nguồn rơi hợp bậc
// (`book-drop-realm.test.ts` canh luật chung: sách bậc 6 chỉ rơi từ quái bậc 6 trở lên), tên trung tính (không tên môn phái / địa danh riêng của nguồn), sách trỏ đúng chiêu và dòng nguồn ở `docs/NGUON_NOI_DUNG.md`.
// DPS thật do `server/src/balance/skills-dps.test.ts` giữ, chiêu qua `cast` thật do `server/src/systems/skill-kit.test.ts` (người thử bậc 6).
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
import { SKILLS_LUYEN_HU } from "./skills-luyen-hu";
import { skillViolations } from "./skill-violations";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const IDS = [
  "thai_am_han_vuc",
  "cuu_minh_truy_hon",
  "quy_xa_ho_the",
  "am_nguyet_phuoc_hon",
] as const;
const SHAPE = {
  thai_am_han_vuc: "zone",
  cuu_minh_truy_hon: "bolt",
  quy_xa_ho_the: "self",
  am_nguyet_phuoc_hon: "trap",
} as const;
const HE = {
  thai_am_han_vuc: "bang",
  cuu_minh_truy_hon: "am",
  quy_xa_ho_the: "thuy",
  am_nguyet_phuoc_hon: "am",
} as const;
const QUAI = [
  "han_giao_au",
  "nich_hon",
  "hai_u_linh",
  "thuy_thi",
  "huyen_bang_giao",
  "han_giao_ho_ve",
] as const;
const TRUM = ["tram_uyen_lao_giao", "long_huyet_giao_vuong", "giao_hoang"] as const;

describe("bốn chiêu Luyện Hư (#1663 lát 7-B2)", () => {
  it("đúng bốn chiêu, đều trong LEARNABLE_SKILLS, `reqRealm` 6, Địa phẩm (grade 2), độ hiếm 3, đúng hình và hệ, qua `skillViolations`; mọi số trong khung Luyện Hư", () => {
    expect(SKILLS_LUYEN_HU.map((s) => s.id)).toEqual([...IDS]);
    for (const id of IDS) {
      const s = SKILL_BY_ID[id];
      expect(s, id).toBeDefined();
      expect(LEARNABLE_SKILLS.includes(s), id).toBe(true);
      expect(s.reqRealm, id).toBe(6);
      expect(s.reqTier, id).toBe(0);
      expect(s.grade, id).toBe(2);
      expect(s.rarity, id).toBe(3);
      expect(s.shape, id).toBe(SHAPE[id]);
      expect(s.element, id).toBe(HE[id]);
      expect(s.mult, id).toBeLessThanOrEqual(SKILL_MULT_CAP[6].hit);
    }
    expect(skillViolations(SKILLS_LUYEN_HU).join("\n")).toBe("");
    expect(SKILL_MULT_CAP[6]).toEqual({ hit: 4.4, total: 8 });
    // vùng băng: tổng cả đợt (số nhịp x mult) trong trần total; đạn xuyên: (1 + xuyên) viên trúng trong trần total
    const z = SKILL_BY_ID.thai_am_han_vuc;
    expect((z.durationMs! / z.tickMs!) * z.mult).toBeLessThanOrEqual(SKILL_MULT_CAP[6].total);
    const b = SKILL_BY_ID.cuu_minh_truy_hon;
    expect(b.pierce).toBe(3);
    expect((1 + b.pierce!) * b.mult).toBeLessThanOrEqual(SKILL_MULT_CAP[6].total);
    // hộ thể: không sát thương, có trạng thái shield
    const g = SKILL_BY_ID.quy_xa_ho_the;
    expect(g.mult).toBe(0);
    expect(g.effects.some((e) => e.status === "shield")).toBe(true);
  });

  it("tên trung tính: không chữ Hán, không xưng 'bạn', không tên môn phái / nhân vật / địa danh riêng của nguồn ('Huyền Vũ' / 'Bắc Minh' đã đổi); tên sách khác tên chiêu", () => {
    for (const s of SKILLS_LUYEN_HU) {
      expect(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(s.desc), s.id).toBe(false);
      expect(s.desc.toLowerCase().includes("bạn"), s.id).toBe(false);
      for (const ten of ["Thanh Vân", "Kim Đạo Tự", "Huyền Vũ", "Đan Hà Cốc", "Bắc Minh", "Lão Tổ"])
        expect(
          s.desc.includes(ten) || s.name.includes(ten) || s.bookName.includes(ten),
          `${s.id}: ${ten}`,
        ).toBe(false);
      expect(s.bookName, s.id).not.toBe(s.name);
    }
  });

  it("kinh quyển dựng tự động trỏ đúng chiêu, độ hiếm 3 nên KHÔNG bán ở cửa hàng (chỉ rơi), có giá", () => {
    for (const id of IDS) {
      const book = ITEM_BY_ID[bookIdOf(id)];
      expect(book, id).toBeDefined();
      expect(book.teaches, id).toBe(id);
      expect(book.rarity, id).toBe(3);
    }
  });

  it("sách rơi CHỈ từ quái / trùm Triều Khư (bậc 6): quái thường 0,6-1,2 %, trùm 20-25 %; mỗi chiêu có ít nhất một nguồn người chơi đơn lẻ kiếm được (quái thường) HOẶC là sách của riêng hai trùm nhỏ (Quy Xà); Giao Hoàng rơi Thái Âm Hàn + Ám Nguyệt", () => {
    for (const id of IDS) {
      const nguon = Object.entries(DROP_TABLES).filter(([, rows]) =>
        rows.some((d) => d.itemId === bookIdOf(id)),
      );
      expect(nguon.length, `${id}: có nơi rơi`).toBeGreaterThan(0);
      for (const [mon, rows] of nguon) {
        expect(MONSTER_REALM[mon], `${id} <- ${mon}`).toBeGreaterThanOrEqual(6);
        expect([...QUAI, ...TRUM] as readonly string[], `${id} <- ${mon}: chỉ Triều Khư`).toContain(
          mon,
        );
        const laTrum = (TRUM as readonly string[]).includes(mon);
        expect(!!MONSTER_BY_ID[mon].boss, mon).toBe(laTrum);
        const d = rows.find((x) => x.itemId === bookIdOf(id))!;
        expect(d.chance, `${id} <- ${mon}`).toBeGreaterThanOrEqual(laTrum ? 0.2 : 0.006);
        expect(d.chance, `${id} <- ${mon}`).toBeLessThanOrEqual(laTrum ? 0.25 : 0.012);
      }
      expect(
        nguon.some(([mon]) => !(TRUM as readonly string[]).includes(mon)) || id === "quy_xa_ho_the",
        `${id}: có quái thường rơi (trừ Quy Xà của riêng hai trùm nhỏ)`,
      ).toBe(true);
    }
    for (const id of ["thai_am_han_vuc", "am_nguyet_phuoc_hon"])
      expect(
        DROP_TABLES.giao_hoang.some((d) => d.itemId === bookIdOf(id)),
        `Giao Hoàng -> ${id}`,
      ).toBe(true);
    for (const t of ["tram_uyen_lao_giao", "long_huyet_giao_vuong"])
      expect(
        DROP_TABLES[t].some((d) => d.itemId === bookIdOf("quy_xa_ho_the")),
        `${t} -> quy_xa_ho_the`,
      ).toBe(true);
  });

  it("mỗi chiêu có ĐÚNG MỘT dòng `cong_phap` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #1663, KHONG_AP_DUNG, trỏ id trong skills-luyen-hu.ts)", () => {
    for (const id of IDS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(`\`shared/src/skills-luyen-hu.ts\` id \`${id}\``),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["cong_phap", "#1663", "KHONG_AP_DUNG"]);
    }
  });
});
