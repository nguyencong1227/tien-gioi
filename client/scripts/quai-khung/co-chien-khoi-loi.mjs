// Cổ Chiến Khôi Lỗi (Q-42), 75x92: khôi lỗi thống lĩnh cao ba trượng bằng đồng cổ, tấm giáp nứt, rêu bám, lõi vàng giữa ngực vẫn cháy, đứng giữ ải chờ hiệu lệnh rút quân.
// Nặng nề: bước nào cũng dồn cả thân. Đánh: nhấc hai nắm đấm qua đầu rồi ĐẬP ĐẤT, đất nứt văng đá. Chết: lõi tắt, khuỵu gối gục về trước.
// Động tác riêng: CỔ TRẬN THỨC TỈNH, dang tay, chữ trận trên giáp sáng dần, lõi toả hào quang.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { lerp } from "./dong-tac.mjs";
import { matLua } from "./giap.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { theMoi, veNguoi } from "./xuong-nguoi.mjs";

const W = 75;
const H = 92;
const DONG = [0x241b10, 0x42331c, 0x64502a, 0x8a6f3e, 0xae9156, 0xd0b67a, 0xeedca6];
const THAN = [0x16120c, 0x2a2317, 0x3e3422, 0x54472e, 0x6c5c3c];
const VANG = [0x8c5410, 0xe09a20, 0xffd860, 0xfffbe0];
const REU = [0x3c5226, 0x587636, 0x7c9a4c];
const DAT = [0x3a3a40, 0x7c7a78, 0xc4beb0];

const SO_DO = {
  rong: W,
  dat: 85,
  hong: [31, 59],
  than: 1.52,
  dai: 21.6,
  co: [10.6, -0.62],
  dui: [12.2, 12.2],
  tay: [13.4, 12.8],
  chanX: [26, 39],
  tayV: [
    [-5, 23.4],
    [13, 20],
  ],
  r: { hong: 9.4, bung: 11, vai: 13.6, so: 7.8, tay: 4.6, chan: 5.4 },
  saiDi: 14,
  saiChay: 19,
  truDi: 0.68,
  truChay: 0.52,
  nhac: 4.4,
  dong: {
    tho: (k) => ({
      tho: [0, 0.5, 1, 0.5][k],
      y: [0, 0, 0.5, 0.5][k],
      than: 0,
      dau: [0, 0, -0.05, -0.05][k],
      mat: 1,
      loi: [0.2, 0.5, 0.8, 0.5][k],
    }),
    chay: (k, t) => ({
      than: -0.16 + 0.03 * Math.cos(t * 4 * Math.PI),
      tay: haiTay(
        [-3 - 13 * Math.cos(t * 2 * Math.PI), 20],
        [10 + 9 * Math.cos(t * 2 * Math.PI), 16],
      ),
      y: 1 - 1.6 * Math.abs(Math.sin(t * 2 * Math.PI)),
      dau: 0.06,
      loi: 0.7,
    }),
    danh: (k) =>
      [
        { x: -1, y: 2, than: 0.02, tay: haiTay([4, 21], [16, 14]), loi: 0.5 },
        {
          x: -2,
          y: 1,
          than: 0.12,
          dau: 0.12,
          chan: haiChan([-1, 1]),
          tay: haiTay([14, -10], [21, -6]),
          loi: 0.8,
        },
        {
          x: -2.4,
          y: -0.4,
          than: 0.2,
          dau: 0.2,
          chan: haiChan([-2, 2]),
          tay: haiTay([11, -22.6], [19, -17.6]),
          loi: 1,
        },
        {
          x: -11,
          y: 12,
          than: -0.76,
          dau: 0.14,
          chan: haiChan([-11, -6]),
          tay: haiTay([12, 22.6], [20, 16.8]),
          loi: 1,
          no: 1,
        },
        {
          x: -11,
          y: 12.2,
          than: -0.8,
          dau: 0.06,
          chan: haiChan([-11, -6]),
          tay: haiTay([12, 22.6], [20, 16.8]),
          loi: 0.7,
          no: 2,
        },
        {
          x: -2,
          y: 4,
          than: -0.24,
          chan: haiChan([-2, 0]),
          tay: haiTay([6, 23], [18, 17]),
          loi: 0.4,
        },
      ][k],
    trung: (k) =>
      [
        { x: -2, y: 1, than: 0.16, dau: 0.26, tay: haiTay([4, 20], [20, 8]), loi: 0.2, toe: 1 },
        { x: -3, y: 2.6, than: 0.08, dau: -0.14, tay: haiTay([2, 22], [18, 14]), loi: 0.1, toe: 2 },
        { x: -1, y: 1, than: 0.02, dau: -0.04, tay: haiTay([-2, 23], [15, 18]), loi: 0.3 },
      ][k],
    chet: (k) =>
      [
        { x: -1.6, y: 1, than: 0.14, dau: 0.3, tay: haiTay([6, 16], [20, 4]), loi: 1, toe: 1 },
        { x: -3, y: 6, than: 0, dau: -0.1, tay: haiTay([-4, 22], [12, 20]), loi: 0.4, toe: 2 },
        {
          x: -7,
          y: 12.6,
          goc: 1.12,
          dau: -0.6,
          chan: haiChan([-10, -9]),
          tay: haiTay([2, 24], [16, 18]),
          loi: 0.15,
          toe: 3,
        },
        {
          x: -11,
          y: 16.4,
          goc: 0.66,
          dau: -0.6,
          chan: haiChan([-14, -14]),
          tay: haiTay([12, 17], [19, 13]),
          loi: 0,
        },
        {
          x: -13,
          y: 17,
          goc: 0.3,
          dau: -0.5,
          chan: haiChan([-16, -17]),
          tay: haiTay([15, 12], [21, 8]),
          loi: 0,
        },
        {
          x: -13,
          y: 17.2,
          goc: 0.2,
          dau: -0.56,
          chan: haiChan([-16.4, -17.6]),
          tay: haiTay([16, 11], [22, 7]),
          loi: 0,
        },
      ][k],
    rieng: (k) => {
      const n = [0.25, 0.65, 1, 1, 0.6, 0.2][k];
      return {
        y: 1.4 * n,
        than: 0.08 * n,
        dau: 0.16 * n,
        chan: haiChan([-2 * n, 2 * n]),
        tay: haiTay([lerp(-5, -15, n), lerp(23, 11, n)], [lerp(13, 23, n), lerp(20, 4, n)]),
        loi: 0.3 + 0.7 * n,
        tran: n,
      };
    },
  },
};

/** Nắm đấm khối: to gần gấp rưỡi cẳng tay, ba khe ngón, vành đồng ở cổ tay. */
function veNam(v, c, toi) {
  const [a, b] = [Math.min(c.ban[0], W - 9), Math.min(c.ban[1], SO_DO.dat - 6)];
  const g = Math.atan2(b - c.gap[1], a - c.gap[0]);
  const [ux, uy] = [Math.cos(g), Math.sin(g)];
  lop(v, (t) => {
    t.khoi(
      [[a - ux * 1.6, b - uy * 1.6, 5, a + ux * 1.6, b + uy * 1.6, 5.2]],
      (x, y, s) => {
        const w = -(x + 0.5 - a) * uy + (y + 0.5 - b) * ux;
        const u = (x + 0.5 - a) * ux + (y + 0.5 - b) * uy;
        if (u > 0.6 && Math.abs((((w + 9) % 3) + 3) % 3) < 0.7) return DONG[1];
        return tong(DONG, s * 0.9 - toi);
      },
      { dinh: 0.5, day: 4 },
    );
    t.net(
      [
        [a - ux * 5 - uy * 4, b - uy * 5 + ux * 4],
        [a - ux * 5 + uy * 4, b - uy * 5 - ux * 4],
      ],
      VANG[toi ? 0 : 1],
    );
  });
}
/** Bàn chân khối đồng: mặt trên vát, đế phẳng. */
function veBanChan(v, c, toi) {
  const [a, b] = c.ban;
  const y = Math.min(b + 3, SO_DO.dat + 2);
  lop(v, (t) =>
    t.da(
      [
        [a - 6, y + 0.4],
        [a - 5.4, y - 5],
        [a - 1, y - 7.4],
        [a + 3.4, y - 6],
        [a + 8, y - 3],
        [a + 8.4, y + 0.4],
      ],
      (m, n) => {
        if (n > y - 1.6) return tong(DONG, 0.24 - toi * 0.6);
        return tong(DONG, 0.74 - toi - (n - y + 7) * 0.055 - (m - a) * 0.012);
      },
    ),
  );
  v.px(a - 3, y - 3.4, DONG[toi ? 3 : 6]);
  v.px(a + 3.4, y - 3, DONG[toi ? 2 : 5]);
}
/** Chữ trận khắc trên giáp (vạch hình học): đường gãy trong hệ thân. */
const TRAN = [
  [
    [-3, -9],
    [0, -9],
    [0, -6],
    [-3, -6],
  ],
  [
    [-3, 4],
    [-1.4, 6],
    [-3, 8],
  ],
  [
    [8, 6],
    [10, 8.6],
    [8, 11],
  ],
];

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: DONG,
  D: THAN,
  quan: [DONG[0], DONG[1], DONG[2], DONG[3], DONG[4]],
  giay: DONG,
  loe: 1.3,
  cheMat: true,
  mat: VANG[2],
  vien: 0x0c0905,
  mauThan(u, w, s) {
    // eo là khớp tối giữa hai khối giáp; ngực chia tấm, có đinh tán và rêu
    if (u < -4.6 && u > -8) return tong(THAN, s * 0.9 + (Math.round(w) % 3 === 0 ? -0.2 : 0.1));
    if (Math.abs(u + 4) < 0.7 || Math.abs(u - 9.4) < 0.5) return DONG[1];
    if (u > -3.4 && u < 9 && Math.abs(w + 3.4) < 0.5) return DONG[1];
    const r = bam(Math.floor(u / 2), Math.floor(w / 2), 41);
    if (u > 3 && w < -2 && r > 0.72) return tong(REU, s);
    // vết nứt chéo
    if (Math.abs(w - 4 + (u - 2) * 0.7 + Math.sin(u * 1.7)) < 0.45 && u < 6 && u > -3)
      return DONG[0];
    return tong(DONG, s * 0.9 + (r - 0.5) * 0.08);
  },
  sauLung(v, x) {
    veBanChan(v, x.chan[3], 0.26);
    veNam(v, x.chan[2], 0.22);
  },
  trenThan(v, x) {
    const { p } = x;
    veBanChan(v, x.chan[1], 0);
    const loi = p.loi ?? 0.4;
    // đai hông: tấm che đùi
    lop(v, (t) => {
      const [a, b] = x.hong;
      const y = Math.min(b, SO_DO.dat - 9);
      t.da(
        [
          [a - 9, y - 3],
          [a + 9.4, y - 3],
          [a + 8, y + 4],
          [a + 3, y + 8],
          [a - 3, y + 8],
          [a - 8, y + 4],
        ],
        (m, n) => tong(DONG, 0.7 - (m - a) * 0.02 - (n - y) * 0.04),
      );
      t.net(
        [
          [a - 9, y - 3],
          [a + 9.4, y - 3],
        ],
        VANG[1],
      );
      t.net(
        [
          [a, y - 1],
          [a, y + 7],
        ],
        DONG[1],
      );
    });
    // chữ trận
    const c = p.tran ? (p.tran > 0.9 ? VANG[3] : VANG[2]) : loi > 0.6 ? VANG[1] : DONG[2];
    for (const n of TRAN)
      v.net(
        n.map(([a, b]) => x.T(a, b)),
        c,
      );
    // lõi: vành đồng, cầu lửa
    const [cx, cy] = x.T(2.4, 8).map((a) => a);
    for (let j = -6; j <= 6; j++)
      for (let i = -6; i <= 6; i++) {
        const d = Math.hypot(i, j);
        if (d > 5.6) continue;
        const [a, b] = [Math.round(cx) + i, Math.round(cy) + j];
        if (b > SO_DO.dat) continue;
        if (d > 4.3) v.px(a, b, d > 5 ? DONG[0] : DONG[i + j < 0 ? 6 : 3]);
        else if (loi <= 0) v.px(a, b, d > 3 ? THAN[0] : THAN[bam(i, j, 3) > 0.7 ? 3 : 1]);
        else {
          const q = d - loi * 1.8 + Math.hypot(i + 1.2, j + 1.2) * 0.3;
          v.px(a, b, VANG[q < 0.9 ? 3 : q < 2.5 ? 2 : q < 4 ? 1 : 0]);
        }
      }
  },
  trenDau(v, x, D, r) {
    const cham = (a, b) => {
      const q = D(a * r, b * r);
      return [q[0], Math.min(q[1], SO_DO.dat)];
    };
    lop(
      v,
      (t) => {
        // sừng gãy phía sau, mào giữa
        t.da([cham(-0.9, -0.9), cham(-1.5, -1.7), cham(-0.4, -1.1)], DONG[5]);
        t.da([cham(-0.4, -1), cham(-0.1, -2.1), cham(0.5, -2), cham(0.6, -1)], (a, b) =>
          (a + b) % 5 < 1 ? VANG[1] : DONG[4],
        );
        const [o, q] = x.dau;
        t.da(
          [
            cham(-1, -0.9),
            cham(-0.6, -1.16),
            cham(0.8, -1.16),
            cham(1.06, -0.8),
            cham(1.12, 0.4),
            cham(0.8, 1.06),
            cham(-0.9, 1.06),
          ],
          (a, b) => tong(DONG, 0.7 - (a - o) * 0.024 - (b - q) * 0.034),
        );
      },
      { dam: 0.45 },
    );
    v.da([cham(-0.2, -0.3), cham(1.12, -0.3), cham(1.12, 0.16), cham(-0.2, 0.16)], 0x0c0804);
    v.net([cham(-0.96, -0.5), cham(1.04, -0.5)], VANG[1]);
    // hàm lưới sắt
    for (const a of [0.24, 0.52, 0.8]) v.net([cham(a, 0.44), cham(a, 0.9)], DONG[0]);
    v.px(...cham(-0.66, 0.7), DONG[6]);
    v.px(...cham(-0.66, -0.76), DONG[6]);
    // vết nứt + rêu trên đỉnh
    v.net([cham(-0.3, -1.06), cham(-0.44, -0.8), cham(-0.2, -0.62)], DONG[0]);
    for (const [a, b, m] of [
      [-0.86, -0.92, 1],
      [-0.72, -0.98, 2],
      [-0.86, -0.78, 0],
      [-0.6, -1, 1],
    ])
      v.px(...cham(a, b), REU[m]);
  },
  cam(v, x) {
    const c = x.chan[0];
    veNam(v, c, 0);
    // khớp khuỷu tối + bản lề đồng
    v.khoi([[...c.gap, 3.6]], (a, b, s, f) => (f < 1.2 ? tong(THAN, s) : tong(DONG, s)), {
      dinh: 0.4,
      day: 2.4,
    });
    v.px(...c.gap, VANG[1]);
    // giáp vai lớn hai tầng, rêu trên đỉnh
    const [a, b0] = [c.goc[0] - 1.6, c.goc[1]];
    const b = Math.min(b0, SO_DO.dat - 11);
    lop(
      v,
      (t) => {
        t.khoi([[a - 1, b + 4.4, 7]], (m, n, s) => tong(DONG, s * 0.8 - 0.1), {
          dinh: 0.4,
          day: 4,
        });
        t.khoi(
          [[a - 1, b - 1.4, 8.2]],
          (m, n, s, f) => {
            if (f < 1) return n > b ? VANG[1] : VANG[0];
            if (n < b - 5 && bam(m >> 1, n, 17) > 0.45) return tong(REU, s * 0.9);
            return tong(DONG, s * 0.96);
          },
          { dinh: 0.4, day: 5.4 },
        );
      },
      { dam: 0.5 },
    );
    const c2 = x.p.tran ? VANG[3] : (x.p.loi ?? 0.4) > 0.6 ? VANG[1] : DONG[1];
    v.net(
      [
        [a - 4, b - 1],
        [a - 1, b - 4],
        [a + 2, b - 1],
        [a - 1, b + 2],
        [a - 4, b - 1],
      ],
      c2,
    );
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    const loi = p.loi ?? 0.4;
    if (loi > 0)
      matLua(v, D, SO_DO.r.so, [VANG[1], VANG[2], VANG[3]], {
        y: -0.06,
        x: [0.14, 0.66],
        chay: loi > 0.9 ? 2 : 0,
      });
    const trong = (a, b) => a > 1 && b > 1 && a < W - 2 && b <= SO_DO.dat;
    const [cx, cy] = x.T(2.4, 8);
    if (p.toe)
      // mảnh đồng văng, tia lửa ở chỗ nứt
      for (let i = 0; i < 10; i++) {
        const g = bam(i, 5) * 2 * Math.PI;
        const r = 7 + p.toe * 5 + bam(i, 6) * 7;
        const [a, b] = [cx + Math.cos(g) * r, cy - 3 + Math.sin(g) * r * 0.9];
        if (trong(a, b) && trong(a + 1, b)) {
          v.px(a, b, i % 3 ? VANG[2] : DONG[5]);
          if (i % 2) v.px(a + 1, b, i % 3 ? VANG[1] : DONG[3]);
        }
      }
    if (p.no) {
      // đất nứt dưới nắm đấm, đá văng, bụi
      const m = Math.min(x.chan[0].ban[0] + 5, W - 17);
      // vòng bụi toả sát đất
      for (let i = 0; i < 60; i++) {
        const g = -(i / 59) * Math.PI;
        const r = p.no === 1 ? 10 : 15;
        for (const q of [0, 1, 2]) {
          const [a, b] = [m + Math.cos(g) * (r + q), SO_DO.dat + Math.sin(g) * (r + q) * 0.42];
          if (trong(a, b) && !v.dac(Math.round(a), Math.round(b)))
            v.phu(a, b, DAT[2], (p.no === 1 ? 0.85 : 0.5) - q * 0.15);
        }
      }
      // khe nứt gãy khúc, lửa vàng bên dưới
      for (const h of [-1, 1]) {
        let b = SO_DO.dat;
        for (let i = 0; i < 15; i++) {
          b = SO_DO.dat + (bam(i, h + 3) > 0.5 ? 1 : 0);
          const a = m + h * i;
          if (!trong(a, SO_DO.dat)) break;
          v.px(a, b, 0x1a140c);
          v.px(a, b === SO_DO.dat ? b + 1 : b - 1, i < 10 ? VANG[i < 5 ? 2 : 1] : DAT[0]);
        }
      }
      for (let i = 0; i < 11; i++) {
        const g = -0.15 - (i / 10) * 1.7;
        const r = (p.no === 1 ? 11 : 17) + bam(i, 13) * 8;
        const [a, b] = [m + Math.cos(g) * r, SO_DO.dat - 2 + Math.sin(g) * r * 0.9];
        if (!trong(a, b) || !trong(a + 2, b + 1)) continue;
        for (const [dx, dy, c] of [
          [0, 0, 2],
          [1, 0, 1],
          [0, 1, 1],
          [1, 1, 0],
          [2, 1, 0],
        ])
          if (i % 3 || dx < 2) v.px(a + dx, b + dy, DAT[c]);
      }
    }
    if (p.tran) {
      // hào quang: hai vành trận quanh lõi, vành ngoài đứt nét xoay theo khung
      const r0 = 14 + k * 3.4;
      for (let i = 0; i < 120; i++) {
        const g = (i / 120) * 2 * Math.PI;
        for (const [r, net, c] of [
          [r0, true, VANG[2]],
          [r0 + 3, (i + k * 3) % 10 < 5, VANG[1]],
        ]) {
          const [a, b] = [cx + Math.cos(g) * r, cy + Math.sin(g) * r].map(Math.round);
          if (net && trong(a, b) && !v.dac(a, b)) v.phu(a, b, c, 0.35 + 0.55 * p.tran);
        }
      }
      // tia sáng toả từ lõi
      for (let i = 0; i < 8; i++) {
        const g = (i / 8) * 2 * Math.PI + 0.2;
        for (let r = 6; r < 6 + 9 * p.tran; r++)
          v.phu(cx + Math.cos(g) * r, cy + Math.sin(g) * r, VANG[3], 0.75 * (1 - (r - 6) / 10));
      }
    }
    if (id === "chet" && k > 2)
      // lõi tắt: khói mỏng bốc lên
      for (let i = 0; i < 7; i++) {
        const [a, b] = [cx + Math.sin(i * 1.3 + k) * 3, cy - 14 - i * 3 - (k - 3) * 4];
        if (trong(a, b) && !v.dac(Math.round(a), Math.round(b)))
          for (const dx of [0, 1]) v.phu(a + dx, b, 0xb8b0a0, 0.5 - (k - 3) * 0.12);
      }
  },
};
/** Gục xuống: nâng thân dày lên cho bụng, ngực không lún dưới mặt đất. */
const soDo = (id, k) =>
  id === "chet" && k > 1 ? { ...SO_DO, dat: SO_DO.dat - (k > 4 ? 2 : k > 3 ? 1.6 : 1) } : SO_DO;
export const CO_CHIEN_KHOI_LOI = {
  ma: "Q-42",
  the: theMoi("Q-42", "Cổ Chiến Khôi Lỗi", W, H),
  w: W,
  h: H,
  rieng: "Cổ trận thức tỉnh",
  chu_thich:
    "Cổ Chiến Khôi Lỗi 75x92, 39 khung: khổng lồ đồng cổ nứt rêu, bước nặng, lao tới, hai nắm đập đất nứt, trúng đòn, lõi tắt quỳ gục, chữ trận sáng toả hào quang",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, soDo(id, k)),
  ve: (id, k) => veNguoi({ ...VE, soDo: soDo(id, k) }, id, k),
};
