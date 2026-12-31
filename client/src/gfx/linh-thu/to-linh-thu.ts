/**
 * Tờ hình linh thú (mục 121 B4, #3504; hình duyệt LT-01..06): một tệp, mỗi loài một hàng, trong hàng là xuống / lên / ngang, mỗi hướng 4 khung nghỉ rồi 8 khung đi.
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

/** Chỗ của từng khung trên tờ. `nua` (bậc Thấp, Vừa): một khung nghỉ và các khung đi chẵn. */
export function boCuc(nua: boolean): { w: number; h: number; o: OKhung[] } {
  const o: OKhung[] = [];
  let [w, y] = [0, 0];
  for (const id of LOAI_THU) {
    let [x, cao] = [0, 0];
    for (const huong of HUONG_THU) {
      const [, , rong, h] = HOP[id]![huong];
      for (let k = 0; k < MOI_HUONG; k += nua ? 2 : 1) {
        const dt: DongTacThu = k < SO_KHUNG.nghi ? "nghi" : "di";
        const i = dt === "nghi" ? k : k - SO_KHUNG.nghi;
        if (nua && dt === "nghi" && i > 0) continue;
        o.push({ ten: tenKhung(id, dt, huong, i), id, huong, dt, i, x, y, w: rong, h });
        x += rong;
      }
      cao = Math.max(cao, h);
    }
    w = Math.max(w, x);
    y += cao;
  }
  return { w, h: y, o };
}
