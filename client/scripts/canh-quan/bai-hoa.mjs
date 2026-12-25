// Bốn loài lấp bãi cỏ trống, dùng chung cho nhiều bản đồ: mỗi bản đồ chỉ đưa bảng màu riêng (QUYET_DINH_M3 mục 100).
// Khung 16 x 16 đặt theo lưới ô nên gốc của từng khóm cố ý lệch nhau (trái / phải, trên / dưới) để mắt không thấy hàng.
import { Tranh } from "./net.mjs";

const LA = [0x2c4c22, 0x4a7a30, 0x7aac44];
const o16 = () => new Tranh(16, 16);

/** Cúc dại: vài bông tròn nhỏ cao thấp khác nhau. `C` = [viền cánh, cánh, cánh sáng, nhuỵ]. */
export function cucDai(C, d, L = LA) {
  const v = o16();
  const B = [
    // [x, y bông, y gốc, to]
    [
      [4, 4, 10, 1],
      [11, 7, 14, 1],
      [7, 10, 15, 0],
      [14, 3, 7, 0],
    ],
    [
      [3, 9, 14, 1],
      [9, 3, 9, 1],
      [13, 11, 15, 0],
    ],
    [
      [6, 7, 13, 1],
      [12, 4, 9, 0],
      [12, 11, 15, 1],
      [2, 3, 6, 0],
      [2, 12, 15, 0],
    ],
  ][d];
  for (const [x, y, g] of B) {
    for (let i = y + 1; i <= g; i++) v.px(x, i, L[i > g - 2 ? 0 : 1]);
    v.px(x - 1, g - 1, L[1]);
    v.px(x + 1, g - 2, L[2]);
    v.px(x + 2, g - 3, L[2]);
    v.px(x - 2, g - 2, L[1]);
  }
  for (const [x, y, , to] of B) {
    if (to) {
      for (const [dx, dy, c] of [
        [-1, -2, 2],
        [0, -2, 2],
        [1, -2, 1],
        [-2, -1, 2],
        [-2, 0, 1],
        [2, -1, 1],
        [2, 0, 1],
        [-1, 1, 1],
        [0, 1, 0],
        [1, 1, 0],
        [-1, -1, 2],
        [1, -1, 2],
        [-1, 0, 2],
        [1, 0, 1],
      ])
        v.px(x + dx, y + dy, C[c]);
      v.px(x, y, C[3]);
      v.px(x, y - 1, C[3]);
    } else {
      v.px(x - 1, y, C[2]);
      v.px(x + 1, y, C[1]);
      v.px(x, y - 1, C[2]);
      v.px(x, y + 1, C[0]);
      v.px(x, y, C[3]);
    }
  }
  return v;
}

/** Hoa chuông: hai ba cành mang chuông nhỏ rủ một bên. `C` = [tối, vừa, sáng, đầu cánh]. */
export function hoaChuong(C, d, L = LA) {
  const v = o16();
  const CANH = [
    [
      [5, 13, 4, 2, 1],
      [10, 15, 12, 5, -1],
    ],
    [
      [8, 15, 7, 3, -1],
      [12, 12, 13, 5, 1],
      [3, 11, 3, 6, 1],
    ],
    [
      [11, 13, 10, 1, 1],
      [4, 15, 5, 6, -1],
    ],
  ][d];
  for (const [x0, y0, x1, y1, ben] of CANH) {
    v.net(
      [
        [x0, y0],
        [x1, y1],
      ],
      L[1],
    );
    v.px(x0 - 1, y0 - 1, L[1]);
    v.px(x0 - 2, y0 - 2, L[2]);
    v.px(x0 + 1, y0 - 1, L[0]);
    v.px(x0 + 2, y0 - 3, L[2]);
    const n = Math.floor((y0 - y1 - 2) / 3) + 1;
    for (let i = 0; i < n; i++) {
      const y = y1 + i * 3;
      const x = Math.round(x1 + ((x0 - x1) * (y - y1)) / (y0 - y1)) + (i % 2 ? -ben : ben);
      v.px(x, y, C[2]);
      v.px(x + ben, y, C[1]);
      v.px(x, y + 1, C[1]);
      v.px(x + ben, y + 1, C[0]);
      v.px(x + ben, y + 2, C[3]);
    }
    v.px(x1, y1 - 1, C[2]);
  }
  return v;
}

/** Cỏ dài trổ bông: lá cong cao gần hết ô, đầu lá mang bông. `R` = năm bậc lá, `B` = [bông tối, bông sáng]. */
export function coBong(R, B, d) {
  const v = o16();
  const K = [
    [
      [5, 15, 1, 6, 1],
      [6, 15, 5, 2, 3],
      [7, 15, 9, 4, 2],
      [8, 15, 13, 7, 3],
      [6, 15, 2, 11, 1],
      [8, 15, 12, 12, 1],
      [7, 15, 7, 8, 2],
    ],
    [
      [10, 13, 6, 4, 2],
      [11, 13, 11, 1, 3],
      [12, 13, 15, 5, 2],
      [10, 13, 5, 9, 1],
      [12, 13, 15, 10, 1],
      [4, 15, 2, 9, 3],
      [5, 15, 7, 11, 1],
    ],
    [
      [3, 12, 1, 4, 2],
      [4, 12, 6, 2, 3],
      [5, 12, 8, 8, 1],
      [11, 15, 9, 7, 2],
      [12, 15, 13, 4, 3],
      [13, 15, 15, 9, 2],
      [11, 15, 8, 12, 1],
    ],
  ][d];
  for (const [x0, y0, x1, y1, b] of K) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      v.px(
        x0 + (x1 - x0) * t * t,
        y0 + (y1 - y0) * t,
        R[Math.max(0, Math.min(4, b + (t > 0.65 ? 1 : t < 0.3 ? -1 : 0)))],
      );
    }
    if (b === 3) {
      v.px(x1, y1, B[1]);
      v.px(x1, y1 + 1, B[1]);
      v.px(x1 + 1, y1 + 1, B[0]);
      v.px(x1, y1 + 2, B[0]);
    }
  }
  return v;
}

/** Thảm hoa li ti: đốm hoa và lá phủ thưa khắp ô, không có gốc nên nối ô bên cạnh thành mảng. `C` = [tối, sáng]. */
export function hoaLiTi(C, d, L = LA) {
  const v = o16();
  const P = [
    [
      [1, 3],
      [6, 1],
      [11, 4],
      [14, 9],
      [4, 8],
      [9, 11],
      [2, 13],
      [13, 14],
    ],
    [
      [3, 1],
      [9, 3],
      [14, 2],
      [1, 7],
      [7, 8],
      [12, 10],
      [5, 13],
      [10, 15],
    ],
    [
      [2, 5],
      [7, 4],
      [13, 6],
      [4, 11],
      [10, 9],
      [15, 13],
      [8, 14],
    ],
  ][d];
  P.forEach(([x, y], i) => {
    v.px(x - 1, y + 1, L[1]);
    v.px(x + 1, y + 1, L[0]);
    v.px(x + 2, y, L[2]);
    v.px(x, y + 2, L[1]);
    v.px(x, y, C[1]);
    if (i % 3 !== 2) {
      v.px(x + 1, y, C[1]);
      v.px(x, y + 1, C[0]);
    }
  });
  return v;
}
