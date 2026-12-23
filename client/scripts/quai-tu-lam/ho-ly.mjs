// HỒ TỘC (cáo) TỰ LÀM (Hồ Lâm Hải, #2556: Q-49..54). CHỜ DUYỆT: chỉ ra trang duyệt; game vẫn mượn khung Hôi Lang / Hắc Hổ đổi màu qua `art`
// (`shared/src/game.ts`) cho tới khi người dùng tick T. Giữ ĐÚNG cỡ khung và đường chân của hình đang mượn (lang 40x40, ho 48x48), quay sang PHẢI, hai nhịp.
// Số đuôi đúng theo tên; số mã theo thứ tự trong `MONSTERS` (đúng cách `ma-co-dinh.py` cấp số).
import { bac, mix, sang, thang, Ve } from "../so-sanh-opus/ve.mjs";
import { co } from "./trum-vien-ho.mjs";

export const HO_LY_NGAY = "2026-12-24";
const nho = { w: 40, h: 40, muon: "lang" };
const lon = { w: 48, h: 48, muon: "ho" };
/** `muon` / `nhuom`: hình đang mượn trong game (khớp `art` của `shared/src/game.ts`, test canh) để dựng ô "hiện tại" ở trang duyệt. */
export const HO_LY_TU_LAM = {
  ngan_ho: {
    ...nho,
    ma: "Q-49",
    ten: "Ngân Hồ",
    nhuom: 0xffe9c4,
    long: 0xb4c0d0,
    tat: 0x4c5468,
    mat: 0x60d0f0,
    chu_thich:
      "Ngân Hồ 40x40 x2 nhịp: cáo lông bạc chạy nhẹ, chân và tai xám sẫm, vệt trăng khuyết trên trán, bụi trăng rơi từ chóp đuôi",
  },
  nhi_vi_linh_ho: {
    ...nho,
    ma: "Q-50",
    ten: "Nhị Vĩ Linh Hồ",
    nhuom: 0xff9fa8,
    long: 0xf0e0dc,
    tat: 0xe07888,
    mat: 0xe02840,
    chu_thich:
      "Nhị Vĩ Linh Hồ 40x40 x2 nhịp: hồ trắng ngồi ngoan như mèo, hai đuôi chóp hồng, nhịp 1 nhắm mắt cười, nhịp 2 mở mắt đỏ lạnh",
  },
  hong_diep_ho: {
    ...lon,
    ma: "Q-51",
    ten: "Hồng Diệp Hồ",
    nhuom: 0xff8a5c,
    long: 0xcc5024,
    tat: 0x3c2020,
    mat: 0xffd860,
    chu_thich:
      "Hồng Diệp Hồ 48x48 x2 nhịp: cáo đỏ phục giữa đống lá phong, lá cháy âm ỉ quanh mình, tàn lửa bay lên",
  },
  huyen_ho: {
    ...nho,
    ma: "Q-52",
    ten: "Huyễn Hồ",
    nhuom: 0xe9b8f0,
    long: 0xa878c8,
    tat: 0x503070,
    mat: 0xfff080,
    chu_thich:
      "Huyễn Hồ 40x40 x2 nhịp: cáo tím ba đuôi, hai bóng ảo mờ đứng lệch hai bên và đổi chỗ theo nhịp",
  },
  ngu_vi_yeu_ho: {
    ...lon,
    ma: "Q-53",
    ten: "Ngũ Vĩ Yêu Hồ",
    nhuom: 0xd07a8c,
    long: 0x9c3850,
    tat: 0x30141e,
    mat: 0xf0f060,
    chu_thich:
      "Ngũ Vĩ Yêu Hồ 48x48 x2 nhịp: cáo đỏ sẫm gầm gừ, năm đuôi xoè, mỗi chóp đuôi mang một mặt nạ người, nhịp 2 các mặt nạ há miệng",
  },
  cuu_vi_thien_ho: {
    ...lon,
    ma: "Q-54",
    ten: "Cửu Vĩ Thiên Hồ",
    nhuom: 0xffd98a,
    long: 0xf0d8a0,
    tat: 0xc07828,
    mat: 0xd04020,
    chu_thich:
      "Cửu Vĩ Thiên Hồ 48x48 x2 nhịp: thiên hồ lông vàng nhạt ngồi thẳng, chín đuôi xoè như chín cành đèn lụa, chóp đuôi sáng luân phiên",
  },
};

/** Vẽ một khung (nhịp `buoc` 0 / 1) của loài `id`; trả `{ w, h, data }` RGBA. */
export function veHoLy(id, buoc) {
  const p = HO_LY_TU_LAM[id];
  if (!p) throw new Error(`veHoLy: không có loài '${id}'`);
  const v = new Ve(p.w, p.h);
  const nhip = buoc % 2 === 1;
  const b = nhip ? 1 : 0;
  const L = thang(p.long, 5, { toi: 0x20142a, sang: 0xfffaf0, cao: 0.6 });
  const X = [L[0], L[0], L[1], L[1], L[2]]; // chi phía xa
  const B = thang(mix(p.long, 0xfff8ec, 0.8), 4, { toi: 0x5a4650, sang: 0xffffff }); // ngực, má, mõm
  const T = thang(p.tat, 4, { toi: 0x140c18, sang: mix(p.tat, 0xffffff, 0.5) }); // tất chân, tai
  const tron = { long: 0, vien: false };

  /** Bộ hình cáo vẽ lên mặt `m` (mặt chính, hoặc mặt phụ khi dựng bóng ảo). */
  const bo = (m) => {
    const { chi, khoiV, chom } = co(m);
    /** Đuôi xù: dày nhất ở hai phần ba, chóp nhọn màu `chop`; `pts` là ba điểm Bézier. */
    const duoi = (pts, day, chop = B, tu = 0.68, R = L) => {
      const [p0, p1, p2] = pts;
      const diem = (t) => {
        const q = 1 - t;
        return [0, 1].map((k) => q * q * p0[k] + 2 * q * t * p1[k] + t * t * p2[k]);
      };
      const r = (t) =>
        day * (0.34 + 0.66 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.86)) ** 0.8);
      // mỗi điểm lấy tiết diện gần nhất trên đường cong rồi tô theo pháp tuyến của tiết diện đó (không chồng đĩa: đuôi giữ được khối sáng tối)
      const ds = Array.from({ length: 41 }, (_, i) => {
        const t = i / 40;
        return [...diem(t), r(t) * (t > 0.9 ? 1 - (t - 0.9) * 7 : 1), t];
      });
      for (const them of [0.9, 0])
        for (let y = 0; y < m.h; y++)
          for (let x = 0; x < m.w; x++) {
            let gan = 9;
            let chon = null;
            for (const [cx, cy, rr, t] of ds) {
              const nx = (x + 0.5 - cx) / (rr + them);
              const ny = (y + 0.5 - cy) / (rr + them);
              const d2 = nx * nx + ny * ny;
              if (d2 < gan) {
                gan = d2;
                chon = [nx, ny, t];
              }
            }
            if (gan > 1) continue;
            const [nx, ny, t] = chon;
            const rang = (((x + y) & 1) - 0.5) * 0.08; // mép chóp răng cưa
            m.px(
              x,
              y,
              them ? R[0] : bac(t + rang > tu ? chop : R, sang(nx * 0.85, ny * 0.85), x, y),
            );
          }
      return diem(1);
    };
    /** Chân mảnh có tất sẫm. */
    const chan = (x, y, r, gx, gy, cx, cy, xa = false) => {
      chi(x, y, r, gx, gy, r * 0.62, xa ? X : L, { long: 0 });
      chi(gx, gy, r * 0.6, cx, cy - 1, r * 0.5, xa ? [T[0], T[0], T[0], T[1]] : T, { long: 0 });
      khoiV(cx + 0.8, cy, r * 0.62, 1.1, xa ? [T[0], T[0], T[0], T[1]] : T, { long: 0 });
    };
    /** Đầu cáo quay phải: tai nhọn cao, má xù, mõm nhọn. `mat`: "mo" | "nham"; `ha` = há miệng. */
    const dau = (x, y, r, { mat = "mo", ha = 0 } = {}) => {
      for (const [ex, dx, xa] of [
        [0.38, 0.22, true],
        [-0.5, -0.3, false],
      ]) {
        const tx = x + ex * r;
        chom(tx, y - r * 0.4, dx * r, -r * 1.3, r * 1.0, L[0]);
        chom(tx, y - r * 0.4, dx * r * 0.9, -r * 1.12, r * 0.72, xa ? L[1] : L[2]);
        chom(tx + r * 0.06, y - r * 0.4, dx * r * 0.7, -r * 0.8, r * 0.36, T[xa ? 1 : 2]);
        m.px(tx + dx * r, y - r * 1.55, T[1]);
      }
      khoiV(x, y, r, r * 0.84, L, { long: 0, lech: 0.05 });
      for (const [ax, ay, dx, dy, c] of [
        [-0.7, 0.1, -0.7, 0.35, B[2]],
        [-0.55, 0.45, -0.5, 0.65, B[1]],
        [-0.15, 0.6, -0.1, 0.65, B[2]],
      ])
        chom(x + ax * r, y + ay * r, dx * r, dy * r, r * 0.6, c);
      if (ha) {
        m.da(
          [
            [x + r * 0.3, y + r * 0.45],
            [x + r * 1.35, y + r * 0.5],
            [x + r * 1.1, y + r * 0.6 + ha],
            [x + r * 0.35, y + r * 0.6 + ha * 0.7],
          ],
          0x6a1420,
        );
        m.net(x + r * 0.4, y + r * 0.62 + ha, x + r * 1.05, y + r * 0.62 + ha, B[1]);
      }
      chi(x + r * 0.3, y + r * 0.32, r * 0.42, x + r * 1.28, y + r * 0.38, r * 0.17, B, {
        ...tron,
        lech: 0.12,
      });
      m.chunhat(
        Math.round(x + r * 1.32),
        Math.round(y + r * 0.2),
        Math.round(x + r * 1.32) + 1,
        Math.round(y + r * 0.2) + 1,
        () => 0x18101c,
      );
      if (ha)
        for (const k of [0.62, 1.12])
          m.chunhat(
            Math.round(x + k * r),
            Math.round(y + r * 0.62),
            Math.round(x + k * r),
            Math.round(y + r * 0.62) + 1,
            () => 0xfffdf0,
          );
      for (const ex of [-0.1, 0.56]) {
        const ix = Math.round(x + ex * r);
        const iy = Math.round(y - r * 0.1);
        if (mat === "nham") {
          m.px(ix - 1, iy, T[0]);
          m.px(ix, iy - 1, T[0]);
          m.px(ix + 1, iy, T[0]);
          continue;
        }
        m.net(ix - 1, iy - 1, ix + 1, iy, T[0]);
        m.px(ix - 1, iy, T[0]);
        m.px(ix, iy, p.mat);
        m.px(ix + (ex < 0 ? -1 : 1), iy + (ex < 0 ? 0 : 1), T[0]);
        m.px(ix, iy + 1, mix(p.mat, T[0], 0.35));
      }
    };
    /** Thân đứng / chạy, cỡ `k` (1 = khung 40), gốc chân `y0`; `s` = biên độ bước. */
    const dung = (x0, y0, k, s, nh) => {
      const P = (x, y) => [x0 + x * k, y0 + y * k];
      chan(...P(11, -13 + nh), 3 * k, ...P(12 + s, -6), ...P(10 + s * 1.7, 0), true);
      chan(...P(22, -13 + nh), 2.7 * k, ...P(24 - s, -6), ...P(24 - s * 1.7, 0), true);
      khoiV(...P(11, -15 + nh), 5.2 * k, 4.8 * k, L);
      khoiV(...P(16.5, -15 + nh), 7 * k, 4 * k, L, { vien: false });
      khoiV(...P(22, -16 + nh), 5.2 * k, 5.2 * k, L);
      khoiV(...P(24, -13.6 + nh), 3 * k, 3.4 * k, B, tron);
      chan(...P(10, -12.6 + nh), 3.5 * k, ...P(9 - s, -6), ...P(9 - s * 1.7, 0));
      chan(...P(21, -12.6 + nh), 3 * k, ...P(21 + s, -6), ...P(21 + s * 1.7, 0));
    };
    /** Thân ngồi thẳng, cỡ `k`. */
    const ngoi = (x0, y0, k, nh = 0) => {
      const P = (x, y) => [x0 + x * k, y0 + y * k];
      chi(...P(10, -7), 3.2 * k, ...P(11, -1.6), 1.7 * k, X, { long: 0 });
      khoiV(...P(4, -6), 6 * k, 6 * k, L);
      chi(...P(4, -9), 5 * k, ...P(9, -16 + nh), 4.4 * k, L);
      khoiV(...P(10, -12 + nh), 3 * k, 5 * k, B, tron);
      khoiV(...P(4.5, -4), 4.6 * k, 3.6 * k, L, { long: 0 });
      khoiV(...P(7.5, -0.4), 3 * k, 1.2 * k, T, { long: 0 });
      chi(...P(8.5, -10), 2.6 * k, ...P(9.4, -3.4), 1.6 * k, L, { long: 0 });
      chi(...P(9.4, -4), 1.5 * k, ...P(9.6, -1), 1.4 * k, T, { long: 0 });
      khoiV(...P(10.6, -0.2), 2 * k, 1.1 * k, T, { long: 0 });
    };
    return { chi, khoiV, chom, duoi, chan, dau, dung, ngoi };
  };
  const { chi, khoiV, chom, duoi, dau, dung, ngoi } = bo(v);

  if (id === "ngan_ho") {
    v.bong(20, 36, 14, 1.8, 85);
    const [cx, cy] = nhip
      ? duoi(
          [
            [12, 22],
            [5, 25],
            [8, 13],
          ],
          3.8,
        )
      : duoi(
          [
            [12, 22],
            [4, 22],
            [8.5, 11.5],
          ],
          3.8,
        );
    dung(5, 35, 0.92, nhip ? 2.4 : -1.8, b);
    dau(28, 17 + b, 5.7);
    // trăng khuyết trên trán
    for (const [x, y] of [
      [26, 12],
      [25, 13],
      [26, 14],
    ])
      v.px(x, y + b, 0xf8fcff);
    // bụi trăng quanh chóp đuôi
    for (const [dx, dy] of nhip
      ? [
          [-2, -3],
          [5, -1],
          [7, 4],
        ]
      : [
          [4, -3],
          [7, 1],
          [-3, 1],
        ]) {
      const x = Math.max(2, Math.round(cx + dx));
      const y = Math.max(5, Math.round(cy + dy));
      v.px(x, y, 0xffffff, 230);
      for (const [i, j] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        v.hoa(x + i, y + j, 0xbfe4ff, 120);
    }
  }

  if (id === "nhi_vi_linh_ho") {
    v.bong(20, 36, 13, 1.8, 85);
    const k = nhip ? 1 : 0;
    duoi(
      [
        [15, 33],
        [4, 35],
        [7.5 - k * 0.5, 18 - k * 2],
      ],
      3.8,
      T,
      0.76,
    );
    duoi(
      [
        [16, 32],
        [7, 26],
        [14 + k, 10.5 - k],
      ],
      3.8,
      T,
      0.76,
    );
    ngoi(12, 35, 0.95, 0);
    dau(22.6, 16 + b, 6, { mat: nhip ? "mo" : "nham" });
    // hoa điền đỏ trên trán
    v.px(22, 12.4 + b, T[2]);
    v.px(21, 11.4 + b, T[2]);
    v.px(23, 11.4 + b, T[2]);
  }

  if (id === "hong_diep_ho") {
    const F = [0x7a1c14, 0xc03418, 0xe86c24, 0xf8b040];
    v.bong(23, 43, 19, 2.2, 90);
    duoi(
      [
        [14, 33],
        [3, 32],
        [11, 15 - b],
      ],
      5,
    );
    // thân phục thấp
    khoiV(15, 33, 8, 7, L);
    chi(16, 33, 6.4, 28, 32 + b * 0.6, 6, L);
    khoiV(30, 34, 4, 4.4, B, tron);
    chi(28, 36, 2.8, 37, 40, 1.9, T, { long: 0 });
    dau(33, 24 + b, 7.6);
    // đống lá phong: lá năm thuỳ xếp so le, che chân
    const la = (x, y, c, k = 1) => {
      for (const [dx, dy] of [
        [0, -3],
        [-3, -1],
        [3, -1],
        [-2, 2],
        [2, 2],
      ])
        chom(x, y, dx * k, dy * k, 2.4 * k, F[c]);
      v.px(x, y, F[Math.min(3, c + 1)]);
    };
    for (const [x, y, c] of [
      [6, 40, 0],
      [14, 41, 0],
      [23, 41, 0],
      [32, 41.5, 0],
      [41, 40, 0],
      [10, 38, 1],
      [19, 39, 1],
      [27, 39.5, 1],
      [37, 40, 1],
      [6, 42, 2],
      [15, 42, 2],
      [23, 42, 1],
      [31, 42, 2],
      [41, 42, 2],
    ])
      la(x, y, c, 1.15);
    // viền lá cháy âm ỉ: chấm than hồng nhấp nháy, tàn lửa bay lên
    for (const [x, y] of nhip
      ? [
          [8, 38],
          [17, 41],
          [28, 40],
          [38, 38],
          [43, 41],
        ]
      : [
          [5, 40],
          [12, 39],
          [21, 39],
          [33, 41],
          [40, 40],
        ]) {
      v.px(x, y, 0xfff0a0);
      v.px(x + 1, y, 0xffb030);
    }
    for (const [x, y] of nhip
      ? [
          [20, 14],
          [41, 13],
          [5, 24],
          [26, 8],
        ]
      : [
          [20, 19],
          [41, 18],
          [5, 29],
          [26, 13],
        ]) {
      v.hoa(x, y, 0xffd060, 230);
      v.hoa(x, y + 1, 0xff7020, 150);
    }
  }

  if (id === "huyen_ho") {
    v.bong(20, 36, 14, 1.8, 85);
    // dựng một con cáo ba đuôi ở mặt phụ rồi in ba lần: hai bóng ảo mờ + con "thật"
    const m = new Ve(p.w, p.h);
    const c = bo(m);
    const chop = thang(0xf0a0e8, 4, { toi: 0x50205c, sang: 0xffffff });
    c.duoi(
      [
        [14, 25],
        [7, 28],
        [8, 18.5 - b],
      ],
      2.5,
      chop,
      0.62,
    );
    c.duoi(
      [
        [14, 24],
        [8, 20],
        [11.5, 12.5 - b],
      ],
      2.5,
      chop,
      0.62,
    );
    c.duoi(
      [
        [15, 24],
        [13, 17],
        [17.5 + b, 11],
      ],
      2.5,
      chop,
      0.62,
    );
    c.dung(8, 35, 0.78, nhip ? 2.2 : -1.8, b);
    c.dau(27, 19.6 + b, 4.9);
    m.vien(mix(p.long, 0x08040c, 0.86), { dam: 0.8 });
    const inBong = (dx, dy, mau, a) => {
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++)
          if (m.s.alpha(x, y) === 255)
            v.s.inside(x + dx, y + dy) && v.s.set(x + dx, y + dy, mix(m.mau(x, y), mau, 0.55), a);
    };
    inBong(nhip ? 4 : -4, nhip ? -3 : -1, 0xff90e0, 105);
    inBong(nhip ? -4 : 4, nhip ? -1 : -3, 0x80a0ff, 105);
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) if (m.s.alpha(x, y) === 255) v.px(x, y, m.mau(x, y));
  }

  if (id === "ngu_vi_yeu_ho") {
    v.bong(23, 43, 18, 2.2, 90);
    const M = [0x6a5048, 0xc8b098, 0xf4e8d4, 0xffffff];
    const n = b * 0.8;
    const mui = [];
    for (const [g, d, e] of [
      [
        [12, 28],
        [5, 37],
        [8, 34.5],
      ],
      [
        [12, 28],
        [3, 27],
        [7.5, 25.6 - n],
      ],
      [
        [13, 27],
        [5, 19],
        [10.5, 16.4 - n],
      ],
      [
        [14, 27],
        [11, 16],
        [18.5 + n, 11.6],
      ],
      [
        [15, 27],
        [18, 19],
        [26.5 + n, 12],
      ],
    ]) {
      duoi([g, d, e], 2.7);
      mui.push(e);
    }
    dung(6, 42, 1.02, nhip ? 1.6 : -1.4, b);
    dau(33.6, 22 + b, 6.8, { ha: nhip ? 4 : 2.4 });
    // mặt nạ người ở chóp mỗi đuôi: bầu dục ngà, hai mắt, miệng khép / há theo nhịp
    for (const [x0, y0] of mui) {
      const x = Math.round(x0);
      const y = Math.round(y0);
      khoiV(x + 0.5, y + 0.5, 2.7, 3.3, M, { long: 0, lech: 0.2 });
      v.px(x - 1, y - 1, 0x201018);
      v.px(x + 1, y - 1, 0x201018);
      if (nhip) v.chunhat(x, y + 1, x, y + 2, () => 0x801828);
      else v.net(x - 1, y + 2, x + 1, y + 2, 0x801828);
    }
  }

  if (id === "cuu_vi_thien_ho") {
    v.bong(23, 43, 18, 2.2, 90);
    // chín đuôi xoè quạt từ gốc lưng; đuôi ngoài vẽ trước
    const G = [20, 36];
    const n = 9;
    const den = [];
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const a = ((192 - i * 24.5) * Math.PI) / 180;
      const r = 20 + (i % 2) * 2;
      const x = G[0] + 2.6 + Math.cos(a) * r * 0.86;
      const y = G[1] - 2.4 - Math.sin(a) * r * 1.16 + (i % 2 === (nhip ? 1 : 0) ? 0.8 : 0);
      const c = [G[0] + 2 + Math.cos(a + 0.34) * r * 0.55, G[1] - Math.sin(a + 0.34) * r * 0.62];
      duoi([G, c, [x, y]], 2.5, T, 0.74);
      den.push([x, y, i]);
    }
    ngoi(17, 42, 1.12, 0);
    dau(29, 19.4 + b * 0.6, 7);
    v.px(28, 15 + b, 0xe04028);
    v.px(27, 14 + b, 0xe04028);
    v.px(29, 14 + b, 0xe04028);
    // đèn lụa ở chóp: nhịp 1 sáng đuôi chẵn, nhịp 2 sáng đuôi lẻ
    for (const [x0, y0, i] of den) {
      const x = Math.round(x0);
      const y = Math.round(y0);
      const rong = i % 2 === (nhip ? 1 : 0);
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (rong && d <= 1.3) v.px(x + dx, y + dy, d < 0.8 ? 0xffffff : 0xfff0a0);
          else if (rong && d <= 3 && !(v.s.alpha(x + dx, y + dy) === 255))
            v.hoa(x + dx, y + dy, 0xffc850, 120);
          else if (!rong && d < 0.8) v.px(x + dx, y + dy, 0xf09040);
        }
    }
    if (n !== den.length) throw new Error("Cửu Vĩ phải đủ chín đuôi");
  }

  // nâng hình lên cho hàng chân gần khung đang mượn (lang ~33, ho ~39) để bóng / thanh máu trong game không lệch
  const nang = p.w === 40 ? 3 : 4;
  const d = v.s.data;
  d.copyWithin(0, nang * p.w * 4);
  d.fill(0, (p.h - nang) * p.w * 4);
  v.vien(mix(p.long, 0x08040c, 0.86), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
