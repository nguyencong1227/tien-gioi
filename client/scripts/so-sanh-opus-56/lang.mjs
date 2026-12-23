// Hôi Lang hai nhịp đi 40x40, bản Opus 5.6: cả thân là MỘT khối mềm (thân, cổ, đầu, mõm hoà nhau), lông xù ở bờm / đuôi / bụng.
import { bam, tong, Tranh } from "./net.mjs";

const R = [0x1a2030, 0x2e384e, 0x4a5870, 0x6e7f98, 0x9aa9ba, 0xc8d2da, 0xeef2f0];

/** Chân: đùi -> cẳng -> bàn; trả danh sách ống cho khối mềm. */
const chan = (hx, hy, gx, gy, cx, cy, bx, r) => [
  [hx, hy, r, gx, gy, r * 0.62],
  [gx, gy, r * 0.62, cx, cy, r * 0.42],
  [cx, cy, r * 0.42, bx, 33.4, r * 0.42],
  [bx, 33.6, 1.1, bx + 1.5, 33.8, 0.9],
];

export function hoiLang(nhip) {
  const v = new Tranh(40, 40);
  const b = nhip ? 0.7 : 0;
  // hai nhịp: chân chéo nhau đổi chỗ (trước gần + sau xa cùng đưa tới)
  const P = nhip
    ? {
        tg: [24.5, 27.5, 22.6, 30, 21],
        sg: [14.8, 27, 13.6, 30.4, 15.6],
        tx: [28.6, 26.6, 28.4, 30, 30],
        sx: [12.6, 27, 9.6, 30, 8.6],
      }
    : {
        tg: [27.4, 26.8, 28.4, 30, 29.6],
        sg: [13.6, 27.6, 9.8, 30, 8.8],
        tx: [25, 27, 23.6, 30, 22],
        sx: [15.4, 26.6, 14.6, 30.2, 16.6],
      };
  const mau = (toi, bung) => (x, y, s) => {
    const than = (y - 14 - b) / 14;
    const vet = (bam((x + y) >> 1, x - y, 5) - 0.5) * 0.12;
    return tong(
      R,
      s * 0.72 + (bung ? (than < 0.34 ? -0.26 : than > 0.5 ? 0.2 : 0) : 0) - toi + vet,
    );
  };
  // chân xa
  v.khoi([...chan(25.5, 23 + b, ...P.tx, 2.3), ...chan(14, 23 + b, ...P.sx, 2.6)], mau(0.3), {
    dinh: 0.5,
    day: 2.6,
  });
  // đuôi xù rủ sau, chóp nhạt
  const vay = nhip ? 1.2 : 0;
  v.khoi(
    [
      [11, 19.6 + b, 1.8, 6.4, 21.4, 2.9],
      [6.4, 21.4, 2.9, 3, 26.4 - vay, 2.2],
      [3, 26.4 - vay, 2.2, 2.4, 29 - vay, 0.6],
    ],
    (x, y, s) =>
      tong(R, s * 0.7 + (y > 25 - vay ? 0.22 : -0.02) + (bam(x + y, x >> 1, 9) - 0.5) * 0.14),
    { dinh: 0.7, day: 3 },
  );
  // thân + cổ
  v.khoi(
    [
      [13, 20.8 + b, 4.4, 19, 20.6 + b, 4],
      [19, 20.6 + b, 4, 25, 20.4 + b, 5.2],
      [25.4, 19 + b, 4.8, 29.6, 14.6 + b, 3.6],
    ],
    mau(0.02, true),
    { dinh: 0.9, day: 5.4 },
  );
  // chân gần (hoà vào thân bằng cùng thang)
  v.khoi([...chan(26, 22.6 + b, ...P.tg, 2.9), ...chan(13.4, 22.4 + b, ...P.sg, 3.4)], mau(-0.02), {
    dinh: 0.5,
    day: 3.4,
  });
  // bờm gáy dựng: gai lông chồng từ lưng lên đầu
  for (let i = 0; i < 7; i++) {
    const x = 18 + i * 1.6;
    const y = 16.6 + b - Math.max(0, i - 1.5) * 1.05;
    const d = 2 + Math.min(i, 4) * 0.5;
    v.da(
      [
        [x - 1, y + 2.4],
        [x - 1.8, y - d + 0.6],
        [x + 2, y + 1.4],
      ],
      (xx, yy) => (yy < y - 0.4 ? R[2] : R[1]),
    );
  }
  // má lông + ức nhạt xù
  v.da(
    [
      [27, 17 + b],
      [30.6, 17.4 + b],
      [29.4, 20 + b],
      [28.6, 24 + b],
      [26.8, 20.6 + b],
    ],
    (x, y) => ((x + y) % 5 ? R[5] : R[4]),
  );
  // tai xa, đầu, mõm, tai gần
  v.da(
    [
      [30.6, 9.6 + b],
      [32.4, 5.4 + b],
      [34, 10 + b],
    ],
    R[1],
  );
  v.khoi(
    [
      [30.4, 12.8 + b, 3.7],
      [32.6, 13.6 + b, 2.4, 37, 14.8 + b, 1.3],
    ],
    (x, y, s) => tong(R, s * 0.74 + (y > 13.6 + b ? 0.26 : 0) + (x > 34 ? 0.04 : 0)),
    { dinh: 0.6, day: 3.6 },
  );
  v.da(
    [
      [27, 10.8 + b],
      [28, 4.8 + b],
      [31.4, 9.4 + b],
    ],
    (x) => (x < 29 ? R[3] : R[2]),
  );
  v.px(29, 8 + b, 0x8a5a62);
  v.px(29, 9 + b, 0x8a5a62);
  v.vien(0x0e1220, { sang: 0.7, khuat: 0.9 });
  // mặt: mắt hổ phách, sống mũi, mũi, đường miệng + răng
  const y = Math.round(12 + b);
  v.px(31, y - 1, R[0]);
  v.px(32, y, 0xffc23c);
  v.px(33, y, 0x2a1a10);
  v.px(38, y + 2, 0x0e1018);
  v.px(37, y + 2, 0x0e1018);
  v.net(
    [
      [33, y + 3],
      [36, y + 3],
    ],
    R[0],
  );
  v.px(35, y + 3, 0xf4f0e4);
  v.bong(19, 34.6, 14, 1.8);
  return v.s;
}
export const HAI = [{ ve: () => hoiLang(0) }, { ve: () => hoiLang(1) }];
