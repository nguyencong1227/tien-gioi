// Ba chiêu tồn kho ĐỢT 10 (#2039, `shared/src/skills-ton-kho-d10.ts`) lấp ba ô `none` (vô sắc) còn ZERO ở cảnh giới cao (none r7/r8/r9).
// VKTT `cong_phap` chỉ tới `canh_gioi` 5 (-> `reqRealm` 6), KHÔNG thể lấp ô r7-r9 (vượt tầm nguồn) — nên ba chiêu này là chiêu GỐC Tiên Giới (id ở `ORIGINAL_SKILL_IDS`,
// `client/src/credits.test.ts`), KHÔNG có dòng nguồn ở `docs/NGUON_NOI_DUNG.md` mục 3. Hình đã có (cone / zone / ground), hiệu ứng cũ (stun / weaken / sunder),
// sách rarity 3 rơi từ quái bậc hợp cảnh giới (`book-drop-realm.test.ts` canh luật chung), mỗi chiêu một cơ chế khác biệt.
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
import { SKILLS_TON_KHO_D10 } from "./skills-ton-kho-d10";
import { skillViolations } from "./skill-violations";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const IDS = ["huyen_hon_tru_mo", "vong_xuyen_hu_mo", "minh_khong_miet_hon"] as const;
const REQ = { huyen_hon_tru_mo: 7, vong_xuyen_hu_mo: 8, minh_khong_miet_hon: 9 } as const;
const SHAPE = {
  huyen_hon_tru_mo: "cone",
  vong_xuyen_hu_mo: "zone",
  minh_khong_miet_hon: "ground",
} as const;
// Mỗi ô một nguồn quái thường bậc hợp cảnh giới (r7 -> r7, r8 -> r8, r9 -> r9), KHÔNG trùng nhau.
const DROP_FROM = {
  huyen_hon_tru_mo: "me_hat_ve",
  vong_xuyen_hu_mo: "kiem_linh",
  minh_khong_miet_hon: "hao_quang_linh",
} as const;

describe("ba chiêu tồn kho ĐỢT 10 (#2039, chiêu GỐC none r7-9)", () => {
  it("đúng ba chiêu, đều trong LEARNABLE_SKILLS, bậc r7/r8/r9 + Địa phẩm (grade 2) + độ hiếm 3, đúng hình và hệ none, qua skillViolations; mọi số trong khung", () => {
    expect(SKILLS_TON_KHO_D10.map((s) => s.id)).toEqual([...IDS]);
    for (const id of IDS) {
      const s = SKILL_BY_ID[id];
      expect(s, id).toBeDefined();
      expect(LEARNABLE_SKILLS.includes(s), id).toBe(true);
      expect(s.reqRealm, id).toBe(REQ[id]);
      expect(s.reqTier, id).toBe(0);
      expect(s.grade, id).toBe(2);
      expect(s.rarity, id).toBe(3);
      expect(s.shape, id).toBe(SHAPE[id]);
      expect(s.element, id).toBe("none");
      expect(s.mult, id).toBeLessThanOrEqual(SKILL_MULT_CAP[REQ[id]].hit);
    }
    expect(skillViolations(SKILLS_TON_KHO_D10).join("\n")).toBe("");
    // r7: khống chế (stun — hồn ma làm choáng)
    expect(SKILL_BY_ID.huyen_hon_tru_mo.effects.some((e) => e.status === "stun")).toBe(true);
    // r8: debuff (weaken — hư không làm yếu)
    expect(SKILL_BY_ID.vong_xuyen_hu_mo.effects.some((e) => e.status === "weaken")).toBe(true);
    // r9: sát thương cao + sunder (hồn diệt mở giáp)
    expect(SKILL_BY_ID.minh_khong_miet_hon.effects.some((e) => e.status === "sunder")).toBe(true);
  });

  it("tên trung tính: không chữ Hán, không xưng 'bạn', tên sách khác tên chiêu (chiêu GỐC, KHÔNG mượn tên môn phái / truyện khác — `no-foreign-names.test.ts` canh toàn repo)", () => {
    for (const s of SKILLS_TON_KHO_D10) {
      expect(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(s.desc), s.id).toBe(false);
      expect(s.desc.toLowerCase().includes("bạn"), s.id).toBe(false);
      expect(s.bookName, s.id).not.toBe(s.name);
    }
  });

  it("chiêu GỐC: KHÔNG có dòng nguồn `cong_phap` ở NGUON_NOI_DUNG mục 3 (khai báo trong ORIGINAL_SKILL_IDS của credits.test.ts, KHÔNG trỏ nguồn Vạn Kiếp)", () => {
    for (const id of IDS) {
      const rows = NGUON_DOC.split("\n").filter((r) => r.includes(`id \`${id}\``));
      expect(rows.length, `${id}: KHÔNG có dòng nguồn`).toBe(0);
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

  it("sách rơi từ quái bậc hợp cảnh giới (r7 <- r7, r8 <- r8, r9 <- r9), quái thường 0,6-1,2 %; mỗi chiêu một nguồn riêng", () => {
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
    expect(new Set(Object.values(DROP_FROM)).size).toBe(3);
  });
});
