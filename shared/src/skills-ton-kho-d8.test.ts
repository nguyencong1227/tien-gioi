// Bốn chiêu tồn kho ĐỢT 8 (#2039, `shared/src/skills-ton-kho-d8.ts`) lấp bốn ô hệ mỏng còn ZERO (kim r6, moc r5, moc r6, loi r6): hình đã có (cone, fan, line, bolt),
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
import { SKILLS_TON_KHO_D8 } from "./skills-ton-kho-d8";
import { skillViolations } from "./skill-violations";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const IDS = [
  "thi_hong_chan_hon",
  "tu_truc_phi_diep",
  "kho_vinh_nhat_niem",
  "thien_loi_cuu_giang",
] as const;
const REQ = {
  thi_hong_chan_hon: 6,
  tu_truc_phi_diep: 5,
  kho_vinh_nhat_niem: 6,
  thien_loi_cuu_giang: 6,
} as const;
const SHAPE = {
  thi_hong_chan_hon: "cone",
  tu_truc_phi_diep: "fan",
  kho_vinh_nhat_niem: "line",
  thien_loi_cuu_giang: "bolt",
} as const;
const HE = {
  thi_hong_chan_hon: "kim",
  tu_truc_phi_diep: "moc",
  kho_vinh_nhat_niem: "moc",
  thien_loi_cuu_giang: "loi",
} as const;
// Mỗi ô một nguồn quái thường bậc hợp cảnh giới (r5 -> r5, r6 -> r6), KHÔNG trùng nhau.
const DROP_FROM = {
  thi_hong_chan_hon: "hai_u_linh",
  tu_truc_phi_diep: "da_lang",
  kho_vinh_nhat_niem: "thuy_thi",
  thien_loi_cuu_giang: "huyen_bang_giao",
} as const;

describe("bốn chiêu tồn kho ĐỢT 8 (#2039)", () => {
  it("đúng bốn chiêu, đều trong LEARNABLE_SKILLS, bậc + Địa phẩm (grade 2) + độ hiếm 3, đúng hình và hệ, qua skillViolations; mọi số trong khung", () => {
    expect(SKILLS_TON_KHO_D8.map((s) => s.id)).toEqual([...IDS]);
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
    expect(skillViolations(SKILLS_TON_KHO_D8).join("\n")).toBe("");
    // fan nhiều tia: tổng (số tia x mult) trong trần total của khung r5
    const f = SKILL_BY_ID.tu_truc_phi_diep;
    expect(f.count! * f.mult).toBeLessThanOrEqual(SKILL_MULT_CAP[5].total);
    // suy yếu: có trạng thái weaken (khống chế)
    expect(SKILL_BY_ID.thi_hong_chan_hon.effects.some((e) => e.status === "weaken")).toBe(true);
    // độc: có trạng thái poison
    expect(SKILL_BY_ID.tu_truc_phi_diep.effects.some((e) => e.status === "poison")).toBe(true);
    expect(SKILL_BY_ID.kho_vinh_nhat_niem.effects.some((e) => e.status === "poison")).toBe(true);
    // dấu sét: gắn mark_loi (dùng chung với chiêu kích `combo.needs: mark_loi`)
    expect(SKILL_BY_ID.thien_loi_cuu_giang.effects.some((e) => e.status === "mark_loi")).toBe(true);
  });

  it("tên trung tính: không chữ Hán, không xưng 'bạn', không tên môn phái / nhân vật / địa danh riêng của nguồn; tên sách khác tên chiêu", () => {
    for (const s of SKILLS_TON_KHO_D8) {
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

  it("mỗi chiêu có ĐÚNG MỘT dòng `cong_phap` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #2039, KHONG_AP_DUNG, trỏ id trong skills-ton-kho-d8.ts)", () => {
    for (const id of IDS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(`\`shared/src/skills-ton-kho-d8.ts\` id \`${id}\``),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["cong_phap", "#2039", "KHONG_AP_DUNG"]);
    }
  });
});
