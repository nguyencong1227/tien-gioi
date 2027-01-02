// Cảnh quan U Hùng Lĩnh vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, #2714): sơn mạch tuyết của Hùng tộc. Cách làm như `ho-lam-hai.mjs`:
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/u_hung_linh.md; mọi điểm ảnh đặc hẳn.
// Tuyết là một BƯỚC VẼ riêng (`phuTuyet`: đọng trên mặt ngửa của từng lớp cành / tảng đá), không phải đổi màu cả khối.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh, trongBai, tron } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const TUYET = [0x7f97ac, 0xa9bfcf, 0xcfdfe8, 0xe9f2f7, 0xffffff];
const DA = [0x23272f, 0x3c434e, 0x5a636e, 0x7d8791, 0xa3acb3, 0xc8d0d4];
const DA_AM = [0x2a282e, 0x464349, 0x676462, 0x8a867f, 0xadaa9f, 0xd0ccc0];
const DA_XANH = [0x1c2834, 0x304452, 0x4a6474, 0x6c8898, 0x94aeba, 0xc2d6dc];
const GO = [0x1e181c, 0x352a2c, 0x54443f, 0x786458, 0xa08c78];
const REU = [0x24342e, 0x3a5044, 0x577060, 0x7d967a, 0xa9bc98, 0xd4e0c4];
const LINH = [0x1d5568, 0x2f93ac, 0x74d8e0, 0xdcfff8];
const NEN_TOI = 0x5f7268; // bóng tiếp đất trên cỏ phủ giá
const VIEN = 0x10151d;

const o16 = () => new Tranh(16, 16);

/** Bóng tiếp đất bằng đốm ĐẶC so le, chỉ vào chỗ trống. */
export function bong(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.55 || (x + y) % 2 === 0) v.px(x, y, NEN_TOI);
    }
}
export const vo =
  (R, hat, gia = 0) =>
  (x, y, s) => {
    const n = (bam(x, y >> 2, hat) - 0.5) * 0.24;
    if (gia && s > 0.5 && bam(x >> 1, y >> 1, hat + 7) < gia) return TUYET[s > 0.75 ? 3 : 2];
    return tong(R, s * 0.92 + n);
  };
/** Tuyết đọng trên mặt ngửa: điểm đặc có chỗ trống ngay trên trong tầm `day` điểm; `ti` = phần bề mặt có tuyết. */
export function phuTuyet(v, { day = 2, ti = 0.85, hat = 1 } = {}) {
  const ds = [];
  for (let x = 0; x < v.w; x++) {
    const sau = 1 + Math.floor(bam(x >> 1, hat, 3) * day);
    for (let y = 0; y < v.h; y++) {
      if (!v.dac(x, y)) continue;
      let k = 1;
      while (k <= sau && v.dac(x, y - k)) k++;
      if (k > sau || bam(x >> 2, y >> 2, hat + 11) > ti) continue;
      ds.push([x, y, TUYET[k === 1 ? 4 : k === 2 ? 3 : 2]]);
    }
  }
  for (const [x, y, c] of ds) v.px(x, y, c);
}
/** Vẽ một PHẦN lên mặt riêng (có tuyết + viền riêng) rồi đè lên `v`: cành trên đè cành dưới mà vẫn tách lớp. */
export function phan(v, ve, { tuyet = null, vien = VIEN, sang = 0.6 } = {}) {
  const t = new Tranh(v.w, v.h);
  ve(t);
  if (tuyet) phuTuyet(t, tuyet);
  if (vien !== null) t.vien(vien, { sang, khuat: 0.84 });
  for (let y = 0; y < v.h; y++)
    for (let x = 0; x < v.w; x++) if (t.dac(x, y)) v.px(x, y, t.mau(x, y));
}
/** Tuyết chân đá thấp: vài đốm rời `[x, rộng]`, giữa hai đốm hở chân đá tối (gờ liền thành một vạch sáng ngang cả ô). */
function domTuyet(v, ds, y0) {
  for (const [x, n] of ds) {
    for (let a = 0; a < n; a++) v.px(x + a, y0, TUYET[a === 0 || a === n - 1 ? 1 : 2]);
    if (n > 2) v.px(x + 1, y0 - 1, TUYET[3]);
  }
}
/** Gờ tuyết ôm chân vật + vài ngọn cỏ giá. */
function chanTuyet(v, ds, y0, coCo = true) {
  for (const x of ds) {
    // gờ dẹt, dài ngắn khác nhau theo chỗ đứng: đều nhau thì thành hàng chấm bi
    const n = 4 + Math.floor(bam(x, y0, 5) * 4);
    for (let a = 0; a < n; a++) {
      v.px(x + a - 1, y0, TUYET[a === 0 || a === n - 1 ? 1 : 2]);
      if (a > 0 && a < n - 2) v.px(x + a - 1, y0 - 1, TUYET[a === 1 ? 2 : 3]);
    }
    if (coCo) {
      v.px(x + 4, y0, REU[2]);
      v.px(x + 4, y0 - 1, REU[3]);
      v.px(x + 5, y0 - 2, REU[4]);
    }
  }
}

// ------------------------------------------------------------------ CÂY
const KIM = [
  [0x12221f, 0x1e3833, 0x2f5249, 0x48705f, 0x6b9078],
  [0x1a1f1d, 0x313931, 0x4f5746, 0x737a5e, 0x9ea486],
];
/**
 * Một tầng cành lá kim: váy tam giác xoè, mép dưới răng cưa rủ, sáng trái tối phải. `xe` = lệch ngang (gió), `ho` = nửa bị gãy (-1 trái, 1 phải).
 */
function tang(v, { cx, y0, y1, r, R, hat, xe = 0, ho = 0, day = 3, ti = 0.72 }) {
  phan(
    v,
    (t) => {
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const u = (x + 0.5 - cx) / r;
        const a = Math.abs(u);
        if (a > 1 || (ho && u * ho > 0.42)) continue;
        const tren = y0 + (y1 - y0) * (0.12 + a ** 0.85 * 0.8);
        const rang = [1.6, -0.6, 0.6, 2.2, 0][(x + hat * 3 + 90) % 5] * (1 - a * 0.3);
        const duoi = y1 - 1 + a * 1.4 + rang;
        for (let y = Math.floor(tren); y <= duoi; y++) {
          const sau = (duoi - y) / (y1 - y0 + 1);
          const soc = (x + Math.round(u * 3) + y * (u < 0 ? 1 : -1) + 200) % 3 === 0 ? 0.16 : 0;
          const l = 0.42 - u * 0.24 + sau * 0.34 - soc + (bam(x, y, hat) - 0.5) * 0.1;
          t.px(x + ((y - y0) / (y1 - y0)) * -xe, y, tong(R, l));
        }
      }
    },
    { tuyet: { day, ti, hat }, vien: 0x0b1416 },
  );
}
/** Cây lá kim: các tầng từ dưới lên, tầng trên đè tầng dưới. */
function thong(
  v,
  { cx, goc, ngon, r, so, R, hat, xe = 0, day = 3, ti = 0.72, gay = -1, than = 1.5 },
) {
  phan(v, (t) => {
    t.khoi(
      [
        [cx, goc, than * 1.35, cx + xe * 0.2, goc - 9, than],
        [cx - than, goc + 0.4, 0.8, cx - than * 2.6, goc + 0.8, 0.4],
        [cx + than, goc + 0.4, 0.8, cx + than * 2.6, goc + 0.8, 0.4],
      ],
      vo(GO, hat),
      { dinh: 0.4, day: 1.8 },
    );
  });
  const cao = goc - 5 - ngon;
  for (let i = 0; i < so; i++) {
    const p = i / so;
    const yy = goc - 4 - cao * p ** 0.94;
    const rr = r * (1 - p) ** 0.86 + 1.4;
    tang(v, {
      cx: cx + xe * p + (bam(i, hat, 21) - 0.5) * 1.6,
      y0: yy - (cao / so) * 1.75,
      y1: yy,
      r: rr * (0.9 + bam(i, hat, 23) * 0.2),
      R,
      hat: hat + i * 7,
      xe: xe * 0.12,
      ho: i === gay ? (bam(i, hat, 25) > 0.5 ? 1 : -1) : 0,
      day,
      ti,
    });
  }
  v.px(cx + xe, ngon - 1, R[3]);
  v.px(cx + xe, ngon, TUYET[4]);
}
function tungCao(m, d) {
  const v = new Tranh(32, 48);
  const R = KIM[m];
  if (d === 0) thong(v, { cx: 16, goc: 45, ngon: 3, r: 10.5, so: 7, R, hat: 11 + m });
  else if (d === 1)
    thong(v, { cx: 16, goc: 45, ngon: 9, r: 14, so: 5, R, hat: 31 + m, day: 5, ti: 0.92, than: 2 });
  else if (d === 2)
    thong(v, { cx: 13, goc: 45, ngon: 5, r: 10, so: 6, R, hat: 51 + m, xe: 6, gay: 2, ti: 0.55 });
  else {
    thong(v, { cx: 23, goc: 42, ngon: 12, r: 7.6, so: 5, R, hat: 71 + m, than: 1.1 });
    thong(v, { cx: 11.5, goc: 45, ngon: 4, r: 9.6, so: 7, R, hat: 73 + m, than: 1.4 });
  }
  chanTuyet(
    v,
    [
      [6, 20],
      [4, 22],
      [5, 18],
      [3, 22],
    ][d],
    46,
    false,
  );
  bong(v, d === 3 ? 15 : 16, 46.2, 11, 1.7);
  return v;
}
function tungVuot(m, d) {
  // cây 4 ô, cao hẳn khỏi đường chân tán
  const v = new Tranh(32, 64);
  const R = KIM[m];
  if (d === 0)
    thong(v, { cx: 16, goc: 61, ngon: 3, r: 12, so: 10, R, hat: 91 + m, than: 2, gay: 3 });
  else {
    // ngọn chết khô: thân trơ nhô lên khỏi tán
    phan(
      v,
      (t) =>
        t.khoi(
          [
            [15, 40, 1.8, 17, 3, 0.7],
            [16.4, 14, 0.7, 23, 9, 0.4],
            [16, 20, 0.8, 8, 14, 0.4],
            [16, 26, 0.8, 24, 21, 0.4],
          ],
          vo(GO, 95),
          { dinh: 0.4, day: 1.6 },
        ),
      { tuyet: { day: 1, ti: 0.7, hat: 96 } },
    );
    thong(v, { cx: 15, goc: 61, ngon: 25, r: 13, so: 6, R, hat: 97 + m, than: 2.2, day: 4 });
  }
  chanTuyet(v, [4, 21], 62, false);
  bong(v, 16, 62.2, 12, 1.7);
  return v;
}
const SAM = [
  [0x0e1a1c, 0x182c2c, 0x264240, 0x3a5c54, 0x587a68, 0x84a08a],
  [0x18241c, 0x283c2c, 0x40583e, 0x5e7852, 0x86986c, 0xb4c094],
];
function coThu(m, d) {
  const v = new Tranh(64, 64);
  const R = SAM[m];
  const tan = (cum, hat, sang = 0) =>
    phan(v, (t) => t.tan(cum, R, { hat, la: 2.3, sangThem: sang }), {
      tuyet: { day: 4, ti: 0.7, hat },
      vien: 0x0a1214,
    });
  tan(
    d === 0
      ? [
          [14, 31, 11, 5],
          [51, 30, 11, 5],
          [32, 22, 14, 7],
        ]
      : [
          [11, 27, 10, 5],
          [50, 33, 12, 5],
          [38, 20, 12, 6],
        ],
    101,
    -0.16,
  );
  phan(
    v,
    (t) =>
      t.khoi(
        d === 0
          ? [
              [32, 58, 7.4, 31, 44, 5.4],
              [31, 44, 5.4, 34, 14, 2.4],
              [32, 40, 2.6, 13, 31, 1.4],
              [33, 36, 2.6, 52, 28, 1.3],
              [33, 24, 1.8, 20, 17, 1],
              [27, 59, 3.4, 13, 62, 1],
              [37, 59, 3.4, 52, 62, 1],
              [32, 60, 3, 34, 63, 1.4],
            ]
          : [
              [24, 59, 5.6, 27, 45, 4.6],
              [27, 45, 4.6, 16, 24, 2.2],
              [29, 47, 4.6, 42, 24, 2.4],
              [39, 31, 2, 53, 32, 1.1],
              [20, 34, 1.8, 7, 27, 1],
              [36, 59, 4.6, 32, 46, 4],
              [21, 60, 3, 7, 62, 1],
              [38, 60, 3, 54, 62, 1],
            ],
        vo(GO, 103 + d, 0.12),
        { dinh: 0.9, day: 5 },
      ),
    { tuyet: { day: 1, ti: 0.5, hat: 105 } },
  );
  // vết nứt dọc vỏ + hốc gấu ở gốc
  for (const [x, a, b] of d === 0
    ? [
        [28, 40, 47],
        [34, 38, 52],
        [37, 48, 57],
      ]
    : [
        [22, 46, 54],
        [36, 46, 56],
      ])
    for (let y = a; y < b; y++) v.px(x + Math.round(Math.sin(y * 0.6)), y, GO[0]);
  const hx = d === 0 ? 31 : 30;
  v.da(
    [
      [hx - 5, 62],
      [hx - 4, 55],
      [hx, 51.6],
      [hx + 4, 55],
      [hx + 5, 62],
    ],
    0x0c0c12,
  );
  for (const x of [hx - 2, hx + 1]) v.px(x, 57, 0xbfe8f0);
  const cum =
    d === 0
      ? [
          [[9, 27, 9, 4.4]],
          [[56, 24, 7.6, 4.4]],
          [
            [22, 24, 10, 5],
            [15, 18, 8, 4.4],
          ],
          [[45, 20, 11, 5.4]],
          [
            [32, 12.5, 12, 5.6],
            [35, 7, 8, 4.4],
          ],
        ]
      : [
          [[7, 25, 6.6, 4]],
          [[55, 30, 8, 4.4]],
          [
            [17, 19, 11, 5],
            [13, 12.5, 8, 4.4],
          ],
          [[37, 24, 8, 4]],
          [
            [44, 17, 12, 5.6],
            [47, 9.5, 9, 5],
          ],
        ];
  cum.forEach((c, i) => tan(c, 111 + i * 5 + d, 0.05));
  chanTuyet(v, [6, 14, 42, 50], 62);
  bong(v, 32, 61.8, 26, 2.2);
  return v;
}
function bachDuong(m, d) {
  // bạch dương: vỏ trắng khía đen, màu 0 còn lá vàng khô, màu 1 trơ cành
  const v = new Tranh(32, 48);
  const V = [0x5e6470, 0x949aa4, 0xc6ccd2, 0xeef0f0, 0xffffff];
  const L = [0x6a4a20, 0x9c7028, 0xcc9a3a, 0xecc868, 0xfff0b4];
  const ong = [
    [
      [15, 46, 1.9, 17, 5, 0.7],
      [15.6, 32, 0.9, 7, 21, 0.4],
      [16, 26, 0.9, 25, 14, 0.4],
      [16.4, 17, 0.7, 10, 9, 0.4],
      [16, 35, 0.8, 23, 28, 0.4],
    ],
    [
      [11, 46, 1.6, 6, 8, 0.6],
      [17, 46.4, 1.8, 20, 4, 0.7],
      [9, 26, 0.7, 14, 17, 0.4],
      [19, 24, 0.8, 27, 14, 0.4],
      [18, 32, 0.7, 25, 26, 0.4],
    ],
    [
      [19, 46, 2, 14, 27, 1.4],
      [14, 27, 1.3, 20, 8, 0.6],
      [14, 30, 0.8, 5, 23, 0.4],
      [16, 21, 0.7, 7, 12, 0.4],
      [17, 17, 0.7, 26, 12, 0.4],
    ],
  ][d];
  phan(
    v,
    (t) => {
      t.khoi(ong, (x, y, s) => tong(V, s * 0.95), { dinh: 0.4, day: 2 });
      for (let y = 6; y < 46; y += 3)
        for (let x = 0; x < 32; x++)
          if (t.dac(x, y) && bam(x >> 2, y, 121 + d) > 0.62) t.px(x, y, 0x2c2c34);
    },
    { tuyet: null, vien: 0x1c2028 },
  );
  const ngon = ong.map((o) => [o[3], o[4]]);
  if (m === 0)
    ngon.forEach(([x, y], i) =>
      v.tan(
        [
          [x, y + 2, 5.4, 4.2],
          [(x + 16) / 2, y + 6, 4, 3],
        ],
        L,
        { hat: 125 + i + d * 9, la: 2.8 },
      ),
    );
  else
    for (const [i, [x, y]] of ngon.entries())
      for (let k = 0; k < 4; k++) {
        const g = -Math.PI / 2 + (k - 1.5) * 0.55 + (bam(i, k, 127) - 0.5) * 0.4;
        const n = 4 + bam(k, i, 129) * 3;
        const [a, b] = [x + Math.cos(g) * n, y + 2 + Math.sin(g) * n];
        v.net(
          [
            [x, y + 2],
            [a, b],
          ],
          0x6c7078,
        );
        v.px(a, b, TUYET[4]);
      }
  if (m === 0) v.vien(0x2a1c10, { sang: 0.5, khuat: 0.7 });
  for (const [x, y] of [
    [5, 44],
    [25, 45],
    [22, 47],
  ])
    v.px(x, y, m === 0 ? L[3] : TUYET[3]);
  chanTuyet(v, [d === 1 ? 7 : 9, 18], 47);
  bong(v, 16, 46.6, 9, 1.4);
  return v;
}
const THONG_GIA = [
  [0x1a2e26, 0x2c4a3a, 0x466a50, 0x6a8e6a, 0x9ab690],
  [0x1c2c34, 0x2f4650, 0x4c6872, 0x728f96, 0xa4bcc0],
];
function thongGia(m, d) {
  // bụi thông nhiều thân, lá kim rủ từng chùm
  const v = new Tranh(32, 32);
  const R = THONG_GIA[m];
  const than = [
    [
      [6, 30, 4, 13],
      [25, 30, 28, 14],
      [12, 31, 11, 5],
      [19, 31, 21, 7],
    ],
    [
      [22, 30, 27, 9],
      [8, 30, 5, 16],
      [15, 31, 16, 3],
    ],
    [
      [7, 30, 11, 12],
      [14, 30, 20, 6],
      [21, 31, 28, 13],
    ],
  ][d];
  than.forEach(([x0, y0, x1, y1], i) =>
    phan(
      v,
      (t) => {
        t.net(
          [
            [x0, y0],
            [x1, y1],
          ],
          GO[2],
        );
        t.net(
          [
            [x0 + 1, y0],
            [x1 + 1, y1 + 2],
          ],
          GO[1],
        );
        for (let k = 0; k < 9; k++) {
          const p = 0.22 + (k / 9) * 0.82;
          const x = x0 + (x1 - x0) * p;
          const y = y0 + (y1 - y0) * p;
          const n = 6.2 - p * 3.4;
          for (const h of [-1, 1])
            for (const c of [0, 1, 2]) {
              const nn = n - c;
              for (let j = 0; j < nn; j++)
                t.px(
                  x + h * j,
                  y + (j * j) / (6 + c * -1.6) + c * 0.7,
                  R[
                    Math.max(0, Math.min(4, 3 - c + (h < 0 ? 0 : -1) + (j < 2 ? -1 : 0) + (i % 2)))
                  ],
                );
            }
        }
      },
      { tuyet: { day: 2, ti: 0.55, hat: 131 + i + d * 3 }, vien: 0x0c1616 },
    ),
  );
  chanTuyet(v, [3, 20], 31);
  bong(v, 16, 30.4, 12, 1.5);
  return v;
}
function cayKho(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? [0x282a32, 0x464a54, 0x6a7078, 0x949a9e, 0xc0c6c6] : GO;
  const ong = [
    [
      [15, 30, 2.8, 16, 17, 1.9],
      [16, 17, 1.8, 11, 3, 0.5],
      [16, 16, 1.4, 25, 6, 0.5],
      [21, 10.6, 0.7, 28, 11, 0.4],
      [15, 20, 1.2, 5, 12, 0.5],
      [9, 15, 0.7, 6, 6, 0.4],
    ],
    [
      // gãy ngang, còn một cành
      [16, 29, 4.2, 15, 14, 3.2],
      [14, 14, 1.4, 11, 8, 0.6],
      [17, 14, 1.4, 19, 10, 0.5],
      [18, 20, 1.6, 28, 11, 0.6],
      [11, 30, 1.6, 4, 31, 0.6],
      [20, 30, 1.6, 28, 31, 0.6],
    ],
    [
      // ngả theo gió
      [9, 30, 2.6, 13, 19, 1.8],
      [13, 19, 1.7, 24, 9, 0.9],
      [24, 9, 0.8, 30, 8, 0.4],
      [17, 15, 0.9, 16, 5, 0.4],
      [21, 11.6, 0.7, 24, 3, 0.4],
      [12, 22, 1, 4, 17, 0.5],
    ],
  ][d];
  phan(v, (t) => t.khoi(ong, vo(R, 141 + d), { dinh: 0.5, day: 3 }), {
    tuyet: { day: 2, ti: 0.85, hat: 143 + d },
  });
  if (d === 1) {
    v.px(15, 20, 0x0e0e14);
    for (const [a, b] of [
      [14, 21],
      [15, 21],
      [16, 21],
      [14, 22],
      [15, 22],
      [16, 22],
      [15, 23],
    ])
      v.px(a, b, 0x0e0e14);
  }
  // nhũ băng treo dưới cành
  for (const [x, y, n] of [
    [
      [8, 17, 3],
      [23, 12, 4],
    ],
    [
      [24, 17, 4],
      [21, 19, 3],
    ],
    [
      [20, 16, 4],
      [7, 21, 3],
    ],
  ][d])
    for (let i = 0; i < n; i++) v.px(x, y + i, i < n - 1 ? 0xc4e4f0 : 0xffffff);
  chanTuyet(v, [2, 20], 31);
  bong(v, d === 2 ? 11 : 16, 30.4, 11, 1.4);
  return v;
}
function cayNon(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? [0x1c3430, 0x2f524a, 0x4a7466, 0x6e9882, 0x9cc0a4] : KIM[1];
  if (d === 0) thong(v, { cx: 16, goc: 29, ngon: 4, r: 8.6, so: 5, R, hat: 151, than: 1 });
  else if (d === 1) {
    thong(v, { cx: 24, goc: 27, ngon: 9, r: 5.4, so: 4, R, hat: 153, than: 0.8 });
    thong(v, { cx: 8, goc: 28, ngon: 11, r: 5.6, so: 4, R, hat: 155, than: 0.8, ti: 0.9 });
    thong(v, { cx: 16, goc: 30, ngon: 14, r: 6, so: 3, R, hat: 157, than: 0.8 });
  } else {
    // cây con oằn dưới tuyết, có cọc chống buộc dây
    thong(v, { cx: 11, goc: 29, ngon: 7, r: 7, so: 5, R, hat: 159, xe: 7, than: 0.9, day: 4 });
    for (let y = 13; y < 31; y++) {
      v.px(25 - (y - 13) * 0.12, y, GO[3]);
      v.px(26 - (y - 13) * 0.12, y, GO[1]);
    }
    for (let x = 18; x < 26; x++) v.px(x, 17 + ((x - 18) % 4 === 3 ? 1 : 0), 0xb0563c);
    v.px(25, 12, TUYET[4]);
    v.px(26, 12, TUYET[2]);
  }
  chanTuyet(v, [3, 21], 31);
  bong(v, 16, 30.2, 11, 1.4);
  return v;
}
function hoaTuyet(m, d) {
  const v = new Tranh(32, 32);
  const H =
    m === 0 ? [0x8ea6c0, 0xc0d2e2, 0xe6f0f8, 0xffffff] : [0x6c6c90, 0x9c9cc0, 0xc8c8e0, 0xf0ecfa];
  const nhuy = m === 0 ? 0xf0c860 : 0xe88aa0;
  const ong = [
    [
      [15, 30, 2.1, 14, 21, 1.5],
      [14, 22, 1.2, 5, 13, 0.6],
      [14, 21, 1.3, 23, 11, 0.7],
      [18, 16, 0.7, 28, 17, 0.4],
      [14.6, 19, 0.9, 14, 7, 0.4],
    ],
    [
      [9, 30, 2.1, 13, 22, 1.6],
      [13, 22, 1.5, 21, 15, 1],
      [20, 16, 1, 28, 9, 0.4],
      [13, 22, 1, 7, 11, 0.5],
      [22, 15, 0.7, 28, 19, 0.4],
    ],
    [
      [19, 30, 2.1, 17, 22, 1.5],
      [17, 22, 1.4, 8, 18, 0.9],
      [9, 18, 0.8, 4, 11, 0.4],
      [17, 22, 1.1, 24, 13, 0.7],
      [20, 17, 0.7, 16, 8, 0.4],
    ],
  ][d];
  phan(v, (t) => t.khoi(ong, vo(GO, 161 + d), { dinh: 0.4, day: 2 }), {
    tuyet: { day: 1, ti: 0.6, hat: 163 },
  });
  // hoa mọc THEO cành (không thành tán tròn): bông năm cánh quanh nhụy, nụ rải giữa
  ong.slice(1).forEach(([x0, y0, , x1, y1], i) => {
    for (let k = 0; k < 9; k++) {
      const p = 0.35 + (k / 9) * 0.75;
      const x = Math.round(x0 + (x1 - x0) * p + (bam(k, i, 165 + d) - 0.5) * 7);
      const y = Math.round(y0 + (y1 - y0) * p + (bam(k, i, 167 + d) - 0.6) * 6);
      if (x < 1 || x > 30 || y < 1 || y > 26) continue;
      if (k % 3 === 2) {
        v.px(x, y, H[2]);
        v.px(x, y + 1, H[0]);
        continue;
      }
      for (const [a, b, c] of [
        [0, -1, 3],
        [-1, 0, 3],
        [1, 0, 2],
        [0, 1, 1],
        [1, 1, 0],
        [-1, -1, 2],
      ])
        v.px(x + a, y + b, H[c]);
      v.px(x, y, nhuy);
    }
  });
  v.vien(0x1a2030, { sang: 0.5, khuat: 0.72 });
  for (const [x, y] of [
    [4, 28],
    [23, 28],
    [27, 30],
    [9, 31],
  ])
    v.px(x, y, H[3]);
  chanTuyet(v, [d === 1 ? 14 : 3, 22], 31);
  bong(v, [15, 10, 19][d], 30.4, 8, 1.4);
  return v;
}
function tungLun(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? SAM[1] : [0x14181e, 0x242c34, 0x3a464e, 0x56646a, 0x7e8c8e, 0xaebab8];
  khoiDa(v, { cx: 10, cy: 26, rx: 9.6, ry: 5.8, hat: 171, R: DA, reu: 0.6, RR: TUYET });
  khoiDa(v, { cx: 23, cy: 27, rx: 8, ry: 4.6, hat: 172 + d, R: DA_XANH, reu: 0.5, RR: TUYET });
  v.vien(VIEN);
  phan(v, (t) =>
    t.khoi(
      d === 0
        ? [
            [15, 26, 2.2, 12, 18, 1.7],
            [12, 18, 1.6, 19, 13, 1.2],
            [19, 13, 1.1, 27, 12, 0.6],
            [14, 16, 1, 7, 10, 0.6],
          ]
        : [
            [17, 26, 2.2, 21, 18, 1.7],
            [21, 18, 1.6, 13, 13, 1.2],
            [13, 13, 1, 5, 17, 0.6],
            [17, 15, 1, 22, 8, 0.6],
          ],
      vo(GO, 175 + d),
      { dinh: 0.5, day: 2.4 },
    ),
  );
  (d === 0
    ? [
        [26, 12.6, 5.4, 2.8],
        [7, 10, 6, 3],
        [17, 7, 7.4, 3.4],
      ]
    : [
        [6, 17, 5.4, 2.8],
        [24, 9, 6.4, 3.2],
        [13, 7.4, 7, 3.4],
      ]
  ).forEach((c, i) =>
    phan(v, (t) => t.tan([c], R, { hat: 177 + i + d, la: 2, sangThem: 0.04 }), {
      tuyet: { day: 2, ti: 0.75, hat: 179 + i },
      vien: 0x0c1416,
    }),
  );
  chanTuyet(v, [0, 14, 25], 31, false);
  return v;
}
function linhMoc(m, d) {
  const v = new Tranh(32, 48);
  const H = m === 0 ? [0x2a6a54, 0x46a880, 0x90ecb8, 0xeafff0] : LINH;
  const T = [0x141a28, 0x232e40, 0x384860, 0x566a84, 0x8498ac];
  const ong =
    d === 0
      ? [
          [16, 46, 3, 14, 34, 2],
          [14, 34, 2, 19, 20, 1.3],
          [19, 20, 1.2, 14, 6, 0.6],
          [15, 31, 1.2, 5, 21, 0.6],
          [18, 23, 1, 27, 13, 0.5],
          [14, 46.6, 1.2, 7, 47, 0.6],
          [18, 46.6, 1.2, 25, 47, 0.6],
        ]
      : [
          [12, 46, 2.6, 10, 32, 1.7],
          [20, 46, 2.6, 22, 30, 1.7],
          [10, 32, 1.6, 17, 18, 1.1],
          [22, 30, 1.6, 15, 16, 1.1],
          [16, 17, 1.2, 16, 6, 0.5],
          [9, 34, 0.9, 3, 25, 0.5],
          [23, 32, 0.9, 29, 23, 0.5],
        ];
  phan(v, (t) => t.khoi(ong, vo(T, 181 + d), { dinh: 0.6, day: 3 }), {
    tuyet: { day: 1, ti: 0.4, hat: 183 },
  });
  for (let i = 0; i < 3; i++) {
    const [x0, y0, , x1, y1] = ong[i];
    v.net(
      [
        [x0 - 0.6, y0 - 1],
        [x1 - 0.4, y1],
      ],
      (k, t) => (Math.sin(t * 15 + i) > -0.2 ? H[2] : H[1]),
    );
  }
  // lá là tinh thể băng: thoi nhọn mọc quanh đầu cành
  const goc = d === 0 ? [ong[2], ong[3], ong[4], ong[1]] : [ong[4], ong[5], ong[6], ong[2]];
  goc.forEach(([, , , x, y], i) =>
    phan(
      v,
      (t) => {
        for (let k = 0; k < 9; k++) {
          const g = -Math.PI / 2 + (((k * 4) % 9) - 4) * 0.42;
          const n = 4.2 + bam(k, i, 185 + d) * 4.4;
          const [dx, dy] = [Math.cos(g), Math.sin(g)];
          for (let j = 0; j <= n; j += 0.5) {
            const w = Math.sin((j / n) * Math.PI) * 1.3;
            for (let q = -w; q <= w; q += 0.5)
              t.px(
                x + dx * (j + 1) - dy * q,
                y + dy * (j + 1) + dx * q,
                H[q < -0.2 ? 3 : q > 0.5 ? 0 : j > n * 0.6 ? 3 : k % 2 ? 1 : 2],
              );
          }
        }
      },
      { vien: 0x0e2434, sang: 0.5 },
    ),
  );
  for (const [x, y] of [
    [6, 38],
    [25, 36],
    [27, 42],
    [4, 44],
  ]) {
    v.px(x, y, H[3]);
    v.px(x, y + 1, H[1]);
  }
  bong(v, 16, 46.6, 10, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const CO = [
  [0x4c6258, 0x667e70, 0x86a08c, 0xaac0ac, 0xe2eeea],
  [0x6a6644, 0x8c865a, 0xb0a878, 0xd0c89c, 0xf4f0dc],
  [0x544a48, 0x726660, 0x94867c, 0xb6a89c, 0xe8e2dc],
];
function co(m, d) {
  const v = o16();
  // rạp theo gió xéo: mọi ngọn ngả cùng phía
  const D = [
    [
      [6, 14, 1, 10, -0.4, 1],
      [7, 14, 4, 6, -0.8, 2],
      [8, 14, 9, 5, 0.4, 1],
      [9, 14, 14, 9, 1, 2],
      [10, 14, 15, 12, 0.6, 1],
    ],
    [
      [4, 15, 1, 10, 0, 2],
      [5, 15, 6, 9, 0, 1],
      [11, 9, 8, 4, 0, 2],
      [12, 9, 12, 3, 0.3, 1],
      [12, 9, 15, 6, 0.4, 2],
      [12, 15, 15, 12, 0, 1],
    ],
    [
      [3, 13, 0, 10, 0, 1],
      [5, 14, 3, 8, 0, 2],
      [8, 15, 6, 11, 0, 1],
      [10, 14, 9, 7, 0.4, 2],
      [13, 15, 15, 9, 0.4, 1],
    ],
  ][d];
  kho(v, D, CO[m]);
  for (const [, , x, y] of D) v.px(x, y, TUYET[4]);
  for (const x of [
    [5, 9],
    [3, 11],
    [7, 12],
  ][d]) {
    const y = d === 1 && x === 11 ? 10 : 15;
    v.px(x, y, TUYET[3]);
    v.px(x + 1, y, TUYET[2]);
  }
  return v;
}
function hoa(m, d) {
  const v = o16();
  const H = m === 0 ? [0x86a4c8, 0xc8dcf0, 0xffffff] : [0x74709c, 0xaaa6cc, 0xdedaf2];
  const L = [0x3a584c, 0x587c68, 0x88a890];
  const D = [
    [
      [8, 4, 2],
      [3, 8, 1],
      [13, 8, 1],
    ],
    [
      [5, 6, 2],
      [11, 10, 1],
      [12, 4, 1],
      [2, 12, 1],
    ],
    [
      [4, 5, 1],
      [10, 4, 1],
      [7, 9, 2],
      [13, 11, 1],
    ],
  ][d];
  for (const [x, y] of D)
    v.net(
      [
        [8 + (x - 8) * 0.4, 15],
        [x, y],
      ],
      L[1],
    );
  kho(
    v,
    [
      [7, 15, 2, 13, 0, 1],
      [9, 15, 14, 13, 0, 2],
      [8, 15, 6, 11, 0, 2],
    ],
    L,
  );
  for (const [x, y, r] of D) {
    // hoa sáu cánh như bông tuyết
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      for (let k = 1; k <= r; k++) v.px(x + a * k, y + b * k, H[k === 1 ? 2 : 1]);
    if (r > 1)
      for (const [a, b] of [
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ])
        v.px(x + a, y + b, H[1]);
    v.px(x, y, 0xf4d070);
  }
  v.vien(tron(H[0], 0x101828, 0.5), { sang: 0.5, khuat: 0.68 });
  return v;
}
function duongXi(m, d) {
  const v = o16();
  const R = [
    [0x1e4038, 0x32604e, 0x4e866a, 0x7cb08c, 0xe4f2ec],
    [0x3a463c, 0x566652, 0x7a8c70, 0xa2b496, 0xecf2e8],
  ][m];
  const tau = (x0, y0, x1, y1, u) => {
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t - u * 4 * t * (1 - t);
      const l = Math.min(3.2, (1 - t) * 4.4) * Math.min(1, t * 5);
      const doc = Math.abs(x1 - x0) > Math.abs(y1 - y0);
      if (i % 2 === 0)
        for (let k = 1; k <= l; k++) {
          const cuoi = k + 1 > l;
          if (doc) {
            v.px(x, y - k, R[cuoi ? 4 : 3]);
            v.px(x, y + k, R[1]);
          } else {
            v.px(x - k, y + k * 0.5, R[cuoi ? 4 : 3]);
            v.px(x + k, y + k * 0.5, R[1]);
          }
        }
      v.px(x, y, R[2]);
    }
  };
  for (const a of [
    [
      [8, 14, 1, 8, 1.6],
      [8, 14, 15, 9, 1.6],
      [8, 14, 6, 2, 0],
    ],
    [
      [4, 14, 14, 9, 2.4],
      [4, 14, 7, 2, 0],
      [4, 14, 1, 7, 0],
    ],
  ][d])
    tau(...a);
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = [
    [0x3e5444, 0x627c62, 0x8caa82, 0xb8d0a4, 0xe8f4d4],
    [0x36485a, 0x56707e, 0x7c9ca4, 0xacc8c8, 0xe2f2ee],
  ][m];
  const T = [0x7a7c80, 0xb4b6b4, 0xe4e4dc];
  const ds =
    d === 0
      ? [
          [12.4, 9, 2.4, 5],
          [3.4, 10.6, 2, 3.6],
          [7.6, 6, 3.8, 8.4],
        ]
      : [
          // tai nấm xếp chồng trên khúc gỗ
          [4, 5, 2, 2],
          [11, 4, 2.2, 2],
          [7.6, 8, 3, 2],
          [12.4, 9.4, 2.2, 2],
        ];
  if (d === 1) v.khoi([[1.5, 12, 1.8, 14, 11.4, 2]], vo(GO, 191), { dinh: 0.4, day: 2 });
  for (const [cx, cy, r, chan] of ds) {
    for (let y = 0; y < chan; y++) {
      v.px(cx - 1, cy + 1 + y, T[2]);
      v.px(cx, cy + 1 + y, T[y < 2 ? 0 : 1]);
    }
    for (let y = Math.floor(cy - r); y <= cy + 1; y++)
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const nx = (x + 0.5 - cx) / (r + 0.5);
        const ny = (y + 0.5 - cy - 1) / (r + 0.6);
        if (nx * nx + ny * ny > 1 || ny > 0) continue;
        v.px(x, y, y >= cy ? M[1] : ny < -0.62 ? TUYET[4] : tong(M, 0.42 - nx * 0.34 - ny * 0.4));
      }
  }
  v.vien(0x161c22);
  return v;
}
function reuGia(m, d) {
  const v = o16();
  const R = m === 0 ? REU : [0x4a4630, 0x6c6640, 0x948c58, 0xbab47c, 0xdcd8a8, 0xf4f2d8];
  const C =
    d === 0
      ? [
          [6, 10, 5, 3],
          [11.4, 7, 3.4, 2.4],
          [12, 12.6, 2.4, 1.6],
        ]
      : [
          [9, 6, 5, 2.6],
          [4, 11, 3, 2],
          [10.6, 12, 3.6, 2],
        ];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      for (const [cx, cy, rx, ry] of C) {
        const q =
          ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + (bam(x, y, 193) - 0.5) * 0.5;
        if (q >= 1) continue;
        const gia = y < cy && q > 0.5;
        v.px(
          x,
          y,
          gia ? TUYET[bam(x, y, 195) > 0.5 ? 4 : 3] : tong(R, 0.72 - q * 0.4 - (y - cy) * 0.08),
        );
      }
  return v;
}
const BUI = [
  [0x101c1c, 0x1c302e, 0x2c4842, 0x446458, 0x688a78, 0x98b49e],
  [0x1e2c24, 0x324638, 0x4c664e, 0x6e8a68, 0x9ab08a, 0xc8d6b4],
];
function bui(m, d) {
  const v = o16();
  const C = [
    [
      [5, 10.6, 4.4, 3.8],
      [11, 11, 4.2, 3.6],
      [8, 8, 4.4, 3.8],
    ],
    [
      [8, 10.4, 6.8, 4.2],
      [5.4, 8, 3.2, 2.8],
    ],
    [
      [4.4, 11.8, 3.4, 2.8],
      [11, 9, 4.2, 4.4],
    ],
  ][d];
  v.tan(C, BUI[m], { hat: 197 + d, la: 2 });
  phuTuyet(v, { day: 3, ti: 0.75, hat: 199 + d });
  if (d === 1)
    for (const [x, y] of [
      [5, 10],
      [9, 12],
      [12, 10],
    ]) {
      v.px(x, y, 0xe0584c);
      v.px(x, y + 1, 0x8c2c34);
    }
  v.vien(0x0c1418);
  return v;
}
function lau(m, d) {
  const v = o16();
  const L = [0x5a5c50, 0x7c7e68, 0xa4a488];
  const B =
    m === 0 ? [0x5e5048, 0x8c7a6c, 0xb8a898, 0xffffff] : [0x707c88, 0x9caab4, 0xccd6dc, 0xffffff];
  const D = [
    [
      [4, 15, 1, 4],
      [8, 15, 6, 1],
      [12, 15, 11, 4],
    ],
    [
      [5, 15, 2, 7],
      [8, 15, 4, 2],
      [11, 15, 10, 1],
      [13, 15, 14, 6],
    ],
    [
      [6, 15, 2, 2],
      [9, 15, 8, 5],
      [12, 15, 13, 2],
    ],
  ][d];
  kho(
    v,
    D.map(([a, b, c, e]) => [a, b, c, e, 0.6, 1]),
    L,
  );
  kho(
    v,
    [
      [6, 15, 1, 10, -0.6, 2],
      [10, 15, 14, 10, 0.6, 1],
    ],
    L,
  );
  // bông rũ về một phía theo gió
  for (const [, , x, y] of D)
    for (let k = 0; k < 6; k++) {
      const xx = x + k * 0.7;
      const yy = y + k * k * 0.12;
      v.px(xx, yy, B[3]);
      v.px(xx, yy + 1, B[2]);
      if (k > 0 && k < 5) v.px(xx, yy + 2, B[k % 2 ? 0 : 1]);
    }
  return v;
}
function thao(m, d) {
  const v = o16();
  const H = m === 0 ? [0x2a6a54, 0x46a880, 0x90ecb8, 0xeafff0] : LINH;
  const L = [0x24443e, 0x3a665c, 0x5c9084, 0x94bcb0];
  if (d === 0) {
    kho(
      v,
      [
        [8, 15, 2, 10, -1, 1],
        [8, 15, 14, 10, 1, 1],
        [8, 15, 4, 5, -0.6, 2],
        [8, 15, 12, 5, 0.6, 2],
        [8, 15, 8, 3, 0, 2],
      ],
      L,
    );
    for (const [x, y] of [
      [8, 2],
      [4, 5],
      [12, 5],
      [2, 10],
      [14, 10],
    ]) {
      v.px(x, y, H[3]);
      v.px(x, y + 1, H[2]);
      v.px(x - 1, y + 1, H[1]);
    }
  } else {
    // sen tuyết: đài cánh nhọn ôm nhụy sáng
    for (const [x, y, c] of [
      [2, 8, 1],
      [14, 8, 1],
      [4, 4, 2],
      [12, 4, 2],
      [8, 2, 3],
      [5, 11, 2],
      [11, 11, 1],
    ])
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const w = Math.sin(Math.PI * t) * 1.2;
        for (let q = -w; q <= w; q += 0.7)
          v.px(8 + (x - 8) * t + q, 12 + (y - 12) * t, t > 0.75 ? 0xffffff : TUYET[c]);
      }
    v.px(8, 9, H[2]);
    v.px(7, 9, H[2]);
    v.px(8, 8, H[3]);
    v.px(7, 10, H[1]);
    kho(
      v,
      [
        [8, 14, 3, 13, 0, 1],
        [8, 14, 13, 13, 0, 2],
      ],
      L,
    );
  }
  v.vien(0x14242c);
  return v;
}
function beo(m, d) {
  const v = o16();
  const R = [
    [0x4c5830, 0x6e7c40, 0x98a45a, 0xc4cc88],
    [0x4a4438, 0x6a6450, 0x8e8a6c, 0xb8b694],
  ][m];
  for (let i = 0; i < 15; i++) {
    const x = 1 + Math.floor(bam(i, d, 201) * 13);
    const y = 2 + Math.floor(bam(i, d, 203) * 12);
    const b = 1 + (i % 3);
    v.px(x, y, R[b]);
    v.px(x + 1, y, R[Math.max(0, b - 1)]);
    if (i % 4 === 0) {
      v.px(x, y + 1, R[0]);
      v.px(x + 1, y + 1, R[1]);
    }
  }
  // mảnh băng vụn lẫn bèo
  for (const [x, y] of d === 0
    ? [
        [3, 4],
        [10, 11],
      ]
    : [
        [11, 3],
        [4, 12],
      ]) {
    v.px(x, y, 0xffffff);
    v.px(x + 1, y, 0xcfe6f2);
    v.px(x + 1, y + 1, 0x9fc4d8);
  }
  return v;
}
function dongTuyet(m, d) {
  // tuyết đọng: mảng dẹt viền mềm, sóng gió, có ngọn cỏ xuyên lên
  const v = o16();
  const T = m === 0 ? TUYET : [0x74889a, 0x98acba, 0xbccdd6, 0xd8e4ea, 0xf2f7f9];
  const C = [
    [[8, 9, 7.4, 4.2]],
    [
      [5, 6, 4.4, 2.8],
      [11, 11.4, 4.6, 3],
    ],
    [
      [9, 5.4, 6, 2.6],
      [4, 12, 3.6, 2.2],
    ],
  ][d];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      for (const [cx, cy, rx, ry] of C) {
        const q =
          ((x + 0.5 - cx) / rx) ** 2 +
          ((y + 0.5 - cy) / ry) ** 2 +
          (bam(x >> 1, y >> 1, 205 + d) - 0.5) * 0.4;
        if (q >= 1) continue;
        const song = Math.sin(x * 0.9 + y * 1.7) > 0.72;
        v.px(x, y, T[y > cy + ry * 0.45 ? 1 : song ? 2 : q < 0.45 ? 4 : 3]);
      }
  const [x, y] = [
    [10, 9],
    [4, 6],
    [10, 5],
  ][d];
  for (const [a, b, c] of [
    [0, 0, 1],
    [0, -1, 2],
    [-1, -2, 3],
    [1, -2, 3],
  ])
    v.px(x + a, y + b, CO[0][c]);
  return v;
}
function dauGau(m) {
  const v = o16();
  const c = m === 0 ? 0x7c8890 : 0x565e68;
  for (const [x, y] of [
    [3, 10],
    [10, 3],
  ]) {
    for (let b = 0; b < 3; b++) for (let a = 0; a < 4; a++) v.px(x + a - 1, y + b, c);
    for (let a = 0; a < 3; a++) v.px(x + a * 2 - 2, y - 2 + (a === 1 ? -1 : 0), c);
    v.px(x + 3, y - 1, c);
    v.px(x, y + 3, c);
    v.px(x + 1, y + 3, c);
  }
  return v;
}
function canhGay(m, d) {
  const v = o16();
  const R = m === 0 ? GO : [0x282a32, 0x464a54, 0x6a7078, 0x949a9e, 0xc0c6c6];
  if (d < 2)
    v.khoi(
      d === 0
        ? [
            [1.5, 11, 1.2, 13, 7, 1],
            [7, 9, 0.7, 9, 4, 0.4],
            [10, 8, 0.6, 14, 11, 0.4],
          ]
        : [
            [3, 4, 1, 12, 12, 1.2],
            [7, 7.6, 0.6, 5, 12, 0.4],
            [9, 9.4, 0.5, 14, 7, 0.4],
          ],
      vo(R, 211 + d),
      { dinh: 0.3, day: 1.6 },
    );
  else {
    // quả thông rụng
    for (const [x, y] of [
      [5, 9],
      [11, 5],
      [11, 12],
    ])
      for (let b = -2; b <= 2; b++)
        for (let a = -1; a <= 1; a++)
          if (Math.abs(b) < 2 || a === 0)
            v.px(x + a, y + b, R[(a + b + 6) % 2 ? 1 : a < 0 ? 4 : 3]);
  }
  phuTuyet(v, { day: 1, ti: 0.7, hat: 213 + d });
  v.vien(0x14161c);
  return v;
}
/** CỎ CAO: sáu khóm khác dáng, cùng sắc lục lam sẫm phủ giá để vẫn nhận ra là cỏ cao. */
function coCao(d) {
  const v = o16();
  const R = BUI[d % 2];
  const C = [
    [0x2c463e, 0x426456, 0x628a74, 0x8cae94, 0xffffff],
    [0x3c4c3c, 0x586c52, 0x7c9270, 0xa6b894, 0xffffff],
  ][d % 2];
  const chan = (x) => 15 - ((x - 7.5) / 7.5) ** 2 * 3.4;
  if (d < 3) {
    const n = 13;
    for (let i = 0; i < n; i++) {
      const x = 4 + ((i * 5) % n) * 0.58;
      const h = (7 + bam(i * 7, d, 221) * 7) * (1 - Math.abs(x - 7.5) * 0.06);
      const ng = (x - 7.5) * 0.75 + 1.4 + (bam(i * 5, d, 223) - 0.5) * 2;
      kho(v, [[x, chan(x), x + ng, chan(x) - h, 0, i % 3]], [R[1], R[2], C[1], C[2], C[3]]);
      if (i % 2 === 0) v.px(x + ng, chan(x) - h, TUYET[4]);
    }
    if (d === 2)
      for (const [x, y] of [
        [5, 3],
        [9, 1],
        [13, 4],
      ])
        for (let k = 0; k < 4; k++) {
          v.px(x + k * 0.5, y + k, 0xe6e4dc);
          v.px(x + 1 + k * 0.5, y + k, 0x9c988c);
        }
  } else {
    v.tan(
      [
        [
          [5.4, 9.4, 3.8, 4.4],
          [11, 10, 3.8, 4.2],
          [8, 6, 4.2, 4],
          [8, 11.8, 5, 2.8],
        ],
        [
          [8, 11, 5.4, 3.4],
          [5.4, 7.6, 3, 3],
          [10.4, 6.8, 3.2, 3.6],
        ],
        [
          [4.6, 10.6, 3.6, 3.8],
          [10.4, 9, 4.4, 5.2],
          [7, 6, 3, 3],
        ],
      ][d - 3],
      R,
      { hat: 225 + d, la: 2 },
    );
    phuTuyet(v, { day: 3, ti: 0.6, hat: 227 + d });
    kho(
      v,
      [
        [6, 12, 2, 3, 0, 2],
        [10, 12, 14, 2, 0, 3],
      ],
      C,
    );
    v.vien(0x142022, { sang: 0.55, khuat: 0.72 });
  }
  return v;
}

// ------------------------------------------------------------------ ĐÁ + CẢNH
const da = (v, ds, chung = {}) => {
  for (const k of ds) khoiDa(v, { R: DA, RR: TUYET, ...chung, ...k });
};
/** Nền đá vụn lẫn tuyết trải kín bề ngang ô: các ô đá cạnh nhau nối thành một bãi liền, không hở cỏ thành hàng. */
function nenDa(v, y0, hat) {
  for (let x = 0; x < v.w; x++) {
    const tren =
      y0 + Math.round(Math.sin((x / v.w) * Math.PI * 4 + hat) * 1.4 + bam(x >> 1, hat, 7) * 2);
    for (let y = tren; y < v.h; y++) {
      if (!trongBai(x, y, v.w, v.h, hat)) continue;
      const h = bam(x >> 1, y >> 1, hat);
      v.px(
        x,
        y,
        y === tren ? TUYET[2] : h > 0.62 ? TUYET[1] : h > 0.4 ? TUYET[0] : h > 0.15 ? DA[3] : DA[2],
      );
    }
  }
}
/** Xén góc và mép của mảnh đá thấp theo cùng dáng với `nenDa`, gọi TRƯỚC khi viền: khối đá, tuyết chạm mép ô không còn thành vạch cắt thẳng. */
function xenMep(v, hat) {
  for (let y = 0; y < v.h; y++)
    for (let x = 0; x < v.w; x++) if (!trongBai(x, y, v.w, v.h, hat)) v.s.set(x, y, 0, 0);
}
function daXam(_m, d) {
  const v = o16();
  nenDa(v, 2, 601 + d);
  da(
    v,
    [
      [{ cx: 8, cy: 9, rx: 7.6, ry: 6, hat: 301, reu: 0.35 }],
      [
        { cx: 10.4, cy: 8, rx: 5.4, ry: 7, hat: 312, reu: 0.3 },
        { cx: 4, cy: 11.6, rx: 3.8, ry: 3.6, hat: 305, R: DA_AM },
      ],
      [
        { cx: 7, cy: 10.4, rx: 6.8, ry: 4.8, hat: 308, reu: 0.4, R: DA_AM },
        { cx: 13, cy: 12.4, rx: 2.8, ry: 2.6, hat: 303 },
      ],
      [
        { cx: 5.6, cy: 8, rx: 5, ry: 7, hat: 322, n: 6, R: DA_XANH, reu: 0.25 },
        { cx: 11.6, cy: 11, rx: 4.2, ry: 4.2, hat: 314, reu: 0.35 },
      ],
    ][d],
  );
  xenMep(v, 601 + d);
  v.vien(VIEN);
  domTuyet(
    v,
    [
      [
        [5, 3],
        [10, 2],
      ],
      [
        [4, 2],
        [9, 3],
      ],
      [[6, 3]],
      [
        [3, 2],
        [8, 2],
        [12, 1],
      ],
    ][d],
    15,
  );
  return v;
}
function daPhuGia(_m, d) {
  // tuyết dày trùm đỉnh, chỉ hở mặt đá phía dưới
  const v = o16();
  nenDa(v, 2, 611 + d);
  da(
    v,
    [
      [{ cx: 8, cy: 8.8, rx: 7.4, ry: 6.6, hat: 331, reu: 0.95 }],
      [
        { cx: 5.6, cy: 9.6, rx: 5.4, ry: 5.4, hat: 333, reu: 0.9 },
        { cx: 12, cy: 9, rx: 3.8, ry: 6, hat: 334, n: 5, reu: 0.95, R: DA_XANH },
      ],
      [{ cx: 8, cy: 10.4, rx: 7.6, ry: 4.8, hat: 337, n: 8, reu: 1, R: DA_XANH }],
      [
        { cx: 9.4, cy: 7.6, rx: 5.2, ry: 7.4, hat: 339, n: 5, reu: 0.9 },
        { cx: 3.4, cy: 12.4, rx: 3, ry: 2.8, hat: 336, reu: 1 },
      ],
    ][d],
  );
  phuTuyet(v, { day: 2, ti: 1, hat: 341 + d });
  xenMep(v, 611 + d);
  v.vien(VIEN);
  // nhũ băng ở mép tuyết
  for (const [x, y] of [
    [
      [4, 11],
      [11, 10],
    ],
    [[4, 12]],
    [
      [5, 13],
      [12, 12],
    ],
    [[8, 11]],
  ][d]) {
    v.px(x, y, 0xffffff);
    v.px(x, y + 1, 0xbfe2f0);
  }
  domTuyet(
    v,
    [
      [
        [3, 2],
        [9, 3],
      ],
      [[4, 3]],
      [
        [5, 2],
        [10, 2],
      ],
      [[8, 3]],
    ][d],
    15,
  );
  return v;
}
function soi(_m, d) {
  const v = o16();
  const ds = [
    [
      [4, 5, 2.8],
      [10, 4, 3],
      [13, 9, 2.6],
      [7, 9, 3.4],
      [3, 12, 2.8],
      [11, 13, 3],
    ],
    [
      [9.4, 7, 4.2],
      [4, 10.6, 3],
      [11, 12.6, 3],
      [3.4, 5.4, 1.8],
    ],
    [
      [5, 11, 4],
      [11, 10, 3.6],
      [8, 5.6, 3],
    ],
    [
      [3, 8, 2.4],
      [7, 12, 3.2],
      [12.6, 12, 2.6],
      [9, 6.6, 2.6],
      [13.4, 6, 1.8],
      [4, 3.4, 1.8],
    ],
  ][d];
  ds.sort((a, b) => a[1] - b[1]);
  ds.forEach(([x, y, r], i) =>
    phan(
      v,
      (t) =>
        t.khoi(
          [[x, y, r * 0.55, x + r * 0.45, y, r * 0.55]],
          (a, b, s) => tong([DA, DA_AM, DA_XANH][i % 3], s * 0.95),
          { dinh: 0.8, day: 2.4 },
        ),
      { tuyet: i % 2 ? { day: 1, ti: 0.9, hat: 351 + i } : null },
    ),
  );
  return v;
}
function daTang(_m, d) {
  const v = new Tranh(32, 32);
  if (d === 0) {
    da(v, [
      { cx: 23, cy: 16, rx: 8.6, ry: 12, hat: 361, reu: 0.55, R: DA_XANH },
      { cx: 12, cy: 15, rx: 12, ry: 12.6, hat: 362, n: 8, reu: 0.6 },
      { cx: 9, cy: 26, rx: 8.6, ry: 5, hat: 363, reu: 0.45, R: DA_AM },
      { cx: 22, cy: 27, rx: 8, ry: 4.4, hat: 364, reu: 0.4 },
    ]);
  } else if (d === 1) {
    // hai tảng chồng nhau
    da(v, [
      { cx: 16, cy: 23, rx: 15, ry: 8, hat: 365, n: 8, reu: 0.2, R: DA_AM },
      { cx: 15, cy: 11, rx: 11, ry: 9.6, hat: 371, n: 7, reu: 0.75 },
    ]);
    for (let x = 6; x < 25; x++) if (v.dac(x, 20)) v.px(x, 20, DA[0]);
  } else if (d === 3) {
    // vòm đá thấp rộng, tuyết trùm kín lưng, hốc trú dưới chân
    da(v, [
      { cx: 15, cy: 18, rx: 15, ry: 12.6, hat: 385, n: 9, reu: 0.85 },
      { cx: 27, cy: 25, rx: 4.8, ry: 6, hat: 387, R: DA_AM, reu: 0.4 },
    ]);
    v.da(
      [
        [8, 31],
        [9, 26],
        [13, 24],
        [18, 25],
        [20, 31],
      ],
      0x10141c,
    );
  } else {
    da(v, [
      { cx: 9, cy: 14, rx: 6.6, ry: 13, hat: 375, n: 6, reu: 0.5 },
      { cx: 20, cy: 17, rx: 10, ry: 11.6, hat: 377, n: 8, reu: 0.65, R: DA_XANH },
      { cx: 7, cy: 26, rx: 6, ry: 5, hat: 378, reu: 0.6 },
      { cx: 26, cy: 27, rx: 5, ry: 4.4, hat: 379, R: DA_AM, reu: 0.4 },
    ]);
  }
  phuTuyet(v, { day: 2, ti: 0.85, hat: 381 + d });
  v.vien(VIEN);
  for (const [x, y, n] of [
    [
      [6, 22, 5],
      [9, 23, 3],
      [25, 19, 4],
    ],
    [
      [8, 21, 5],
      [12, 21, 3],
      [21, 21, 4],
    ],
    [
      [16, 21, 4],
      [23, 20, 5],
    ],
    [
      [10, 25, 3],
      [13, 24, 5],
      [17, 25, 3],
    ],
  ][d])
    for (let i = 0; i < n; i++) v.px(x, y + i, i < 2 ? 0xffffff : 0xb4dcec);
  chanTuyet(
    v,
    [
      [0, 13, 25],
      [1, 22],
      [11, 20],
      [2, 22],
    ][d],
    31,
  );
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  nenDa(v, 2, 621 + d);
  da(
    v,
    [
      [
        { cx: 22, cy: 9, rx: 9.4, ry: 7, hat: 391, reu: 0.5, R: DA_XANH },
        { cx: 9, cy: 8.4, rx: 9, ry: 8, hat: 392, n: 8, reu: 0.6 },
      ],
      [
        { cx: 21, cy: 9, rx: 11, ry: 7.4, hat: 424, n: 7, reu: 0.7 },
        { cx: 5, cy: 10.6, rx: 5.6, ry: 5, hat: 426, R: DA_AM, reu: 0.3 },
      ],
      [
        { cx: 6, cy: 9, rx: 6, ry: 6, hat: 395, reu: 0.4 },
        { cx: 25, cy: 9.4, rx: 6.8, ry: 6, hat: 396, R: DA_AM, reu: 0.35 },
        { cx: 15.6, cy: 7.6, rx: 7, ry: 8, hat: 397, n: 6, reu: 0.6 },
      ],
      [
        // phiến nứt đôi
        { cx: 9, cy: 8, rx: 9, ry: 7.6, hat: 428, n: 6, R: DA_XANH, reu: 0.4 },
        { cx: 24, cy: 10, rx: 7.6, ry: 5.8, hat: 430, n: 6, R: DA_XANH, reu: 0.6 },
        { cx: 16, cy: 13, rx: 3.4, ry: 2.8, hat: 431 },
      ],
    ][d],
  );
  phuTuyet(v, { day: 2, ti: 0.7, hat: 399 + d });
  xenMep(v, 621 + d);
  v.vien(VIEN);
  domTuyet(
    v,
    [
      [
        [3, 3],
        [13, 2],
        [24, 4],
      ],
      [
        [6, 4],
        [20, 2],
      ],
      [
        [6, 3],
        [22, 3],
      ],
      [
        [9, 2],
        [16, 4],
        [26, 2],
      ],
    ][d],
    15,
  );
  return v;
}
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  da(
    v,
    d === 0
      ? [
          { cx: 8.4, cy: 14, rx: 6.4, ry: 13.4, hat: 407, n: 8, reu: 0.45 },
          { cx: 5, cy: 25, rx: 4.8, ry: 6, hat: 408, reu: 0.5, R: DA_AM },
          { cx: 11.6, cy: 26, rx: 4.2, ry: 5, hat: 409, reu: 0.4 },
        ]
      : [
          { cx: 9.6, cy: 11, rx: 5.6, ry: 10.6, hat: 403, n: 6, reu: 0.4, R: DA_XANH },
          { cx: 6, cy: 24, rx: 5.8, ry: 7, hat: 404, reu: 0.7 },
        ],
  );
  phuTuyet(v, { day: 3, ti: 1, hat: 405 });
  v.vien(VIEN);
  chanTuyet(v, [0, 9], 31);
  return v;
}
function vach(_m, d) {
  // vách băng: đá dựng, màn nhũ băng; dáng 0 có cửa hang gấu
  const v = new Tranh(32, 48);
  da(
    v,
    d === 0
      ? [
          { cx: 25, cy: 24, rx: 7, ry: 20, hat: 411, R: DA_XANH },
          { cx: 8, cy: 22, rx: 8, ry: 21, hat: 412 },
          { cx: 17, cy: 21, rx: 8, ry: 20.6, hat: 413 },
          { cx: 16, cy: 38, rx: 15, ry: 9.6, hat: 414 },
        ]
      : [
          { cx: 7, cy: 27, rx: 7.4, ry: 17, hat: 415 },
          { cx: 24, cy: 19, rx: 8, ry: 18.4, hat: 416 },
          { cx: 15, cy: 28, rx: 8, ry: 17, hat: 417, R: DA_XANH },
          { cx: 22, cy: 40, rx: 9.6, ry: 7.6, hat: 418 },
          { cx: 7, cy: 41, rx: 7.4, ry: 6.6, hat: 419, R: DA_AM },
        ],
    { n: 8, vat: 0.36, reu: 0.45 },
  );
  phuTuyet(v, { day: 4, ti: 1, hat: 421 });
  for (let y = 9; y < 46; y += 6)
    for (let x = 1; x < 31; x++) {
      const yy = y + Math.round(Math.sin(x * 0.5 + y) * 1.2);
      if (v.dac(x, yy) && bam(x >> 2, y, 423) > 0.55)
        v.px(x, yy, tron(v.mau(x, yy), 0x121822, 0.42));
    }
  if (d === 0) {
    v.da(
      [
        [9, 47],
        [9, 38],
        [13, 32],
        [19, 32],
        [23, 38],
        [23, 47],
      ],
      0x0b0d14,
    );
    v.px(14, 41, 0xffd88a);
    v.px(18, 41, 0xffd88a);
  }
  for (const [x, y, n] of d === 0
    ? [
        [11, 35, 5],
        [13, 33, 8],
        [16, 32, 4],
        [19, 33, 7],
        [21, 36, 4],
        [27, 16, 6],
        [4, 14, 5],
      ]
    : [
        [9, 22, 9],
        [11, 20, 13],
        [13, 21, 10],
        [15, 20, 14],
        [17, 22, 8],
        [26, 14, 6],
        [24, 15, 4],
      ])
    for (let i = 0; i < n; i++) {
      v.px(x, y + i, i < n * 0.5 ? 0xf4fcff : 0xb4dcec);
      if (i < n * 0.6) v.px(x + 1, y + i, 0x86b6cc);
    }
  v.vien(VIEN);
  chanTuyet(v, [0, 7, 22, 27], 47, false);
  return v;
}
function tuongGau() {
  // gấu ngồi nhìn thẳng, hai tay úp gối, trước bệ chén hương
  const v = new Tranh(16, 32);
  da(v, [{ cx: 8, cy: 28.4, rx: 7.8, ry: 3.6, hat: 431, n: 8 }], { R: DA_AM });
  v.vien(VIEN);
  const to = (R, h) => (x, y, s) => tong(R, s * 0.9 + (bam(x, y, h) - 0.5) * 0.14);
  phan(
    v,
    (t) =>
      t.khoi(
        [
          [8, 22, 6, 8, 17, 5.2],
          [3.6, 25.6, 1.8, 5, 25.8, 1.8],
          [12.4, 25.6, 1.8, 11, 25.8, 1.8],
        ],
        to(DA, 433),
        { dinh: 0.6, day: 4 },
      ),
    { tuyet: { day: 2, ti: 0.8, hat: 435 } },
  );
  phan(
    v,
    (t) =>
      t.khoi(
        [
          [6.4, 11.8, 4, 9.6, 11.8, 4],
          [3.8, 8.4, 1.2],
          [12.2, 8.4, 1.2],
          [8, 14, 2.6],
        ],
        to([DA[1], DA[2], DA[3], DA[4], DA[5]], 437),
        { dinh: 0.5, day: 3 },
      ),
    { tuyet: { day: 2, ti: 0.9, hat: 439 } },
  );
  for (const [x, y, c] of [
    [5, 11, 0x14181e],
    [10, 11, 0x14181e],
    [7, 13, 0x1c222a],
    [8, 13, 0x1c222a],
    [7, 14, 0x2c343e],
    [8, 14, 0x2c343e],
    [6, 15, 0x2c343e],
    [9, 15, 0x2c343e],
    // vết mòn hình trăng trên ngực
    [6, 19, DA[5]],
    [7, 20, DA[5]],
    [8, 20, DA[5]],
    [9, 19, DA[5]],
    // chén hương
    [7, 28, 0xa86a3c],
    [8, 28, 0xc88a54],
    [9, 28, 0x7a4a2c],
    [8, 27, 0xe0d8c8],
    [8, 26, 0xf08040],
  ])
    v.px(x, y, c);
  chanTuyet(v, [0, 10], 31);
  return v;
}
function bia(_m, d) {
  const v = new Tranh(16, 32);
  da(v, [{ cx: 8, cy: 28.6, rx: 7.6, ry: 3.2, hat: 441, n: 8, reu: 0.4 }]);
  phan(
    v,
    (t) => {
      for (let y = 5; y < 28; y++)
        for (let x = 3; x < 13; x++) {
          if (y < 7 && (x < 5 || x > 10)) continue;
          if (d === 1 && y < 12 && x > 4 + (y - 5) * 1.4) continue;
          const xx = d === 1 ? Math.round(x - (28 - y) * 0.12 + 1) : x;
          const l = x === 3 ? 0.92 : x === 12 ? 0.2 : 0.56 + (bam(x, y, 443) - 0.5) * 0.14;
          t.px(xx, y, tong(DA_XANH, l));
          // dấu vuốt gấu thay lời thề: ba vệt cào chéo, ánh linh khí còn sót
          if (y > 10 && y < 24 && [0, 1, 2].some((k) => x === 5 + k * 2 + ((y - 10) >> 3)))
            t.px(xx, y, (y + x) % 5 === 0 ? LINH[2] : DA_XANH[0]);
        }
    },
    { tuyet: { day: 3, ti: 1, hat: 445 } },
  );
  chanTuyet(v, [0, 10], 31);
  return v;
}
/** Đèn đá: hộp sáng vàng lạt dưới mái đá phủ tuyết. */
function den(_m, d) {
  const v = new Tranh(16, 32);
  const y0 = d === 0 ? 8 : 14;
  da(v, [
    { cx: 8, cy: 28.4, rx: 6, ry: 3.2, hat: 451, reu: 0.4 },
    { cx: 8, cy: (y0 + 9 + 27) / 2, rx: 2.8, ry: (27 - y0 - 7) / 2, hat: 453, n: 6 },
  ]);
  for (let y = y0; y < y0 + 8; y++)
    for (let x = 4; x < 12; x++)
      v.px(
        x,
        y,
        x === 4 || x === 11 || y === y0 + 7
          ? DA[2]
          : x === 7 && y > y0 + 1
            ? DA[1]
            : y < y0 + 3
              ? 0xe8b860
              : 0xffe8a8,
      );
  phan(
    v,
    (t) => {
      for (let y = 0; y < 6; y++) {
        const w = 1.6 + y * 1.25;
        for (let x = Math.ceil(8 - w); x < 8 + w; x++)
          t.px(x, y0 - 5 + y, DA[Math.max(1, 4 - (x > 9 ? 2 : 0) - (y === 5 ? 1 : 0))]);
      }
    },
    { tuyet: { day: 3, ti: 1, hat: 455 } },
  );
  v.vien(VIEN);
  chanTuyet(v, [0, 10], 31);
  return v;
}
const NGOI = [0x1c2430, 0x303c4c, 0x4a5a6c, 0x6c7e90, 0x9cacb8];
function dinh() {
  const v = new Tranh(32, 32);
  const G = [0x241a1c, 0x44302c, 0x6a4a3c, 0x94694e, 0xbe9470];
  for (let y = 26; y < 31; y++)
    for (let x = 2; x < 30; x++)
      v.px(
        x,
        y,
        y === 26 ? DA[5] : y === 30 ? DA[0] : (x + (y > 28 ? 3 : 0)) % 6 === 0 ? DA[1] : DA[3],
      );
  for (let y = 15; y < 26; y++)
    for (let x = 6; x < 26; x++) v.px(x, y, y < 17 ? 0x14141c : x % 5 === 0 ? 0x1c1a22 : 0x262430);
  // bệ thờ + chén hương, khói
  for (let x = 12; x < 20; x++) for (let y = 21; y < 26; y++) v.px(x, y, y === 21 ? G[4] : G[2]);
  for (const [x, y, c] of [
    [15, 20, 0xc88a54],
    [16, 20, 0x8a5434],
    [15, 19, 0xf08040],
    [16, 18, 0xc8d4dc],
    [15, 17, 0x94a4b0],
    [13, 20, 0xffd88a],
    [18, 20, 0xffd88a],
    [13, 19, 0xfff4d0],
    [18, 19, 0xfff4d0],
  ])
    v.px(x, y, c);
  for (const x of [4, 25])
    for (let y = 14; y < 26; y++) {
      v.px(x, y, G[4]);
      v.px(x + 1, y, G[3]);
      v.px(x + 2, y, G[1]);
    }
  // rèm vải son phai
  for (let x = 7; x < 25; x++)
    for (let y = 14; y < 16 + (x % 4 === 0 ? 1 : 0); y++)
      v.px(x, y, x % 4 === 3 ? 0x6e2c30 : 0xa04840);
  phan(
    v,
    (t) => {
      for (let y = 3; y < 15; y++) {
        const p = (y - 3) / 11;
        const w = 5 + p * 9.4 + p ** 4 * 2;
        for (let x = Math.ceil(16 - w); x < 16 + w; x++)
          if (x >= 0 && x < 32)
            t.px(
              x,
              y,
              y === 14
                ? NGOI[0]
                : tong(NGOI, 0.86 - (x - 6) * 0.018 - p * 0.24 - (x % 3 === 0 ? 0.22 : 0)),
            );
      }
      for (const x of [0, 1, 30, 31]) t.px(x, 12, NGOI[3]);
      for (let x = 11; x < 21; x++) t.px(x, 2, NGOI[4]);
      t.px(10, 1, NGOI[3]);
      t.px(21, 1, NGOI[2]);
    },
    { tuyet: { day: 4, ti: 0.72, hat: 461 } },
  );
  for (const [x, n] of [
    [3, 4],
    [8, 3],
    [14, 2],
    [21, 3],
    [28, 5],
  ])
    for (let i = 0; i < n; i++) v.px(x, 15 + i, i < 2 ? 0xffffff : 0xa8d4e6);
  v.vien(VIEN);
  chanTuyet(v, [0, 26], 31);
  return v;
}
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [4.6, 27.4])
    for (let k = 0; k < 4; k++)
      da(v, [
        {
          cx: x + (k % 2 ? 0.5 : -0.4),
          cy: 27.6 - k * 5.6,
          rx: 4.6 - k * 0.3,
          ry: 4,
          hat: 471 + k + Math.floor(x),
          n: 7,
          reu: 0.25,
          vat: 0.5,
          R: k % 2 ? DA_AM : DA,
        },
      ]);
  v.vien(VIEN);
  phan(v, (t) => t.khoi([[1.4, 7, 2.6, 30.6, 6, 2.4]], vo(DA_XANH, 473), { dinh: 0.4, day: 2.6 }), {
    tuyet: { day: 4, ti: 1, hat: 475 },
  });
  // dây lau buộc xà, dải vải lời thề, sọ gấu giữa xà
  for (const x of [6, 7, 25, 26])
    for (let y = 4; y < 10; y++) v.px(x, y, (x + y) % 2 ? 0xb89a68 : 0x7c6240);
  for (const [x, n, c] of [
    [10, 7, 0xa04840],
    [13, 4, 0xd8d0bc],
    [20, 5, 0xd8d0bc],
    [23, 8, 0xa04840],
  ])
    for (let i = 0; i < n; i++) {
      v.px(x + (i > 3 ? 1 : 0), 9 + i, c);
      v.px(x + 1 + (i > 3 ? 1 : 0), 9 + i, tron(c, 0x101420, 0.35));
    }
  [".sssss.", "ssssssg", "skkskkg", "skkskkg", ".ssksg.", ".gsssg.", "..kgk.."].forEach((h, y) =>
    [...h].forEach((c, x) => {
      if (c !== ".") v.px(13 + x, 5 + y, { s: 0xf0ece0, g: 0xb4ac9c, k: 0x1c1a20 }[c]);
    }),
  );
  chanTuyet(v, [0, 7, 21, 27], 31);
  return v;
}
function tanTich(_m, d) {
  const v = new Tranh(16, 32);
  const cot = (cx, y0, y1, r) => {
    for (let y = y0; y <= y1; y++)
      for (let x = Math.ceil(cx - r); x < cx + r; x++) {
        const u = (x + 0.5 - cx) / r;
        if (y < y0 + 2 + bam(x, 7, 481 + d) * 3) continue; // miệng gãy
        v.px(
          x,
          y,
          tong(DA_AM, 0.62 - u * 0.36 - ((x + 40) % 2 ? 0.1 : 0) - (y % 8 === 7 ? 0.25 : 0)),
        );
      }
  };
  if (d === 0) {
    cot(9, 5, 28, 3.4);
    da(v, [{ cx: 3.6, cy: 27, rx: 3.6, ry: 3.6, hat: 483, reu: 0.6 }]);
  } else if (d === 1) {
    cot(4, 15, 28, 2.8);
    cot(12, 10, 28, 2.8);
    da(v, [{ cx: 8, cy: 28, rx: 5, ry: 3, hat: 485, reu: 0.6 }]);
  } else {
    // mảng tường còn ô cửa tròn
    for (let y = 9; y < 30; y++)
      for (let x = 1; x < 15; x++) {
        if (y < 9 + Math.abs(x - 4) * 0.9 + bam(x, 3, 487) * 3) continue;
        const q = Math.hypot(x - 8.5, y - 21);
        if (q < 3.4) v.px(x, y, q > 2.6 ? DA[4] : 0x151a22);
        else
          v.px(
            x,
            y,
            tong(DA_AM, y % 4 === 3 || (x + (y >> 2) * 3) % 7 === 0 ? 0.25 : 0.68 - x * 0.02),
          );
      }
  }
  phuTuyet(v, { day: 3, ti: 0.9, hat: 489 + d });
  v.vien(VIEN);
  chanTuyet(v, [0, 9], 31);
  return v;
}
function cayDo(_m, d) {
  const v = new Tranh(32, 16);
  phan(
    v,
    (t) =>
      t.khoi(
        d === 0
          ? [
              [4, 9.6, 4, 28, 9, 2.8],
              [18, 8, 1, 21, 2.4, 0.5],
              [25, 9, 0.8, 30, 4, 0.4],
            ]
          : [
              [27, 9.6, 4, 5, 10, 3],
              [12, 8, 1, 9, 2.4, 0.5],
            ],
        vo(GO, 491 + d),
        { dinh: 0.5, day: 3.2 },
      ),
    { tuyet: { day: 3, ti: 0.85, hat: 493 + d } },
  );
  const cx = d === 0 ? 4 : 27.6;
  for (let y = 4; y < 15; y++)
    for (let x = Math.floor(cx - 3); x <= cx + 3; x++) {
      const q = Math.hypot((x + 0.5 - cx) / 2.8, (y + 0.5 - 9.6) / 4.2);
      if (q < 1)
        v.px(x, y, q > 0.82 ? GO[1] : q < 0.36 ? 0x141018 : Math.floor(q * 9) % 2 ? GO[4] : GO[3]);
    }
  chanTuyet(v, [6, 14, 22], 15);
  return v;
}
function thapDa(_m, d) {
  // đá xếp cầu nguyện, dây vải buộc
  const v = new Tranh(16, 32);
  const ds =
    d === 0
      ? [
          [8, 28, 7, 3.4],
          [8.6, 23, 5.6, 3],
          [7.4, 18.6, 4.4, 2.6],
          [8.4, 14.8, 3.2, 2.2],
          [8, 11.4, 2.2, 1.8],
        ]
      : [
          [8, 28, 6.6, 3.2],
          [7.2, 23.4, 4.8, 2.8],
          [8.6, 19.4, 3.2, 2.2],
        ];
  ds.forEach(([cx, cy, rx, ry], i) =>
    phan(
      v,
      (t) =>
        khoiDa(t, { cx, cy, rx, ry, hat: 501 + i + d * 7, n: 8, R: [DA, DA_AM, DA_XANH][i % 3] }),
      { tuyet: { day: 1, ti: i === ds.length - 1 ? 1 : 0.4, hat: 503 + i } },
    ),
  );
  const y = d === 0 ? 20 : 25;
  for (let x = 3; x < 13; x++) v.px(x, y + (x > 5 && x < 11 ? 1 : 0), 0xa04840);
  for (const [a, n] of [
    [12, 5],
    [13, 3],
  ])
    for (let i = 0; i < n; i++) v.px(a + (i >> 1), y + 1 + i, i % 2 ? 0x7a3034 : 0xc0605c);
  chanTuyet(v, [0, 10], 31);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
// Bãi cỏ trống: màu riêng của vùng cho bốn loài dùng chung ở `bai-hoa.mjs`; `LA_BAI` = ba bậc màu lá.
const LA_BAI = [0x3e5450, 0x647c74, 0x9cb0a4];
const BAI_CUC = [
  [0x8c9cb4, 0xd4dfe8, 0xf6fafc, 0xe8c064],
  [0x4c6ca0, 0x88acd8, 0xc4dcf4, 0xf4e8b8],
  [0x8c5478, 0xcc90ac, 0xf0c8d4, 0xf0d484],
];
const BAI_CHUONG = [0x28508c, 0x4884c0, 0x90c4ec, 0xe0f4fc];
const BAI_CO = [0x5c6450, 0x7c8468, 0xa0a484, 0xc4c4a4, 0xe4e0c8];
const BAI_BONG = [0xb4bcc4, 0xf6fafc];
const BAI_LI_TI = [
  [0xb4c4d4, 0xf6fafc],
  [0x4884c0, 0x90c4ec],
];

export const HINH = {
  cuc_tuyet: {
    dang: 3,
    ve: (m, d) => (m < 3 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG, d, LA_BAI)),
  },
  co_bong_gia: {
    dang: 3,
    ve: (m, d) => (m === 0 ? coBong(BAI_CO, BAI_BONG, d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI)),
  },
  tung_tuyet_cao: { dang: 4, ve: tungCao },
  tung_vuot_tan: { dang: 2, ve: tungVuot },
  tung_san_co_thu: { dang: 2, ve: coThu },
  bach_duong_tuyet: { dang: 3, ve: bachDuong },
  thong_gia: { dang: 3, ve: thongGia },
  cay_kho_tuyet: { dang: 3, ve: cayKho },
  cay_non_gia: { dang: 3, ve: cayNon },
  cay_hoa_tuyet: { dang: 3, ve: hoaTuyet },
  tung_lun_da: { dang: 2, ve: tungLun },
  linh_moc_lanh: { dang: 2, ve: linhMoc },
  co_phu_gia: { dang: 3, ve: co },
  hoa_tuyet_nhat: { dang: 3, ve: hoa },
  duong_xi_tuyet: { dang: 2, ve: duongXi },
  nam_xam_xanh: { dang: 2, ve: nam },
  reu_gia_da: { dang: 2, ve: reuGia },
  bui_tuyet_thap: { dang: 3, ve: bui },
  lau_so_bo_bang: { dang: 3, ve: lau },
  thao_suong_lanh: { dang: 2, ve: thao },
  beo_lanh_bo_nuoc: { dang: 2, ve: beo },
  dong_tuyet_dong: { dang: 3, ve: dongTuyet },
  dau_chan_gau: { dang: 1, ve: dauGau },
  canh_gay_qua_thong: { dang: 3, ve: canhGay },
  da_xam_lanh: { dang: 4, ve: daXam },
  da_phu_gia: { dang: 4, ve: daPhuGia },
  da_soi_lanh: { dang: 4, ve: soi },
  da_tang_lon: { dang: 4, ve: daTang },
  da_dai_phu_tuyet: { dang: 4, ve: daDai },
  da_dung_lanh: { dang: 2, ve: daDung },
  vach_bang_hang_gau: { dang: 2, ve: vach },
  tuong_gau_da: { dang: 1, ve: tuongGau },
  bia_the: { dang: 2, ve: bia },
  dinh_tram: { dang: 1, ve: dinh },
  den_da_lanh: { dang: 2, ve: den },
  cong_hoi_linh: { dang: 1, ve: cong },
  tan_tich_mieu: { dang: 3, ve: tanTich },
  cay_do_phu_tuyet: { dang: 2, ve: cayDo },
  thap_da_nguyen: { dang: 2, ve: thapDa },
};
/** Khóm cỏ cao thay bụi lặp ở ô cỏ cao (`GID_BUSH`). */
export const CO_CAO = { so: 6, ve: coCao };
