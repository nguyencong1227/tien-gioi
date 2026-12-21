// Hôi Lang của bản thử Opus (#2369): sói xám lam, lưng sẫm bụng sáng, bờm gáy dựng, viền tối; hai nhịp đi.
// Ô 40x40 mỗi khung, quay phải, chân chạm đất y ~35 (như khung đang dùng). Tự vẽ, không gọi mã quái cũ.
import { Ve, mix } from "./ve.mjs";

// thang lông xám lam: 0 tối nhất (lưng khuất) -> 5 sáng nhất (bụng, mõm)
const L = [0x262c38, 0x3e4756, 0x5e6a7c, 0x8792a4, 0xb8c2d0, 0xe2e8ee];
const VIEN = 0x10131a;
const MAT = 0xf2c23a;

/** Chân thú: chuỗi khớp [x, y], dày `w` ở trên thon dần, mặt trước sáng hơn mặt sau một bậc, bàn chân tối. */
function chan(v, khop, w, sang, toi) {
  for (let i = 0; i + 1 < khop.length; i++) {
    const [x0, y0] = khop[i];
    const [x1, y1] = khop[i + 1];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const ww = Math.max(2, w - (i + t) * 0.6);
      for (let d = 0; d < ww; d++)
        v.px(Math.round(x - ww / 2 + d), Math.round(y), d < ww / 2 ? sang : toi);
    }
  }
  const [fx, fy] = khop[khop.length - 1];
  v.px(fx, fy, toi);
  v.px(fx + 1, fy, toi);
  v.px(fx - 1, fy, mix(toi, VIEN, 0.3));
}

/** Một khung Hôi Lang; `nhip` 0 / 1 là hai nhịp đi (chéo chân đổi nhau), thân nảy 1 điểm ở nhịp 1. */
export function hoiLang(nhip) {
  const v = new Ve(40, 40);
  const a = nhip === 1;
  const b = a ? 1 : 0; // nảy thân
  v.bong(20, 35, 13, 2.2, 85);
  // --- chân phía xa (tối hơn): trước-xa và sau-xa, ngược pha với chân gần
  chan(
    v,
    a
      ? [
          [25, 24 + b],
          [24, 29 + b],
          [23, 34],
        ]
      : [
          [25, 24 + b],
          [27, 29 + b],
          [29, 34],
        ],
    3.6,
    L[1],
    L[0],
  );
  chan(
    v,
    a
      ? [
          [11, 23 + b],
          [14, 27 + b],
          [12, 31],
          [13, 34],
        ]
      : [
          [11, 23 + b],
          [12, 27 + b],
          [9, 31],
          [8, 34],
        ],
    3.8,
    L[1],
    L[0],
  );
  // --- đuôi bông chúc xuống sau mông, chóp sáng, đung đưa theo nhịp
  const dy = a ? 1 : 0;
  v.elip(6, 23 + dy, 4.2, 2.6, (x, y, nx, ny) => (ny < -0.3 ? L[1] : ny < 0.4 ? L[2] : L[3]));
  v.elip(3.5, 25 + dy, 2.6, 2, (x, y, nx, ny) => (ny < 0 ? L[3] : L[4]));
  v.px(9, 21 + dy, L[1]);
  v.px(8, 20 + dy, L[0]);
  // --- thân: lưng sẫm, sườn giữa, bụng sáng; sáng nhẹ phía trên-trái của khối
  v.elip(19, 22 + b, 10.5, 5.6, (x, y, nx, ny) => {
    if (ny < -0.45) return nx < -0.3 ? L[2] : L[1];
    if (ny < 0.25) return nx < -0.5 ? L[3] : L[2];
    return ny < 0.6 ? L[3] : L[4];
  });
  // ngực + vai nhô (khối riêng, sáng hơn)
  v.elip(27, 21 + b, 5.2, 6.2, (x, y, nx, ny) =>
    ny < -0.4 ? L[1] : ny < 0.2 ? L[2] : nx < 0.3 ? L[4] : L[3],
  );
  // lông bụng rủ: răng cưa dưới bụng
  for (const x of [15, 18, 21]) v.px(x, 28 + b, L[3]);
  // vệt lông sẫm dọc lưng
  for (let x = 11; x <= 24; x++) if (x % 3) v.px(x, 17 + b + (x < 14 ? 1 : 0), L[0]);
  // --- bờm gáy dựng: ba chỏm nhọn chĩa lên-ra sau trên gáy
  for (const [x, y, h] of [
    [23, 15, 4],
    [26, 13, 5],
    [29, 12, 4],
  ])
    for (let k = 0; k < h; k++) {
      const yy = y + b - k + h - 1;
      const xx = x - Math.round(k * 0.5);
      v.px(xx, yy, k === h - 1 ? L[2] : L[1]);
      if (k < h - 2) v.px(xx + 1, yy, L[0]);
    }
  // --- đầu: sọ + mõm dài thon, tai nhọn, mắt vàng xếch, mũi đen
  const hy = 13 + b;
  v.elip(31.5, hy + 2, 4.6, 4, (x, y, nx, ny) => (ny < -0.3 ? L[2] : ny < 0.4 ? L[3] : L[4]));
  v.da(
    [
      [33, hy],
      [38.5, hy + 2.5],
      [38.5, hy + 4.4],
      [33, hy + 5.6],
    ],
    (x, y) => (y <= hy + 2 ? L[3] : y <= hy + 3 ? L[4] : L[5]),
  );
  // tai: tai xa tối, tai gần sáng mép, lòng tai sẫm
  v.da(
    [
      [28, hy - 1],
      [29.5, hy - 5],
      [31, hy - 1],
    ],
    L[1],
  );
  v.da(
    [
      [30.5, hy - 1],
      [32.5, hy - 5.5],
      [34, hy - 0.5],
    ],
    (x) => (x <= 31 ? L[3] : L[2]),
  );
  v.px(32, hy - 3, L[0]);
  v.px(32, hy - 2, L[0]);
  // má lông xù dưới hàm
  v.px(29, hy + 6, L[4]);
  v.px(31, hy + 6, L[4]);
  // mắt vàng (2 điểm, đồng tử tối phía trước), gờ mày sẫm phía trên
  v.px(33, hy + 1, MAT);
  v.px(34, hy + 1, VIEN);
  v.px(33, hy, L[1]);
  v.px(34, hy, L[1]);
  // mũi + miệng
  v.px(38, hy + 2, VIEN);
  v.px(38, hy + 3, L[0]);
  for (let x = 35; x <= 37; x++) v.px(x, hy + 4, L[2]);
  // --- chân phía gần (sáng hơn), đè lên thân
  chan(
    v,
    a
      ? [
          [27, 25 + b],
          [29, 30 + b],
          [30, 34],
        ]
      : [
          [27, 25 + b],
          [26, 30 + b],
          [24, 34],
        ],
    4,
    L[3],
    L[2],
  );
  chan(
    v,
    a
      ? [
          [13, 24 + b],
          [14, 28 + b],
          [11, 31],
          [10, 34],
        ]
      : [
          [13, 24 + b],
          [16, 28 + b],
          [15, 31],
          [16, 34],
        ],
    4.2,
    L[3],
    L[2],
  );
  // đùi sau nổi khối
  v.elip(13, 24 + b, 3.4, 3.6, (x, y, nx, ny) =>
    nx < -0.2 && ny < 0.2 ? L[3] : ny > 0.5 ? L[3] : L[2],
  );
  v.vien(VIEN, { dam: 0.82, mo: 0.1 });
  return v.s;
}

/** Dải hai khung cạnh nhau (80x40) như tệp khung đang dùng. */
export function hoiLangDai() {
  const v = new Ve(80, 40);
  v.s.blit(hoiLang(0), 0, 0);
  v.s.blit(hoiLang(1), 40, 0);
  return v.s;
}
