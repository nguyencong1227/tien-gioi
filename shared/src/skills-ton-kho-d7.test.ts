// Bốn chiêu tồn kho ĐỢT 7 (#2039, `shared/src/skills-ton-kho-d7.ts`) lấp bốn ô hệ mỏng còn ZERO (am r5, loi r5, hoa r6, tho r6): hình đã có (cone, bolt, zone, self + hộ thể),
// nguồn Vạn Kiếp `canh_gioi` 4-5 (pham_cap 6-7), tên trung tính (không tên môn phái / địa danh riêng của nguồn), sách rarity 3 rơi từ quái bậc hợp cảnh giới
// (`book-drop-realm.test.ts` canh luật chung), mỗi chiêu một cơ chế khác biệt. DPS thật do `server/src/balance/skills-dps.test.ts` giữ, chiêu qua `cast` thật do `skill-kit.test.ts`.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  ITEM_BY_ID,
  LEARNABLE_SKILLS,
  MONSTER_REALM,
  SKILL_BY_ID,
  SKILL_MULT_CAP,
  bookIdOf,
} from "./index";
import { SKILLS_TON_KHO_D7 } from "./skills-ton-kho-d7";
import { skillViolations } from "./skill-violations";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const IDS = [
  "kho_hon_an_than",
  "cuu_tieu_than_loi",
  "phan_thien_liet_diem",
  "huyet_son_bat_dong",
] as const;
const REQ = {
  kho_hon_an_than: 5,
  cuu_tieu_than_loi: 5,
  phan_thien_liet_diem: 6,
  huyet_son_bat_dong: 6,
} as const;
const SHAPE = {
  kho_hon_an_than: "cone",
  cuu_tieu_than_loi: "bolt",
  phan_thien_liet_diem: "zone",
  huyet_son_bat_dong: "self",
} as const;
const HE = {
  kho_hon_an_than: "am",
  cuu_tieu_than_loi: "loi",
  phan_thien_liet_diem: "hoa",
  huyet_son_bat_dong: "tho",
} as const;
// Mỗi ô một nguồn quái thường bậc hợp cảnh giới (r5 -> r5, r6 -> r6), KHÔNG trùng nhau.
const DROP_FROM = {
  kho_hon_an_than: "huyet_anh",
  cuu_tieu_than_loi: "xich_diem_lang",
  phan_thien_liet_diem: "han_giao_au",
  huyet_son_bat_dong: "nich_hon",
} as const;

describe("bốn chiêu tồn kho ĐỢT 7 (#2039)", () => {
  it("đúng bốn chiêu, đều trong LEARNABLE_SKILLS, bậc + Địa phẩm (grade 2) + độ hiếm 3, đúng hình và hệ, qua skillViolations; mọi số trong khung", () => {
    expect(SKILLS_TON_KHO_D7.map((s) => s.id)).toEqual([...IDS]);
    for (const id of IDS) {
      const s = SKILL_BY_ID[id];
      expect(s, id).toBeDefined();
      expect(LEARNABLE_SKILLS.includes(s), id).toBe(true);
      expect(s.reqRealm, id).toBe(REQ[id]);
      expect(s.reqTier, id).toBe(0);
      expect(s.grade, id).toBe(2);
      expect(s.rarity, id).toBe(3);
      expect(s.shape, id).toBe(SHAPE[id]);
      expect(s.element, id).toBe(HE[id]);
      expect(s.mult, id).toBeLessThanOrEqual(SKILL_MULT_CAP[REQ[id]].hit);
    }
    expect(skillViolations(SKILLS_TON_KHO_D7).join("\n")).toBe("");
    // zone AoE: tổng (số nhịp x mult) trong trần total của khung r6
    const z = SKILL_BY_ID.phan_thien_liet_diem;
    expect((z.durationMs! / z.tickMs!) * z.mult).toBeLessThanOrEqual(SKILL_MULT_CAP[6].total);
    // hộ thể: không sát thương, có trạng thái shield
    const g = SKILL_BY_ID.huyet_son_bat_dong;
    expect(g.mult).toBe(0);
    expect(g.effects.some((e) => e.status === "shield")).toBe(true);
    // dấu sét: gắn mark_loi (dùng chung với chiêu kích `combo.needs: mark_loi`)
    const l = SKILL_BY_ID.cuu_tieu_than_loi;
    expect(l.effects.some((e) => e.status === "mark_loi")).toBe(true);
    // suy yếu: có trạng thái weaken (khống chế)
    const a = SKILL_BY_ID.kho_hon_an_than;
    expect(a.effects.some((e) => e.status === "weaken")).toBe(true);
  });

  it("tên trung tính: không chữ Hán, không xưng 'bạn', không tên môn phái / nhân vật / địa danh riêng của nguồn; tên sách khác tên chiêu", () => {
    for (const s of SKILLS_TON_KHO_D7) {
      expect(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(s.desc), s.id).toBe(false);
      expect(s.desc.toLowerCase().includes("bạn"), s.id).toBe(false);
      for (const ten of [
        "Thanh Vân",
        "Kim Đạo Tự",
        "Huyền Vũ",
        "Đan Hà Cốc",
        "Bắc Minh",
        "Linh Giới",
        "Nhân Giới",
      ])
        expect(
          s.desc.includes(ten) || s.name.includes(ten) || s.bookName.includes(ten),
          `${s.id}: ${ten}`,
        ).toBe(false);
      expect(s.bookName, s.id).not.toBe(s.name);
    }
  });

  it("kinh quyển dựng tự động trỏ đúng chiêu và có độ hiếm 3 (luật độ hiếm >= 2 không bán ở cửa hàng do `shared/src/books.test.ts` canh)", () => {
    for (const id of IDS) {
      const book = ITEM_BY_ID[bookIdOf(id)];
      expect(book, id).toBeDefined();
      expect(book.teaches, id).toBe(id);
      expect(book.rarity, id).toBe(3);
    }
  });

  it("sách rơi từ quái bậc hợp cảnh giới (r5 <- r5, r6 <- r6), quái thường 0,6-1,2 %; mỗi chiêu một nguồn riêng", () => {
    for (const id of IDS) {
      const mon = DROP_FROM[id];
      const rows = DROP_TABLES[mon];
      expect(rows, `${id} <- ${mon}: có bảng rơi`).toBeDefined();
      const d = rows.find((x) => x.itemId === bookIdOf(id));
      expect(d, `${id} <- ${mon}: rơi sách`).toBeDefined();
      expect(d!.chance, `${id} <- ${mon}`).toBeGreaterThanOrEqual(0.006);
      expect(d!.chance, `${id} <- ${mon}`).toBeLessThanOrEqual(0.012);
      expect(MONSTER_REALM[mon], `${id} <- ${mon}: bậc hợp`).toBe(REQ[id]);
    }
    // bốn nguồn khác nhau, không trùng
    expect(new Set(Object.values(DROP_FROM)).size).toBe(4);
  });

  it("mỗi chiêu có ĐÚNG MỘT dòng `cong_phap` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #2039, KHONG_AP_DUNG, trỏ id trong skills-ton-kho-d7.ts)", () => {
    for (const id of IDS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(`\`shared/src/skills-ton-kho-d7.ts\` id \`${id}\``),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["cong_phap", "#2039", "KHONG_AP_DUNG"]);
    }
  });
});
