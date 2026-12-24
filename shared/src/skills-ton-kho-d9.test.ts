// Hai chiêu tồn kho ĐỢT 9 (#2039, `shared/src/skills-ton-kho-d9.ts`) lấp hai ô `none` (vô sắc) còn ZERO trong ma trận element×reqRealm (none r5, none r6):
// hình đã có (cone), nguồn Vạn Kiếp `vo_sac` `canh_gioi` 4-5 (pham_cap 6-7), hệ `none` của ta = hệ `vo_sac` (vô sắc) của nguồn,
// tên trung tính (không tên môn phái / địa danh riêng của nguồn), sách rarity 3 rơi từ quái bậc hợp cảnh giới (`book-drop-realm.test.ts` canh luật chung), mỗi chiêu một cơ chế khác biệt.
// DPS thật do `server/src/balance/skills-dps.test.ts` giữ, chiêu qua `cast` thật do `skill-kit.test.ts`.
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
import { SKILLS_TON_KHO_D9 } from "./skills-ton-kho-d9";
import { skillViolations } from "./skill-violations";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const IDS = ["van_hon_chu", "khai_thien_quyen"] as const;
const REQ = { van_hon_chu: 5, khai_thien_quyen: 6 } as const;
const SHAPE = { van_hon_chu: "cone", khai_thien_quyen: "cone" } as const;
const HE = { van_hon_chu: "none", khai_thien_quyen: "none" } as const;
// Mỗi ô một nguồn quái thường bậc hợp cảnh giới (r5 -> r5, r6 -> r6), KHÔNG trùng nhau.
const DROP_FROM = { van_hon_chu: "bach_van_thieu_ho", khai_thien_quyen: "han_giao_ho_ve" } as const;

describe("hai chiêu tồn kho ĐỢT 9 (#2039)", () => {
  it("đúng hai chiêu, đều trong LEARNABLE_SKILLS, bậc + Địa phẩm (grade 2) + độ hiếm 3, đúng hình và hệ, qua skillViolations; mọi số trong khung", () => {
    expect(SKILLS_TON_KHO_D9.map((s) => s.id)).toEqual([...IDS]);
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
    expect(skillViolations(SKILLS_TON_KHO_D9).join("\n")).toBe("");
    // độc: có trạng thái poison (oán khí ăn mòn)
    expect(SKILL_BY_ID.van_hon_chu.effects.some((e) => e.status === "poison")).toBe(true);
    // khống chế: có trạng thái stun (một quyền làm choáng)
    expect(SKILL_BY_ID.khai_thien_quyen.effects.some((e) => e.status === "stun")).toBe(true);
  });

  it("tên trung tính: không chữ Hán, không xưng 'bạn', không tên môn phái / nhân vật / địa danh riêng của nguồn; tên sách khác tên chiêu", () => {
    for (const s of SKILLS_TON_KHO_D9) {
      expect(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(s.desc), s.id).toBe(false);
      expect(s.desc.toLowerCase().includes("bạn"), s.id).toBe(false);
      for (const ten of ["Thanh Vân", "Kim Đạo Tự", "Huyền Vũ", "Đan Hà Cốc", "Bắc Minh"])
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
    // hai nguồn khác nhau, không trùng
    expect(new Set(Object.values(DROP_FROM)).size).toBe(2);
  });

  it("mỗi chiêu có ĐÚNG MỘT dòng `cong_phap` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #2039, KHONG_AP_DUNG, trỏ id trong skills-ton-kho-d9.ts)", () => {
    for (const id of IDS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(`\`shared/src/skills-ton-kho-d9.ts\` id \`${id}\``),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["cong_phap", "#2039", "KHONG_AP_DUNG"]);
    }
  });
});
