// Thính Pháp Viên Vương (T-27), 88x80: TRÙM CHƯƠNG Linh Viên Sơn. Vượn trắng nghe kinh trăm năm thành hộ pháp: đứng TRUNG BÌNH TẤN, áo tăng cam vắt chéo hở một vai, chuỗi hạt gỗ lớn, vòng vàng trên trán, tay trước dựng chưởng, vòng kim quang sau lưng.
// Đánh: VƯỢN CHƯỞNG, thu chưởng về hông rồi đẩy ra, bàn tay vàng khổng lồ bay tới. Động tác riêng: KIM CƯƠNG HỘ THỂ, ngồi kiết già chắp tay, chuỗi hạt bung ra bay vòng quanh, chuông vàng úp xuống che thân.
// Chết: vòng kim quang vỡ, ngã ngửa, chuỗi hạt đứt rải trên đất.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { phaThu } from "./trum-thu.mjs";
import { toLongChi } from "./trum-dai-thanh-vien.mjs";
import { haiChan, haiTay, tuTheVien, veVien, xuongVien } from "./xuong-vien.mjs";

const W = 88;
const H = 80;
const DAT = 71;
const PI = Math.PI;
const TRANG = [0x4a4a58, 0x787886, 0xa4a4ae, 0xc8c8ce, 0xe2e2e2, 0xf4f4f0, 0xffffff];
const DA = [0x54302c, 0x8c5648, 0xb87c68, 0xd8a08a, 0xf0c8b0];
const CAM = [0x6c2c08, 0xa04a0c, 0xd06c14, 0xec8c28, 0xf8ac4c, 0xffd084];
const KIM = [0x7c4c0c, 0xb47c18, 0xe4b030, 0xfcdc6c, 0xfffac8];
const GO = [0x2c100c, 0x50201a, 0x843828, 0xb8604c, 0xf0b098];

const CHUONG = [24, -3]; // bàn tay dựng chưởng, tính từ vai
const CHUNG = {
  rong: W,
  dat: DAT,
  hong: [41, 51],
  than: 1.42,
  dai: 17,
  co: [15, -0.3],
  dui: [12, 12],
  tay: [13, 13.4],
  chanX: [23, 58],
  tayV: [[-14, 20], CHUONG],
  r: { hong: 12.6, bung: 14.4, vai: 14, so: 9.6, tay: 6.6, chan: 6.8 },
  saiDi: 11,
  saiChay: 17,
  truDi: 0.62,
  truChay: 0.5,
  nhac: 4,
  ngua: true,
  dong: {},
};
const SO_DO = {
  ...CHUNG,
  dong: {
    tho: (k, t, p) => ({
      // hít vào vươn người, chưởng nâng, tay kia khuỳnh ra; thở ra trùng gối cúi đầu
      tho: 1.8 * p.tho,
      y: 1.2 - 2.4 * p.tho,
      than: 0.06 * p.tho - 0.03,
      dau: [-0.16, -0.08, 0.04, -0.06][k],
      tay: haiTay(
        [-14 - 2.6 * p.tho, 20 - 2.4 * p.tho],
        [CHUONG[0] - Math.sin(t * 2 * PI), CHUONG[1] + 1 - 2.6 * p.tho],
      ),
    }),
    di: (k, t, p) => ({
      tay: [p.tay[0], { v: [CHUONG[0], CHUONG[1] + Math.sin(t * 4 * PI) * 0.7] }],
    }),
    chay: (k, t, p) => ({ tay: [p.tay[0], { v: [22, 9 + Math.sin(t * 4 * PI)] }] }),
    danh: (k) =>
      [
        { x: -1, y: 1, than: 0.06, tay: haiTay([-4, 15], [14, 6]), huong: [null, -0.8] },
        {
          x: -4,
          y: 3,
          than: 0.16,
          dau: -0.06,
          tay: haiTay([-8, 13], [4, 14]),
          huong: [0, 0],
          tu: 1,
        },
        {
          x: -2,
          y: 2,
          than: -0.12,
          ham: 0.6,
          chan: haiChan([-1, 3]),
          tay: haiTay([19, 5], [23, 1]),
          huong: [-1.2, -1.2],
          day: 1,
        },
        {
          x: 0,
          y: 3,
          than: -0.18,
          ham: 1,
          chan: haiChan([-2, 5]),
          tay: haiTay([22, 5], [24, 1]),
          huong: [-1.3, -1.3],
          day: 2,
        },
        {
          x: 0,
          y: 2.6,
          than: -0.14,
          ham: 0.5,
          chan: haiChan([-2, 4]),
          tay: haiTay([20, 6], [23, 2]),
          huong: [-1.3, -1.3],
          day: 3,
        },
        { x: 1, y: 1, tay: haiTay([4, 15], [21, -1]) },
      ][k],
    rieng: (k) =>
      [
        { y: 2, dau: -0.06, tay: haiTay([10, 9], [15, 5]), huong: [-1.3, -1.6], hat: 0 },
        {
          y: 7,
          dau: -0.1,
          mat: 0,
          tay: haiTay([13, 8], [15, 7]),
          huong: [-1.45, -1.6],
          chan: haiChan([4, -5]),
          hat: 0.4,
          chuong: 0.3,
        },
        {
          y: 11,
          dau: -0.12,
          mat: 0,
          tay: haiTay([13, 7], [15, 6]),
          huong: [-1.45, -1.6],
          chan: haiChan([12, -14]),
          hat: 1,
          chuong: 0.7,
        },
        {
          y: 11,
          dau: -0.08,
          tay: haiTay([13, 6.6], [15, 5.6]),
          huong: [-1.45, -1.6],
          chan: haiChan([12, -14]),
          hat: 1.4,
          chuong: 1,
        },
        {
          y: 11,
          dau: -0.08,
          tay: haiTay([13, 6.6], [15, 5.6]),
          huong: [-1.45, -1.6],
          chan: haiChan([12, -14]),
          hat: 1.8,
          chuong: 1,
        },
        {
          y: 5,
          dau: -0.06,
          tay: haiTay([10, 10], [16, 3]),
          huong: [-1.3, -1.6],
          chan: haiChan([3, -4]),
          hat: 0.3,
          chuong: 0.35,
        },
      ][k],
    trung: (k) => ({
      ...tuTheVien("trung", k, CHUNG),
      ...(k < 2 && {
        tay: [haiTay([-14, 2], [21, 4]), haiTay([-10, 13], [18, 10])][k],
        huong: [null, 0],
      }),
    }),
    chet: (k) => ({ ...tuTheVien("chet", k, CHUNG), huong: [null, 0.4] }),
  },
};

const trong = (a, b) => a > 1 && a < W - 2 && b > 1 && b <= DAT + 1;

/** Hạt gỗ tròn bóng. */
function hatGo(v, [x, y], r = 2.3, M = GO) {
  for (let b = Math.floor(y - r - 1); b <= y + r + 1; b++)
    for (let a = Math.floor(x - r - 1); a <= x + r + 1; a++) {
      const d = Math.hypot(a + 0.5 - x, b + 0.5 - y);
      if (!trong(a, b) || d > r + 0.7) continue;
      const s = Math.hypot(a + 0.5 - x + r * 0.35, b + 0.5 - y + r * 0.4) / r;
      v.px(a, b, d > r - 0.2 ? M[0] : s < 0.34 ? M[4] : s < 0.72 ? M[3] : s < 1.1 ? M[2] : M[1]);
    }
}

/** Bàn tay xoè dựng: lòng bàn + bốn ngón theo hướng `g`, ngón cái tách. */
function banTay(v, [x, y], g, to, M, toi = 0) {
  const [c, s] = [Math.cos(g), Math.sin(g)];
  const N = (l, w) => [x + c * l - s * w, Math.min(DAT - 0.4, y + s * l + c * w)];
  lop(
    v,
    (t) => {
      t.khoi([[...N(0.4 * to, 0), 3.5 * to]], (a, b, l) => tong(M, l * 0.86 + 0.06 - toi), {
        dinh: 0.4,
        day: 3,
      });
      t.khoi(
        [[...N(0, 3 * to), 1.3 * to, ...N(3 * to, 5 * to), 1 * to]],
        (a, b, l) => tong(M, l * 0.9 - toi),
        { dinh: 0.3, day: 1.4 },
      );
      for (const [w, l] of [
        [-2.7, 7],
        [-0.9, 8.4],
        [0.9, 8],
        [2.6, 6.6],
      ])
        t.khoi(
          [[...N(2 * to, w * to), 1.15 * to, ...N(l * to, w * 1.12 * to), 0.95 * to]],
          (a, b, q) => tong(M, q * 0.9 + 0.04 - toi),
          { dinh: 0.2, day: 1.3 },
        );
      for (const w of [-1.8, 0, 1.8])
        t.net([N(2.4 * to, w * to), N(6.6 * to, w * 1.1 * to)], M[toi ? 0 : 1]);
    },
    { dam: 0.5, toi: 0x2c1410 },
  );
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: TRANG,
  D: DA,
  mat: 0xffe860,
  vien: 0x1c1820,
  mauThan(u, w, s) {
    // áo tăng vắt chéo từ hông gần lên vai xa, nếp chạy theo đường vắt
    const c = w + 1.4 - u * 0.62;
    if (c > 0) {
      const nep = (((c + u * 0.1) % 4) + 4) % 4;
      if (c < 1.3) return tong(CAM, 0.86);
      return tong(CAM, s * 0.8 + (nep < 1 ? -0.16 : nep > 3 ? 0.12 : 0.02));
    }
    if (((u - 4) / 5) ** 2 + ((w + 0.6) / 4.4) ** 2 < 1) return tong(DA, s * 0.88 + 0.04);
    const l = (((w + bam(Math.round(u / 2.4), 541) * 4) % 4) + 4) % 4;
    return tong(TRANG, s * 0.86 + (l < 1 ? -0.1 : 0.04));
  },
  trenDau(v, x, D, r) {
    // --- vạt áo dưới: từ đai xuống quá gối, che đùi; vẽ ở đây để nằm trên chân gần, dưới tay gần
    const { p, chan } = x;
    const nam = (p.goc ?? 0) > 1.9;
    const [t1, t2] = [x.T(-6.4, -14), x.T(-6.4, 14.4)];
    const [g1, g2] = [chan[1], chan[3]];
    const goi = [g1.gap, g2.gap].map(([a, b]) => [a, Math.min(DAT - 1, b + 5)]);
    const [L, P] = goi[0][0] < goi[1][0] ? goi : [goi[1], goi[0]];
    const giua = [(L[0] + P[0]) / 2, Math.min(DAT - 0.5, Math.max(L[1], P[1]) + (nam ? 0 : 4))];
    const vay = nam
      ? [t1, t2, [Math.max(L[0], P[0]) + 1, DAT - 1], [t1[0] + 3, DAT - 1]]
      : [
          t1,
          t2,
          [P[0] + 3, P[1] - 1],
          [P[0] - 1, P[1] + 2.6],
          giua,
          [L[0] + 1, L[1] + 2.6],
          [L[0] - 4.4, L[1] - 1],
        ];
    const tam = [(t1[0] + t2[0]) / 2, (t1[1] + t2[1]) / 2];
    lop(
      v,
      (t) => {
        t.da(vay, (a, b) => {
          const goc = Math.atan2(a + 0.5 - tam[0], Math.max(2, b + 5 - tam[1]));
          const nep = Math.sin(goc * 13);
          return tong(CAM, 0.5 - goc * 0.16 + nep * 0.2 - (b - tam[1]) * 0.006);
        });
        // gấu vàng
        const day = vay.slice(2);
        for (const e of [0, 1])
          t.net(
            day.map(([a, b]) => [a, b - e]),
            KIM[e ? 3 : 1],
          );
        // đai vàng
        t.da([x.T(-4.4, -14.2), x.T(-4.4, 14.6), x.T(-7.8, 14.4), x.T(-7.8, -14)], (a, b) =>
          ((a + b) >> 1) % 4 ? KIM[2] : KIM[3],
        );
        t.net([x.T(-7.8, -13.8), x.T(-7.8, 14.2)], KIM[0]);
      },
      { dam: 0.6, toi: 0x2c1408 },
    );

    // --- chuỗi hạt: vòng qua vai xuống bụng, mặt chuỗi vàng
    if (p.hat === undefined || p.hat === 0) {
      const dut = nam && p.xep > 0.6;
      if (!dut) {
        const lac = Math.sin((p.tho ?? 0) * 2) * 0.3 - p.x * 0.12;
        for (let i = 0; i <= 10; i++) {
          const g = PI * (i / 10);
          hatGo(v, x.T(10 - Math.sin(g) * 13.6, 3 - Math.cos(g) * 11 + lac * Math.sin(g)), 2.6);
        }
        hatGo(v, x.T(-4.8, 3 + lac), 3.6, KIM);
      }
    }

    // --- đầu: lông má dài, tóc mai, vòng vàng trên trán
    const g = -x.gocDau;
    for (const [a, b, h, l, q] of [
      [-0.62, 0.3, 2.2, 8, 2.8],
      [-0.36, 0.62, 1.95, 8, 2.8],
      [0.9, 0.7, 1.2, 4.6, 1.8],
    ]) {
      const o = D(r * a, r * b);
      const e = [o[0] + Math.cos(g + h) * l, Math.min(DAT, o[1] + Math.sin(g + h) * l)];
      lop(
        v,
        (t) =>
          t.khoi([[...o, q, ...e, 0.6]], (m, n, s) => tong(TRANG, s * 0.9 + 0.08), {
            dinh: 0.4,
            day: 2.6,
          }),
        { dam: 0.35 },
      );
    }
    // lông đỉnh đầu dựng ngả sau
    for (const [a, h, l] of [
      [-0.8, 3.7, 6.4],
      [-0.56, 4.0, 7.4],
      [-0.26, 4.25, 7.6],
      [0.06, 4.45, 6.6],
      [0.36, 4.7, 4.8],
    ]) {
      const o = D(r * a, -r * (0.94 - Math.abs(a + 0.1) * 0.5));
      const e = [o[0] + Math.cos(g + h) * l, Math.max(3, o[1] + Math.sin(g + h) * l)];
      lop(
        v,
        (t) =>
          t.khoi([[...o, 3, ...e, 0.5]], (m, n, q) => tong(TRANG, q * 0.9 + 0.1), {
            dinh: 0.4,
            day: 2.6,
          }),
        { dam: 0.3 },
      );
    }
    // vòng kim cô: hai điểm dày, mặt vòng nạm trước trán
    v.da(
      [
        D(-r * 0.96, -r * 0.3),
        D(r * 0.9, -r * 0.62),
        D(r * 0.92, -r * 0.42),
        D(-r * 0.95, -r * 0.08),
      ],
      KIM[2],
    );
    v.net([D(-r * 0.95, -r * 0.28), D(r * 0.88, -r * 0.6)], KIM[4]);
    hatGo(v, D(r * 0.5, -r * 0.58), 2.2, KIM);
  },
  cam(v, x, k, id) {
    const { p, chan } = x;
    toLongChi(
      v,
      [
        [chan[1], SO_DO.r.chan],
        [chan[0], SO_DO.r.tay],
      ],
      TRANG,
    );
    // vòng cổ tay vàng
    for (const c of [chan[2], chan[0]]) {
      const g = Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]);
      const o = [c.ban[0] - Math.cos(g) * 4.6, c.ban[1] - Math.sin(g) * 4.6];
      const N = (w) => [o[0] - Math.sin(g) * w, o[1] + Math.cos(g) * w];
      if (c === chan[0])
        for (const e of [0, 1])
          v.net(
            [N(-3.6), N(3.6)].map(([a, b]) => [a + Math.cos(g) * e, b + Math.sin(g) * e]),
            KIM[e ? 1 : 3],
          );
    }
    const h = p.huong ?? [null, -PI / 2 + 0.06];
    if (h[1] !== null) banTay(v, chan[2].ban, h[1], id === "rieng" ? 1 : 1.3, DA, 0.1);
    if (h[0] !== null) banTay(v, chan[0].ban, h[0], id === "rieng" ? 1 : 1.3, DA);
    else
      for (const i of [-1.4, 0.4, 2.2])
        v.net(
          [
            [chan[0].ban[0] + i, chan[0].ban[1] + 0.6],
            [chan[0].ban[0] + i + 0.2, chan[0].ban[1] + 2.6],
          ],
          DA[1],
        );
  },
  sau(v, x, D, k, id) {
    const { p, vai } = x;
    const r = SO_DO.r.so;
    const t = phaThu(id, k);
    // mắt: thay mắt nhỏ của khung chung bằng mắt hiền khép hờ, mày trắng
    v.da(
      [
        D(r * 0.08, -r * 0.38),
        D(r * 0.98, -r * 0.4),
        D(r * 0.94, -r * 0.04),
        D(r * 0.1, -r * 0.04),
      ],
      DA[2],
    );
    for (const e of [0.16, 0.66]) {
      v.net([D(r * e, -r * 0.3), D(r * e + 2.8, -r * 0.34)], TRANG[5]);
      if (p.mat) {
        v.net([D(r * e, -r * 0.1), D(r * e + 2.6, -r * 0.12)], 0xffe860);
        v.net([D(r * e, -r * 0.22), D(r * e + 2.6, -r * 0.24)], DA[0]);
        v.px(...D(r * e + 1.7, -r * 0.1).map(Math.floor), 0x402008);
      } else v.net([D(r * e, -r * 0.12), D(r * e + 2.6, -r * 0.08)], DA[0]);
    }
    for (const e of [0.78, 1]) v.px(...D(r * e, r * 0.2).map(Math.floor), DA[0]);

    // --- vòng kim quang sau lưng (chỉ chỗ trống)
    const vo = id === "chet" ? [0.25, 0.6, 1, 1, 1, 1][k] : 0;
    const sang = id === "rieng" ? [0.9, 1, 1, 1, 1, 0.9][k] : 0.84 + 0.1 * Math.sin(t * 2 * PI);
    const c = [
      Math.max(29.4, Math.min(W - 30, vai[0] - 1)),
      Math.max(29.4, Math.min(44, vai[1] - 2)),
    ];
    if (!vo || k < 3)
      for (let b = 2; b < DAT; b++)
        for (let a = 2; a < W - 2; a++) {
          if (v.dac(a, b)) continue;
          const [dx, dy] = [a + 0.5 - c[0], b + 0.5 - c[1]];
          const d = Math.hypot(dx, dy);
          const g = Math.atan2(dy, dx);
          if (vo) {
            // vỡ thành cung, bay xa dần rồi tắt
            const m = Math.floor(((g + PI) / (2 * PI)) * 9);
            const d2 = d - k * 1.2 * bam(m, 542) * 2;
            if (bam(m, 543) < vo * 0.6 || d2 < 23.4 || d2 > 26) continue;
            v.phu(a, b, KIM[3], 0.9 - k * 0.28);
            continue;
          }
          if (d > 23.2 && d < 26.4) v.phu(a, b, KIM[d < 24 ? 4 : d < 25.6 ? 3 : 2], sang);
          else if (d >= 26.4 && d < 27.6) v.phu(a, b, KIM[3], 0.35 * sang);
          else if (d < 23.2 && d > 15) {
            // tia mảnh bên trong, xoay chậm; nửa chu kì động tác lặp dịch đúng một tia
            const q = ((((g + PI) / (2 * PI)) * 16 + t) % 1) - 0.5;
            if (Math.abs(q) < 0.09) v.phu(a, b, KIM[3], 0.6 * sang);
            else v.phu(a, b, KIM[4], 0.12);
          }
        }

    // --- chưởng
    if (p.tu) {
      const [a0, b0] = [
        (x.chan[0].ban[0] + x.chan[2].ban[0]) / 2 + 3,
        (x.chan[0].ban[1] + x.chan[2].ban[1]) / 2,
      ];
      for (let b = -8; b <= 8; b++)
        for (let a = -8; a <= 8; a++) {
          const d = Math.hypot(a, b);
          if (d < 7.4 && trong(a0 + a, b0 + b))
            v.phu(a0 + a, b0 + b, KIM[d < 3 ? 4 : 3], d < 3 ? 1 : 0.85 - d * 0.09);
        }
    }
    if (p.day) {
      const n = p.day;
      // bàn tay kim quang to dần, bay ra mép rồi tan
      const to = [0, 1.5, 2.35, 2.5][n];
      const o = [
        [0, 0],
        [75, 42],
        [75, 44],
        [75, 42],
      ][n];
      const N = (l, w) => [o[0] + w, o[1] - l];
      const hinh = [
        [N(-1.4 * to, 0), 3.6 * to, N(1 * to, 0), 3.6 * to],
        [N(0, -3 * to), 1.3 * to, N(3 * to, -5.2 * to), 1 * to],
        ...[
          [-2.8, 7],
          [-0.95, 8.6],
          [0.95, 8.2],
          [2.8, 6.8],
        ].map(([w, l]) => [N(2 * to, w * to), 1.06 * to, N(l * to, w * 1.1 * to), 0.86 * to]),
      ];
      for (let b = 2; b < DAT; b++)
        for (let a = 40; a < W - 2; a++) {
          let m = 1e9;
          for (const [q0, r0, q1, r1] of hinh) {
            const [dx, dy] = [q1[0] - q0[0], q1[1] - q0[1]];
            const f = Math.max(
              0,
              Math.min(
                1,
                ((a + 0.5 - q0[0]) * dx + (b + 0.5 - q0[1]) * dy) / (dx * dx + dy * dy || 1),
              ),
            );
            m = Math.min(
              m,
              Math.hypot(a + 0.5 - q0[0] - dx * f, b + 0.5 - q0[1] - dy * f) - (r0 + (r1 - r0) * f),
            );
          }
          if (m > 1.6 || (n === 3 && bam(a >> 1, b >> 1, 544) < 0.45)) continue;
          const mo = [0, 0.8, 0.94, 0.6][n];
          v.phu(
            a,
            b,
            m > 0 ? KIM[2] : m > -1.1 ? KIM[4] : KIM[3],
            m > 0 ? mo * 0.7 : m > -1.1 ? mo : mo * 0.8,
          );
        }
      // vệt gió đẩy
      if (n < 3)
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 9; j++) {
            const [a, b] = [o[0] - 8 * to * 0.6 - j, 28 + i * 5.4];
            if (trong(a, b) && !v.dac(Math.round(a), Math.round(b)))
              v.phu(a, b, KIM[4], 0.75 * (1 - j / 9));
          }
    }

    // --- kim cương hộ thể: chuông vàng + chuỗi hạt bay vòng + toà sen ánh sáng
    if (p.chuong) {
      const f = p.chuong;
      const cx = 44;
      const dinh = DAT - 66 * f;
      for (let b = Math.max(3, Math.floor(dinh)); b <= DAT; b++) {
        const q = (b - dinh) / (DAT - dinh || 1); // 0 đỉnh .. 1 miệng
        const rong = 38 * (Math.min(1, q * 2.2) ** 0.5 * (0.84 + 0.16 * q ** 3));
        const nhat = k === 5 ? 0.5 : 1;
        for (let a = Math.ceil(cx - rong); a <= cx + rong; a++) {
          if (a < 2 || a > W - 3) continue;
          const d = rong - Math.abs(a - cx);
          // vành ngoài đặc, thành chuông mờ, vệt bóng dọc bên trái
          if (d < 2) v.phu(a, b, d < 1 ? KIM[2] : KIM[4], 0.94 * nhat);
          else if (!v.dac(a, b)) v.phu(a, b, KIM[3], (d < 7 ? 0.62 - d * 0.05 : 0.24) * nhat);
          else if (d < 7) v.phu(a, b, KIM[3], 0.3 * nhat);
          if (Math.abs(a - cx + rong * 0.72) < 1.6 && q > 0.14 && q < 0.9)
            v.phu(a, b, KIM[4], 0.7 * nhat);
        }
        // đai chuông
        if ([0.3, 0.34, 0.74, 0.78].some((d) => Math.abs(q - d) < 0.5 / (DAT - dinh)))
          for (let a = Math.ceil(cx - rong); a <= cx + rong; a++)
            if (trong(a, b) && !v.dac(a, b)) v.phu(a, b, KIM[4], 0.75);
      }
    }
    if (p.hat > 0) {
      const xa = Math.min(1, p.hat);
      for (let i = 0; i < 12; i++) {
        const g = (i / 12) * 2 * PI + p.hat * 0.9;
        const q = [44 + Math.cos(g) * (12 + 21 * xa), 47 + Math.sin(g) * (6 + 5 * xa) - xa * 2];
        if (Math.sin(g) < 0 && v.dac(Math.round(q[0]), Math.round(q[1]))) continue;
        hatGo(v, q, 2.5);
      }
    }
    if (id === "chet" && k > 2)
      // hạt chuỗi rải trên đất, nảy một nhịp
      for (let i = 0; i < 9; i++) {
        const a = 8 + i * 8.6 + bam(i, 545) * 4;
        const nay = k === 3 ? 7 + bam(i, 546) * 8 : k === 4 ? bam(i, 547) * 4 : 0;
        hatGo(v, [a, DAT - 1.4 - nay], 2.2, i === 4 ? KIM : GO);
      }
    // bụi vàng bay lên
    if (id !== "chet")
      for (let i = 0; i < 9; i++) {
        const q = (t + bam(i, 548)) % 1;
        const [a, b] = [Math.round(6 + bam(i, 549) * 76), Math.round(DAT - 4 - q * 52)];
        if (trong(a, b) && !v.dac(a, b)) v.phu(a, b, tron(KIM[4], KIM[2], q), 0.9 * (1 - q));
      }
  },
};

export const THINH_PHAP_VIEN_VUONG = {
  ma: "T-27",
  w: W,
  h: H,
  rieng: "Kim Cương Hộ Thể",
  chu_thich:
    "Thính Pháp Viên Vương 88x80, 39 khung: vượn trắng hộ pháp đứng tấn, áo tăng cam vắt chéo, chuỗi hạt gỗ, dựng chưởng, vòng kim quang; đẩy chưởng vàng, ngồi thiền chuông vàng úp thân, chết ngã ngửa",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve(id, k) {
    const s = veVien(VE, id, k);
    // bàn chân, nắm tay tì đất: cắt phẳng phần lún
    for (let a = 0; a < W; a++) {
      if (s.alpha(a, DAT + 3) === 255) s.set(a, DAT + 2, VE.vien, 255);
      for (let b = DAT + 3; b < H; b++) if (s.alpha(a, b) === 255) s.set(a, b, 0, 0);
    }
    return s;
  },
};
