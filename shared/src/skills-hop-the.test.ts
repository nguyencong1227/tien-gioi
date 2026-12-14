// Ba chiêu Hợp Thể của chương 8 (#1663 lát 8-B2, `shared/src/skills-hop-the.ts`; khung `SKILL_MULT_CAP[7]` hit 4,6 / total 9): hình đã có (zone x2, self + hộ thể), hệ, độ hiếm / bậc, nguồn rơi hợp (`book-drop-realm.test.ts`
// canh luật chung: sách bậc 7 chỉ rơi từ quái bậc 7 trở lên), tên trung tính, sách trỏ đúng chiêu. Nguồn Vạn Kiếp KHÔNG có công pháp `canh_gioi` 6 nên cả ba là chiêu GỐC Tiên Giới (id ở `ORIGINAL_SKILL_IDS`,
// `client/src/credits.test.ts`, KHÔNG có dòng `cong_phap` ở NGUON_NOI_DUNG). DPS thật do `server/src/balance/skills-dps.test.ts` giữ, chiêu qua `cast` thật do `server/src/systems/skill-kit.test.ts` (người thử bậc 7).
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
import { SKILLS_HOP_THE } from "./skills-hop-the";
import { skillViolations } from "./skill-violations";

const IDS = ["doc_hoa_khai_no", "bao_cat_phong_toa", "giap_cat_ho_the"] as const;
const SHAPE = {
  doc_hoa_khai_no: "zone",
  bao_cat_phong_toa: "zone",
  giap_cat_ho_the: "self",
} as const;
const HE = { doc_hoa_khai_no: "moc", bao_cat_phong_toa: "tho", giap_cat_ho_the: "tho" } as const;
const QUAI = [
  "sa_hat",
  "me_hat_ve",
  "thiet_giap_hat",
  "huyet_vi_hat",
  "cuu_tiet_hat",
  "thien_doc_hat",
] as const;
const TRUM = ["tu_sa_hat_vuong", "hat_hoang_thu_lang"] as const;

describe("ba chiêu Hợp Thể (#1663 lát 8-B2)", () => {
  it("đúng ba chiêu, đều trong LEARNABLE_SKILLS, `reqRealm` 7, Địa phẩm (grade 2), độ hiếm 3, đúng hình và hệ, qua `skillViolations`; mọi số trong khung Hợp Thể", () => {
    expect(SKILLS_HOP_THE.map((s) => s.id)).toEqual([...IDS]);
    for (const id of IDS) {
      const s = SKILL_BY_ID[id];
      expect(s, id).toBeDefined();
      expect(LEARNABLE_SKILLS.includes(s), id).toBe(true);
      expect(s.reqRealm, id).toBe(7);
      expect(s.reqTier, id).toBe(0);
      expect(s.grade, id).toBe(2);
      expect(s.rarity, id).toBe(3);
      expect(s.shape, id).toBe(SHAPE[id]);
      expect(s.element, id).toBe(HE[id]);
      expect(s.mult, id).toBeLessThanOrEqual(SKILL_MULT_CAP[7].hit);
    }
    expect(skillViolations(SKILLS_HOP_THE).join("\n")).toBe("");
    expect(SKILL_MULT_CAP[7]).toEqual({ hit: 4.6, total: 9 });
    // hai vùng: tổng cả đợt (số nhịp x mult) trong trần total
    for (const id of ["doc_hoa_khai_no", "bao_cat_phong_toa"] as const) {
      const z = SKILL_BY_ID[id];
      expect((z.durationMs! / z.tickMs!) * z.mult, id).toBeLessThanOrEqual(SKILL_MULT_CAP[7].total);
    }
    // vùng độc gây độc; vùng bão cát khống chế (tê cóng + vỡ giáp) chứ không gây độc
    const effOf = (id: string) => SKILL_BY_ID[id].effects.map((e) => e.status);
    expect(effOf("doc_hoa_khai_no")).toEqual(["poison"]);
    expect(effOf("bao_cat_phong_toa")).toEqual(["chill", "sunder"]);
    // giáp cát: không sát thương, có trạng thái shield cho bản thân
    const g = SKILL_BY_ID.giap_cat_ho_the;
    expect(g.mult).toBe(0);
    expect(g.effects.some((e) => e.status === "shield")).toBe(true);
  });

  it("tên trung tính: không chữ Hán, không xưng 'bạn', không tên môn phái / nhân vật / địa danh riêng của nguồn; tên sách khác tên chiêu", () => {
    for (const s of SKILLS_HOP_THE) {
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

  it("kinh quyển dựng tự động trỏ đúng chiêu, độ hiếm 3 nên KHÔNG bán ở cửa hàng (chỉ rơi)", () => {
    for (const id of IDS) {
      const book = ITEM_BY_ID[bookIdOf(id)];
      expect(book, id).toBeDefined();
      expect(book.teaches, id).toBe(id);
      expect(book.rarity, id).toBe(3);
    }
  });

  it("sách rơi CHỈ từ quái / trùm U Hồn Điện (bậc 7): quái thường 0,6-1,2 %, trùm 20-25 %; mỗi chiêu có ít nhất một quái thường rơi; trùm chương rơi Độc Hoa 25 % + Bão Cát 20 %, trùm nhỏ rơi Độc Hoa + Giáp Cát 20 %", () => {
    for (const id of IDS) {
      const nguon = Object.entries(DROP_TABLES).filter(([, rows]) =>
        rows.some((d) => d.itemId === bookIdOf(id)),
      );
      expect(nguon.length, `${id}: có nơi rơi`).toBeGreaterThan(0);
      for (const [mon, rows] of nguon) {
        expect(MONSTER_REALM[mon], `${id} <- ${mon}`).toBeGreaterThanOrEqual(7);
        expect(
          [...QUAI, ...TRUM] as readonly string[],
          `${id} <- ${mon}: chỉ U Hồn Điện`,
        ).toContain(mon);
        const laTrum = (TRUM as readonly string[]).includes(mon);
        expect(!!MONSTER_BY_ID[mon].boss, mon).toBe(laTrum);
        const d = rows.find((x) => x.itemId === bookIdOf(id))!;
        expect(d.chance, `${id} <- ${mon}`).toBeGreaterThanOrEqual(laTrum ? 0.2 : 0.006);
        expect(d.chance, `${id} <- ${mon}`).toBeLessThanOrEqual(laTrum ? 0.25 : 0.012);
      }
      expect(
        nguon.some(([mon]) => !(TRUM as readonly string[]).includes(mon)),
        `${id}: có quái thường rơi`,
      ).toBe(true);
    }
    const rate = (mon: string, id: string) =>
      DROP_TABLES[mon].find((d) => d.itemId === bookIdOf(id))?.chance;
    expect(rate("hat_hoang_thu_lang", "doc_hoa_khai_no")).toBe(0.25);
    expect(rate("hat_hoang_thu_lang", "bao_cat_phong_toa")).toBe(0.2);
    expect(rate("tu_sa_hat_vuong", "doc_hoa_khai_no")).toBe(0.2);
    expect(rate("tu_sa_hat_vuong", "giap_cat_ho_the")).toBe(0.2);
    // sách Hợp Thể KHÔNG rơi từ quái Triều Khư / Hóa Thần (bậc thấp hơn 7)
    for (const mon of ["giao_hoang", "thien_han_vuong", "huyet_ma_ho_phap", "thien_lang_vuong"])
      for (const id of IDS) expect(rate(mon, id), `${mon} -> ${id}`).toBeUndefined();
  });
});
