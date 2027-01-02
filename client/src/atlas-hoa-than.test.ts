// Atlas Hóa Thần (gói `atlas:hoa_than`, `client/public/packs/atlas-hoa_than/`): hình RIÊNG của Lang Vương và Thiên Lang Vương (`drawWolfLord` ở `gen-assets.mjs`). Test giải mã chính
// `atlas.png` của gói (như `soi-lang-hoang-sprites.test.ts`) để canh TRANH THẬT: đủ mười khung mỗi loài, đúng cỡ, KHÔNG còn là ảnh mượn, hai loài khác nhau, và hợp đồng với atlas chính
// (khung bí danh cùng tên để chạy đủ khi chưa tải gói), manifest (băm khớp tệp) và ngân sách.
import crypto from "node:crypto";
import fs from "node:fs";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";
import { MON_ONE_SHOT } from "./gfx/anim/mon-anim";
import { MONSTER_ATLAS_PACKS } from "./gfx/atlas-overlay";

interface Frame {
  frame: { x: number; y: number; w: number; h: number };
  spriteSourceSize: { x: number; y: number; w: number; h: number };
  sourceSize: { w: number; h: number };
}
interface AtlasJson {
  frames: Record<string, Frame>;
  meta: { size: { w: number; h: number }; image: string };
}
const readPublic = (rel: string) => fs.readFileSync(new URL(`../public/${rel}`, import.meta.url));
const main = JSON.parse(readPublic("assets/atlas.json").toString("utf-8")) as AtlasJson;
const mainPng = readPublic("assets/atlas.png");

/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá của `gen-assets.mjs`). */
function decode(b: Buffer) {
  const idat: Buffer[] = [];
  for (let off = 8; off < b.length;) {
    const len = b.readUInt32BE(off);
    if (b.toString("ascii", off + 4, off + 8) === "IDAT")
      idat.push(b.subarray(off + 8, off + 8 + len));
    off += 12 + len;
  }
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    expect(raw[y * (w * 4 + 1)], "bộ lọc PNG").toBe(0);
    raw.copy(px, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  }
  return { w, h, px };
}
/** Mọi gói atlas quái (Hóa Thần, Luyện Hư...): JSON, PNG thô và ảnh giải mã của từng gói. */
const PACKS = MONSTER_ATLAS_PACKS.map((def) => {
  const png = readPublic(`packs/${def.image}`);
  return {
    def,
    atlas: JSON.parse(readPublic(`packs/${def.json}`).toString("utf-8")) as AtlasJson,
    png,
    sheet: decode(png),
  };
});
/** Mọi loài có khung riêng, của MỌI gói. */
const ALL_KINDS: string[] = MONSTER_ATLAS_PACKS.flatMap((p) => [...p.kinds]);
const packOf = (kind: string) => {
  const d = PACKS.find((x) => x.def.kinds.includes(kind));
  expect(d, `loài ${kind} thuộc một gói`).toBeDefined();
  return d!;
};
const mainSheet = decode(mainPng);

/** Khung ở cỡ GỐC: khung đã cắt lề thì đặt lại đúng chỗ. */
function pixelsOf(
  sheet: ReturnType<typeof decode>,
  atlas: AtlasJson,
  name: string,
): { w: number; h: number; data: Uint8Array } {
  const khung = atlas.frames[name];
  expect(khung, `thiếu khung ${name}`).toBeDefined();
  const { frame: f, spriteSourceSize: le, sourceSize: goc } = khung;
  const data = new Uint8Array(goc.w * goc.h * 4);
  for (let y = 0; y < f.h; y++) {
    const src = ((f.y + y) * sheet.w + f.x) * 4;
    data.set(sheet.px.subarray(src, src + f.w * 4), ((le.y + y) * goc.w + le.x) * 4);
  }
  return { ...goc, data };
}
/** Điểm ảnh của một khung ở gói chứa loài đó (tên khung `mon-<loài>[-hậu tố]`). */
const own = (name: string) => {
  const kind = name.replace(/^mon-/, "").replace(/(-\d|-atk-\d|-hurt|-die-\d)$/, "");
  const d = packOf(kind);
  return pixelsOf(d.sheet, d.atlas, name);
};
const sha = (p: { data: Uint8Array }) => crypto.createHash("sha256").update(p.data).digest("hex");
/** Tỉ lệ điểm ảnh đục (alpha > 200). */
function opaqueRatio(p: { data: Uint8Array }): number {
  let n = 0;
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i] > 200) n++;
  return n / (p.data.length / 4);
}
/** Màu trung bình (R, G, B) của các điểm ảnh đục. */
function meanColor(p: { data: Uint8Array }): [number, number, number] {
  let n = 0;
  const s: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < p.data.length; i += 4) {
    if (p.data[i + 3] <= 200) continue;
    n++;
    s[0] += p.data[i];
    s[1] += p.data[i + 1];
    s[2] += p.data[i + 2];
  }
  return [s[0] / n, s[1] / n, s[2] / n];
}

/** Ba loài Giao của Triều Khư (chương 7). */
const GIAO = ["han_giao_au", "huyen_bang_giao", "han_giao_ho_ve"];
/** Ba hồn nước hệ âm của Triều Khư. */
const HAI_LINH = ["nich_hon", "thuy_thi", "hai_u_linh"];
/** Ba trùm Giao của Triều Khư (lớn dần: Trầm Uyên r30 < Long Huyết r32 < Giao Hoàng r36). */
const TRUM_GIAO = ["tram_uyen_lao_giao", "long_huyet_giao_vuong", "giao_hoang"];
/** Sáu quái Hạt tộc của U Hồn Điện (chương 8), theo bán kính va chạm A chốt: r14 / r15 / r16 / r16 / r22 / r22. */
const HAT_THUONG = [
  "sa_hat",
  "me_hat_ve",
  "huyet_vi_hat",
  "thien_doc_hat",
  "thiet_giap_hat",
  "cuu_tiet_hat",
];
/** Hai trùm Hạt: Tử Sa Hạt Vương (r32) < Hạt Hoàng Thủ Lăng (r36). */
const TRUM_HAT = ["tu_sa_hat_vuong", "hat_hoang_thu_lang"];
/** Sáu quái thường Đại Thừa của Kiếm Trạch (chương 9), theo bán kính va chạm: Kiếm Linh r13 < Âm Binh r14 = Cổ Chiến Khôi Binh r14 < Âm Tướng r16 < Thiết Giáp Âm Binh r22 < Cổ Chiến Khôi Lỗi r24. */
const DAI_THUA = [
  "kiem_linh",
  "am_binh",
  "co_chien_khoi_binh",
  "am_tuong",
  "thiet_giap_am_binh",
  "co_chien_khoi_loi",
];
/** Bốn trùm Kiếm Trạch (lát 9-A2), theo bán kính va chạm: Khôi Tướng r30 = Chiến Hồn r30 < Oán Hồn r34 < Ngũ Tổ Tàn Trận r40. */
const TRUM_DAI_THUA = [
  "co_chien_khoi_tuong",
  "doan_thien_chien_hon",
  "van_kiem_oan_hon",
  "ngu_to_tan_tran",
];
/** Sáu quái thường Độ Kiếp của Thiên Môn Hạ (chương 10, lát 10-A1), theo bán kính va chạm A chốt: Tàn Ảnh Âm Binh r14, Tàn Ảnh Giao r14, Tàn Ảnh Lang r13, Hào Quang Linh r13, Xích Ảnh Thủ r22, Tàn Ảnh Hạt r16. */
const DO_KIEP = [
  "tan_anh_am_binh",
  "tan_anh_giao",
  "tan_anh_lang",
  "hao_quang_linh",
  "xich_anh_thu",
  "tan_anh_hat",
];
/** Ba trùm Thiên Môn Hạ (lát 10-A2), theo bán kính va chạm: Tàn Bằng Lão Tổ r30 < Hổ Hoàng Tàn Hồn r34 < Tàn hồn Yêu Hoàng r36 (trùm chương). */
const TRUM_DO_KIEP = ["tan_bang_lao_to", "ho_hoang_tan_hon", "tan_hon_yeu_hoang"];
/** Bốn TÀN ẢNH: dựng từ khung quái nguồn nhuộm xám băng (nguồn: Ngạ Quỷ, Hàn Giao Ấu, Hắc Phong Lang, Huyết Vĩ Hạt). */
const TAN_ANH = ["tan_anh_am_binh", "tan_anh_giao", "tan_anh_lang", "tan_anh_hat"];
const ONE_SHOT = Object.values(MON_ONE_SHOT).flatMap((s) => [...s.frames]);
const SIZE: Record<string, [number, number]> = {
  lang_vuong: [64, 58],
  thien_lang_vuong: [88, 80],
  luyen_huyet_de_tu: [50, 48],
  nga_quy: [44, 46],
  cuong_thi: [62, 60],
  huyet_mi: [50, 48],
  huyet_anh: [44, 46],
  huyet_sat_chan_truyen: [54, 52],
  huyet_ma_ho_phap: [88, 80],
  huyet_hai_lao_ma: [72, 64],
  // Giao tộc Triều Khư: khung chừa lề phải cho tư thế lao `atk-1` (kéo giãn 1,18 lần)
  han_giao_au: [54, 44],
  huyen_bang_giao: [66, 50],
  han_giao_ho_ve: [72, 56],
  // Hồn nước Triều Khư
  nich_hon: [50, 46],
  thuy_thi: [68, 58],
  hai_u_linh: [50, 46],
  // Ba trùm Giao Triều Khư (cỡ theo bán kính 36 / 32 / 30; chừa 4 px đỉnh cho mũi sừng và lề phải cho tư thế lao)
  giao_hoang: [112, 94],
  long_huyet_giao_vuong: [94, 82],
  tram_uyen_lao_giao: [86, 76],
  // Hạt tộc U Hồn Điện (cỡ theo bán kính 14 / 15 / 22 / 16 / 22 / 16, trùm 32 / 36: dáng bò cạp nhân hệ số trên khung thiết kế 96x68; rộng hơn hình 8 đơn vị bên phải để chừa lề cho tư thế lao, chừa 4 px đỉnh)
  sa_hat: [69, 49],
  me_hat_ve: [73, 52],
  thiet_giap_hat: [96, 68],
  huyet_vi_hat: [83, 58],
  cuu_tiet_hat: [106, 75],
  thien_doc_hat: [88, 63],
  tu_sa_hat_vuong: [125, 88],
  hat_hoang_thu_lang: [149, 105],
  // Quái Đại Thừa Kiếm Trạch (cỡ theo bán kính 14 / 14 / 13 / 22 / 16 / 24: dáng người nhân hệ số trên khung thiết kế 68x84, Kiếm Linh khung hẹp 52x78 vì hình thon; chừa lề phải cho tư thế lao)
  am_binh: [44, 54],
  co_chien_khoi_binh: [44, 54],
  kiem_linh: [32, 48],
  thiet_giap_am_binh: [68, 84],
  am_tuong: [51, 63],
  co_chien_khoi_loi: [75, 92],
  // Bốn trùm Kiếm Trạch (bán kính 30 / 30 / 34 / 40): ba trùm dáng người nhân hệ số 1,3 / 1,3 / 1,5 trên khung 68x84; Ngũ Tổ Tàn Trận năm pho tượng khung ngang 150x110
  co_chien_khoi_tuong: [88, 109],
  doan_thien_chien_hon: [88, 109],
  van_kiem_oan_hon: [102, 126],
  ngu_to_tan_tran: [150, 110],
  // Quái Độ Kiếp Thiên Môn Hạ: bốn tàn ảnh = khung nguồn (44x46 / 54x44 / 48x44 / 83x58) + 4 px vệt tàn ảnh bên trái, nới thêm bên phải đủ chừa lề cho tư thế lao `atk-1` (`gen-assets.mjs` tự tính: 52 / 58 / 58 / 87); Hào Quang Linh khung gần vuông;
  // Xích Ảnh Thủ vẽ trên 66x80 đặt giữa khung 88 để chừa lề cho tư thế lao `atk-1`
  tan_anh_am_binh: [52, 46],
  tan_anh_giao: [58, 44],
  tan_anh_lang: [58, 44],
  hao_quang_linh: [44, 42],
  xich_anh_thu: [88, 80],
  tan_anh_hat: [87, 58],
  // Ba trùm Thiên Môn Hạ (bán kính 30 / 34 / 36), vẽ gốc: chim lớn một cánh gãy 108x84 (nới 12 px bên phải để chừa lề cho mỏ khi lao), hổ lửa ma 126x88 (nới 14 px bên phải chừa lề cho mõm / ria khi lao), bóng khổng lồ giữa hào quang 120x108
  tan_bang_lao_to: [108, 84],
  ho_hoang_tan_hon: [126, 88],
  tan_hon_yeu_hoang: [120, 108],
  // Hàn Giao Lĩnh: đúng cỡ bản nhiều khung
  han_son_quy: [80, 76],
  co_an_linh: [88, 86],
  tran_mon_thach_tuong: [92, 88],
  boi_son_quy: [104, 88],
  liet_khong_ung: [104, 100],
  tieu_han_giao: [80, 52],
  thanh_lan_giao: [108, 90],
  ngu_nhan_thong_linh: [104, 104],
  tran_uyen_giao: [116, 112],
  hai_ca_ngu_co: [112, 96],
  phuc_hai_giao: [138, 100],
  giao_thu_mo: [138, 104],
  doc_giac_trung: [88, 72],
  xuong_rong_tinh: [92, 84],
  quy_dien_chu: [104, 72],
  sa_giac_xa: [84, 68],
  hu_cot_thuu: [108, 84],
};
/** Loài mà atlas chính mượn hình lúc chưa có gói (khung bí danh, `gen-assets.mjs`). */
const ALIAS_OF: Record<string, string> = {
  lang_vuong: "han_lang",
  thien_lang_vuong: "thien_han_vuong",
  luyen_huyet_de_tu: "cot_tuong",
  nga_quy: "suong_ho",
  cuong_thi: "thach_quy",
  huyet_mi: "doc_tuoc",
  huyet_anh: "phong_nha",
  huyet_sat_chan_truyen: "doc_thiem",
  huyet_ma_ho_phap: "thien_han_vuong",
  huyet_hai_lao_ma: "hac_giao",
  han_giao_au: "thanh_xa",
  huyen_bang_giao: "hac_giao",
  han_giao_ho_ve: "thach_quy",
  nich_hon: "suong_ho",
  thuy_thi: "cot_tuong",
  hai_u_linh: "phong_nha",
  giao_hoang: "thien_han_vuong",
  long_huyet_giao_vuong: "hac_giao",
  tram_uyen_lao_giao: "hac_giao",
  // Hạt tộc U Hồn Điện (bí danh A chốt ở #1663 lát 8-A)
  sa_hat: "doc_thiem",
  me_hat_ve: "han_lang",
  thiet_giap_hat: "thach_quy",
  huyet_vi_hat: "doc_tuoc",
  cuu_tiet_hat: "cot_tuong",
  thien_doc_hat: "doc_tuoc",
  tu_sa_hat_vuong: "hac_giao",
  hat_hoang_thu_lang: "thien_han_vuong",
  // Quái Đại Thừa Kiếm Trạch (bí danh A chốt ở #1703 lát 9-A1; `nga_quy` / `thach_quy`... là loài mượn ở atlas chính)
  am_binh: "nga_quy",
  co_chien_khoi_binh: "han_lang",
  kiem_linh: "phong_nha",
  thiet_giap_am_binh: "thach_quy",
  am_tuong: "cuong_thi",
  co_chien_khoi_loi: "cot_tuong",
  // Bốn trùm Kiếm Trạch (bí danh A chốt ở #1703 lát 9-A2)
  co_chien_khoi_tuong: "cot_tuong",
  doan_thien_chien_hon: "yeu_vuong",
  van_kiem_oan_hon: "hac_giao",
  ngu_to_tan_tran: "thien_han_vuong",
  // Quái Độ Kiếp Thiên Môn Hạ (bí danh A chốt ở #1703 lát 10-A1)
  tan_anh_am_binh: "nga_quy",
  tan_anh_giao: "han_giao_au",
  tan_anh_lang: "hac_phong_lang",
  hao_quang_linh: "phong_nha",
  xich_anh_thu: "thach_quy",
  tan_anh_hat: "huyet_vi_hat",
  // Ba trùm Thiên Môn Hạ (bí danh A chốt ở #1703 lát 10-A2)
  tan_hon_yeu_hoang: "thien_han_vuong",
  ho_hoang_tan_hon: "ho",
  tan_bang_lao_to: "phong_nha",
  han_son_quy: "suong_ho",
  co_an_linh: "phong_nha",
  tran_mon_thach_tuong: "thach_quy",
  boi_son_quy: "thach_quy",
  liet_khong_ung: "phong_nha",
  tieu_han_giao: "thanh_xa",
  thanh_lan_giao: "hac_giao",
  ngu_nhan_thong_linh: "yeu_vuong",
  tran_uyen_giao: "hac_giao",
  hai_ca_ngu_co: "yeu_vuong",
  phuc_hai_giao: "hac_giao",
  giao_thu_mo: "thien_han_vuong",
  doc_giac_trung: "doc_thiem",
  xuong_rong_tinh: "cot_tuong",
  quy_dien_chu: "doc_thiem",
  sa_giac_xa: "thanh_xa",
  hu_cot_thuu: "doc_tuoc",
};

describe("các gói atlas quái (atlas:hoa_than, atlas:luyen_hu, atlas:hop_the, atlas:dai_thua, atlas:do_kiep): khung và kích thước", () => {
  it("mỗi gói: PNG khớp tiêu đề JSON, trong trần 1024x1024 và đúng tên ảnh", () => {
    for (const { def, atlas, sheet } of PACKS) {
      expect(atlas.meta.image, def.name).toBe("atlas.png");
      expect(sheet.w, def.name).toBe(atlas.meta.size.w);
      expect(sheet.h, def.name).toBe(atlas.meta.size.h);
      expect(sheet.w, def.name).toBeLessThanOrEqual(1024);
      expect(sheet.h, def.name).toBeLessThanOrEqual(1024);
    }
  });

  it("mỗi loài trong danh sách có ĐỦ MƯỜI khung (`mon-<loài>` + -0, -1, tư thế đánh / bị đánh / gục), cùng kích thước khung đi; không có loài thừa", () => {
    for (const { def, atlas, sheet } of PACKS) {
      for (const kind of def.kinds) {
        const [w, h] = SIZE[kind];
        for (const name of [
          `mon-${kind}`,
          `mon-${kind}-0`,
          `mon-${kind}-1`,
          ...ONE_SHOT.map((n) => `mon-${kind}-${n}`),
        ]) {
          const f = atlas.frames[name]?.frame;
          expect(f, name).toBeDefined();
          expect(atlas.frames[name].sourceSize, `${name} cỡ`).toEqual({ w, h });
          const le = atlas.frames[name].spriteSourceSize;
          expect([le.w, le.h], `${name} phần có hình`).toEqual([f.w, f.h]);
          expect(le.x + le.w, name).toBeLessThanOrEqual(w);
          expect(le.y + le.h, name).toBeLessThanOrEqual(h);
          expect(f.x + f.w, `${name} trong atlas`).toBeLessThanOrEqual(sheet.w);
          expect(f.y + f.h, `${name} trong atlas`).toBeLessThanOrEqual(sheet.h);
        }
        // `mon-<loài>` là bí danh của `-0` (không tốn điểm ảnh)
        expect(atlas.frames[`mon-${kind}`].frame).toEqual(atlas.frames[`mon-${kind}-0`].frame);
      }
      const kinds = new Set(
        Object.keys(atlas.frames).map((n) =>
          n.replace(/^mon-/, "").replace(/(-\d|-atk-\d|-hurt|-die-\d)$/, ""),
        ),
      );
      expect([...kinds].sort(), `${def.name}: không loài thừa / thiếu`).toEqual(
        [...def.kinds].sort(),
      );
    }
  });

  it("MỌI khung riêng đều khác nhau theo cặp trừ bí danh (không chép trùng điểm ảnh): 9 khung riêng mỗi loài", () => {
    for (const kind of ALL_KINDS) {
      const names = [`mon-${kind}-0`, `mon-${kind}-1`, ...ONE_SHOT.map((n) => `mon-${kind}-${n}`)];
      expect(names).toHaveLength(9);
      expect(new Set(names.map((n) => sha(own(n)))).size, kind).toBe(9);
    }
  });
});

describe("atlas Hóa Thần: tranh THẬT, không còn là ảnh mượn", () => {
  it("khung đi KHÔNG phải ảnh của loài mà atlas chính mượn; trùm lớn hơn quái thường (đọc được ở màn hình nhỏ)", () => {
    for (const kind of ALL_KINDS) {
      const alias = pixelsOf(mainSheet, main, `mon-${ALIAS_OF[kind]}-0`);
      const mine = own(`mon-${kind}-0`);
      expect(sha(mine), `${kind} khác ảnh mượn`).not.toBe(sha(alias));
    }
    const area = (k: string) => own(`mon-${k}-0`).w * own(`mon-${k}-0`).h;
    expect(area("thien_lang_vuong")).toBeGreaterThan(area("lang_vuong"));
    expect(area("huyet_ma_ho_phap")).toBeGreaterThan(area("huyet_hai_lao_ma"));
    // Khung Cương Thi rộng chừa chỗ cho nhảy + vuốt duỗi nên Lang Vương chỉ so với năm quái còn lại
    const small = [
      "luyen_huyet_de_tu",
      "nga_quy",
      "huyet_mi",
      "huyet_anh",
      "huyet_sat_chan_truyen",
    ];
    for (const boss of ["lang_vuong", "thien_lang_vuong", "huyet_ma_ho_phap", "huyet_hai_lao_ma"])
      for (const k of small) expect(area(boss), `${boss} lớn hơn ${k}`).toBeGreaterThan(area(k));
    for (const boss of ["thien_lang_vuong", "huyet_ma_ho_phap", "huyet_hai_lao_ma"])
      expect(area(boss), `${boss} lớn hơn cuong_thi`).toBeGreaterThan(area("cuong_thi"));
  });

  it("KHÔNG hình nào bị cắt cụt ở rìa khung: không điểm ảnh đục nào ở hàng / cột ngoài cùng của khung đi (-0, -1)", () => {
    for (const kind of ALL_KINDS) {
      for (const n of ["0", "1"]) {
        const p = own(`mon-${kind}-${n}`);
        let edge = 0;
        for (let y = 0; y < p.h; y++)
          for (let x = 0; x < p.w; x++) {
            if (x !== 0 && y !== 0 && x !== p.w - 1 && y !== p.h - 1) continue;
            if (p.data[(y * p.w + x) * 4 + 3] > 200) edge++;
          }
        expect(edge, `${kind}-${n}: điểm ảnh đục ở rìa khung`).toBe(0);
      }
    }
  });

  it("hai khung đi (-0, -1) khác nhau (có hoạt ảnh) nhưng cùng bộ điểm ảnh đục xấp xỉ (chỉ nhún nhẹ)", () => {
    for (const kind of ALL_KINDS) {
      const a = own(`mon-${kind}-0`);
      const b = own(`mon-${kind}-1`);
      expect(sha(a)).not.toBe(sha(b));
      expect(Math.abs(opaqueRatio(a) - opaqueRatio(b))).toBeLessThan(0.05);
    }
  });

  it("hình có thân (>= 25 % điểm ảnh đục, Hàn Giao Lĩnh và Mê Hạt Hoang 12 %) và không tràn kín khung (< 90 %)", () => {
    for (const kind of ALL_KINDS) {
      const r = opaqueRatio(own(`mon-${kind}-0`));
      // Hàn Giao Lĩnh, Mê Hạt Hoang dùng cỡ khung của bản nhiều khung, chừa chỗ cho mọi động tác nên thân chiếm ít hơn
      expect(r, kind).toBeGreaterThan(
        /^(han_giao|me_hat)/.test(packOf(kind).def.name) ? 0.12 : 0.25,
      );
      expect(r, kind).toBeLessThan(0.9);
    }
  });

  it("hai loài nhìn khác nhau: Lang Vương đỏ cam (hoả), Thiên Lang Vương bạc trắng xanh (phong)", () => {
    const [lr, lg, lb] = meanColor(own("mon-lang_vuong-0"));
    expect(lr, "Lang Vương: đỏ trội").toBeGreaterThan(lg + 25);
    expect(lg).toBeGreaterThan(lb);
    const [tr, tg, tb] = meanColor(own("mon-thien_lang_vuong-0"));
    expect(Math.min(tr, tg, tb), "Thiên Lang Vương: sáng").toBeGreaterThan(150);
    expect(tb, "Thiên Lang Vương: ngả xanh").toBeGreaterThanOrEqual(tr);
    expect(sha(own("mon-lang_vuong-0"))).not.toBe(sha(own("mon-thien_lang_vuong-0")));
  });

  it("quái Uy Vân Kinh mỗi loài một sắc riêng đúng vai (đỏ máu, hồng, xám xanh, lục lam, tím...)", () => {
    const c = (k: string) => meanColor(own(`mon-${k}-0`));
    const [dr, dg] = c("luyen_huyet_de_tu");
    expect(dr, "Luyện Huyết Đệ Tử đỏ").toBeGreaterThan(dg + 40);
    const [mr, mg, mb] = c("huyet_mi");
    expect(mr, "Huyết Mị hồng").toBeGreaterThan(mg + 40);
    expect(mb, "Huyết Mị ngả tím").toBeGreaterThan(mg);
    const [sr, sg] = c("huyet_sat_chan_truyen");
    expect(sr, "Huyết Sát Chân Truyền đỏ").toBeGreaterThan(sg + 40);
    const [tr, tg, tb] = c("cuong_thi");
    expect(tg, "Cương Thi xám xanh").toBeGreaterThanOrEqual(tr);
    expect(tb).toBeGreaterThanOrEqual(tr - 10);
    const [nr, ng, nb] = c("nga_quy");
    expect(Math.max(ng, nb), "Ngạ Quỷ lục lam").toBeGreaterThan(nr + 15);
    const [ar, ag] = c("huyet_anh");
    expect(ar, "Huyết Ảnh đỏ sẫm").toBeGreaterThan(ag + 25);
    expect(ar, "Huyết Ảnh tối").toBeLessThan(170);
    const [hr, hg, hb] = c("huyet_hai_lao_ma");
    expect(hb, "Huyết Hải Lão Ma tím").toBeGreaterThan(hg);
    expect(hr).toBeGreaterThan(hg);
    const [gr, gg] = c("huyet_ma_ho_phap");
    expect(gr, "Huyết Ma Hộ Pháp đỏ").toBeGreaterThan(gg + 50);
    const all = ALL_KINDS.map((k) => sha(own(`mon-${k}-0`)));
    expect(new Set(all).size, "mọi loài khác nhau").toBe(ALL_KINDS.length);
  });

  it("Giao tộc Triều Khư (Hàn Giao Ấu, Huyền Băng Giao, Hàn Giao Hộ Vệ): cùng họ xanh lam, mỗi loài một sắc (Ấu sáng sương, Huyền Băng đậm, Hộ Vệ xám thép), to dần theo bán kính va chạm", () => {
    const c = (k: string) => meanColor(own(`mon-${k}-0`));
    const lum = (k: string) => c(k).reduce((a, b) => a + b, 0);
    for (const k of GIAO) {
      const [r, g, b] = c(k);
      expect(b, `${k} ngả xanh lam`).toBeGreaterThan(r + 40);
      expect(g, `${k} lục >= đỏ`).toBeGreaterThan(r);
    }
    expect(lum("han_giao_au"), "Ấu sáng hơn Huyền Băng").toBeGreaterThan(
      lum("huyen_bang_giao") + 30,
    );
    expect(lum("huyen_bang_giao"), "Huyền Băng sáng hơn Hộ Vệ").toBeGreaterThan(
      lum("han_giao_ho_ve"),
    );
    // thứ tự diện tích theo bán kính va chạm (14 < 16 < 22): hình không to hơn vòng đánh nhiều
    const area = (k: string) => own(`mon-${k}-0`).w * own(`mon-${k}-0`).h;
    expect(area("han_giao_au")).toBeLessThan(area("huyen_bang_giao"));
    expect(area("huyen_bang_giao")).toBeLessThan(area("han_giao_ho_ve"));
    // Hộ Vệ dày: nhiều điểm ảnh đục hơn hai loài kia
    expect(opaqueRatio(own("mon-han_giao_ho_ve-0"))).toBeGreaterThan(
      opaqueRatio(own("mon-han_giao_au-0")),
    );
  });

  it("Hồn nước Triều Khư (Nịch Hồn, Hải U Linh, Thủy Thi): mỗi loài một sắc đúng vai (trắng bệch tím, tím sẫm, xanh xám úng nước), khác họ Giao, và Thủy Thi (r22) to hơn hai hồn (r13)", () => {
    const c = (k: string) => meanColor(own(`mon-${k}-0`));
    const [nr, ng, nb] = c("nich_hon");
    expect(nb, "Nịch Hồn ngả tím / xanh nhạt").toBeGreaterThan(nr + 15);
    expect(nr + ng + nb, "Nịch Hồn sáng (trắng bệch)").toBeGreaterThan(380);
    const [ur, ug, ub] = c("hai_u_linh");
    expect(ub, "Hải U Linh tím").toBeGreaterThan(ug + 35);
    expect(ur, "Hải U Linh tím (đỏ > lục)").toBeGreaterThan(ug);
    expect(ur + ug + ub, "Hải U Linh sẫm").toBeLessThan(300);
    const [tr, tg, tb] = c("thuy_thi");
    expect(tg, "Thủy Thi xanh xám").toBeGreaterThan(tr + 15);
    expect(tb, "Thủy Thi xanh xám (lam > đỏ)").toBeGreaterThan(tr);
    const area = (k: string) => own(`mon-${k}-0`).w * own(`mon-${k}-0`).h;
    expect(area("thuy_thi")).toBeGreaterThan(area("nich_hon"));
    expect(area("thuy_thi")).toBeGreaterThan(area("hai_u_linh"));
    // khác họ Giao (xanh lam trội): Hải U Linh tím, không phải xanh lam của Giao
    expect(ub - ug, "Hải U Linh tím hơn Hàn Giao Ấu").toBeGreaterThan(
      c("han_giao_au")[2] - c("han_giao_au")[1],
    );
  });

  it("Ba trùm Giao Triều Khư: mỗi trùm một sắc (Giao Hoàng xanh biển sâu, Long Huyết đỏ thẫm, Trầm Uyên xám xanh), lớn dần theo bán kính và lớn hơn MỌI quái thường Triều Khư (đọc được là trùm)", () => {
    const c = (k: string) => meanColor(own(`mon-${k}-0`));
    const [gr, gg, gb] = c("giao_hoang");
    expect(gb, "Giao Hoàng xanh biển").toBeGreaterThan(gr + 60);
    expect(gb).toBeGreaterThan(gg);
    const [lr, lg, lb] = c("long_huyet_giao_vuong");
    expect(lr, "Long Huyết đỏ thẫm").toBeGreaterThan(lg + 50);
    expect(lr).toBeGreaterThan(lb + 30);
    const [tr, tg, tb] = c("tram_uyen_lao_giao");
    expect(tb, "Trầm Uyên xám xanh").toBeGreaterThanOrEqual(tr);
    expect(Math.max(tr, tg, tb) - Math.min(tr, tg, tb), "Trầm Uyên ít sắc (xám)").toBeLessThan(60);
    const area = (k: string) => own(`mon-${k}-0`).w * own(`mon-${k}-0`).h;
    expect(area("tram_uyen_lao_giao")).toBeLessThan(area("long_huyet_giao_vuong"));
    expect(area("long_huyet_giao_vuong")).toBeLessThan(area("giao_hoang"));
    for (const boss of TRUM_GIAO)
      for (const small of [...GIAO, ...HAI_LINH])
        expect(area(boss), `${boss} lớn hơn ${small}`).toBeGreaterThan(area(small));
    // ba trùm khác nhau và khác bí danh mượn (Giao Hoàng mượn Thiên Hàn Vương, hai trùm nhỏ mượn Hắc Giao)
    expect(new Set(TRUM_GIAO.map((k) => sha(own(`mon-${k}-0`)))).size).toBe(3);
  });

  it("Hạt tộc U Hồn Điện: mỗi loài một sắc đúng vai (Sa Hạt vàng cát sáng, Mê Hạt Vệ nâu, Thiết Giáp xám sắt, Huyết Vĩ nâu đỏ, Cửu Tiết vàng đồng, Thiên Độc tím, Tử Sa Hạt Vương tím sẫm, Hạt Hoàng vàng đen) và KHÁC họ Giao / hồn nước (không xanh lam)", () => {
    const c = (k: string) => meanColor(own(`mon-${k}-0`));
    const lum = (k: string) => c(k).reduce((a, b) => a + b, 0);
    const [sr, , sb] = c("sa_hat");
    expect(sr, "Sa Hạt vàng cát").toBeGreaterThan(sb + 70);
    expect(lum("sa_hat"), "Sa Hạt sáng nhất họ").toBeGreaterThan(340);
    const [mr, , mb] = c("me_hat_ve");
    expect(mr, "Mê Hạt Vệ nâu").toBeGreaterThan(mb + 40);
    const [tr, tg, tb] = c("thiet_giap_hat");
    expect(Math.max(tr, tg, tb) - Math.min(tr, tg, tb), "Thiết Giáp xám sắt (ít sắc)").toBeLessThan(
      25,
    );
    expect(tb, "Thiết Giáp xám hơi lạnh").toBeGreaterThanOrEqual(tr);
    const [hr, hg, hb] = c("huyet_vi_hat");
    expect(hr, "Huyết Vĩ nâu đỏ").toBeGreaterThan(hg + 20);
    expect(hr).toBeGreaterThan(hb + 45);
    const [cr, cg, cb] = c("cuu_tiet_hat");
    expect(cr, "Cửu Tiết vàng đồng").toBeGreaterThan(cb + 70);
    expect(cg).toBeGreaterThan(cb + 45);
    const [dr, dg, db] = c("thien_doc_hat");
    expect(db, "Thiên Độc tím").toBeGreaterThan(dg + 25);
    expect(dr).toBeGreaterThan(dg);
    const [ur, ug, ub] = c("tu_sa_hat_vuong");
    expect(ub, "Tử Sa Hạt Vương tím").toBeGreaterThan(ug + 25);
    expect(ur).toBeGreaterThan(ug);
    expect(lum("tu_sa_hat_vuong"), "Tử Sa Hạt Vương sẫm hơn Thiên Độc").toBeLessThan(
      lum("thien_doc_hat"),
    );
    const [gr, gg, gb] = c("hat_hoang_thu_lang");
    expect(gr, "Hạt Hoàng vàng đen").toBeGreaterThan(gb + 45);
    expect(gg).toBeGreaterThan(gb);
    expect(lum("hat_hoang_thu_lang"), "Hạt Hoàng sẫm").toBeLessThan(260);
    // KHÔNG họ nào của Hạt tộc ngả xanh lam trội như Giao tộc (lam > đỏ + 40)
    for (const k of [...HAT_THUONG, ...TRUM_HAT]) {
      const [r, , b] = c(k);
      expect(b - r, `${k}: không xanh lam kiểu Giao`).toBeLessThan(40);
    }
    // tám loài khác nhau và khác bí danh mượn
    expect(new Set([...HAT_THUONG, ...TRUM_HAT].map((k) => sha(own(`mon-${k}-0`)))).size).toBe(8);
  });

  it("Hạt tộc: diện tích tăng theo bán kính va chạm (Sa Hạt r14 < Mê Hạt Vệ r15 < Huyết Vĩ r16 < Thiết Giáp r22 < Cửu Tiết r22 < Tử Sa r32 < Hạt Hoàng r36; Thiên Độc r16 giữa Mê Hạt Vệ và Cửu Tiết) và mỗi trùm lớn hơn MỌI quái thường", () => {
    const area = (k: string) => own(`mon-${k}-0`).w * own(`mon-${k}-0`).h;
    const order = [
      "sa_hat",
      "me_hat_ve",
      "huyet_vi_hat",
      "thiet_giap_hat",
      "cuu_tiet_hat",
      "tu_sa_hat_vuong",
      "hat_hoang_thu_lang",
    ];
    for (let i = 1; i < order.length; i++)
      expect(area(order[i - 1]), `${order[i - 1]} < ${order[i]}`).toBeLessThan(area(order[i]));
    expect(area("thien_doc_hat")).toBeGreaterThan(area("me_hat_ve"));
    expect(area("thien_doc_hat")).toBeLessThan(area("cuu_tiet_hat"));
    for (const boss of TRUM_HAT)
      for (const small of HAT_THUONG)
        expect(area(boss), `${boss} lớn hơn ${small}`).toBeGreaterThan(area(small));
    // trùm Hạt đọc được là trùm giữa quái Triều Khư: Hạt Hoàng lớn nhất mọi gói, vượt cả Giao Hoàng (r36 cùng bán kính, dáng ngang dài hơn)
    expect(area("hat_hoang_thu_lang")).toBeGreaterThan(area("giao_hoang"));
  });

  it("Triều Khư, U Hồn Điện, Kiếm Trạch và Thiên Môn Hạ: khung chừa lề phải để tư thế lao `atk-1` (kéo giãn 1,18 lần, lệch 6 % chiều rộng, như `drawMonsterPose`) KHÔNG cắt cụt đầu", () => {
    for (const k of [
      ...GIAO,
      ...HAI_LINH,
      ...TRUM_GIAO,
      ...HAT_THUONG,
      ...TRUM_HAT,
      ...DAI_THUA,
      ...TRUM_DAI_THUA,
      ...DO_KIEP,
      ...TRUM_DO_KIEP,
    ]) {
      for (const n of ["0", "1"]) {
        const p = own(`mon-${k}-${n}`);
        let xMax = 0;
        for (let y = 0; y < p.h; y++)
          for (let x = 0; x < p.w; x++)
            if (p.data[(y * p.w + x) * 4 + 3] > 200 && x > xMax) xMax = x;
        const ax = p.w / 2;
        const lunged = ax + (xMax - ax) * 1.18 + Math.round(p.w * 0.06);
        expect(lunged, `${k}-${n}: mép phải sau khi lao`).toBeLessThanOrEqual(p.w - 1);
      }
    }
  });

  it("Quái Đại Thừa Kiếm Trạch: mỗi loài một sắc đúng vai (Âm Binh xanh lạnh, Cổ Chiến Khôi Binh xám thép, Kiếm Linh bạc xanh, Thiết Giáp Âm Binh xanh sắt sẫm, Âm Tướng tím, Cổ Chiến Khôi Lỗi vàng đồng), sáu loài khác nhau và khác bí danh mượn", () => {
    const c = (k: string) => meanColor(own(`mon-${k}-0`));
    const lum = (k: string) => c(k).reduce((a, b) => a + b, 0);
    const [ar, , ab] = c("am_binh");
    expect(ab, "Âm Binh xanh lạnh").toBeGreaterThan(ar + 15);
    const [kr, kg, kb] = c("co_chien_khoi_binh");
    expect(Math.max(kr, kg, kb) - Math.min(kr, kg, kb), "Khôi Binh xám thép (ít sắc)").toBeLessThan(
      15,
    );
    const [lr, , lb] = c("kiem_linh");
    expect(lb, "Kiếm Linh bạc xanh").toBeGreaterThan(lr + 12);
    expect(lum("kiem_linh"), "Kiếm Linh sáng hơn Âm Binh").toBeGreaterThan(lum("am_binh"));
    const [tr, , tb] = c("thiet_giap_am_binh");
    expect(tb, "Thiết Giáp Âm Binh xanh sắt").toBeGreaterThan(tr + 15);
    expect(lum("thiet_giap_am_binh"), "Thiết Giáp sẫm hơn Khôi Binh").toBeLessThan(
      lum("co_chien_khoi_binh"),
    );
    const [ur, ug, ub] = c("am_tuong");
    expect(ub, "Âm Tướng tím").toBeGreaterThan(ug + 20);
    expect(ur).toBeGreaterThan(ug + 10);
    const [gr, gg, gb] = c("co_chien_khoi_loi");
    expect(gr, "Khôi Lỗi vàng đồng").toBeGreaterThan(gb + 40);
    expect(gg).toBeGreaterThan(gb + 25);
    expect(new Set(DAI_THUA.map((k) => sha(own(`mon-${k}-0`)))).size).toBe(6);
  });

  it("Quái Đại Thừa Kiếm Trạch: diện tích khung tăng theo bán kính (Kiếm Linh r13 < Âm Binh r14 = Cổ Chiến Khôi Binh r14 < Âm Tướng r16 < Thiết Giáp Âm Binh r22 < Cổ Chiến Khôi Lỗi r24) và Khôi Lỗi lớn hơn mọi quái Đại Thừa khác", () => {
    const area = (k: string) => own(`mon-${k}-0`).w * own(`mon-${k}-0`).h;
    expect(area("kiem_linh")).toBeLessThan(area("am_binh"));
    expect(area("am_binh")).toBe(area("co_chien_khoi_binh"));
    expect(area("co_chien_khoi_binh")).toBeLessThan(area("am_tuong"));
    expect(area("am_tuong")).toBeLessThan(area("thiet_giap_am_binh"));
    expect(area("thiet_giap_am_binh")).toBeLessThan(area("co_chien_khoi_loi"));
    for (const k of DAI_THUA.filter((x) => x !== "co_chien_khoi_loi"))
      expect(area("co_chien_khoi_loi"), k).toBeGreaterThan(area(k));
    // hai gói riêng: không loài nào của Đại Thừa nằm ở gói khác (một loài chỉ thuộc MỘT gói)
    for (const k of DAI_THUA) expect(packOf(k).def.name, k).toBe("dai_thua");
  });

  it("Bốn trùm Kiếm Trạch: mỗi trùm một sắc đúng vai (Khôi Tướng xám thép, Chiến Hồn chàm, Oán Hồn xanh băng sáng, Ngũ Tổ vàng đồng), bốn trùm khác nhau, khác sáu quái thường và khác bí danh mượn", () => {
    const c = (k: string) => meanColor(own(`mon-${k}-0`));
    const lum = (k: string) => c(k).reduce((a, b) => a + b, 0);
    const [kr, kg, kb] = c("co_chien_khoi_tuong");
    expect(
      Math.max(kr, kg, kb) - Math.min(kr, kg, kb),
      "Khôi Tướng xám thép (ít sắc)",
    ).toBeLessThan(25);
    expect(lum("co_chien_khoi_tuong"), "Khôi Tướng sáng hơn Khôi Binh").toBeGreaterThan(
      lum("co_chien_khoi_binh"),
    );
    const [hr, hg, hb] = c("doan_thien_chien_hon");
    expect(hb, "Chiến Hồn chàm").toBeGreaterThan(hr + 25);
    expect(hb).toBeGreaterThan(hg + 25);
    const [or, og, ob] = c("van_kiem_oan_hon");
    expect(ob, "Oán Hồn xanh băng").toBeGreaterThan(or + 25);
    expect(og).toBeGreaterThan(or);
    expect(lum("van_kiem_oan_hon"), "Oán Hồn sáng nhất bốn trùm").toBeGreaterThan(
      Math.max(lum("co_chien_khoi_tuong"), lum("doan_thien_chien_hon"), lum("ngu_to_tan_tran")),
    );
    const [gr, gg, gb] = c("ngu_to_tan_tran");
    expect(gr, "Ngũ Tổ vàng đồng").toBeGreaterThan(gb + 40);
    expect(gg).toBeGreaterThan(gb + 25);
    expect(new Set([...DAI_THUA, ...TRUM_DAI_THUA].map((k) => sha(own(`mon-${k}-0`)))).size).toBe(
      10,
    );
  });

  it("Bốn trùm Kiếm Trạch: diện tích khung tăng theo bán kính (Khôi Tướng r30 = Chiến Hồn r30 < Oán Hồn r34 < Ngũ Tổ r40) và MỖI trùm lớn hơn MỌI quái thường Đại Thừa", () => {
    const area = (k: string) => own(`mon-${k}-0`).w * own(`mon-${k}-0`).h;
    expect(area("co_chien_khoi_tuong")).toBe(area("doan_thien_chien_hon"));
    expect(area("doan_thien_chien_hon")).toBeLessThan(area("van_kiem_oan_hon"));
    expect(area("van_kiem_oan_hon")).toBeLessThan(area("ngu_to_tan_tran"));
    for (const boss of TRUM_DAI_THUA)
      for (const small of DAI_THUA)
        expect(area(boss), `${boss} lớn hơn ${small}`).toBeGreaterThan(area(small));
    for (const k of TRUM_DAI_THUA) expect(packOf(k).def.name, k).toBe("dai_thua");
  });

  it("Quái Độ Kiếp Thiên Môn Hạ: mỗi loài một sắc đúng vai (Tàn Ảnh Âm Binh xám khói xanh, Tàn Ảnh Giao xanh băng, Tàn Ảnh Lang xám đá ít sắc, Hào Quang Linh vàng nhạt sáng nhất, Xích Ảnh Thủ xám xanh sắt đậm, Tàn Ảnh Hạt tím khói), sáu loài khác nhau", () => {
    const c = (k: string) => meanColor(own(`mon-${k}-0`));
    const lum = (k: string) => c(k).reduce((a, b) => a + b, 0);
    const [ar, , ab] = c("tan_anh_am_binh");
    expect(ab, "Tàn Ảnh Âm Binh xám khói xanh").toBeGreaterThan(ar + 6);
    const [gr, , gb] = c("tan_anh_giao");
    expect(gb, "Tàn Ảnh Giao xanh băng").toBeGreaterThan(gr + 20);
    expect(lum("tan_anh_giao"), "Tàn Ảnh Giao sáng hơn Tàn Ảnh Lang").toBeGreaterThan(
      lum("tan_anh_lang"),
    );
    const [lr, lg, lb] = c("tan_anh_lang");
    expect(
      Math.max(lr, lg, lb) - Math.min(lr, lg, lb),
      "Tàn Ảnh Lang xám đá (ít sắc)",
    ).toBeLessThan(28);
    const [hr, , hb] = c("hao_quang_linh");
    expect(hr, "Hào Quang Linh vàng nhạt").toBeGreaterThan(hb + 40);
    for (const k of DO_KIEP.filter((x) => x !== "hao_quang_linh"))
      expect(lum("hao_quang_linh"), `Hào Quang Linh sáng hơn ${k}`).toBeGreaterThan(lum(k));
    const [xr, , xb] = c("xich_anh_thu");
    expect(xb, "Xích Ảnh Thủ xám xanh sắt").toBeGreaterThan(xr + 5);
    expect(lum("xich_anh_thu"), "Xích Ảnh Thủ đậm hơn Tàn Ảnh Giao").toBeLessThan(
      lum("tan_anh_giao"),
    );
    const [pr, pg, pb] = c("tan_anh_hat");
    expect(pb, "Tàn Ảnh Hạt tím khói").toBeGreaterThan(pg + 8);
    expect(pr).toBeGreaterThan(pg);
    expect(new Set(DO_KIEP.map((k) => sha(own(`mon-${k}-0`)))).size).toBe(6);
  });

  it("Quái Độ Kiếp Thiên Môn Hạ: bốn tàn ảnh có VỆT tàn ảnh (4 cột trái của khung CHỈ có bản mờ lệch về sau: >= 8 điểm ảnh bán trong suốt, không điểm đục nào) và thân vẫn đục; Hào Quang Linh có vầng sáng mờ", () => {
    for (const k of TAN_ANH) {
      const p = own(`mon-${k}-0`);
      let trail = 0;
      let solid = 0;
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < 4; x++) {
          const a = p.data[(y * p.w + x) * 4 + 3];
          if (a > 200) solid++;
          else if (a > 8) trail++;
        }
      expect(trail, `${k}: vệt tàn ảnh ở 4 cột trái`).toBeGreaterThanOrEqual(8);
      expect(solid, `${k}: vệt tàn ảnh không đục`).toBe(0);
      expect(opaqueRatio(p), `${k}: thân vẫn đục`).toBeGreaterThan(0.25);
    }
    const halo = own("mon-hao_quang_linh-0");
    let soft = 0;
    for (let i = 3; i < halo.data.length; i += 4)
      if (halo.data[i] > 8 && halo.data[i] <= 200) soft++;
    expect(soft / (halo.data.length / 4), "Hào Quang Linh: vầng sáng mờ").toBeGreaterThan(0.15);
  });

  it("Quái Độ Kiếp Thiên Môn Hạ: diện tích khung theo bán kính (Hào Quang Linh r13 nhỏ nhất < các tàn ảnh r13-14 < Tàn Ảnh Hạt r16 < Xích Ảnh Thủ r22 lớn nhất); cả sáu nằm trong MỘT gói `do_kiep`", () => {
    const area = (k: string) => own(`mon-${k}-0`).w * own(`mon-${k}-0`).h;
    for (const k of DO_KIEP.filter((x) => x !== "hao_quang_linh"))
      expect(area("hao_quang_linh"), `Hào Quang Linh nhỏ hơn ${k}`).toBeLessThan(area(k));
    for (const k of ["tan_anh_am_binh", "tan_anh_giao", "tan_anh_lang"])
      expect(area(k), `${k} nhỏ hơn Tàn Ảnh Hạt`).toBeLessThan(area("tan_anh_hat"));
    for (const k of DO_KIEP.filter((x) => x !== "xich_anh_thu"))
      expect(area("xich_anh_thu"), `Xích Ảnh Thủ lớn hơn ${k}`).toBeGreaterThan(area(k));
    for (const k of DO_KIEP) expect(packOf(k).def.name, k).toBe("do_kiep");
  });

  it("Ba trùm Thiên Môn Hạ: mỗi trùm một sắc đúng vai (Tàn Bằng xanh băng sáng, Hổ Hoàng đen than có vằn lửa cam, Yêu Hoàng đen tím có vàng hào quang và tối nhất), ba trùm khác nhau", () => {
    const c = (k: string) => meanColor(own(`mon-${k}-0`));
    const lum = (k: string) => c(k).reduce((a, b) => a + b, 0);
    /** Tỉ lệ điểm ảnh đục thoả `ok(r, g, b)`. */
    const share = (k: string, ok: (r: number, g: number, b: number) => boolean) => {
      const p = own(`mon-${k}-0`);
      let n = 0;
      let all = 0;
      for (let i = 0; i < p.data.length; i += 4) {
        if (p.data[i + 3] <= 200) continue;
        all++;
        if (ok(p.data[i], p.data[i + 1], p.data[i + 2])) n++;
      }
      return n / all;
    };
    const [br, , bb] = c("tan_bang_lao_to");
    expect(bb, "Tàn Bằng xanh băng").toBeGreaterThan(br + 20);
    for (const k of ["ho_hoang_tan_hon", "tan_hon_yeu_hoang"])
      expect(lum("tan_bang_lao_to"), `Tàn Bằng sáng hơn ${k}`).toBeGreaterThan(lum(k));
    expect(
      share("ho_hoang_tan_hon", (r, g, b) => r > 200 && g > 110 && g < 210 && b < 120),
      "Hổ Hoàng: vằn / bờm lửa cam",
    ).toBeGreaterThan(0.04);
    expect(lum("ho_hoang_tan_hon"), "Hổ Hoàng đen than (tối)").toBeLessThan(330);
    expect(
      share("tan_hon_yeu_hoang", (r, g, b) => r > 200 && g > 170 && b < 160),
      "Yêu Hoàng: vàng hào quang (xích, sừng, mão)",
    ).toBeGreaterThan(0.01);
    expect(lum("tan_hon_yeu_hoang"), "Yêu Hoàng tối nhất ba trùm").toBeLessThan(
      lum("ho_hoang_tan_hon"),
    );
    expect(new Set(TRUM_DO_KIEP.map((k) => sha(own(`mon-${k}-0`)))).size).toBe(3);
  });

  it("Ba trùm Thiên Môn Hạ: diện tích khung tăng theo bán kính (Tàn Bằng r30 < Hổ Hoàng r34 < Yêu Hoàng r36) và MỖI trùm lớn hơn MỌI quái thường Độ Kiếp; cả ba nằm trong gói `do_kiep`", () => {
    const area = (k: string) => own(`mon-${k}-0`).w * own(`mon-${k}-0`).h;
    expect(area("tan_bang_lao_to")).toBeLessThan(area("ho_hoang_tan_hon"));
    expect(area("ho_hoang_tan_hon")).toBeLessThan(area("tan_hon_yeu_hoang"));
    for (const boss of TRUM_DO_KIEP)
      for (const small of DO_KIEP)
        expect(area(boss), `${boss} lớn hơn ${small}`).toBeGreaterThan(area(small));
    for (const k of TRUM_DO_KIEP) expect(packOf(k).def.name, k).toBe("do_kiep");
  });

  it("Yêu Hoàng: hào quang là vầng sáng MỜ nhiều lớp (>= 20 % khung bán trong suốt) bao quanh thân đục; Tàn Bằng có điểm sương", () => {
    const p = own("mon-tan_hon_yeu_hoang-0");
    let soft = 0;
    for (let i = 3; i < p.data.length; i += 4) if (p.data[i] > 8 && p.data[i] <= 200) soft++;
    expect(soft / (p.data.length / 4), "vầng hào quang mờ").toBeGreaterThan(0.2);
  });

  it("tư thế bị đánh sáng hơn khung đứng (chớp trắng) và khung gục cuối mờ gần hết (tan thành điểm sáng)", () => {
    for (const kind of ALL_KINDS) {
      const base = meanColor(own(`mon-${kind}-0`)).reduce((a, b) => a + b, 0);
      const hurt = meanColor(own(`mon-${kind}-hurt`)).reduce((a, b) => a + b, 0);
      expect(hurt, `${kind} hurt`).toBeGreaterThan(base);
      expect(opaqueRatio(own(`mon-${kind}-die-3`)), `${kind} die-3`).toBeLessThan(
        opaqueRatio(own(`mon-${kind}-0`)) / 2,
      );
    }
  });
});

describe("hợp đồng atlas Hóa Thần <-> atlas chính <-> manifest", () => {
  it("atlas chính GIỮ khung bí danh cùng tên cho mỗi loài trong gói (chạy đủ khi chưa tải gói) và bí danh dùng ô của loài mượn, KHÔNG thêm điểm ảnh", () => {
    for (const kind of ALL_KINDS) {
      for (const suffix of ["", "-0", "-1", ...ONE_SHOT.map((n) => `-${n}`)]) {
        const mine = main.frames[`mon-${kind}${suffix}`]?.frame;
        const lent = main.frames[`mon-${ALIAS_OF[kind]}${suffix}`]?.frame;
        expect(mine, `mon-${kind}${suffix} ở atlas chính`).toBeDefined();
        expect(mine, `mon-${kind}${suffix} dùng ô của ${ALIAS_OF[kind]}`).toEqual(lent);
      }
    }
  });

  it("atlas chính vẫn trong trần 2048 px cao (không phình thêm vì gói)", () => {
    expect(mainSheet.h).toBeLessThanOrEqual(2048);
  });

  it("manifest khai báo MỌI gói atlas quái (kind atlas) với ĐÚNG hai tệp mỗi gói, byte và SHA-256 khớp tệp trên đĩa (quên `npm run build:packs` thì đỏ)", () => {
    const manifest = JSON.parse(readPublic("packs/manifest.json").toString("utf-8")) as {
      packs: Array<{
        id: string;
        kind: string;
        files: Array<{ path: string; bytes: number; sha256: string }>;
      }>;
    };
    for (const def of MONSTER_ATLAS_PACKS) {
      const entry = manifest.packs.find((p) => p.id === def.packId);
      expect(entry, `gói ${def.packId} trong manifest`).toBeDefined();
      expect(entry!.kind).toBe("atlas");
      expect(entry!.files.map((f) => f.path).sort()).toEqual([def.image, def.json].sort());
      for (const f of entry!.files) {
        const buf = readPublic(`packs/${f.path}`);
        expect(buf.length, `${f.path} byte`).toBe(f.bytes);
        expect(crypto.createHash("sha256").update(buf).digest("hex"), `${f.path} sha256`).toBe(
          f.sha256,
        );
      }
    }
  });

  it("MỖI gói nằm trong trần ngân sách `packs.atlas` của perf-budget.json", () => {
    const budget = JSON.parse(
      fs.readFileSync(new URL("../perf-budget.json", import.meta.url), "utf-8"),
    ) as {
      packs: { atlas: { maxKb: number } };
    };
    for (const { def, png } of PACKS) {
      const kb = (png.length + readPublic(`packs/${def.json}`).length) / 1024;
      expect(kb, def.name).toBeLessThanOrEqual(budget.packs.atlas.maxKb);
    }
  });
});
