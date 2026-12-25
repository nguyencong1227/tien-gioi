// Cảnh quan Kiếm Trạch vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): chiến trường nguội ba nghìn năm, xám thép phủ tro, gỉ sắt là màu ấm duy nhất ngoài đèn ải.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/kiem_trach.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: lưỡi kiếm thẳng (`kiem`) ở khắp nơi, nhát chém thẳng tắp trên đá (`chem`), tro nhạt đọng trên gờ (`phuTro`).
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const VIEN = 0x0e1216;
const NEN_TOI = 0x666c70; // bóng tiếp đất: tông tối của mặt cỏ, đặc
const TRO = [0x7c868e, 0xa0aab3, 0xc9d1d8, 0xeef2f4];
const DA = [0x1e2328, 0x3e464e, 0x646c74, 0x8a929a, 0xb0b8be, 0xdce2e6];
const THAN = [0x0e1114, 0x1e2226, 0x343a40, 0x545c64, 0x7e868c];
const THEP = [0x2a3036, 0x5d6670, 0x8f9aa4, 0xccd6de, 0xffffff];
const GI = [0x241c1a, 0x3e322d, 0x5a4a42, 0x78685d, 0xa39384]; // gỉ ngả xám: rừng kiếm không lấn vòng báo đòn
const DEN = [0x0c1014, 0x23292f, 0x3f4850, 0x68727c, 0x9ca6b0];
const GO = [0x1c1a1c, 0x38322f, 0x5a4e46, 0x7e7064, 0xa89a8a];
const VAI = [0x3c1c20, 0x743438, 0xa45c54];
/** Vải quấn chuôi đã bạc màu: dùng cho phần lớn kiếm, để màu đỏ dành cho vòng báo đòn. */
const VAI_MUC = [0x2a2426, 0x50464a, 0x7c6e6c];
const XANH = [0x1a2e3c, 0x32546a, 0x55849c, 0x8fbccf, 0xdcf0f6];
const LA_XANH = [0x202c2a, 0x34463f, 0x4e665a, 0x708a78, 0x9cb49e];
const LA_THEP = [0x1e262c, 0x323e46, 0x4c5a64, 0x6c7c86, 0x96a4ac, 0xc4ced4];
const LA_TOI = [0x101a20, 0x1c2c34, 0x2e444c, 0x466068, 0x68848a, 0x9cb2b4];
const CO = [
  [0x4a535c, 0x68737d, 0x8b96a0, 0xb0bac2, 0xdce4e8],
  [0x54585a, 0x74787a, 0x989c9c, 0xbcc0be, 0xe4e6e2],
  [0x483c34, 0x6a5a4e, 0x8c7a6a, 0xb09e8c, 0xd4c6b4],
];
const DEN_LUA = [0xb06c1c, 0xf0ac3c, 0xffdc80, 0xfffbe0];

/** Bóng tiếp đất bằng đốm đặc so le, chỉ vào chỗ trống. */
function bong(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.5 || (x + y) % 2 === 0) v.px(x, y, NEN_TOI);
    }
}
const vo = (R, hat) => (x, y, s) => tong(R, s * 0.94 + (bam(x, y >> 2, hat) - 0.5) * 0.24);
/** Chép tranh con (đã viền riêng) lên tranh lớn. */
function chep(v, t) {
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) if (t.dac(x, y)) v.px(x, y, t.mau(x, y));
}
function lop(v, ve, { vien = VIEN, sang = 0.6, khuat = 0.8 } = {}) {
  const t = new Tranh(v.w, v.h);
  ve(t);
  t.vien(vien, { sang, khuat });
  chep(v, t);
}
/** Khối hộp phẳng có cạnh sáng trái, cạnh tối phải. */
function hop(v, x0, y0, x1, y1, R, hat = 0) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const l =
        x === x0 || y === y0
          ? 0.86
          : x === x1
            ? 0.22
            : y === y1
              ? 0.34
              : 0.6 + (hat ? (bam(x, y, hat) - 0.5) * 0.18 : 0);
      v.px(x, y, tong(R, l));
    }
}
/** Chân cỏ xám sát vật. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, CO[0][0]);
    v.px(x + 1, y0, CO[0][1]);
    v.px(x, y0 - 1, CO[0][2]);
    v.px(x - 1, y0 - 2, CO[0][3]);
    v.px(x + 2, y0 - 1, CO[1][3]);
    v.px(x + 2, y0, CO[0][0]);
  }
}
/** Tro đọng ở mặt trên: điểm đặc nào phía trên trống thì phủ, thưa theo `ti`. */
function phuTro(v, ti, hat, tu = 0, den = v.h) {
  const G = [];
  for (let x = 0; x < v.w; x++)
    for (let y = Math.max(1, tu); y < den; y++)
      if (v.dac(x, y) && !v.dac(x, y - 1) && bam(x >> 1, y >> 2, hat) < ti) G.push([x, y]);
  for (const [x, y] of G) {
    v.px(x, y, TRO[3]);
    if (v.dac(x, y + 1)) v.px(x, y + 1, TRO[2]);
  }
}
/** Đống tro ở chân vật. */
function dongTro(v, cx, day, r, cao) {
  for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
    const h = Math.round(cao * Math.max(0, 1 - ((x - cx) / r) ** 2));
    for (let y = day - h; y <= day; y++) v.px(x, y, TRO[y === day - h ? 2 : (x + y) % 3 ? 1 : 0]);
  }
}
/**
 * Thanh kiếm từ điểm chạm đất (x0, y0) tới đỉnh (x1, y1): lưỡi, đốc, chuôi quấn vải.
 * `gay` = chỉ còn khúc lưỡi, đầu gãy vát.
 */
function kiem(t, [x0, y0, x1, y1], R, { gay = false, rong = 1.1, vai = VAI_MUC } = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0);
  const [ux, uy] = [(x1 - x0) / L, (y1 - y0) / L];
  const doc = L * 0.7;
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      const [dx, dy] = [x + 0.5 - x0, y + 0.5 - y0];
      const s = dx * ux + dy * uy;
      const q = -dx * uy + dy * ux;
      if (s < 0 || s > L) continue;
      if (gay || s < doc) {
        if (Math.abs(q) > rong || (gay && s > L - 3 + q * 1.4)) continue;
        t.px(x, y, q < -rong * 0.3 ? R[s % 7 < 1.2 ? 4 : 3] : q < rong * 0.36 ? R[2] : R[1]);
      } else if (s < doc + 1.8) {
        if (Math.abs(q) < rong + 2.3) t.px(x, y, q < 0 ? GI[4] : GI[2]);
      } else if (s < L - 1.4) {
        if (Math.abs(q) < 1) t.px(x, y, vai[Math.floor(s) % 2 ? 2 : 1]);
      } else if (Math.abs(q) < 1.3) t.px(x, y, GI[3]);
    }
}
/** Mỗi thanh kiếm một lớp viền riêng để hai lưỡi bắt chéo vẫn tách nhau. */
const camKiem = (v, ds) =>
  ds.forEach(([p, R, o]) => lop(v, (t) => kiem(t, p, R, o), { sang: 0.5, khuat: 0.6 }));

// ------------------------------------------------------------------ CÂY
/** Cây cháy: cột than nứt vảy vuông, ngọn gãy rỗng, mẩu cành cụt. */
function cayChay(m, d) {
  const v = new Tranh(32, 48);
  const R = [
    [0x23282c, 0x444c52, 0x6e777e, 0x98a2a8, 0xc8d0d4],
    THAN,
    [0x241e1c, 0x443a36, 0x685a52, 0x8e7e72, 0xb8aa9c],
  ][m];
  v.khoi(
    [
      [
        [13, 46, 4.4, 14, 5, 2.6],
        [15, 28, 1.8, 24, 18, 1.2],
        [24, 18, 1, 25, 11, 0.6],
        [13, 20, 1.4, 6, 14, 0.8],
        [10, 46.6, 1.6, 4, 47, 0.6],
      ],
      [
        [11, 46, 4, 9, 30, 3],
        [9, 30, 2.8, 17, 9, 1.8],
        [10, 32, 1.6, 2, 22, 0.8],
        [14, 20, 1.4, 27, 22, 0.7],
        [15, 46.6, 1.6, 21, 47, 0.6],
      ],
      [
        [15, 46, 4.6, 15, 30, 3.8],
        [14, 31, 2.6, 7, 6, 1.4],
        [17, 31, 2.6, 24, 12, 1.4],
        [22, 20, 1, 29, 15, 0.6],
        [9, 16, 1, 3, 13, 0.5],
      ],
    ][d],
    (x, y, s) => {
      const nut = (y + (x >> 2) * 3) % 6 === 0 || (x + (y >> 3) * 2) % 5 === 0 ? -0.3 : 0;
      return tong(R, s * 1.02 + nut + (bam(x, y, 11 + m) - 0.5) * 0.14);
    },
    { dinh: 0.7, day: 3.4 },
  );
  v.vien(VIEN);
  // ngọn rỗng
  const [hx, hy] = [
    [14, 4],
    [17, 8],
    [7, 5],
  ][d];
  for (let k = -1; k <= 1; k++) v.px(hx + k, hy, THAN[0]);
  phuTro(v, 0.34, 13 + d, 6, 40);
  dongTro(v, [20, 6, 23][d], 47, 6, 3);
  chanCo(v, [[3], [23], [6]][d], 47);
  bong(v, 14, 46.4, 11, 1.6);
  return v;
}
/** Tùng tro: nón hẹp, mỗi tầng là hàng lá nhọn chúc xuống như mũi kiếm. */
function tung(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? LA_THEP : LA_TOI;
  const nga = [0, 1.6, -1.4][d];
  v.khoi([[15, 47, 2.4, 15 + nga, 30, 1.8]], vo(GO, 21), { dinh: 0.4, day: 2 });
  v.vien(VIEN);
  const T = [
    [
      [40, 11.5, 12],
      [32, 9.6, 12],
      [24, 7.6, 11],
      [16, 5.6, 11],
      [9, 3.4, 9],
    ],
    [
      [39, 9, 9],
      [33, 12, 11],
      [24, 7, 10],
      [17, 8, 9],
      [9, 3.6, 9],
    ],
    [
      [41, 12.6, 14],
      [30, 8, 9],
      [23, 9.6, 10],
      [14, 5, 12],
    ],
  ][d];
  T.forEach(([day, rx, cao], i) =>
    lop(v, (t) => {
      const cx = 15.5 + nga * (1 - day / 47) * 2;
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const a = (x - cx) / rx;
        const y0 = day - cao + Math.abs(a) ** 0.8 * cao * 0.86;
        const y1 = day - ((((x - Math.round(cx)) % 4) + 4) % 4) * 0.9 + Math.abs(a) * 1.4;
        for (let y = Math.round(y0); y <= y1; y++) {
          const k = (y1 - y) / Math.max(3, y1 - y0);
          const kim = (((x - Math.round(cx)) % 4) + 4) % 4 === 2 ? -0.16 : 0;
          t.px(
            x,
            y,
            tong(R, 0.16 + k * 0.62 - a * 0.16 + kim + (bam(x, y >> 1, 23 + i) - 0.5) * 0.18),
          );
        }
      }
    }),
  );
  phuTro(v, 0.3, 25 + d, 2, 38);
  chanCo(v, [8, 19], 47);
  bong(v, 15, 46.4, 11, 1.6);
  return v;
}
/** Bụi kiếm: ba bốn thanh cắm chụm một chỗ. */
function buiKiem(m, d) {
  const v = new Tranh(32, 32);
  const R = [GI, THEP, DEN][m];
  const S = [THEP, DEN, GI][m];
  const g = { gay: true, rong: 1.3 };
  camKiem(
    v,
    [
      [
        [[14, 29, 5, 7], S],
        [[19, 29, 28, 11], R, g],
        [[17, 30, 21, 2], R],
        [[12, 30, 10, 15], R, g],
      ],
      [
        [[17, 29, 27, 6], R],
        [[13, 29, 14, 3], S],
        [[11, 30, 2, 13], R],
        [[20, 30, 23, 19], S, g],
      ],
      [
        [[16, 29, 16, 1], R],
        [[11, 29, 6, 11], S, g],
        [[22, 30, 29, 13], R],
        [[13, 30, 4, 18], R, g],
        [[20, 30, 22, 17], S, g],
      ],
    ][d],
  );
  // ụ đất tro giữ kiếm
  lop(v, (t) => {
    for (let x = 6; x < 27; x++) {
      const h = 3.6 * Math.max(0, 1 - ((x - 16) / 11) ** 2) + bam(x, d, 31);
      for (let y = Math.round(30 - h); y < 31; y++)
        t.px(x, y, tong(DA, 0.7 - (y - 27) * 0.13 - (x - 16) * 0.012));
    }
  });
  phuTro(v, 0.5, 33 + d, 24, 30);
  chanCo(v, [[4, 22], [7], [25, 2]][d], 31);
  bong(v, 16, 30.4, 13, 1.4);
  return v;
}
/** Cổ thụ xuyên kiếm: thân khổng lồ nửa cháy đen nửa bạc, kiếm ghim tứ phía. */
function coThu(m, d) {
  const v = new Tranh(64, 64);
  const [A, B] = m === 0 ? [THAN, GO] : [THAN, [0x3a4046, 0x6a727a, 0x98a2a8, 0xc6ced2, 0xf0f4f4]];
  camKiem(
    v,
    d
      ? [
          [[34, 46, 60, 38], THEP],
          [[28, 40, 4, 44], GI],
        ]
      : [
          [[36, 42, 60, 46], GI],
          [[26, 48, 3, 40], THEP],
        ],
  );
  v.khoi(
    [
      [
        [30, 58, 10, 29, 38, 7.4],
        [27, 40, 5, 14, 20, 2.4],
        [33, 40, 5, 46, 18, 2.4],
        [30, 38, 4, 32, 14, 1.8],
        [44, 24, 1.8, 57, 20, 0.9],
        [17, 27, 1.8, 5, 26, 0.9],
        [22, 60.6, 3, 8, 62.4, 1],
        [38, 60.6, 3, 54, 62.4, 1],
      ],
      [
        [32, 58, 9.4, 35, 42, 7],
        [35, 43, 6.4, 25, 27, 4.4],
        [25, 28, 4, 36, 12, 1.8],
        [24, 28, 2.8, 9, 17, 1.2],
        [39, 40, 3.4, 53, 24, 1.4],
        [32, 20, 1.6, 47, 9, 0.8],
        [25, 60.6, 3, 10, 62.4, 1],
        [40, 60.6, 3, 56, 62.4, 1],
      ],
    ][d],
    (x, y, s) => {
      const moc = 31 + Math.sin(y * 0.4) * 3 + (d ? (y - 40) * -0.06 : 0);
      const R = x > moc ? A : B;
      const ran = Math.sin(x * 1.4 + Math.sin(y * 0.24) * 2.2) > 0.55 ? -0.28 : 0;
      return tong(R, s * 1.02 + ran + (x > moc ? 0.12 : 0) + (bam(x, y >> 3, 41) - 0.5) * 0.14);
    },
    { dinh: 0.7, day: 6 },
  );
  v.vien(VIEN);
  // nửa còn sống giữ vài chùm lá phủ tro
  (d
    ? [
        [9, 18, 8, 6],
        [34, 11, 10, 6.4],
        [22, 14, 8, 5.4],
      ]
    : [
        [6.6, 25, 6, 4.6],
        [14, 17, 10, 7],
        [30, 12, 10, 6.6],
      ]
  ).forEach((c, i) =>
    lop(v, (t) =>
      t.tan([c, [c[0] + 4, c[1] + 2, c[2] * 0.7, c[3] * 0.7]], LA_THEP, {
        hat: 43 + d * 3 + i,
        la: 2,
      }),
    ),
  );
  camKiem(
    v,
    d
      ? [
          [[31, 52, 14, 55], DEN],
          [[37, 50, 48, 34], THEP],
          [[27, 32, 13, 34], THEP, { gay: true }],
        ]
      : [
          [[34, 50, 52, 56], THEP],
          [[29, 45, 17, 52], GI],
          [[31, 36, 38, 22], DEN, { gay: true }],
        ],
  );
  phuTro(v, 0.42, 47 + d, 2, 56);
  // kiếm cắm dưới đất
  camKiem(v, d ? [[[52, 62, 55, 47], GI]] : [[[10, 62, 6, 46], THEP]]);
  chanCo(v, [5, 26, 44], 63);
  bong(v, 32, 61.6, 29, 2.4);
  return v;
}
function cayNon(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? LA_XANH : [GO[0], GO[1], 0x6c5844, 0x90785c, 0xb8a080];
  v.khoi(
    [
      [
        [13, 30, 1.6, 14, 8, 0.8],
        [14, 20, 0.8, 21, 13, 0.5],
        [13, 16, 0.7, 7, 10, 0.4],
      ],
      [
        [12, 30, 1.6, 11, 18, 1.1],
        [11, 18, 0.9, 19, 8, 0.5],
        [11, 20, 0.7, 5, 15, 0.4],
      ],
      [
        [16, 30, 1.6, 14, 20, 1.1],
        [14, 20, 0.9, 9, 9, 0.5],
        [14, 20, 0.9, 23, 12, 0.5],
      ],
    ][d],
    vo(GO, 51 + d),
    { dinh: 0.3, day: 1.8 },
  );
  v.vien(VIEN);
  [
    [
      [7.4, 11, 5, 3.6],
      [21, 14, 5.4, 3.6],
      [14, 7, 6.4, 5],
    ],
    [
      [5.6, 15.4, 4.4, 3.4],
      [19, 9, 8, 6.4],
    ],
    [
      [9, 9.6, 6.6, 5.6],
      [22.6, 13, 6.4, 4.6],
    ],
  ][d].forEach((c, i) => lop(v, (t) => t.tan([c], R, { hat: 53 + d * 3 + i, la: 2 })));
  phuTro(v, 0.16, 55 + d, 2, 20);
  chanCo(v, [[6], [16], [20]][d], 31);
  bong(v, 14, 30.4, 8, 1.4);
  return v;
}
/** Liễu tro: tán vòm, rèm lá rủ thẳng tắp chạm đất. */
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? [DA[1], DA[2], DA[3], DA[4], DA[5]] : LA_XANH;
  v.khoi(
    d
      ? [
          [17, 46, 3, 20, 32, 2.2],
          [20, 33, 2, 13, 13, 1.3],
        ]
      : [
          [13, 46, 3, 16, 30, 2.2],
          [16, 31, 2, 15, 12, 1.3],
        ],
    vo(GO, 61),
    { dinh: 0.5, day: 2.6 },
  );
  v.vien(VIEN);
  for (const lp of [0, 1])
    for (let k = 0; k < 11; k++) {
      const x0 = 2 + k * 2.6 + lp * 1.3;
      const a = (x0 - 15.5) / 14;
      if (lp && Math.abs(a) < 0.24) continue;
      const y0 = 9 + a * a * 8;
      const dai = (lp ? 14 : 22) + bam(k, d, 63 + lp) * 14 - (d ? (k % 3) * 4 : 0);
      for (let i = 0; i < dai && y0 + i < 45; i++) {
        const x = x0 + a * i * 0.08;
        v.px(x, y0 + i, R[Math.min(4, lp + (i > dai - 4 ? 3 : i % 4 === 0 ? 2 : 1))]);
        if (i % 3 !== k % 3) v.px(x + 1, y0 + i, R[lp]);
      }
    }
  lop(v, (t) =>
    t.tan(
      d
        ? [
            [8, 13, 7, 5],
            [23, 11, 8, 6],
            [15, 7, 9, 5.6],
          ]
        : [
            [7.6, 11, 7, 5.6],
            [24, 13, 7, 5],
            [16, 7, 10, 6],
          ],
      [DA[0], ...R],
      { hat: 65 + d, la: 2 },
    ),
  );
  phuTro(v, 0.4, 67 + d, 1, 14);
  chanCo(v, [5, 22], 47);
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}
/** Trúc thân gỉ: đốt rõ, lá như lưỡi dao mỏng. */
function truc(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? GI : LA_TOI.slice(1);
  const ong = d
    ? [
        [7, 46, 3, 9],
        [13, 47, 15, 2],
        [19, 46, 25, 12],
        [23, 47, 29, 22],
      ]
    : [
        [8, 46, 10, 3],
        [14, 47, 20, 8],
        [20, 46, 28, 5],
      ];
  ong.forEach(([x0, y0, x1, y1], i) =>
    lop(v, (t) => {
      for (let y = y1; y <= y0; y++) {
        const x = Math.round(x0 + ((x1 - x0) * (y0 - y)) / (y0 - y1));
        const dot = (y + i * 3) % 8;
        t.px(x, y, R[dot === 0 ? 0 : 4]);
        t.px(x + 1, y, R[dot === 0 ? 1 : dot === 1 ? 4 : 2]);
        t.px(x + 2, y, R[dot === 0 ? 0 : 1]);
      }
    }),
  );
  lop(
    v,
    (t) => {
      ong.forEach(([x0, y0, x1, y1], i) => {
        for (let k = 0; k < 6; k++) {
          const q = 0.4 + k * 0.12;
          const x = x0 + (x1 - x0) * q + 1;
          const y = y0 + (y1 - y0) * q;
          const h = (k + i) % 2 ? 1 : -1;
          for (let j = 0; j < 6; j++) {
            t.px(x + h * (1 + j), y - 1 + j * 0.6, LA_XANH[j < 2 ? 2 : j < 5 ? 3 : 4]);
            if (j < 4) t.px(x + h * (1 + j), y + j * 0.6, LA_XANH[1]);
          }
        }
      });
    },
    { vien: LA_XANH[0] },
  );
  phuTro(v, 0.14, 71, 2, 36);
  chanCo(v, [4, 24], 47);
  bong(v, 15, 46.4, 11, 1.6);
  return v;
}
/** Mai tro: cành đen gấp khúc, vài đoá trắng to đếm được. */
function mai(m, d) {
  const v = new Tranh(32, 32);
  const H = m === 0 ? [TRO[1], TRO[2], TRO[3], 0xffffff] : [DA[2], TRO[0], TRO[1], TRO[2]];
  v.khoi(
    [
      [
        [10, 30, 2.4, 14, 22, 1.8],
        [14, 22, 1.5, 7, 13, 1],
        [7, 13, 0.8, 12, 4, 0.4],
        [13, 22, 1.2, 24, 16, 0.8],
        [24, 16, 0.7, 28, 8, 0.4],
      ],
      [
        [18, 30, 2.4, 14, 21, 1.8],
        [14, 21, 1.5, 21, 12, 1],
        [21, 12, 0.8, 17, 4, 0.4],
        [14, 21, 1, 4, 18, 0.6],
        [21, 13, 0.7, 29, 11, 0.4],
      ],
      [
        [13, 30, 2.4, 17, 23, 1.9],
        [17, 23, 1.4, 25, 20, 0.8],
        [17, 23, 1.4, 13, 11, 0.9],
        [13, 12, 0.7, 5, 9, 0.4],
        [13, 12, 0.7, 20, 4, 0.4],
      ],
    ][d],
    vo(THAN, 81 + d),
    { dinh: 0.3, day: 2 },
  );
  v.vien(VIEN);
  lop(
    v,
    (t) => {
      for (const [x, y] of [
        [
          [6, 13],
          [12, 4],
          [9, 8],
          [24, 15],
          [28, 8],
          [18, 19],
        ],
        [
          [21, 11],
          [17, 4],
          [28, 11],
          [5, 17],
          [10, 20],
          [19, 7],
        ],
        [
          [25, 19],
          [12, 11],
          [5, 9],
          [20, 4],
          [16, 8],
          [14, 16],
        ],
      ][d])
        for (const [a, b, c] of [
          [0, -2, 3],
          [-1, -1, 3],
          [0, -1, 3],
          [1, -1, 2],
          [-2, 0, 3],
          [-1, 0, 2],
          [1, 0, 2],
          [2, 0, 1],
          [-1, 1, 2],
          [0, 1, 1],
          [1, 1, 1],
          [0, 2, 0],
        ])
          t.px(x + a, y + b, H[c]);
    },
    { vien: DA[2], sang: 0.7, khuat: 0.9 },
  );
  for (const [x, y] of [
    [22, 26],
    [26, 29],
    [4, 28],
  ])
    if (!v.dac(x, y)) v.px(x, y, H[3]);
  dongTro(v, 22, 31, 5, 1.6);
  bong(v, 14, 30.4, 10, 1.4);
  return v;
}
/** Linh mộc kiếm khí: tán là các phiến lá hình mũi kiếm toả quanh một lõi sáng. */
function linhMoc(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? XANH : [DA[2], TRO[1], TRO[2], TRO[3], 0xffffff];
  v.khoi(
    d
      ? [
          [18, 46, 3.2, 12, 34, 2.2],
          [12, 34, 2, 17, 20, 1.4],
          [13, 33, 1, 5, 27, 0.5],
        ]
      : [
          [13, 46, 3.2, 19, 35, 2.2],
          [19, 35, 2, 15, 20, 1.4],
          [18, 34, 1, 26, 29, 0.5],
        ],
    vo(THAN, 91),
    { dinh: 0.4, day: 2.8 },
  );
  v.net(
    d
      ? [
          [16, 43],
          [12, 35],
          [16, 25],
        ]
      : [
          [15, 43],
          [19, 35],
          [16, 25],
        ],
    R[3],
  );
  v.vien(VIEN);
  const n = d ? 7 : 8;
  for (const lp of [0, 1])
    lop(
      v,
      (t) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + lp * (Math.PI / n) + d * 0.2;
          const [r0, r1] = lp ? [1, 9.6] : [4, 15 - (i % 2) * (d ? 3.4 : 1.6)];
          for (let r = r0; r <= r1; r += 0.5) {
            const w = Math.min(2.4, (r1 - r) * 0.55, 0.6 + (r - r0) * 0.7);
            for (let q = -w; q <= w; q += 0.5) {
              const x = 15.5 + Math.cos(a) * r - Math.sin(a) * q;
              const y = 16 + (Math.sin(a) * r + Math.cos(a) * q) * 0.94;
              t.px(x, y, R[Math.abs(q) < 0.4 ? 3 + lp : q < 0 ? 1 + lp : lp]);
            }
          }
        }
      },
      { vien: m === 0 ? XANH[0] : DA[1] },
    );
  for (let y = 14; y < 19; y++)
    for (let x = 13; x < 18; x++) if (Math.abs(x - 15) + Math.abs(y - 16) < 3) v.px(x, y, R[4]);
  for (const [x, y] of [
    [3, 34],
    [28, 37],
    [24, 41],
    [6, 40],
  ])
    if (!v.dac(x, y)) {
      v.px(x, y, R[3]);
      v.px(x, y + 1, R[2]);
    }
  chanCo(v, [22], 47);
  bong(v, 15, 46.4, 10, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
/** Cỏ khô: khóm rạp gãy gập, ngọn trĩu tro. */
function co(m, d) {
  const v = o16();
  const D = [
    [
      [6, 14, 3, 5, 0.8, 1],
      [7, 14, 8, 3, 0, 2],
      [8, 14, 13, 7, 1, 1],
      [6, 14, 1, 11, 0.6, 2],
      [9, 14, 14, 12, 0.6, 3],
    ],
    [
      [4, 12, 2, 4, 0, 2],
      [5, 12, 8, 6, 0.8, 1],
      [11, 15, 9, 8, 0, 2],
      [12, 15, 15, 9, 0.6, 1],
      [10, 15, 6, 12, 0.6, 3],
    ],
    [
      [9, 13, 6, 3, 0.8, 1],
      [10, 13, 13, 5, 0.6, 2],
      [8, 13, 3, 8, 0.8, 2],
      [3, 15, 1, 11, 0, 2],
      [11, 14, 15, 11, 0.6, 1],
    ],
  ][d];
  kho(v, D, CO[m]);
  for (const [, , x, y] of D.slice(0, 3)) {
    v.px(x, y, TRO[3]);
    v.px(x + 1, y, TRO[2]);
  }
  return v;
}
function hoaTrang(m, d) {
  const v = o16();
  const H = m === 0 ? [TRO[1], TRO[3], 0xffffff] : [TRO[0], TRO[1], TRO[2]];
  for (const [x, y] of [
    [
      [4, 5],
      [11, 4],
      [8, 10],
    ],
    [
      [6, 4],
      [12, 8],
      [4, 11],
    ],
    [
      [10, 5],
      [4, 7],
      [12, 11],
    ],
  ][d]) {
    v.px(x, y + 2, LA_XANH[1]);
    v.px(x, y + 3, LA_XANH[1]);
    v.px(x - 1, y + 4, LA_XANH[2]);
    v.px(x + 1, y + 3, LA_XANH[2]);
    v.px(x, y + 4, LA_XANH[0]);
    for (const [a, b, c] of [
      [0, -2, 2],
      [-2, 0, 2],
      [2, 0, 1],
      [0, 2, 0],
      [0, -1, 2],
      [-1, 0, 1],
      [1, 0, 1],
      [0, 1, 0],
    ])
      v.px(x + a, y + b, H[c]);
    v.px(x, y, XANH[2]);
  }
  return v;
}
/** Bụi tro: khóm cành cứng như dây thép chĩa tua tủa, ruột tối. */
function buiTro(m, d) {
  const v = o16();
  const R = m === 0 ? THAN : LA_TOI;
  const n = [13, 11, 15][d];
  const cx = [7.5, 6.5, 8.5][d];
  lop(v, (t) => {
    for (const lp of [0, 1])
      for (let i = 0; i < n; i++) {
        const a = ((i + lp * 0.5) / (n - 1) - 0.5) * 2.7;
        const l = (lp ? 6 : 9.6) * (0.74 + bam(i, d, 103 + lp) * 0.36);
        for (let k = 0; k < l; k += 0.5) {
          const x = cx + Math.sin(a) * k * 0.94 + Math.sin(k * 1.1 + i) * 0.5;
          t.px(
            x,
            14 - Math.cos(a) * k,
            R[k > l - 1 ? 4 : k < 2.4 ? 0 : (i + lp) % 3 === 0 ? 3 : 1 + lp],
          );
        }
      }
  });
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? [DA[1], 0x6e7a84, 0x98a8b4, TRO[3]] : [THAN[1], 0x4f5a63, 0x748088, TRO[2]];
  for (const [cx, cy, r, h] of d
    ? [
        [11, 5.6, 3.6, 8],
        [5, 8.6, 3.2, 6],
      ]
    : [
        [5.6, 5.4, 4, 8],
        [11.6, 9.4, 3, 5],
        [8.6, 12.4, 1.8, 2.6],
      ]) {
    for (let y = Math.floor(cy); y < Math.min(16, cy + h); y++) {
      v.px(cx - 0.6, y, TRO[3]);
      v.px(cx + 0.4, y, TRO[1]);
    }
    // mũ chuông nhọn
    for (let y = Math.floor(cy - r); y <= cy + 1; y++) {
      const w = r * Math.min(1, ((y - cy + r + 1) / (r + 1)) ** 0.7);
      for (let x = Math.ceil(cx - w); x < cx + w; x++)
        v.px(x, y, M[y >= cy ? 0 : x < cx - w * 0.3 ? 2 : 1]);
    }
    v.px(cx - 1, cy - r + 1, M[3]);
    v.px(cx - 1.6, cy - 1, M[3]);
  }
  v.vien(VIEN, { sang: 0.65, khuat: 0.8 });
  return v;
}
/** Rêu gỉ: mảng loang như gỉ đồng, có vệt nâu chảy. */
function reu(m, d) {
  const v = o16();
  const R =
    m === 0 ? [0x2c4a40, 0x4c7864, 0x78a48c, GO[2]] : [DA[1], 0x506874, 0x7c96a0, LA_XANH[1]];
  for (const [cx, cy, rx, ry] of [
    [
      [6, 9, 5.4, 4],
      [11.6, 6, 3.6, 3],
      [12, 12, 2.6, 2],
    ],
    [
      [9, 7, 6, 3.6],
      [4, 12, 3.2, 2.4],
    ],
  ][d])
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const q =
          Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry) + (bam(x, y, 111) - 0.5) * 0.4;
        if (q < 1)
          v.px(
            x,
            y,
            R[
              bam(x, y >> 1, 113) < 0.14
                ? 3
                : y > cy + ry * 0.4
                  ? 0
                  : q < 0.5 && (x + y) % 2
                    ? 2
                    : 1
            ],
          );
      }
  return v;
}
function say(m, d) {
  const v = o16();
  const R = m === 0 ? CO[0] : CO[2];
  const D = [
    [
      [4, 15, 3, 1, 0, 2],
      [7, 15, 8, 3, 0, 1],
      [10, 15, 13, 2, 0, 2],
      [5, 15, 1, 8, 0.4, 3],
      [10, 15, 15, 9, 0.4, 3],
    ],
    [
      [5, 15, 6, 0, 0, 1],
      [8, 15, 11, 3, 0, 2],
      [3, 15, 2, 4, 0, 2],
      [9, 15, 14, 8, 0.4, 3],
    ],
  ][d];
  kho(v, D, R);
  for (const [, , x, y] of D.slice(0, 3))
    for (let k = 0; k < 5; k++) {
      v.px(x, y + k, k === 0 ? TRO[3] : GI[k % 2 ? 2 : 1]);
      v.px(x + 1, y + k, k === 0 ? TRO[2] : GI[1]);
    }
  return v;
}
/** Mảnh kiếm vụn: khúc lưỡi, đốc kiếm, mũi giáo nằm rải. */
function manhKiem(m, d) {
  const v = o16();
  const R = [GI, THEP, DEN][m];
  const g = { gay: true, rong: 1.2 };
  camKiem(
    v,
    [
      [
        [[1, 6, 9, 3], R, g],
        [[7, 13, 15, 9], R],
        [[3, 13, 5, 9], THEP, g],
      ],
      [
        [[14, 4, 6, 6], R, g],
        [[2, 14, 13, 11], R],
      ],
      [
        [[2, 3, 7, 9], R, g],
        [[14, 6, 9, 14], R],
        [[13, 1, 9, 4], THEP, g],
      ],
    ][d],
  );
  return v;
}
/** Đất cháy: vệt than loang, mép răng cưa, kẽ nứt nhạt. */
function datChay(m, d) {
  const v = o16();
  const R = m === 0 ? [THAN[1], THAN[2], THAN[3]] : [GO[0], GO[1], GO[2]];
  for (let y = 1; y < 15; y++)
    for (let x = 0; x < 16; x++) {
      const q =
        Math.hypot((x + 0.5 - (d ? 9 : 7)) / 6.8, (y + 0.5 - 8) / (d ? 4.4 : 5.4)) +
        (bam(x >> 1, y >> 1, 121 + d) - 0.5) * 0.5;
      if (q > 1 || (q > 0.8 && (x + y) % 2)) continue;
      v.px(
        x,
        y,
        q > 0.7
          ? R[2]
          : Math.abs(Math.sin(x * 0.7 + y * 0.5 + d) + Math.sin(y * 0.9 - x * 0.3)) < 0.16
            ? TRO[0]
            : R[q < 0.4 ? 0 : 1],
      );
    }
  return v;
}
function xi(m, d) {
  const v = o16();
  const R = m === 0 ? LA_XANH : CO[2];
  for (const [i, n, l] of d
    ? [
        [-1.2, 0.2, 8],
        [-0.4, 0.1, 10],
        [0.5, 0.1, 10],
        [1.2, 0.2, 7],
      ]
    : [
        [-1.4, 0.2, 7],
        [-0.8, 0.2, 9],
        [0, 0, 11],
        [0.8, 0.2, 9],
        [1.4, 0.2, 7],
      ])
    for (let k = 0; k < l; k++) {
      const x = 7.5 + Math.sin(i) * k + n * 0;
      const y = 14 - Math.cos(i) * k + (k * k * Math.abs(i)) / 22;
      v.px(x, y, R[1]);
      if (k > 1 && k % 2 === 0) {
        const w = Math.max(1, (l - k) * 0.34);
        for (let j = 1; j <= w; j++) {
          v.px(x - j, y - j * 0.4, R[3]);
          v.px(x + j, y - j * 0.4, R[2]);
        }
      }
      if (k > l - 2) v.px(x, y, TRO[2]);
    }
  return v;
}
function linhThao(m, d) {
  const v = o16();
  const R = m === 0 ? XANH : [DA[2], TRO[0], TRO[1], TRO[2], 0xffffff];
  lop(
    v,
    (t) => {
      for (const a of d ? [-1.1, -0.4, 0.3, 1] : [-1.3, -0.7, 0, 0.7, 1.3])
        for (let k = 0; k < 10 - Math.abs(a) * 2; k += 0.5) {
          const x = 7.5 + Math.sin(a) * k;
          const y = 14 - Math.cos(a) * k;
          const w = k < 2 ? 0 : k < 7 ? 1 : 0;
          for (let q = -w; q <= w; q++) t.px(x + q, y, R[q === 0 ? 3 : q < 0 ? 2 : 1]);
        }
    },
    { vien: m === 0 ? XANH[0] : DA[1] },
  );
  for (const [x, y] of [
    [7, 11],
    [8, 11],
    [7, 12],
    [2, 3],
    [13, 5],
  ])
    v.px(x, y, R[4]);
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): cỏ thép kín ô, vài khóm cắm chuôi kiếm. */
function coCao(d) {
  const v = o16();
  const R = CO[d % 2];
  if (d > 3) lop(v, (t) => kiem(t, d === 4 ? [8, 15, 11, 0] : [8, 15, 5, 0], d === 4 ? GI : THEP));
  for (let i = 0; i < 15; i++) {
    const x = 0.6 + ((i * 7) % 15) * 1;
    const h = 7 + bam(i, d, 131) * 6;
    const g = 15 - ((x - 7.5) / 7.5) ** 2 * 2;
    kho(
      v,
      [
        [
          x,
          g,
          Math.max(0, Math.min(15, x + (bam(i, d, 133) - 0.5) * 5)),
          g - h,
          (i % 3) - 1,
          1 + (i % 3),
        ],
      ],
      R,
    );
  }
  return v;
}

// Bãi cỏ trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa), màu lạnh của vùng.
const LA_BAI = [LA_XANH[1], LA_XANH[2], LA_XANH[3]];
const BAI_CUC = [
  [TRO[1], TRO[3], 0xffffff, DEN_LUA[1]],
  [VAI[0], VAI[1], VAI[2], DEN_LUA[2]],
];
const BAI_CHUONG = [
  [XANH[1], XANH[2], XANH[3], XANH[4]],
  [0x46405c, 0x6c6488, 0x9890b0, 0xccc6dc],
];
const BAI_LI_TI = [
  [TRO[2], 0xffffff],
  [XANH[2], XANH[3]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Tảng đá thép: viền riêng nên hai tảng chồng nhau vẫn còn khe. */
function da(v, cx, cy, rx, ry, hat, them = {}) {
  lop(v, (t) => khoiDa(t, { cx, cy, rx, ry, hat, R: DA, RR: CO[0], ...them }), {
    sang: 0.72,
    khuat: 0.88,
  });
}
/** Nhát chém thẳng tắp: rãnh đen, mép dưới loé sáng. */
function chem(v, x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5);
  const dung = Math.abs(y1 - y0) > Math.abs(x1 - x0);
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / n);
    const y = Math.round(y0 + ((y1 - y0) * i) / n);
    if (!v.dac(x, y)) continue;
    v.px(x, y, VIEN);
    const [a, b] = dung ? [x + 1, y] : [x, y + 1];
    if (v.dac(a, b)) v.px(a, b, 0xffffff);
  }
}
function daXam(_m, d) {
  const v = o16();
  if (d === 0) da(v, 8, 8.6, 7.4, 6.2, 3, { n: 6 });
  else if (d === 1) {
    da(v, 10.4, 7.4, 5.4, 6.4, 5);
    da(v, 4.4, 11, 4.2, 4, 7);
  } else if (d === 2) da(v, 8, 7.8, 6.4, 7.4, 9, { n: 5 });
  else {
    da(v, 5.4, 9, 5.2, 5.6, 11);
    da(v, 12, 10.6, 3.8, 4.4, 15);
  }
  phuTro(v, 0.5, 141 + d);
  chanCo(v, [[2], [12], [1], [8]][d], 15);
  return v;
}
function daNut(_m, d) {
  const v = o16();
  da(v, 8, 8.4, [7.4, 6.8, 7.4, 7][d], [6.8, 7.2, 5.8, 6.6][d], 21 + d * 2, { n: [7, 6, 8, 5][d] });
  chem(
    v,
    ...[
      [3, 1, 12, 15],
      [13, 2, 3, 13],
      [0, 6, 15, 10],
      [9, 0, 6, 15],
    ][d],
  );
  if (d % 2) chem(v, ...(d === 1 ? [4, 3, 12, 9] : [1, 9, 14, 6]));
  chanCo(v, [[12], [1], [3], [11]][d], 15);
  return v;
}
function cuoi(_m, d) {
  const v = o16();
  [
    [
      [5, 4.6, 3.6, 3],
      [11.6, 7, 3.6, 3.4],
      [5, 11, 4.2, 3.4],
      [12, 13, 2.6, 2],
    ],
    [
      [11, 4.6, 3.8, 3.2],
      [4.4, 7.4, 3.8, 3.4],
      [10, 11.4, 4.4, 3.4],
    ],
    [
      [8, 4.4, 4, 3.2],
      [3.6, 9.6, 3.2, 3],
      [10.8, 10.6, 4.2, 3.8],
    ],
    [
      [4.4, 5.4, 3.8, 3.4],
      [12, 5, 3, 2.8],
      [8.4, 11.4, 5, 3.4],
    ],
  ][d].forEach(([x, y, a, b], i) => da(v, x, y, a, b, 41 + d * 7 + i, { n: 9, vat: 0.3 }));
  phuTro(v, 0.4, 143 + d);
  return v;
}
/** Đá tảng chẻ đôi: một khối, khe chém thẳng, nửa phải trượt xuống. */
function daChe(_m, d) {
  const v = new Tranh(32, 32);
  const T = new Tranh(32, 32);
  khoiDa(T, { cx: 16, cy: 14, rx: 15, ry: 13, hat: 51 + d * 3, R: DA, RR: CO[0], n: 7 + d });
  const [a, b] = [
    [17, -0.34],
    [13, 0.4],
    [19, 0.12],
  ][d];
  for (const nua of [0, 1])
    lop(
      v,
      (t) => {
        for (let y = 0; y < 32; y++)
          for (let x = 0; x < 32; x++) {
            const khe = a + (y - 14) * b;
            const [sx, sy] = nua ? [x - 1, y - 3] : [x + 1, y];
            if (sx < 0 || sx > 31 || sy < 0 || !T.dac(sx, sy) || (nua ? x < khe + 1 : x > khe - 1))
              continue;
            const mep = nua ? x < khe + 2.4 : x > khe - 2.2;
            t.px(x, y, mep ? (nua ? DA[5] : DA[1]) : T.mau(sx, sy));
          }
      },
      { sang: 0.7, khuat: 0.88 },
    );
  phuTro(v, 0.5, 145 + d, 0, 18);
  camKiem(v, [
    d === 1
      ? [[22, 30, 26, 15], GI]
      : d
        ? [[6, 31, 3, 18], THEP]
        : [[12, 31, 9, 19], GI, { gay: true }],
  ]);
  chanCo(v, [[2, 26], [4], [24]][d], 31);
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  for (const [x, y, a, b, h] of [
    [
      [22, 7.6, 9.4, 7, 71],
      [7.6, 9, 7, 5.8, 73],
    ],
    [
      [7, 8, 6.4, 6.8, 75],
      [25.4, 9, 6, 5.6, 77],
      [16.4, 10, 5.4, 5, 79],
    ],
    [
      [13, 7.6, 12, 6.8, 81],
      [27.4, 11, 4, 4, 83],
    ],
  ][d])
    da(v, x, y, a, b, h);
  chem(
    v,
    ...[
      [17, 1, 27, 15],
      [2, 3, 12, 12],
      [3, 12, 24, 3],
    ][d],
  );
  phuTro(v, 0.44, 147 + d);
  chanCo(v, [[1], [20], [22]][d], 15);
  return v;
}
/** Đá dựng: phiến nhọn bị vạt chéo như mũi kiếm. */
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  lop(
    v,
    (t) => {
      for (let y = 1; y < 31; y++) {
        const k = (y - 1) / 29;
        const x0 = d ? 2 + Math.max(0, 9 - y * 0.8) : 3 - k * 1.6;
        const x1 = d ? 12 + k * 2 : Math.min(13, 5 + y * 0.9);
        for (let x = Math.round(x0); x <= x1; x++) {
          const canh = x < x0 + (x1 - x0) * 0.42;
          t.px(
            x,
            y,
            tong(
              DA,
              (canh ? 0.8 : 0.42) -
                k * 0.14 +
                (bam(x >> 1, y >> 2, 91) - 0.5) * 0.2 +
                (y % 9 === 0 ? -0.16 : 0),
            ),
          );
        }
      }
    },
    { sang: 0.72, khuat: 0.88 },
  );
  chem(v, ...(d ? [3, 21, 13, 14] : [2, 13, 13, 20]));
  da(v, d ? 4 : 11.6, 27.6, 4, 3.6, 93 + d);
  phuTro(v, 0.5, 149 + d);
  chanCo(v, [d ? 10 : 1], 31);
  return v;
}
function vach(_m, d) {
  const v = new Tranh(32, 48);
  (d
    ? [
        [8, 4, 7.6],
        [23, 9, 8.6],
        [14, 24, 9.6],
      ]
    : [
        [23, 3, 8],
        [9, 10, 8.6],
        [20, 26, 10],
      ]
  ).forEach(([cx, y0, r], i) =>
    lop(
      v,
      (t) => {
        for (let y = y0; y < 47; y++)
          for (let x = Math.floor(cx - r); x <= cx + r; x++) {
            const a = (x + 0.5 - cx) / r;
            // đỉnh vạt chéo, thớ đá dọc
            if (Math.abs(a) > 1 || y < y0 + (i % 2 ? 1 - a : 1 + a) * 3.4) continue;
            const tho = Math.floor((a + 1) * 2.4 + bam(y >> 3, i, 153) * 0.6);
            t.px(
              x,
              y,
              tong(
                DA,
                [0.84, 0.62, 0.7, 0.4, 0.3][tho] -
                  (y - y0) * 0.005 +
                  (bam(x, y >> 2, 155 + i) - 0.5) * 0.16,
              ),
            );
          }
      },
      { sang: 0.72, khuat: 0.88 },
    ),
  );
  chem(v, ...(d ? [16, 14, 31, 25] : [1, 17, 16, 28]));
  phuTro(v, 0.6, 157 + d, 0, 40);
  camKiem(
    v,
    d
      ? [
          [[25, 46, 29, 29], GI],
          [[5, 46, 2, 36], THEP, { gay: true }],
        ]
      : [
          [[7, 46, 3, 30], THEP],
          [[26, 46, 28, 37], GI, { gay: true }],
        ],
  );
  dongTro(v, 16, 47, 15, 2.6);
  chanCo(v, [2, 19], 47);
  return v;
}
function kiemLe(_m, d) {
  const v = new Tranh(16, 32);
  camKiem(v, [
    [
      [[7.6, 30, 7.6, 2], THEP, { rong: 1.8 }],
      [[8, 30, 10.4, 3], GI, { rong: 1.6 }],
      [[8, 30, 5, 5], DEN, { rong: 2.2 }],
    ][d],
  ]);
  // dải vải mục buộc ở đốc
  const [x, y] = [
    [10, 10],
    [12, 11],
    [8, 12],
  ][d];
  for (let k = 0; k < 7; k++) {
    v.px(x + (k >> 1), y + k, VAI[k % 3 === 0 ? 2 : 1]);
    if (k < 5) v.px(x + 1 + (k >> 1), y + k, VAI[0]);
  }
  dongTro(v, 7.5, 31, 6, 2.6);
  chanCo(v, [d === 1 ? 2 : 11], 31);
  bong(v, 7.5, 30.4, 7, 1.4);
  return v;
}
/** Bia hình lưỡi kiếm vỡ đôi: nửa trên trượt lệch. */
function bia() {
  const v = new Tranh(16, 32);
  const phien = (t, y0, y1, dx) => {
    for (let y = y0; y <= y1; y++) {
      const w = y < 8 ? 1 + (y - 1) * 0.62 : 5.2;
      for (let x = Math.ceil(7.5 - w); x <= 7.5 + w; x++) {
        const a = (x - 7.5) / w;
        t.px(
          x + dx,
          y,
          tong(DA, (a < -0.1 ? 0.78 : a < 0.16 ? 0.96 : 0.44) + (bam(x, y >> 1, 161) - 0.5) * 0.14),
        );
      }
    }
  };
  lop(v, (t) => {
    phien(t, 18, 29, 0);
    for (let x = 0; x < 16; x++) for (let y = 17; y < 18 + (x - 3) * 0.4; y++) t.s.set(x, y, 0, 0);
  });
  lop(v, (t) => {
    phien(t, 1, 19, 2);
    for (let x = 0; x < 16; x++)
      for (let y = Math.ceil(15 + (x - 5) * 0.4); y < 21; y++) t.s.set(x, y, 0, 0);
  });
  lop(v, (t) => hop(t, 0, 27, 15, 30, DA, 163));
  // nét khắc mòn, không thành chữ
  for (const [x, y, l] of [
    [6, 10, 3],
    [6, 13, 2],
    [4, 22, 3],
    [4, 25, 2],
  ])
    for (let k = 0; k < l; k++) v.px(x + k, y, DA[1]);
  phuTro(v, 0.6, 165);
  chanCo(v, [1, 11], 31);
  return v;
}
/** Tường ải sụp: gạch đá lớn, mặt vỡ bậc thang, gạch rơi dưới chân. */
function tuongSup() {
  const v = new Tranh(32, 32);
  const cao = [3, 3, 5, 5, 10, 14, 19, 24];
  lop(v, (t) => {
    for (let y = 2; y < 30; y++)
      for (let x = 1; x < 31; x++) {
        const hang = Math.floor(y / 5);
        const cot = Math.floor((x + (hang % 2) * 4) / 8);
        if (y < cao[Math.min(7, x >> 2)] + bam(cot, hang, 171) * 1.6) continue;
        const [bx, by] = [(x + (hang % 2) * 4) % 8, y % 5];
        t.px(
          x,
          y,
          bx === 0 || by === 0
            ? DA[1]
            : tong(
                DA,
                0.6 +
                  (by === 1 ? 0.18 : 0) -
                  (bx > 6 ? 0.16 : 0) +
                  (bam(cot, hang, 173) - 0.5) * 0.26 -
                  x * 0.006,
              ),
        );
      }
  });
  // lỗ châu mai
  for (let y = 11; y < 18; y++) for (let x = 7; x < 10; x++) v.px(x, y, x === 9 ? DA[4] : THAN[0]);
  da(v, 26, 27, 4.6, 3.8, 175);
  da(v, 19, 28.6, 3, 2.4, 177);
  phuTro(v, 0.7, 179, 0, 28);
  camKiem(v, [[[28, 30, 30, 15], GI]]);
  chanCo(v, [2, 13], 31);
  return v;
}
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [3, 22])
    lop(v, (t) => {
      hop(t, x, 7, x + 6, 30, DA, 181 + x);
      for (const y of [13, 19, 25]) for (let k = 0; k < 7; k++) t.px(x + k, y, DA[1]);
      hop(t, x - 1, 27, x + 7, 30, DA, 183);
    });
  lop(v, (t) => {
    hop(t, 0, 4, 31, 8, DA, 185);
    for (const x of [8, 16, 24]) for (let y = 4; y < 9; y++) t.px(x, y, DA[1]);
  });
  // khiên sắt giữa xà
  lop(v, (t) => {
    for (let y = 1; y < 12; y++) {
      const w = y < 6 ? 4 : 4 - (y - 5) * 0.62;
      for (let x = Math.ceil(15.5 - w); x <= 15.5 + w; x++)
        t.px(x, y, x < 15 ? GI[3] : x < 17 ? THEP[3] : GI[1]);
    }
  });
  phuTro(v, 0.6, 187, 0, 10);
  // hai thanh kiếm gãy dựng chéo tựa trụ
  camKiem(v, [
    [[11, 31, 2, 12], THEP],
    [[20, 31, 29, 12], GI],
  ]);
  chanCo(v, [0, 14, 28], 31);
  return v;
}
/** Lán canh: mái da xám dốc một phía, trong có đèn, giáo và khiên dựng bên. */
function lan() {
  const v = new Tranh(32, 32);
  lop(v, (t) => {
    hop(t, 5, 15, 26, 30, [THAN[0], THAN[1], GO[1], GO[2]], 191);
    for (const x of [4, 26]) hop(t, x, 12, x + 1, 30, GO);
  });
  // ruột lán sáng đèn
  for (let y = 19; y < 30; y++)
    for (let x = 11; x < 21; x++) {
      const q = Math.hypot(x - 15.5, (y - 22) * 0.8);
      v.px(x, y, q < 1.4 ? DEN_LUA[3] : q < 2.6 ? DEN_LUA[1] : q < 5 ? DEN_LUA[0] : GI[1]);
    }
  lop(v, (t) => {
    for (let y = 4; y < 18; y++) {
      const k = (y - 4) / 13;
      for (let x = Math.round(9 - k * 8); x <= 22 + k * 8; x++) {
        const o = Math.floor((x - 16) / (2.4 + k * 2.2));
        const via = y > 15 && (x + 20) % 4 === 0;
        if (y === 17 && (x + 20) % 4 > 1) continue;
        t.px(
          x,
          y,
          tong(
            DA,
            via
              ? 0.2
              : 0.72 -
                  k * 0.24 +
                  (o % 2 ? 0.1 : -0.06) -
                  (x - 16) * 0.01 +
                  (bam(x, y, 193) - 0.5) * 0.12,
          ),
        );
      }
    }
  });
  phuTro(v, 0.5, 195, 0, 10);
  // giáo dựng vách
  lop(v, (t) => {
    for (const [x, y0] of [
      [28, 3],
      [2, 6],
    ]) {
      for (let y = y0 + 4; y < 31; y++) t.px(x, y, GO[3]);
      for (let k = 0; k < 4; k++)
        for (let j = -(k >> 1); j <= k >> 1; j++) t.px(x + j, y0 + k, THEP[j < 0 ? 4 : 3]);
      t.px(x, y0 + 5, VAI[1]);
      t.px(x + 1, y0 + 6, VAI[2]);
    }
  });
  chanCo(v, [6, 23], 31);
  return v;
}
function den() {
  const v = new Tranh(16, 32);
  lop(v, (t) => {
    hop(t, 6, 17, 9, 28, DA);
    hop(t, 3, 27, 12, 30, DA, 201);
    hop(t, 3, 15, 12, 17, DA, 203);
  });
  lop(v, (t) => {
    hop(t, 4, 9, 11, 14, DA);
    for (let y = 10; y < 14; y++)
      for (let x = 5; x < 11; x++)
        t.px(x, y, DEN_LUA[x === 7 || x === 8 ? (y > 10 ? 3 : 2) : y === 10 ? 1 : 2]);
    for (let y = 10; y < 14; y++) t.px(6, y, DEN_LUA[1]);
  });
  lop(v, (t) => {
    for (let y = 3; y < 9; y++) {
      const w = 1 + (y - 3) * 1.25;
      for (let x = Math.ceil(7.5 - w); x <= 7.5 + w; x++)
        if (x >= 0 && x < 16) t.px(x, y, tong(DA, 0.76 - ((x - 7.5) / w) * 0.34));
    }
  });
  phuTro(v, 0.5, 205, 0, 9);
  chanCo(v, [0, 12], 31);
  return v;
}
/** Khôi binh đá cụt tay: mũ sắt nhọn, vai giáp, chống kiếm một tay. */
const KHOI_BINH = [
  "......44........",
  "......43........",
  ".....5443.......",
  "....554433......",
  "....544333......",
  "....511113......",
  "....544332......",
  ".....5433.......",
  "..5554443333....",
  ".554544333333...",
  ".5445444333233..",
  ".441.5444331133.",
  ".43..5444332.22.",
  "..1..5543332....",
  ".....1111111....",
  "....55444332....",
  "....54543322....",
  "...555443332....",
  "...544143322....",
  "...5441.3322....",
  "...544..3322....",
  "...544..3332....",
  "..5544..33332...",
];
function tuong() {
  const v = new Tranh(16, 32);
  lop(v, (t) => hop(t, 0, 26, 15, 30, DA, 211));
  lop(
    v,
    (t) =>
      KHOI_BINH.forEach((h, y) =>
        [...h].forEach((c, x) => {
          if (c !== ".") t.px(x, y + 3, DA[Number(c)]);
        }),
      ),
    { sang: 0.7, khuat: 0.88 },
  );
  camKiem(v, [[[13, 27, 13, 9], GI]]);
  phuTro(v, 0.5, 213, 0, 28);
  chanCo(v, [1], 31);
  return v;
}
function cau() {
  const v = new Tranh(32, 16);
  lop(v, (t) => {
    for (let k = 0; k < 8; k++) {
      if (k === 5) continue; // tấm ván đã rơi
      const lech = Math.round((bam(k, 1, 221) - 0.5) * 3);
      hop(t, k * 4, 4 + lech, k * 4 + 3, 12 + lech, GO, 223 + k);
    }
  });
  for (const y of [5, 11])
    for (let x = 0; x < 32; x++) if (x < 20 || x > 23) v.px(x, y, x % 4 === 3 ? GO[0] : GO[4]);
  for (const x of [1, 29]) lop(v, (t) => hop(t, x, 1, x + 1, 13, GO));
  phuTro(v, 0.5, 225);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  cay_chay_xam_tro: { dang: 3, ve: cayChay },
  tung_tro_thep: { dang: 3, ve: tung },
  bui_kiem_cam_nghieng: { dang: 3, ve: buiKiem },
  co_thu_xuyen_kiem: { dang: 2, ve: coThu },
  cay_non_song_sot: { dang: 3, ve: cayNon },
  lieu_tro_ben_ho: { dang: 2, ve: lieu },
  truc_than_gi: { dang: 2, ve: truc },
  mai_tro_le_loi: { dang: 3, ve: mai },
  linh_moc_kiem_khi: { dang: 2, ve: linhMoc },
  co_kho_phu_tro: { dang: 3, ve: co },
  hoa_trang_bai_kiem: { dang: 3, ve: hoaTrang },
  bui_tro_thep_sam: { dang: 3, ve: buiTro },
  nam_tro_xam: { dang: 2, ve: nam },
  reu_gi_bam_da: { dang: 2, ve: reu },
  say_thep_bo_ho: { dang: 2, ve: say },
  manh_kiem_vun: { dang: 3, ve: manhKiem },
  mang_dat_chay_xam: { dang: 2, ve: datChay },
  xi_phu_tro: { dang: 2, ve: xi },
  linh_thao_anh_thep: { dang: 2, ve: linhThao },
  cuc_chuong_tro: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_thep: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[1], [TRO[2], 0xffffff], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_xam_thep: { dang: 4, ve: daXam },
  da_nut_vet_kiem: { dang: 4, ve: daNut },
  cuoi_xam_tro: { dang: 4, ve: cuoi },
  da_tang_chem_doi: { dang: 3, ve: daChe },
  da_dai_vet_chem: { dang: 3, ve: daDai },
  da_dung_vat_cheo: { dang: 2, ve: daDung },
  vach_da_xam: { dang: 2, ve: vach },
  kiem_cam_le_loi: { dang: 3, ve: kiemLe },
  bia_kiem_vo: { dang: 1, ve: bia },
  tuong_ai_sup: { dang: 1, ve: tuongSup },
  cong_ai_kiem_gay: { dang: 1, ve: cong },
  lan_canh_ai: { dang: 1, ve: lan },
  den_da_tieu_phong: { dang: 1, ve: den },
  tuong_khoi_binh_cut: { dang: 1, ve: tuong },
  cau_go_muc: { dang: 1, ve: cau },
};
export const CO_CAO = { so: 6, ve: coCao };
