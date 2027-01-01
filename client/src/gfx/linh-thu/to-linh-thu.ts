/**
 * Tờ hình linh thú (mục 121 B4, #3504; hình duyệt LT-01..18): mỗi loài một tệp một hàng xuống / lên / ngang, mỗi hướng 4 khung nghỉ rồi 8 khung đi.
 * Bộ đóng gói `client/scripts/linh-thu/dong-goi.mjs` đọc chính bảng này. Phần thuần, không đụng Phaser.
 */
export type HuongThu = "down" | "up" | "ngang";
export const HUONG_THU: readonly HuongThu[] = ["down", "up", "ngang"];
export type DongTacThu = "nghi" | "di";
export const SO_KHUNG = { nghi: 4, di: 8 } as const;
const MOI_HUONG = SO_KHUNG.nghi + SO_KHUNG.di;

/** Hộp cắt [x, y, rộng, cao] trong khung gốc 48x50. */
export type Hop = readonly [number, number, number, number];
export const HOP: Readonly<Record<string, Readonly<Record<HuongThu, Hop>>>> = {
  bach_linh_ho: { down: [17, 17, 14, 26], up: [17, 16, 14, 26], ngang: [11, 16, 28, 25] },
  kim_mao_thu: { down: [17, 22, 14, 21], up: [17, 24, 14, 19], ngang: [9, 24, 26, 17] },
  ngan_nguyet_au_lang: { down: [16, 19, 15, 24], up: [17, 16, 15, 27], ngang: [12, 16, 28, 26] },
  bach_van_au_ho: { down: [16, 20, 16, 23], up: [16, 18, 16, 24], ngang: [13, 19, 26, 23] },
  thanh_ngoc_linh_xa: { down: [15, 23, 18, 20], up: [15, 24, 18, 22], ngang: [10, 24, 28, 19] },
  bach_hac_linh: { down: [18, 14, 12, 28], up: [18, 9, 12, 32], ngang: [13, 12, 25, 29] },
  hoa_nha: { down: [17, 21, 14, 21], up: [17, 20, 14, 21], ngang: [12, 20, 25, 21] },
  thanh_nguu_au_tu: { down: [14, 23, 20, 20], up: [14, 17, 20, 26], ngang: [13, 20, 28, 22] },
  mac_ngoc_linh_mieu: { down: [17, 17, 13, 26], up: [18, 18, 13, 24], ngang: [13, 19, 24, 22] },
  xich_diem_au_cau: { down: [18, 19, 11, 24], up: [19, 13, 11, 30], ngang: [13, 15, 29, 26] },
  tu_dien_au_hau: { down: [16, 19, 16, 24], up: [16, 16, 16, 26], ngang: [13, 17, 25, 24] },
  thuc_thiet_au_thu: { down: [16, 24, 16, 19], up: [16, 19, 16, 23], ngang: [14, 19, 25, 23] },
  bach_trach_au_thu: { down: [15, 18, 18, 25], up: [15, 15, 18, 27], ngang: [12, 17, 29, 25] },
  da_anh_kieu: { down: [16, 19, 16, 23], up: [16, 18, 16, 24], ngang: [16, 16, 16, 25] },
  huyen_duc_au_buc: { down: [10, 13, 28, 20], up: [10, 12, 28, 26], ngang: [8, 11, 23, 23] },
  ngoc_tho: { down: [18, 18, 12, 25], up: [18, 17, 12, 25], ngang: [16, 16, 19, 26] },
  thanh_van_au_quy: { down: [16, 25, 16, 18], up: [16, 23, 16, 20], ngang: [13, 25, 26, 18] },
  tam_bao_au_dieu: { down: [18, 19, 12, 25], up: [18, 22, 12, 21], ngang: [7, 25, 33, 16] },
};
export const LOAI_THU = Object.keys(HOP);
/** Loài có hình; id lạ (máy chủ mới hơn client) thì không vẽ gì. */
export const coHinh = (id: unknown): id is string =>
  typeof id === "string" && Object.prototype.hasOwnProperty.call(HOP, id);

/** Điểm chân trong khung gốc. */
const [CHAN_X, CHAN_Y] = [24, 39];
/** Gốc đặt hình (0..1) để điểm chân rơi đúng vị trí con vật. */
export function gocHinh(id: string, huong: HuongThu): [number, number] {
  const [x, y, w, h] = HOP[id]![huong];
  return [(CHAN_X - x) / w, (CHAN_Y - y) / h];
}

export interface OKhung {
  ten: string;
  id: string;
  huong: HuongThu;
  dt: DongTacThu;
  /** Khung thứ mấy của động tác. */
  i: number;
  x: number;
  y: number;
  w: number;
  h: number;
}
export const tenKhung = (id: string, dt: DongTacThu, huong: HuongThu, i: number): string =>
  `${id}:${dt}:${huong}:${i}`;

/** Chỗ của từng khung trên tờ của một loài. `nua` (bậc Thấp, Vừa): một khung nghỉ và các khung đi chẵn. */
export function boCuc(id: string, nua: boolean): { w: number; h: number; o: OKhung[] } {
  const o: OKhung[] = [];
  let [x, cao] = [0, 0];
  for (const huong of HUONG_THU) {
    const [, , w, h] = HOP[id]![huong];
    for (let k = 0; k < MOI_HUONG; k += nua ? 2 : 1) {
      const dt: DongTacThu = k < SO_KHUNG.nghi ? "nghi" : "di";
      const i = dt === "nghi" ? k : k - SO_KHUNG.nghi;
      if (nua && dt === "nghi" && i > 0) continue;
      o.push({ ten: tenKhung(id, dt, huong, i), id, huong, dt, i, x, y: 0, w, h });
      x += w;
    }
    cao = Math.max(cao, h);
  }
  return { w: x, h: cao, o };
}
