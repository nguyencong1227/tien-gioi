// HIỆU ỨNG CHIÊU TRÙM vẽ riêng (#2894, mục 100.4): mã `CT-xx` ở `client/scripts/hieu-ung/ct-*.mjs`, chỉ lên trang duyệt.
// Kiểm: khớp bản sinh, trỏ đúng chiêu CÓ THẬT ở `BOSSES`, KHÔNG vẽ ra ngoài tầm thật của `shape`, không che kín người đứng trong vùng,
// không dùng chung hình, và nét nhận dạng TỪNG chiêu.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { BOSSES, MONSTER_BY_ID } from "@tien-gioi/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

type BossSkill = (typeof BOSSES)[number]["abilities"][number];
interface Khung {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}
interface The {
  boss: string;
  chieu: string;
  w: number;
  h: number;
  so_khung: number;
  neo: [number, number];
  ten: string;
  chu_thich: string;
  pha?: { lap: [number, number] };
  bam?: boolean;
  /** Số khung vận đòn đầu tờ: khung số `van` rơi đúng lúc nổ (mục 139). */
  van?: number;
  /** Hình vẽ thu nhỏ mấy lần so với tầm thật (chiêu tầm quá lớn: 2). */
  ti_le?: number;
  ve: (k: number) => Khung;
  /** Phương án U (bản vẽ lại): thiếu trường nào thì theo T. `nghieng` = đầu nhìn nghiêng, đòn sang trái phải lật dọc. */
  u?: Partial<The> & { ten: string; nghieng?: boolean };
}
const url = (p: string) => new URL(p, import.meta.url);
const { CT_RIENG } = (await import(/* @vite-ignore */ url("../scripts/hieu-ung/ct.mjs").href)) as {
  CT_RIENG: Record<string, The>;
};
const { decodePNG } = (await import(
  /* @vite-ignore */ url("../scripts/avatar/surface.mjs").href
)) as { decodePNG: (b: Buffer) => { w: number; h: number; data: Uint8Array } };
const MA = Object.keys(CT_RIENG);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));
/** Phương án U kiểm vùng trúng như T: mã giả `CT-06 U` trỏ tới bản U. */
const MA_U = MA.filter((ma) => CT_RIENG[ma]!.u).map((ma) => `${ma} U`);
/** Chiêu vẽ lại theo chuẩn mục 139 (có nhịp vận `van`); còn lại là năm chiêu rồng / rắn của mục 115.4. */
const MA_139 = MA_U.filter((m) => CT_RIENG[m.slice(0, -2)]!.u!.van);
const MA_RONG = MA_U.filter((m) => !MA_139.includes(m));
for (const m of MA_U) {
  const v = CT_RIENG[m.slice(0, -2)]!;
  CT_RIENG[m] = { ...v, ...v.u };
}

const nho = new Map<string, Khung>();
const khung = (ma: string, k: number) => {
  const key = `${ma}/${k}`;
  if (!nho.has(key)) nho.set(key, CT_RIENG[ma]!.ve(k));
  return nho.get(key)!;
};
const moi = (ma: string) => Array.from({ length: CT_RIENG[ma]!.so_khung }, (_, k) => khung(ma, k));
type Loc = (c: readonly [number, number, number], a: number, x: number, y: number) => boolean;
/** Các điểm thoả `f([đỏ, lục, lam], alpha, x, y)`. */
function loc(p: Khung, f: Loc) {
  const ra: [number, number][] = [];
  for (let i = 0, j = 0; i < p.data.length; i += 4, j++) {
    const a = p.data[i + 3]!;
    const [x, y] = [j % p.w, Math.floor(j / p.w)];
    if (a && f([p.data[i]!, p.data[i + 1]!, p.data[i + 2]!], a, x, y)) ra.push([x, y]);
  }
  return ra;
}
const dem = (p: Khung, f: Loc) => loc(p, f).length;
const tb = (ds: number[]) => ds.reduce((a, b) => a + b, 0) / ds.length;

/** Tâm các cụm điểm dính nhau (8 hướng) có ít nhất `it` điểm. */
const cum = (P: [number, number][], it: number) => {
  const con = new Set(P.map(([x, y]) => y * 1000 + x));
  const ra: [number, number][] = [];
  for (const dau of [...con]) {
    if (!con.delete(dau)) continue;
    const q = [dau];
    for (const o of q)
      for (const d of [1, -1, 1000, -1000, 1001, 999, -1001, -999])
        if (con.delete(o + d)) q.push(o + d);
    if (q.length >= it)
      ra.push([tb(q.map((o) => o % 1000)), tb(q.map((o) => Math.floor(o / 1000)))]);
  }
  return ra;
};
/** Đúng một màu, đặc hẳn (không bị pha khi chồng lớp). */
const mau =
  (...c: number[]): Loc =>
  ([r, g, b], a) =>
    a > 252 && c.includes((r << 16) | (g << 8) | b);
const xaTam =
  (n: number) =>
  ([x, y]: [number, number]) =>
    Math.hypot(x + 0.5 - n, y + 0.5 - n);
const lech = (ma: string, a: number, b: number) => {
  const [p, q] = [khung(ma, a), khung(ma, b)];
  let n = 0;
  for (let i = 0; i < p.data.length; i++) n += Math.abs(p.data[i]! - q.data[i]!);
  return n;
};
/** Vòng lặp khung 2-5 nối êm: bước 5 -> 2 cỡ bằng các bước khác, không giật cũng không đứng. */
const lapKin = (ma: string, dau = 2) => {
  const cuoi = dau + 3;
  expect(CT_RIENG[ma]!.pha).toEqual({ lap: [dau, cuoi] });
  const d = [0, 1, 2].map((i) => lech(ma, dau + i, dau + i + 1));
  expect(lech(ma, cuoi, dau)).toBeLessThan(1.3 * Math.max(...d));
  expect(lech(ma, cuoi, dau)).toBeGreaterThan(0.6 * Math.min(...d));
};

/** Số quãng liền nhau thoả `f` khi đi dọc các điểm `P`. */
const quang = (f: Khung, P: [number, number][], g: Loc) => {
  let [n, truoc] = [0, false];
  for (const [px, py] of P) {
    const [x, y] = [Math.floor(px), Math.floor(py)];
    const i = (y * f.w + x) * 4;
    const nay = g([f.data[i]!, f.data[i + 1]!, f.data[i + 2]!], f.data[i + 3]!, x, y);
    if (nay && !truoc) n++;
    truoc = nay;
  }
  return n;
};
const day = (n: number, f: (i: number) => [number, number]) =>
  Array.from({ length: n }, (_, i) => f(i));

/**
 * Chiêu của năm trùm Mê Hạt Hoang vẽ TRƯỚC khi có dữ liệu (#3683): hình theo bảng `id` + `shape` ở #3746. Có trong `BOSSES` rồi thì lấy ở đó
 * và phải gỡ khỏi đây (test bên dưới đỏ nếu quên).
 */
const CHO_BOSSES: Record<
  string,
  { ten: string; chieu: Record<string, Pick<BossSkill, "name" | "shape">> }
> = {
  song_vi_cot_hat: {
    ten: "Song Vĩ Cốt Hạt",
    chieu: {
      doc_vi_cham: { name: "Độc Vĩ Châm", shape: { t: "line", len: 320, w: 80 } },
      cot_kim: { name: "Cốt Kìm Giảo Sát", shape: { t: "cone", r: 140, arc: Math.PI / 2 } },
      giao_cham: {
        name: "Song Độc Giao Châm",
        shape: { t: "rain", r: 55, count: 6, spreadPx: 200, gapMs: 300 },
      },
    },
  },
  luu_sa_nghi_su: {
    ten: "Lưu Sa Nghĩ Sư",
    chieu: {
      hat_sa: { name: "Cuồng Sa Mê Nhãn", shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 } },
      don_sa: { name: "Độn Sa Phục Kích", shape: { t: "blink", landR: 90 } },
      luu_sa: { name: "Lưu Sa Phễu", shape: { t: "pull", r: 220, pullPx: 40, blastR: 80 } },
    },
  },
  thoi_nhat_giap_trung: {
    ten: "Thôi Nhật Giáp Trùng",
    chieu: {
      lan_cau: { name: "Thôi Nhật Lăn Cầu", shape: { t: "charge", len: 400, w: 100 } },
      toai_gach: { name: "Phế Gạch Phi Tán", shape: { t: "ring", r0: 70, r: 230 } },
      toai_dia: { name: "Nhật Luân Toái Địa", shape: { t: "circleAt", at: "self", r: 130 } },
      sa_giap: { name: "Sa Giáp Hộ Thân", shape: { t: "buff", dmgTakenMult: 0.6, ms: 4000 } },
    },
  },
  doc_hoa_tien_chuong: {
    ten: "Độc Hoa Tiên Chưởng",
    chieu: {
      tien_chuong: {
        name: "Tiên Chưởng Loạn Kích",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
      },
      doc_phan: { name: "Độc Hoa Phấn Vụ", shape: { t: "pool", r: 85, ttlMs: 6000, tickMs: 1000 } },
      van_cham: { name: "Vạn Châm Độc Hoa", shape: { t: "ring", r0: 60, r: 220 } },
      tich_thuy: { name: "Tích Thuỷ Hồi Sinh", shape: { t: "heal", pct: 0.1, interruptPct: 0.05 } },
    },
  },
  me_hat_te_tu: {
    ten: "Mê Hạt Tế Tư",
    chieu: {
      phap_truong: { name: "Trấn Mộ Pháp Trượng", shape: { t: "circleAt", at: "target", r: 90 } },
      doc_vi_cham: { name: "Độc Vĩ Châm", shape: { t: "cone", r: 160, arc: (2 * Math.PI) / 3 } },
      chuong_hon: { name: "Chuông Chiêu Hồn", shape: { t: "ring", r0: 70, r: 250 } },
      trieu_bai: { name: "Vạn Hạt Triều Bái", shape: { t: "line", len: 460, w: 120 } },
      sa_giap: { name: "Sa Giáp Hộ Thân", shape: { t: "buff", dmgTakenMult: 0.6, ms: 4000 } },
    },
  },
};
const chieuCua = (ma: string): Pick<BossSkill, "name" | "shape"> => {
  const v = CT_RIENG[ma]!;
  const cho = CHO_BOSSES[v.boss]?.chieu[v.chieu];
  if (cho) return cho;
  const a = BOSSES.find((b) => b.kind === v.boss)!.abilities.find((c) => c.id === v.chieu);
  if (!a) throw new Error(`${ma}: không có chiêu ${v.boss}/${v.chieu}`);
  return a;
};
/** Điểm (dx, dy) tính từ neo có nằm trong vùng trúng thật không; `null` = chiêu không có vùng (gọi quái con). */
function trongVung(s: BossSkill["shape"], dx: number, dy: number): boolean | null {
  const r = Math.hypot(dx, dy);
  switch (s.t) {
    case "cone":
      return r <= s.r && Math.abs(Math.atan2(dy, dx)) <= s.arc / 2 + 1e-6;
    case "pool":
      return r <= s.r;
    case "charge":
      // hình đi theo trùm: đường lao rộng `w`, đầu tròn; phía sau tối đa hết chiều dài đường lao
      return Math.abs(dy) <= s.w / 2 && dx >= -s.len && (dx <= 0 || r <= s.w / 2);
    case "line":
      return Math.abs(dy) <= s.w / 2 && dx >= -s.w / 2 && dx <= s.len + s.w / 2;
    case "pull":
    case "circleAt":
    case "rain":
      return r <= s.r;
    case "blink":
      return r <= s.landR;
    case "ring":
      return r >= s.r0 && r <= s.r;
    default:
      return null;
  }
}
/** Tầm (px thật) để so độ lấp: nửa bề rộng đường, hoặc bán kính. */
function tamCua(s: BossSkill["shape"]) {
  if (s.t === "charge" || s.t === "line") return s.w / 2;
  if (s.t === "blink") return s.landR;
  return (s as { r: number }).r;
}

describe("hiệu ứng chiêu trùm: khung chung", () => {
  let out: string;
  beforeAll(async () => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ct-"));
    await promisify(execFile)(process.execPath, [
      fileURLToPath(url("../scripts/hieu-ung/gen-ct.mjs")),
      "--tu-lam",
      out,
    ]);
    // cắt khung từ tờ vừa sinh (cùng mã nguồn) thay vì vẽ lại lần hai; nhường luồng để vitest không hết giờ báo cáo
    for (const ma of MA) {
      const v = CT_RIENG[ma]!;
      const t = decodePNG(fs.readFileSync(path.join(out, ma, "T.png")));
      for (let k = 0; k < v.so_khung; k++) {
        const data = new Uint8ClampedArray(v.w * v.h * 4);
        for (let y = 0; y < v.h; y++) {
          const o = (y * t.w + k * v.w) * 4;
          data.set(t.data.subarray(o, o + v.w * 4), y * v.w * 4);
        }
        nho.set(`${ma}/${k}`, { w: v.w, h: v.h, data });
      }
      await new Promise((xong) => setImmediate(xong));
    }
  }, 180_000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it("mã liền số từ CT-01, mỗi mã một chiêu và một hàm vẽ; mã đã giao không đổi nghĩa", () => {
    expect(MA).toEqual(MA.map((_, i) => `CT-${String(i + 1).padStart(2, "0")}`));
    const chieu = MA.map((m) => `${CT_RIENG[m]!.boss}/${CT_RIENG[m]!.chieu}`);
    expect(new Set(chieu).size).toBe(MA.length);
    expect(new Set(MA.map((m) => CT_RIENG[m]!.ve)).size).toBe(MA.length);
    // lô sau chỉ được NỐI thêm vào cuối danh sách này
    expect(chieu).toEqual([
      "mang/quat_duoi",
      "mang/phun_doc",
      "mang/cuon_minh",
      "mang/goi_ran_con",
      "thanh_xa/quat_duoi",
      "thanh_xa/xau_xa",
      "hac_giao/song_nuoc",
      "hac_giao/vuc_xoay",
      "hac_giao/vay_giap",
      "yeu_vuong/vong_no",
      "yeu_vuong/truy_kich",
      "yeu_vuong/chop_den",
      "thien_han_vuong/dap_dat",
      "thien_han_vuong/doi_lao",
      "thien_han_vuong/mua_bang",
      "thien_han_vuong/vung_bang",
      "thien_han_vuong/han_khi",
      "thien_han_vuong/goi_han_lang",
      "yeu_vuong/phan_than",
      "u_hung_vuong/ham_son_trong_chuong",
      "u_hung_vuong/dap_dat_trung",
      "u_hung_vuong/thiet_bi_ho_the",
      "u_hung_vuong/yeu_huyet_tai_sinh",
      "u_hung_vuong/goi_hung",
      "lang_vuong/xe_nat",
      "lang_vuong/lao_toi",
      "lang_vuong/tieng_hu",
      "thien_lang_vuong/xe_nat",
      "thien_lang_vuong/phe_nguyet",
      "thien_lang_vuong/lang_khieu",
      "thien_lang_vuong/vung_huyet",
      "thien_lang_vuong/mua_vuot",
      "thien_lang_vuong/goi_ngan_nguyet",
      "thien_lang_vuong/yeu_huyet_tai_sinh",
      "huyet_hai_lao_ma/doat_menh",
      "huyet_hai_lao_ma/than_thuc",
      "huyet_hai_lao_ma/huyet_te",
      "huyet_hai_lao_ma/huyet_te_hoi",
      "huyet_ma_ho_phap/phe_huyet_trao",
      "huyet_ma_ho_phap/lao_toi",
      "huyet_ma_ho_phap/doat_menh",
      "huyet_ma_ho_phap/huyet_tri",
      "huyet_ma_ho_phap/huyet_vu",
      "huyet_ma_ho_phap/goi_nga_quy",
      "tram_uyen_lao_giao/manh_phac",
      "tram_uyen_lao_giao/tho_tuc",
      "tram_uyen_lao_giao/han_trieu",
      "tram_uyen_lao_giao/long_ngam",
      "long_huyet_giao_vuong/han_trieu",
      "long_huyet_giao_vuong/long_tuc",
      "long_huyet_giao_vuong/long_ngam",
      "long_huyet_giao_vuong/yeu_huyet_tai_sinh",
      "giao_hoang/han_trieu",
      "giao_hoang/long_tuc",
      "giao_hoang/long_ngam",
      "giao_hoang/co_lan_ho_the",
      "tu_sa_hat_vuong/doc_vi_cham",
      "tu_sa_hat_vuong/van_doc",
      "tu_sa_hat_vuong/phong_bao",
      "hat_hoang_thu_lang/doc_vi_cham",
      "hat_hoang_thu_lang/phong_lang",
      "hat_hoang_thu_lang/phong_bao",
      "hat_hoang_thu_lang/sa_giap",
      "co_chien_khoi_tuong/co_chien_tram",
      "co_chien_khoi_tuong/pha_quan_kich",
      "co_chien_khoi_tuong/lien_quan_tran",
      "doan_thien_chien_hon/am_sat_tram",
      "doan_thien_chien_hon/chien_ky_quyen_van",
      "doan_thien_chien_hon/doan_thien_nhat_kich",
      "doan_thien_chien_hon/u_minh_tran_hon",
      "van_kiem_oan_hon/kiem_khi_tung_hoanh",
      "van_kiem_oan_hon/van_kiem_quy_tong",
      "van_kiem_oan_hon/oan_niem_trien_than",
      "van_kiem_oan_hon/van_kiem_tang_hon",
      "ngu_to_tan_tran/co_chien_tram",
      "ngu_to_tan_tran/lien_quan_tran",
      "ngu_to_tan_tran/ngu_loi",
      "ngu_to_tan_tran/ngu_hanh_phong_an",
      "ngu_to_tan_tran/than_giap_ngu_to",
      "tan_bang_lao_to/phu_dieu",
      "tan_bang_lao_to/bang_tuyet_vu",
      "tan_bang_lao_to/bang_phong_nhan",
      "tan_bang_lao_to/han_vu_tien",
      "tan_bang_lao_to/yeu_huyet_tai_sinh",
      "ho_hoang_tan_hon/bach_ho_liet_sat",
      "ho_hoang_tan_hon/minh_hoa_phan_hon",
      "ho_hoang_tan_hon/ho_uy_ap",
      "ho_hoang_tan_hon/thon_hon_bo_than",
      "tan_hon_yeu_hoang/yeu_hoang_lam_the",
      "tan_hon_yeu_hoang/thien_mon_ap_dinh",
      "tan_hon_yeu_hoang/hon_ho_hoang",
      "tan_hon_yeu_hoang/hon_bang_lao_to",
      "tan_hon_yeu_hoang/yeu_hoang_tu_hon",
      "ngoc_dien_ho_co/huyen_anh",
      "ngoc_dien_ho_co/mi_thuat",
      "ngoc_dien_ho_co/hoa_hinh",
      "van_tuong_ho_vuong/huyen_anh",
      "van_tuong_ho_vuong/mi_thuat",
      "van_tuong_ho_vuong/hoa_hinh",
      "van_tuong_ho_vuong/chan_than_goi",
      "van_tuong_ho_vuong/yeu_huyet",
      "huyen_lan_xa_quan/xa_siet",
      "huyen_lan_xa_quan/xa_doc_vu",
      "huyen_lan_xa_quan/xa_kim_than",
      "bach_mieu_xa_vuong/xa_siet",
      "bach_mieu_xa_vuong/xa_doc_vu",
      "bach_mieu_xa_vuong/xa_kim_than",
      "bach_mieu_xa_vuong/xa_loi_xac",
      "vien_lao_to/manh_phac",
      "vien_lao_to/son_ha",
      "vien_lao_to/yeu_hong",
      "thinh_phap_vien_vuong/phuc_ma",
      "thinh_phap_vien_vuong/kim_than",
      "thinh_phap_vien_vuong/tam_vien",
      "thinh_phap_vien_vuong/phach_chuong",
      "thinh_phap_vien_vuong/tai_sinh",
      "thinh_phap_vien_vuong/goi_con",
      "bach_sat_ho_vuong/phac_sat",
      "bach_sat_ho_vuong/liet_sat",
      "bach_sat_ho_vuong/ho_khieu",
      "bach_sat_ho_vuong/ho_uy",
      "bach_sat_ho_vuong/yeu_huyet_tai_sinh",
      "bach_sat_ho_vuong/goi_bay_ho",
      "ngu_nhan_thong_linh/manh_phac",
      "ngu_nhan_thong_linh/yeu_hong",
      "ngu_nhan_thong_linh/cam_neo",
      "tran_uyen_giao/tho_tuc",
      "tran_uyen_giao/han_trieu",
      "tran_uyen_giao/long_ngam",
      "tran_uyen_giao/nhat_van",
      "hai_ca_ngu_co/me_hon",
      "hai_ca_ngu_co/tho_tuc",
      "hai_ca_ngu_co/dam_sen",
      "phuc_hai_giao/han_trieu",
      "phuc_hai_giao/long_tuc",
      "phuc_hai_giao/long_ngam",
      "phuc_hai_giao/co_lan",
      "phuc_hai_giao/bang_lan",
      "giao_thu_mo/huc_mo",
      "giao_thu_mo/tho_tuc",
      "giao_thu_mo/long_ngam",
      "giao_thu_mo/long_cot",
      "song_vi_cot_hat/doc_vi_cham",
      "song_vi_cot_hat/cot_kim",
      "song_vi_cot_hat/giao_cham",
      "luu_sa_nghi_su/hat_sa",
      "luu_sa_nghi_su/don_sa",
      "luu_sa_nghi_su/luu_sa",
      "thoi_nhat_giap_trung/lan_cau",
      "thoi_nhat_giap_trung/toai_gach",
      "thoi_nhat_giap_trung/toai_dia",
      "thoi_nhat_giap_trung/sa_giap",
      "doc_hoa_tien_chuong/tien_chuong",
      "doc_hoa_tien_chuong/doc_phan",
      "doc_hoa_tien_chuong/van_cham",
      "doc_hoa_tien_chuong/tich_thuy",
      "me_hat_te_tu/phap_truong",
      "me_hat_te_tu/doc_vi_cham",
      "me_hat_te_tu/chuong_hon",
      "me_hat_te_tu/trieu_bai",
      "me_hat_te_tu/sa_giap",
    ]);
  });

  it("trùm vẽ trước dữ liệu: vào `BOSSES` rồi thì gỡ khỏi `CHO_BOSSES` để kiểm theo tầm đòn thật", () => {
    expect(BOSSES.map((b) => b.kind).filter((k) => k in CHO_BOSSES)).toEqual([]);
  });

  it("chiêu mới từ CT-143 theo chuẩn mục 139: khung vận nhẹ hơn hẳn đỉnh, đỉnh từ lúc nổ trở đi", () => {
    for (const ma of MA.slice(142)) {
      const v = CT_RIENG[ma]!;
      if (["buff", "heal", "charge"].includes(chieuCua(ma).shape.t)) continue;
      expect(v.van, ma).toBeGreaterThan(0);
      const nang = moi(ma).map((f) => dem(f, (_c, q) => q > 120));
      const dinh = Math.max(...nang);
      for (let k = 0; k < v.van!; k++) expect(nang[k]! / dinh, `${ma} khung vận ${k}`).toBeLessThan(0.5); // prettier-ignore
      expect(nang.indexOf(dinh), ma).toBeGreaterThanOrEqual(v.van!);
    }
  });

  it.each(MA)("%s: T.png + manifest khớp bản sinh, tên đúng chiêu trùm thật, đủ nhẹ", (ma) => {
    const v = CT_RIENG[ma]!;
    const a = fs.readFileSync(path.join(out, ma, "T.png"));
    expect(a.equals(fs.readFileSync(path.join(REPO, ma, "T.png")))).toBe(true);
    expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([v.w * v.so_khung, v.h]);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    const c = chieuCua(ma);
    const trum =
      MONSTER_BY_ID[v.boss as keyof typeof MONSTER_BY_ID]?.name ?? CHO_BOSSES[v.boss]?.ten;
    const ten = `${trum}: ${c.name} (${c.shape.t})`;
    expect(doc(out)).toMatchObject({ doi_tuong: ten, nhom: "HU" });
    expect(v.chu_thich.startsWith(`${ten}: VẼ RIÊNG`)).toBe(true);
    expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    // vẽ 1:1 với tầm trùm nên trần cao hơn chiêu người chơi (0,8 MB), nhưng vẫn có trần
    // chiêu tầm lớn vẽ nửa cỡ (`ti_le: 2`) thì trần 1,35 MB; tầm vừa phải vẽ đúng 1:1
    // vòng tròn từ 120 px trở lên cũng vẽ nửa cỡ: đúng 1:1 thì trần 1 MB chỉ còn ba khung, không đủ ba nhịp
    const lon =
      (c.shape.t === "line" ? c.shape.len / 2 : (tamCua(c.shape) ?? 0)) >=
      (c.shape.t === "circleAt" ? 120 : 180);
    expect(v.ti_le ?? 1).toBe(lon ? 2 : 1);
    expect(v.w * v.h * v.so_khung * 4).toBeLessThanOrEqual(lon ? 1_350_000 : 1_000_000);
    expect(v.w * v.so_khung).toBeLessThanOrEqual(2048);
    expect(a.length).toBeLessThanOrEqual(64 * 1024);
    expect(v.bam ?? false).toBe(c.shape.t === "charge" || c.shape.t === "buff");
  });

  it.each([...MA, ...MA_U])(
    "%s: khung nào cũng đổi, khung cuối tan gần hết, không cụt ở mép khung",
    (ma) => {
      const v = CT_RIENG[ma]!;
      const nang = moi(ma).map((f, k) => {
        expect([f.w, f.h]).toEqual([v.w, v.h]);
        if (k) expect(Buffer.from(f.data).equals(Buffer.from(khung(ma, k - 1).data))).toBe(false);
        const mep = dem(f, (_c, a, x, y) => a > 150 && (x === v.w - 1 || y === 0 || y === v.h - 1));
        expect(mep, `khung ${k}`).toBeLessThanOrEqual(6);
        let s = 0;
        for (let i = 3; i < f.data.length; i += 4) s += f.data[i]!;
        return s;
      });
      expect(nang.at(-1)! / Math.max(...nang)).toBeLessThan(0.45);
    },
  );

  it.each([...MA, ...MA_U])(
    "%s: KHÔNG vẽ ra ngoài vùng trúng thật, và lấp gần hết tầm đòn",
    (ma) => {
      const v = CT_RIENG[ma]!;
      const s = chieuCua(ma).shape;
      const [nx, ny] = v.neo;
      if (trongVung(s, 1, 0) === null) {
        // không có vùng trúng: chỉ cần gọn quanh thân
        expect(Math.max(v.w, v.h)).toBeLessThanOrEqual(120);
        return;
      }
      let xa = 0;
      for (const [k, f] of moi(ma).entries()) {
        // nới 1,5 px cho nét răng cưa
        const ngoai = loc(f, (_c, _a, x, y) => {
          const z = v.ti_le ?? 1;
          const [dx, dy] = [(x + 0.5 - nx) * z, (y + 0.5 - ny) * z];
          const r = Math.hypot(dx, dy) || 1;
          // co điểm về phía trong 1,5 px rồi mới hỏi
          const q = Math.max(0, 1 - (1.5 * z) / r);
          const trong =
            trongVung(s, dx * q, dy * q) ||
            trongVung(s, dx, dy - Math.sign(dy) * 1.5 * z) ||
            trongVung(s, dx * (2 - q), dy * (2 - q)) ||
            // gốc nón nằm dưới thân trùm
            (s.t === "cone" && r < 24);
          if (trong) xa = Math.max(xa, s.t === "charge" || s.t === "line" ? Math.abs(dy) : r);
          return !trong;
        });
        expect(ngoai.length, `khung ${k}: ${ngoai.slice(0, 4).join(" ")}`).toBe(0);
      }
      const tam = tamCua(s);
      expect(xa).toBeGreaterThan(tam * 0.85);
    },
  );

  it.each([...MA, ...MA_U])("%s: người đứng trong vùng không bị che kín quá hai khung", (ma) => {
    const s = chieuCua(ma).shape;
    const [nx, ny] = CT_RIENG[ma]!.neo;
    const cho: [number, number][] =
      s.t === "cone"
        ? [-40, -20, 0, 20, 40].map((g) => {
            const r = (g * Math.PI) / 180;
            return [Math.cos(r) * 100, Math.sin(r) * 100];
          })
        : s.t === "pool"
          ? [
              [0, 0],
              [-30, 0],
              [30, 10],
              [0, 36],
            ]
          : s.t === "line"
            ? [
                [120, 0],
                [260, 20],
                [400, 0],
              ]
            : s.t === "pull" ||
                s.t === "circleAt" ||
                s.t === "blink" ||
                s.t === "ring" ||
                s.t === "rain"
              ? [0, 1, 2, 3, 4, 5].map((i) => {
                  const r = tamCua(s) * 0.72;
                  return [Math.cos(i * 1.05) * r, Math.sin(i * 1.05) * r];
                })
              : [];
    const z = CT_RIENG[ma]!.ti_le ?? 1;
    for (const [dx, dy] of cho) {
      const day = moi(ma).filter(
        (f) =>
          dem(
            f,
            (_c, a, x, y) =>
              a > 160 &&
              Math.abs((x + 0.5 - nx) * z - dx) < 14 &&
              Math.abs((y + 0.5 - ny) * z - dy) < 24,
          ) /
            ((28 * 48) / (z * z)) >
          0.35,
      ).length;
      expect(day, `chỗ ${Math.round(dx)},${Math.round(dy)}`).toBeLessThanOrEqual(2);
    }
  });

  it("phương án U: đúng năm chiêu rồng / rắn, tờ + manifest khớp bản sinh, đầu nghiêng nên khai `nghieng`", () => {
    expect(MA_RONG).toEqual(["CT-06 U", "CT-07 U", "CT-14 U", "CT-49 U", "CT-50 U"]);
    for (const m of MA_RONG) {
      const ma = m.slice(0, 5);
      const v = CT_RIENG[m]!;
      const a = fs.readFileSync(path.join(out, ma, "U.png"));
      expect(a.equals(fs.readFileSync(path.join(REPO, ma, "U.png"))), ma).toBe(true);
      expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([v.w * v.so_khung, v.h]);
      expect(a.length).toBeLessThanOrEqual(64 * 1024);
      expect(v.chu_thich.length).toBeLessThanOrEqual(200);
      expect(CT_RIENG[ma]!.u!.nghieng ?? false, ma).toBe(ma !== "CT-50"); // CT-50 bơi vòng, không xoay theo hướng đòn
      // miệng hồng của đầu mới: có lúc lao, hết ở hai khung cuối
      const mieng = mau(0x98283c, 0x561428, 0x9c3450, 0x54162c);
      expect(dem(khung(m, 2), mieng), ma).toBeGreaterThan(20);
      if (v.so_khung === 8) expect(dem(khung(m, 6), mieng) + dem(khung(m, 7), mieng), ma).toBe(0);
    }
  });

  it("chiêu vẽ lại theo chuẩn mục 139: tờ + manifest khớp bản sinh, đủ ba nhịp, hình lệch chứ không đối xứng, không nặng hơn tờ lớn nhất đang có", async () => {
    expect(MA_139).toEqual(["CT-02 U", "CT-13 U", "CT-16 U", "CT-30 U", "CT-31 U", "CT-42 U", "CT-48 U", "CT-51 U", "CT-54 U", "CT-55 U", "CT-86 U", "CT-87 U", "CT-89 U", "CT-90 U", "CT-95 U", "CT-97 U", "CT-99 U", "CT-103 U", "CT-106 U", "CT-110 U", "CT-111 U", "CT-114 U", "CT-115 U", "CT-119 U", "CT-127 U", "CT-128 U", "CT-129 U", "CT-130 U", "CT-135 U"]); // prettier-ignore
    const { catKhung } = (await import(
      /* @vite-ignore */ url("../scripts/hieu-ung/cat-khung.mjs").href
    )) as {
      catKhung: (b: Buffer, w: number, h: number, n: number) => { w: number; h: number };
    };
    for (const m of MA_139) {
      const ma = m.slice(0, -2);
      const v = CT_RIENG[m]!;
      const a = fs.readFileSync(path.join(out, ma, "U.png"));
      expect(a.equals(fs.readFileSync(path.join(REPO, ma, "U.png"))), ma).toBe(true);
      expect([a.readUInt32BE(16), a.readUInt32BE(20)], ma).toEqual([v.w * v.so_khung, v.h]);
      expect(v.w * v.so_khung, ma).toBeLessThanOrEqual(2048);
      expect(a.length, ma).toBeLessThanOrEqual(64 * 1024);
      expect(v.chu_thich.length, ma).toBeLessThanOrEqual(200);
      // phần thật sự lên GPU (đã cắt khoảng trống)
      const cat = catKhung(a, v.w, v.h, v.so_khung);
      expect(cat.w * cat.h * 4, ma).toBeLessThanOrEqual(1_350_000);
      // ba nhịp: lúc vận nhẹ hơn hẳn đỉnh, đỉnh nằm từ lúc nổ trở đi, cuối tờ tan
      const nang = moi(m).map((f) => dem(f, (_c, q) => q > 120));
      const dinh = Math.max(...nang);
      for (let k = 0; k < v.van!; k++) expect(nang[k]! / dinh, `${ma} khung vận ${k}`).toBeLessThan(0.5); // prettier-ignore
      expect(nang.indexOf(dinh), ma).toBeGreaterThanOrEqual(v.van!);
      // không phải con dấu: lật trên xuống dưới quanh neo thì quá nửa số điểm đậm không trùng màu
      const f = khung(m, nang.indexOf(dinh));
      const at = (x: number, y: number) => (y * f.w + x) * 4;
      let [chung, khac] = [0, 0];
      for (const [x, y] of loc(f, (_c, q) => q > 120)) {
        const y2 = 2 * v.neo[1] - 1 - y;
        if (y2 < 0 || y2 >= f.h) continue;
        chung++;
        const [p, q] = [at(x, y), at(x, y2)];
        if (f.data[q + 3]! <= 120 || [0, 1, 2].some((i) => Math.abs(f.data[p + i]! - f.data[q + i]!) > 24)) khac++; // prettier-ignore
      }
      expect(khac / chung, ma).toBeGreaterThan(0.5);
    }
  });

  it("CT-119 U: máy chủ tính trúng cả vành ngay khung nổ, nên khung đó không hướng nào trống quá 15 độ", () => {
    const v = CT_RIENG["CT-119 U"]!;
    const co = new Set(
      loc(khung("CT-119 U", v.van!), (_c, a) => a > 160).map(([x, y]) =>
        Math.floor((Math.atan2(y + 0.5 - v.neo[1], x + 0.5 - v.neo[0]) / Math.PI) * 180 + 180),
      ),
    );
    let [trong, dai] = [0, 0];
    for (let d = 0; d < 720; d++) dai = Math.max(dai, (trong = co.has(d % 360) ? 0 : trong + 1));
    expect(dai).toBeLessThanOrEqual(15);
  });

  it("khung rõ nhất của hai chiêu bất kỳ chồng nhau dưới 60 %", () => {
    const N = 40;
    const bong = MA.map((ma) => {
      const f = moi(ma).reduce((a, b) =>
        dem(b, (_c, q) => q > 200) > dem(a, (_c, q) => q > 200) ? b : a,
      );
      const P = loc(f, (_c, a) => a > 120);
      const X = P.map((p) => p[0]);
      const Y = P.map((p) => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
      return new Set(
        P.map(
          ([x, y]) =>
            Math.floor(((y - y0) / (y1 - y0 + 1)) * N) * N +
            Math.floor(((x - x0) / (x1 - x0 + 1)) * N),
        ),
      );
    });
    for (let i = 0; i < MA.length; i++)
      for (let j = 0; j < i; j++) {
        const chung = [...bong[i]!].filter((q) => bong[j]!.has(q)).length;
        const hop = bong[i]!.size + bong[j]!.size - chung;
        expect(chung / hop, `${MA[i]} ~ ${MA[j]}`).toBeLessThan(0.6);
      }
  });
});

describe("hai trùm rắn: nét nhận dạng từng chiêu", () => {
  const vayDo: Loc = ([r, g, b], a) => a > 200 && r > 120 && g < 75 && b < 50;
  const luc: Loc = ([r, g, b], a) => a > 200 && g > 90 && g > r + 40 && g > b + 20;
  /** Góc (độ) trung bình của các điểm quanh neo. */
  const goc = (ma: string, k: number, f: Loc) => {
    const [nx, ny] = CT_RIENG[ma]!.neo;
    return tb(loc(khung(ma, k), f).map(([x, y]) => (Math.atan2(y - ny, x - nx) * 180) / Math.PI));
  };

  it("CT-01 Quất đuôi: đuôi vảy đỏ quét từ TRÊN xuống dưới, để lại rãnh đất nứt dài dần", () => {
    const g = [0, 1, 2, 3].map((k) => goc("CT-01", k, vayDo));
    expect(g[0]).toBeLessThan(-25);
    for (let i = 1; i < 4; i++) expect(g[i]!).toBeGreaterThan(g[i - 1]! + 12);
    expect(g[3]).toBeGreaterThan(45);
    const ranh = [0, 1, 2, 3].map((k) =>
      dem(khung("CT-01", k), ([r, , b], a, x) => a > 200 && x > 90 && r < 90 && r > 45 && b < 30),
    );
    expect(ranh[1]!).toBeGreaterThan(ranh[0]!);
    expect(ranh[2]!).toBeGreaterThan(ranh[1]! * 2);
    expect(ranh[3]!).toBeGreaterThan(ranh[2]!);
  });

  it("CT-02 Phun độc: vũng loang, HAI lỗ nanh tối, ruột vũng trong, vòng lặp khung 2-5 khép kín", () => {
    expect(CT_RIENG["CT-02"]!.pha).toEqual({ lap: [2, 5] });
    const phu = [0, 1, 2].map((k) => dem(khung("CT-02", k), () => true));
    expect(phu[1]!).toBeGreaterThan(phu[0]! * 3);
    expect(phu[2]!).toBeGreaterThan(phu[1]! * 1.3);
    for (const k of [2, 3, 4, 5]) {
      const f = khung("CT-02", k);
      const lo = loc(f, ([r, g, b], a) => a > 205 && r < 30 && g < 55 && b < 20);
      for (const s of [-1, 1])
        expect(lo.filter(([x]) => (x - 72) * s > 6 && (x - 72) * s < 24).length).toBeGreaterThan(
          15,
        );
      const ruot = (_c: unknown, a: number, x: number, y: number) =>
        a <= 130 && Math.hypot(x - 72, y - 72) < 50;
      expect(dem(f, ruot) / (Math.PI * 50 * 50)).toBeGreaterThan(0.75);
    }
    const lech = (a: number, b: number) => {
      const [p, q] = [khung("CT-02", a), khung("CT-02", b)];
      let n = 0;
      for (let i = 0; i < p.data.length; i++) n += Math.abs(p.data[i]! - q.data[i]!);
      return n;
    };
    expect(lech(5, 2)).toBeLessThan(1.35 * Math.max(lech(2, 3), lech(3, 4), lech(4, 5)));
  });

  it("CT-03 Cuộn mình: bánh xe vảy quay, ruột RỖNG cho thấy trùm; hai luống đất dài dần rồi vỡ", () => {
    const [nx, ny] = CT_RIENG["CT-03"]!.neo;
    for (const k of [1, 2, 3, 4]) {
      const f = khung("CT-03", k);
      expect(dem(f, vayDo)).toBeGreaterThan(700);
      expect(dem(f, (_c, _a, x, y) => Math.hypot(x - nx, y - ny) < 9)).toBe(0);
    }
    const dau = [1, 2, 3].map((k) =>
      Math.min(...loc(khung("CT-03", k), (_c, a) => a > 100).map((p) => p[0])),
    );
    expect(dau[1]!).toBeLessThan(dau[0]! - 15);
    expect(dau[2]!).toBeLessThan(dau[1]! - 10);
    for (const s of [-1, 1])
      expect(
        dem(khung("CT-03", 3), (_c, a, x, y) => a > 180 && x < 60 && Math.abs(y - ny - s * 25) < 8),
      ).toBeGreaterThan(60);
    expect(dem(khung("CT-03", 6), vayDo)).toBeLessThan(120);
  });

  it("CT-04 Gọi rắn con: trứng trồi CAO dần rồi vỡ đôi, tia sáng vọt lên; không vẽ thân rắn", () => {
    const [nx] = CT_RIENG["CT-04"]!.neo;
    const vo: Loc = ([r, g, b], a, x, y) =>
      a > 240 && r > 190 && g > 140 && b > 80 && Math.abs(x - nx) < 14 && y < 50;
    const dinh = (k: number) => Math.min(...loc(khung("CT-04", k), vo).map((p) => p[1]));
    expect(dem(khung("CT-04", 0), vo)).toBe(0);
    expect(dinh(2)).toBeLessThan(dinh(1) - 8);
    // sau khi vỡ: giữa ổ hở ra, hai mảnh hai bên
    const f = khung("CT-04", 6);
    const mieng = (x0: number, x1: number) =>
      dem(
        f,
        ([r, g], a, x, y) => a > 150 && r > 150 && g > 90 && x >= x0 && x < x1 && y > 48 && y < 60,
      );
    expect(mieng(nx - 20, nx - 3)).toBeGreaterThan(30);
    expect(mieng(nx + 3, nx + 20)).toBeGreaterThan(20);
    expect(mieng(nx - 1, nx + 1)).toBeLessThan(6);
    expect(dem(khung("CT-04", 3), (_c, a, _x, y) => a > 90 && y < 24)).toBeGreaterThan(25);
  });

  it("CT-05 Quật đuôi (Thanh Xà): vụt NGƯỢC từ dưới lên, ba vầng lưỡi liềm lục so le", () => {
    const g = [0, 1, 2].map((k) => goc("CT-05", k, (c, a, x, y) => luc(c, a, x, y) && x < 60));
    for (let i = 1; i < 3; i++) expect(g[i]!).toBeLessThan(g[i - 1]! - 15);
    // cắt theo bán kính ở góc 0 độ của khung 2: đúng ba vầng sáng
    const f = khung("CT-05", 2);
    let [n, truoc] = [0, false];
    for (let r = 60; r < 142; r++) {
      const i = (CT_RIENG["CT-05"]!.neo[1] * f.w + 4 + r) * 4;
      const nay = f.data[i + 3]! > 150 && f.data[i]! > 120 && f.data[i + 1]! > 210;
      if (nay && !truoc) n++;
      truoc = nay;
    }
    expect(n).toBe(3);
  });

  it("CT-06 Xà xung: đầu rắn hai mắt vàng, lưỡi đỏ chẻ, thân uốn sóng dài dần; cú cắn chỉ ở cuối đường", () => {
    const ny = CT_RIENG["CT-06"]!.neo[1];
    for (const k of [2, 3, 4]) {
      const mat = loc(khung("CT-06", k), ([r, g, b], a) => a > 240 && r > 240 && g > 200 && b < 90);
      expect(mat.filter(([, y]) => y < ny - 5).length).toBeGreaterThan(5);
      expect(mat.filter(([, y]) => y > ny + 5).length).toBeGreaterThan(5);
      expect(
        dem(khung("CT-06", k), ([r, g, b], a) => a > 240 && r > 240 && g < 90 && b < 110),
      ).toBeGreaterThan(12);
    }
    const duoi = [0, 1, 2, 3].map((k) =>
      Math.min(...loc(khung("CT-06", k), (_c, a) => a > 60).map((p) => p[0])),
    );
    for (let i = 1; i < 4; i++) expect(duoi[i]!).toBeLessThan(duoi[i - 1]! - 10);
    const nanh = (k: number) =>
      dem(
        khung("CT-06", k),
        ([r, g, b], a, _x, y) => a > 180 && r > 235 && g > 235 && b > 225 && Math.abs(y - ny) > 17,
      );
    expect(nanh(4)).toBe(0);
    expect(nanh(5)).toBeGreaterThan(20);
  });
});

describe("Hắc Giao và Linh Hư Yêu Vương: nét nhận dạng từng chiêu", () => {
  const xaNhat = (ma: string, k: number, f: Loc) =>
    Math.max(...loc(khung(ma, k), f).map(([x]) => x));
  const quanh = (ma: string, k: number, f: Loc) => {
    const [nx, ny] = CT_RIENG[ma]!.neo;
    return loc(khung(ma, k), f).map(([x, y]) => Math.hypot(x + 0.5 - nx, y + 0.5 - ny));
  };
  const nga: Loc = ([r, g, b], a) => a > 200 && r > 235 && g > 225 && b > 205;

  it("CT-07 Sóng nước: đầu giao lao xa dần, HAI vách sóng hai bên, giữa đường là khe tối", () => {
    const day: Loc = (_c, a) => a > 150;
    const x = [0, 1, 2, 3].map((k) => xaNhat("CT-07", k, day));
    for (let i = 1; i < 4; i++) expect(x[i]!).toBeGreaterThan(x[i - 1]! + 40);
    const f = khung("CT-07", 3);
    const song: Loc = ([r, g, b], a) => a > 120 && g > 200 && b > 220 && r > 90;
    for (const s of [-1, 1])
      expect(
        dem(f, (c, a, u, v) => song(c, a, u, v) && (v - 30) * s > 11 && u > 20 && u < 190),
      ).toBeGreaterThan(300);
    expect(
      dem(f, ([r, g], a, u, v) => a > 140 && r < 60 && g < 90 && Math.abs(v - 30) < 8 && u < 110),
    ).toBeGreaterThan(300);
    // rút từ gốc ra ngọn: khung 6 nửa đường đầu không còn vách sóng
    expect(
      dem(khung("CT-07", 6), (_c, a, u, v) => a > 60 && u < 100 && Math.abs(v - 30) > 11),
    ).toBe(0);
  });

  it("CT-08 Vực xoáy: dòng nước SIẾT vào tâm quanh mắt tối lớn dần, rồi vành nước nổ trong bán kính nổ", () => {
    const s = chieuCua("CT-08").shape as { r: number; blastR: number };
    // mắt vực để trong (alpha <= 155) cho còn thấy người bị kéo vào
    const toi: Loc = ([r, g, b], a) => a > 90 && a <= 155 && r < 14 && g < 30 && b < 40;
    const mat = [0, 1, 2, 3].map((k) => quanh("CT-08", k, toi).filter((d) => d < 20).length);
    for (let i = 1; i < 4; i++) expect(mat[i]!).toBeGreaterThan(mat[i - 1]!);
    const xa = [1, 2, 3, 4].map((k) => Math.max(...quanh("CT-08", k, (_c, a) => a > 170)));
    expect(xa[2]!).toBeLessThan(xa[0]! - 8);
    expect(xa[3]!).toBeLessThan(xa[0]! - 20);
    // khung 5: vành nổ nằm đúng mép bán kính nổ, giữa rỗng
    const vanh = quanh("CT-08", 5, ([, g, b], a) => a > 190 && g > 200 && b > 220);
    const R = s.blastR / 2;
    expect(vanh.filter((d) => d > R - 5 && d <= R + 1).length).toBeGreaterThan(200);
    expect(quanh("CT-08", 5, (_c, a) => a > 100).filter((d) => d < 8).length).toBe(0);
  });

  it("CT-09 Vảy giáp: mai vảy nở ra ôm quanh thân, giữa RỖNG cho thấy trùm, vệt sáng chạy vòng khép kín", () => {
    const f = [0, 1, 3].map((k) => dem(khung("CT-09", k), (_c, a) => a > 160));
    expect(f[1]!).toBeGreaterThan(f[0]! * 1.5);
    expect(f[2]!).toBeGreaterThan(f[1]! * 1.2);
    for (const k of [3, 4, 5, 6])
      expect(
        dem(
          khung("CT-09", k),
          (_c, a, x, y) => a > 60 && Math.hypot((x - 58) / 24, (y - 61) / 20) < 1,
        ),
        `khung ${k}`,
      ).toBe(0);
    // tâm vệt sáng ở nửa phải dịch đều qua bốn khung lặp
    const sang = [3, 4, 5, 6].map(
      (k) =>
        new Set(
          loc(khung("CT-09", k), ([r, g], a) => a > 215 && r > 230 && g > 245).map(
            ([x, y]) => `${x},${y}`,
          ),
        ),
    );
    for (let i = 0; i < 4; i++) {
      const [p, q] = [sang[i]!, sang[(i + 1) % 4]!];
      expect(p.size).toBeGreaterThan(12);
      expect([...p].filter((c) => q.has(c)).length / p.size).toBeLessThan(0.35);
    }
  });

  it("CT-10 Vòng nổ: tường lửa toả ra tới mép, lòng vòng (bán kính trong) luôn trống, có vuốt ngà", () => {
    const s = chieuCua("CT-10").shape as { r0: number; r: number };
    const lua: Loc = ([r, g, b], a) => a > 200 && r > 100 && b > 180 && g < 130;
    const tbR = [0, 1, 2, 3].map((k) => tb(quanh("CT-10", k, lua)));
    for (let i = 1; i < 4; i++) expect(tbR[i]!).toBeGreaterThan(tbR[i - 1]! + 8);
    for (const [k, f] of moi("CT-10").entries()) {
      expect(Math.min(...quanh("CT-10", k, () => true)), `khung ${k}`).toBeGreaterThan(
        s.r0 / 2 - 1,
      );
      if (k < 3) expect(dem(f, nga)).toBeGreaterThan(150);
    }
  });

  it("CT-11 Truy kích: bàn chân thú rơi từ trên xuống, bốn vuốt ngà, rồi còn lại dấu chân", () => {
    const y = [0, 1, 2].map((k) =>
      tb(loc(khung("CT-11", k), ([r, , b], a) => a > 100 && r > 90 && b > 180).map((p) => p[1])),
    );
    expect(y[1]!).toBeGreaterThan(y[0]! + 5);
    expect(y[2]!).toBeGreaterThan(y[1]! + 5);
    // cắt ngang hàng vuốt ở khung 1: đúng bốn đoạn ngà
    const f = khung("CT-11", 1);
    const hang = Math.max(
      ...[84, 86, 88, 90].map((h) => {
        let [n, truoc] = [0, false];
        for (let x = 0; x < f.w; x++) {
          const i = (h * f.w + x) * 4;
          const nay = f.data[i + 3]! > 120 && f.data[i]! > 200 && f.data[i + 1]! > 195;
          if (nay && !truoc) n++;
          truoc = nay;
        }
        return n;
      }),
    );
    expect(hang).toBe(4);
    expect(dem(khung("CT-11", 4), nga)).toBe(0);
    expect(
      dem(
        khung("CT-11", 4),
        ([r, , b], a, x, h) =>
          a > 120 && r < 110 && b < 110 && Math.abs(x - 72) < 24 && Math.abs(h - 62) < 18,
      ),
    ).toBeGreaterThan(400);
  });

  it("CT-12 Dịch chuyển chớp: khe rách mở rồi khép, mắt vàng CHỈ loé lúc khe mở, sét phóng tới mép", () => {
    const den: Loc = ([r, g, b], a, x) =>
      a > 220 && r < 16 && g < 8 && b < 30 && Math.abs(x - 97) < 24;
    const khe = [0, 1, 2, 3, 4].map((k) => dem(khung("CT-12", k), den));
    expect(khe[1]!).toBeGreaterThan(khe[0]! * 4);
    expect(khe[3]!).toBeLessThan(khe[1]! / 2);
    const mat = [0, 1, 2, 3].map((k) =>
      dem(khung("CT-12", k), ([r, g, b], a) => a > 240 && r > 240 && g > 120 && b < 60),
    );
    expect([mat[0], mat[3]]).toEqual([0, 0]);
    expect(Math.min(mat[1]!, mat[2]!)).toBeGreaterThan(40);
    expect(Math.max(...quanh("CT-12", 2, (_c, a) => a > 150))).toBeGreaterThan(78);
    expect(Math.max(...quanh("CT-12", 1, (_c, a) => a > 150))).toBeLessThan(80);
  });
});

describe("Thiên Hàn Vương: nét nhận dạng từng chiêu", () => {
  const cach = (ma: string, k: number, f: Loc) => {
    const [nx, ny] = CT_RIENG[ma]!.neo;
    return loc(khung(ma, k), f).map(([x, y]) => Math.hypot(x + 0.5 - nx, y + 0.5 - ny));
  };
  /** Mặt cắt sáng của tinh thể băng. */
  const bang: Loc = ([r, g, b], a) => a > 200 && r > 170 && g > 225 && b > 240;
  /** Mặt cắt khuất: phải có cả hai thì mới ra khối băng, không phải nước. */
  const khuat: Loc = ([r, g, b], a) => a > 200 && r < 100 && g > 90 && b > 180;
  const tren = (ds: number[], a: number, b: number) => ds.filter((d) => d >= a && d < b).length;

  it("CT-13 Đập đất: gai băng vòng TRONG đâm lên trước, vòng NGOÀI theo sau, rồi vòng trong vỡ trước", () => {
    const d = [0, 1, 2, 4].map((k) => cach("CT-13", k, khuat));
    expect(tren(d[0]!, 60, 100)).toBeLessThan(20);
    expect(tren(d[1]!, 25, 58)).toBeGreaterThan(tren(d[0]!, 25, 58) * 2);
    expect(tren(d[2]!, 62, 100)).toBeGreaterThan(tren(d[1]!, 62, 100) * 2);
    // viền tinh thể sẫm ở vòng trong: còn ở khung 3, mất hẳn ở khung 4
    const vien = (k: number) =>
      tren(
        cach("CT-13", k, ([r, , b], a) => a > 100 && r < 60 && b > 60),
        28,
        50,
      );
    expect(vien(3)).toBeGreaterThan(200);
    expect(vien(4)).toBeLessThan(30);
  });

  it("CT-14 Hàn long: đầu tinh thể hai nửa sáng / tối, đường băng TRONG kéo dài dần, cuối đường vỡ tung", () => {
    const [nx, ny] = CT_RIENG["CT-14"]!.neo;
    const f = khung("CT-14", 3);
    const nua = (s: number, g: Loc) =>
      dem(f, (c, a, x, y) => g(c, a, x, y) && x > nx && x < nx + 34 && (y - ny) * s > 1);
    expect(nua(-1, bang)).toBeGreaterThan(nua(1, bang) * 1.5);
    expect(nua(1, khuat)).toBeGreaterThan(60);
    const dau = [0, 1, 2, 3].map((k) =>
      Math.min(...loc(khung("CT-14", k), (_c, a) => a > 60).map((p) => p[0])),
    );
    for (let i = 1; i < 4; i++) expect(dau[i]!).toBeLessThan(dau[i - 1]! - 12);
    // mặt đường băng ở quãng đã qua phần lớn trong suốt
    const trong = (lo: number, hi: number) =>
      dem(f, (_c, a, x, y) => a >= lo && a < hi && x > 24 && x < 80 && Math.abs(y - ny) < 20);
    expect(trong(40, 130)).toBeGreaterThan(trong(130, 256) * 1.5);
    const xa = [5, 6].map((k) =>
      tb(cach("CT-14", k, (c, a, x, y) => khuat(c, Math.max(a, a > 90 ? 201 : 0), x, y) && x > nx)),
    );
    expect(xa[1]!).toBeGreaterThan(xa[0]! + 5);
  });

  it("CT-15 Mưa băng: trụ băng RƠI xuống cắm đất, hoa tuyết đủ SÁU cánh, rồi trụ nổ mất", () => {
    const [nx, ny] = CT_RIENG["CT-15"]!.neo;
    const day = [0, 1, 2].map((k) =>
      Math.max(
        ...loc(
          khung("CT-15", k),
          (c, a, x, y) =>
            a > 200 && Math.abs(x - nx) < 3 && (bang(c, a, x, y) || khuat(c, a, x, y)),
        ).map((p) => p[1]),
      ),
    );
    expect(day[1]!).toBeGreaterThan(day[0]! + 12);
    expect(day[2]!).toBeGreaterThan(day[1]! + 12);
    // đi một vòng quanh tâm hoa tuyết, sát mép: đúng sáu cánh, cách đều
    const f = khung("CT-15", 4);
    const goc: number[] = [];
    for (let g = 0; g < 360; g++) {
      const [x, y] = [
        nx + Math.cos((g * Math.PI) / 180) * 40,
        ny + 4 + Math.sin((g * Math.PI) / 180) * 40,
      ];
      const a = f.data[(Math.floor(y) * f.w + Math.floor(x)) * 4 + 3]!;
      if (a > 170) goc.push(g);
    }
    for (let i = 0; i < 6; i++)
      expect(
        goc.some((g) => Math.abs(g - 30 - i * 60) <= 3),
        `cánh ${i}`,
      ).toBe(true);
    const tru = (k: number) =>
      dem(khung("CT-15", k), (_c, a, x, y) => a > 200 && Math.abs(x - nx) < 6 && y > 25 && y < 60);
    expect(tru(4)).toBeGreaterThan(200);
    expect(tru(6)).toBeLessThan(40);
  });

  it("CT-16 Vùng băng: mảng băng cạnh thẳng, ruột trong, vòng lặp khung 2-5 khép kín, rã thành mảnh rời", () => {
    expect(CT_RIENG["CT-16"]!.pha).toEqual({ lap: [2, 5] });
    const phu = [0, 1, 2].map((k) => dem(khung("CT-16", k), () => true));
    expect(phu[1]!).toBeGreaterThan(phu[0]! * 2);
    expect(phu[2]!).toBeGreaterThan(phu[1]! * 1.2);
    for (const k of [2, 3, 4, 5]) {
      const d = cach("CT-16", k, (_c, a) => a <= 160).filter((r) => r < 58).length;
      expect(d / (Math.PI * 58 * 58), `khung ${k}`).toBeGreaterThan(0.8);
    }
    // sáu bông tuyết trôi mỗi khung một phần tư chặng, khung 5 nối về khung 2 cũng đúng một bước như thế
    const pha = (k: number) => {
      let [sx, sy] = [0, 0];
      for (const [x, y] of loc(
        khung("CT-16", k),
        (c, a, x, y) => bang(c, a, x, y) && Math.abs(Math.hypot(x - 71.5, y - 68.5) - 32) < 6,
      )) {
        const g = Math.atan2(y - 68.5, x - 71.5) * 6;
        sx += Math.cos(g);
        sy += Math.sin(g);
      }
      return (Math.atan2(sy, sx) * 180) / Math.PI;
    };
    for (const [a, b] of [
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 2],
    ] as const) {
      const buoc = (((pha(b) - pha(a)) % 360) + 360) % 360;
      expect(Math.abs(buoc - 90), `khung ${a} -> ${b}: ${buoc}`).toBeLessThan(15);
    }
    expect(dem(khung("CT-16", 6), () => true)).toBeLessThan(phu[2]! * 0.85);
    expect(dem(khung("CT-16", 7), () => true)).toBeLessThan(phu[2]! * 0.5);
  });

  it("CT-17 Hàn khí: mặt sóng mây tuyết và kim băng toả ra tới mép, quanh thân (bán kính trong) luôn trống", () => {
    const s = chieuCua("CT-17").shape as { r0: number; r: number };
    const R = [0, 1, 2, 3].map((k) => tb(cach("CT-17", k, (_c, a) => a > 210)));
    for (let i = 1; i < 4; i++) expect(R[i]!).toBeGreaterThan(R[i - 1]! + 5);
    for (let k = 0; k < 6; k++)
      expect(Math.min(...cach("CT-17", k, () => true)), `khung ${k}`).toBeGreaterThan(s.r0 / 2 - 1);
    // kim băng thò ra ngoài mặt mây: vành ngoài cùng chỉ có từng đoạn rời
    const f = khung("CT-17", 2);
    let [n, truoc] = [0, false];
    for (let g = 0; g < 1440; g++) {
      const [x, y] = [
        117 + Math.cos((g * Math.PI) / 720) * 99.5,
        117 + Math.sin((g * Math.PI) / 720) * 99.5,
      ];
      const nay = f.data[(Math.floor(y) * f.w + Math.floor(x)) * 4 + 3]! > 120;
      if (nay && !truoc) n++;
      truoc = nay;
    }
    expect(n).toBeGreaterThanOrEqual(12);
  });

  it("CT-18 Triệu Hàn Lang: hai nanh trồi CAO dần thành cổng, mắt sói loé trước khi cổng vỡ; không vẽ thân sói", () => {
    const [nx, ny] = CT_RIENG["CT-18"]!.neo;
    const dinh = [0, 1, 2].map((k) =>
      Math.min(...loc(khung("CT-18", k), (_c, a) => a > 200).map((p) => p[1])),
    );
    expect(dinh[1]!).toBeLessThan(dinh[0]! - 15);
    expect(dinh[2]!).toBeLessThan(dinh[1]! - 15);
    const mat = (k: number, s: number) =>
      dem(
        khung("CT-18", k),
        (c, a, x, y) =>
          bang(c, a, x, y) &&
          c[0] > 240 &&
          (x - nx) * s > 1 &&
          (x - nx) * s < 13 &&
          y > ny - 29 &&
          y < ny - 16,
      );
    for (const s of [-1, 1]) {
      expect(mat(4, s)).toBeGreaterThan(20);
      expect(mat(2, s)).toBeLessThan(mat(4, s) / 3);
    }
    // vỡ cổng: chỗ sói bước ra để trống
    expect(
      dem(
        khung("CT-18", 6),
        (_c, a, x, y) => a > 160 && Math.abs(x - nx) < 12 && y > ny - 24 && y < ny - 7,
      ),
    ).toBeLessThan(30);
  });
});

describe("Phân thân huyễn ảnh và U Hùng Vương: nét nhận dạng từng chiêu", () => {
  const cach = (ma: string, k: number, f: Loc) => {
    const [nx, ny] = CT_RIENG[ma]!.neo;
    return loc(khung(ma, k), f).map(([x, y]) => Math.hypot(x + 0.5 - nx, y + 0.5 - ny));
  };
  const nga: Loc = ([r, g, b], a) => a > 200 && r > 205 && g > 175 && b > 120 && b < 240;

  it("CT-19 Phân thân: MỘT mặt nạ tách thành BA cặp mắt vàng dạt xa dần, mặt giữa vỡ trước hai ảnh rỗng", () => {
    const nx = CT_RIENG["CT-19"]!.neo[0];
    const mat: Loc = ([r, g, b], a) => a > 100 && r > 200 && g > 160 && b < 110;
    const o = (k: number, tam: number) =>
      dem(khung("CT-19", k), (c, a, x, y) => mat(c, a, x, y) && Math.abs(x - tam) < 12);
    expect(o(2, nx)).toBeGreaterThan(20);
    for (const s of [-1, 1]) {
      expect(o(2, nx + s * 28)).toBe(0);
      expect(o(4, nx + s * 25)).toBeGreaterThan(15);
      expect(o(6, nx + s * 34)).toBeGreaterThan(10);
    }
    expect(o(4, nx)).toBeGreaterThan(15);
    expect(o(6, nx)).toBe(0);
    // ảnh hai bên rỗng: quanh mắt phần lớn trong suốt, mặt giữa thì đặc
    const dac = (tam: number) =>
      dem(khung("CT-19", 4), (_c, a, x, y) => a > 200 && Math.abs(x - tam) < 9 && y > 28 && y < 50);
    expect(dac(nx)).toBeGreaterThan(dac(nx + 25) * 2);
  });

  it("CT-20 Hám Sơn: năm vuốt ngà ở đầu bàn tay, năm rãnh cày dài dần sau lưng, cuối đường bàn tay vỡ", () => {
    const [nx, ny] = CT_RIENG["CT-20"]!.neo;
    // số đoạn theo chiều dọc ở một cột; hở dưới 5 px (đá vụn, gợn sáng) vẫn tính là một đoạn
    const doan = (k: number, cot: number, g: Loc) => {
      const y = loc(khung("CT-20", k), (c, a, x, h) => x === cot && g(c, a, x, h)).map((p) => p[1]);
      return y.filter((v, n) => !n || v - y[n - 1]! > 5).length;
    };
    const ranh: Loc = ([r, g, b], a, _x, y) =>
      a > 120 && r < 80 && g < 55 && b < 35 && Math.abs(y - ny) < 35;
    expect(Math.max(...[60, 66, 72, 78].map((x) => doan(3, x, ranh)))).toBe(5);
    const dau = [0, 1, 2, 3].map((k) =>
      Math.min(...loc(khung("CT-20", k), (c, a, x, y) => ranh(c, a, x, y)).map((p) => p[0])),
    );
    for (let i = 1; i < 4; i++) expect(dau[i]!).toBeLessThan(dau[i - 1]! - 10);
    const vuot = (k: number) => {
      const p = loc(khung("CT-20", k), (c, a, x, y) => nga(c, a, x, y) && x > nx + 18);
      return [-1, 0, 1].map(
        (s) => p.filter(([, y]) => Math.sign(Math.round((y - ny) / 14)) === s).length,
      );
    };
    for (const n of vuot(3)) expect(n).toBeGreaterThan(25);
    expect(dem(khung("CT-20", 6), (_c, a, x) => a > 200 && x > nx + 18)).toBeLessThan(30);
  });

  it("CT-21 Đập đất trọng: vành phiến đất bật lên chạy từ trong ra ngoài, qua rồi thì để lại khe nứt hổ phách và mặt đất trống", () => {
    const mat: Loc = ([r, g, b], a) =>
      a > 230 && r > 150 && r < 230 && g > 100 && g < 185 && b > 50 && b < 125;
    const R = [0, 1, 2].map((k) => tb(cach("CT-21", k, mat)));
    for (let i = 1; i < 3; i++) expect(R[i]!).toBeGreaterThan(R[i - 1]! + 18);
    // vách phiến sẫm: có lúc bật, hết ở khung 3
    const vach: Loc = ([r, g, b], a) => a > 230 && r > 50 && r < 75 && g > 28 && g < 48 && b < 25;
    const ngoai = (k: number) => cach("CT-21", k, vach).filter((d) => d > 30).length;
    expect(ngoai(2)).toBeGreaterThan(300);
    expect(ngoai(3)).toBeLessThan(ngoai(2) / 5);
    const phu = cach("CT-21", 3, (_c, a) => a > 120).filter((d) => d > 25 && d < 95).length;
    expect(phu / (Math.PI * (95 ** 2 - 25 ** 2))).toBeLessThan(0.25);
    const ho: Loc = ([r, g, b], a) => a > 150 && r > 230 && g > 160 && b < 210;
    expect(cach("CT-21", 3, ho).filter((d) => d > 60).length).toBeGreaterThan(150);
    expect(cach("CT-21", 4, ho).filter((d) => d > 60).length).toBe(0);
  });

  it("CT-22 Thiết Bì: hai nửa giáp ập vào từ hai bên, giữa RỖNG, vệt bóng chạy từ trên xuống trong vòng lặp, cuối cùng gỉ bong", () => {
    expect(CT_RIENG["CT-22"]!.pha).toEqual({ lap: [3, 6] });
    const thep: Loc = ([r, g, b], a) => a > 180 && b > r && g > 60 && Math.abs(r - b) < 45;
    const trong = (k: number) =>
      Math.min(
        ...loc(khung("CT-22", k), thep)
          .filter(([, y]) => Math.abs(y - 60) < 6)
          .map(([x]) => Math.abs(x + 0.5 - 59)),
      );
    expect(trong(1)).toBeLessThan(trong(0) - 5);
    expect(trong(2)).toBeLessThan(trong(1) - 3);
    for (const k of [2, 3, 4, 5, 6])
      expect(
        dem(
          khung("CT-22", k),
          (_c, a, x, y) => a > 0 && Math.hypot((x - 59) / 28, (y - 60) / 25) < 1,
        ),
        `khung ${k}`,
      ).toBe(0);
    // vệt bóng: trắng hẳn, bỏ đinh tán bằng cách so với khung 2 (không có vệt)
    const nen = khung("CT-22", 2);
    const bong = [3, 4, 5, 6].map((k) =>
      loc(khung("CT-22", k), ([r, g], a, x, y) => {
        const i = (y * nen.w + x) * 4;
        return a > 240 && r > 238 && g > 245 && nen.data[i]! < 238 && Math.abs(x - 59) > 12;
      }).map((p) => p[1]),
    );
    for (const b of bong) expect(b.length).toBeGreaterThan(12);
    const y = bong.map(tb);
    for (let i = 1; i < 4; i++) expect(y[i]!).toBeGreaterThan(y[i - 1]! + 8);
    const gi: Loc = ([r, g, b], a) => a > 90 && r > g + 40 && g > b + 20;
    const vien = (k: number) =>
      dem(khung("CT-22", k), (c, a, x, y) => gi(c, a, x, y) && Math.abs(x - 59) > 15);
    expect(vien(6)).toBe(0);
    expect(vien(7)).toBeGreaterThan(80);
  });

  it("CT-23 Yêu huyết: nhịp đập dồn từ rìa VÀO thân, vòng lặp khép kín, giữa rỗng; liền da thì vòng sáng nở RA", () => {
    expect(CT_RIENG["CT-23"]!.pha).toEqual({ lap: [2, 5] });
    const huyet: Loc = ([r, g, b], a) => a > 200 && r > 150 && g < 100 && b < 100;
    for (const k of [1, 2, 3, 4, 5, 6]) {
      expect(cach("CT-23", k, huyet).length).toBeGreaterThan(300);
      expect(cach("CT-23", k, () => true).filter((d) => d < 19).length, `khung ${k}`).toBe(0);
    }
    // bướu của các mạch chẵn (cùng pha): bán kính trung bình theo khung
    const loe: Loc = ([r, g, b], a) =>
      a > 240 && r > 245 && g > 185 && g < 215 && b > 160 && b < 190;
    const chan = (k: number) =>
      tb(
        loc(khung("CT-23", k), loe)
          .map(([x, y]) => [x + 0.5 - 60, y + 0.5 - 62] as const)
          .filter(([x, y]) => {
            const g = ((Math.atan2(y, x) / (Math.PI * 2)) * 12 - 0.65 + 24) % 2;
            return g < 0.5 || g > 1.5;
          })
          .map(([x, y]) => Math.hypot(x, y)),
      );
    const r = [2, 3, 4, 5].map(chan);
    for (let i = 1; i < 4; i++) expect(r[i]!, `khung ${i + 2}: ${r}`).toBeLessThan(r[i - 1]! - 3);
    const vong = [6, 7].map((k) =>
      tb(cach("CT-23", k, ([r2, g, b], a) => a > 150 && r2 > 240 && g > 225 && b > 205)),
    );
    expect(vong[1]!).toBeGreaterThan(vong[0]! + 8);
  });

  it("CT-24 Triệu Hắc Hùng: ụ đất gồ CAO dần, sáu vuốt ngà thọc lên, xé ra miệng hang tối; không vẽ thân gấu", () => {
    const [nx, ny] = CT_RIENG["CT-24"]!.neo;
    const dinh = [0, 1, 2].map((k) =>
      Math.min(...loc(khung("CT-24", k), (_c, a) => a > 200).map((p) => p[1])),
    );
    expect(dinh[1]!).toBeLessThan(dinh[0]! - 10);
    expect(dinh[2]!).toBeLessThan(dinh[1]! - 8);
    // cắt một vòng cung quanh gốc các vuốt: mỗi vuốt là một đoạn ngà liền
    const f = khung("CT-24", 2);
    const so = Math.max(
      ...[34, 36, 38, 40, 42].map((R) => {
        const goc = Array.from({ length: 361 }, (_, i) => (-Math.PI * i) / 360).filter((g) => {
          const [x, y] = [Math.floor(nx + Math.cos(g) * R), Math.floor(ny + 4 + Math.sin(g) * R)];
          const i = (y * f.w + x) * 4;
          return nga([f.data[i]!, f.data[i + 1]!, f.data[i + 2]!], f.data[i + 3]!, x, y);
        });
        return goc.filter((g, i) => !i || goc[i - 1]! - g > 0.05).length;
      }),
    );
    expect(so).toBe(6);
    const hang = (k: number) =>
      dem(
        khung("CT-24", k),
        ([r, g], a, x, y) =>
          a > 100 && r < 104 && g < 95 && Math.abs(x - nx) < 18 && y > ny - 8 && y < ny + 6,
      );
    expect(hang(4)).toBeGreaterThan(hang(1) + 200);
    // vuốt rút hết (chỉ còn mép hang sáng sát đất)
    const tren = (k: number) =>
      dem(khung("CT-24", k), (c, a, x, y) => nga(c, a, x, y) && y < ny - 10);
    expect(tren(2)).toBeGreaterThan(300);
    expect(tren(6)).toBe(0);
  });
});

describe("hai trùm sói: nét nhận dạng từng chiêu", () => {
  const mau =
    (hex: number, nguong = 200): Loc =>
    ([r, g, b], a) =>
      a > nguong && r === hex >> 16 && g === ((hex >> 8) & 255) && b === (hex & 255);
  const banKinh = (ma: string, k: number, f: Loc) => {
    const [nx, ny] = CT_RIENG[ma]!.neo;
    return loc(khung(ma, k), f).map(([x, y]) => Math.hypot(x + 0.5 - nx, y + 0.5 - ny));
  };

  it("CT-25 Xé nát lửa: bốn vệt vuốt trước, ba vệt ngược sau; cháy trắng rồi thành rãnh than", () => {
    const f = khung("CT-25", 0);
    const doan = (y: number) => {
      const xs = loc(f, (_c, a, _x, h) => a > 200 && h === y).map((p) => p[0]);
      return xs.filter((x, i) => !i || x - xs[i - 1]! > 3).length;
    };
    expect(Math.max(...Array.from({ length: 262 }, (_, y) => doan(y)))).toBe(4);
    const nong = [0, 1, 2, 3].map((k) => dem(khung("CT-25", k), mau(0xfff6cc)));
    expect(nong[1]!).toBeGreaterThan(nong[0]! * 1.3);
    expect(nong[3]).toBe(0);
    const than = [0, 1, 2, 3].map((k) => dem(khung("CT-25", k), mau(0x24100c)));
    expect(than.slice(0, 2)).toEqual([0, 0]);
    expect(than[3]!).toBeGreaterThan(than[2]! * 1.2);
    // lượt sau hất từ DƯỚI lên: phần cháy trắng mới ở khung 1 nằm thấp hơn hẳn lượt đầu
    const y = (k: number) => tb(loc(khung("CT-25", k), mau(0xfff6cc)).map((p) => p[1]));
    expect(y(2)).toBeGreaterThan(y(0) + 25);
  });

  it("CT-26 Lang Vương lao tới: dấu chân sói kéo dài dần sau lưng, dấu mới rực trắng, dấu cũ nguội đỏ; giữa thân rỗng", () => {
    const [nx, ny] = CT_RIENG["CT-26"]!.neo;
    const sau: Loc = (_c, a, x, y) =>
      a > 200 && x < nx - 32 && Math.abs(y - ny) > 12 && Math.abs(y - ny) < 26;
    const trai = [1, 2, 4].map((k) => Math.min(...loc(khung("CT-26", k), sau).map((p) => p[0])));
    expect(trai[1]!).toBeLessThan(trai[0]! - 10);
    const cot = (c: number) =>
      tb(
        loc(khung("CT-26", 4), (m, a, x, y) => sau(m, a, x, y) && mau(c)(m, a, x, y)).map(
          (p) => p[0],
        ),
      );
    expect(cot(0xfff6cc)).toBeGreaterThan(cot(0x24100c) + 25);
    for (const k of [0, 1, 2, 3, 4])
      expect(
        dem(khung("CT-26", k), (_c, a, x, y) => a > 100 && Math.hypot(x - nx, y - ny) < 16),
      ).toBe(0);
  });

  it("CT-27 Tiếng hú: sóng âm toả đúng SÁU hướng, vành cung lan ra ngoài dần", () => {
    const trang: Loc = ([r, g], a) => a > 180 && r > 225 && g > 240;
    const R = [0, 1, 2, 3].map((k) => Math.max(...banKinh("CT-27", k, trang)));
    for (let i = 1; i < 4; i++) expect(R[i]!).toBeGreaterThan(R[i - 1]! + 6);
    const f = khung("CT-27", 2);
    const goc = Array.from({ length: 360 }, (_, g) => g).filter((g) =>
      [88, 90, 92, 94].some((r) => {
        const [x, y] = [
          112 + Math.cos((g * Math.PI) / 180) * r,
          112 + Math.sin((g * Math.PI) / 180) * r,
        ];
        const i = (Math.floor(y) * f.w + Math.floor(x)) * 4;
        return trang([f.data[i]!, f.data[i + 1]!, f.data[i + 2]!], f.data[i + 3]!, x, y);
      }),
    );
    const huong = goc.filter((g, i) => g - (i ? goc[i - 1]! : goc.at(-1)! - 360) > 7).length;
    expect(huong).toBe(6);
  });

  it("CT-28 Xé nát gió: hai hàm nanh khép dần vào trục giữa, cắn xong thì vỡ (hết nanh)", () => {
    const [nx, ny] = CT_RIENG["CT-28"]!.neo;
    const nanh = mau(0x4c68ac, 180);
    const ho = (k: number, s: number) =>
      tb(
        loc(
          khung("CT-28", k),
          (c, a, x, y) => nanh(c, a, x, y) && x > nx + 40 && (y - ny) * s > 0,
        ).map((p) => Math.abs(p[1] - ny)),
      );
    for (const s of [-1, 1])
      for (const k of [2, 3])
        expect(ho(k, s), `hàm ${s} khung ${k}`).toBeLessThan(ho(k - 1, s) - 8);
    const vien = (k: number) =>
      dem(khung("CT-28", k), ([r, g, b], a) => a > 200 && r < 40 && g < 50 && b < 90);
    expect(vien(3)).toBeGreaterThan(400);
    expect(vien(4)).toBeLessThan(vien(3) / 4);
  });

  it("CT-29 Phệ nguyệt: trăng bị cắn thêm từng miếng nhỏ máu, bóng trăng kéo dài sau lưng, cuối cùng rạn vỡ", () => {
    const nx = CT_RIENG["CT-29"]!.neo[0];
    const mieng = [0, 1, 2, 3].map((k) => dem(khung("CT-29", k), mau(0xb01c38)));
    expect(mieng[0]).toBe(0);
    for (let i = 1; i < 4; i++) expect(mieng[i]!).toBeGreaterThan(mieng[i - 1]! + 8);
    // khung 2 và 3 cùng cỡ trăng: thêm miếng cắn thì thân trăng (trắng + xanh nhạt) phải hụt đi
    const dac = (k: number) =>
      dem(
        khung("CT-29", k),
        ([r, g, b], a, x) => a > 240 && x > nx && r > 130 && g > 170 && b > 220,
      );
    expect(dac(3)).toBeLessThan(dac(2) - 50);
    expect(dac(6)).toBeLessThan(dac(3) / 4);
    const duoi = [0, 1, 2].map((k) =>
      Math.min(...loc(khung("CT-29", k), (_c, a) => a > 120).map((p) => p[0])),
    );
    expect(duoi[1]!).toBeLessThan(duoi[0]! - 15);
    expect(duoi[2]!).toBeLessThan(duoi[1]! - 15);
  });

  it("CT-30 Thiên Lang Khiếu: TÁM mặt trăng đủ pha từ tối tới tròn rồi khuyết lại, vòng nở ra dần", () => {
    const toi = mau(0x2a3670);
    const R = [0, 1, 2].map((k) => tb(banKinh("CT-30", k, toi)));
    expect(R[1]!).toBeGreaterThan(R[0]! + 20);
    expect(R[2]!).toBeGreaterThan(R[1]! + 15);
    const f = khung("CT-30", 2);
    const pha = Array.from({ length: 8 }, (_, i) => {
      const g = -Math.PI / 2 + 0.32 + (i / 8) * Math.PI * 2;
      const [cx, cy] = [127 + Math.cos(g) * 104, 127 + Math.sin(g) * 104];
      const trong: Loc = (_c, a, x, y) => a > 200 && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < 9;
      const n = dem(f, trong);
      expect(n, `trăng ${i}`).toBeGreaterThan(230);
      return dem(f, (c, a, x, y) => trong(c, a, x, y) && c[0] > 130) / n;
    });
    expect(pha[0]!).toBeLessThan(0.15);
    expect(Math.max(...pha)).toBeGreaterThan(0.95);
    for (const i of [1, 2, 3]) expect(pha[i]!).toBeGreaterThan(pha[i - 1]! + 0.1);
    for (const i of [5, 6, 7]) expect(pha[i]!).toBeLessThan(pha[i - 1]!);
    // trăng lên sáng bên phải, trăng tàn sáng bên trái
    for (const [i, ben] of [
      [2, 1],
      [6, -1],
    ] as const) {
      const g = -Math.PI / 2 + 0.32 + (i / 8) * Math.PI * 2;
      const [cx, cy] = [127 + Math.cos(g) * 104, 127 + Math.sin(g) * 104];
      const sang = loc(
        f,
        ([r], a, x, y) => a > 200 && r > 130 && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < 9,
      );
      expect(
        (tb(sang.map((q) => q[0] + 0.5)) - cx) * ben,
        `bên sáng của trăng ${i}`,
      ).toBeGreaterThan(2);
    }
  });
});

describe("Thiên Lang Vương (máu, trăng) và Huyết Hải Lão Ma: nét nhận dạng từng chiêu", () => {
  const mau =
    (hex: number, nguong = 200): Loc =>
    ([r, g, b], a) =>
      a > nguong && r === hex >> 16 && g === ((hex >> 8) & 255) && b === (hex & 255);
  /** Màu của điểm (x, y); alpha <= 0 thì `null`. */
  const diem = (ma: string, k: number, x: number, y: number) => {
    const f = khung(ma, k);
    const i = (Math.floor(y) * f.w + Math.floor(x)) * 4;
    return f.data[i + 3]! > 100 ? ([f.data[i]!, f.data[i + 1]!, f.data[i + 2]!] as const) : null;
  };
  const cap = (xs: number[], cach: number) =>
    xs.filter((x, i) => !i || x - xs[i - 1]! > cach).length;

  it("CT-31 Vũng huyết nguyệt: trăng KHUYẾT soi lệch trái đáy vũng, bị cắt thành lát ngang; vòng lặp 2-5", () => {
    expect(CT_RIENG["CT-31"]!.pha).toEqual({ lap: [2, 5] });
    const trang: Loc = ([r, g], a, x, y) =>
      a > 150 && a < 165 && r > 220 && g > 90 && Math.hypot(x - 72, y - 72) < 50;
    for (const k of [2, 3, 4, 5]) {
      const P = loc(khung("CT-31", k), trang);
      expect(P.length).toBeGreaterThan(700);
      expect(tb(P.map((p) => p[0]))).toBeLessThan(72 - 12);
      expect(
        cap(
          [...new Set(P.map((p) => p[1]))].sort((a, b) => a - b),
          1,
        ),
      ).toBeGreaterThan(12);
    }
  });

  it("CT-32 Mưa vuốt trăng: đúng BA vuốt rơi từ trên xuống, chạm đất thì thành khe tối dài gấp đôi", () => {
    const chinh: Loc = ([r, g, b], a) => a > 220 && r > 185 && g > 205 && b > 225;
    const trong = (k: number) =>
      loc(khung("CT-32", k), (c, a, x, y) => chinh(c, a, x, y) && Math.hypot(x - 57, y - 57) < 46);
    const y = [0, 1, 2].map((k) => tb(trong(k).map((p) => p[1])));
    expect(y[1]!).toBeGreaterThan(y[0]! + 10);
    expect(y[2]!).toBeGreaterThan(y[1]! + 6);
    expect(
      cap(
        trong(2)
          .filter((p) => p[1] === 57)
          .map((p) => p[0]),
        3,
      ),
    ).toBe(3);
    const khe: Loc = ([r, g, b], a) => a > 230 && r < 60 && g < 75 && b < 115;
    expect(dem(khung("CT-32", 4), khe)).toBeGreaterThan(300);
    const cao = (k: number, f: Loc) => {
      const ys = loc(khung("CT-32", k), f).map((p) => p[1]);
      return Math.max(...ys) - Math.min(...ys);
    };
    expect(cao(4, khe)).toBeGreaterThan(cao(0, chinh) * 1.8);
  });

  it("CT-33 Triệu Ngân Nguyệt Lang: trăng tròn mọc lên, rồi bị xé thành lát rời nhau; không vẽ sói", () => {
    const bac = mau(0xdcecff);
    const dinh = [1, 2].map((k) => Math.min(...loc(khung("CT-33", k), bac).map((p) => p[1])));
    expect(dinh[1]!).toBeLessThan(dinh[0]! - 15);
    // bề ngang phần ruột trăng rỗng ra khi các lát trượt khỏi nhau
    const ho = (k: number) => {
      let n = 0;
      for (let y = 24; y < 60; y++)
        for (let x = 36; x < 68; x++) if (diem("CT-33", k, x, y) === null) n++;
      return n;
    };
    expect([ho(2), ho(3)]).toEqual([0, 0]);
    expect(ho(5)).toBeGreaterThan(60);
  });

  it("CT-34 Yêu huyết tái sinh: dải máu dâng từ chân lên, máu trong trăng đầy dần, xong thì chân dải rút lên trăng", () => {
    expect(CT_RIENG["CT-34"]!.pha).toEqual({ lap: [2, 5] });
    const do_: Loc = ([r, g, b], a) => a > 200 && r > 120 && g < 130 && b < 110;
    const tren = [0, 1].map((k) => Math.min(...loc(khung("CT-34", k), do_).map((p) => p[1])));
    expect(tren[1]!).toBeLessThan(tren[0]! - 25);
    const day = [1, 2, 3, 4, 5].map((k) =>
      dem(
        khung("CT-34", k),
        (c, a, x, y) => do_(c, a, x, y) && Math.hypot(x + 0.5 - 58, y + 0.5 - 15) < 9,
      ),
    );
    for (let i = 1; i < 5; i++) expect(day[i]!).toBeGreaterThan(day[i - 1]!);
    const thap = (k: number) =>
      dem(khung("CT-34", k), (c, a, x, y) => do_(c, a, x, y) && y > 66 && y < 92);
    expect(thap(6)).toBeLessThan(thap(5) / 4);
  });

  it("CT-35 Huyết ảnh đoạt mệnh: sọ xương hàm mở ra khép vào, SÁU dải máu kéo dài sau gáy, cuối cùng sọ vỡ", () => {
    const xuong: Loc = ([r, g, b], a) => a > 200 && r > 210 && g > 180 && b > 150 && b < 232;
    const so = [0, 1, 2, 3, 4, 5, 6].map((k) => dem(khung("CT-35", k), xuong));
    for (const k of [1, 2, 3, 4]) expect(so[k]!).toBeGreaterThan(250);
    expect(so[6]).toBe(0);
    const cam = [0, 2].map((k) => Math.max(...loc(khung("CT-35", k), xuong).map((p) => p[1])));
    expect(cam[1]!).toBeGreaterThan(cam[0]! + 3);
    const duoi: Loc = ([r, g, b], a) => a > 180 && r > 180 && g < 130 && b < 110;
    const trai = [0, 1, 2].map((k) =>
      Math.min(...loc(khung("CT-35", k), (_c, a, x) => a > 180 && x > 0).map((p) => p[0])),
    );
    expect(trai[2]!).toBeLessThan(trai[0]! - 40);
    const cot = [70, 74, 78, 82].map((x) =>
      cap(
        loc(khung("CT-35", 3), (c, a, u, v) => u === x && duoi(c, a, u, v)).map((p) => p[1]),
        2,
      ),
    );
    expect(cot.filter((n) => n >= 6 && n <= 8).length).toBeGreaterThanOrEqual(2);
  });

  it("CT-36 Thần thức trấn áp: mắt mở to dần, tròng đỏ ôm khoảng trống con ngươi, gai toả cả trên lẫn dưới", () => {
    const mi: Loc = mau(0xe8c0ff, 240);
    const ho = [0, 1, 2].map((k) => {
      const ys = loc(khung("CT-36", k), (c, a, x, y) => mi(c, a, x, y) && Math.abs(x - 70) < 2).map(
        (p) => p[1],
      );
      return Math.min(...ys.filter((y) => y > 117)) - Math.max(...ys.filter((y) => y < 117));
    });
    expect(ho[1]!).toBeGreaterThan(ho[0]! + 15);
    expect(ho[2]!).toBeGreaterThan(ho[1]! + 15);
    const trong = loc(khung("CT-36", 2), ([r, g, b], a) => a > 220 && r > 120 && g < 120 && b < 100)
      .map(([x, y]) => Math.hypot(x + 0.5 - 117, y + 0.5 - 117))
      .filter((r) => r < 58);
    expect(trong.length).toBeGreaterThan(3000);
    expect(Math.min(...trong)).toBeGreaterThan(32);
    for (const s of [-1, 1])
      expect(
        dem(khung("CT-36", 2), (_c, a, _x, y) => a > 200 && (y - 117) * s > 80),
      ).toBeGreaterThan(150);
  });

  it("CT-37 Vũng huyết tế: BẢY bàn tay trồi lên rồi chìm, hai cánh xoáy quay đều; vòng lặp 2-5", () => {
    expect(CT_RIENG["CT-37"]!.pha).toEqual({ lap: [2, 5] });
    const tay: Loc = (c, a) => a > 235 && c[0] > 180;
    const cho = [
      [-19, -40],
      [23, -37],
      [-49, -12],
      [47, -6],
      [-34, 26],
      [36, 32],
      [2, 50],
    ] as const;
    const soTay = (k: number) =>
      cho.map(([x, y]) =>
        dem(
          khung("CT-37", k),
          (c, a, u, v) =>
            tay(c, a, u, v) && Math.abs(u - 72 - x) < 9 && v - 72 - y < 7 && v - 72 - y > -20,
        ),
      );
    for (const k of [2, 3, 4, 5]) for (const n of soTay(k)) expect(n).toBeGreaterThan(45);
    for (const k of [0, 7]) expect(soTay(k).every((n) => n < 20)).toBe(true);
    // hai cánh xoáy ở bán kính 24: mỗi khung quay thêm 45 độ, cùng một chiều (góc tính theo nửa vòng vì hai cánh đối nhau)
    const goc = [2, 3, 4, 5].map((k) => {
      let [c, s] = [0, 0];
      for (let g = 0; g < 360; g++) {
        const r = (g * Math.PI) / 180;
        const p = diem("CT-37", k, 72 + Math.cos(r) * 24, 72 + Math.sin(r) * 24);
        if (p && p[0] > 170) [c, s] = [c + Math.cos(2 * r), s + Math.sin(2 * r)];
      }
      return (Math.atan2(s, c) * 90) / Math.PI;
    });
    for (let i = 1; i < 4; i++) {
      const lech = (((goc[i]! - goc[i - 1]!) % 180) + 180) % 180;
      expect(Math.abs(lech - 45), `khung ${i + 2}: quay ${lech}`).toBeLessThan(10);
    }
  });

  it("CT-38 Huyết tế: NĂM ngọn nến thắp từ khung 1, khung 6 lửa phụt lớn gấp rưỡi, khung cuối tắt hết", () => {
    expect(CT_RIENG["CT-38"]!.pha).toEqual({ lap: [2, 5] });
    const nen = [0, 1, 2, 3, 4].map((i) => {
      const g = Math.PI / 2 + (i * Math.PI * 2) / 5;
      return [60 + Math.cos(g) * 47, 74 + Math.sin(g) * 28 - 14 - (i % 2) * 2] as const;
    });
    const loi: Loc = ([r, g, b], a) => a > 220 && r > 200 && g > 150 && g < 215 && b > 225;
    const lua = (k: number) =>
      nen.map(([x, y]) =>
        dem(
          khung("CT-38", k),
          (c, a, u, v) => loi(c, a, u, v) && Math.abs(u - x) < 12 && v < y + 6 && v > y - 34,
        ),
      );
    expect(lua(0)).toEqual([0, 0, 0, 0, 0]);
    for (const k of [1, 2, 3, 4, 5, 6])
      for (const n of lua(k)) expect(n, `khung ${k}`).toBeGreaterThan(0);
    const tong = (k: number) => lua(k).reduce((a, b) => a + b, 0);
    expect(tong(6)).toBeGreaterThan(tong(4) * 1.5);
    expect(lua(7)).toEqual([0, 0, 0, 0, 0]);
  });
});

describe("Huyết Ma Hộ Pháp (sắt, ngà, vàng, máu): nét nhận dạng từng chiêu", () => {
  const nga: Loc = ([r, g, b], a) => a > 200 && r > 215 && g > 200 && b > 165;
  /** Số cụm liền nhau (8 hướng) có ít nhất `it` điểm, kèm tâm từng cụm. */
  const cum = (P: [number, number][], it: number) => {
    const con = new Set(P.map(([x, y]) => y * 1000 + x));
    const ra: [number, number][] = [];
    for (const dau of [...con]) {
      if (!con.delete(dau)) continue;
      const q = [dau];
      for (const o of q)
        for (const d of [1, -1, 1000, -1000, 1001, 999, -1001, -999])
          if (con.delete(o + d)) q.push(o + d);
      if (q.length >= it)
        ra.push([tb(q.map((o) => o % 1000)), tb(q.map((o) => Math.floor(o / 1000)))]);
    }
    return ra;
  };

  it("CT-39 Phế huyết trảo: NĂM móng ngà vươn ra rồi co về, để lại năm rãnh máu ở chỗ móng đã bấm", () => {
    const [nx, ny] = CT_RIENG["CT-39"]!.neo;
    const mong = [0, 1, 2, 3].map((k) => cum(loc(khung("CT-39", k), nga), 8));
    for (const [k, c] of mong.entries()) expect(c.length, `khung ${k}`).toBe(5);
    const xa = mong.map((c) => tb(c.map(([x, y]) => Math.hypot(x - nx, y - ny))));
    expect(xa[1]!).toBeGreaterThan(xa[0]! + 30);
    expect(xa[2]!).toBeGreaterThan(xa[1]! + 10);
    expect(xa[3]!).toBeLessThan(xa[2]! - 20);
    const ranh: Loc = ([r, g, b], a, x, y) =>
      a > 200 && r < 110 && g < 25 && b < 40 && Math.hypot(x - nx, y - ny) > 112;
    expect(cum(loc(khung("CT-39", 3), ranh), 40).length).toBe(5);
    expect(cum(loc(khung("CT-39", 1), ranh), 40).length).toBe(0);
  });

  it("CT-40 Hộ Pháp lao tới: HAI sừng ngà chụm mũi về trước, giữa để trống; bốn dây xích dài dần; hết đà sừng gãy", () => {
    const [nx, ny] = CT_RIENG["CT-40"]!.neo;
    for (const k of [2, 3, 4, 5]) {
      const P = loc(khung("CT-40", k), nga);
      for (const s of [-1, 1])
        expect(P.filter((p) => (p[1] - ny) * s > 18).length).toBeGreaterThan(80);
      // lòng giữa hai sừng không bị ngà che
      expect(P.filter(([x, y]) => x > nx && x < nx + 28 && Math.abs(y - ny) < 12).length).toBe(0);
    }
    const sat: Loc = ([r, g, b], a, x) => a > 200 && b > r + 15 && b > g && x < nx - 14;
    const trai = [0, 1, 2].map((k) => Math.min(...loc(khung("CT-40", k), sat).map((p) => p[0])));
    expect(trai[1]!).toBeLessThan(trai[0]! - 20);
    expect(trai[2]!).toBeLessThan(trai[1]! - 20);
    const hang = loc(khung("CT-40", 3), (c, a, x, y) => sat(c, a, x, y) && x > 88 && x < 100).map(
      (p) => p[1],
    );
    const day = [...new Set(hang)].sort((a, b) => a - b);
    expect(day.filter((y, i) => !i || y - day[i - 1]! > 3).length).toBe(4);
    // phần trước vành sắt: hai sừng liền = hai mảnh, sừng gãy = bốn mảnh
    const manhSung = (k: number) =>
      cum(
        loc(khung("CT-40", k), (_c, a, x) => a > 100 && x > nx + 10),
        12,
      ).length;
    expect([manhSung(1), manhSung(6)]).toEqual([2, 4]);
  });

  it("CT-41 Huyết ảnh đoạt mệnh: SÁU bóng, mỗi bóng ôm một đốm hồn xanh trắng, bay xa dần khỏi trùm và xoay một chiều", () => {
    const hon: Loc = ([r, g, b], a) => a > 170 && b > 190 && b > r + 15 && g > r;
    const cua = [0, 1, 2].map((k) => cum(loc(khung("CT-41", k), hon), 5));
    for (const [k, c] of cua.entries()) expect(c.length, `khung ${k}`).toBe(6);
    const xa = cua.map((c) => tb(c.map(([x, y]) => Math.hypot(x - 127, y - 127))));
    expect(xa[1]!).toBeGreaterThan(xa[0]! + 15);
    expect(xa[2]!).toBeGreaterThan(xa[1]! + 12);
    const goc = cua.map((c) => {
      const g = c.map(([x, y]) => 6 * Math.atan2(y - 127, x - 127));
      return Math.atan2(tb(g.map(Math.sin)), tb(g.map(Math.cos)));
    });
    for (let i = 1; i < 3; i++) expect(Math.sin(goc[i]! - goc[i - 1]!)).toBeGreaterThan(0.3);
    // mặt nạ ngà dưới mũ trùm
    expect(cum(loc(khung("CT-41", 2), nga), 25).length).toBe(6);
  });

  it("CT-42 Huyết trì: sen TÁM cánh nở giữa ao viền vàng, nhuỵ vàng; vòng lặp 2-5", () => {
    expect(CT_RIENG["CT-42"]!.pha).toEqual({ lap: [2, 5] });
    /** Số nét viền cánh sẫm cắt qua vòng tròn bán kính `r`: mỗi cánh hai nét. */
    const vien = (k: number, r: number) => {
      const f = khung("CT-42", k);
      const co = Array.from({ length: 720 }, (_, g) => {
        const q = (g * Math.PI) / 360;
        const i = Math.floor(72 + Math.sin(q) * r) * f.w + Math.floor(72 + Math.cos(q) * r);
        return f.data[i * 4 + 3]! > 245 && f.data[i * 4]! < 90;
      });
      return co.filter((c, g) => c && !co[(g + 719) % 720] && !co[(g + 718) % 720]).length;
    };
    for (const k of [2, 3, 4, 5]) {
      expect(vien(k, 38), `khung ${k}`).toBe(16);
      expect(
        dem(
          khung("CT-42", k),
          ([r, g, b], a, x, y) =>
            a > 230 && r > 150 && g > 100 && b < 170 && Math.hypot(x - 72, y - 72) < 8,
        ),
      ).toBeGreaterThan(120);
    }
    expect(vien(1, 38)).toBe(0);
  });

  it("CT-43 Huyết vũ: giọt lớn rơi xuống, vương miện nhiều gai bật cao rồi sụp, gợn lan ra tới mép", () => {
    const do_: Loc = ([r, g, b], a, x) =>
      a > 220 && r > 120 && g < 130 && b < 110 && Math.abs(x - 57) < 9;
    const giotY = [0, 1].map((k) => tb(loc(khung("CT-43", k), do_).map((p) => p[1])));
    expect(giotY[1]!).toBeGreaterThan(giotY[0]! + 12);
    /** Số lõi đỏ của các gai cắt qua hàng `y` (gai sát nhau chỉ cách nhau bằng viền sẫm). */
    const gai = (k: number, y: number) => {
      const xs = loc(
        khung("CT-43", k),
        ([r], a, x, v) => v === y && a > 220 && r > 130 && Math.abs(x - 57) < 33,
      ).map((p) => p[0]);
      return xs.filter((x, i) => !i || x - xs[i - 1]! > 1).length;
    };
    const hang = Array.from({ length: 15 }, (_, i) => gai(3, 32 + i));
    expect(Math.max(...hang), hang.join()).toBeGreaterThanOrEqual(7);
    const dinh = (k: number) =>
      Math.min(
        ...loc(khung("CT-43", k), (_c, a, x) => a > 200 && Math.abs(x - 57) < 14)
          .map((p) => p[1])
          .filter((y) => y > 16),
      );
    expect(dinh(3)).toBeLessThan(dinh(5) - 8);
    const mep = [2, 3, 5].map((k) =>
      Math.max(
        ...loc(khung("CT-43", k), (_c, a) => a > 100).map(([x, y]) => Math.hypot(x - 57, y - 57)),
      ),
    );
    expect(mep[1]!).toBeGreaterThan(mep[0]!);
    expect(mep[2]!).toBeGreaterThan(48);
  });

  it("CT-44 Triệu Ngạ Quỷ: bát cơm vơi dần rồi nứt đôi, HAI đốm ma trơi xanh bay xa nhau; không vẽ quỷ", () => {
    const com = [2, 3, 4, 5].map((k) =>
      dem(khung("CT-44", k), (c, a, x, y) => nga(c, a, x, y) && y < 52),
    );
    expect(com[1]!).toBeLessThan(com[0]! * 0.75);
    expect(com[2]!).toBeLessThan(com[1]! * 0.6);
    expect(com[3]!).toBeLessThan(com[2]!);
    const giua = (k: number) =>
      dem(khung("CT-44", k), (_c, a, x, y) => a > 120 && Math.abs(x - 52) < 3 && y > 54 && y < 76);
    expect(giua(3)).toBeGreaterThan(80);
    expect(giua(6)).toBeLessThan(12);
    const lua: Loc = ([r, g, b], a) => a > 120 && g > r + 30 && g > b;
    const cach = [5, 6].map((k) => {
      const c = cum(loc(khung("CT-44", k), lua), 30);
      expect(c.length, `khung ${k}`).toBe(2);
      return Math.abs(c[0]![0] - c[1]![0]);
    });
    expect(cach[1]!).toBeGreaterThan(cach[0]! + 20);
  });
});

describe("hai trùm giao long (đá cổ / long huyết): nét nhận dạng từng chiêu", () => {
  const cum = (P: [number, number][], it: number) => {
    const con = new Set(P.map(([x, y]) => y * 1000 + x));
    const ra: [number, number][] = [];
    for (const dau of [...con]) {
      if (!con.delete(dau)) continue;
      const q = [dau];
      for (const o of q)
        for (const d of [1, -1, 1000, -1000, 1001, 999, -1001, -999])
          if (con.delete(o + d)) q.push(o + d);
      if (q.length >= it)
        ra.push([tb(q.map((o) => o % 1000)), tb(q.map((o) => Math.floor(o / 1000)))]);
    }
    return ra;
  };
  const ngoc: Loc = ([r, g, b], a) => a > 200 && g > 220 && g > r + 5 && b > 150;
  const vang: Loc = ([r, g, b], a) => a > 200 && r > 215 && g > 150 && b < 225 && r > b + 25;
  const trang: Loc = ([r, g, b], a) => a > 200 && r > 225 && g > 235 && b > 235;
  const maxX = (ma: string, k: number, f: Loc) =>
    Math.max(...loc(khung(ma, k), f).map((p) => p[0]));

  it("CT-45 Mãnh Phác: BA phiến đá ghép mũi húc có dấu khắc sáng, đá lát dựng dài dần hai bên, cuối cùng mũi vỡ rời", () => {
    const [nx, ny] = CT_RIENG["CT-45"]!.neo;
    for (const k of [2, 3, 4]) {
      const P = loc(khung("CT-45", k), (c, a, x, y) => ngoc(c, a, x, y) && x > nx - 6);
      expect(P.filter((p) => p[1] < ny - 12).length, `khung ${k}`).toBeGreaterThan(15);
      expect(P.filter((p) => p[1] > ny + 12).length, `khung ${k}`).toBeGreaterThan(15);
      expect(P.filter((p) => Math.abs(p[1] - ny) < 9 && p[0] > nx + 18).length).toBeGreaterThan(10);
    }
    const trai = [0, 1, 2].map((k) =>
      Math.min(
        ...loc(khung("CT-45", k), (_c, a, _x, y) => a > 180 && Math.abs(y - ny) > 20).map(
          (p) => p[0],
        ),
      ),
    );
    expect(trai[1]!).toBeLessThan(trai[0]! - 20);
    expect(trai[2]!).toBeLessThan(trai[1]! - 20);
    const khoi = (k: number) =>
      cum(
        loc(khung("CT-45", k), (_c, a, x) => a > 60 && x > nx - 2),
        25,
      );
    // vỡ: hai má đá dạt ra xa trục hơn lúc còn ghép
    const xaTruc = (k: number) => Math.max(...khoi(k).map((c) => Math.abs(c[1] - ny)));
    expect(xaTruc(7)).toBeGreaterThan(xaTruc(3) + 2);
  });

  it("CT-46 Hàn Giao Thổ Tức: BẢY dải râu sương toả ra, đầu dải cuộn xoắn (tia ngang cắt đầu dải nhiều lần)", () => {
    const [nx, ny] = CT_RIENG["CT-46"]!.neo;
    const suong: Loc = ([r, g, b], a) => a > 200 && r > 130 && g > 180 && b > 190;
    const f = khung("CT-46", 2);
    // đi theo cung bán kính 66: mỗi dải một lần cắt
    let [n, truoc] = [0, false];
    for (let g = -58; g <= 58; g += 0.4) {
      const q = (g * Math.PI) / 180;
      const [x, y] = [Math.floor(nx + Math.cos(q) * 66), Math.floor(ny + Math.sin(q) * 66)];
      const i = (y * f.w + x) * 4;
      const nay = suong([f.data[i]!, f.data[i + 1]!, f.data[i + 2]!], f.data[i + 3]!, x, y);
      if (nay && !truoc) n++;
      truoc = nay;
    }
    expect(n).toBe(7);
    expect(maxX("CT-46", 1, suong)).toBeGreaterThan(maxX("CT-46", 0, suong) + 30);
    expect(maxX("CT-46", 2, suong)).toBeGreaterThan(maxX("CT-46", 1, suong) + 20);
    // lỗ trống nằm GIỮA vòng cuộn của dải trên cùng: bốn phía đều có nét
    const P = loc(f, suong).filter((p) => p[1] < 50);
    const [cx, cy] = [Math.max(...P.map((p) => p[0])) - 12, Math.min(...P.map((p) => p[1])) + 12];
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const)
      expect(
        P.some(([x, y]) =>
          [5, 6, 7, 8, 9, 10, 11, 12, 13].some(
            (r) => Math.abs(x - cx - dx * r) < 1 && Math.abs(y - cy - dy * r) < 1,
          ),
        ),
      ).toBe(true);
  });

  it("CT-47 Hàn Triều (Lão Giao): MỘT đầu sóng bạc trải hết bề ngang, đi hết đường; sau lưng còn vệt nước, không có thân giao", () => {
    const X = [0, 1, 2, 3, 4, 5].map((k) => {
      const P = loc(khung("CT-47", k), (c, a, x, y) => trang(c, a, x, y) && a > 235);
      const ys = P.map((p) => p[1]);
      expect(Math.max(...ys) - Math.min(...ys), `khung ${k}`).toBeGreaterThan(40);
      return tb(P.map((p) => p[0]));
    });
    for (let i = 1; i < 6; i++) expect(X[i]!).toBeGreaterThan(X[i - 1]! + 20);
    expect(X[5]!).toBeGreaterThan(205);
    const vet = loc(khung("CT-47", 4), (_c, a, x) => a > 40 && a < 210 && x > 90 && x < 170);
    expect(vet.length).toBeGreaterThan(900);
    // vệt nước là vùng nguy hiểm: phải nổi trên cỏ sáng (đo: bản nhạt cũ 32 và 18, bản này 63 và 47)
    for (const [k, nguong] of [
      [4, 56],
      [5, 41],
    ] as const) {
      const p = khung("CT-47", k);
      let tong = 0;
      for (let y = 8; y < 52; y++)
        for (let x = 100; x < 140; x++) {
          const i = (y * p.w + x) * 4;
          const d = [130, 176, 96].map((c, j) => ((c - p.data[i + j]!) * p.data[i + 3]!) / 255);
          tong += Math.hypot(...d);
        }
      expect(tong / (44 * 40), `khung ${k}`).toBeGreaterThan(nguong);
    }
    // sau đầu sóng không có thứ gì đặc
    expect(dem(khung("CT-47", 4), (_c, a, x) => a > 235 && x > 60 && x < 160)).toBeLessThan(400);
  });

  it("CT-48 Giao Long Ngâm (Lão Giao): dấu khắc sáng chạy qua BA vòng phiến từ trong ra ngoài, phiến nảy so le", () => {
    const r = [0, 1, 2, 3].map((k) =>
      tb(loc(khung("CT-48", k), ngoc).map(([x, y]) => Math.hypot(x - 102, y - 102))),
    );
    expect(Math.abs(r[1]! - r[0]!)).toBeLessThan(8);
    expect(r[2]!).toBeGreaterThan(r[1]! + 18);
    expect(r[3]!).toBeGreaterThan(r[2]! + 18);
    expect(dem(khung("CT-48", 4), ngoc)).toBe(0);
    // mặt phiến đang bật đục hơn phiến nằm yên: đếm theo cung, vòng 6 / 10 / 14 phiến thì 3 / 5 / 7 phiến bật
    const canh = [1, 2, 3].map((k, i) => {
      const [so, lech] = (
        [
          [6, 0.2],
          [10, 0.55],
          [14, 0.1],
        ] as const
      )[i]!;
      const o = Array.from({ length: so }, () => 0);
      for (const [x, y] of loc(khung("CT-48", k), (_c, a) => a > 195 && a < 215)) {
        const q = (Math.atan2(y + 6.5 - 102, x + 0.5 - 102) + lech) / (Math.PI * 2);
        o[Math.floor((((q % 1) + 1) % 1) * so)]!++;
      }
      return o.filter((n) => n > 60).length;
    });
    expect(canh).toEqual([3, 5, 7]);
  });

  it("CT-49 Hàn Triều (Giao Vương): HAI thân giao đỏ và lam bện qua nhau, đổi bên nhiều lần, lao tới cuối đường", () => {
    const do_: Loc = ([r, g, b], a) => a > 235 && r > 180 && g < 130 && b < 110;
    const lam: Loc = ([r, _g, b], a) => a > 235 && b > 190 && b > r + 40;
    const f = 3;
    // dấu (đỏ ở trên hay dưới lam) dọc thân
    const dau: number[] = [];
    for (let x = 90; x < 164; x++) {
      const y = (l: Loc) =>
        loc(
          khung("CT-49", f),
          (c, a, u, v) => u === x && Math.abs(v - 30) < 21 && l(c, a, u, v),
        ).map((p) => p[1]);
      const [p, q] = [y(do_), y(lam)];
      if (p.length > 1 && q.length > 1) dau.push(Math.sign(tb(p) - tb(q)));
    }
    const doi = dau.filter((s, i) => i && s && s !== dau[i - 1]).length;
    expect(doi).toBeGreaterThanOrEqual(2);
    const dauX = [1, 2, 3, 4].map((k) => Math.max(maxX("CT-49", k, do_), maxX("CT-49", k, lam)));
    for (let i = 1; i < 4; i++) expect(dauX[i]!).toBeGreaterThan(dauX[i - 1]! + 25);
    expect(dauX[3]!).toBeGreaterThan(225);
  });

  it("CT-50 Long Tức: MỘT con giao bơi vòng quanh, đầu có hai mầm sừng ngà, thân dài dần, lòng vòng trống", () => {
    const sung: Loc = ([r, g, b], a) => a > 240 && r > 245 && g > 240 && b > 200 && b < 235;
    const goc = [0, 1, 2].map((k) => {
      const P = loc(khung("CT-50", k), sung);
      expect(P.length, `khung ${k}`).toBeGreaterThan(20);
      return Math.atan2(tb(P.map((p) => p[1])) - 122, tb(P.map((p) => p[0])) - 122);
    });
    for (let i = 1; i < 3; i++) {
      const quay = (goc[i]! - goc[i - 1]! + Math.PI * 4) % (Math.PI * 2);
      expect(quay).toBeGreaterThan(0.8);
      expect(quay).toBeLessThan(1.8);
    }
    // số độ quanh tâm có thân giao (đỏ sẫm bán trong)
    const than = (k: number) =>
      new Set(
        loc(khung("CT-50", k), ([r, g, b], a) => a > 120 && a < 200 && r > g + 40 && b < 80).map(
          ([x, y]) => Math.round((Math.atan2(y - 122, x - 122) * 180) / Math.PI / 5),
        ),
      ).size;
    expect(than(1)).toBeGreaterThan(than(0) + 8);
    expect(than(2)).toBeGreaterThan(than(1) + 8);
    for (const k of [0, 1, 2, 3])
      expect(dem(khung("CT-50", k), (_c, _a, x, y) => Math.hypot(x - 122, y - 122) < 33)).toBe(0);
  });

  it("CT-51 Giao Long Ngâm (Giao Vương): vòng sóng lan ra, sợi vàng và sợi máu ngược pha, mỗi sợi TÁM múi", () => {
    const xa = (k: number, f: Loc) => {
      const r = Array.from({ length: 360 }, () => 0);
      for (const [x, y] of loc(khung("CT-51", k), f)) {
        const g = Math.floor(
          ((Math.atan2(y + 0.5 - 102, x + 0.5 - 102) * 180) / Math.PI + 360) % 360,
        );
        r[g] = Math.max(r[g]!, Math.hypot(x + 0.5 - 102, y + 0.5 - 102));
      }
      return r;
    };
    const tbR = [0, 1, 2, 3].map((k) => tb(xa(k, vang).filter((r) => r > 0)));
    for (let i = 1; i < 4; i++) expect(tbR[i]!).toBeGreaterThan(tbR[i - 1]! + 12);
    // thành phần Fourier bậc 8 của bán kính mép sợi vàng áp đảo các bậc khác
    const r = xa(3, vang);
    const bac = (n: number) => {
      let [c, s] = [0, 0];
      r.forEach((v, g) => {
        c += v * Math.cos((n * g * Math.PI) / 180);
        s += v * Math.sin((n * g * Math.PI) / 180);
      });
      return Math.hypot(c, s);
    };
    for (const n of [3, 4, 5, 6, 7, 9, 10, 11, 12])
      expect(bac(8), `bậc ${n}`).toBeGreaterThan(bac(n) * 2);
  });

  it("CT-52 Yêu Huyết Tái Sinh (Giao Vương): san hô hai bên mọc cao dần, kết nụ vàng, rồi vỡ rụng; giữa để trống cho thân trùm", () => {
    expect(CT_RIENG["CT-52"]!.pha).toEqual({ lap: [2, 5] });
    const do_: Loc = ([r, g, b], a) => a > 240 && r > 180 && g < 130 && b < 110;
    const dinh = [0, 1, 2].map((k) => Math.min(...loc(khung("CT-52", k), do_).map((p) => p[1])));
    expect(dinh[1]!).toBeLessThan(dinh[0]! - 15);
    expect(dinh[2]!).toBeLessThan(dinh[1]! - 8);
    const nu = (k: number, s: number) =>
      cum(
        loc(khung("CT-52", k), (c, a, x, y) => vang(c, a, x, y) && c[1] > 200 && (x - 60) * s > 0),
        12,
      ).length;
    for (const s of [-1, 1]) {
      expect(nu(0, s)).toBe(0);
      expect(nu(3, s)).toBeGreaterThanOrEqual(5);
      expect(nu(6, s)).toBe(0);
    }
    for (const k of [2, 3, 4, 5])
      expect(
        dem(
          khung("CT-52", k),
          (c, a, x, y) => do_(c, a, x, y) && Math.abs(x - 60) < 14 && y > 40 && y < 100,
        ),
      ).toBeLessThan(10);
  });
});

describe("Giao Hoàng và Tử Sa Hạt Vương: nét nhận dạng từng chiêu", () => {
  const vang: Loc = ([r, g, b], a) => a > 200 && r > 230 && g > 190 && b < 140;
  const tim: Loc = ([r, g, b], a) => a > 240 && b > g + 50 && r > g + 30;
  const nga: Loc = ([r, g, b], a) => a > 240 && r > 240 && g > 230 && g < 250 && b > 205 && b < 235;

  it("CT-53 Hàn Triều: vây gân vàng dựng lên lần lượt từ trùm tới cuối đường rồi lặn; mặt nước sẫm, đủ đậm", () => {
    const gan = [0, 1, 2, 3, 4, 5].map((k) => tb(loc(khung("CT-53", k), vang).map((p) => p[0])));
    for (let i = 1; i < 6; i++) expect(gan[i]!).toBeGreaterThan(gan[i - 1]! + 15);
    // chỗ vây đầu tiên: dựng cao ở khung 1, lặn hẳn ở khung 4
    const dau = (k: number) => dem(khung("CT-53", k), (c, a, x, y) => vang(c, a, x, y) && x < 38);
    expect(dau(1)).toBeGreaterThan(60);
    expect(dau(4)).toBe(0);
    // nước ngay sau lưng vây: 45-65 % độ đục, sẫm hơn cỏ (góp ý của B cho CT-47)
    const nuoc = loc(
      khung("CT-53", 4),
      (_c, a, x, y) => a > 0 && x > 20 && x < 80 && y > 12 && y < 48,
    );
    expect(nuoc.length).toBeGreaterThan(1900);
    const f = khung("CT-53", 4);
    const o = (x: number, y: number, c: number) => f.data[(y * f.w + x) * 4 + c]!;
    expect(tb(nuoc.map(([x, y]) => o(x, y, 3))) / 255).toBeGreaterThan(0.33);
    expect(tb(nuoc.map(([x, y]) => (o(x, y, 0) + o(x, y, 1)) / 2))).toBeLessThan(90);
  });

  it("CT-54 Long Tức: MƯỜI BỐN mắt xoáy hai hàng, kết hoa băng dần; sát thân trùm để trống", () => {
    const mat = cum(
      loc(khung("CT-54", 1), ([r, g, b], a) => a > 225 && r < 25 && g < 30 && b < 75),
      6,
    ).map(([x, y]) => Math.hypot(x - 128.5, y - 128.5));
    expect(mat.filter((r) => r > 50 && r < 65)).toHaveLength(5);
    expect(mat.filter((r) => r > 88 && r < 103)).toHaveLength(9);
    const bang = (k: number) =>
      cum(
        loc(khung("CT-54", k), ([r], a) => a > 200 && r > 250),
        12,
      );
    expect(bang(2).length).toBeGreaterThanOrEqual(14);
    for (let k = 0; k < 5; k++)
      expect(dem(khung("CT-54", k), (_c, _a, x, y) => Math.hypot(x - 128.5, y - 128.5) < 34)).toBe(
        0,
      );
  });

  it("CT-55 Giao Long Ngâm: MỘT vương miện nở rộng, mười sáu hạt vàng ở đầu chóp, long châu ở giữa nhỏ dần", () => {
    const R = [0, 1, 2, 3].map((k) => {
      const hat = cum(
        loc(
          khung("CT-55", k),
          (c, a, x, y) =>
            vang(c, a, x, y) && Math.hypot(x - 101.5, y - 101.5) > [24, 44, 66, 80][k]!,
        ),
        3,
      );
      expect(hat, `khung ${k}`).toHaveLength(16);
      return tb(hat.map(([x, y]) => Math.hypot(x - 101.5, y - 101.5)));
    });
    for (let i = 1; i < 4; i++) expect(R[i]!).toBeGreaterThan(R[i - 1]! + 8);
    const chau = [0, 1, 2, 3].map((k) =>
      dem(khung("CT-55", k), (_c, a, x, y) => a > 235 && Math.hypot(x - 101.5, y - 101.5) < 11.5),
    );
    for (let i = 1; i < 4; i++) expect(chau[i]!).toBeLessThan(chau[i - 1]!);
    expect(chau[3]!).toBeGreaterThan(100);
  });

  it("CT-56 Cổ Lân: SÁU phiến lân xoay quanh thân, chỗ ngực trùm luôn hở, vòng lặp khép kín", () => {
    expect(CT_RIENG["CT-56"]!.pha).toEqual({ lap: [2, 5] });
    const xanh: Loc = ([r, g, b], a) => a > 225 && b > 100 && b > r + 60 && b > g + 25;
    for (const k of [2, 3, 4, 5]) {
      const f = khung("CT-56", k);
      // mỗi góc 60 độ có đúng một phiến
      const goc = Array.from(
        { length: 6 },
        (_, i) => (k - 2) * (Math.PI / 12) + (i * Math.PI) / 3 + 0.2,
      );
      for (const g of goc) {
        const [cx, cy] = [58 + Math.cos(g) * 39, 64 + Math.sin(g) * 21];
        expect(
          dem(f, (c, a, x, y) => xanh(c, a, x, y) && Math.hypot(x - cx, y - cy) < 9),
        ).toBeGreaterThan(50);
      }
      expect(dem(f, (_c, _a, x, y) => Math.abs(x - 58) < 9 && Math.abs(y - 62) < 5)).toBe(0);
    }
    const lech = (a: number, b: number) => {
      const [p, q] = [khung("CT-56", a), khung("CT-56", b)];
      let n = 0;
      for (let i = 0; i < p.data.length; i++) n += Math.abs(p.data[i]! - q.data[i]!);
      return n;
    };
    expect(lech(5, 2)).toBeLessThan(1.35 * Math.max(lech(2, 3), lech(3, 4), lech(4, 5)));
    // không được đứng lại một khung ở chỗ nối vòng
    expect(lech(5, 2)).toBeGreaterThan(0.6 * Math.min(lech(2, 3), lech(3, 4), lech(4, 5)));
  });

  it("CT-57 Độc Vĩ Châm: MỘT đuôi tím liền từ gốc tới kim, quật trên - dưới - giữa; mỗi nhát thêm một vết nọc", () => {
    const [nx, ny] = CT_RIENG["CT-57"]!.neo;
    const kim = [1, 2, 3].map((k) => {
      const P = loc(khung("CT-57", k), nga);
      expect(P.length).toBeGreaterThan(20);
      return tb(P.map((p) => p[1])) - ny;
    });
    expect(kim[0]!).toBeLessThan(-55);
    expect(kim[1]!).toBeGreaterThan(55);
    expect(Math.abs(kim[2]!)).toBeLessThan(25);
    for (const k of [0, 1, 2, 3]) {
      // đuôi + bầu nọc + kim là một khối dính liền, bắt đầu sát thân trùm
      const than = loc(khung("CT-57", k), (_c, a) => a > 252);
      const con = new Set(than.map(([x, y]) => y * 1000 + x));
      const q = than
        .filter(([x, y]) => x < nx + 9 && Math.abs(y - ny) < 14)
        .map(([x, y]) => y * 1000 + x);
      expect(q.length).toBeGreaterThan(20);
      for (const o of q) con.delete(o);
      for (const o of q)
        for (const d of [1, -1, 1000, -1000, 1001, 999, -1001, -999])
          if (con.delete(o + d)) q.push(o + d);
      const lien = new Set(q);
      const K = loc(khung("CT-57", k), nga);
      expect(K.filter(([x, y]) => lien.has(y * 1000 + x)).length / K.length).toBeGreaterThan(0.95);
      expect(loc(khung("CT-57", k), tim).length).toBeGreaterThan(700);
    }
    expect(dem(khung("CT-57", 4), nga)).toBe(0);
    const vet = (k: number) =>
      [-38, 38, 0].filter((g) => {
        const r = (g * Math.PI) / 180;
        const [x0, y0] = [nx + Math.cos(r) * 122, ny + Math.sin(r) * 122];
        return (
          dem(
            khung("CT-57", k),
            ([r1, g1, b], a, x, y) =>
              a > 130 && g1 > r1 + 20 && g1 > b + 40 && Math.hypot(x - x0, y - y0) < 13,
          ) > 120
        );
      }).length;
    expect([0, 1, 2, 3].map(vet)).toEqual([0, 1, 2, 3]);
  });

  it("CT-58 Vạn Độc Phệ Tâm: SÁU nanh từ vành khép dần vào tâm, chạm tâm mới vọt nọc", () => {
    const trong = [1, 2, 3, 4].map((k) =>
      Math.min(...loc(khung("CT-58", k), nga).map(([x, y]) => Math.hypot(x - 56.5, y - 56.5))),
    );
    expect(trong[1]!).toBeLessThan(35);
    expect(trong[2]!).toBeLessThan(trong[1]! - 8);
    expect(trong[3]!).toBeLessThan(trong[2]! - 5);
    // đi một vòng ở bán kính 36 phải cắt đúng sáu nanh
    const f = khung("CT-58", 3);
    let n = 0;
    const la = (i: number) => {
      const g = (i / 720) * Math.PI * 2;
      const j = (Math.floor(57 + Math.sin(g) * 36) * f.w + Math.floor(57 + Math.cos(g) * 36)) * 4;
      return nga([f.data[j]!, f.data[j + 1]!, f.data[j + 2]!], f.data[j + 3]!, 0, 0);
    };
    let truoc = la(719);
    for (let i = 0; i < 720; i++) {
      const nay = la(i);
      if (nay && !truoc) n++;
      truoc = nay;
    }
    expect(n).toBe(6);
    const vot = (k: number) =>
      dem(
        khung("CT-58", k),
        ([r, g, b], a, x, y) =>
          a > 240 && g > 200 && r > 150 && b < 120 && Math.hypot(x - 56.5, y - 56.5) < 11,
      );
    expect(vot(3)).toBeLessThan(25);
    expect(vot(4)).toBeGreaterThan(80);
  });

  it("CT-59 Hoàng Sa Phong Bạo: đôi càng cát hai bên đối xứng khép dần vào hố, chụm rồi cát mới nổ trong bán kính nổ", () => {
    // khối càng là chỗ duy nhất đặc hẳn trên trục ngang (gợn cát mỏng hơn, miệng hố nằm trong 18 px)
    const ngon = (k: number, s: number) =>
      tb(
        loc(
          khung("CT-59", k),
          (_c, a, x, y) => a > 252 && (x - 101.5) * s > 19 && Math.abs(y - 101.5) < 12,
        ).map(([x]) => Math.abs(x - 101.5)),
      );
    for (const s of [-1, 1]) {
      const d = [1, 2, 3, 4].map((k) => ngon(k, s));
      for (let i = 1; i < 4; i++) expect(d[i]!, `bên ${s}`).toBeLessThan(d[i - 1]! - 5);
    }
    const no = (k: number) =>
      dem(
        khung("CT-59", k),
        ([r, g, b], a, x, y) =>
          a > 200 && r > 235 && g > 200 && b > 125 && Math.hypot(x - 101.5, y - 101.5) < 20,
      );
    expect(no(5)).toBeGreaterThan(300);
    expect(no(5)).toBeGreaterThan(2 * no(4));
    // đòn nổ `blastR` 70 px = 35 px ở nửa cỡ: tia cát không vượt
    expect(
      dem(
        khung("CT-59", 5),
        ([r, g, b], a, x, y) =>
          a > 225 && r > 250 && g > 240 && b > 200 && Math.hypot(x - 101.5, y - 101.5) > 36,
      ),
    ).toBe(0);
  });
});

describe("Hạt Hoàng Thủ Lăng và Cổ Chiến Khôi Tướng: nét nhận dạng từng chiêu", () => {
  it("CT-60 Độc Vĩ Châm: CHÍN kim xoè đều bay ra cùng lúc, cắm rồi chỉ nọc mới giăng nối", () => {
    const [nx, ny] = CT_RIENG["CT-60"]!.neo;
    const bau = (k: number) => {
      const C = cum(loc(khung("CT-60", k), mau(0x60f4c4, 0xe4fff4)), 12);
      return C.map(([x, y]) => [Math.hypot(x - nx, y - ny), Math.atan2(y - ny, x - nx)] as const);
    };
    const [b1, b2] = [bau(1), bau(2).filter(([r]) => r < 120)];
    expect(b1).toHaveLength(9);
    expect(b2).toHaveLength(9);
    expect(tb(b2.map((b) => b[0]))).toBeGreaterThan(tb(b1.map((b) => b[0])) + 35);
    const g = b2.map((b) => b[1]).sort((a, b) => a - b);
    for (let i = 1; i < 9; i++)
      expect(((g[i]! - g[i - 1]!) * 180) / Math.PI).toBeCloseTo(12.5, -0.5);
    // chỗ võng giữa hai kim liền nhau
    const chi = (k: number) =>
      Array.from({ length: 8 }, (_, i) => ((-50 + (i + 0.5) * 12.5) * Math.PI) / 180).filter(
        (h) =>
          dem(khung("CT-60", k), ([r, gg, b], a, x, y) => {
            const d = Math.hypot(
              x + 0.5 - nx - Math.cos(h) * 109,
              y + 0.5 - ny - Math.sin(h) * 109,
            );
            return a > 180 && gg > 200 && b > r && d < 6;
          }) > 3,
      ).length;
    expect([1, 2, 3].map(chi)).toEqual([0, 0, 8]);
  });

  it("CT-61 Phong Lăng: sáu bia vòng trong trồi trước, thêm mười hai bia vòng ngoài; bia cao dần rồi mới sáng khe nọc", () => {
    const da = mau(0x48547c, 0x8c9cc8, 0x283050);
    /** Số chỗ trong vòng `so` bia (bán kính `r`, lệch góc `g0`) đã có đá. */
    const bia = (k: number, so: number, r: number, g0: number) =>
      Array.from({ length: so }, (_, i) => (i / so) * Math.PI * 2 + g0).filter((g) => {
        const [x0, y0] = [129 + Math.cos(g) * r, 129 + Math.sin(g) * r];
        const o = (_c: unknown, _a: number, x: number, y: number) =>
          Math.abs(x + 0.5 - x0) < 6 && Math.abs(y + 0.5 - y0) < 11;
        return dem(khung("CT-61", k), (c, a, x, y) => da(c, a, x, y) && o(c, a, x, y)) > 25;
      }).length;
    expect([0, 1, 2].map((k) => bia(k, 6, 57, 0.52))).toEqual([6, 6, 6]);
    expect([0, 1, 2].map((k) => bia(k, 12, 112, 0.26))).toEqual([0, 12, 12]);
    const vang = (k: number) => cum(loc(khung("CT-61", k), mau(0xffd860)), 4).length;
    expect(vang(1)).toBe(6);
    expect(vang(2)).toBe(18);
    const khe = (k: number) =>
      loc(khung("CT-61", k), mau(0xe4fff4)).filter((p) => xaTam(129)(p) > 100).length;
    expect(khe(1)).toBe(0);
    expect(khe(2)).toBeGreaterThan(20);
  });

  it("CT-62 Hoàng Sa: nắp áo quan trượt dần để lộ nọc, NĂM cánh bão; nọc chỉ phụt ở cuối và trong bán kính nổ", () => {
    const f = (k: number) => khung("CT-62", k);
    const nap = [0, 1, 2, 3].map((k) => tb(loc(f(k), mau(0x48547c, 0x283050)).map((p) => p[0])));
    for (let i = 1; i < 4; i++) expect(nap[i]!).toBeGreaterThan(nap[i - 1]! + 3);
    const loNoc = [0, 1, 2, 3].map((k) => dem(f(k), mau(0x60f4c4)));
    expect(loNoc[0]).toBe(0);
    expect(loNoc[2]!).toBeGreaterThan(loNoc[1]! + 40);
    expect(loNoc[3]!).toBeGreaterThan(loNoc[2]! + 40);
    // đi một vòng ở bán kính 80: cắt đúng năm sống cát sáng
    const canh = new Set<number>();
    for (const [x, y] of loc(
      f(3),
      ([r, g, b], a, x, y) =>
        a > 215 && r > 235 && g > 220 && b > 190 && Math.abs(xaTam(111)([x, y]) - 80) < 1.5,
    ))
      canh.add(Math.floor((Math.atan2(y - 111, x - 111) / Math.PI) * 20));
    const day = [...canh].sort((a, b) => a - b);
    expect(day.filter((c) => !canh.has(c - 1) && !(c === -20 && canh.has(19)))).toHaveLength(5);
    // `blastR` 70 px = 35 px ở nửa cỡ
    const phut = loc(f(4), mau(0xe4fff4));
    expect(phut.length).toBeGreaterThan(150);
    expect(Math.max(...phut.map(xaTam(111)))).toBeLessThan(36);
    expect(dem(f(3), mau(0xe4fff4))).toBe(0);
  });

  it("CT-63 Sa Giáp: hai dải đốt ĐỐI XỨNG mọc lên chụm thành vòm, đốt trôi lên, chỗ thân trùm hở, vòng lặp khép kín", () => {
    const giap = mau(0xffd860, 0xf8ecd0, 0xdcc498, 0xac8c60);
    const nua = (k: number, s: number) =>
      loc(khung("CT-63", k), giap).filter(([x]) => (x + 0.5 - 58) * s > 0);
    for (const k of [2, 3, 4, 5]) {
      const [t, p] = [nua(k, -1).length, nua(k, 1).length];
      expect(Math.min(t, p) / Math.max(t, p)).toBeGreaterThan(0.93);
      expect(t).toBeGreaterThan(700);
      expect(
        dem(khung("CT-63", k), (_c, a, x, y) => a > 0 && Math.abs(x - 58) < 24 && y > 46 && y < 88),
      ).toBe(0);
    }
    const ngon = [0, 1, 2].map((k) => Math.min(...nua(k, -1).map((p) => p[1])));
    expect(ngon[0]!).toBeGreaterThan(ngon[1]! + 15);
    expect(ngon[1]!).toBeGreaterThan(ngon[2]! + 8);
    // mép vàng khung sau nằm TRÊN mép vàng gần nhất của khung trước (đốt cách nhau ~10 px, mỗi khung trôi 1/4 đốt)
    const mep = (k: number) =>
      cum(
        loc(khung("CT-63", k), mau(0xffd860)).filter(([x, y]) => x < 58 && y > 30 && y < 95),
        5,
      );
    for (const k of [2, 3, 4]) {
      const truoc = mep(k);
      const dy = mep(k + 1).map((q) => {
        const o = truoc.reduce((a, b) => (Math.abs(b[1] - q[1]) < Math.abs(a[1] - q[1]) ? b : a));
        return q[1] - o[1];
      });
      expect(tb(dy), `khung ${k}`).toBeLessThan(-1);
    }
    lapKin("CT-63");
  });

  it("CT-64 Cổ Chiến Trảm: MỘT lưỡi đao quét từ trên xuống, vệt lửa và tua đỏ luôn ở SAU lưỡi", () => {
    const [nx, ny] = CT_RIENG["CT-64"]!.neo;
    const goc = ([x, y]: [number, number]) =>
      (Math.atan2(y + 0.5 - ny, x + 0.5 - nx) * 180) / Math.PI;
    const g = [0, 1, 2, 3].map((k) => {
      const P = loc(khung("CT-64", k), mau(0xdce8f0));
      expect(P.length).toBeGreaterThan(150);
      expect(cum(P, 40)).toHaveLength(1);
      return tb(P.map(goc));
    });
    expect(g[0]!).toBeLessThan(-35);
    for (let i = 1; i < 4; i++) expect(g[i]!).toBeGreaterThan(g[i - 1]! + 15);
    expect(g[3]!).toBeGreaterThan(40);
    for (const k of [1, 2, 3]) {
      expect(tb(loc(khung("CT-64", k), mau(0xf05848, 0xb81c28, 0x5c0c18)).map(goc))).toBeLessThan(
        g[k]! - 5,
      );
      const lua = loc(
        khung("CT-64", k),
        ([r, , b], a, x, y) => a > 60 && a < 160 && r > b + 100 && Math.hypot(x - nx, y - ny) > 105,
      );
      expect(lua.length).toBeGreaterThan(300);
      expect(Math.max(...lua.map(goc))).toBeLessThan(g[k]!);
    }
  });

  it("CT-65 Phá Quân: mũi kích ở đầu đường lao, HAI lưỡi nguyệt và hai dải lửa đối xứng kéo về sau, vòng lặp khép kín rồi vỡ", () => {
    const [nx, ny] = CT_RIENG["CT-65"]!.neo;
    const thep = mau(0xffffff, 0xdce8f0);
    for (const k of [2, 3, 4, 5]) {
      const T = loc(khung("CT-65", k), thep);
      expect(Math.max(...T.map((p) => p[0]))).toBeGreaterThan(nx + 34);
      for (const s of [-1, 1]) {
        const ben = (P: [number, number][]) => P.filter(([, y]) => (y + 0.5 - ny) * s > 10);
        expect(ben(T).length).toBeGreaterThan(170);
        const lua = ben(
          loc(khung("CT-65", k), ([r, g, b], a) => a > 240 && r > 250 && g > 180 && b < 230),
        );
        // dải lửa kéo dài hơn nửa đường sau lưỡi
        expect(Math.min(...lua.map((p) => p[0]))).toBeLessThan(45);
        expect(lua.length).toBeGreaterThan(350);
      }
    }
    expect(dem(khung("CT-65", 6), thep)).toBeLessThan(40);
    lapKin("CT-65");
    // riêng nhịp lượn của dải lửa cũng phải khép vòng: độ cao đuôi dải trên không nhảy bậc ở bước nối 5 -> 2
    const cao = [2, 3, 4, 5].map((k) =>
      tb(
        loc(
          khung("CT-65", k),
          ([r, g], a, x, y) => a > 240 && r > 250 && g > 215 && x >= 20 && x < 45 && ny - y > 10,
        ).map((p) => p[1]),
      ),
    );
    const nhay = cao.map((y, i) => Math.abs(cao[(i + 1) % 4]! - y));
    expect(nhay[3]!).toBeLessThan(1.3 * Math.max(...nhay.slice(0, 3)));
  });

  it("CT-66 Liên Quân: hai hàng khiên dựng dần tới cuối đường, đợt giáo chạy dọc rồi rút, phía sau đường lại trống", () => {
    const xanh = mau(0x4c9880, 0x285c50);
    const xa = [0, 1, 2, 3, 4].map((k) => {
      const P = loc(khung("CT-66", k), xanh);
      const [tren, duoi] = [P.filter((p) => p[1] < 22), P.filter((p) => p[1] > 40)];
      expect(tren.length).toBeGreaterThan(80);
      expect(duoi.length).toBeGreaterThan(40);
      return Math.max(...tren.map((p) => p[0]));
    });
    for (let i = 1; i < 5; i++) expect(xa[i]!).toBeGreaterThan(xa[i - 1]! + 30);
    expect(xa[4]!).toBeGreaterThan(205);
    // đầu giáo ở giữa đường: đợt sau xa hơn đợt trước
    const dau = (k: number) =>
      loc(khung("CT-66", k), mau(0xffffff, 0xdce8f0)).filter((p) => Math.abs(p[1] + 0.5 - 30) < 7);
    const X = [1, 2, 3, 4].map((k) => Math.max(...dau(k).map((p) => p[0])));
    for (let i = 1; i < 4; i++) expect(X[i]!).toBeGreaterThan(X[i - 1]! + 30);
    expect(dau(4).filter((p) => p[0] < 60)).toHaveLength(0);
  });
});

describe("Đoạn Thiên Chiến Hồn và Vạn Kiếm Oán Hồn: nét nhận dạng từng chiêu", () => {
  it("CT-67 Âm Sát Trảm: lần lượt BA lưỡi trăng phóng nối nhau, lưỡi đầu bay xa dần và rộng dần", () => {
    const [nx, ny] = CT_RIENG["CT-67"]!.neo;
    const den = mau(0x0c0822);
    const truc = day(148, (i) => [nx + i, ny + 0.5]);
    expect([0, 1, 2, 3].map((k) => quang(khung("CT-67", k), truc, den))).toEqual([1, 2, 3, 3]);
    const P = [0, 1, 2, 3].map((k) => loc(khung("CT-67", k), den));
    const xa = P.map((q) => Math.max(...q.map(([x, y]) => Math.hypot(x - nx, y - ny))));
    const rong = P.map((q) => Math.max(...q.map((o) => o[1])) - Math.min(...q.map((o) => o[1])));
    for (let i = 1; i < 4; i++) {
      expect(xa[i]!).toBeGreaterThan(xa[i - 1]! + 20);
      expect(rong[i]!).toBeGreaterThan(rong[i - 1]! + 30);
    }
  });

  it("CT-68 Chiến Kỳ: SÁU lá cờ đỏ thành vòng, sét nối ba cặp rồi đủ sáu cặp", () => {
    const vai = mau(0xd85048, 0x9c2834, 0x581424);
    const o = (i: number, r: number, le: number) => {
      const g = (i / 6) * Math.PI * 2 + le;
      return [116 + Math.cos(g) * r, 116 + Math.sin(g) * r] as const;
    };
    for (const k of [1, 2, 3])
      for (let i = 0; i < 6; i++) {
        const [cx, cy] = o(i, 95, Math.PI / 6);
        expect(dem(khung("CT-68", k), (c, a, x, y) => vai(c, a, x, y) && Math.abs(x - cx - 8) < 11 && Math.abs(y - cy + 9) < 13), `khung ${k} cờ ${i}`).toBeGreaterThan(50); // prettier-ignore
      }
    const set = (k: number) =>
      day(6, (i) => [...o(i, 103, Math.PI / 3)]).filter(
        ([cx, cy]) => dem(khung("CT-68", k), (c, a, x, y) => mau(0xffffff)(c, a, x, y) && Math.hypot(x - cx, y - cy) < 14) > 8, // prettier-ignore
      ).length;
    expect([1, 2, 3].map(set)).toEqual([0, 3, 6]);
  });

  it("CT-69 Đoạn Thiên: cự kiếm gãy nằm NGANG đường lao, NĂM rãnh đất phía sau, vòng lặp khép kín rồi vỡ", () => {
    const [nx] = CT_RIENG["CT-69"]!.neo;
    const thep = mau(0xf0f4fc, 0xb8c4d8, 0x7484a0);
    for (const k of [2, 3, 4, 5]) {
      const P = loc(khung("CT-69", k), thep);
      const [X, Y] = [P.map((p) => p[0]), P.map((p) => p[1])];
      const [w, h] = [Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)];
      expect(h).toBeGreaterThan(44);
      expect(w).toBeLessThan(24);
      // rãnh sẫm hoặc hồn hoả nằm trong rãnh đều là chỗ có hình
      expect(
        quang(
          khung("CT-69", k),
          day(92, (y) => [nx - 45, y]),
          (_c, a) => a > 90,
        ),
      ).toBe(5);
    }
    expect(dem(khung("CT-69", 6), thep)).toBeLessThan(60);
    lapKin("CT-69");
    // vân hồn trên sống kiếm (chu kỳ 12 px) trôi đều 3 px mỗi khung, kể cả ở bước nối 5 -> 2
    const pha = [2, 3, 4, 5].map((k) => {
      const Y = loc(
        khung("CT-69", k),
        (c, a, x, y) => mau(0xf4ecff)(c, a, x, y) && x > nx + 5 && x < nx + 9,
      );
      expect(Y.length).toBeGreaterThan(20);
      const g = Y.map(([, y]) => (y / 12) * Math.PI * 2);
      return (Math.atan2(tb(g.map(Math.sin)), tb(g.map(Math.cos))) / Math.PI) * 6;
    });
    for (let i = 0; i < 4; i++)
      expect(Math.abs(((pha[(i + 1) % 4]! - pha[i]! + 24) % 12) - 3), `bước ${i}`).toBeLessThan(1);
  });

  it("CT-70 Trấn Hồn: MỘT chuông rơi xuống rồi mới ngân, mỗi tiếng thêm một vành sóng; thân chuông trong để thấy trùm", () => {
    const vang: Loc = ([r, g, b], a) => a > 170 && r > 200 && g > 170 && b < 150;
    const y = [0, 1, 2].map((k) => Math.min(...loc(khung("CT-70", k), vang).map((p) => p[1])));
    expect(y[1]!).toBeGreaterThan(y[0]! + 10);
    expect(y[2]!).toBeGreaterThan(y[1]! + 10);
    const f = khung("CT-70", 2);
    const than = dem(f, (_c, _a, x, yy) => Math.abs(x - 102) < 20 && yy > 80 && yy < 125);
    const dac = dem(f, (_c, a, x, yy) => a > 200 && Math.abs(x - 102) < 20 && yy > 80 && yy < 125);
    expect(dac / than).toBeLessThan(0.35);
    const vanh = (k: number) => cum(loc(khung("CT-70", k), mau(0xf4ecff)), 150).length;
    expect([0, 1].map(vanh)).toEqual([0, 0]);
    // đi từ mép miệng chuông ra ngoài; hướng nào vướng hồn hoả thì đếm dư nên lấy số ít nhất trong nhiều hướng
    const trang: Loc = ([r, g, b], a) => a > 235 && r > 235 && g > 225 && b > 245;
    const song = (k: number) =>
      Math.min(
        ...day(24, (i) => [i, 0]).map(([i]) => {
          const [c, s] = [Math.cos(i * 0.26), Math.sin(i * 0.26)];
          const P = day(56, (r) => [102 + (42 + r) * c, 102 + (42 + r) * s]);
          return quang(khung("CT-70", k), P, trang);
        }),
      );
    expect([1, 2, 3].map(song)).toEqual([0, 1, 2]);
  });

  it("CT-71 Tung Hoành: hai vệt dọc chạy hết đường trước, nhát ngang chém nối tiếp 1, 3, 5, 7 rồi đủ 8", () => {
    const sang: Loc = ([r, g, b], a) => a > 200 && r > 150 && g > 215 && b > 215;
    const hang = (k: number, y: number) =>
      quang(
        khung("CT-71", k),
        day(238, (i) => [6 + i, y]),
        sang,
      );
    const ngang = (k: number) => {
      // giữa hai vệt dọc chỉ có nhát ngang cắt qua; kiếm và mảnh vụn nằm lệch nên lấy số ít nhất trong vài hàng
      return Math.min(...[25, 26, 27, 28, 29, 30].map((y) => hang(k, y)));
    };
    expect([0, 1, 2, 3, 4, 5].map(ngang)).toEqual([0, 1, 3, 5, 7, 8]);
    for (const y of [20, 36]) {
      const dai = [0, 1, 2].map((k) => Math.max(...loc(khung("CT-71", k), (c, a, x, yy) => yy === y && sang(c, a, x, yy)).map((p) => p[0]))); // prettier-ignore
      expect(dai[1]!).toBeGreaterThan(dai[0]! + 60);
      expect(dai[2]!).toBeGreaterThan(225);
    }
  });

  it("CT-72 Quy Tông: BA MƯƠI thanh kiếm hai vòng cùng lao vào vành trong, cắm xong kiếm khí mới dội ra", () => {
    const thep = mau(0xffffff, 0xe8d8cc, 0xd4f4e8, 0xa8bccc, 0xa88474, 0x78b0a0);
    expect(
      cum(
        loc(khung("CT-72", 1), (_c, a) => a > 252),
        25,
      ),
    ).toHaveLength(30);
    const r = [1, 2, 3, 4].map((k) => tb(loc(khung("CT-72", k), k < 4 ? thep : (_c, a, x, y) => a > 225 && xaTam(116)([x, y]) < 58).map(xaTam(116)))); // prettier-ignore
    for (let i = 1; i < 3; i++) expect(r[i]!).toBeLessThan(r[i - 1]! - 10);
    expect(r[3]!).toBeLessThan(50);
    const doi = (k: number) => quang(khung("CT-72", k), day(1440, (i) => [116 + Math.cos(i / 229.2) * 82, 116 + Math.sin(i / 229.2) * 82]), ([r0, g, b], a) => a > 215 && r0 > 230 && g > 245 && b > 240); // prettier-ignore
    expect(doi(4)).toBe(15);
  });

  it("CT-73 Oán Niệm: gương mặt hai hốc mắt giữa vũng, miệng há to nhỏ theo nhịp, MƯỜI HAI lọn tóc quấn quanh, vòng lặp khép kín", () => {
    const toi: Loc = ([r, g, b], a) => a > 170 && r < 40 && g < 65 && b < 85;
    const mieng = (k: number) =>
      dem(
        khung("CT-73", k),
        (c, a, x, y) => toi(c, a, x, y) && Math.abs(x + 0.5 - 70) < 7 && y > 74 && y < 94,
      );
    for (const k of [2, 3, 4, 5]) {
      for (const s of [-1, 1])
        expect(dem(khung("CT-73", k), (c, a, x, y) => toi(c, a, x, y) && Math.hypot(x + 0.5 - 70 - s * 8.5, y - 64) < 5)).toBeGreaterThan(20); // prettier-ignore
      const f = khung("CT-73", k);
      expect(quang(f, day(1440, (i) => [70 + Math.cos(i / 229.2) * 33, 70 + Math.sin(i / 229.2) * 33]), toi)).toBeGreaterThanOrEqual(11); // prettier-ignore
    }
    expect(mieng(3)).toBeGreaterThan(mieng(5) * 1.6);
    lapKin("CT-73");
  });

  it("CT-74 Tàng Hồn: BẢY kiếm dựng mũi xuống vây thân, nhấp nhô so le, vòng lặp khép kín", () => {
    // sống lưỡi của ba loại kiếm
    const song = mau(0x88a8c0, 0x8c4c38, 0x3c8078);
    /** Mũi thấp nhất của từng kiếm, trái sang phải (tơ hồn cắt ngang lưỡi nên gom theo cột, không theo cụm). */
    const kiem = (k: number) => {
      const ra: { x: number; mui: number }[] = [];
      for (const [x, y] of loc(khung("CT-74", k), song).sort((a, b) => a[0] - b[0])) {
        const o = ra.at(-1);
        if (o && x - o.x <= 3) Object.assign(o, { x, mui: Math.max(o.mui, y) });
        else ra.push({ x, mui: y });
      }
      return ra;
    };
    for (const k of [2, 3, 4, 5]) expect(kiem(k), `khung ${k}`).toHaveLength(7);
    const dy = kiem(2).map((q, i) => kiem(3)[i]!.mui - q.mui);
    expect(Math.max(...dy)).toBeGreaterThan(1);
    expect(Math.min(...dy)).toBeLessThan(-1);
    lapKin("CT-74");
  });
});

describe("Ngũ Tổ Tàn Trận và Tàn Bằng Lão Tổ: nét nhận dạng từng chiêu", () => {
  /** Góc (rad) và chỗ của năm mốc ngũ hành, mốc đầu ở đỉnh. */
  const nam = (n: number, r: number, le = 0) =>
    day(5, (i) => {
      const g = -Math.PI / 2 + ((i + le) / 5) * Math.PI * 2;
      return [n + Math.cos(g) * r, n + Math.sin(g) * r];
    });
  const gan = (f: Khung, [cx, cy]: [number, number], r: number, g: Loc) =>
    dem(f, (c, a, x, y) => Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r && g(c, a, x, y));

  it("CT-75 Cổ Chiến Trảm: NĂM món binh khí năm màu lần lượt bổ từ trên xuống dưới, mỗi khung đúng một món", () => {
    const [nx, ny] = CT_RIENG["CT-75"]!.neo;
    const sang = [0xa8f088, 0xffc070, 0xf0d898, 0xffffff, 0xa8dcff];
    for (let k = 0; k < 5; k++) {
      const f = khung("CT-75", k);
      const P = loc(f, mau(sang[k]!));
      expect(P.length, `khung ${k}`).toBeGreaterThan(60);
      expect(P.length).toBeGreaterThan(4 * Math.max(...sang.filter((_, i) => i !== k).map((c) => dem(f, mau(c))))); // prettier-ignore
      const g = tb(P.map(([x, y]) => (Math.atan2(y + 0.5 - ny, x + 0.5 - nx) * 180) / Math.PI));
      expect(Math.abs(g - (-46 + k * 23)), `góc khung ${k}`).toBeLessThan(6);
    }
    expect(dem(khung("CT-75", 5), (_c, a) => a > 252)).toBe(0);
  });

  it("CT-76 Liên Quân: BA hàng tượng binh tiến dần tới cuối đường, thân mờ, rồi vỡ hết", () => {
    const ngu = mau(0xf05028);
    const P = [0, 1, 2, 3, 4, 5].map((k) => loc(khung("CT-76", k), ngu));
    const dau = P.map((q) => Math.max(...q.map((o) => o[0])));
    for (let i = 1; i < 5; i++) expect(dau[i]!).toBeGreaterThan(dau[i - 1]! + 35);
    expect(dau[5]!).toBeGreaterThan(215);
    // ngù mũ của ba hàng nằm ở ba dải ngang rời nhau (nhún 1 px theo bước)
    const Y = [...new Set(P[4]!.map((o) => o[1]))].sort((a, b) => a - b);
    expect(1 + Y.filter((y, i) => i > 0 && y - Y[i - 1]! > 5).length).toBe(3);
    expect(P[4]!.length).toBeGreaterThanOrEqual(36);
    const f = khung("CT-76", 4);
    expect(dem(f, (_c, a) => a > 160) / dem(f, () => true)).toBeLessThan(0.12);
    // viền tối 1 điểm: mọi điểm MẶT gốm sáng không bao giờ chạm thẳng nền bụi (nền cát vẫn tách hình)
    const o = (k: number, x: number, y: number) => {
      const g = khung("CT-76", k);
      const i = (y * g.w + x) * 4;
      return [(g.data[i]! << 16) | (g.data[i + 1]! << 8) | g.data[i + 2]!, g.data[i + 3]!] as const;
    };
    for (const k of [2, 4]) {
      const mat = loc(khung("CT-76", k), ([r, g, b]) => ((r << 16) | (g << 8) | b) === 0xf0c098);
      expect(mat.length).toBeGreaterThan(80);
      const ho = mat.filter(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => o(k, x + u!, y + v!)[1] < 120)); // prettier-ignore
      expect(ho.length, `khung ${k}`).toBe(0);
    }
    // rã: đầu rơi xuống ngang thân nên ngù mũ thấp hơn lúc đứng, giáo biến mất
    const ngu6 = loc(khung("CT-76", 6), ([r, g, b]) => ((r << 16) | (g << 8) | b) === 0xf05028);
    expect(ngu6.length).toBeGreaterThan(20);
    expect(Math.min(...ngu6.map((q) => q[1]))).toBeGreaterThan(Y[0]! + 3);
    expect(dem(khung("CT-76", 6), ([r, g, b]) => ((r << 16) | (g << 8) | b) === 0xd89848)).toBe(0);
  });

  it("CT-77 Ngũ Lôi: NĂM trống quanh vành, sét nối thành sao đủ cánh rồi cột sét mới giáng vào tâm", () => {
    const dac: Loc = (_c, a) => a > 245;
    for (const k of [1, 2, 3]) {
      for (const c of nam(57, 42)) expect(gan(khung("CT-77", k), c, 8, dac)).toBeGreaterThan(150);
      for (const c of nam(57, 47, 0.5)) expect(gan(khung("CT-77", k), c, 6, dac)).toBe(0);
    }
    const trang = mau(0xffffff);
    // giữa mỗi cạnh sao cách tâm 42 * cos 72° = 13, đúng hướng một mặt trống
    const canh = (k: number) =>
      nam(57, 13).filter((c) => gan(khung("CT-77", k), c, 4, trang) > 4).length;
    expect(canh(0)).toBe(0);
    expect(canh(1)).toBeLessThan(5);
    expect(canh(2)).toBe(5);
    const tam = [2, 3, 4].map((k) => gan(khung("CT-77", k), [57, 57], 7, trang));
    expect(tam[0]).toBe(0);
    expect(tam[2]!).toBeGreaterThan(tam[1]! + 20);
  });

  it("CT-78 Phong Ấn: ấn ngũ hành sáng lên 1, 3 rồi đủ 5, dải tương sinh nối theo; khung 3 mới khoá sao", () => {
    const vang: Loc = ([r, g, b], a) => a > 180 && r > 240 && g > 200 && b < 130;
    const sang = (k: number) =>
      nam(129, 92).filter((c) => gan(khung("CT-78", k), c, 18, vang) > 60).length;
    expect([0, 1, 2, 3].map(sang)).toEqual([1, 3, 5, 5]);
    const noi = (k: number) => nam(129, 92, 0.5).filter((c) => gan(khung("CT-78", k), c, 5, (_c, a) => a > 190) > 20).length; // prettier-ignore
    expect([0, 1, 2, 3].map(noi)).toEqual([0, 2, 5, 5]);
    const khoa = (k: number) => nam(129, 72).filter((c) => gan(khung("CT-78", k), c, 5, ([r, g, b], a) => a > 235 && r > 250 && g > 235 && b > 190) > 6).length; // prettier-ignore
    expect([2, 3].map(khoa)).toEqual([0, 5]);
  });

  it("CT-79 Thần Giáp: NĂM mảnh giáp rời quanh thân, chỗ ngực trùm hở, đốm sáng chạy đều một vòng khép kín", () => {
    for (const k of [2, 3, 4, 5]) {
      const f = khung("CT-79", k);
      expect(cum(loc(f, (_c, a) => a > 252), 60), `khung ${k}`).toHaveLength(5); // prettier-ignore
      expect(dem(f, (_c, _a, x, y) => Math.abs(x - 60) < 18 && y > 48 && y < 88)).toBe(0);
    }
    // đốm trên cạnh dưới: 1/4, 1/2, 3/4 quãng đường ở khung 3, 4, 5
    const x = [3, 4, 5].map(
      (k) =>
      tb(loc(khung("CT-79", k), ([r, g, b], a, px, py) => a > 240 && r > 250 && g > 240 && b > 190 && px > 38 && px < 82 && Math.abs(py - 96) < 4).map((p) => p[0])), // prettier-ignore
    );
    expect(x[0]! - x[1]!).toBeCloseTo(15.5, -0.5);
    expect(x[1]! - x[2]!).toBeCloseTo(15.5, -0.5);
    expect(Math.abs(x[1]! - 60)).toBeLessThan(2);
    // giáp thở lên xuống đúng một nhịp mỗi vòng: ngù mũ khung 2 và 4 ở giữa, 3 thấp nhất, 5 cao nhất
    const ngu = [2, 3, 4, 5].map((k) => tb(loc(khung("CT-79", k), mau(0xf05028)).map((p) => p[1])));
    expect(Math.abs(ngu[0]! - ngu[2]!)).toBeLessThan(0.3);
    expect(ngu[1]! - ngu[3]!).toBeGreaterThan(2);
    lapKin("CT-79");
  });

  it("CT-80 Phủ Điểu: BA móng vuốt ở đầu, hai cánh lông vũ hai bên sau lưng, chừa giữa cho trùm, vòng lặp khép kín", () => {
    const [nx, ny] = CT_RIENG["CT-80"]!.neo;
    const canh = (k: number, s: number) =>
      loc(khung("CT-80", k), (_c, a, x, y) => a > 250 && x < nx - 25 && (y + 0.5 - ny) * s > 8);
    for (const k of [2, 3, 4, 5]) {
      const f = khung("CT-80", k);
      expect(
        quang(
          f,
          day(92, (y) => [nx + 28, 5 + y]),
          (_c, a) => a > 240,
        ),
        `khung ${k}`,
      ).toBe(3);
      const [t, d] = [canh(k, -1).length, canh(k, 1).length];
      expect(Math.min(t, d)).toBeGreaterThan(1200);
      expect(Math.min(t, d) / Math.max(t, d)).toBeGreaterThan(0.85);
      expect(dem(f, (_c, a, x, y) => a > 240 && x < nx - 25 && Math.abs(y + 0.5 - ny) < 8)).toBe(0);
    }
    // cánh phập phồng: đầu cánh khung 2 và 4 ngược pha, khung 3 và 5 ngược pha quanh cùng một mức
    const dau = [2, 3, 4, 5].map((k) => tb(canh(k, -1).map((p) => p[1])));
    expect(Math.abs(dau[0]! + dau[2]! - dau[1]! - dau[3]!)).toBeLessThan(0.3);
    expect(Math.max(...dau) - Math.min(...dau)).toBeGreaterThan(0.6);
    lapKin("CT-80");
  });

  it("CT-81 Băng Tuyết Vũ: MỘT lông vũ rơi xoay rồi cắm vào tâm, cắm xong băng mới nở TÁM cánh", () => {
    const song = mau(0x0c1c38);
    const P = [0, 1, 2, 3].map((k) => loc(khung("CT-81", k), k ? song : ([r, g, b], a) => a > 200 && r < 40 && g < 60 && b < 90)); // prettier-ignore
    const thap = P.map((q) => Math.max(...q.map((o) => o[1])));
    for (let i = 1; i < 4; i++) expect(thap[i]!).toBeGreaterThan(thap[i - 1]!);
    // cắm: sống lông gần như thẳng đứng ngay trên tâm
    const X = P[3]!.map((o) => o[0]);
    expect(Math.max(...X) - Math.min(...X)).toBeLessThan(4);
    expect(Math.abs(tb(X) - 57)).toBeLessThan(2);
    const canh = (k: number) => quang(khung("CT-81", k), day(720, (i) => [57 + Math.cos(i / 114.6) * 16, 60 + Math.sin(i / 114.6) * 16]), (_c, a) => a > 105); // prettier-ignore
    expect(canh(2)).toBeLessThanOrEqual(1);
    expect(canh(6)).toBe(8);
    // tám cánh cách đều: đúng hướng thì có băng, giữa hai cánh thì chỉ còn nền
    const huong = (le: number) =>
      day(8, (i) => {
        const g = ((i + le) / 8) * Math.PI * 2 + 0.2;
        return [57 + Math.cos(g) * 24, 60 + Math.sin(g) * 24];
      }).filter((c) => gan(khung("CT-81", 6), c, 1.5, (_c, a) => a > 150) > 2).length;
    expect([huong(0), huong(0.5)]).toEqual([8, 0]);
  });

  it("CT-82 Băng Phong Nhận: tới BA luân đao lăn nối nhau cách đều, răng băng mọc dần theo", () => {
    const truc = (k: number) =>
      cum(loc(khung("CT-82", k), mau(0x60c8b0)), 4)
        .map((c) => c[0])
        .sort((a, b) => a - b);
    expect([0, 1, 2, 3].map((k) => truc(k).length)).toEqual([1, 1, 2, 3]);
    const T = truc(3);
    expect(T[1]! - T[0]!).toBeCloseTo(62, -0.5);
    expect(T[2]! - T[1]!).toBeCloseTo(62, -0.5);
    expect(truc(3)[2]! - truc(2)[1]!).toBeGreaterThan(40);
    const rang = [0, 1, 2, 3, 4].map((k) => {
      const f = khung("CT-82", k);
      return Math.max(...loc(f, (_c, a, _x, y) => a > 240 && y > 48).map((p) => p[0]));
    });
    for (let i = 1; i < 5; i++) expect(rang[i]!).toBeGreaterThan(rang[i - 1]! + 25);
  });

  it("CT-83 Hàn Vũ Tiễn: MỘT mũi tên lông vũ bay đều hết đường, lông nhỏ cắm so le hai bên tăng dần", () => {
    const song = mau(0x0c1c38);
    const mui = [0, 1, 2, 3].map((k) => Math.max(...loc(khung("CT-83", k), song).map((p) => p[0])));
    for (let i = 1; i < 4; i++) expect(mui[i]! - mui[i - 1]!).toBeGreaterThan(60);
    expect(mui[3]!).toBeGreaterThan(265);
    const cam = (k: number, y0: number, y1: number) =>
      cum(loc(khung("CT-83", k), (_c, a, _x, y) => a > 215 && y >= y0 && y <= y1), 5).map((c) => c[0]).sort((a, b) => a - b); // prettier-ignore
    const dem2 = [0, 1, 2, 3].map((k) => cam(k, 2, 7).length + cam(k, 30, 35).length);
    expect(dem2[0]).toBe(0);
    for (let i = 1; i < 4; i++) expect(dem2[i]!).toBeGreaterThan(dem2[i - 1]! + 1);
    const [tren, duoi] = [cam(3, 2, 7), cam(3, 30, 35)];
    for (let i = 0; i < duoi.length; i++) {
      expect(duoi[i]!).toBeGreaterThan(tren[i]! + 8);
      if (tren[i + 1]) expect(duoi[i]!).toBeLessThan(tren[i + 1]! - 8);
    }
  });

  it("CT-84 Tái Sinh: quả trứng ĐẶC có đôi cánh nhỏ phía sau, mạch máu BÒ TRÊN vỏ và ĐẬP (to ở khung 2, nhỏ ở khung 4), rồi vỏ nứt bật chỏm", () => {
    const mach: Loc = ([r, g, b], a) => a > 200 && r > 90 && r > g * 2.4 && g < 60 && b < 80;
    const vo: Loc = ([r, g, b], a) => a > 200 && r > 190 && g > 160 && b > 130 && r > b + 20;
    const n = [2, 3, 4, 5].map((k) => dem(khung("CT-84", k), mach));
    expect(n[0]!).toBeGreaterThan(n[2]! * 1.12);
    expect(Math.abs(n[1]! - n[3]!)).toBeLessThan(0.08 * n[0]!);
    for (const k of [2, 3, 4, 5]) {
      const f = khung("CT-84", k);
      // vỏ phủ đặc, đáy bầu hơn đỉnh, và phần lớn mạch máu nằm trong bề ngang của vỏ
      const E = loc(f, vo);
      expect(E.length, `vỏ khung ${k}`).toBeGreaterThan(2000);
      const rong = (y: number) => {
        const X = E.filter((p) => p[1] === y).map((p) => p[0]);
        return Math.max(...X) - Math.min(...X);
      };
      expect(rong(85)).toBeGreaterThan(rong(45) + 6);
      const M = loc(f, mach).filter((p) => p[1] < 95);
      expect(M.length).toBeGreaterThan(90);
      expect(M.every((p) => Math.abs(p[0] + 0.5 - 58) < 31)).toBe(true);
      // hai cánh cân nhau, chỉ ló ra ngoài vỏ
      const L = loc(f, mau(0x0c1c38));
      const [t, p] = [L.filter((o) => o[0] < 58).length, L.filter((o) => o[0] > 58).length];
      expect(Math.min(t, p)).toBeGreaterThan(50);
      expect(Math.min(t, p) / Math.max(t, p)).toBeGreaterThan(0.8);
      expect(L.filter((o) => Math.abs(o[0] - 58) < 18).length).toBe(0);
    }
    // khe nứt chỉ có từ khung 6 và rộng thêm ở khung 7
    const khe = [5, 6, 7].map((k) => dem(khung("CT-84", k), ([r, g, b], a, x, y) => a > 40 && r > 200 && g < 170 && g > 100 && b < 160 && Math.abs(x - 58) < 24 && y > 35 && y < 72)); // prettier-ignore
    expect(khe[0]!).toBeLessThan(15);
    expect(khe[1]!).toBeGreaterThan(60);
    expect(khe[2]!).toBeGreaterThan(khe[1]!);
    lapKin("CT-84");
  });
});

describe("Hổ Hoàng Tàn Hồn và Tàn hồn Yêu Hoàng: nét nhận dạng từng chiêu", () => {
  /** Gần đúng màu gốc (mỗi kênh lệch tối đa 14 do chồng lớp), alpha trên `n`. */
  const sac =
    (c: number, n = 0): Loc =>
    ([r, g, b], a) =>
      a > n && Math.max(Math.abs(r - (c >> 16)), Math.abs(g - ((c >> 8) & 255)), Math.abs(b - (c & 255))) <= 14; // prettier-ignore

  it("CT-85 Bạch Hổ: vằn xé ra thành CẶP đối xứng qua trục, cặp nóng chạy từ gần ra xa rồi nguội thành vằn đen", () => {
    const [nx, ny] = CT_RIENG["CT-85"]!.neo;
    const nong = sac(0xfffaf0, 200);
    const xa = [0, 1, 2, 3].map((k) => {
      const P = loc(khung("CT-85", k), nong);
      const co = new Set(P.map((p) => p.join()));
      const doiXung = P.filter(([x, y]) => co.has([x, 2 * ny - 1 - y].join())).length;
      expect(doiXung / P.length, `khung ${k}`).toBeGreaterThan(0.95);
      return tb(P.map(([x, y]) => Math.hypot(x - nx, y - ny)));
    });
    for (let i = 1; i < 4; i++) expect(xa[i]!).toBeGreaterThan(xa[i - 1]! + 15);
    const den = [0, 1, 2, 3].map((k) => dem(khung("CT-85", k), sac(0x1c1420, 200)));
    for (let i = 1; i < 4; i++) expect(den[i]!).toBeGreaterThan(den[i - 1]! + 100);
    expect(dem(khung("CT-85", 4), nong)).toBe(0);
  });

  it("CT-86 Minh Hỏa: SÁU ngọn lửa quanh vũng, mỗi ngọn một hồn hai hốc mắt, cao thấp theo nhịp khép kín", () => {
    const mat = sac(0xe8fff4, 230);
    for (const k of [2, 3, 4, 5]) {
      const C = cum(loc(khung("CT-86", k), mat), 40);
      expect(C, `khung ${k}`).toHaveLength(6);
      const g = C.map(([x, y]) => (Math.atan2(y - 76, x - 71) * 3) / Math.PI).sort((a, b) => a - b);
      for (let i = 1; i < 6; i++) expect(Math.abs(g[i]! - g[i - 1]! - 1)).toBeLessThan(0.2);
    }
    // ngọn trên cùng cao nhất ở khung 2, thấp nhất ở khung 4
    const dinh = [2, 3, 4, 5].map(
      (k) =>
      Math.min(...loc(khung("CT-86", k), ([r, g, b], a, x) => a > 225 && Math.abs(x - 71) < 8 && r < 0x92 && g > 0x40 && b > 0x40 && b < 0xd4).filter((p) => p[1] < 40).map((p) => p[1])), // prettier-ignore
    );
    expect(dinh[2]! - dinh[0]!).toBeGreaterThan(5);
    expect(Math.abs(dinh[0]! + dinh[2]! - dinh[1]! - dinh[3]!)).toBeLessThan(3);
    lapKin("CT-86");
  });

  it("CT-87 Hổ Uy Áp: HAI mắt đối xứng mở to dần, con ngươi dọc, vành uy áp lan tới mép, giữa chừa cho trùm", () => {
    const ho = sac(0xffc060, 220);
    const mo = [0, 1, 2].map((k) => {
      const P = loc(khung("CT-87", k), (c, a, x, y) => ho(c, a, x, y) && Math.abs(y - 95) < 16 && Math.abs(Math.hypot(x - 101, y - 101) - 52) < 24); // prettier-ignore
      return P.length;
    });
    expect(mo[1]!).toBeGreaterThan(mo[0]! + 100);
    expect(mo[2]!).toBeGreaterThan(mo[1]! + 50);
    const f = khung("CT-87", 2);
    for (const s of [-1, 1]) {
      const ng = loc(f, (c, a, x, y) => sac(0x1c1420, 250)(c, a, x, y) && Math.abs(x + 0.5 - 101 - s * 52) < 3.5 && Math.abs(y + 0.5 - 95) < 9); // prettier-ignore
      const [X, Y] = [ng.map((p) => p[0]), ng.map((p) => p[1])];
      expect(ng.length).toBeGreaterThan(25);
      expect(Math.max(...Y) - Math.min(...Y)).toBeGreaterThan(
        2 * (Math.max(...X) - Math.min(...X)),
      );
    }
    expect(dem(f, (_c, a, x, y) => a > 160 && Math.hypot(x - 101, y - 101) < 26)).toBe(0);
    const vanh = [0, 1, 2, 3].map((k) =>
      Math.max(
        ...loc(khung("CT-87", k), (_c, a, x) => a > 180 && Math.abs(x - 101) < 5).map((p) => p[1]),
      ),
    );
    for (let i = 1; i < 4; i++) expect(vanh[i]!).toBeGreaterThan(vanh[i - 1]! + 8);
  });

  it("CT-88 Thôn Hồn: TÁM nanh chĩa vào trong, sáu hồn chia hai tốp thay nhau bị hút vào, vòng lặp khép kín", () => {
    const xa = [2, 3, 4, 5].map((k) => {
      const f = khung("CT-88", k);
      const tam = (r: number) => day(720, (i): [number, number] => [60 + Math.cos(i / 114.6) * r, 60 + Math.sin(i / 114.6) * r]); // prettier-ignore
      expect(
        quang(f, tam(20), (_c, a) => a > 235),
        `nanh khung ${k}`,
      ).toBe(8);
      const P = loc(f, sac(0xfff4c8)).map(([x, y]) => Math.hypot(x + 0.5 - 60, y + 0.5 - 60));
      expect(P.length).toBeGreaterThan(80);
      return tb(P.filter((r) => r > 29));
    });
    // khung 2 và 4 (cũng như 3 và 5) hai tốp đổi chỗ cho nhau nên khoảng cách trung bình tới tâm bằng nhau
    expect(xa[1]! - xa[0]!).toBeGreaterThan(4);
    expect(Math.abs(xa[0]! - xa[2]!)).toBeLessThan(0.8);
    expect(Math.abs(xa[1]! - xa[3]!)).toBeLessThan(0.8);
    lapKin("CT-88");
  });

  it("CT-89 Lâm Thế: thanh miện vàng quét ra xa dần, phía sau rủ đúng MƯỜI MỘT chuỗi ngọc", () => {
    const [nx, ny] = CT_RIENG["CT-89"]!.neo;
    const R = [0, 1, 2].map(
      (k) =>
      Math.max(...loc(khung("CT-89", k), ([r, g], a) => a > 250 && r > 200 && g > 150).map(([x, y]) => Math.hypot(x - nx, y - ny))), // prettier-ignore
    );
    for (let i = 1; i < 3; i++) expect(R[i]!).toBeGreaterThan(R[i - 1]! + 30);
    for (const [k, r] of [[1, 105]] as const) {
      const cungR = day(900, (i): [number, number] => {
        const g = ((i / 899 - 0.5) * 116 * Math.PI) / 180;
        return [nx + Math.cos(g) * r, ny + Math.sin(g) * r];
      });
      expect(
        quang(khung("CT-89", k), cungR, (_c, a) => a > 235),
        `khung ${k}`,
      ).toBe(11);
    }
  });

  it("CT-90 Thiên Môn: BỐN cổng son rơi thấp dần xuống bốn phía, chạm đất mới có dải sáng khoá bốn cổng", () => {
    const son = sac(0xc02c28);
    const cao = [0, 1, 2].map((k) => {
      const C = cum(loc(khung("CT-90", k), son), 60);
      // mỗi cổng hai cánh cửa son
      expect(C, `khung ${k}`).toHaveLength(8);
      for (const s of [-1, 1]) expect(C.filter((c) => (c[0] - 145) * s > 50)).toHaveLength(4);
      return tb(C.map((c) => c[1]));
    });
    for (let i = 1; i < 3; i++) expect(cao[i]!).toBeGreaterThan(cao[i - 1]! + 6);
    const khoa = (k: number) => nam4(97).filter((c) => gan4(khung("CT-90", k), c)).length;
    const nam4 = (r: number) => day(4, (i): [number, number] => [145 + Math.cos((i * Math.PI) / 2) * r, 145 + Math.sin((i * Math.PI) / 2) * r]); // prettier-ignore
    const gan4 = (f: Khung, [cx, cy]: [number, number]) =>
      dem(f, (_c, a, x, y) => a > 240 && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < 5) > 15;
    expect([0, 1, 2].map(khoa)).toEqual([0, 0, 4]);
  });

  it("CT-91 Hồn Hổ: HAI vuốt chồm so le ở đầu, sườn vằn đen hai bên, giữa chừa cho trùm, vòng lặp khép kín", () => {
    const [nx, ny] = CT_RIENG["CT-91"]!.neo;
    const vuot = (k: number, s: number) =>
      tb(loc(khung("CT-91", k), (c, a, x, y) => sac(0xfff4c8, 240)(c, a, x, y) && (y + 0.5 - ny) * s > 8).map((p) => p[0])); // prettier-ignore
    const T = [2, 3, 4, 5].map((k) => [vuot(k, -1), vuot(k, 1)] as const);
    expect(Math.abs(T[0]![0] - T[2]![0])).toBeLessThan(1);
    expect(Math.abs(T[0]![0] - T[0]![1])).toBeLessThan(1);
    expect(T[1]![0] - T[1]![1]).toBeGreaterThan(11);
    expect(T[3]![1] - T[3]![0]).toBeGreaterThan(11);
    for (const k of [2, 3, 4, 5]) {
      const f = khung("CT-91", k);
      for (const s of [-1, 1])
        expect(quang(f, day(120, (x) => [nx - 105 + x, ny + s * 30]), sac(0x1c1420, 225)), `vằn khung ${k}`).toBeGreaterThanOrEqual(5); // prettier-ignore
      expect(
        dem(f, (_c, a, x, y) => a > 0 && Math.abs(x - nx) < 18 && Math.abs(y + 0.5 - ny) < 14),
      ).toBe(0);
    }
    lapKin("CT-91");
  });

  it("CT-92 Hồn Bằng: MỘT chim bằng hai cánh cân nhau bổ xuống to dần, vỡ xong còn vành MƯỜI HAI lông băng", () => {
    const vien = sac(0x0c1c38);
    const P = [0, 1, 2, 3].map((k) => loc(khung("CT-92", k), vien));
    const sai = P.map((q) => Math.max(...q.map((p) => p[0])) - Math.min(...q.map((p) => p[0])));
    const mo = P.map((q) => Math.max(...q.map((p) => p[1])));
    for (let i = 1; i < 3; i++) {
      expect(sai[i]!).toBeGreaterThan(sai[i - 1]! + 15);
      expect(mo[i]!).toBeGreaterThan(mo[i - 1]! + 8);
    }
    expect(sai[2]!).toBeGreaterThan(75);
    for (const q of P.slice(0, 3)) {
      const [t, p] = [q.filter((o) => o[0] < 57).length, q.filter((o) => o[0] >= 57).length];
      expect(Math.min(t, p) / Math.max(t, p)).toBeGreaterThan(0.8);
    }
    expect(dem(khung("CT-92", 4), vien)).toBe(0);
    const vanh = day(720, (i): [number, number] => [57 + Math.cos(i / 114.6) * 35, 57 + Math.sin(i / 114.6) * 35]); // prettier-ignore
    expect(quang(khung("CT-92", 5), vanh, (_c, a) => a > 160)).toBe(12);
    expect(quang(khung("CT-92", 2), vanh, (_c, a, _x, y) => a > 160 && y > 57)).toBe(0);
  });

  it("CT-93 Tụ Hồn: mũ MIỆN LƯU (ván phẳng, sáu chuỗi ngọc rủ hai đầu) treo trên đỉnh nhấp nhô một nhịp, tám hồn bay lên nạp vào, vòng lặp khép kín", () => {
    const son: Loc = (c, _a, x, y) => sac(0xc02c28)(c, 255, x, y) && y < 20;
    const day5 = [2, 3, 4, 5].map((k) => tb(loc(khung("CT-93", k), son).map((p) => p[1])));
    expect(Math.abs(day5[0]! - day5[2]!)).toBeLessThan(0.3);
    expect(day5[1]! - day5[3]!).toBeGreaterThan(2);
    // mép trên của ván PHẲNG suốt bề ngang: không còn chạc nhọn kiểu vương miện
    const f = khung("CT-93", 2);
    const cao = (x: number) => Math.min(...loc(f, (_c, a, u) => a > 200 && u === x).map((q) => q[1])); // prettier-ignore
    const dinh = Array.from({ length: 50 }, (_, i) => cao(34 + i));
    expect(Math.max(...dinh) - Math.min(...dinh)).toBeLessThanOrEqual(1);
    // ba chuỗi mỗi đầu, giữa các chuỗi nhìn xuyên được
    const hat: Loc = (c, a, x, y) => a > 250 && y > 17 && y < 32 && (sac(0xb8f8d8)(c, a, x, y) || sac(0xffffff)(c, a, x, y) || sac(0xf87058)(c, a, x, y)); // prettier-ignore
    for (const s of [-1, 1]) {
      const X = [...new Set(loc(f, hat).map((p) => p[0]))].filter((x) => (x - 58.5) * s > 14).sort((a, b) => a - b); // prettier-ignore
      expect(1 + X.filter((x, i) => i > 0 && x - X[i - 1]! > 1).length, `đầu ${s}`).toBe(3);
    }
    for (const k of [2, 3, 4, 5]) {
      const H = loc(
        khung("CT-93", k),
        (c, a, x, y) =>
          y > 34 && y < 100 && (sac(0xfff4c8)(c, a, x, y) || sac(0xffffff)(c, a, x, y)),
      );
      expect(cum(H, 4).length, `hồn khung ${k}`).toBeGreaterThanOrEqual(5);
    }
    lapKin("CT-93");
  });
});

describe("CT-94..101 (Ngọc Diện Hồ Cơ, Vạn Tướng Hồ Vương): nét nhận dạng từng chiêu", () => {
  const TAU = Math.PI * 2;
  /** Đúng màu `c` (xê dịch 14 mỗi kênh vì các lớp trong pha nhau), đậm hơn `n`. */
  const sac = (c: number, n: number): Loc => (m, a) => a > n && [c >> 16, (c >> 8) & 255, c & 255].every((v, i) => Math.abs(v - m[i]!) < 14); // prettier-ignore
  /** Các mảng liền nhau, trả về ĐIỂM của từng mảng (có từ `it` điểm). */
  const dam = (P: [number, number][], it: number) => {
    const con = new Set(P.map(([x, y]) => y * 1000 + x));
    const ra: [number, number][][] = [];
    for (const dau of [...con]) {
      if (!con.delete(dau)) continue;
      const q = [dau];
      for (const o of q)
        for (const d of [1, -1, 1000, -1000, 1001, 999, -1001, -999])
          if (con.delete(o + d)) q.push(o + d);
      if (q.length >= it) ra.push(q.map((o) => [o % 1000, Math.floor(o / 1000)]));
    }
    return ra;
  };
  /** Đường tròn / cung lấy mẫu dày quanh tâm. */
  const vong = (x: number, y: number, r: number, g0 = 0, g1 = TAU) => day(900, (i): [number, number] => [x + Math.cos(g0 + (i / 900) * (g1 - g0)) * r, y + Math.sin(g0 + (i / 900) * (g1 - g0)) * r]); // prettier-ignore
  const goc = (p: [number, number], x: number, y: number) => Math.atan2(p[1] - y, p[0] - x);

  it("CT-94 Huyễn ảnh: đúng NĂM hồ ly cam, vòng chạy vừa quay vừa nở, tới khung 5 thì tan hết thành cánh đào", () => {
    const cam = sac(0xf07838, 200);
    const C = [0, 1, 2, 3, 4].map((k) => dam(loc(khung("CT-94", k), cam), 3).filter((c) => c.length > 40)); // prettier-ignore
    C.forEach((c, k) => expect(c.length, `khung ${k}`).toBe(5));
    const R = C.map((c) => tb(c.map((q) => Math.hypot(tb(q.map((p) => p[0])) - 107, tb(q.map((p) => p[1])) - 107)))); // prettier-ignore
    for (let i = 1; i < 5; i++) expect(R[i]!).toBeGreaterThan(R[i - 1]! + 3);
    // quay: góc (gập theo một phần năm vòng) tiến đều 0,5 rad mỗi khung
    const G = C.map((c) => goc([tb(c[0]!.map((p) => p[0])), tb(c[0]!.map((p) => p[1]))], 107, 107));
    for (let i = 1; i < 5; i++) {
      const d = (((G[i]! - G[i - 1]!) % (TAU / 5)) + TAU / 5) % (TAU / 5);
      expect(Math.abs(d - 0.5), `bước ${i}`).toBeLessThan(0.12);
    }
    for (const k of [5, 6]) expect(dem(khung("CT-94", k), sac(0xf07838, 1))).toBe(0);
  });

  it("CT-95 Mị thuật: quạt BẢY nan vàng xoè rộng dần tới đúng nón, hoa đào chỉ nở khi quạt mở, ba làn gió ở khung phất", () => {
    const vang: Loc = (c, a, x, y) => sac(0xffe088, 200)(c, a, x, y);
    for (const k of [0, 1, 2]) expect(quang(khung("CT-95", k), vong(2, 132, 63, -1.2, 1.2), vang), `nan khung ${k}`).toBe(7); // prettier-ignore
    const rong = [0, 1, 2].map((k) => Math.max(...loc(khung("CT-95", k), vang).filter((p) => p[0] > 40).map((p) => Math.abs(goc(p, 2, 132))))); // prettier-ignore
    expect(rong[1]! - rong[0]!).toBeGreaterThan(0.3);
    expect(rong[2]! - rong[1]!).toBeGreaterThan(0.2);
    expect(rong[2]!).toBeGreaterThan(0.95);
    const nhuy = [0, 1, 2, 4].map((k) => dam(loc(khung("CT-95", k), (c, a, x, y) => sac(0xd8a030, 249)(c, a, x, y) && x > 45 && Math.hypot(x - 2, y - 132) < 126), 2).length); // prettier-ignore
    expect(nhuy).toEqual([0, 7, 7, 0]);
    const trang: Loc = (c, a, x, y) => sac(0xfff4f4, 200)(c, a, x, y);
    const gio = (k: number) => [72, 97, 137].filter((r) => dem(khung("CT-95", k), (c, a, x, y) => trang(c, a, x, y) && Math.abs(Math.hypot(x + 0.5 - 2, y + 0.5 - 132) - r) < 1.2) > r * 0.4).length; // prettier-ignore
    expect([gio(2), gio(3)]).toEqual([0, 3]);
  });

  it("CT-96 Hóa hình: đoá đào NĂM cánh nở to dần tới sát mép, đầu cánh khuyết, mười lăm nhị vàng", () => {
    const hong = sac(0xf0608c, 200);
    const R = [0, 1, 2, 3].map((k) => Math.max(...loc(khung("CT-96", k), hong).map((p) => Math.hypot(p[0] - 92, p[1] - 92)))); // prettier-ignore
    for (let i = 1; i < 4; i++) expect(R[i]!).toBeGreaterThan(R[i - 1]! + 8);
    // viền cánh: đo tầm xa nhất theo từng hướng, trên trục cánh thì khuyết vào so với hai bên
    const P = loc(khung("CT-96", 4), hong).map((p): [number, number] => [goc(p, 91.5, 91.5), Math.hypot(p[0] - 91.5, p[1] - 91.5)]); // prettier-ignore
    const tam = (g: number, r = 0.05) => Math.max(0, ...P.filter(([a]) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < r).map((p) => p[1])); // prettier-ignore
    for (let i = 0; i < 5; i++) {
      const g = -Math.PI / 2 + 0.2 + (i / 5) * TAU;
      for (const s of [-1, 1]) {
        expect(tam(g + s * 0.25) - tam(g), `khuyết cánh ${i}`).toBeGreaterThan(3);
        // khe giữa hai cánh ăn sâu vào trong
        expect(tam(g + s * 0.25) - tam(g + (s * TAU) / 10, 0.03), `khe ${i}`).toBeGreaterThan(25);
      }
    }
    expect(quang(khung("CT-96", 4), vong(92, 92, 15), sac(0xd8a030, 150))).toBe(15);
  });

  it("CT-97 Huyễn ảnh vạn tướng: vành trong SÁU, vành ngoài MƯỜI HAI mặt nạ quay ngược nhau, cuối cùng vỡ đôi hết", () => {
    const dac: Loc = (_c, a) => a > 252;
    const C = [1, 2, 3].map((k) => dam(loc(khung("CT-97", k), dac), 2).filter((c) => c.length > 60)); // prettier-ignore
    const tam = (q: [number, number][]): [number, number] => [tb(q.map((p) => p[0])) + 0.5, tb(q.map((p) => p[1])) + 0.5]; // prettier-ignore
    const lech = (a: number, b: number, n: number) => {
      const d = (((a - b) % (TAU / n)) + TAU / n) % (TAU / n);
      return d > TAU / n / 2 ? d - TAU / n : d;
    };
    C.forEach((c, i) => {
      const r = c.map(tam).map((p) => Math.hypot(p[0] - 112, p[1] - 112));
      expect([r.filter((x) => x < 60).length, r.filter((x) => x > 60).length], `khung ${i + 1}`).toEqual([6, 12]); // prettier-ignore
    });
    const g = (i: number, trong: boolean) => goc(C[i]!.map(tam).find((p) => Math.hypot(p[0] - 112, p[1] - 112) < 60 === trong)!, 112, 112); // prettier-ignore
    expect(lech(g(1, true), g(0, true), 6)).toBeGreaterThan(0.06);
    expect(lech(g(1, false), g(0, false), 12)).toBeLessThan(-0.05);
    // vỡ: ba mươi sáu nửa
    const v = dam(
      loc(khung("CT-97", 4), (_c, a) => a > 200),
      2,
    ).filter((c) => c.length > 20);
    expect(v.length).toBe(36);
  });

  it("CT-98 Mị thuật: CHÍN đuôi tách rời nhau, chót trắng đặc, vươn dài dần và uốn sóng, hồ hoả hồng chỉ ở hai khung đỉnh", () => {
    const dac: Loc = (_c, a) => a > 200;
    for (const k of [1, 2, 3]) expect(quang(khung("CT-98", k), vong(2, 132, [0, 82, 112, 112][k]!, -1.2, 1.2), dac), `khung ${k}`).toBe(9); // prettier-ignore
    const xa = [0, 1, 2].map((k) => Math.max(...loc(khung("CT-98", k), dac).map((p) => Math.hypot(p[0] - 2, p[1] - 132)))); // prettier-ignore
    expect(xa[1]! - xa[0]!).toBeGreaterThan(35);
    expect(xa[2]! - xa[1]!).toBeGreaterThan(25);
    // giữa hai đuôi nhìn xuyên được
    expect(quang(khung("CT-98", 2), vong(2, 132, 80, -1.2, 1.2), (_c, a) => a > 60)).toBe(9);
    // sống đuôi lệch qua lệch lại giữa hai khung cùng độ dài
    const song = (k: number) => dam(loc(khung("CT-98", k), (_c, a, x, y) => a > 200 && Math.abs(Math.hypot(x - 2, y - 132) - 112) < 1.5), 3).map((q) => tb(q.map((p) => p[1]))).sort((u, v) => u - v); // prettier-ignore
    const [s2, s3] = [song(2), song(3)];
    expect([s2.length, s3.length]).toEqual([9, 9]);
    expect(tb(s2.map((y, i) => Math.abs(y - s3[i]!)))).toBeGreaterThan(1.5);
    const lua = [1, 2, 3].map((k) => dem(khung("CT-98", k), sac(0xf0608c, 200)));
    expect(lua[0]).toBe(0);
    expect(Math.min(lua[1]!, lua[2]!)).toBeGreaterThan(40);
  });

  it("CT-99 Hóa hình: mặt nạ LIỀN lúc đập xuống, hai nửa trượt xa dần, sóng chấn nở ra mang MƯỜI ngọn lửa", () => {
    const son = sac(0xd02840, 150);
    const ho = [0, 1, 2, 3].map((k) => {
      const X = loc(khung("CT-99", k), son).map((p) => p[0] + 0.5 - 97);
      const [t, p] = [X.filter((x) => x < 0), X.filter((x) => x > 0)];
      expect(Math.min(t.length, p.length) / Math.max(t.length, p.length)).toBeGreaterThan(0.8);
      return tb(p) - tb(t);
    });
    for (let i = 1; i < 4; i++) expect(ho[i]!, `khung ${i}`).toBeGreaterThan(ho[i - 1]! + 1);
    expect(ho[3]! - ho[0]!).toBeGreaterThan(35);
    // khung đầu: hàng ngang giữa mặt không hở chỗ nào
    expect(quang(khung("CT-99", 0), day(200, (i): [number, number] => [67 + i * 0.3, 104.5]), (_c, a) => a > 200)).toBe(1); // prettier-ignore
    expect(quang(khung("CT-99", 3), vong(97, 97, 78), (_c, a) => a > 200)).toBe(10);
  });

  it("CT-100 Gọi Ngân Hồ: hai đốm lửa quay vòng, rồi HAI hồ ly ngồi quay lưng vào nhau hiện rõ dần", () => {
    const vien = sac(0x1c1038, 1);
    for (const k of [0, 1, 2]) expect(dem(khung("CT-100", k), vien), `khung ${k}`).toBe(0);
    const N = [3, 4, 5].map((k) => loc(khung("CT-100", k), vien).reduce((s, [x, y]) => s + khung("CT-100", k).data[(y * 118 + x) * 4 + 3]!, 0)); // prettier-ignore
    expect(N[1]!).toBeGreaterThan(N[0]! * 1.3);
    expect(N[2]!).toBeGreaterThan(N[1]! * 1.1);
    const P = loc(khung("CT-100", 5), vien);
    expect(dam(P, 3).filter((c) => c.length > 60).length).toBe(2);
    // mõm quay ra ngoài: trong phần đầu, điểm xa nhất nằm thấp hơn tai
    const X = P.filter((p) => p[1] < 62).map((p) => p[0] + 0.5 - 59);
    expect(Math.abs(Math.max(...X) + Math.min(...X))).toBeLessThan(2);
    expect(Math.max(...X)).toBeGreaterThan(38);
    const lua = [0, 1, 2].map((k) => {
      const c = dam(loc(khung("CT-100", k), sac(0xffffff, 240)), 2).filter((q) => q.length > 40);
      return c.length;
    });
    expect(lua).toEqual([2, 2, 2]);
  });

  it("CT-101 Yêu huyết: MỘT huyết châu giữa thân hồ ly cuộn, châu đập một nhịp mỗi vòng, giọt máu chảy VÀO, vòng lặp khép kín", () => {
    const [nx, ny] = [67, 58];
    const chau: Loc = (c, a, x, y) => sac(0x680c24, 200)(c, a, x, y) && Math.hypot(x + 0.5 - nx, y + 0.5 - ny) < 17; // prettier-ignore
    const R = [2, 3, 4, 5].map((k) => Math.max(...loc(khung("CT-101", k), chau).map((p) => Math.hypot(p[0] + 0.5 - nx, p[1] + 0.5 - ny)))); // prettier-ignore
    expect(R[0]! - R[2]!).toBeGreaterThan(2.5);
    expect(Math.abs(R[1]! - R[3]!)).toBeLessThan(0.8);
    for (const k of [2, 3, 4, 5]) {
      // thân ôm quanh châu: đi từ tâm ra hướng nào cũng gặp thân
      const f = khung("CT-101", k);
      const kin = Array.from({ length: 36 }, (_, i) => i).filter((i) => {
        const g = (i / 36) * TAU;
        return Array.from({ length: 24 }, (_, j) => 18 + j).some((r) => f.data[(Math.floor(ny + Math.sin(g) * r) * 120 + Math.floor(nx + Math.cos(g) * r)) * 4 + 3]! > 240); // prettier-ignore
      });
      expect(kin.length, `khung ${k}`).toBe(36);
    }
    // giọt máu: bốn giọt vòng ngoài khung 2 đã vào gần hơn ở khung 3
    const giot = (k: number) => {
      const p = loc(khung("CT-101", k), (c, a, x, y) => (sac(0xff7868, 200)(c, a, x, y) || sac(0xd02840, 200)(c, a, x, y)) && x > nx && y < ny); // prettier-ignore
      return Math.max(...p.map((q) => Math.hypot(q[0] - nx, q[1] - ny)));
    };
    expect(giot(2) - giot(3)).toBeGreaterThan(3);
    lapKin("CT-101");
  });
});

describe("CT-102..108 (Huyền Lân Xà Quân, Bách Miếu Xà Vương): nét nhận dạng từng chiêu", () => {
  const TAU = Math.PI * 2;
  /** Đúng màu `c` (xê dịch 14 mỗi kênh vì các lớp trong pha nhau), đậm hơn `n`. */
  const sac = (c: number, n: number): Loc => (m, a) => a > n && [c >> 16, (c >> 8) & 255, c & 255].every((v, i) => Math.abs(v - m[i]!) < 14); // prettier-ignore
  const hoac = (...f: Loc[]): Loc => (c, a, x, y) => f.some((g) => g(c, a, x, y)); // prettier-ignore
  const vong = (x: number, y: number, r: number) => day(900, (i): [number, number] => [x + Math.cos((i / 900) * TAU) * r, y + Math.sin((i / 900) * TAU) * r]); // prettier-ignore

  it("CT-102 Quấn siết: NĂM vòng thân vảy huyền, các vòng sát dần lại, giữa hai vòng còn nhìn xuyên được", () => {
    const than = hoac(sac(0x2c5c64, 200), sac(0x16343c, 200), sac(0x78c0c0, 200), sac(0xd8b060, 200), sac(0xc8e0d8, 200), sac(0x081418, 200)); // prettier-ignore
    const hang = (k: number) => {
      const x = [];
      for (let i = 0; i < 150; i++) {
        const o = (23 * 150 + i) * 4;
        const d = khung("CT-102", k).data;
        if (than([d[o]!, d[o + 1]!, d[o + 2]!], d[o + 3]!, i, 23)) x.push(i);
      }
      return cum(x.map((i): [number, number] => [i, 0]), 4).map((c) => c[0]); // prettier-ignore
    };
    const buoc = [0, 1, 2].map((k) => {
      const X = hang(k).sort((a, b) => a - b);
      expect(X.length, `khung ${k}`).toBeGreaterThanOrEqual(5);
      expect(X.length, `khung ${k}`).toBeLessThanOrEqual(6);
      return (X[4]! - X[0]!) / 4;
    });
    expect(buoc[1]!).toBeLessThan(buoc[0]! - 0.7);
    expect(buoc[2]!).toBeLessThan(buoc[1]! - 1.5);
    // bề dài cả cuộn (đo theo sống vảy) ngắn lại rõ rệt
    const dai = (k: number) => { const X = loc(khung("CT-102", k), (c, a, x, y) => than(c, a, x, y) && y > 8 && y < 38 && x > 30).map((p) => p[0]); return Math.max(...X) - Math.min(...X); }; // prettier-ignore
    expect(dai(4)).toBeLessThan(dai(0) * 0.85);
  });

  it("CT-103 Phun độc: đầm MỰC chàm lợp vảy (hàng vảy trôi ra ngoài), bong bóng phồng rồi vỡ, vòng lặp khép kín", () => {
    // mực: phần trong đầm xanh chàm hơn lục
    const [nx, ny] = [90, 90];
    const f = khung("CT-103", 3);
    const trong = loc(f, (_c, a, x, y) => a > 90 && a < 160 && Math.hypot(x - nx, y - ny) < 70);
    const cham = trong.filter(([x, y]) => f.data[(y * 180 + x) * 4 + 2]! > f.data[(y * 180 + x) * 4 + 1]! + 20); // prettier-ignore
    expect(cham.length / trong.length).toBeGreaterThan(0.9);
    // một vòng tròn cắt qua khoảng mười tám vảy
    const vay: Loc = (c, a, x, y) => sac(0x080c38, 100)(c, a, x, y);
    const n = [41, 50, 62].map((r) => quang(f, vong(nx, ny, r), vay));
    // (vài vảy bị bong bóng che, vài mép vảy răng cưa)
    expect(Math.min(...n)).toBeGreaterThanOrEqual(15);
    expect(Math.max(...n)).toBeLessThanOrEqual(21);
    // bóng sáng: mỗi bong bóng một đốm trắng, số bóng đang phồng đổi theo khung
    const bong = [2, 3, 4, 5].map((k) => { const g = khung("CT-103", k); return cum(loc(g, (c, a, x, y) => sac(0x98c8f0, 215)(c, a, x, y) && Math.hypot(x - nx, y - ny) < 74), 5).length; }); // prettier-ignore
    for (const b of bong) expect(b).toBeGreaterThanOrEqual(5);
    lapKin("CT-103");
  });

  it("CT-104 Hương hỏa: đúng BA tàn hương đỏ, nén giữa cao nhất, khói bay lên trên tàn, vành vảy viền vàng quanh chân", () => {
    const tan = sac(0xff6830, 200);
    for (const k of [2, 3, 4, 5]) {
      const T = cum(loc(khung("CT-104", k), tan), 4).sort((a, b) => a[0] - b[0]);
      expect(T.length, `khung ${k}`).toBe(3);
      expect(T[1]![1]).toBeLessThan(T[0]![1] - 10);
      expect(Math.abs(T[0]![1] - T[2]![1])).toBeLessThan(1);
      const khoi = loc(khung("CT-104", k), sac(0xf4fcf4, 150));
      for (const t of T) expect(khoi.filter(([x, y]) => Math.abs(x - t[0]) < 12 && y < t[1] - 2).length).toBeGreaterThan(15); // prettier-ignore
    }
    // sóng khói leo LÊN: hình khói khung sau khớp khung trước dời lên hơn là đứng yên
    const khoiTrai = (k: number) => new Set(loc(khung("CT-104", k), sac(0xf4fcf4, 150)).filter((p) => p[0] < 42).map(([x, y]) => y * 1000 + x)); // prettier-ignore
    for (const k of [2, 3, 4]) {
      const [p, q] = [khoiTrai(k), khoiTrai(k + 1)];
      const khop = (d: number) => [...p].filter((o) => q.has(o + d * 1000)).length;
      const len = Math.max(...[4, 5, 6, 7, 8, 9].map((d) => khop(-d)));
      expect(len, `khung ${k}`).toBeGreaterThan(khop(0) * 1.2);
    }
    const cao = [0, 1, 2].map((k) => Math.min(...loc(khung("CT-104", k), tan).map((p) => p[1])));
    expect(cao[0]! - cao[1]!).toBeGreaterThan(12);
    expect(cao[1]! - cao[2]!).toBeGreaterThan(4);
    const vien = loc(khung("CT-104", 3), sac(0xe0a838, 200)).filter((p) => p[1] > 84);
    expect(Math.max(...vien.map((p) => p[0])) - Math.min(...vien.map((p) => p[0]))).toBeGreaterThan(90); // prettier-ignore
    lapKin("CT-104");
  });

  it("CT-105 Quấn siết: HAI thân khác màu bện nhau, chỗ này ngọc nằm trên thì chỗ kia ngà, bện thít dần, nút thắt loé từ khung 2", () => {
    const ngoc = hoac(sac(0x38a070, 200), sac(0x98e0b0, 200), sac(0x1c6848, 200));
    const nga = hoac(sac(0xe0c890, 200), sac(0xfff4d0, 200), sac(0xa08048, 200));
    /** Số lần thân nằm bên trên trục đổi giữa ngọc và ngà khi đi dọc đường lao. */
    const doi = (k: number) => {
      const Y = (f: Loc) => Array.from({ length: 170 }, (_, x) => loc(khung("CT-105", k), (c, a, u, v) => u === x && f(c, a, u, v)).map((p) => p[1])); // prettier-ignore
      const [A, B] = [Y(ngoc), Y(nga)];
      let [n, truoc] = [0, 0];
      for (let x = 0; x < 170; x++) {
        if (A[x]!.length < 3 || B[x]!.length < 3) continue;
        const d = tb(A[x]!) - tb(B[x]!);
        if (Math.abs(d) < 5) continue;
        if (truoc && Math.sign(d) !== truoc) n++;
        truoc = Math.sign(d);
      }
      return n;
    };
    const n = [1, 2, 3].map(doi);
    expect(n[0]!).toBeGreaterThanOrEqual(2);
    expect(n[2]!).toBeGreaterThan(n[0]!);
    for (const k of [1, 2, 3]) {
      const [p, q] = [dem(khung("CT-105", k), ngoc), dem(khung("CT-105", k), nga)];
      expect(Math.min(p, q) / Math.max(p, q)).toBeGreaterThan(0.6);
    }
    const loe = [0, 1, 2, 3].map((k) => dem(khung("CT-105", k), (c, a, x, y) => a > 250 && c[0] > 252 && c[1] > 252 && c[2] > 252 && Math.abs(y - 24) < 2)); // prettier-ignore
    expect(loe.slice(0, 2)).toEqual([0, 0]);
    expect(Math.min(loe[2]!, loe[3]!)).toBeGreaterThanOrEqual(3);
  });

  it("CT-106 Phun độc: bóng miếu LỘN NGƯỢC (cửa sáng đèn ở trên, nóc ở dưới), mười hai hoa đăng quanh bờ, vòng lặp khép kín", () => {
    const [nx, ny] = [94, 94];
    const f = khung("CT-106", 3);
    const muc = loc(f, sac(0x0c3426, 140)).filter(([x, y]) => Math.hypot(x - nx, y - ny) < 72);
    const rong = (y0: number, y1: number) => { const X = muc.filter((p) => p[1] >= y0 && p[1] < y1).map((p) => p[0]); return X.length ? Math.max(...X) - Math.min(...X) : 0; }; // prettier-ignore
    // mái dưới (rộng nhất) nằm TRÊN mái trên, nóc nhọn quay xuống
    expect(rong(82, 92)).toBeGreaterThan(rong(119, 128) + 25);
    expect(rong(119, 128)).toBeGreaterThan(rong(138, 146) + 30);
    const cua = loc(f, (c, a, x, y) => a > 120 && c[0] > 175 && c[1] > 160 && c[2] < 150 && Math.hypot(x - nx, y - ny) < 60); // prettier-ignore
    expect(cua.filter((p) => p[1] < ny - 5).length).toBeGreaterThan(300);
    for (const k of [2, 3, 4, 5]) expect(cum(loc(khung("CT-106", k), sac(0xc03828, 200)), 4).length, `khung ${k}`).toBe(12); // prettier-ignore
    // hoa đăng trôi chậm: một phần bốn khoảng cách hai chiếc mỗi khung
    const goc = [2, 3, 4, 5].map((k) => { const c = cum(loc(khung("CT-106", k), sac(0xc03828, 200)), 4)[0]!; return Math.atan2(c[1] - 2 - ny, c[0] - nx); }); // prettier-ignore
    for (let i = 1; i < 4; i++) {
      const d = (((goc[i]! - goc[i - 1]!) % (TAU / 12)) + TAU / 12) % (TAU / 12);
      expect(Math.abs(d - TAU / 48), `bước ${i}`).toBeLessThan(0.06);
    }
    // cột son ở cả hai tầng miếu
    for (const k of [2, 3, 4, 5]) expect(dem(khung("CT-106", k), sac(0x982c24, 120)), `cột ${k}`).toBeGreaterThan(200); // prettier-ignore
    lapKin("CT-106");
  });

  it("CT-107 Hương hỏa: miếu vàng HAI mái (mái dưới rộng hơn), bốn cột son, mái hạ xuống khớp cột, vệt sáng chạy, ruột trống", () => {
    const cot = sac(0xe86848, 200);
    const ngoi = hoac(sac(0xffe088, 200), sac(0xe0a838, 200), sac(0xfff8d8, 200));
    for (const k of [2, 4]) {
      const f = khung("CT-107", k);
      expect(quang(f, day(120, (x) => [x, 80]), cot)).toBe(4); // prettier-ignore
      const rong = (y: number) => { const X = loc(f, ngoi).filter((p) => p[1] === y).map((p) => p[0]); return Math.max(...X) - Math.min(...X); }; // prettier-ignore
      expect(rong(49)).toBeGreaterThan(rong(23) + 25);
      // ruột miếu trống cho thấy trùm
      expect(dem(f, (_c, a, x, y) => a > 60 && x > 42 && x < 78 && y > 58 && y < 96)).toBe(0);
    }
    const mai = [0, 1, 2].map((k) => Math.min(...loc(khung("CT-107", k), sac(0xc03828, 100)).map((p) => p[1]))); // prettier-ignore
    expect(mai[1]!).toBeGreaterThan(mai[0]!);
    expect(mai[2]!).toBeGreaterThan(mai[1]!);
    const sang = [2, 3, 4, 5].map((k) => tb(loc(khung("CT-107", k), (c, a, x, y) => sac(0xfff8d8, 200)(c, a, x, y) && y > 39 && y < 53 && x > 20 && x < 100).map((p) => p[0] % 48))); // prettier-ignore
    expect(new Set(sang.map((x) => Math.round(x))).size).toBeGreaterThanOrEqual(3);
    lapKin("CT-107");
  });

  it("CT-108 Lột xác: xác trắng có mặt từ đầu, nứt rộng dần, HAI vệt vảy lục trườn ra hai phía rồi tan", () => {
    const luc = hoac(sac(0x38a070, 200), sac(0x1c6848, 200), sac(0x98e0b0, 200));
    const nut = [1, 2, 3].map((k) => dem(khung("CT-108", k), sac(0x0c3426, 200)));
    expect(dem(khung("CT-108", 0), sac(0x0c3426, 100))).toBe(0);
    expect(nut[1]!).toBeGreaterThan(nut[0]! * 2);
    expect(dem(khung("CT-108", 1), (c, a) => a > 150 && Math.min(...c) > 175)).toBeGreaterThan(400);
    expect(dem(khung("CT-108", 1), sac(0x38a070, 200))).toBe(0);
    const xa = [3, 4, 5].map((k) => {
      const P = loc(khung("CT-108", k), luc).filter(([x, y]) => Math.abs(y - 44) > 12 || Math.abs(x - 54) > 30); // prettier-ignore
      const [t, p] = [P.filter((q) => q[0] < 54 && q[1] < 44), P.filter((q) => q[0] > 54 && q[1] > 44)]; // prettier-ignore
      return [t.length ? 54 - Math.min(...t.map((q) => q[0])) : 0, p.length ? Math.max(...p.map((q) => q[0])) - 54 : 0]; // prettier-ignore
    });
    for (const s of [0, 1]) {
      expect(xa[1]![s]!).toBeGreaterThan(xa[0]![s]! + 5);
      expect(xa[2]![s]!).toBeGreaterThan(40);
    }
  });
});

describe("CT-109..117 (Đại Thánh Viên, Thính Pháp Viên Vương): nét nhận dạng từng chiêu", () => {
  const TAU = Math.PI * 2;
  /** Đúng màu `c` (xê dịch 14 mỗi kênh vì các lớp trong pha nhau), đậm hơn `n`. */
  const sac = (c: number, n: number): Loc => (m, a) => a > n && [c >> 16, (c >> 8) & 255, c & 255].every((v, i) => Math.abs(v - m[i]!) < 14); // prettier-ignore
  const hoac = (...f: Loc[]): Loc => (c, a, x, y) => f.some((g) => g(c, a, x, y)); // prettier-ignore
  const xa = (P: [number, number][], x: number, y: number) => P.map((p) => Math.hypot(p[0] + 0.5 - x, p[1] + 0.5 - y)); // prettier-ignore

  it("CT-109 Mãnh Phác: HAI nắm đấm gỗ hai bên trục, nện so le (tay này tới thì tay kia lui), dấu lún nằm phía sau", () => {
    const go = hoac(sac(0xe0b070, 220), sac(0xa06c38, 220));
    const mui = (k: number, s: number) => Math.max(...loc(khung("CT-109", k), (c, a, x, y) => go(c, a, x, y) && s * (y - 43.5) > 6).map((p) => p[0])); // prettier-ignore
    for (const k of [1, 2, 3, 4]) {
      const d = mui(k, 1) - mui(k, -1);
      expect(Math.abs(d), `khung ${k}`).toBeGreaterThan(12);
      expect(Math.sign(d)).toBe(-Math.sign(mui(k + 1, 1) - mui(k + 1, -1)));
      expect(dem(khung("CT-109", k), (c, a, x) => a > 100 && x < 110 && c[0] < 135)).toBeGreaterThan(300); // prettier-ignore
      // giữa hai tay trống cho thấy trùm
      expect(dem(khung("CT-109", k), (_c, a, x, y) => a > 60 && x > 145 && Math.abs(y - 43.5) < 5)).toBeLessThan(15); // prettier-ignore
    }
  });

  it("CT-110 Sơn Hà: TÁM đỉnh tuyết quanh trùm, mọc cao rồi sụt, sông uốn tám khúc nằm trong vòng núi", () => {
    const tuyet = sac(0xf4fcf8, 250);
    const D = cum(loc(khung("CT-110", 2), (c, a, x, y) => tuyet(c, a, x, y) && Math.hypot(x - 116, y - 116) > 72), 12); // prettier-ignore
    expect(D.length).toBe(8);
    // núi trồi hết cỡ ở khung 2, khung 0 mới nhú
    const cao = [2].map((k) => {
      const Y = loc(khung("CT-110", k), (c, a, x, y) => a > 240 && Math.max(...c) < 70 && Math.abs(x - 150) < 26 && y < 52).map((p) => p[1]); // prettier-ignore
      return Math.max(...Y) - Math.min(...Y);
    });
    expect(cao[0]!).toBeGreaterThan(32);
    expect(dem(khung("CT-110", 0), tuyet)).toBeLessThan(40);
    // sông: bán kính lòng sông lên xuống tám lần quanh vòng
    const song = loc(khung("CT-110", 3), sac(0x58b0d0, 120)).map((p): [number, number] => [Math.atan2(p[1] - 115.5, p[0] - 115.5), Math.hypot(p[0] - 115.5, p[1] - 115.5)]); // prettier-ignore
    const r = day(48, (i) => {
      const g = -Math.PI + ((i + 0.5) / 48) * TAU;
      return [0, tb(song.filter((q) => Math.abs(q[0] - g) < 0.075).map((q) => q[1]))];
    }).map((q) => q[1]).filter((v) => !Number.isNaN(v)); // prettier-ignore
    expect(Math.max(...r) - Math.min(...r)).toBeGreaterThan(12);
    const nguong = (Math.max(...r) + Math.min(...r)) / 2;
    expect(r.filter((v, i) => v > nguong && r.at(i - 1)! <= nguong).length).toBe(8);
  });

  it("CT-111 Yêu Hống: nhiều vòng vân gỗ dồn ra xa, ruột rỗng dần từ phía trùm, lá xanh bay theo", () => {
    const van = hoac(sac(0xe0b070, 150), sac(0xa06c38, 150));
    const doc = (k: number) => { let n = 0; for (const g of [-0.7, -0.2, 0.2, 0.8]) n = Math.max(n, quang(khung("CT-111", k), day(280, (i) => [3 + Math.cos(g) * i * 0.52, 131 + Math.sin(g) * i * 0.52]), van)); return n; }; // prettier-ignore
    expect(doc(2)).toBeGreaterThanOrEqual(6);
    expect(doc(3)).toBeGreaterThanOrEqual(6);
    const P = [0, 1, 2, 3, 4].map((k) => xa(loc(khung("CT-111", k), van), 3, 131));
    for (const k of [1, 2, 3]) expect(Math.max(...P[k]!)).toBeGreaterThan(Math.max(...P[k - 1]!) + 15); // prettier-ignore
    expect(Math.min(...P[4]!)).toBeGreaterThan(Math.min(...P[3]!) + 20);
    const la = sac(0xa8dc60, 230);
    for (const k of [1, 2, 3]) expect(dem(khung("CT-111", k), la)).toBeGreaterThan(80);
  });

  it("CT-112 Phục Ma: chày kim cương đối xứng hai đầu quanh bầu giữa, chấu đổi chỗ khi xoay, vệt xoắn chỉ ở phía sau", () => {
    const vang = hoac(sac(0xffdc70, 245), sac(0xe09c28, 245), sac(0x8c5010, 245));
    for (const k of [1, 2, 3]) {
      const P = loc(khung("CT-112", k), (c, a, x, y) => vang(c, a, x, y) && x > 126 && x < 211);
      const [t, p] = [P.filter((q) => q[0] < 167.5).length, P.filter((q) => q[0] > 167.5).length];
      expect(Math.min(t, p) / Math.max(t, p), `khung ${k}`).toBeGreaterThan(0.85);
      // chấu phồng ra rồi chụm: giữa chấu rộng hơn chót
      const rong = (x: number) => { const Y = P.filter((q) => Math.abs(q[0] - x) < 2).map((q) => q[1]); return Math.max(...Y) - Math.min(...Y); }; // prettier-ignore
      expect(rong(190)).toBeGreaterThan(rong(208) + 15);
      expect(rong(190)).toBeGreaterThan(k === 2 ? 36 : 24);
      expect(dem(khung("CT-112", k), (_c, a, x) => a > 60 && x < 120)).toBeGreaterThan(900);
    }
    expect(lech("CT-112", 1, 2)).toBeGreaterThan(200_000);
  });

  it("CT-113 Kim Cương hộ thể: hai chuỗi hạt (bốn hạt cái son), hạt trước sáng hạt sau tối, trôi đúng một hạt mỗi vòng lặp", () => {
    for (const k of [2, 3, 4, 5]) {
      const son = cum(loc(khung("CT-113", k), sac(0xd03028, 230)), 8); // prettier-ignore
      expect(son.length, `khung ${k}`).toBeGreaterThanOrEqual(4);
      expect(son.length, `khung ${k}`).toBeLessThanOrEqual(5); // một hạt có thể bị hạt trước cắt đôi
      const sang = cum(loc(khung("CT-113", k), sac(0xffdc70, 230)), 4).length;
      expect(sang).toBeGreaterThanOrEqual(14);
      expect(dem(khung("CT-113", k), sac(0x8c5010, 230)), `hạt sau ${k}`).toBeGreaterThan(60);
    }
    const P = loc(khung("CT-113", 3), (_c, a) => a > 200);
    expect(Math.max(...P.map((p) => p[0])) - Math.min(...P.map((p) => p[0]))).toBeGreaterThan(90);
    expect(Math.max(...P.map((p) => p[1])) - Math.min(...P.map((p) => p[1]))).toBeGreaterThan(80);
    lapKin("CT-113");
  });

  it("CT-114 Tâm Viên Ý Mã: SÁU bóng khỉ vành trong và TÁM bóng ngựa vành ngoài chạy NGƯỢC chiều, mười hai nan đèn", () => {
    const den = sac(0x402004, 215);
    const bong = (k: number, r0: number, r1: number) => cum(loc(khung("CT-114", k), (c, a, x, y) => { const r = Math.hypot(x - 125.5, y - 125.5); return den(c, a, x, y) && r > r0 && r < r1; }), 60).map((p) => Math.atan2(p[1] - 125.5, p[0] - 125.5)); // prettier-ignore
    const [k1, k2] = [bong(1, 40, 78), bong(2, 40, 78)];
    const [n1, n2] = [bong(1, 82, 100), bong(2, 82, 120)];
    expect([k1.length, k2.length, n2.length]).toEqual([6, 6, 8]);
    const buoc = (a: number[], b: number[], n: number) => {
      const u = TAU / n;
      const d = tb(b.map((g) => { const e = a.map((h) => Math.atan2(Math.sin(g - h), Math.cos(g - h))); return e.reduce((x, y) => (Math.abs(y) < Math.abs(x) ? y : x)); })); // prettier-ignore
      return Math.abs(d) > u / 2 ? NaN : d;
    };
    expect(buoc(k1, k2, 6)).toBeGreaterThan(0.1);
    expect(buoc(n1, n2, 8)).toBeLessThan(-0.08);
    const nan = quang(khung("CT-114", 2), day(1800, (i) => [126 + Math.cos((i / 1800) * TAU + 0.02) * 42, 126 + Math.sin((i / 1800) * TAU + 0.02) * 42]), (c, a) => a > 215 && c[0] < 110); // prettier-ignore
    expect(nan).toBeGreaterThanOrEqual(12);
  });

  it("CT-115 Vượn chưởng: bàn tay NĂM ngón to dần, ruột trong nhìn xuyên được, vân xoáy trắng giữa lòng tay", () => {
    const vien = sac(0x402004, 200);
    const to = [0, 1, 2].map((k) => { const P = loc(khung("CT-115", k), vien); return Math.max(...P.map((p) => p[1])) - Math.min(...P.map((p) => p[1])); }); // prettier-ignore
    expect(to[1]!).toBeGreaterThan(to[0]! * 1.5);
    expect(to[2]!).toBeGreaterThan(to[1]! * 1.3);
    // cung cắt ngang các ngón: mỗi ngón hai nét viền
    const cat = quang(khung("CT-115", 2), day(1200, (i) => [63 + Math.cos(-1.3 + (i / 1200) * 3.1) * 66, 131 + Math.sin(-1.3 + (i / 1200) * 3.1) * 66]), vien); // prettier-ignore
    expect(cat).toBe(10);
    const long = loc(khung("CT-115", 2), (_c, _a, x, y) => Math.hypot(x - 63, y - 131) < 30);
    const trong = long.filter(([x, y]) => khung("CT-115", 2).data[(y * 154 + x) * 4 + 3]! < 170);
    expect(trong.length / long.length).toBeGreaterThan(0.6);
    expect(dem(khung("CT-115", 2), (c, a, x, y) => sac(0xfffce0, 200)(c, a, x, y) && Math.hypot(x - 63, y - 131) < 30)).toBeGreaterThan(200); // prettier-ignore
    // viền nâu dày quanh bàn tay: còn rõ trên nền cát, tuyết
    const net_ = loc(khung("CT-115", 2), (c, a, x, y) => vien(c, a, x, y) && x < 63 && Math.abs(y - 131) <= 12); // prettier-ignore
    for (let y = 119; y <= 143; y++) expect(net_.filter((p) => p[1] === y).length, `hàng ${y}`).toBeGreaterThanOrEqual(2); // prettier-ignore
  });

  it("CT-116 Tái Sinh: quả đào có hai lá xanh, gân máu đập một nhịp mỗi vòng, tinh huyết bay VÀO, khung 6 nứt sáng", () => {
    const gan = [2, 3, 4, 5].map((k) => dem(khung("CT-116", k), sac(0xa02038, 220)));
    expect(gan[0]!).toBeGreaterThan(gan[2]! * 1.15);
    for (const k of [2, 4]) {
      const la = loc(khung("CT-116", k), sac(0xa8dc60, 230)).map((p) => p[0]);
      expect(la.filter((x) => x < 58).length).toBeGreaterThan(30);
      expect(la.filter((x) => x > 58).length).toBeGreaterThan(30);
    }
    const nut = [5, 6].map((k) => dem(khung("CT-116", k), (c, a, x, y) => a > 150 && Math.min(...c) > 243 && Math.abs(x - 58) < 9 && y > 66)); // prettier-ignore
    expect(nut[0]).toBe(0);
    expect(nut[1]!).toBeGreaterThan(25);
    const hat = (k: number) => Math.max(...xa(loc(khung("CT-116", k), hoac(sac(0xffb0a0, 200), sac(0xa02038, 200))).filter((p) => Math.hypot(p[0] - 58, p[1] - 64) > 38), 58, 64)); // prettier-ignore
    expect(hat(2) - hat(3)).toBeGreaterThan(1.5);
    lapKin("CT-116");
  });

  it("CT-117 Gọi con: cuộn kinh mở rộng dần từ giữa, chấm vàng sáng dần ra hai bên, bạch viên chỉ hiện từ khung 3", () => {
    const truc = [0, 1, 2, 3].map((k) => { const X = loc(khung("CT-117", k), sac(0xc87850, 190)).map((p) => p[0]); return Math.max(...X) - Math.min(...X); }); // prettier-ignore
    for (const i of [1, 2, 3]) expect(truc[i]!).toBeGreaterThan(truc[i - 1]! + 5);
    const cham = [1, 2, 3].map((k) => dem(khung("CT-117", k), (c, a, x, y) => sac(0xe09c28, 200)(c, a, x, y) && Math.abs(y - 46) < 15 && Math.abs(x - 59) < 46)); // prettier-ignore
    expect(cham[1]!).toBeGreaterThan(cham[0]! + 40);
    expect(cham[2]!).toBeGreaterThan(cham[1]! + 40);
    // chấm chưa sáng (xám) còn ở khung 1, 2, sáng hết từ khung 4
    const xam = [1, 2, 4].map((k) => dem(khung("CT-117", k), sac(0xb0a8a0, 225)));
    expect(Math.min(xam[0]!, xam[1]!)).toBeGreaterThan(20);
    expect(xam[2]!).toBeLessThan(xam[1]! / 2);
    const vien = [2, 5].map((k) => dem(khung("CT-117", k), (c, a, x, y) => sac(0x2c2624, 230)(c, a, x, y) && Math.abs(x - 59) < 10 && Math.abs(y - 48) < 11)); // prettier-ignore
    expect(vien[0]).toBe(0);
    expect(vien[1]!).toBeGreaterThan(60);
  });
});

describe("CT-118..123 (Bạch Sát Hổ Vương): nét nhận dạng từng chiêu", () => {
  const TAU = Math.PI * 2;
  /** Đúng màu `c` (xê dịch 14 mỗi kênh vì các lớp trong pha nhau), đậm hơn `n`. */
  const sac = (c: number, n: number): Loc => (m, a) => a > n && [c >> 16, (c >> 8) & 255, c & 255].every((v, i) => Math.abs(v - m[i]!) < 14); // prettier-ignore
  const trang = sac(0xffffff, 245);

  it("CT-118 Phác Sát: hai hàm đối xứng, mỗi hàm SÁU nanh, há rộng rồi ngoạm sát nhau trước mũi trùm", () => {
    const nanh = (k: number, s: number) => loc(khung("CT-118", k), (c, a, x, y) => trang(c, a, x, y) && x > 118 && x < 200 && s * (y - 45.5) > 0); // prettier-ignore
    // khe hở đo bằng màu bóng của nanh (tia lửa có lõi trắng nên không đo bằng trắng)
    const bong = (k: number, s: number) => loc(khung("CT-118", k), (c, a, x, y) => sac(0xa8b4c8, 245)(c, a, x, y) && x > 130 && s * (y - 45.5) > 0).map((p) => p[1]); // prettier-ignore
    const khe = [1, 3, 4, 5].map((k) => Math.min(...bong(k, 1)) - Math.max(...bong(k, -1)));
    expect(khe[0]!).toBeGreaterThan(20);
    expect(khe[1]!).toBeLessThan(14);
    expect(khe[2]!).toBeGreaterThan(14);
    expect(khe[3]!).toBeLessThan(14);
    for (const s of [-1, 1]) expect(cum(nanh(1, s), 5).length, `hàm ${s}`).toBe(6);
    // lửa thép chỉ toé lúc ngoạm
    const lua = [2, 3, 4, 5].map((k) => dem(khung("CT-118", k), sac(0xffe090, 200)));
    expect([lua[0], lua[2]]).toEqual([0, 0]);
    expect(Math.min(lua[1]!, lua[3]!)).toBeGreaterThan(10);
  });

  it("CT-119 Liệt Sát: BẢY vết cào ba rạch cong cùng chiều quanh trùm, trắng thép rồi đỏ, xoay và rỉ máu", () => {
    const rach = loc(khung("CT-119", 1), (c, a, x, y) => trang(c, a, x, y) && Math.abs(Math.hypot(x - 120.5, y - 120.5) - 70) < 13); // prettier-ignore
    expect(cum(rach, 20).length).toBe(21);
    const do_ = sac(0xff8070, 240);
    expect(dem(khung("CT-119", 1), do_)).toBe(0);
    expect(dem(khung("CT-119", 2), trang)).toBeLessThan(20);
    // góc của bảy cụm ở vành trong: rạch lùi dần theo bán kính là cong, đổi theo khung là xoay
    const pha = (k: number, r: number, f: Loc) => {
      const P = loc(khung("CT-119", k), (c, a, x, y) => f(c, a, x, y) && Math.abs(Math.hypot(x - 120.5, y - 120.5) - r) < 3); // prettier-ignore
      const g = P.map((p) => 7 * Math.atan2(p[1] - 120.5, p[0] - 120.5));
      return Math.atan2(tb(g.map(Math.sin)), tb(g.map(Math.cos))) / 7;
    };
    const lui = (a: number, b: number) => { const d = (((a - b) % (TAU / 7)) + TAU / 7) % (TAU / 7); return d > TAU / 14 ? d - TAU / 7 : d; }; // prettier-ignore
    expect(lui(pha(1, 72, trang), pha(1, 56, trang))).toBeGreaterThan(0.08);
    const hong = sac(0xff8070, 140);
    expect(lui(pha(3, 72, hong), pha(2, 72, hong))).toBeGreaterThan(0.1);
    const mau = [2, 3].map((k) => dem(khung("CT-119", k), sac(0x781028, 120)));
    expect(mau[0]!).toBeGreaterThan(40);
    expect(mau[1]!).toBeGreaterThan(mau[0]! * 1.2);
  });

  it("CT-120 Hổ Khiếu: tre đứng ba hàng, sóng gầm quét tới đâu tre rạp tới đó, lá bay chỉ từ khung 1", () => {
    /** Hoành độ các cột còn thân tre thẳng đứng dài từ 18 px. */
    const dung = (k: number) => {
      const f = khung("CT-120", k);
      const X: number[] = [];
      for (let x = 0; x < 166; x++) {
        let n = 0;
        for (let y = 0; y < 284; y++) {
          n = f.data[(y * 166 + x) * 4 + 3]! > 180 ? n + 1 : 0;
          if (n === 18) { X.push(x); break; } // prettier-ignore
        }
      }
      return X;
    };
    expect(Math.min(...dung(0))).toBeLessThan(45);
    expect(Math.min(...dung(1))).toBeGreaterThan(Math.min(...dung(0)) + 10);
    expect(Math.max(...dung(1))).toBeGreaterThan(125);
    // trên trục giữa hàng tre trong cùng rạp hẳn, hàng ngoài còn đứng
    expect(dung(3).length).toBeLessThan(dung(0).length / 2);
    /** Bán kính sóng: trung vị các điểm sáng (đốt tre và lá cùng màu nhưng ít hơn). */
    const song = [0, 1, 2, 3].map((k) => { const r = loc(khung("CT-120", k), sac(0xe8f8b0, 90)).map((p) => Math.hypot(p[0] - 3, p[1] - 142)).sort((a, b) => a - b); return r[r.length >> 1]!; }); // prettier-ignore
    for (const k of [1, 2, 3]) expect(song[k]!).toBeGreaterThan(song[k - 1]! + 15);
  });

  it("CT-121 Hổ uy: bờm lông trắng CHÓT ĐEN, lòng và phía trước trống cho thấy trùm, đỉnh sóng dựng chạy từ trái sang phải", () => {
    for (const k of [2, 3, 4, 5]) {
      const f = khung("CT-121", k);
      expect(dem(f, trang)).toBeGreaterThan(650);
      expect(dem(f, (_c, a, x, y) => a > 60 && Math.abs(x - 59) < 14 && Math.abs(y - 72) < 5), `lòng ${k}`).toBe(0); // prettier-ignore
      expect(dem(f, (_c, a, x, y) => a > 60 && Math.abs(x - 59) < 24 && y > 82), `trước ${k}`).toBe(0); // prettier-ignore
      // chót đen: điểm cao nhất của mỗi cột ở lưng vành là màu viền, sâu ít nhất 3 px
      let den = 0;
      for (let x = 40; x < 80; x++) {
        const y = Array.from({ length: 116 }, (_, i) => i).find((i) => f.data[(i * 118 + x) * 4 + 3]! > 200)!; // prettier-ignore
        if ([0, 1, 2].every((d) => f.data[((y + d) * 118 + x) * 4]! < 60)) den++;
      }
      expect(den, `chót ${k}`).toBeGreaterThan(34);
    }
    const dinh = [3, 4, 5].map((k) => { const P = loc(khung("CT-121", k), (_c, a) => a > 200); const y = Math.min(...P.map((p) => p[1])); return tb(P.filter((p) => p[1] < y + 6).map((p) => p[0])); }); // prettier-ignore
    expect(dinh[1]!).toBeGreaterThan(dinh[0]! + 6);
    expect(dinh[2]!).toBeGreaterThan(dinh[1]! + 6);
    lapKin("CT-121");
  });

  it("CT-122 Tái sinh: trăng khuyết trắng ôm bên trái, mặt máu dâng dần tới đầy, BA dòng máu rỉ, sao chỉ loé khi đầy", () => {
    const mau: Loc = (c, a) => a > 170 && c[0] > 100 && c[1] < 75 && c[2] < 85;
    const day_ = [1, 2, 6].map((k) => dem(khung("CT-122", k), (c, a, x, y) => mau(c, a, x, y) && Math.hypot(x - 57.5, y - 57.5) < 36)); // prettier-ignore
    expect(day_[1]!).toBeGreaterThan(day_[0]! * 1.6);
    expect(day_[2]!).toBeGreaterThan(day_[1]! * 1.7);
    const T = loc(khung("CT-122", 1), trang).map((p) => p[0]);
    expect(T.length).toBeGreaterThan(400);
    expect(T.filter((x) => x < 58).length / T.length).toBeGreaterThan(0.85);
    for (const k of [2, 3, 4, 5]) {
      // giọt: đốm đỏ sáng phía trên mặt máu
      expect(cum(loc(khung("CT-122", k), (c, a, x, y) => sac(0xff8070, 245)(c, a, x, y) && y < 59 && Math.hypot(x - 57.5, y - 57.5) < 37), 3).length, `giọt ${k}`).toBe(3); // prettier-ignore
    }
    const ngoai = (k: number) => dem(khung("CT-122", k), (c, a, x, y) => a > 100 && Math.min(...c) > 200 && Math.hypot(x - 57.5, y - 57.5) > 40); // prettier-ignore
    expect(ngoai(4)).toBe(0);
    expect(ngoai(6)).toBeGreaterThan(8);
    lapKin("CT-122");
  });

  it("CT-123 Gọi bầy: HAI đuôi vằn ve vẩy trên cỏ lau, rồi HAI bạch hổ rẽ cỏ bước ra hai phía (đầu hướng ra ngoài)", () => {
    const duoi = (k: number) => cum(loc(khung("CT-123", k), (c, a, x, y) => y < 32 && a > 150 && (Math.min(...c) > 235 || Math.max(...c) < 60)), 12); // prettier-ignore
    for (const k of [1, 2]) expect(duoi(k).length, `đuôi ${k}`).toBe(2);
    expect(Math.abs(duoi(1)[0]![0] - duoi(2)[0]![0])).toBeGreaterThan(0.8);
    expect(duoi(5).length).toBe(0);
    const ho = (k: number, s: number) => loc(khung("CT-123", k), (c, a, x, y) => trang(c, a, x, y) && s * (x - 59.5) > 8 && y > 41).map((p) => s * (p[0] - 59.5)); // prettier-ignore
    for (const s of [-1, 1]) {
      expect(ho(2, s).length).toBe(0);
      expect(ho(5, s).length).toBeGreaterThan(200);
      // đủ to để đọc ra hổ: từ khung 3 phần ngoài cỏ đã rộng hơn 20 px, vằn đen đậm trên lưng
      expect(Math.max(...ho(3, s)) - 16).toBeGreaterThan(24);
      const van = dem(khung("CT-123", 5), (c, a, x, y) => a > 245 && Math.max(...c) < 60 && s * (x - 59.5) > 20 && y > 43 && y < 53); // prettier-ignore
      expect(van).toBeGreaterThan(60);
      expect(Math.max(...ho(5, s))).toBeGreaterThan(Math.max(...ho(4, s)) + 2);
      // mắt vàng nằm ở nửa ngoài
      const mat = loc(khung("CT-123", 5), sac(0xffc030, 245)).map((p) => s * (p[0] - 59.5)).filter((x) => x > 0); // prettier-ignore
      expect(mat.length).toBe(2);
      expect(mat[0]!).toBeGreaterThan(44);
    }
    expect(dem(khung("CT-123", 0), sac(0x98d060, 150))).toBeGreaterThan(80);
  });
});

describe("Ngư Nhân Thống Lĩnh (#3552): nét nhận dạng từng chiêu", () => {
  const nuocToi = mau(0x34606f, 0x5c8c9c);
  const loi = mau(0xe08088, 0xa83c50);
  const rang = mau(0xfffdf0, 0xe4dcc0);

  it("CT-124 Mãnh Phác: vây cá mập ở CẢ hai bên phía sau, thân trùm không bị che, hết đà thì hết vây", () => {
    const [nx, ny] = CT_RIENG["CT-124"]!.neo;
    for (const k of [2, 3, 4]) {
      const P = loc(khung("CT-124", k), nuocToi);
      expect(P.every(([x]) => x < nx)).toBe(true);
      for (const s of [-1, 1])
        expect(P.filter(([, y]) => (y - ny) * s > 0).length).toBeGreaterThan(15);
      const than = (_c: unknown, a: number, x: number, y: number) =>
        a > 100 && Math.hypot(x - nx, y - ny) < 16;
      expect(dem(khung("CT-124", k), than)).toBeLessThan(60);
    }
    expect(dem(khung("CT-124", 7), nuocToi)).toBe(0);
  });

  it("CT-125 Yêu Hống: đôi hàm lao ra xa dần, khép khít nhất ở khung 3", () => {
    const [nx, ny] = CT_RIENG["CT-125"]!.neo;
    const xa = [0, 1, 2, 3].map((k) => {
      const D = loc(khung("CT-125", k), loi).map(([x, y]) => Math.hypot(x - nx, y - ny));
      expect(dem(khung("CT-125", k), rang)).toBeGreaterThan(100);
      return [Math.min(...D), Math.max(...D)] as const;
    });
    for (const k of [1, 2, 3]) expect(xa[k]![0]).toBeGreaterThan(xa[k - 1]![0] + 8);
    const ho = xa.map(([a, b]) => b - a);
    expect(ho[3]!).toBeLessThan(ho[2]! - 8);
  });

  it("CT-126 Cắm Neo: đủ sáu dây xích quanh trùm; cột nước cao nhất ở khung 2", () => {
    const [n] = CT_RIENG["CT-126"]!.neo;
    const xich = mau(0xc8d0d4, 0x7c8890, 0xb8602c);
    const huong = new Set(
      loc(khung("CT-126", 2), xich)
        .filter(([x, y]) => Math.abs(Math.hypot(x - n, y - n) - 40) < 8)
        .map(([x, y]) => Math.round((Math.atan2(y - n, x - n) * 180) / Math.PI / 60 - 0.5)),
    );
    expect(new Set([...huong].map((h) => (h + 6) % 6)).size).toBe(6);
    const trang = [1, 2, 3].map((k) => dem(khung("CT-126", k), mau(0x3cb0b4)));
    expect(trang[1]!).toBeGreaterThan(Math.max(trang[0]!, trang[2]!) * 1.3);
  });
});

describe("Trấn Uyên Giao (#3552): nét nhận dạng từng chiêu", () => {
  const trang = mau(0xffffff);
  /** Phần điểm thoả `f` ở cách neo `r` px, theo từng góc của `n` hướng (bắt đầu từ `g0` độ). */
  const huong = (ma: string, k: number, r: number, n: number, g0: number, f: Loc) => {
    const [nx, ny] = CT_RIENG[ma]!.neo;
    return Array.from({ length: n }, (_, i) => {
      const g = ((g0 + (i * 360) / n) * Math.PI) / 180;
      const [cx, cy] = [nx + r * Math.cos(g), ny + r * Math.sin(g)];
      return dem(khung(ma, k), (c, a, x, y) => Math.hypot(x - cx, y - cy) < 5 && f(c, a, x, y));
    });
  };

  it("CT-127 Hàn Giao Thổ Tức: ba cành chính, mọc dài dần rồi mới gãy", () => {
    const [nx, ny] = CT_RIENG["CT-127"]!.neo;
    // lõi trắng của thân cành chỉ có ở ba hướng -39, 0, 39 độ; giữa hai cành thì không
    const loi = (g: number) => {
      const [cx, cy] = [nx + 40 * Math.cos((g * Math.PI) / 180), ny + 40 * Math.sin((g * Math.PI) / 180)]; // prettier-ignore
      return dem(khung("CT-127", 2), (c, a, x, y) => Math.hypot(x - cx, y - cy) < 6 && trang(c, a, x, y)); // prettier-ignore
    };
    expect(Math.min(...[-39, 0, 39].map(loi))).toBeGreaterThan(6);
    expect(Math.max(...[-20, 20].map(loi))).toBeLessThan(3);
    const xa = [0, 1, 2, 3].map((k) =>
      Math.max(...loc(khung("CT-127", k), trang).map(([x, y]) => Math.hypot(x - nx, y - ny))),
    );
    for (const k of [1, 2]) expect(xa[k]!).toBeGreaterThan(xa[k - 1]! + 25);
  });

  it("CT-128 Hàn Triều: khe nước tối chạy dài dần dọc đường rồi khép lại hẳn", () => {
    const nuoc: Loc = ([r, g, b], a) => a > 110 && r < 100 && b > r + 60 && g < 240;
    const giua = (k: number) =>
      loc(khung("CT-128", k), (c, a, x, y) => Math.abs(y - 30) < 16 && nuoc(c, a, x, y));
    const dai = [0, 1, 2, 3].map((k) => Math.max(...giua(k).map(([x]) => x)));
    for (const k of [1, 2, 3]) expect(dai[k]!).toBeGreaterThan(dai[k - 1]! + 40);
    expect(giua(4).length).toBeGreaterThan(1200);
    expect(giua(6).length).toBeLessThan(giua(4).length * 0.2);
  });

  it("CT-128 U: khe nước mở suốt đường ngay khung nổ, tảng băng trắng trôi về cuối đường, cuối tờ nhìn xuyên được", () => {
    const v = CT_RIENG["CT-128 U"]!;
    const n = v.van!;
    // máy chủ tính trúng cả đường cùng lúc: không đoạn nào của đường trống ở khung nổ
    const cot = new Set(loc(khung("CT-128 U", n), (_c, a) => a > 160).map(([x]) => x));
    expect(cot.size).toBeGreaterThan(245);
    // trọng tâm vùng trắng ở lòng khe dời dần về cuối đường
    const tam = [n, n + 1, n + 2].map(
      (k) =>
      tb(loc(khung("CT-128 U", k), (c, a, _x, y) => a > 90 && c[0] === 255 && Math.abs(y - 30) < 12).map(([x]) => x)), // prettier-ignore
    );
    expect(tam[2]!).toBeGreaterThan(tam[0]! + 8);
    expect(dem(khung("CT-128 U", n), trang)).toBeGreaterThan(1200);
    expect(dem(khung("CT-128 U", v.so_khung - 1), (_c, a) => a > 130)).toBe(0);
  });

  it("CT-129 Giao Long Ngâm: bông tuyết đúng sáu cánh, kẽ cánh trống", () => {
    const canh = huong("CT-129", 2, 60, 6, 90, trang);
    expect(Math.min(...canh)).toBeGreaterThan(9);
    const ke = huong("CT-129", 2, 80, 6, 120, trang);
    expect(Math.max(...ke)).toBeLessThan(Math.min(...canh) / 2);
  });

  it("CT-130 Nhất Vấn: vành dấu khép kín TRƯỚC khi gai băng dựng; sát thân để trống", () => {
    const n = CT_RIENG["CT-130"]!.neo[0];
    const gai = [1, 2, 3].map((k) =>
      dem(khung("CT-130", k), (c, a, x, y) => trang(c, a, x, y) && Math.hypot(x - n, y - n) > 68),
    );
    expect(gai[2]!).toBeGreaterThan(200);
    expect(gai[2]!).toBeGreaterThan(gai[0]! * 5);
    const kin = (k: number) => {
      const ds = huong("CT-130", k, 33, 24, 0, ([r, , b], a) => a > 200 && b > 200 && r < 200);
      return ds.filter((v) => v > 0).length;
    };
    expect(kin(0)).toBeLessThan(16);
    expect(kin(2)).toBe(24);
    for (const k of [0, 3, 6])
      expect(dem(khung("CT-130", k), (_c, _a, x, y) => Math.hypot(x - n, y - n) < 29)).toBe(0);
  });
});

describe("Hải Ca Ngư Cơ (#3552): nét nhận dạng từng chiêu", () => {
  it("CT-131 Hải Ca Mê Hồn: năm dòng nhạc tách rời, đàn cá bơi ra xa dần rồi biến mất", () => {
    const [nx, ny] = CT_RIENG["CT-131"]!.neo;
    const vong = day(400, (i) => {
      const g = (-44 + (i * 88) / 400) * (Math.PI / 180);
      return [nx + 40 * Math.cos(g), ny + 40 * Math.sin(g)];
    });
    expect(quang(khung("CT-131", 6), vong, (_c, a) => a > 100)).toBe(5);
    const khoang = mau(0xd45c90);
    const xa = [0, 1, 2, 3, 4].map((k) => {
      const ds = loc(khung("CT-131", k), khoang).map(([x, y]) => Math.hypot(x - nx, y - ny));
      return ds.reduce((t, v) => t + v, 0) / ds.length;
    });
    for (const k of [1, 2, 3, 4]) expect(xa[k]!).toBeGreaterThan(xa[k - 1]! + 5);
    expect(loc(khung("CT-131", 6), (c, a) => a > 60 && khoang(c, 255, 0, 0)).length).toBe(0);
  });

  it("CT-132 Hàn Giao Thổ Tức: chĩa ba lao tới cuối đường rồi mới vỡ, cánh sen rơi lại phía sau", () => {
    const khau = mau(0xffec9c, 0xe8b040);
    const x = [0, 1, 2, 3].map((k) => Math.max(...loc(khung("CT-132", k), khau).map(([u]) => u)));
    for (const k of [1, 2, 3]) expect(x[k]!).toBeGreaterThan(x[k - 1]! + 35);
    expect(dem(khung("CT-132", 4), khau)).toBe(0);
    // cắt ngang đầu chĩa: đúng ba mũi
    const cot = day(40, (i) => [x[2]! + 16, i]);
    expect(quang(khung("CT-132", 2), cot, (_c, a) => a > 200)).toBe(3);
    const sen = [0, 1, 2, 3].map((k) => dem(khung("CT-132", k), mau(0xf49cc0)));
    for (const k of [1, 2, 3]) expect(sen[k]!).toBeGreaterThan(sen[k - 1]!);
  });

  it("CT-133 Đầm Sen: sáu đoá sen nở dần quanh mép, giữa đầm không có sen, lặp kín", () => {
    const [nx, ny] = CT_RIENG["CT-133"]!.neo;
    const nhuy = mau(0xffec9c, 0xe8b040);
    const theoHuong = Array.from({ length: 6 }, (_, i) => {
      const g = (i / 6) * 2 * Math.PI + 0.1;
      const [cx, cy] = [nx + 60 * Math.cos(g), ny + 60 * Math.sin(g)];
      return dem(
        khung("CT-133", 3),
        (c, a, x, y) => Math.hypot(x - cx, y - cy) < 7 && nhuy(c, a, x, y),
      );
    });
    expect(Math.min(...theoHuong)).toBeGreaterThan(8);
    const hong = mau(0xf49cc0, 0xffe4ee);
    expect(dem(khung("CT-133", 0), hong)).toBe(0);
    expect(dem(khung("CT-133", 2), hong)).toBeGreaterThan(dem(khung("CT-133", 1), hong) * 3);
    for (const k of [2, 3, 4, 5])
      expect(
        dem(
          khung("CT-133", k),
          (c, a, x, y) => Math.hypot(x - nx, y - ny) < 40 && hong(c, a, x, y),
        ),
      ).toBe(0);
    lapKin("CT-133");
  });
});

describe("Phúc Hải Giao (#3552): nét nhận dạng từng chiêu", () => {
  const xaNeo = (ma: string, k: number, f: Loc) => {
    const [nx, ny] = CT_RIENG[ma]!.neo;
    return loc(khung(ma, k), f).map(([x, y]) => Math.hypot(x - nx, y - ny));
  };
  /** Số góc (trên 72) có điểm thoả `f` ở cách neo từ `r0` tới `r1` px. */
  const kinGoc = (ma: string, k: number, r0: number, r1: number, f: Loc) => {
    const [nx, ny] = CT_RIENG[ma]!.neo;
    const co = new Set<number>();
    for (const [x, y] of loc(khung(ma, k), f)) {
      const r = Math.hypot(x - nx, y - ny);
      if (r >= r0 && r <= r1)
        co.add(Math.floor(((Math.atan2(y - ny, x - nx) / Math.PI + 1) / 2) * 71.99));
    }
    return co.size;
  };

  it("CT-134 Hàn Triều: đàn cá chuồn lao dần tới cuối đường rồi lặn hết", () => {
    const vay = mau(0xffdc90, 0xf0a044);
    const x = [0, 1, 2, 3, 4].map((k) => {
      const ds = loc(khung("CT-134", k), vay).map(([u]) => u);
      return ds.reduce((t, v) => t + v, 0) / ds.length;
    });
    for (const k of [1, 2, 3, 4]) expect(x[k]!).toBeGreaterThan(x[k - 1]! + 20);
    // vây không bị mép đường cắt cụt
    for (const k of [1, 2, 3])
      expect(dem(khung("CT-134", k), (c, a, u, y) => (y < 2 || y > 59) && vay(c, a, u, y))).toBe(0);
    expect(dem(khung("CT-134", 6), ([c, , b], a) => a > 60 && c > 200 && b < 100)).toBe(0);
  });

  it("CT-135 Long Tức: vây xoè từ đỉnh sang hai bên, khung 2 khép kín vành, lòng vành trống", () => {
    const goc = [0, 1, 2].map((k) => kinGoc("CT-135", k, 60, 100, (_c, a) => a > 100));
    expect(goc[0]!).toBeLessThan(34);
    expect(goc[1]!).toBeGreaterThan(goc[0]! + 15);
    expect(goc[1]!).toBeLessThan(62);
    expect(goc[2]!).toBe(72);
    for (const k of [0, 2, 4])
      expect(Math.min(...xaNeo("CT-135", k, (_c, a) => a > 0))).toBeGreaterThan(34);
  });

  it("CT-136 Giao Long Ngâm: vỏ ốc cuộn, bán kính mép ngoài giảm đều quanh vòng", () => {
    const [nx, ny] = CT_RIENG["CT-136"]!.neo;
    const vien: Loc = ([r, g, b], a) => a > 240 && r === 8 && g === 32 && b === 28;
    const P = loc(khung("CT-136", 2), vien);
    const mep = [0.3, 1.3, 2.3, 3.3, 4.3, 5.3].map((q) =>
      Math.max(
        ...P.filter(([x, y]) => {
          const g = Math.atan2(y - ny, x - nx) + 0.5 + q;
          return Math.abs(Math.atan2(Math.sin(g), Math.cos(g))) < 0.06;
        }).map(([x, y]) => Math.hypot(x - nx, y - ny)),
      ),
    );
    for (let i = 1; i < mep.length; i++) expect(mep[i]!, `góc ${i}`).toBeLessThan(mep[i - 1]! - 5);
    expect(mep[0]! / mep[5]!).toBeGreaterThan(1.9);
  });

  it("CT-137 Cổ Lân: dải vảy cuốn lên cao dần, nửa sau tối hơn nửa trước, lặp kín", () => {
    const cao = [0, 1, 2].map((k) =>
      Math.min(...loc(khung("CT-137", k), (_c, a) => a > 150).map(([, y]) => y)),
    );
    expect(cao[1]!).toBeLessThan(cao[0]! - 12);
    expect(cao[2]!).toBeLessThan(cao[1]! - 8);
    expect(dem(khung("CT-137", 2), mau(0xffdc90))).toBeGreaterThan(60);
    expect(dem(khung("CT-137", 2), (_c, a) => a > 165 && a < 185)).toBeGreaterThan(150);
    lapKin("CT-137");
  });

  it("CT-138 Băng Lân: vảy băng lan từ thân ra tới mép, chỉ vảy vừa đông mới đặc, cuối thì vỡ thủng", () => {
    const xa = [0, 1, 2, 3].map((k) => Math.max(...xaNeo("CT-138", k, (_c, a) => a > 100)));
    for (const k of [1, 2, 3]) expect(xa[k]!).toBeGreaterThan(xa[k - 1]! + 5);
    const dac = (k: number, r0: number, r1: number) =>
      xaNeo("CT-138", k, (_c, a) => a > 200).filter((r) => r >= r0 && r < r1).length /
      (r1 * r1 - r0 * r0);
    expect(dac(2, 58, 68)).toBeGreaterThan(dac(2, 0, 30) * 2);
    const phu = [4, 6].map((k) => dem(khung("CT-138", k), (_c, a) => a > 20));
    expect(phu[1]!).toBeLessThan(phu[0]! * 0.7);
  });
});

describe("Giao Thủ Mộ (#3552): nét nhận dạng từng chiêu", () => {
  const nga = mau(0xf0e4c0, 0xfffaea);
  const dong = mau(0xffdc80, 0xd89030);

  it("CT-139 Húc Mộ: hai cánh cửa đá nguyên khối có khe giữa, nứt dần rồi vỡ rời", () => {
    const da: Loc = ([r, g, b], a) => a > 252 && Math.abs(r - g) < 16 && b > r && b - r < 24;
    expect(dem(khung("CT-139", 3), (_c, a, x, y) => x > 170 && x < 180 && y === 46 && a > 0)).toBe(
      0,
    );
    const nut = [0, 1, 3].map((k) =>
      dem(khung("CT-139", k), (c, a, x, y) => x > 130 && da(c, a, x, y)),
    );
    for (const k of [1, 2]) expect(nut[k]!).toBeLessThan(nut[k - 1]! - 10);
    // cửa nguyên là hai khối lớn; vỡ thì chỉ còn mảnh nhỏ
    const khoi = [3, 5].map((k) => dem(khung("CT-139", k), (_c, a, x) => a > 180 && x > 172));
    expect(khoi[0]!).toBeGreaterThan(200);
    expect(khoi[1]!).toBeLessThan(khoi[0]! / 2);
  });

  it("CT-140 Thổ Tức: đàn dơi đông dần, bay ra xa dần, khung cuối rã hết", () => {
    const [nx, ny] = CT_RIENG["CT-140"]!.neo;
    const so = [0, 1, 2, 3].map((k) => loc(khung("CT-140", k), mau(0xf0e4c0)));
    for (const k of [1, 2]) {
      expect(so[k]!.length).toBeGreaterThan(so[k - 1]!.length);
      const xa = (P: [number, number][]) =>
        Math.max(...P.map(([x, y]) => Math.hypot(x - nx, y - ny)));
      expect(xa(so[k]!)).toBeGreaterThan(xa(so[k - 1]!) + 15);
    }
    // sọ ngà tách rời nhau: đếm được cả đàn
    expect(cum(so[2]!, 5).length).toBeGreaterThanOrEqual(10);
    expect(dem(khung("CT-140", 5), (_c, a) => a > 140)).toBe(0);
  });

  it("CT-141 Giao Long Ngâm: xương hiện dần từ sọ tới đuôi, một sọ, giữa vòng trống", () => {
    const n = CT_RIENG["CT-141"]!.neo[0];
    const goc = [0, 1, 2].map((k) => {
      const co = new Set<number>();
      for (const [x, y] of loc(khung("CT-141", k), nga)) {
        if (Math.abs(Math.hypot(x - n, y - n) - 58) < 8)
          co.add(Math.floor(((Math.atan2(y - n, x - n) / Math.PI + 1) / 2) * 35.99));
      }
      return co.size;
    });
    expect(goc[0]!).toBeLessThan(18);
    expect(goc[1]!).toBeGreaterThan(goc[0]! + 8);
    expect(goc[2]!).toBeGreaterThanOrEqual(33);
    expect(cum(loc(khung("CT-141", 2), mau(0xfffaea)), 60).length).toBe(1);
    expect(dem(khung("CT-141", 2), (_c, a, x, y) => a > 0 && Math.hypot(x - n, y - n) < 30)).toBe(
      0,
    );
  });

  it("CT-142 Long Cốt: bốn cặp sườn đối xứng trồi dần thành lồng, chuông đồng đung đưa hai bên, lặp kín", () => {
    const cao = [0, 1, 2].map((k) => Math.min(...loc(khung("CT-142", k), nga).map(([, y]) => y)));
    for (const k of [1, 2]) expect(cao[k]!).toBeLessThan(cao[k - 1]! - 5);
    // cắt ngang lưng chừng: sườn trái và phải tách rời, bụng lồng thoáng
    const hang = day(118, (i) => [i, 62]);
    expect(quang(khung("CT-142", 2), hang, (_c, a) => a > 150)).toBeGreaterThanOrEqual(4);
    const chuong = [2, 3, 4, 5].map((k) => tb(loc(khung("CT-142", k), dong).map(([x]) => x)));
    expect(Math.abs(chuong[0]! - chuong[2]!)).toBeLessThan(1);
    expect(Math.abs(chuong[1]! - chuong[3]!)).toBeGreaterThan(3);
    lapKin("CT-142");
  });
});

it.each([
  ["CT-127", 140, 58],
  ["CT-136", 92, 180],
])("%s: hình phủ tới rìa vùng trúng ở mọi hướng (góp ý #3554)", (ma, r, nua) => {
  const [nx, ny] = CT_RIENG[ma]!.neo;
  const f = khung(ma, 3);
  const trong = day(120, (i) => {
    const g = ((-nua + (i * 2 * nua) / 119) * Math.PI) / 180;
    return [Math.floor(nx + r * Math.cos(g)), Math.floor(ny + r * Math.sin(g))];
  }).filter(([x, y]) => f.data[(y * f.w + x) * 4 + 3]! < 35);
  expect(trong).toEqual([]);
});

describe("Song Vĩ Cốt Hạt (#3683): nét nhận dạng từng chiêu", () => {
  const luc: Loc = ([r, g, b], a) => a > 200 && g > r + 40 && g > b + 60;
  const tim: Loc = ([r, g, b], a) => a > 200 && b > g + 90 && b > r + 30;
  const voDo: Loc = ([r, g, b], a) => a > 200 && r > g + 60 && r > b + 50 && g < 140;
  const xaNhat = (ma: string, k: number, f: Loc) =>
    Math.max(0, ...loc(khung(ma, k), f).map(([x]) => x));

  it("CT-143 Độc Vĩ Châm: ngòi lục đâm tới cuối đường trước, ngòi tím sau một khung", () => {
    expect(xaNhat("CT-143", 2, luc)).toBeGreaterThan(310);
    expect(xaNhat("CT-143", 2, tim)).toBeLessThan(140);
    expect(xaNhat("CT-143", 3, tim)).toBeGreaterThan(310);
    for (const k of [0, 1]) {
      expect(xaNhat("CT-143", k, luc)).toBeLessThan(110);
      expect(xaNhat("CT-143", k, tim)).toBeLessThan(110);
    }
  });

  it("CT-144 Cốt Kìm: hai kìm đỏ ở hai phía, khép dần vào giữa rồi biến mất", () => {
    const bien = (k: number) => {
      const y = loc(khung("CT-144", k), voDo).map((p) => p[1]);
      return [102 - Math.min(...y), Math.max(...y) - 102] as const;
    };
    const [mo, khep] = [bien(2), bien(3)];
    for (const i of [0, 1] as const) {
      expect(mo[i]).toBeGreaterThan(50);
      expect(khep[i]).toBeLessThan(mo[i] - 15);
    }
    for (const k of [4, 5, 6, 7]) expect(dem(khung("CT-144", k), voDo)).toBe(0);
  });

  it("CT-145 Giao Châm: bóng kim lớn dần trước khi cắm, lúc cắm thì vũng có đủ hai màu nọc", () => {
    // bóng trên cát rộng dần và thân kim lộ dài dần khi kim xuống gần
    const bong = (k: number) => {
      const x = loc(khung("CT-145", k), (_c, a, _x, y) => a < 200 && y > 58).map((p) => p[0]);
      return Math.max(...x) - Math.min(...x);
    };
    const than = (k: number) =>
      dem(khung("CT-145", k), (c, a, x, y) => Math.abs(x - 60) < 10 && (luc(c, a, x, y) || tim(c, a, x, y))); // prettier-ignore
    expect(bong(1)).toBeGreaterThan(bong(0) + 10);
    expect(than(1)).toBeGreaterThan(than(0) * 1.3);
    const f = khung("CT-145", 2);
    for (const c of [luc, tim]) expect(dem(f, c)).toBeGreaterThan(600);
  });
});

describe("Lưu Sa Nghĩ Sư (#3683): nét nhận dạng từng chiêu", () => {
  const ham: Loc = ([r, g, b], a) => a > 200 && r > 100 && r > g * 1.6 && b < 80;
  const bo = mau(0xfff0c4); // gờ cát bắt sáng

  it("CT-146 Cuồng Sa: bảy lưỡi cát tách rời, hàng sau đuổi lên sát hàng trước", () => {
    expect(cum(loc(khung("CT-146", 2), bo), 100).length).toBe(7);
    for (const k of [0, 1]) expect(cum(loc(khung("CT-146", k), bo), 130), `khung ${k}`).toEqual([]);
    const hang = (k: number) => dem(khung("CT-146", k), (c, a, x, y) => a > 200 && Math.hypot(x - 3, y - 131) < 95 && c[0] > 240); // prettier-ignore
    expect(hang(3)).toBeLessThan(hang(2) * 0.7);
  });

  it("CT-147 Độn Sa: đôi hàm liềm trồi hai bên, khép mũi vào nhau ở khung sau, rồi lặn", () => {
    /** Khe giữa hai hàm ở 12 hàng trên cùng. */
    const khe = (k: number) => {
      const P = loc(khung("CT-147", k), ham);
      const y0 = Math.min(...P.map((p) => p[1]));
      const X = P.filter((p) => p[1] < y0 + 12).map((p) => p[0]);
      return Math.min(...X.filter((x) => x >= 92)) - Math.max(...X.filter((x) => x < 92));
    };
    for (const k of [0, 1, 5, 6]) expect(dem(khung("CT-147", k), ham), `khung ${k}`).toBe(0);
    expect(khe(2)).toBeGreaterThan(40);
    expect(khe(3)).toBeLessThan(8);
  });

  it("CT-148 Lưu Sa Phễu: năm cánh cát xoắn quay dần, hàm liềm há ở đáy một khung trước khi cát nổ", () => {
    expect(cum(loc(khung("CT-148", 2), bo), 200).length).toBe(5);
    expect(dem(khung("CT-148", 2), ham)).toBeGreaterThan(150);
    for (const k of [0, 1, 3, 4, 5]) expect(dem(khung("CT-148", k), ham), `khung ${k}`).toBe(0);
    const loi = (k: number) => dem(khung("CT-148", k), (c, a, x, y) => bo(c, a, x, y) && Math.hypot(x - 111, y - 111) < 41); // prettier-ignore
    expect(loi(3)).toBeGreaterThan(loi(2) * 2);
  });
});

describe("Thôi Nhật Giáp Trùng (#3683): nét nhận dạng từng chiêu", () => {
  const vien = mau(0x2a2220); // viền gạch
  const lucSang = mau(0xf0ffd0, 0xa0f458);

  it("CT-149 Lăn Cầu: cầu gạch trước mũi lăn và sáng dần, vết lăn dài dần, rồi cầu vỡ", () => {
    const cau: Loc = (c, a, x, y) => Math.abs(Math.hypot(x - 160.5, y - 49.5) - 25) < 1 && vien(c, a, x, y); // prettier-ignore
    for (const k of [0, 1, 2, 3, 4]) expect(dem(khung("CT-149", k), cau), `khung ${k}`).toBeGreaterThan(70); // prettier-ignore
    for (const k of [5, 6, 7]) expect(dem(khung("CT-149", k), cau), `khung ${k}`).toBeLessThan(20);
    const sang = (k: number) => dem(khung("CT-149", k), (c, a, x, y) => Math.hypot(x - 161, y - 50) < 23 && lucSang(c, a, x, y)); // prettier-ignore
    expect(sang(4)).toBeGreaterThan(sang(0) * 1.4);
    const duoi = (k: number) => Math.min(...loc(khung("CT-149", k), () => true).map((p) => p[0]));
    expect(duoi(0)).toBeGreaterThan(duoi(1) + 20);
    expect(duoi(1)).toBeGreaterThan(duoi(2) + 20);
  });

  it("CT-150 Phế Gạch: gạch rung sát thân lúc vận, văng ra rồi găm xa dần, sau cùng vụn hết", () => {
    const xa = (k: number) => tb(loc(khung("CT-150", k), vien).map(xaTam(116)));
    // khung nổ còn gạch vừa rời thân nên trung bình chỉ nhích ít
    expect(xa(2)).toBeGreaterThan(xa(1) + 3);
    expect(xa(3)).toBeGreaterThan(xa(2) + 10);
    for (const k of [4, 5]) expect(dem(khung("CT-150", k), vien)).toBe(0);
  });

  it("CT-151 Nhật Luân: cầu nâng quá đầu rồi nện xuống, khe lục toả đủ mọi hướng", () => {
    const cauY = (k: number) => tb(loc(khung("CT-151", k), (c, a, x, y) => Math.abs(x - 67) < 15 && vien(c, a, x, y)).map((p) => p[1])); // prettier-ignore
    expect(cauY(1)).toBeLessThan(cauY(0) - 3);
    expect(cauY(2)).toBeGreaterThan(cauY(1) + 30);
    const huong = (k: number) =>
      new Set(
        loc(khung("CT-151", k), lucSang)
          .filter((p) => xaTam(67)(p) > 24 && xaTam(67)(p) < 52)
          .map(([x, y]) => Math.floor((Math.atan2(y - 67, x - 67) / Math.PI + 1) * 5.999)),
      ).size;
    // lúc vận chỉ có tia quanh cầu ở phía trên, chưa có khe đất
    expect(huong(1)).toBeLessThanOrEqual(3);
    expect(huong(2)).toBe(12);
  });

  it("CT-152 Sa Giáp: hai cánh lam ngọc dựng hai bên, chừa giữa cho trùm, ánh vàng chạy trong gân", () => {
    lapKin("CT-152");
    const lam: Loc = ([r, g, b], a) => a > 200 && g > r + 30 && b > r + 30;
    for (const k of [2, 3, 4, 5]) {
      const X = loc(khung("CT-152", k), lam).map((p) => p[0]);
      for (const s of [-1, 1]) expect(X.filter((x) => (x - 58.5) * s > 20).length).toBeGreaterThan(700); // prettier-ignore
      expect(dem(khung("CT-152", k), (_c, a, x, y) => a > 160 && Math.abs(x - 58.5) < 20 && y > 36 && y < 79)).toBe(0); // prettier-ignore
    }
  });
});

describe("Độc Hoa Tiên Chưởng (#3683): nét nhận dạng từng chiêu", () => {
  const than = mau(0x74bc4c, 0xc0e880, 0x3a8844); // thân xương rồng
  const hong = mau(0xffe8f8, 0xff9cd8, 0xf048b0); // cánh hoa
  const gai = mau(0xfffae4);

  it("CT-153 Loạn Kích: hai đợt nện, mỗi đợt hai cánh tay ở hai hướng khác đợt trước", () => {
    // điểm thân đậm ở vành r 70-90 chỉ thuộc cánh tay ĐANG nện; gom theo hướng
    const huong = (k: number) => {
      const g = loc(khung("CT-153", k), (c, a, x, y) => a > 200 && than(c, a, x, y))
        .filter(([x, y]) => Math.abs(Math.hypot(x - 3, y - 131) - 80) < 10)
        .map(([x, y]) => Math.atan2(y - 131, x - 3))
        .sort((a, b) => a - b);
      const nhom: number[][] = [];
      for (const q of g) {
        if (!nhom.length || q - nhom.at(-1)!.at(-1)! > 0.15) nhom.push([]);
        nhom.at(-1)!.push(q);
      }
      return nhom.filter((n) => n.length > 40).map(tb);
    };
    const [a, b] = [huong(2), huong(3)];
    expect([a.length, b.length]).toEqual([2, 2]);
    for (const q of a) for (const p of b) expect(Math.abs(q - p)).toBeGreaterThan(0.25);
    for (const k of [0, 1, 5]) expect(huong(k)).toEqual([]);
  });

  it("CT-154 Phấn Vụ: nụ thành hoa, hoa rải khắp vũng chứ không dồn giữa, lặp kín", () => {
    lapKin("CT-154", 3);
    const n = (k: number) => dem(khung("CT-154", k), (c, a, x, y) => a > 200 && hong(c, a, x, y));
    expect(n(2)).toBeGreaterThan(n(1) * 2);
    for (const k of [3, 4, 5, 6]) {
      expect(n(k)).toBeGreaterThan(n(2));
      const P = loc(khung("CT-154", k), (c, a, x, y) => a > 200 && hong(c, a, x, y));
      for (const sx of [-1, 1])
        for (const sy of [-1, 1])
          expect(P.filter(([x, y]) => (x - 87) * sx > 0 && (y - 87) * sy > 0).length).toBeGreaterThan(100); // prettier-ignore
    }
  });

  it("CT-155 Vạn Châm: lòng vành luôn trống, kim bay ra xa dần rồi trổ hoa ở đuôi", () => {
    for (const f of moi("CT-155"))
      expect(dem(f, (_c, _a, x, y) => Math.hypot(x + 0.5 - 111, y + 0.5 - 111) < 30)).toBe(0);
    const xa = (k: number) => tb(loc(khung("CT-155", k), gai).map(xaTam(111)));
    expect(xa(1)).toBeGreaterThan(xa(0) + 3);
    expect(xa(2)).toBeGreaterThan(xa(1) + 5);
    expect(xa(3)).toBeGreaterThan(xa(2) + 5);
    // khung dư chấn đã mờ nên chỉ xét màu, không xét alpha
    const nhuy = (k: number) => dem(khung("CT-155", k), ([r, g, b]) => r === 0xff && g === 0xc8 && b === 0x38); // prettier-ignore
    expect(nhuy(2)).toBe(0);
    expect(nhuy(4)).toBeGreaterThan(30);
  });

  it("CT-156 Tích Thuỷ: nước dâng từ chân lên quá đầu, hoa trổ theo, lặp kín", () => {
    lapKin("CT-156");
    const nuoc = mau(0x4cbcec, 0xa4f0ff, 0x2070bc);
    // bỏ hạt nước rơi: chỉ tính hàng có nhiều điểm nước liền nhau
    const dinh = (k: number) => {
      const hang = new Map<number, number>();
      for (const [, y] of loc(khung("CT-156", k), nuoc)) hang.set(y, (hang.get(y) ?? 0) + 1);
      return Math.min(...[...hang].filter(([, n]) => n >= 14).map(([y]) => y));
    };
    expect(dinh(0)).toBeGreaterThan(70);
    expect(dinh(1)).toBeLessThan(dinh(0) - 10);
    expect(dinh(3)).toBeLessThan(dinh(1) - 5);
    const hoa = (k: number) => dem(khung("CT-156", k), hong);
    expect(hoa(0)).toBe(0);
    expect(hoa(3)).toBeGreaterThan(hoa(1) * 1.2);
  });
});

describe("Mê Hạt Tế Tư (#3683): nét nhận dạng từng chiêu", () => {
  const vang = mau(0xfff4b0, 0xffc838, 0xc8801c);
  const lam = mau(0xd8ecff, 0x8cb8e8, 0x4c7cc4, 0x28488c);
  const da = mau(0xb8b0c0, 0x807890, 0x504860);

  it("CT-157 Pháp Trượng: gậy vàng cắm giữa, bia mộ trồi cao dần ở đủ bốn góc", () => {
    for (const k of [0, 1]) expect(dem(khung("CT-157", k), da)).toBe(0);
    expect(dem(khung("CT-157", 3), da)).toBeGreaterThan(dem(khung("CT-157", 2), da) * 1.5);
    const P = loc(khung("CT-157", 3), da);
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        expect(P.filter(([x, y]) => (x - 92) * sx > 25 && (y - 92) * sy > 0).length).toBeGreaterThan(80); // prettier-ignore
    // móc gậy và chuông ở phía trên, lệch phải so với thân gậy
    const moc = loc(khung("CT-157", 2), (c, a, x, y) => y < 50 && vang(c, a, x, y));
    expect(moc.length).toBeGreaterThan(300);
    expect(tb(moc.map(([x]) => x))).toBeGreaterThan(95);
  });

  it("CT-158 Độc Vĩ Châm: đuôi lam đâm phía trên rồi quật xuống dưới, tinh thể độc ở lại", () => {
    // 250 điểm giáp xa gốc nhất = các đốt sát ngòi, nằm phía nào so với trục đòn
    const r = ([x, y]: [number, number]) => Math.hypot(x - 3, y - 140);
    const phia = (k: number) =>
      tb(
        loc(khung("CT-158", k), lam)
          .sort((a, b) => r(b) - r(a))
          .slice(0, 250)
          .map(([, y]) => y - 140),
      );
    expect(phia(1)).toBeLessThan(-8);
    expect(phia(2)).toBeGreaterThan(20);
    for (const k of [3, 4]) expect(dem(khung("CT-158", k), lam)).toBe(0);
    const tim = (k: number) => dem(khung("CT-158", k), mau(0xf8e0ff, 0xc878ff, 0x8434d8));
    expect(tim(2)).toBeGreaterThan(tim(1) * 1.3);
  });

  it("CT-159 Chiêu Hồn: lòng vành trống, mười một mặt nạ trắng trôi ra xa dần", () => {
    for (const f of moi("CT-159"))
      expect(dem(f, (_c, _a, x, y) => Math.hypot(x + 0.5 - 127, y + 0.5 - 127) < 35)).toBe(0);
    const trang: Loc = ([r, g, b], a) => a > 0 && r === 0xff && g === 0xf8 && b === 0xe8;
    /** Gom điểm mặt nạ thành cụm: mỗi cụm một hồn. */
    const cum = (k: number) => {
      const C: [number, number][] = [];
      for (const p of loc(khung("CT-159", k), trang))
        if (!C.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 11)) C.push(p);
      return C;
    };
    expect(cum(0)).toEqual([]);
    const xa = (k: number) => tb(cum(k).map(xaTam(127)));
    for (const k of [1, 2, 3, 4]) expect(cum(k).length, `khung ${k}`).toBe(11);
    expect(xa(2)).toBeGreaterThan(xa(1) + 8);
    expect(xa(4)).toBeGreaterThan(xa(2) + 3);
  });

  it("CT-160 Triều Bái: đàn hạt con rải suốt đường lúc nổ, chạy tới trước rồi thưa dần", () => {
    const giap = (k: number) => loc(khung("CT-160", k), lam);
    for (let i = 0; i < 5; i++)
      expect(giap(2).filter(([x]) => Math.floor((x - 10) / 47) === i).length).toBeGreaterThan(60);
    // khớp khung sau với khung trước dời `d` px: khớp nhất khi dời đúng bước chạy
    const o = (k: number) => new Set(giap(k).map(([x, y]) => x * 100 + y));
    const [a, b] = [o(2), o(3)];
    const khop = (d: number) => [...a].filter((q) => b.has(q + d * 100)).length;
    const tot = Array.from({ length: 41 }, (_, i) => i - 20).sort((p, q) => khop(q) - khop(p))[0]!;
    expect(tot).toBeGreaterThan(12);
    const dam = (k: number) =>
      dem(khung("CT-160", k), ([r, g, b2], al) => al > 0 && b2 > r + 30 && b2 > g + 10);
    for (const k of [4, 5, 6]) expect(dam(k + 1), `khung ${k + 1}`).toBeLessThan(dam(k));
  });

  it("CT-161 Sa Giáp: bảy tấm giáp trồi lên rồi quay quanh thân, chừa phần đầu trùm", () => {
    lapKin("CT-161");
    const cao = (k: number) => tb(loc(khung("CT-161", k), lam).map(([, y]) => y));
    expect(cao(1)).toBeLessThan(cao(0) - 5);
    expect(cao(2)).toBeLessThan(cao(1) - 2);
    for (const k of [2, 3, 4, 5])
      expect(dem(khung("CT-161", k), (_c, a, x, y) => a > 160 && Math.abs(x - 60) < 20 && y < 24)).toBeLessThan(20); // prettier-ignore
  });
});
