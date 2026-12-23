// Cảnh quan Hồ Lâm Hải, bản Opus 5.6: 3 cây + hoa / nấm / đá. Cùng id, cỡ ô, neo chân giữa đáy như tờ đang có.
import { bam, tong, Tranh, tron } from "./net.mjs";

const GO = [0x24161a, 0x40282a, 0x64423a, 0x8a6048, 0xb48a62];
const REU = [0x18261e, 0x26402a, 0x3c5e34, 0x5c8240, 0x86a850, 0xb4cc6c];
const dau = (v) => v.s;

/** Vỏ cây: tông theo sáng + thớ dọc. */
const vo = (R, hat) => (x, y, s) => tong(R, s * 0.92 + (bam(x, y >> 2, hat) - 0.5) * 0.22);

function phongDo() {
  const v = new Tranh(32, 48);
  const R = [0x3e1020, 0x7a1c20, 0xb23422, 0xdc5a26, 0xf4893a, 0xffc478, 0xfff0d0];
  v.khoi(
    [
      [15.5, 46, 2.6, 16, 38, 1.8],
      [16, 38, 1.8, 14.5, 26, 1.3],
      [15.6, 34, 1.2, 21.5, 26, 0.8],
      [15, 32, 1, 9.5, 26, 0.7],
      [14, 46.4, 1.2, 10.5, 47, 0.6],
      [17, 46.4, 1.2, 21, 47, 0.6],
    ],
    vo(GO, 3),
    { dinh: 0.5, day: 2.4 },
  );
  // tán dựng thuôn như đuôi cáo: rộng ở giữa, ngọn vuốt nghiêng, đầu ngọn trắng kem
  const LAP = [
    [
      [0, 0],
      [1, 0],
      [2, -1],
      [1, 1, 1],
    ],
    [
      [0, 0],
      [1, -1],
      [0, 1, 1],
    ],
    [
      [0, 0],
      [1, 0],
      [-1, 1, 1],
    ],
  ];
  v.tan(
    [
      [22, 26, 7, 5],
      [8.5, 25, 6.5, 5],
    ],
    R.slice(0, 5),
    { hat: 11, dauLa: LAP, sangThem: -0.1 },
  );
  v.tan(
    [
      [15.5, 21, 10.5, 8],
      [11.5, 14.5, 7.5, 6.5],
      [20, 15, 7, 6.5],
    ],
    R.slice(0, 6),
    { hat: 5, dauLa: LAP },
  );
  v.tan([[16, 9, 6, 5.5]], R.slice(1, 7), { hat: 8, dauLa: LAP });
  v.tan([[18.8, 4.2, 2.6, 2.8]], R.slice(3), { hat: 2, dauLa: LAP, sangThem: 0.2 });
  v.vien(0x1c0a14);
  for (const [x, y] of [
    [4, 36],
    [27, 39],
    [24, 33],
  ]) {
    v.px(x, y, R[3]);
    v.px(x + 1, y, R[4]);
  }
  v.bong(16, 46.5, 9, 1.6);
  return dau(v);
}

function treCao() {
  const v = new Tranh(32, 48);
  const T = [0x1c2c1c, 0x34502a, 0x54783a, 0x7ea24a, 0xb2ca6c, 0xe2eca4];
  const la = (x, y, dai, huong, doc, bac) => {
    // lá tre: nét thuôn 1-2 điểm, gân sáng
    for (let i = 0; i < dai; i++) {
      const xx = x + huong * i;
      const yy = y + i * doc + (i * i) / (dai * 5);
      v.px(xx, yy, T[Math.min(5, bac + (i < dai * 0.6 ? 1 : 0))]);
      if (i > 0 && i < dai - 2) v.px(xx, yy + 1, T[bac]);
    }
  };
  // thân mảnh (2-3 điểm), ngọn uốn cong vuốt nhọn và ngả ra ngoài
  const than = [
    [24, 47, 29, 11, 0, 0.8],
    [8, 46, 3, 14, 0, 0.8],
    [18.5, 47, 21, 4, 1, 1.2],
    [12.5, 47, 9, 5, 1, 1.4],
  ];
  const ngon = [];
  than.forEach(([x0, y0, x1, y1, sang, r], i) => {
    for (let y = y0; y >= y1; y--) {
      const t = (y0 - y) / (y0 - y1);
      const cx = x0 + (x1 - x0) * t * t;
      const dot = (y + i * 3) % 7;
      const rr = t > 0.82 ? 0 : r;
      for (let k = -Math.round(rr); k <= Math.floor(rr); k++) {
        const b = 2 + sang + (k < 0 ? 1 : k > 0 ? -1 : 0) + (dot === 0 ? 1 : dot === 1 ? -1 : 0);
        v.px(cx + k, y, T[Math.max(0, Math.min(5, b))]);
      }
      if (t > 0.5 && dot === 1) ngon.push([cx, y, i, t]);
    }
    ngon.push([x1, y1 + 1, i, 1]);
  });
  v.vien(0x101c14, { sang: 0.7 });
  // chùm lá ở từng đốt nửa trên: thân xa tối trước, thân gần sáng sau
  ngon.sort((p, q) => p[2] - q[2] || q[1] - p[1]);
  for (const [x, y, i, t] of ngon) {
    const b = (i < 2 ? 1 : 2) + (t > 0.75 ? 1 : 0);
    const h = bam(Math.round(x), Math.round(y), i) > 0.5 ? 1 : -1;
    la(x + h, y, 7, h, 0.42, b);
    la(x - h, y + 1, 6, -h, 0.55, Math.max(0, b - 1));
    la(x + h, y - 1, 5, h, -0.25, b);
    if (t > 0.6) la(x, y, 5, -h, 1, Math.max(0, b - 1));
  }
  for (const [x, y] of [
    [4, 47],
    [6, 46],
    [15, 46],
    [16, 47],
    [21, 46],
    [27, 47],
    [28, 46],
  ]) {
    v.px(x, y, T[3]);
    v.px(x, y - 1, T[4]);
  }
  v.bong(16, 46.6, 12, 1.5);
  return dau(v);
}

function coThu() {
  const v = new Tranh(64, 64);
  const thanCay = [
    [31, 58, 7, 30, 46, 5.2],
    [30, 46, 5.2, 34, 34, 4.4],
    [33, 38, 3.2, 47, 27, 2],
    [31, 42, 3, 17, 30, 1.9],
    [28, 58, 4, 17, 62, 1.2],
    [34, 58, 4, 47, 62, 1.2],
    [31, 59, 4, 30, 63, 1.6],
    [25, 57, 2.4, 12, 60, 0.7],
    [38, 57, 2.4, 52, 59.6, 0.7],
  ];
  // tán sau
  v.tan(
    [
      [13, 26, 11, 8.5],
      [51, 25, 11, 8.5],
      [32, 26, 15, 9],
    ],
    REU.slice(0, 4),
    { hat: 21, la: 2.8, sangThem: -0.08 },
  );
  v.khoi(
    thanCay,
    (x, y, s) => {
      const tho = Math.sin(x * 1.5 + Math.sin(y * 0.28) * 2.4) * 0.09;
      // rêu phủ sườn sáng, loang theo nhiễu mềm
      const reu = Math.sin(x * 0.7 + y * 0.35) + Math.sin(x * 0.31 - y * 0.6 + 2);
      if (s > 0.55 && reu > 0.55) return tong(REU, s * 0.85 + tho);
      return tong(GO, s * 0.95 + tho);
    },
    { dinh: 0.9, day: 5 },
  );
  // hốc cây hình mắt cáo, có ánh hổ phách
  v.da(
    [
      [27, 51],
      [30, 46.5],
      [34, 47],
      [36, 51],
      [33.5, 55],
      [29, 55],
    ],
    0x140c10,
  );
  v.da(
    [
      [29.4, 53],
      [31, 49.4],
      [33.4, 50],
      [34, 53],
      [31.6, 54.6],
    ],
    0x6a2c12,
  );
  v.px(30, 52, 0xffc04a);
  v.px(33, 52, 0xffc04a);
  v.vien(0x120c10);
  // tán trước nhiều tầng, chừa khe thấy cành
  v.tan(
    [
      [9, 21, 8.5, 6],
      [55, 20, 8.5, 6],
      [21, 24, 9, 5.5],
      [44, 23, 9, 5.5],
      [20, 14, 11, 7.5],
      [44, 13, 11, 7.5],
      [32, 17, 10, 6],
      [32, 8.5, 12, 7],
    ],
    REU,
    { hat: 31, la: 2.6, sangThem: 0.07 },
  );
  // dây rêu rủ + quả hổ phách
  for (const [x, y, d] of [
    [6, 26, 6],
    [14, 28, 8],
    [22, 29, 5],
    [41, 28, 6],
    [50, 28, 9],
    [58, 25, 6],
  ]) {
    for (let i = 0; i < d; i++) v.px(x + (i > d / 2 ? 1 : 0), y + i, i % 3 ? REU[2] : REU[4]);
    if (d > 5) {
      v.px(x + 1, y + d, 0xf08a24);
      v.px(x + 1, y + d + 1, 0xffd070);
      v.phu(x, y + d + 1, 0xffb040, 0.35);
      v.phu(x + 2, y + d + 1, 0xffb040, 0.35);
    }
  }
  v.vien(0x101a16, { sang: 0.66 });
  v.bong(32, 61.5, 24, 2.4);
  return dau(v);
}

function hoaDuoiCao() {
  const v = new Tranh(16, 16);
  const C = [0x9a3418, 0xd85a20, 0xf58c34, 0xffbc66, 0xfff2d4];
  const L = [0x2c4c22, 0x4a7a30, 0x7aac44];
  // bông dài cong như đuôi cáo vắt ngang: gốc mảnh, giữa xù, chóp kem; lông xù thò hai mép
  const bong = (P, r0) => {
    const [a, b, c] = P;
    const N = 22;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0];
      const y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1];
      const r = Math.sin(Math.PI * (0.1 + t * 0.8)) * r0;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const ch = t > 0.72 ? 4 : t > 0.35 ? 3 : 2;
          v.px(
            x + dx,
            y + dy,
            C[Math.max(0, ch - (dx + dy > 0 ? 1 : 0) - (dy > 0 && dx > 0 ? 1 : 0))],
          );
        }
      if (i % 6 === 3) v.px(x - r - 0.6, y - 0.6, C[t > 0.6 ? 4 : 2]);
    }
  };
  v.net(
    [
      [7, 15],
      [6, 11],
      [4, 8],
    ],
    L[1],
  );
  v.net(
    [
      [9, 15],
      [10, 12],
      [12, 9],
    ],
    L[1],
  );
  v.net(
    [
      [8, 15],
      [8, 7],
    ],
    L[2],
  );
  bong(
    [
      [4.4, 9.4],
      [2.6, 5],
      [0.9, 7],
    ],
    1.7,
  );
  bong(
    [
      [12, 10.4],
      [12.4, 5.6],
      [15, 7.4],
    ],
    1.7,
  );
  bong(
    [
      [8, 8.4],
      [6.6, 2.4],
      [10.6, 1.4],
    ],
    2.1,
  );
  v.vien(0x3a1610, { sang: 0.6, khuat: 0.78 });
  // lá gốc vẽ sau viền cho sạch
  for (const [x0, y0, x1, y1, c] of [
    [7, 15, 3, 12, 1],
    [9, 15, 13, 12, 1],
    [8, 15, 5, 14, 2],
    [8, 15, 11, 14, 2],
  ])
    v.net(
      [
        [x0, y0],
        [x1, y1],
      ],
      L[c],
    );
  return dau(v);
}

function namCam() {
  const v = new Tranh(16, 16);
  const M = [0x6e1e14, 0xb03a1a, 0xe2661e, 0xf99a3c, 0xffd488];
  const T = [0x8a6a54, 0xc8a888, 0xf0dcbc];
  const nam = (cx, cy, r, chan, ng) => {
    v.khoi(
      [[cx, cy + 1, r * 0.3, cx + ng, cy + chan, r * 0.36]],
      (x, y, s) => tong(T, y < cy + 2 ? 0.1 : s),
      { dinh: 0.4, day: 1.6 },
    );
    // mũ nấm: nửa elip, vành dưới tối
    for (let y = Math.floor(cy - r); y <= cy + 1; y++)
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const nx = (x + 0.5 - cx) / (r + 0.5);
        const ny = (y + 0.5 - cy - 1) / (r + 0.6);
        if (nx * nx + ny * ny > 1 || ny > 0) continue;
        v.px(x, y, y >= cy ? M[1] : tong(M, 0.5 - nx * 0.34 - ny * 0.42 - 0.1));
      }
  };
  nam(12, 9, 2.6, 5, 0.3);
  nam(3.4, 11, 2, 3.4, -0.2);
  nam(7.4, 6, 4, 8.4, 0);
  for (const [x, y] of [
    [6, 4],
    [9, 5],
    [5, 6],
    [12, 8],
    [3, 10],
  ])
    v.px(x, y, 0xfff4dc);
  v.vien(0x2a1210);
  for (const [x, y] of [
    [1, 15],
    [2, 14],
    [10, 15],
    [14, 15],
    [14, 14],
  ])
    v.px(x, y, 0x4c7830);
  v.bong(8, 15, 6.5, 1.2);
  return dau(v);
}

function daHoPhach() {
  const v = new Tranh(16, 16);
  const D = [0x2c2a30, 0x4a4848, 0x6e6c62, 0x96947e, 0xc2c0a2];
  // khối đá ba mặt phẳng: đỉnh sáng, trái vừa, phải tối
  const dinh = [
    [3, 6],
    [7, 2.6],
    [11.5, 3.4],
    [13, 6.6],
    [8.6, 8.4],
  ];
  v.da(
    [
      [1.4, 11],
      [3, 6],
      [8.6, 8.4],
      [8, 15],
      [2.6, 14.6],
    ],
    (x, y) => D[2 + (bam(x >> 1, y >> 1, 4) > 0.75 ? 1 : 0)],
  );
  v.da(
    [
      [8.6, 8.4],
      [13, 6.6],
      [14.8, 11],
      [13.4, 14.6],
      [8, 15],
    ],
    (x, y) => D[1 - (y > 12 ? 1 : 0) + (bam(x >> 1, y >> 1, 6) > 0.85 ? 1 : 0)],
  );
  v.da(dinh, (x, y) => (x + y < 10 ? D[4] : D[3]));
  v.vien(0x141218);
  // mạch hổ phách nứt: lõi sáng, mép cam, quầng ấm trên đá
  const nut = [
    [7, 3],
    [8, 5],
    [6.6, 7.4],
    [8, 9.6],
    [6.4, 12],
    [7, 14],
  ];
  const nhanh = [
    [8, 9.6],
    [10.6, 10.6],
    [11.6, 12.6],
  ];
  const quang = new Tranh(16, 16);
  quang.net(nut, 1);
  quang.net(nhanh, 1);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      if (!v.dac(x, y) || quang.dac(x, y)) continue;
      const ke = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([a, b]) => quang.dac(x + a, y + b));
      if (ke) v.px(x, y, tron(v.mau(x, y), 0xd8701c, 0.62));
    }
  v.net(nhanh, 0xffa834);
  v.net(nut, (i) => (i === 0 || i === 4 ? 0xffb040 : 0xffe48c));
  v.px(2, 14, 0x5c8240);
  v.px(3, 14, 0x86a850);
  v.px(3, 13, 0x5c8240);
  v.bong(8.4, 15, 7, 1.1);
  return dau(v);
}

export const CANH = [
  { id: "ho_lam_hai.cay.phong_do_long_cao#0", ve: phongDo },
  { id: "ho_lam_hai.cay.tre_cao_rung_mi#0", ve: treCao },
  { id: "ho_lam_hai.cay.co_thu_ho_ly_reu_phu#0", ve: coThu },
  { id: "ho_lam_hai.tham.hoa_cam_duoi_cao#0", ve: hoaDuoiCao },
  { id: "ho_lam_hai.tham.nam_cam_duoi_tan#0", ve: namCam },
  { id: "ho_lam_hai.canh.da_ho_phach_nut#0", ve: daHoPhach },
];
