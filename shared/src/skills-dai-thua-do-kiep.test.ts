// Sáu chiêu Đại Thừa + Độ Kiếp (#1703 lát 11-A, `shared/src/skills-dai-thua.ts` / `skills-do-kiep.ts`; khung `SKILL_MULT_CAP[8]` hit 4,8 / total 10 và `[9]` hit 5,0 / total 11): hình đã có (fan, self + hộ thể, zone,
// cone + kéo, ground), hệ, độ hiếm / bậc, nguồn rơi hợp (`book-drop-realm.test.ts` canh luật chung: sách bậc 8 / 9 chỉ rơi từ quái bậc 8 / 9 trở lên), tên trung tính, sách trỏ đúng chiêu. Nguồn Vạn Kiếp KHÔNG có
// công pháp `canh_gioi` 7 / 8 nên cả sáu là chiêu GỐC Tiên Giới (id ở `ORIGINAL_SKILL_IDS` của `client/src/credits.test.ts`, KHÔNG có dòng `cong_phap` ở NGUON_NOI_DUNG). DPS thật do
// `server/src/balance/skills-dps.test.ts` giữ, chiêu qua `cast` thật do `server/src/systems/skill-kit.test.ts` (người thử bậc 9).
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  ITEM_BY_ID,
  LEARNABLE_SKILLS,
  MONSTER_BY_ID,
  MONSTER_REALM,
  SKILL_BY_ID,
  SKILL_LIMITS,
  SKILL_MULT_CAP,
  bookIdOf,
} from "./index";
import { SKILLS_DAI_THUA } from "./skills-dai-thua";
import { SKILLS_DO_KIEP } from "./skills-do-kiep";
import { skillViolations } from "./skill-violations";

const DAI_THUA = ["van_kiem_quy_phong", "khoi_loi_ho_phap", "am_binh_khoa_tran"] as const;
const DO_KIEP = ["xich_phong_an_toa", "hao_quang_chieu_the", "loi_kiep_giang_the"] as const;
const SHAPE = {
  van_kiem_quy_phong: "fan",
  khoi_loi_ho_phap: "self",
  am_binh_khoa_tran: "zone",
  xich_phong_an_toa: "cone",
  hao_quang_chieu_the: "zone",
  loi_kiep_giang_the: "ground",
} as const;
const HE = {
  van_kiem_quy_phong: "kim",
  khoi_loi_ho_phap: "tho",
  am_binh_khoa_tran: "am",
  xich_phong_an_toa: "hoa",
  hao_quang_chieu_the: "kim",
  loi_kiep_giang_the: "loi",
} as const;
/** Nơi rơi hợp lệ: quái / trùm cùng bậc của chương (quái thường 0,6-1,2 %, trùm 20-25 %). */
const NGUON = {
  8: {
    quai: [
      "kiem_linh",
      "co_chien_khoi_binh",
      "am_binh",
      "thiet_giap_am_binh",
      "am_tuong",
      "co_chien_khoi_loi",
    ],
    trum: ["co_chien_khoi_tuong", "doan_thien_chien_hon", "van_kiem_oan_hon", "ngu_to_tan_tran"],
  },
  9: {
    quai: [
      "tan_anh_am_binh",
      "tan_anh_giao",
      "tan_anh_lang",
      "hao_quang_linh",
      "xich_anh_thu",
      "tan_anh_hat",
    ],
    trum: ["tan_bang_lao_to", "ho_hoang_tan_hon", "tan_hon_yeu_hoang"],
  },
} as const;

const NHOM = [
  { ten: "Đại Thừa", realm: 8, ids: DAI_THUA, defs: SKILLS_DAI_THUA },
  { ten: "Độ Kiếp", realm: 9, ids: DO_KIEP, defs: SKILLS_DO_KIEP },
] as const;

describe("sáu chiêu Đại Thừa + Độ Kiếp (#1703 lát 11-A)", () => {
  for (const nhom of NHOM) {
    it(`${nhom.ten}: đúng ba chiêu, đều trong LEARNABLE_SKILLS, \`reqRealm\` ${nhom.realm}, Địa phẩm (grade 2), độ hiếm 3, đúng hình và hệ, qua \`skillViolations\`; mọi số trong khung`, () => {
      expect(nhom.defs.map((s) => s.id)).toEqual([...nhom.ids]);
      const cap = SKILL_MULT_CAP[nhom.realm];
      for (const id of nhom.ids) {
        const s = SKILL_BY_ID[id];
        expect(s, id).toBeDefined();
        expect(LEARNABLE_SKILLS.includes(s), id).toBe(true);
        expect(s.reqRealm, id).toBe(nhom.realm);
        expect(s.reqTier, id).toBe(0);
        expect(s.grade, id).toBe(2);
        expect(s.rarity, id).toBe(3);
        expect(s.shape, id).toBe(SHAPE[id]);
        expect(s.element, id).toBe(HE[id]);
        expect(s.mult, id).toBeLessThanOrEqual(cap.hit);
      }
      expect(skillViolations(nhom.defs).join("\n")).toBe("");
    });
  }

  it("khung theo bậc đúng như tài liệu (8: 4,8 / 10; 9: 5,0 / 11) và tổng cả đợt của vùng / quạt trong trần total", () => {
    expect(SKILL_MULT_CAP[8]).toEqual({ hit: 4.8, total: 10 });
    expect(SKILL_MULT_CAP[9]).toEqual({ hit: 5.0, total: 11 });
    for (const id of ["am_binh_khoa_tran", "hao_quang_chieu_the"] as const) {
      const z = SKILL_BY_ID[id];
      expect((z.durationMs! / z.tickMs!) * z.mult, id).toBeLessThanOrEqual(
        SKILL_MULT_CAP[z.reqRealm].total,
      );
      expect(z.durationMs!, id).toBeLessThanOrEqual(SKILL_LIMITS.zoneDurationMax);
    }
    const q = SKILL_BY_ID.van_kiem_quy_phong;
    expect(q.count! * q.mult).toBeLessThanOrEqual(SKILL_MULT_CAP[8].total);
  });

  it("trạng thái đúng chủ đề: quạt kiếm chảy máu; khiên khôi lỗi không sát thương mà có khiên; khóa trận làm chậm + suy yếu; hào quang suy yếu + vỡ giáp; xích choáng + vỡ giáp + KÉO về; sấm choáng + vỡ giáp", () => {
    const effOf = (id: string) => SKILL_BY_ID[id].effects.map((e) => e.status);
    expect(effOf("van_kiem_quy_phong")).toEqual(["bleed"]);
    expect(effOf("khoi_loi_ho_phap")).toEqual(["shield"]);
    expect(SKILL_BY_ID.khoi_loi_ho_phap.mult).toBe(0);
    expect(effOf("am_binh_khoa_tran")).toEqual(["chill", "weaken"]);
    expect(effOf("hao_quang_chieu_the")).toEqual(["weaken", "sunder"]);
    expect(effOf("xich_phong_an_toa")).toEqual(["stun", "sunder"]);
    expect(effOf("loi_kiep_giang_the")).toEqual(["stun", "sunder"]);
    expect(SKILL_BY_ID.xich_phong_an_toa.displace).toEqual({ dir: "pull", px: 90 });
    // chiêu kéo nằm trong khoảng cho phép
    expect(SKILL_BY_ID.xich_phong_an_toa.displace!.px).toBeGreaterThanOrEqual(
      SKILL_LIMITS.displaceMin,
    );
    expect(SKILL_BY_ID.xich_phong_an_toa.displace!.px).toBeLessThanOrEqual(
      SKILL_LIMITS.displaceMax,
    );
  });

  it("tên trung tính: không chữ Hán, không xưng 'bạn', không tên môn phái / nhân vật / địa danh riêng của nguồn; tên sách khác tên chiêu", () => {
    for (const s of [...SKILLS_DAI_THUA, ...SKILLS_DO_KIEP]) {
      expect(
        /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(s.desc),
        s.id,
      ).toBe(false);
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
    for (const id of [...DAI_THUA, ...DO_KIEP]) {
      const book = ITEM_BY_ID[bookIdOf(id)];
      expect(book, id).toBeDefined();
      expect(book.teaches, id).toBe(id);
      expect(book.rarity, id).toBe(3);
    }
  });

  for (const nhom of NHOM) {
    it(`sách ${nhom.ten} rơi CHỈ từ quái / trùm chương (bậc ${nhom.realm}): quái thường 0,6-1,2 %, trùm 20-25 %; mỗi chiêu có ít nhất một quái thường và một trùm rơi`, () => {
      const nguon = NGUON[nhom.realm as 8 | 9];
      for (const id of nhom.ids) {
        const noi = Object.entries(DROP_TABLES).filter(([, rows]) =>
          rows.some((d) => d.itemId === bookIdOf(id)),
        );
        for (const [mon, rows] of noi) {
          expect(MONSTER_REALM[mon], `${id} <- ${mon}`).toBeGreaterThanOrEqual(nhom.realm);
          expect(
            [...nguon.quai, ...nguon.trum] as readonly string[],
            `${id} <- ${mon}: chỉ quái chương này`,
          ).toContain(mon);
          const laTrum = (nguon.trum as readonly string[]).includes(mon);
          expect(!!MONSTER_BY_ID[mon].boss, mon).toBe(laTrum);
          const d = rows.find((x) => x.itemId === bookIdOf(id))!;
          expect(d.chance, `${id} <- ${mon}`).toBeGreaterThanOrEqual(laTrum ? 0.2 : 0.006);
          expect(d.chance, `${id} <- ${mon}`).toBeLessThanOrEqual(laTrum ? 0.25 : 0.012);
        }
        expect(
          noi.some(([mon]) => (nguon.quai as readonly string[]).includes(mon)),
          `${id}: có quái thường rơi`,
        ).toBe(true);
        expect(
          noi.some(([mon]) => (nguon.trum as readonly string[]).includes(mon)),
          `${id}: có trùm rơi`,
        ).toBe(true);
      }
    });
  }

  it("sách KHÔNG rơi từ quái bậc thấp hơn (Hợp Thể trở xuống), và sách Độ Kiếp KHÔNG rơi từ quái Kiếm Trạch (bậc 8)", () => {
    const rate = (mon: string, id: string) =>
      DROP_TABLES[mon]?.find((d) => d.itemId === bookIdOf(id))?.chance;
    for (const mon of [
      "sa_hat",
      "cuu_tiet_hat",
      "tu_sa_hat_vuong",
      "hat_hoang_thu_lang",
      "giao_hoang",
    ])
      for (const id of [...DAI_THUA, ...DO_KIEP])
        expect(rate(mon, id), `${mon} -> ${id}`).toBeUndefined();
    for (const mon of [...NGUON[8].quai, ...NGUON[8].trum])
      for (const id of DO_KIEP) expect(rate(mon, id), `${mon} -> ${id}`).toBeUndefined();
  });

  it("trùm chương rơi sách nặng hơn trùm nhỏ: Ngũ Tổ Tàn Trận 25 % Vạn Kiếm + 20 % Khóa Trận, Tàn Hồn Yêu Hoàng 25 % Xích Phong + 20 % Hào Quang", () => {
    const rate = (mon: string, id: string) =>
      DROP_TABLES[mon].find((d) => d.itemId === bookIdOf(id))?.chance;
    expect(rate("ngu_to_tan_tran", "van_kiem_quy_phong")).toBe(0.25);
    expect(rate("ngu_to_tan_tran", "am_binh_khoa_tran")).toBe(0.2);
    expect(rate("tan_hon_yeu_hoang", "xich_phong_an_toa")).toBe(0.25);
    expect(rate("tan_hon_yeu_hoang", "hao_quang_chieu_the")).toBe(0.2);
  });
});
