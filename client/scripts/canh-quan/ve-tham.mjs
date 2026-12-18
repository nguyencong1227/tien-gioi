// Bộ VẼ THẢM THỰC VẬT theo cột `Loại` của `docs/canh-quan/<id>.md` (mục 84, #2141): mỗi (loại, biến thể) một Ô 16 x 16 (một ô logic), nền trong suốt,
// đặt trong lớp `decor` DƯỚI thực thể (không chặn). `mau` = màu của biến thể; `la` = màu lá nền của bản đồ (cho loại mà biến thể là màu HOA / MŨ NẤM).
import { Canvas, rng } from "./ve-cay.mjs";

const N = 16;
/** Một ngọn cỏ / lá nhọn: nét mảnh từ gốc (x, y) nghiêng `lean`, cao `h`. */
function blade(c, r, x, y, h, lean, tone = 1) {
  for (let i = 0; i < h; i++)
    c.put(
      x + Math.round((lean * i * i) / (h * h)),
      y - i,
      r,
      i > h * 0.6 ? Math.max(0, tone - 1) : tone,
      1,
    );
}
/** Hình nhỏ (mũ nấm, sỏi, bông sen): bỏ mực viền trong hộp, chỉ giữ ba tông (hình 3-4 px mà viền mực thì chỉ còn mực). */
function mem(c, x0, y0, x1, y1) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) if (c.has(x, y)) c.thin[y * c.w + x] = 1;
}
const LOAI = {
  /** Ba khóm cỏ, mỗi khóm 3-4 ngọn xoè. */
  co(c, R, P) {
    for (const [x, y] of [
      [4, 8],
      [11, 13],
      [6, 15],
    ]) {
      const n = 3 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++)
        blade(
          c,
          P.mau,
          x + i - 1,
          y,
          3 + Math.floor(R() * 3),
          (i - (n - 1) / 2) * 1.6,
          i % 2 ? 1 : 2,
        );
    }
  },
  /** Cụm hoa dại: lá thấp + 4-5 bông (2 điểm sáng + nhuỵ). */
  hoa(c, R, P) {
    for (let i = 0; i < 6; i++)
      blade(
        c,
        P.la,
        3 + Math.floor(R() * 10),
        9 + Math.floor(R() * 6),
        2 + Math.floor(R() * 2),
        R() * 2 - 1,
        2,
      );
    for (const [x, y] of [
      [4, 5],
      [10, 4],
      [7, 9],
      [12, 10],
      [3, 12],
    ]) {
      if (R() < 0.15) continue;
      c.put(x, y, P.mau, 0, 1);
      c.put(x + 1, y, P.mau, 1, 1);
      c.put(x, y + 1, P.mau, 1, 1);
      c.put(x + 1, y + 1, P.mau, 2, 1);
      blade(c, P.la, x + 1, y + 4, 2, 0, 2);
    }
  },
  /** Bụi thấp tròn, có viền. */
  bui(c, R, P) {
    c.blob(8, 11, 6, 4.2, P.mau);
    c.blob(5, 9.5, 3, 2.6, P.mau);
    c.blob(10.5, 9, 3.4, 2.8, P.mau);
    for (let i = 0; i < 7; i++) {
      const x = 3 + Math.floor(R() * 10);
      const y = 8 + Math.floor(R() * 6);
      if (c.has(x, y) && c.has(x, y - 1) && c.has(x + 1, y)) c.put(x, y, P.mau, R() < 0.5 ? 0 : 2);
    }
  },
  /** Khóm lau: thân mảnh cao, bông ở ngọn. */
  lau_so(c, R, P) {
    for (const [x, h, lean] of [
      [4, 12, -2],
      [7, 14, 0],
      [10, 13, 2],
      [12, 10, 3],
    ]) {
      blade(c, P.la, x, 15, h, lean, 2);
      const tx = x + Math.round(lean);
      const ty = 15 - h;
      for (let i = 0; i < 4; i++) {
        c.put(tx, ty + i, P.mau, i < 2 ? 0 : 1, 1);
        if (i > 0 && i < 3) c.put(tx + (lean >= 0 ? 1 : -1), ty + i, P.mau, 1, 1);
      }
    }
  },
  /** Hai lá sen tròn + một bông hé. */
  sen(c, R, P) {
    c.blob(5.5, 11, 4.5, 2.8, P.la);
    c.blob(11.5, 7.5, 3.6, 2.3, P.la);
    for (let i = 0; i < 3; i++) c.put(5 + i, 11, P.la, 2);
    c.put(11, 7, P.la, 2);
    c.blob(10.5, 12.5, 2.2, 2.2, P.mau);
    c.put(10, 11, P.mau, 0);
    c.put(11, 13, P.mau, 2);
    mem(c, 8, 10, 13, 15);
  },
  /** Dương xỉ: năm lá lược xoè quạt. */
  duong_xi(c, R, P) {
    for (const [dx, dy] of [
      [-6, -4],
      [-4, -8],
      [0, -10],
      [4, -8],
      [6, -4],
    ]) {
      const n = Math.max(Math.abs(dx), Math.abs(dy));
      for (let i = 1; i <= n; i++) {
        const x = 8 + (dx * i) / n;
        const y = 15 + (dy * i) / n;
        c.put(x, y, P.mau, i > n * 0.6 ? 0 : 1, 1);
        if (i % 2 === 0 && i < n) {
          c.put(x + (dx <= 0 ? -1 : 1), y + 1, P.mau, 2, 1);
          c.put(x + (dx < 0 ? 1 : -1), y - 1, P.mau, 1, 1);
        }
      }
    }
  },
  /** Cụm nấm: mũ theo biến thể, chân ngà, chấm trắng. */
  nam(c, R, P) {
    for (const [x, y, r] of [
      [5, 9, 3.2],
      [11, 11, 2.6],
      [8, 13, 1.8],
    ]) {
      for (let i = 0; i < r + 1; i++) {
        c.put(x, y + i, P.nga, 1);
        if (r > 2) c.put(x + 1, y + i, P.nga, 2);
      }
      c.blob(x + 0.5, y - 0.5, r, r * 0.62, P.mau);
      if (r > 2) c.put(x - 1, y - 1, P.nga, 0, 1);
    }
    mem(c, 0, 0, N - 1, N - 1);
  },
  /** Mảng rêu dẹt loang. */
  reu(c, R, P) {
    c.blob(7, 11.5, 5.5, 2.6, P.mau);
    c.blob(11, 9.5, 3, 1.8, P.mau);
    c.blob(4, 9, 2.2, 1.4, P.mau);
    for (let i = 0; i < 8; i++) {
      const x = 3 + Math.floor(R() * 10);
      const y = 9 + Math.floor(R() * 5);
      if (c.has(x, y) && c.has(x, y - 1) && c.has(x, y + 1)) c.put(x, y, P.mau, R() < 0.6 ? 0 : 2);
    }
  },
  /** Linh thảo: lá xoè + nụ phát sáng (lõi trắng). */
  linh_thao(c, R, P) {
    for (const lean of [-4, -2, 2, 4]) blade(c, P.la, 8, 15, 6 + Math.floor(R() * 2), lean, 2);
    blade(c, P.la, 8, 15, 8, 0, 1);
    c.blob(8.5, 5.5, 2.4, 2.4, P.mau);
    c.put(8, 5, P.trang, 0, 1);
    c.put(8, 4, P.mau, 0, 1);
    // tia sáng nhỏ
    for (const [x, y] of [
      [4, 4],
      [12, 3],
      [13, 8],
    ])
      if (R() < 0.8) c.put(x, y, P.mau, 0, 1);
  },
  /** Loại riêng chưa có hình: cụm sỏi / vụn nhỏ theo màu biến thể. */
  khac(c, R, P) {
    for (const [x, y, r] of [
      [5, 12, 2.4],
      [10, 13, 1.9],
      [8, 9, 1.6],
    ])
      c.blob(x + R(), y, r, r * 0.75, P.mau);
    mem(c, 0, 0, N - 1, N - 1);
  },
};

/** Vẽ một ô thảm. `mau` = màu biến thể (hex), `la` = màu lá nền của bản đồ. */
export function veTham({ loai, mau, la = 0x628048, seed }) {
  const fn = LOAI[loai];
  if (!fn) throw new Error(`veTham: chưa có loại '${loai}'`);
  const c = new Canvas(N, N);
  const P = { mau: c.use(mau), la: c.use(la), nga: c.use(0xe8dcc0), trang: c.use(0xffffff) };
  fn(c, rng(seed), P);
  return c.finish();
}
export const LOAI_THAM = Object.keys(LOAI);
