// Cảnh quan Thiên Môn Hạ vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): nền băng trắng ngà dưới cánh cửa trời, cây hoá pha lê, xích phong ấn.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/thien_mon_ha.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: tinh thể vát mặt (`tinh`) và dây xích sắt mạ vàng (`xich`). Khác Hàn Vân (tuyết đọng, nhũ rủ): ở đây không có tuyết, chỉ băng trong và vàng.
// Nền đất gần trắng nên mọi vật có viền lam sẫm và một mặt khuất rõ.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const VIEN = 0x1a2036;
const NEN_TOI = 0xb2bccf; // bóng tiếp đất trên băng, đặc
const PHA = [
  [0x4c5c80, 0x7f92b6, 0xafbdd7, 0xd8e1ef, 0xf3f7fc, 0xffffff],
  [0x2c4c7c, 0x4c7cb0, 0x7cacd8, 0xacd4f0, 0xd8f0fc, 0xffffff],
  [0x6c5430, 0xa4884c, 0xd4bc78, 0xf0e0a8, 0xfcf4d4, 0xffffff],
];
const SAT = [0x20222c, 0x3c4250, 0x646c7c, 0x98a0ac, 0xccd2da];
const VANG = [0x6c4c18, 0xa8802c, 0xdcb850, 0xf8e49c, 0xfffbe0];
/** Vàng phai cho hoa mọc dày: nhạt hơn vàng của đồ rơi để người chơi không nhầm. */
const NHAT = [0x988a64, 0xc0b084, 0xd8cba0, 0xeee6c6, 0xfffdf0];
const DA = [0x232a3c, 0x3e485e, 0x5f6a82, 0x8893aa, 0xb0bacc, 0xdce2ec];
const NGOC = [0x16385c, 0x285c84, 0x4488ac, 0x74b4cc, 0xacdce4, 0xe4f8f8];
const NGA = [0x5c5a60, 0x8c8a8c, 0xb8b4b0, 0xdcd8d0, 0xf4f0e6, 0xffffff];
const GO = [0x1e1c24, 0x363440, 0x545264, 0x7c7a90, 0xacaabc];
const VAN = [0x2a2228, 0x4a3c40, 0x6e5c5a, 0x968278, 0xc0ae9c];
const TUNG = [
  [0x28323e, 0x3e4c58, 0x5a6c76, 0x809298, 0xaebcbc, 0xe0e8e4],
  [0x10182c, 0x1c2a44, 0x2e4260, 0x48607e, 0x7088a0, 0xa8bccc],
];
const CO = [
  [0x5c6c88, 0x8c9cb8, 0xb8c4d8, 0xdfe6f0, 0xffffff],
  [0x3c6494, 0x6490bc, 0x94bcdc, 0xc4e0f4, 0xffffff],
  [0x3c4860, 0x5b6784, 0x7d8aa6, 0xa9b8dc, 0xe4eaf6],
];
const TIM = [0x5c5084, 0x8c80b4, 0xb8aed8, 0xdcd6ee, 0xf8f4ff];
const LUC = [0x4c6450, 0x74906c, 0xa4bc8c, 0xd0dcb0, 0xf4f8dc];

const o16 = () => new Tranh(16, 16);
/** Bóng tiếp đất bằng đốm đặc so le, chỉ vào chỗ trống. */
function bong(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.5 || (x + y) % 2 === 0) v.px(x, y, NEN_TOI);
    }
}
const vo = (R, hat) => (x, y, s) => tong(R, s * 0.94 + (bam(x, y >> 2, hat) - 0.5) * 0.2);
/** Vẽ một lớp ở tranh riêng, viền rồi mới chép: hai lớp chồng nhau vẫn còn nét ngăn. */
export function lop(v, ve, { sang = 0.5, khuat = 0.74, vien = VIEN } = {}) {
  const t = new Tranh(v.w, v.h);
  ve(t);
  t.vien(vien, { sang, khuat });
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) if (t.dac(x, y)) v.px(x, y, t.mau(x, y));
}
/**
 * Tinh thể: gốc (x, y), nghiêng `goc` độ so với phương đứng, dài `n`, nửa bề ngang `r`. Sống giữa trắng, mặt trái sáng, mặt phải khuất, ngọn vát.
 */
export function tinh(v, [x, y, goc, n, r], R) {
  const a = (goc * Math.PI) / 180;
  const [dx, dy] = [Math.sin(a), -Math.cos(a)];
  lop(v, (q) => {
    for (let py = 0; py < q.h; py++)
      for (let px = 0; px < q.w; px++) {
        const [ux, uy] = [px + 0.5 - x, py + 0.5 - y];
        const t = (ux * dx + uy * dy) / n;
        if (t < 0 || t > 1) continue;
        const s = (ux * -dy + uy * dx) / r;
        const rong = t < 0.3 ? 0.55 + t * 1.5 : t < 0.66 ? 1 : (1 - t) / 0.34;
        if (Math.abs(s) > rong) continue;
        const song = Math.abs(s * r + 0.2) < 0.55;
        const ngon = t > 0.66 ? 1 : 0;
        q.px(px, py, R[song ? 5 : s < 0 ? 3 + ngon : (t < 0.3 ? 1 : 2) + ngon]);
      }
  });
}
/** Dây võng giữa hai điểm (parabol), `v` = độ võng. */
function vong([x0, y0], [x1, y1], sau, n = 12) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sau * 4 * t * (1 - t)];
  });
}
/**
 * Dây xích theo đường gấp khúc: mắt nhìn thẳng (vòng 3 điểm có lỗ tối) xen mắt nhìn nghiêng (nét đơn); cứ ba mắt có một mắt còn lớp mạ vàng.
 * `chi` = chỉ vẽ nơi `v` đã đặc (xích ôm thân); `lech` đổi chỗ mắt vàng.
 */
function xich(v, pts, { chi = false, lech = 0, R = SAT } = {}) {
  const duong = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 4));
    for (let k = 0; k < n; k++)
      duong.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, x1 - x0, y1 - y0]);
  }
  const t = new Tranh(v.w, v.h);
  let dai = 0;
  let truoc = duong[0];
  const xong = new Set();
  for (const p of duong) {
    dai += Math.hypot(p[0] - truoc[0], p[1] - truoc[1]);
    truoc = p;
    const b = Math.floor(dai);
    if (xong.has(b)) continue;
    xong.add(b);
    const mat = Math.floor(b / 5) + lech;
    const M = mat % 3 === 0 ? VANG : R;
    const l = Math.hypot(p[2], p[3]) || 1;
    const [nx, ny] = [-p[3] / l, p[2] / l];
    const k = b % 5;
    if (k === 1) {
      t.px(p[0], p[1], VIEN);
      t.px(p[0] + nx, p[1] + ny, M[2]);
      t.px(p[0] - nx, p[1] - ny, M[3]);
    } else t.px(p[0], p[1], M[k === 0 ? 3 : k === 2 ? 2 : k === 3 ? 4 : 1]);
  }
  if (chi)
    for (let y = 0; y < t.h; y++)
      for (let x = 0; x < t.w; x++) if (t.dac(x, y) && !v.dac(x, y)) t.s.set(x, y, 0, 0);
  lop(
    v,
    (q) => {
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w; x++) if (t.dac(x, y)) q.px(x, y, t.mau(x, y));
    },
    { sang: 0.8, khuat: 0.92 },
  );
}
/** Mắt xích lớn nằm nghiêng: vành bầu dục rỗng, góc `goc` độ. */
function mat(v, [cx, cy, rx, ry, goc], M, day = 1.5) {
  const a = (goc * Math.PI) / 180;
  lop(
    v,
    (q) => {
      for (let y = 0; y < q.h; y++)
        for (let x = 0; x < q.w; x++) {
          const [dx, dy] = [x + 0.5 - cx, y + 0.5 - cy];
          const [u, w] = [
            dx * Math.cos(a) + dy * Math.sin(a),
            -dx * Math.sin(a) + dy * Math.cos(a),
          ];
          if ((u / rx) ** 2 + (w / ry) ** 2 > 1) continue;
          if ((u / (rx - day)) ** 2 + (w / Math.max(0.4, ry - day)) ** 2 < 1) continue;
          const l = 0.62 - (dx / rx) * 0.2 - (dy / ry) * 0.3;
          q.px(x, y, tong(M, l));
        }
    },
    { sang: 0.75, khuat: 0.9 },
  );
}
/** Vụn băng quanh chân vật: mảnh tam giác nhỏ, mặt sáng trái. */
function vun(v, ds, R = PHA[0]) {
  for (const [x, y] of ds) {
    v.px(x, y, R[1]);
    v.px(x - 1, y, R[3]);
    v.px(x - 1, y - 1, R[5]);
    v.px(x + 1, y, R[0]);
  }
}

// ------------------------------------------------------------------ CÂY
/** Cây pha lê (cây nền, cao 2): lõi gỗ sẫm thấy rõ trong vỏ băng, đầu cành toàn tinh thể. */
function phaLe(m, d) {
  const v = new Tranh(32, 32);
  const R = PHA[m];
  const S = [
    {
      ong: [
        [16, 30, 2.6, 16, 17, 1.9],
        [16, 22, 1.5, 8, 15, 1],
        [16, 21, 1.5, 24, 15, 1],
      ],
      tt: [
        [10, 21, -62, 8, 1.8],
        [22, 21, 60, 8, 1.8],
        [8, 16, -30, 12, 2.4],
        [24, 16, 30, 12, 2.4],
        [12, 15, -13, 13, 2.5],
        [20, 15, 13, 12, 2.5],
        [16, 16, 0, 15.4, 3],
      ],
    },
    {
      ong: [
        [11, 30, 2.6, 13, 21, 2],
        [13, 21, 1.9, 21, 13, 1.3],
        [12, 23, 1.2, 6, 17, 0.8],
      ],
      tt: [
        [27, 14, 172, 9, 1.6],
        [22, 14, 176, 11, 1.7],
        [17, 18, 184, 7, 1.4],
        [6, 18, -34, 10, 2],
        [13, 17, -14, 13, 2.4],
        [27, 14, 58, 6, 1.8],
        [18, 14, 6, 13, 2.6],
        [23, 13, 28, 12, 2.6],
      ],
    },
    {
      ong: [
        [16, 30, 3, 15, 24, 2.4],
        [14, 28, 1.6, 6, 23, 1],
        [18, 28, 1.6, 26, 22, 1],
      ],
      tt: [
        [16, 24, 24, 17, 2.8],
        [15, 25, -4, 24, 3.4],
        [6, 24, -20, 14, 2.6],
        [26, 23, 24, 11, 2.4],
        [10, 27, -34, 9, 2.2],
        [21, 27, 40, 9, 2],
      ],
    },
    {
      // bông tuyết khổng lồ sáu nhánh nở trên thân
      ong: [[16, 30, 2.4, 16, 14, 1.6]],
      tt: [
        [16, 13, 180, 11, 2],
        [16, 13, 120, 13, 2.2],
        [16, 13, -120, 13, 2.2],
        [16, 13, 60, 13, 2.2],
        [16, 13, -60, 13, 2.2],
        [16, 13, 0, 13, 2.4],
      ],
    },
  ][d];
  lop(v, (q) => {
    q.khoi(S.ong, (x, y, s, f) => (f > 1.1 ? GO[1] : tong(R.slice(1), s * 0.9)), {
      dinh: 0.35,
      day: 2,
    });
  });
  for (const t of S.tt) tinh(v, t, R);
  if (d === 3)
    for (const [x, y] of [
      [16, 13],
      [15, 13],
      [16, 12],
      [15, 12],
      [17, 13],
      [14, 12],
    ])
      v.px(x, y, VANG[x === 15 || y === 12 ? 4 : 2]);
  vun(
    v,
    [
      [
        [6, 30],
        [24, 31],
      ],
      [
        [20, 30],
        [26, 31],
        [5, 31],
      ],
      [
        [9, 31],
        [23, 30],
      ],
      [
        [10, 30],
        [21, 31],
      ],
    ][d],
    R,
  );
  bong(v, [16, 13, 16, 16][d], 30.4, 12, 1.5);
  return v;
}
/** Tùng dáng ngọn nến: các dải lá dựng đứng ôm thân, mép bung răng cưa theo từng tầng. */
function nen(q, R, [cx, y0, y1, w, lech], hat) {
  for (let y = y0; y <= y1; y++) {
    const p = (y - y0) / (y1 - y0);
    const c = cx + lech * (1 - p);
    for (const ben of [-1, 1]) {
      const bung = ((y + (ben > 0 ? 3 : 0) + hat) % 8) / 8;
      const rong =
        w * Math.min(1, 0.1 + p ** 0.62) * (p > 0.86 ? 1 - (p - 0.86) * 2.6 : 1) + bung * 2 - 0.8;
      for (let k = 0; k <= rong; k++) {
        const x = Math.floor(c + ben * k);
        const a = (ben * k) / Math.max(1, w);
        const soi = bam(x, (y + x * 5) >> 3, hat) - 0.5;
        q.px(x, y, tong(R, 0.52 - a * 0.3 + soi * 0.46 - p * 0.12));
      }
    }
  }
}
function tung(m, d) {
  const v = new Tranh(32, 48);
  const R = TUNG[m];
  const S = [
    [[16, 2, 42, 8.2, 0]],
    [
      [22, 13, 42, 5.8, 1],
      [11, 3, 41, 6.8, -1],
    ],
    [[15, 9, 42, 9, 6]],
  ][d];
  lop(v, (q) => q.khoi([[16, 46, 2.6, 16, 38, 2]], vo(GO, 5 + d), { dinh: 0.4, day: 2.2 }));
  S.forEach((s, i) => lop(v, (q) => nen(q, R, s, 11 + d * 5 + i)));
  // xích quấn xoắn: mỗi vòng chỉ thấy nửa trước, chếch xuống phải
  const quan = [
    [
      [7, 34, 26, 39, 2],
      [8, 24, 25, 29, 2],
      [10, 15, 22, 19, 1.4],
    ],
    [
      [3, 33, 29, 38, 2.4],
      [4, 23, 28, 28, 2],
      [6, 14, 17, 17, 1.2],
    ],
    [
      [5, 32, 26, 38, 2.4],
      [6, 21, 26, 27, 2],
    ],
  ][d];
  quan.forEach(([x0, y0, x1, y1, s], i) =>
    xich(v, vong([x0, y0], [x1, y1], s), { chi: true, lech: i }),
  );
  // đầu xích buông xuống đất
  xich(
    v,
    [
      [
        [24, 39],
        [26, 43],
        [30, 46],
      ],
      [
        [4, 34],
        [2, 40],
        [3, 46],
      ],
      [
        [24, 28],
        [27, 36],
        [27, 46],
      ],
    ][d],
    { lech: 1 },
  );
  if (d === 2) tinh(v, [20, 11, 24, 9, 1.8], PHA[0]); // ngọn gãy đông lại thành mũi băng
  vun(v, [
    [8, 46],
    [20, 47],
  ]);
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}
/** Cổ thụ băng: thân bọc băng, quầng vàng tròn sau ngọn, xích buông từ cành. */
function coThu(m, d) {
  const v = new Tranh(64, 64);
  const R = m === 0 ? PHA[0] : PHA[2];
  const [hx, hy, ha, hb] = [
    [32, 20, 29, 18.6],
    [36, 19, 25, 17.6],
  ][d];
  // quầng sáng: vành vàng đứt quãng, tia ngắn toả ra
  lop(
    v,
    (q) => {
      for (let i = 0; i < 360; i++) {
        const a = (i * Math.PI) / 180;
        if (i % 45 > 37) continue;
        for (const [k, c] of [
          [1, 2],
          [0.965, 3],
          [0.93, 4],
        ])
          q.px(hx + Math.cos(a) * ha * k - 0.5, hy + Math.sin(a) * hb * k - 0.5, VANG[c]);
      }
    },
    { vien: VANG[0], sang: 0.35, khuat: 0.6 },
  );
  lop(v, (q) =>
    q.khoi(
      [
        [
          [32, 58, 7.6, 32, 42, 5],
          [31, 43, 4, 14, 27, 1.8],
          [33, 43, 4, 50, 26, 1.8],
          [32, 42, 3.6, 31, 18, 1.8],
          [27, 60.4, 3, 10, 62.4, 1],
          [38, 60.4, 3, 54, 62.4, 1],
        ],
        [
          [27, 58, 7.6, 35, 42, 4.8],
          [35, 43, 4, 52, 29, 1.8],
          [34, 44, 3.8, 15, 32, 1.8],
          [35, 42, 3.6, 37, 16, 1.8],
          [22, 60.4, 3, 7, 62.4, 1],
          [33, 60.4, 3, 49, 62.4, 1],
        ],
      ][d],
      (x, y, s, f) => {
        const ran = Math.sin(x * 0.9 + Math.sin(y * 0.2) * 2) > 0.72;
        if (f < 2.2) return tong(R.slice(1), s); // vỏ băng
        return ran ? GO[0] : tong(GO, s * 0.9 + (bam(x, y >> 3, 31) - 0.5) * 0.16);
      },
      { dinh: 1, day: 6 },
    ),
  );
  const cum = [
    [
      [32, 25, 13, 5.6],
      [12, 26, 9, 5.4],
      [52, 25, 9, 5.4],
      [22, 17, 10.4, 6],
      [43, 16, 10.4, 6.2],
      [32, 9.6, 10, 6],
    ],
    [
      [53, 28, 8.6, 5],
      [14, 31, 10, 5.4],
      [37, 24, 12, 5.6],
      [26, 17, 10, 6],
      [47, 17, 9.6, 6],
      [37, 9.6, 10, 6],
    ],
  ][d];
  cum.forEach((c, i) => {
    lop(v, (q) => q.tan([c], R.slice(1), { hat: 37 + d * 9 + i, la: 2.6 }));
    const [x, y, rx, ry] = c;
    // tinh thể nhỏ mọc trên vai tán + hạt vàng đọng
    for (const k of [-0.5, 0.45]) tinh(v, [x + rx * k, y - ry * 0.55, k * 50, 6, 1.5], R);
    for (let j = 0; j < 4; j++) {
      const u = (bam(i, j, 41 + d) - 0.5) * 1.5;
      const w = bam(i, j, 43 + d) * 0.7;
      v.px(x + rx * u, y + ry * w, VANG[3]);
      v.px(x + rx * u, y + ry * w + 1, VANG[1]);
    }
  });
  xich(
    v,
    d
      ? vong([15, 37], [28, 46], 6)
      : [
          [51, 31],
          [52, 40],
          [50, 48],
          [52, 57],
          [57, 61],
        ],
  );
  vun(
    v,
    [
      [20, 62],
      [44, 62],
      [58, 63],
    ],
    R,
  );
  bong(v, 32, 61.6, 30, 2.4);
  return v;
}
/** Liễu băng: thân ngả, sợi thuỷ tinh đổ một chiều như thác, cuối sợi có giọt. */
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = PHA[m];
  const h = d ? -1 : 1;
  const X = (x) => (d ? 31 - x : x);
  lop(v, (q) =>
    q.khoi(
      [
        [X(8), 46, 2.8, X(9), 28, 2.1],
        [X(9), 29, 2, X(17), 9, 1.4],
        [X(15), 14, 1.1, X(26), 9, 0.7],
        [X(9), 27, 1, X(3), 18, 0.6],
      ],
      (x, y, s, f) => (f > 1.3 ? GO[1] : tong(GO.slice(1), s)),
      { dinh: 0.5, day: 2.4 },
    ),
  );
  // ba cụm sợi rủ từ ba cành: giữa cụm có khe hở, sợi giữa dài nhất nên đáy cụm nhọn
  for (const [gx, gy, n, dai] of [
    [5, 17, 4, 13],
    [15, 8, 5, 27],
    [25, 10, 5, 31],
    [20, 9, 3, 17],
  ])
    lop(
      v,
      (q) => {
        for (let k = 0; k < n; k++) {
          const e = (k - (n - 1) / 2) / (n / 2);
          const x0 = gx + e * n * 0.95;
          const l = dai * (1 - Math.abs(e) * 0.5) * (0.86 + bam(k, gx, 53 + d) * 0.24);
          for (let i = 0; i < l && gy + i < 45; i++) {
            const x = x0 + e * Math.min(1, i / 8) * 2 + Math.sin(i * 0.16 + gx) * 0.8;
            const y = gy + e * e * 4 + i;
            q.px(X(x), y, R[i > l - 2 ? 5 : (i + k * 4) % 9 === 0 ? 5 : k % 2 ? 2 : 3]);
          }
        }
      },
      { sang: 0.5, khuat: 0.7 },
    );
  for (const t of [
    [X(13), 12, -24 * h, 9, 1.9],
    [X(24), 11, 34 * h, 9, 1.9],
    [X(18), 11, 6 * h, 10, 2.2],
    [X(3), 19, -26 * h, 7, 1.6],
  ])
    tinh(v, t, R);
  vun(
    v,
    [
      [X(14), 47],
      [X(4), 47],
    ],
    R,
  );
  bong(v, X(12), 46.4, 11, 1.6);
  return v;
}
/** Mầm băng: cây non bọc vỏ băng như kẹo, thân lá sẫm thấy bên trong. */
function mam(m, d) {
  const v = new Tranh(32, 32);
  const R = PHA[m];
  const S = [
    [
      [16, 13, 6.4, 10.6],
      [
        [16, 26, 16, 6, 0],
        [16, 18, 12, 13, 0],
        [16, 15, 20, 10, 0],
        [16, 21, 20, 17, 0],
      ],
    ],
    [
      [18, 15, 5.2, 7.6],
      [
        [14, 27, 18, 10, 1],
        [17, 18, 21, 14, 0],
        [17, 16, 15, 12, 0],
      ],
      [8, 20, 3.6, 4.6],
    ],
  ][d];
  const giot = ([cx, cy, rx, ry]) =>
    lop(v, (q) => {
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) {
          const b = (y + 0.5 - cy) / ry;
          if (Math.abs(b) > 1) continue;
          // giọt nước: nhọn trên, bầu dưới
          const rong = rx * Math.sqrt(1 - b * b) * (b < 0 ? 1 + b * 0.55 : 1);
          const a = (x + 0.5 - cx) / Math.max(0.5, rong);
          if (Math.abs(a) > 1) continue;
          q.px(x, y, R[a < -0.62 ? 5 : a > 0.6 ? 1 : a > 0.2 || b > 0.6 ? 2 : 3]);
        }
    });
  lop(v, (q) =>
    q.khoi(
      d
        ? [
            [14, 31, 1.4, 17, 21, 1],
            [14, 28, 1, 8, 23, 0.7],
          ]
        : [[16, 31, 1.6, 16, 21, 1.1]],
      vo(GO, 61),
      { dinh: 0.3, day: 1.4 },
    ),
  );
  giot(S[0]);
  if (S[2]) giot(S[2]);
  kho(v, S[1], TUNG[1].slice(1, 5));
  // vệt loé trên vỏ băng
  const [cx, cy, rx] = S[0];
  for (const [a, b] of [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, -1],
    [1, -2],
  ])
    v.px(cx - rx * 0.6 + a, cy + b, 0xffffff);
  if (S[2]) {
    v.px(7, 19, 0xffffff);
    v.px(9, 21, TUNG[1][2]);
    v.px(8, 22, TUNG[1][2]);
  }
  tinh(v, d ? [21, 31, 26, 7, 1.6] : [21, 31, 20, 8, 1.8], R);
  tinh(v, d ? [9, 31, -30, 5, 1.4] : [11, 31, -24, 6, 1.6], R);
  bong(v, 16, 30.4, 9, 1.4);
  return v;
}
/** Mai hào quang: cành gấp khúc trụi lá, hoa vàng to rõ, vài giọt sáng rơi. */
function mai(m, d) {
  const v = new Tranh(32, 32);
  const H = m === 0 ? VANG : [NGA[0], NGA[2], NGA[4], 0xffffff, VANG[2]];
  const ong = [
    [
      [18, 30, 2.4, 13, 22, 1.8],
      [13, 22, 1.6, 18, 13, 1.1],
      [18, 13, 1, 12, 5, 0.5],
      [14, 20, 1.1, 5, 16, 0.6],
      [17, 14, 0.9, 27, 10, 0.5],
    ],
    [
      [8, 30, 2.4, 12, 21, 1.8],
      [12, 21, 1.6, 23, 16, 1.1],
      [22, 16, 1, 28, 7, 0.5],
      [12, 21, 1.1, 8, 10, 0.6],
      [19, 17, 0.8, 18, 7, 0.5],
      [24, 16, 0.7, 29, 20, 0.4],
    ],
  ][d];
  lop(v, (q) => q.khoi(ong, vo(GO, 71 + d), { dinh: 0.3, day: 2 }));
  const hoa = [
    [
      [12, 5, 1],
      [15, 9, 0],
      [27, 10, 1],
      [22, 11, 0],
      [5, 15, 1],
      [9, 18, 0],
      [18, 14, 1],
      [25, 5, 0],
    ],
    [
      [28, 6, 1],
      [25, 12, 0],
      [8, 9, 1],
      [10, 15, 0],
      [18, 6, 1],
      [19, 12, 0],
      [28, 20, 1],
      [14, 19, 0],
    ],
  ][d];
  lop(
    v,
    (q) => {
      for (const [x, y, to] of hoa)
        for (const [a, b, c] of to
          ? [
              [0, -2, 3],
              [-1, -2, 3],
              [-2, -1, 3],
              [-2, 0, 2],
              [-1, 1, 2],
              [0, 2, 1],
              [1, 1, 1],
              [2, 0, 1],
              [2, -1, 2],
              [1, -2, 2],
              [-1, -1, 3],
              [0, -1, 3],
              [1, -1, 2],
              [-1, 0, 3],
              [1, 0, 2],
              [0, 1, 2],
              [0, 0, 4],
            ]
          : [
              [0, -1, 3],
              [-1, 0, 3],
              [1, 0, 2],
              [0, 1, 1],
              [0, 0, 4],
            ])
          q.px(x + a, y + b, H[c]);
      for (const [x, y] of d
        ? [
            [22, 24],
            [16, 27],
          ]
        : [
            [25, 20],
            [7, 24],
          ]) {
        q.px(x, y, VANG[3]);
        q.px(x, y + 1, VANG[2]);
      }
    },
    { vien: m === 0 ? VANG[0] : NGA[0], sang: 0.5, khuat: 0.75 },
  );
  vun(
    v,
    d
      ? [
          [14, 31],
          [24, 30],
        ]
      : [
          [10, 30],
          [25, 31],
        ],
  );
  bong(v, d ? 12 : 16, 30.4, 10, 1.4);
  return v;
}
/** Linh mộc cửa trời: thân đen bạc xoắn đôi, tán là những phiến mây dẹt xếp tầng, gầm phiến lấm tấm vàng. */
function linhMoc(m, d) {
  const v = new Tranh(32, 48);
  const R =
    m === 0
      ? [0x7c6c44, 0xb4a470, 0xdcd0a0, 0xf4ecd0, 0xffffff]
      : [0x443c74, 0x6c68a8, 0x9c9cd0, 0xccd0ec, 0xf4f4ff];
  lop(v, (q) => {
    for (let y = 6; y < 47; y++)
      for (const pha of [0, Math.PI]) {
        const goc = y * 0.24 + pha + d;
        const x = 16 + Math.sin(goc) * (2.6 + (y - 6) * 0.03);
        const r = 1.2 + (y - 6) * 0.03;
        if (Math.cos(goc) < 0 && y % 2) continue;
        for (let k = -r; k <= r; k++)
          q.px(x + k, y, GO[k < 0 ? (y % 9 === 0 ? 4 : 2) : k < 1 ? 1 : 0]);
      }
    for (const [x, y] of [
      [11, 46],
      [10, 47],
      [21, 46],
      [22, 47],
      [12, 45],
      [20, 45],
    ])
      q.px(x, y, GO[1]);
  });
  const phien = [
    [
      [9, 31, 7.4, 2.8],
      [23, 25, 8, 3],
      [10, 18, 9, 3.4],
      [21, 11, 8.4, 3.2],
      [15, 5, 6.4, 2.8],
    ],
    [
      [23, 33, 7, 2.6],
      [16, 24, 13.6, 3.6],
      [15, 14, 10.4, 3.4],
      [17, 6, 6.6, 2.8],
    ],
  ][d];
  phien.forEach(([cx, cy, rx, ry], i) =>
    lop(v, (q) => {
      for (let y = Math.floor(cy - ry - 2); y <= cy + ry; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const a = (x + 0.5 - cx) / rx;
          const cuon = Math.max(0, Math.sin(a * 5 + i * 1.7)) * 1.6; // mép trên cuộn mây
          const b = y + 0.5 - cy;
          if (
            Math.abs(a) > 1 ||
            b < -(ry + cuon) * Math.sqrt(1 - a * a) ||
            b > ry * 0.7 * Math.sqrt(1 - a * a)
          )
            continue;
          q.px(
            x,
            y,
            b > ry * 0.2
              ? bam(x, y, 83 + i) < 0.3
                ? VANG[3]
                : R[0]
              : R[b < -ry * 0.55 ? 4 : a > 0.5 ? 2 : b > -0.4 ? 2 : 3],
          );
        }
    }),
  );
  for (const [x, y] of d
    ? [
        [4, 30],
        [27, 11],
      ]
    : [
        [29, 34],
        [3, 11],
      ]) {
    v.px(x, y, VANG[4]);
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      v.px(x + a, y + b, VANG[2]);
  }
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
/** Cỏ băng: kim nhỏ toả nan quạt từ gốc, ngọn trắng, chân sẫm. */
function co(m, d) {
  const v = o16();
  const D = [
    [
      [7, 14, 2, 8, -0.4, 1],
      [7, 14, 4, 4, 0, 2],
      [8, 14, 8, 2, 0, 3],
      [8, 14, 11, 5, 0, 2],
      [9, 14, 14, 9, 0.4, 1],
    ],
    [
      [4, 13, 1, 7, 0, 1],
      [5, 13, 5, 4, 0, 2],
      [6, 13, 9, 8, 0, 1],
      [11, 15, 10, 9, 0, 2],
      [12, 15, 15, 10, 0, 2],
    ],
    [
      [10, 12, 7, 5, 0, 2],
      [11, 12, 12, 2, 0, 2],
      [12, 12, 15, 6, 0, 1],
      [4, 15, 2, 10, 0, 1],
      [5, 15, 7, 10, 0, 2],
    ],
  ][d];
  kho(v, D, CO[m]);
  for (const [, , x, y] of D) v.px(x, y, 0xffffff);
  return v;
}
/** Hoa hào quang: bốn cánh nhọn như tia sáng, nhuỵ trắng. */
function hoa(m, d) {
  const v = o16();
  const H = m === 0 ? NHAT : [NGA[1], NGA[2], NGA[4], 0xffffff, VANG[3]];
  for (const [x, y, g, to] of [
    [
      [5, 4, 11, 1],
      [12, 9, 15, 0],
    ],
    [
      [11, 5, 12, 1],
      [4, 9, 15, 1],
    ],
    [
      [8, 4, 11, 1],
      [3, 9, 14, 0],
      [13, 11, 15, 0],
    ],
  ][d]) {
    for (let k = y; k <= g; k++) v.px(x, k, TUNG[0][2]);
    v.px(x - 1, g - 1, TUNG[0][3]);
    v.px(x + 1, g - 2, TUNG[0][3]);
    lop(
      v,
      (q) => {
        for (let k = to ? 3 : 2; k > 0; k--)
          for (const [a, b, c] of [
            [0, -k, 3],
            [-k, 0, 3],
            [k, 0, 2],
            [0, k, 2],
          ])
            q.px(x + a, y + b, H[k === 3 ? c - 1 : c]);
        if (to)
          for (const [a, b] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ])
            q.px(x + a, y + b, H[2]);
        q.px(x, y, H[4]);
      },
      { vien: H[0], sang: 0.6, khuat: 0.85 },
    );
  }
  return v;
}
/** Bụi sương: cành con toả tia, đầu cành đóng hạt, thấp ngang gối. */
function bui(m, d) {
  const v = o16();
  const R =
    m === 0
      ? [0x34405c, 0x5b6784, 0x7d8aa6, 0xa9b8dc, 0xe4eaf6]
      : [0x40385c, 0x685c84, 0x8c80a8, 0xb8aed4, 0xeae4f8];
  for (const [cx, g, n, h] of [
    [[8, 14, 13, 8]],
    [
      [5, 13, 9, 7],
      [12, 15, 8, 6],
    ],
    [
      [10, 13, 11, 8],
      [3, 15, 6, 5],
    ],
  ][d])
    lop(
      v,
      (q) => {
        for (let i = 0; i < n; i++) {
          const a = ((i / (n - 1)) * 150 - 75 + (bam(i, cx, 91) - 0.5) * 12) * (Math.PI / 180);
          const l = h * (0.75 + bam(i, cx, 93) * 0.4);
          const [x, y] = [cx + Math.sin(a) * l, g - Math.cos(a) * l];
          kho(q, [[cx, g, x, y, Math.sin(a), i % 2 ? 1 : 2]], R);
          q.px(x, y, R[4]);
          const t = 0.6;
          q.px(cx + (x - cx) * t + 1, g + (y - g) * t, R[3]);
          q.px(cx + (x - cx) * t, g + (y - g) * t + 1, R[1]);
        }
      },
      { sang: 0.6, khuat: 0.8 },
    );
  return v;
}
/** Mảnh xích đứt: hai ba mắt lớn móc nhau nằm sát đất, một mắt toác miệng. */
function manhXich(m, d) {
  const v = o16();
  const M = [
    SAT,
    [SAT[0], 0x4c4840, 0x7a705a, 0xa4967a, 0xccc0a4],
    [0x14161e, 0x2a2c38, 0x484a58, 0x70707c, 0xa0a0a8],
  ][m];
  const P = m === 1 ? SAT : M;
  const D = [
    [
      [5, 5.6, 4.4, 3, 30],
      [9.6, 9, 4.2, 2.4, 50],
      [12.4, 12.6, 3.4, 2.6, 0],
    ],
    [
      [11, 5, 4.2, 2.8, -28],
      [6, 8.6, 4, 2.4, -55],
      [4.6, 13, 3.6, 2.4, 10],
    ],
    [
      [4.8, 10.6, 4.4, 3.2, -10],
      [11.4, 6, 3.6, 2.6, 55],
    ],
  ][d];
  D.forEach((e, i) => mat(v, e, i % 2 ? P : M));
  // miệng gãy + vụn sắt
  for (const [x, y] of [
    [
      [14, 11],
      [2, 12],
    ],
    [
      [14, 4],
      [11, 12],
    ],
    [
      [13, 3],
      [9, 13],
    ],
  ][d]) {
    v.px(x, y, VIEN);
    v.px(x + 1, y, M[3]);
  }
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? TIM : [TIM[1], TIM[2], TIM[3], TIM[4], 0xffffff];
  for (const [cx, cy, r, g] of d === 0
    ? [
        [10, 5, 4, 13],
        [4.6, 9.4, 3, 15],
        [13, 11.4, 2, 15],
      ]
    : [
        [6, 5.4, 3.6, 13],
        [12, 8.4, 3, 15],
      ])
    lop(
      v,
      (q) => {
        for (let y = Math.floor(cy); y < g; y++) {
          q.px(cx - 1, y, NGA[4]);
          q.px(cx, y, NGA[2]);
        }
        // mũ hình chuông, mép cong lên
        for (let y = Math.floor(cy - r); y <= cy + 1; y++)
          for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
            const b = (cy + 1 - y) / (r + 1);
            const rong = (r + 0.8) * Math.sqrt(1 - b * b) ** 1.3;
            const a = (x + 0.5 - cx) / Math.max(0.6, rong);
            if (Math.abs(a) <= 1) q.px(x, y, M[b < 0.2 ? 0 : a < -0.3 ? 3 : a < 0.4 ? 2 : 1]);
          }
        q.px(cx - r * 0.4, cy - r * 0.4, 0xffffff);
      },
      { sang: 0.55, khuat: 0.75 },
    );
  return v;
}
function reu(m, d) {
  const v = o16();
  const R = m === 0 ? [VANG[1], 0xc8b468, 0xe0cf8a, 0xf4e9b8, 0xffffff] : LUC;
  for (const [cx, cy, r] of d === 0
    ? [
        [5, 6, 3.4],
        [10, 9, 4],
        [4.6, 12, 2.6],
        [13, 4.4, 2],
      ]
    : [
        [11, 5.6, 3.6],
        [5.4, 9, 3.6],
        [11.4, 12, 2.8],
        [2.6, 4, 1.8],
      ])
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const [a, b] = [(x + 0.5 - cx) / r, ((y + 0.5 - cy) / r) * 1.35];
        const q = a * a + b * b + (bam(x, y, 101) - 0.5) * 0.4;
        if (q < 1)
          v.px(
            x,
            y,
            bam(x, y, 103) < 0.08 ? R[4] : tong(R.slice(0, 4), 0.72 - q * 0.4 - (a + b) * 0.16),
          );
      }
  return v;
}
/** Sậy băng: bông cong như lông chim, cuống bọc băng. */
function say(m, d) {
  const v = o16();
  const R = CO[m === 0 ? 0 : 2];
  for (const [x0, x1, y1, h] of d === 0
    ? [
        [5, 2, 4, -1],
        [8, 8, 1, 1],
        [10, 12, 5, 1],
      ]
    : [
        [6, 4, 2, -1],
        [9, 11, 3, 1],
        [11, 14, 8, 1],
      ]) {
    kho(v, [[x0, 15, x1, y1, h * 0.4, 1]], R);
    for (let k = 0; k < 6; k++) {
      const x = x1 + h * (k < 2 ? k : 2);
      v.px(x, y1 + k, R[k < 3 ? 4 : 3]);
      v.px(x + h, y1 + k + 1, R[2]);
      if (k % 2) v.px(x - h, y1 + k, R[3]);
    }
  }
  kho(
    v,
    [
      [6, 15, 2, 11, 0, 1],
      [9, 15, 14, 12, 0, 1],
      [8, 15, 7, 9, 0, 2],
    ],
    R,
  );
  return v;
}
/** Vệt băng nứt: chỉ có viền loé, vết nứt mạng nhện và vài mảng sáng, còn lại để hở thấy nền. */
function nut(m, d) {
  const v = o16();
  const R = PHA[m];
  const [cx, cy, nhanh] = [
    [
      7,
      8,
      [
        [1, 4],
        [3, 13],
        [9, 14],
        [14, 11],
        [13, 3],
        [6, 2],
      ],
    ],
    [
      9,
      7,
      [
        [2, 6],
        [5, 12],
        [11, 14],
        [15, 8],
        [12, 2],
        [6, 2],
      ],
    ],
  ][d];
  const giua = nhanh.map(([x, y], i) => [
    cx + (x - cx) * (0.5 + bam(i, d, 111) * 0.2),
    cy + (y - cy) * (0.5 + bam(i, d, 111) * 0.2),
  ]);
  // vài múi giữa hai vết nứt là mặt băng phẳng
  for (const i of [0, 3]) v.da([[cx, cy], giua[i], giua[(i + 1) % 6]], R[i ? 3 : 4]);
  v.da([giua[2], nhanh[2], nhanh[3], giua[3]], R[3]);
  nhanh.forEach(([x, y], i) => {
    v.net([[cx, cy], giua[i], [x, y]], R[1]);
    v.net([giua[i], giua[(i + 1) % 6]], R[i % 2 ? 1 : 2]);
    v.px(x, y, 0xffffff);
    v.px(giua[i][0] - 1, giua[i][1] - 1, 0xffffff);
  });
  return v;
}
function thao(m, d) {
  const v = o16();
  const R = m === 0 ? VANG : PHA[0];
  const D =
    d === 0
      ? [
          [8, 15, 1, 8],
          [8, 15, 4, 3],
          [8, 15, 11, 2],
          [8, 15, 15, 8],
        ]
      : [
          [6, 14, 1, 5],
          [7, 14, 8, 1],
          [8, 14, 14, 5],
          [8, 14, 14, 12],
        ];
  for (const [x0, y0, x1, y1] of D)
    lop(
      v,
      (q) => {
        // lá thoi: gân sáng giữa hai mặt
        const n = 12;
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const w = Math.sin(t * Math.PI) * 1.6;
          const [x, y] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 1.2];
          for (let k = -w; k <= w; k += 0.5) q.px(x + k, y, TUNG[0][k < 0 ? 4 : 2]);
          q.px(x, y, R[3]);
        }
      },
      { sang: 0.55, khuat: 0.75 },
    );
  for (const [x, y, c] of [
    [8, 11, 4],
    [7, 11, 3],
    [8, 12, 3],
    [7, 12, 2],
    [9, 11, 2],
  ])
    v.px(x, y, VANG[c]);
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): kim băng toả vòm, giữa cao rìa thấp, gốc cong. */
function coCao(d) {
  const v = o16();
  const R = CO[[2, 1, 0][d % 3]];
  for (let i = 0; i < 16; i++) {
    const x = 1.4 + ((i * 7) % 16) * 0.82;
    const lech = (x - 7.5) / 7.5;
    const h = (7 + bam(i, d, 131) * 7) * (1 - lech * lech * 0.55);
    const g = 15 - lech * lech * 2.2;
    const x1 = Math.max(0, Math.min(15, x + lech * 2 + (bam(i, d, 133) - 0.5) * 3.6));
    kho(v, [[x, g, x1, g - h, x1 > x ? 0.6 : -0.6, i % 3]], R);
    if (i % 3 === 0) v.px(x1, g - h, d > 3 && i % 2 ? VANG[3] : 0xffffff);
  }
  return v;
}

// Bãi băng trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa), màu đậm hơn để nổi trên nền trắng.
const LA_BAI = [TUNG[0][1], TUNG[0][2], TUNG[0][3]];
const BAI_CUC = [
  [VANG[1], VANG[2], VANG[3], NGA[5]],
  [PHA[1][0], PHA[1][1], PHA[1][3], VANG[2]],
];
const BAI_CHUONG = [
  [TIM[0], TIM[1], TIM[2], TIM[3]],
  [PHA[1][0], PHA[1][1], PHA[1][2], PHA[1][4]],
];
const BAI_LI_TI = [
  [VANG[1], VANG[2]],
  [TIM[1], TIM[2]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Tảng đá: viền riêng nên hai tảng chồng nhau vẫn còn khe. */
function da(v, cx, cy, rx, ry, hat, { R = DA, n = 7 } = {}) {
  lop(v, (q) => khoiDa(q, { cx, cy, rx, ry, hat, n, R }), { sang: 0.6, khuat: 0.84 });
}
/** Đá sắt nhẵn: mặt bị mài phẳng, một vệt loé chéo và vết xước của xích. */
function daSat(_m, d) {
  const v = o16();
  const D = [
    [[8, 9, 7.4, 6.2, 141]],
    [
      [10.4, 7, 5.4, 5.8, 143],
      [4.4, 11.4, 4.2, 3.8, 145],
    ],
    [
      [5.4, 8.4, 5.2, 6.4, 147],
      [12.2, 11.4, 3.8, 3.6, 149],
    ],
    [[8, 10.6, 7.8, 4.8, 151]],
  ][d];
  for (const [x, y, a, b, h] of D) {
    da(v, x, y, a, b, h, { n: 6 });
    for (let k = 0; k < a * 0.8; k++) {
      const [xx, yy] = [Math.round(x - a * 0.5 + k), Math.round(y - b * 0.1 - k * 0.5)];
      if (v.dac(xx, yy)) v.px(xx, yy, 0xffffff);
      if (k < 3 && v.dac(xx + 2, yy + 2)) v.px(xx + 2, yy + 2, DA[1]);
    }
  }
  bong(v, 8, 14.6, 8, 1.4);
  return v;
}
/** Đá lam đóng sương: vảy sương trắng chồng mép trên. */
function daLam(_m, d) {
  const v = o16();
  const D = [
    [[8.4, 8.6, 7, 6.6, 153]],
    [
      [5, 8, 4.8, 6.6, 155],
      [11.6, 11, 4.2, 4.2, 157],
    ],
    [
      [11, 9, 4.8, 6, 159],
      [4.4, 10.8, 4, 4.4, 161],
    ],
    [[7.6, 10, 7.4, 5.4, 170]],
  ][d];
  for (const [x, y, a, b, h] of D) da(v, x, y, a, b, h, { R: NGOC, n: 7 });
  for (let x = 0; x < 16; x++)
    for (let y = 1; y < 13; y++) {
      if (!v.dac(x, y) || !v.dac(x, y - 1) || NGOC.indexOf(v.mau(x, y)) < 0) continue;
      const tren = D.some(
        ([cx, cy, a, b]) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 < 1 && y < cy - b * 0.1,
      );
      const vay = (y + (Math.abs((x % 5) - 2) >> 0)) % 4; // vảy cong úp như ngói
      if (tren && vay < 2) v.px(x, y, vay ? NGOC[4] : 0xffffff);
    }
  bong(v, 8, 14.6, 8, 1.4);
  return v;
}
function cuoi(_m, d) {
  const v = o16();
  [
    [
      [4.6, 5.4, 3.6, 3],
      [11.4, 6, 4, 3.2],
      [8, 11.2, 4.4, 3.2],
      [2.6, 11.6, 2.2, 2],
    ],
    [
      [8, 4.6, 4.2, 3],
      [3.8, 9.6, 3.4, 3],
      [11.4, 10.6, 4.2, 3.4],
    ],
    [
      [12, 5.4, 3.2, 2.8],
      [5.6, 7, 4.6, 3.6],
      [11.6, 11.8, 3.8, 3],
      [4.4, 13, 2.8, 2],
    ],
    [
      [4.4, 5.4, 3.2, 2.8],
      [11, 8, 4.4, 3.8],
      [4.6, 11.8, 3.6, 2.8],
    ],
  ][d].forEach(([cx, cy, rx, ry], i) =>
    lop(
      v,
      (q) => {
        for (let y = 0; y < 16; y++)
          for (let x = 0; x < 16; x++) {
            const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
            if (a * a + b * b < 1)
              q.px(x, y, NGA[a + b < -0.7 ? 5 : a + b < 0.1 ? 4 : a + b < 0.7 ? 3 : 2]);
          }
        q.px(cx - rx * 0.4, cy - ry * 0.4, 0xffffff);
        if ((i + d) % 3 === 0)
          q.net(
            [
              [cx - rx * 0.2, cy + ry * 0.5],
              [cx + rx * 0.5, cy],
            ],
            NGA[1],
          );
      },
      { sang: 0.6, khuat: 0.84 },
    ),
  );
  bong(v, 8, 14.4, 8, 1.6);
  return v;
}
/** Đá tảng quấn xích: khối lớn bị hai vòng xích siết, đầu xích ghim xuống đất. */
function daLon(_m, d) {
  const v = new Tranh(32, 32);
  for (const [x, y, a, b, h, R] of [
    [
      [16, 15, 14, 14, 171],
      [27, 26, 4.6, 4.4, 173],
    ],
    [
      [20, 12, 10.6, 11.4, 175],
      [10, 20, 9.6, 10.6, 177],
    ],
    [
      [16, 19, 15.4, 11.4, 179, NGOC],
      [11, 9, 7, 7.6, 181],
    ],
  ][d])
    da(v, x, y, a, b, h, { R: R ?? DA, n: 8 });
  const D = [
    [
      [[1, 10], [31, 15], 4],
      [[1, 19], [30, 23], 4],
    ],
    [
      [[8, 7], [31, 11], 4],
      [[0, 18], [21, 22], 4],
    ],
    [
      [[0, 17], [32, 18], 5],
      [[3, 9], [19, 10], 3],
    ],
  ][d];
  D.forEach(([p, q, s], i) => xich(v, vong(p, q, s), { chi: true, lech: i }));
  xich(
    v,
    [
      [
        [3, 22],
        [1, 27],
        [4, 31],
      ],
      [
        [28, 14],
        [30, 22],
        [28, 31],
      ],
      [
        [29, 21],
        [31, 26],
        [28, 31],
      ],
    ][d],
    { lech: 2 },
  );
  vun(
    v,
    [
      [
        [12, 31],
        [22, 31],
      ],
      [[23, 30]],
      [
        [8, 31],
        [19, 31],
      ],
    ][d],
  );
  bong(v, 16, 30.4, 15, 1.6);
  return v;
}
/** Đá dài: phiến nghiêng, hoặc mắt xích khổng lồ rơi từ cửa trời nửa chìm trong băng. */
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  if (d === 0) {
    da(v, 21.6, 8, 9.6, 6.8, 183);
    da(v, 8, 9.8, 7.4, 5.4, 185, { R: NGOC });
  } else if (d === 1) {
    mat(v, [13, 9, 12.4, 6.6, 0], SAT, 3.4);
    for (let x = 3; x < 24; x++)
      if (v.dac(x, 3) && v.mau(x, 3) !== VIEN) v.px(x, 3, VANG[x % 7 < 4 ? 3 : 2]);
    mat(v, [25.4, 10, 5.6, 4.4, 30], VANG, 2);
    for (let x = 1; x < 31; x++) if (!v.dac(x, 15)) v.px(x, 15, PHA[0][x % 3 ? 2 : 4]);
  } else {
    da(v, 9.4, 8, 8.6, 6.8, 187);
    da(v, 24.4, 9.4, 6.8, 5.6, 189);
    xich(v, vong([13, 7], [21, 8], 5));
  }
  bong(v, 16, 14.6, 15.6, 1.4);
  return v;
}
/** Đá dựng: cọc đá đeo khoen xích, hoặc chùm tinh thể mọc thẳng. */
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  if (d === 0) {
    da(v, 7.6, 15, 6.2, 14.4, 191);
    mat(v, [8, 11, 3.6, 3.8, 0], VANG, 1.5);
    xich(
      v,
      [
        [8, 15],
        [9, 21],
        [12, 26],
        [14, 31],
      ],
      { lech: 1 },
    );
    da(v, 4, 28, 3.6, 3, 193);
  } else {
    tinh(v, [10, 29, 12, 17, 2.4], PHA[1]);
    tinh(v, [5, 29, -13, 19, 2.8], PHA[1]);
    tinh(v, [7.6, 30, 0, 28.4, 3.6], PHA[1]);
    tinh(v, [11, 31, 24, 7, 1.6], PHA[1]);
    da(v, 4.4, 29, 4, 2.6, 195);
  }
  bong(v, 8, 30.4, 7.8, 1.6);
  return v;
}
/** Vách ngọc lam: các lăng trụ nửa trong dựng sát nhau, sống sáng, chân chồng băng vụn. */
function vach(_m, d) {
  const v = new Tranh(32, 48);
  const cot = d
    ? [
        [25, 12, 6],
        [14, 3, 7],
        [6, 17, 5.6],
        [20, 24, 6],
      ]
    : [
        [7, 9, 6],
        [19, 2, 7.4],
        [27, 18, 4.8],
        [12, 23, 6.6],
      ];
  cot.forEach(([cx, y0, r], i) =>
    lop(v, (q) => {
      for (let y = y0; y < 46; y++)
        for (let x = Math.floor(cx - r); x < cx + r; x++) {
          const a = (x + 0.5 - cx) / r;
          if (Math.abs(a) > 1 || y < y0 + (a < -0.2 ? (-0.2 - a) * 7 : (a + 0.2) * 5)) continue;
          const mep = Math.abs(a + 0.2) < 0.09;
          const van = (y + x * 2 + i * 5) % 17 < 2; // vân chéo trong lòng ngọc
          let k = mep ? 5 : a < -0.2 ? 4 : a < 0.5 ? 2 : 1;
          if (van && !mep) k += 1;
          if (y > 38) k = Math.max(0, k - 1);
          q.px(x, y, NGOC[k]);
        }
    }),
  );
  for (const [x, y, a, b, h] of [
    [7, 43, 6.4, 4, 201],
    [24, 43.4, 7, 3.8, 203],
    [15, 45, 5, 2.6, 205],
  ])
    da(v, x, y, a, b, h, { R: PHA[1] });
  bong(v, 16, 46.6, 15.6, 1.4);
  return v;
}
/** Khối hộp phẳng có cạnh sáng trái, cạnh tối phải. */
function hop(v, x0, y0, x1, y1, R) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      v.px(x, y, tong(R, x === x0 || y === y0 ? 0.86 : x === x1 ? 0.2 : y === y1 ? 0.34 : 0.58));
}
/** Trụ xích phong ấn: cột đá khắc rãnh, xích quấn quanh rồi chìm xuống đất. */
function tru(_m, d) {
  const v = new Tranh(16, 32);
  lop(v, (q) => {
    hop(q, 3, 26, 12, 30, DA);
    for (let y = 6; y < 27; y++)
      for (let x = 4; x < 12; x++) {
        if (d && y < 9 + ((x * 5) % 4)) continue; // đầu trụ gãy
        q.px(x, y, DA[x === 4 ? 5 : x === 11 ? 1 : x % 3 === 0 ? 2 : 4]);
      }
    if (!d) {
      hop(q, 3, 3, 12, 6, DA);
      q.px(7, 1, VANG[3]);
      q.px(8, 1, VANG[2]);
      q.px(7, 2, VANG[2]);
      q.px(8, 2, VANG[1]);
    }
  });
  const v1 = d
    ? [
        [2, 14, 13, 18],
        [2, 21, 13, 25],
      ]
    : [
        [2, 9, 13, 13],
        [2, 16, 13, 20],
        [2, 23, 13, 26],
      ];
  v1.forEach(([a, b, c, e], i) => xich(v, vong([a, b], [c, e], 1), { chi: true, lech: i }));
  xich(
    v,
    d
      ? [
          [11, 10],
          [14, 16],
          [13, 24],
          [14, 31],
        ]
      : [
          [12, 25],
          [14, 28],
          [15, 31],
        ],
    { lech: 1 },
  );
  bong(v, 8, 30.6, 7.8, 1.4);
  return v;
}
/** Bệ đá nứt ba mảng: vòng ấn khắc vàng đứt đoạn, xích vắt qua. */
function be() {
  const v = new Tranh(32, 32);
  const M = [
    [
      [1, 19],
      [9, 13],
      [12, 20],
      [10, 27],
      [2, 25],
    ],
    [
      [11, 13],
      [22, 12],
      [20, 20],
      [22, 28],
      [12, 28],
      [14, 20],
    ],
    [
      [24, 14],
      [31, 20],
      [29, 27],
      [24, 28],
      [22, 20],
    ],
  ];
  M.forEach((p, i) => {
    const ha = i === 1 ? 0 : 1 + i;
    lop(v, (q) =>
      q.da(
        p.map(([x, y]) => [x, y + ha + 3]),
        DA[1],
      ),
    );
    lop(
      v,
      (q) =>
        q.da(
          p.map(([x, y]) => [x, y + ha]),
          (x, y) => {
            const e = Math.hypot((x - 16) / 11, (y - ha - 20.5) / 6);
            if (Math.abs(e - 0.86) < 0.09) return VANG[e < 0.86 ? 3 : 1];
            if (Math.abs(e - 0.36) < 0.12) return DA[2];
            return DA[bam(x >> 2, y >> 1, 211) < 0.25 ? 3 : 4];
          },
        ),
      { sang: 0.7, khuat: 0.5 },
    );
  });
  for (const [x, y, g, n, r] of [
    [4, 24, -24, 9, 1.8],
    [28, 23, 22, 11, 2],
    [25, 17, 8, 13, 2],
  ])
    tinh(v, [x, y, g, n, r], PHA[0]);
  xich(v, vong([3, 14], [26, 26], 4));
  vun(v, [
    [8, 31],
    [20, 31],
  ]);
  bong(v, 16, 30.2, 15.4, 1.8);
  return v;
}
/** Bia Lão Đò: bia hẹp nhiều dòng tên, dây thừng buộc chân. */
function bia() {
  const v = new Tranh(16, 32);
  lop(v, (q) => {
    hop(q, 1, 26, 14, 30, DA);
    for (let y = 4; y < 27; y++)
      for (let x = 3; x < 13; x++) {
        if (y < 4 + Math.abs(x - 7.5) ** 1.6 * 0.42) continue;
        q.px(x, y, DA[x === 3 ? 5 : x === 12 ? 2 : 4]);
      }
  });
  for (let k = 0; k < 5; k++)
    for (let x = 5; x < 11; x++)
      if (bam(x, k, 221) > 0.24 - k * 0.02) v.px(x, 9 + k * 3, DA[k < 3 ? 1 : 2]);
  v.px(7, 6, VANG[2]);
  v.px(8, 6, VANG[1]);
  lop(v, (q) => {
    for (let x = 2; x < 14; x++) {
      q.px(x, 23 + (x % 3 === 0 ? 1 : 0), VAN[x % 2 ? 4 : 3]);
      q.px(x, 24 + (x % 3 === 0 ? 1 : 0), VAN[2]);
    }
    q.net(
      [
        [13, 25],
        [14, 28],
        [12, 31],
      ],
      VAN[3],
    );
  });
  tinh(v, [3, 31, -16, 7, 1.4], PHA[0]);
  bong(v, 8, 30.6, 7.8, 1.4);
  return v;
}
/** Tượng người chèo đò: nón, áo choàng dài, hai tay chống sào. Chữ số = bậc màu đá. */
const LAO = [
  ".............4..",
  "......55.....4..",
  ".....5543....3..",
  "....554433...4..",
  "...55444332..4..",
  "..5554443332.4..",
  "....21122....3..",
  "....35432....4..",
  "....3443.....4..",
  "...554432...54..",
  "..55444333.543..",
  "..5544433354.3..",
  "..54544333...4..",
  "..5454433....4..",
  "..4554433....3..",
  "..4554433....4..",
  "..5544433....4..",
  "..55444332...3..",
  "..54444332...4..",
  ".554444332...4..",
  ".544434332...3..",
  ".5444343322..4..",
];
function tuong() {
  const v = new Tranh(16, 32);
  lop(v, (q) => hop(q, 0, 26, 15, 30, DA));
  lop(v, (q) =>
    LAO.forEach((h, y) =>
      [...h].forEach((c, x) => {
        if (c !== ".") q.px(x, y + 4, DA[Number(c)]);
      }),
    ),
  );
  for (const [x, y] of [
    [6, 5],
    [5, 7],
    [3, 8],
    [3, 14],
    [4, 13],
  ])
    v.px(x, y, 0xffffff);
  bong(v, 8, 30.8, 8, 1.2);
  return v;
}
/** Đèn nhỏ treo: khung sắt, lòng vàng. */
function denTreo(v, x, y) {
  lop(v, (q) => {
    hop(q, x - 2, y, x + 2, y, SAT);
    for (let k = 1; k < 5; k++)
      for (let a = -2; a <= 2; a++)
        q.px(x + a, y + k, VANG[Math.abs(a) + Math.abs(k - 2) < 2 ? 4 : Math.abs(a) === 2 ? 2 : 3]);
    q.px(x - 1, y + 5, SAT[2]);
    q.px(x, y + 5, SAT[1]);
    q.px(x + 1, y + 5, SAT[1]);
  });
}
/** Cổng băng: hai trụ tinh thể, xà băng, xích võng treo đèn. */
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [5, 27]) {
    lop(v, (q) => hop(q, x - 4, 27, x + 3, 30, DA));
    tinh(v, [x, 28, 0, 27.6, 3.4], PHA[1]);
  }
  lop(v, (q) => {
    for (let x = 1; x < 31; x++) {
      const y = 7 + Math.round(Math.abs(x - 15.5) ** 2 * -0.012 + 1);
      for (let k = 0; k < 4; k++)
        q.px(x, y + k, PHA[0][k === 0 ? 5 : k === 1 ? 4 : k === 2 ? 2 : 1]);
    }
  });
  xich(v, vong([6, 12], [26, 12], 4));
  denTreo(v, 16, 17);
  for (const x of [5, 27])
    for (const [a, b] of [
      [0, 9],
      [-1, 10],
      [1, 10],
      [0, 11],
    ])
      v.px(x + a, b, VANG[a ? 2 : 3]);
  bong(v, 5, 30.6, 6, 1.4);
  bong(v, 27, 30.6, 5, 1.4);
  return v;
}
/** Lán đò: mái ván dốc đóng băng, cửa tối có ánh đèn, mái chèo dựng vách. */
function lan() {
  const v = new Tranh(32, 32);
  lop(v, (q) => {
    hop(q, 4, 15, 26, 30, VAN);
    for (let x = 5; x < 26; x++) if (x % 4 === 0) for (let y = 16; y < 30; y++) q.px(x, y, VAN[1]);
    for (let y = 18; y < 31; y++)
      for (let x = 11; x < 19; x++) q.px(x, y, x === 11 || y === 18 ? VAN[0] : GO[0]);
    for (const [x, y, c] of [
      [15, 22, 4],
      [14, 23, 3],
      [15, 23, 4],
      [16, 23, 3],
      [15, 24, 2],
      [14, 24, 1],
      [16, 24, 1],
    ])
      q.px(x, y, VANG[c]);
  });
  lop(v, (q) =>
    q.da(
      [
        [1, 17],
        [6, 4],
        [26, 3],
        [31, 16],
      ],
      (x, y) => {
        const l = (x + y * 0.4) % 5;
        return y < 6
          ? PHA[0][5]
          : bam(x >> 1, y >> 2, 231) < 0.3
            ? PHA[0][4]
            : VAN[l < 1 ? 1 : l < 3 ? 3 : 4];
      },
    ),
  );
  // mép mái đóng băng
  for (let x = 2; x < 30; x++) {
    const y = 16 - (x > 28 ? 1 : 0);
    const n = 1 + Math.floor(bam(x >> 1, 7, 233) * 4);
    for (let k = 0; k < n; k++) v.px(x, y + k, PHA[1][k === n - 1 ? 2 : x % 2 ? 4 : 5]);
  }
  lop(v, (q) => {
    q.net(
      [
        [29, 30],
        [24, 9],
      ],
      VAN[3],
    );
    q.net(
      [
        [30, 30],
        [25, 9],
      ],
      VAN[1],
    );
    q.da(
      [
        [22, 3],
        [25, 2],
        [27, 9],
        [24, 11],
      ],
      VAN[4],
    );
  });
  mat(v, [6, 27, 3.4, 3, 0], VAN, 1.3); // cuộn dây neo
  denTreo(v, 21, 19);
  bong(v, 16, 30.6, 15.6, 1.4);
  return v;
}
/** Đèn lồng băng ngọc: cột ngọc vát mặt đỡ lồng đèn tám cạnh ánh vàng. */
function den(_m, d) {
  const v = new Tranh(16, 32);
  lop(v, (q) => {
    hop(q, 4, 28, 11, 30, NGOC);
    for (let y = 17; y < 28; y++)
      for (let x = 6; x < 10; x++) q.px(x, y, NGOC[x === 6 ? 5 : x === 7 ? 4 : x === 8 ? 2 : 1]);
  });
  lop(v, (q) => {
    for (let y = 6; y < 17; y++) {
      const r = d
        ? 5.4 * Math.sqrt(1 - ((y - 11) / 6.4) ** 2)
        : 4.6 - Math.max(0, 8 - y) - Math.max(0, y - 14);
      for (let x = Math.ceil(7.5 - r); x <= 7.5 + r; x++) {
        const e = Math.hypot(x - 7.5, (y - 11) * 0.8);
        q.px(
          x,
          y,
          (d ? y % 4 === 1 : x === 5 || x === 10) ? VANG[1] : VANG[e < 2 ? 4 : e < 3.6 ? 3 : 2],
        );
      }
    }
  });
  lop(v, (q) => {
    hop(q, 3, 4, 12, 5, NGOC);
    hop(q, 5, 2, 10, 3, NGOC);
    q.px(7, 1, VANG[3]);
    q.px(8, 1, VANG[2]);
    hop(q, 4, 16, 11, 17, NGOC);
  });
  for (const [x, y] of [
    [4, 26],
    [12, 27],
    [3, 29],
    [13, 30],
  ])
    v.px(x, y, VANG[3]); // ánh vàng hắt xuống băng
  bong(v, 8, 30.6, 7, 1.4);
  return v;
}
function cau() {
  const v = new Tranh(32, 16);
  lop(v, (q) => {
    for (let x = 1; x < 31; x++) {
      const y0 = 4 - Math.round(Math.sin((x / 31) * Math.PI) * 2);
      for (let y = y0; y < y0 + 8; y++) {
        const k = x % 6;
        q.px(
          x,
          y,
          NGOC[
            y === y0 + 7
              ? 0
              : k === 5
                ? 1
                : y === y0
                  ? 5
                  : k === 0
                    ? 5
                    : (x + y * 2) % 13 < 2
                      ? 4
                      : 3
          ],
        );
      }
    }
  });
  for (const x of [2, 28]) lop(v, (q) => hop(q, x, 1, x + 2, 13, NGOC));
  xich(v, vong([4, 5], [28, 5], 2));
  vun(
    v,
    [
      [8, 14],
      [18, 13],
      [24, 14],
    ],
    PHA[1],
  );
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  cay_pha_le_bang: { dang: 4, ve: phaLe },
  tung_quan_xich: { dang: 3, ve: tung },
  co_thu_bang_hao_quang: { dang: 2, ve: coThu },
  lieu_bang_ben_cuoi: { dang: 2, ve: lieu },
  mam_bang_ven_loi: { dang: 2, ve: mam },
  mai_hao_quang_no_muon: { dang: 2, ve: mai },
  linh_moc_cua_troi: { dang: 2, ve: linhMoc },
  co_bang_suong_mong: { dang: 3, ve: co },
  hoa_hao_quang_nho: { dang: 3, ve: hoa },
  bui_suong_lam_dac: { dang: 3, ve: bui },
  manh_xich_dut: { dang: 3, ve: manhXich },
  nam_suong_tim_nhat: { dang: 2, ve: nam },
  reu_hao_quang_bam_da: { dang: 2, ve: reu },
  say_bang_ben_cuoi: { dang: 2, ve: say },
  vet_bang_mong_nut: { dang: 2, ve: nut },
  linh_thao_hao_quang: { dang: 2, ve: thao },
  cuc_chuong_bang: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_hao_quang: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[2], [CO[0][1], 0xffffff], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_sat_lanh_nhan: { dang: 4, ve: daSat },
  da_lam_dong_suong: { dang: 4, ve: daLam },
  cuoi_trang_nga: { dang: 4, ve: cuoi },
  da_tang_quan_xich: { dang: 3, ve: daLon },
  da_dai_mat_xich: { dang: 3, ve: daDai },
  da_dung_deo_khoen: { dang: 2, ve: daDung },
  vach_ngoc_lam: { dang: 2, ve: vach },
  tru_xich_phong_an: { dang: 2, ve: tru },
  be_da_nut_cua_troi: { dang: 1, ve: be },
  bia_lao_do: { dang: 1, ve: bia },
  tuong_nguoi_cheo_do: { dang: 1, ve: tuong },
  cong_bang_cuoi: { dang: 1, ve: cong },
  lan_do_ben_cuoi: { dang: 1, ve: lan },
  den_long_bang_ngoc: { dang: 2, ve: den },
  cau_ngoc_bang_ben: { dang: 1, ve: cau },
};
export const CO_CAO = { so: 6, ve: coCao };
