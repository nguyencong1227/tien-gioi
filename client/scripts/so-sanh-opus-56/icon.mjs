// Bốn icon vật phẩm 24x24, bản Opus 5.6: đan đỏ, phù hoả, kinh quyển phong, kiếm gỗ nanh sói. Không chữ.
import { Tranh } from "./net.mjs";

/** VP-001: viên đan đỏ: cầu sáng từ trên-trái, vân mây xoáy khắc nổi, đốm sáng, vành hắt sáng dưới. */
export function danDo() {
  const v = new Tranh(24, 24);
  const R = [0x4a0a1c, 0x861222, 0xc02428, 0xe8502e, 0xff8a4c, 0xffc890];
  const [cx, cy, r] = [12, 12, 9];
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++) {
      const nx = (x + 0.5 - cx) / r;
      const ny = (y + 0.5 - cy) / r;
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const s = -nx * 0.5 - ny * 0.62 + Math.sqrt(1 - d) * 0.6;
      let c = R[s < 0.02 ? 0 : s < 0.34 ? 1 : s < 0.66 ? 2 : s < 0.9 ? 3 : 4];
      // ánh hắt vành dưới-phải
      if (d > 0.76 && nx + ny > 0.72) c = 0xb8404a;
      v.px(x, y, c);
    }
  // vân mây: hai xoáy nối nhau, rãnh tối có gờ sáng ngay dưới (khắc nổi)
  const van = [
    [
      [11, 13],
      [12, 12],
      [13, 13],
      [12, 15],
      [10, 15],
      [8, 13],
      [8, 11],
      [10, 9],
      [13, 9],
      [16, 11],
      [16, 14],
      [18, 14],
      [19, 12],
    ],
  ];
  for (const P of van)
    v.net(
      P.map(([x, y]) => [x, y + 1]),
      0x5e0c1c,
    );
  for (const P of van) v.net(P, 0xffa468);
  // đốm sáng bóng
  for (const [x, y] of [
    [7, 6],
    [8, 6],
    [9, 5],
    [7, 7],
    [6, 8],
  ])
    v.px(x, y, 0xffe6c8);
  v.px(8, 5, 0xffffff);
  v.px(7, 6, 0xffffff);
  v.vien(0x1e0410, { sang: 0.8, khuat: 0.9 });
  return v.s;
}

/** VP-011: lá phù giấy hệ hoả bậc 1: dải màu hệ trên / dưới, cầu lửa có đuôi, một chấm bậc. */
export function phuHoa() {
  const v = new Tranh(24, 24);
  const G = [0xb88a4c, 0xdcb870, 0xf4dc9c, 0xfff2c8];
  v.da(
    [
      [5, 1],
      [19, 1],
      [19, 22],
      [16, 23],
      [13, 22],
      [10, 23],
      [7, 22],
      [5, 22],
    ],
    (x, y) => (x < 6 || y < 2 ? G[3] : x > 17 ? G[0] : y > 19 ? G[1] : G[2]),
  );
  for (const y of [3, 4])
    for (let x = 5; x < 19; x++) v.px(x, y, y === 3 ? (x > 17 ? 0xa82c1e : 0xe85432) : 0x9a2418);
  for (let x = 7; x < 17; x++) v.px(x, 6, x % 2 ? 0xd8a058 : G[2]);
  // cầu lửa bay xuống-trái, đuôi vút lên-phải (ba lớp: đỏ, cam, vàng, lõi trắng)
  const lua = (k, c) => {
    v.khoi(
      [
        [10, 15.4, 3.6 * k, 10, 15.4, 3.6 * k],
        [10.6, 14.6, 3 * k, 15.6, 8.4, 0.5 * k],
        [9, 13.4, 1.8 * k, 10.6, 8.8, 0.3 * k],
        [12.6, 16, 1.8 * k, 16.4, 13, 0.3 * k],
      ],
      () => c,
      { dinh: 0.35 },
    );
  };
  lua(1.08, 0xa81e1a);
  lua(0.86, 0xea4e22);
  lua(0.62, 0xff9a30);
  v.da(
    [
      [8.4, 14.4],
      [10, 13.4],
      [11.6, 14.6],
      [11, 16.6],
      [9, 16.8],
    ],
    0xffe07a,
  );
  v.px(9, 15, 0xffffff);
  v.px(10, 15, 0xfffbe0);
  // chấm bậc
  v.px(11, 20, 0xc8321e);
  v.px(12, 20, 0xc8321e);
  v.vien(0x2a1208, { sang: 0.82, khuat: 0.9 });
  return v.s;
}

/** VP-258: kinh quyển hệ phong: bìa ngọc lam, dấu hai luồng gió cuộn, gáy khâu chỉ, ruột giấy ló dưới. */
export function kinhPhong() {
  const v = new Tranh(24, 24);
  const B = [0x0e3c40, 0x176060, 0x248a80, 0x3cb49c, 0x86e0c0];
  // ruột giấy + bìa sau
  v.da(
    [
      [4, 18],
      [20, 18],
      [20, 23],
      [4, 23],
    ],
    B[0],
  );
  v.da(
    [
      [5, 19],
      [20, 19],
      [20, 22],
      [5, 22],
    ],
    (x, y) => (y === 20 ? 0xcdb98a : x > 17 ? 0xd8c89c : 0xfaf0d0),
  );
  // bìa trước
  v.da(
    [
      [3, 1],
      [20, 1],
      [20, 20],
      [3, 20],
    ],
    (x, y) => {
      if (y === 1 || x === 3) return B[4];
      if (y === 19 || x === 19) return B[0];
      if (x < 8) return x === 7 ? B[0] : B[1];
      return x + y < 17 ? B[3] : B[2];
    },
  );
  // góc bìa vàng
  for (const [x, y] of [
    [19, 1],
    [18, 1],
    [19, 2],
    [19, 19],
    [18, 19],
    [19, 18],
  ])
    v.px(x, y, 0xe6b84c);
  // chỉ khâu: đường dọc + bốn mũi ngang ra gáy
  v.net(
    [
      [6, 2],
      [6, 18],
    ],
    0xd8ecd0,
  );
  for (const y of [3, 8, 12, 17]) {
    v.net(
      [
        [3, y],
        [6, y],
      ],
      0xf6fff0,
    );
    v.net(
      [
        [4, y + 1],
        [5, y + 1],
      ],
      B[0],
    );
  }
  // dấu gió: ba luồng, hai luồng cuộn đầu
  const gio = (P) => {
    v.net(
      P.map(([x, y]) => [x + 1, y + 1]),
      B[1],
    );
    v.net(P, 0xf4fff4);
  };
  gio([
    [9, 8],
    [14, 8],
    [16, 7],
    [16, 5],
    [15, 4],
    [13, 4],
    [13, 5],
  ]);
  gio([
    [10, 11],
    [17, 11],
  ]);
  gio([
    [9, 14],
    [13, 14],
    [15, 15],
    [15, 17],
    [14, 17],
    [13, 17],
  ]);
  v.vien(0x06181c, { sang: 0.84, khuat: 0.92 });
  return v.s;
}

/** VP-079: kiếm gỗ khảm nanh sói, chéo từ dưới-trái lên trên-phải. */
export function kiemNanhSoi() {
  const v = new Tranh(24, 24);
  const G = [0x4a2814, 0x7e4a22, 0xb47636, 0xdca65c, 0xf8d894];
  const N = [0x9c8a70, 0xe0d2b0, 0xfffaea];
  const D = Math.SQRT1_2;
  // toạ độ kiếm: u dọc từ chuôi tới mũi, w ngang (âm = phía sáng trên-trái)
  const kiem = (u, w) => [2.6 + u * D + w * D, 21.4 - u * D + w * D];
  const [L0, L1] = [9, 26.4];
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++) {
      const a = x + 0.5 - 2.6;
      const b = y + 0.5 - 21.4;
      const u = (a - b) * D;
      const w = (a + b) * D;
      if (u > L0 && u < L1) {
        const rong = u > 21.6 ? ((L1 - u) / (L1 - 21.6)) * 2.5 : 2.5;
        if (Math.abs(w) > rong) continue;
        // hai mặt theo sống kiếm + vân gỗ
        const van = Math.sin(u * 1.3 + w * 0.8) > 0.72 ? 1 : 0;
        v.px(x, y, Math.abs(w) < 0.42 ? G[4] : w < 0 ? G[3 - van] : G[1 + (van ? -1 : 0)]);
        if (w >= 0.42 && w < 1.3 && !van) v.px(x, y, G[2]);
      } else if (u > 1.6 && u <= L0 && Math.abs(w) < 1.25) {
        // chuôi quấn dây đỏ sẫm, vòng chéo
        v.px(x, y, Math.floor(u * 0.9 + w * 0.4) % 2 ? (w < 0 ? 0xc04a38 : 0x8a2a28) : 0x4a161c);
      }
    }
  // chắn kiếm: hai nanh ngà cong về phía mũi
  for (const s of [-1, 1])
    v.da(
      [
        kiem(7.8, 0),
        kiem(8, s * 3.4),
        kiem(9.6, s * 5.6),
        kiem(12.6, s * 6.2),
        kiem(10.8, s * 3.8),
        kiem(10.4, 0),
      ],
      (x, y) => {
        const u = (x + 0.5 - 2.6 - (y + 0.5 - 21.4)) * D;
        return u > 10.4 ? N[2] : u > 9 ? (s < 0 ? N[2] : N[1]) : N[0];
      },
    );
  v.px(...kiem(9.2, 0).map(Math.floor), 0xd83c30);
  // đầu chuôi: nanh nhỏ
  v.da([kiem(2.4, -1.5), kiem(2.4, 1.5), kiem(-1.6, 0.8)], (x, y) => (x + y < 23 ? N[2] : N[1]));
  v.vien(0x1a0c0c, { sang: 0.84, khuat: 0.92 });
  return v.s;
}
export const ICON = [
  { ma: "VP-001", ve: danDo },
  { ma: "VP-011", ve: phuHoa },
  { ma: "VP-258", ve: kinhPhong },
  { ma: "VP-079", ve: kiemNanhSoi },
];
