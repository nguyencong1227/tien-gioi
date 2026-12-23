// Giao tộc TỰ LÀM của Triều Khư (lô 1 của 137 mã GIU, mục 89, #2378: Q-29 Huyền Băng Giao, Q-30 Hàn Giao Hộ Vệ). CHỜ DUYỆT: chỉ ra trang duyệt,
// game vẫn dùng `drawGiao` (gói `atlas:luyen_hu`) cho tới khi người dùng tick T. Giữ ĐÚNG cỡ khung của gói (66x50, 72x56: bảng `GIAO` của
// gen-assets.mjs; atlas chính chỉ có bí danh mượn hình nên thẻ duyệt ghi cỡ khác), đầu quay sang PHẢI, chân chạm đáy như bản đang dùng, hai nhịp đi.
// Khác bản đang dùng (khối màu phẳng): thân là ỐNG khối có bóng (sáng trên-trái theo thang màu), bụng vảy đốt, viền chọn lọc ngả theo màu khối.
import { bac, mix, sang, thang, Ve } from "../so-sanh-opus/ve.mjs";

export const GIAO_TU_LAM = {
  huyen_bang_giao: {
    ma: "Q-29",
    w: 66,
    h: 50,
    than: 0x2e4f94,
    bung: 0x8ab0e4,
    bang: 0xc4eaff,
    mat: 0xeaffff,
    chu_thich:
      "Huyền Băng Giao 66x50 x2 nhịp: giao dài bò thấp thân ống lam huyền, bốn chân vuốt băng bước chéo, hàng tinh thể băng cao dần về cổ, sừng pha lê, mắt trắng sáng, vệt sương dưới thân",
  },
  han_giao_ho_ve: {
    ma: "Q-30",
    w: 72,
    h: 56,
    than: 0x3b5f8c,
    bung: 0xa4bccf,
    bang: 0xb4d0e6,
    mat: 0xffc860,
    chu_thich:
      "Hàn Giao Hộ Vệ 72x56 x2 nhịp: giao giáp dày, bốn chân trụ giáp gối vuốt xương bước chéo, tấm giáp rêu dọc lưng, đuôi gai quất, gai xương vai, một sừng gãy, sẹo ngang mặt, mắt vàng",
  },
};

const NGAY = "2026-12-21";
export const GIAO_NGAY = NGAY;

/** Đường Catmull-Rom qua các điểm, lấy mẫu dày (~3 mẫu / điểm ảnh). */
function duong(pts) {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 3);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const f = (a, b, c, d) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t * t +
          (-a + 3 * b - 3 * c + d) * t * t * t);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** Vẽ một khung (nhịp `buoc` 0 / 1) của loài `id`; trả `{ w, h, data }` RGBA. */
export function veGiao(id, buoc) {
  const p = GIAO_TU_LAM[id];
  if (!p) throw new Error(`veGiao: không có loài '${id}'`);
  const v = new Ve(p.w, p.h);
  const nhip = buoc % 2 === 1;
  const T = thang(p.than, 5, { toi: 0x0a1028, sang: 0xe8f6ff });
  const B = thang(p.bung, 4, { toi: 0x1a2a44, sang: 0xffffff });
  const I = thang(p.bang, 4, { toi: 0x3a6a9a, sang: 0xffffff });
  const xa = (c) => mix(c, 0x060a18, 0.38);

  /** Elip khối có bóng (pháp tuyến -> bậc thang màu). */
  const khoi = (cx, cy, rx, ry, R, { lech = 0 } = {}) =>
    v.elip(cx, cy, Math.max(0.8, rx), Math.max(0.8, ry), (x, y, nx, ny) =>
      bac(R, Math.max(0, Math.min(1, sang(nx, ny) + lech)), x, y),
    );
  /** Nét dày bằng chuỗi chấm tròn. */
  const net = (x0, y0, x1, y1, day, c) => {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const r = Math.max(0.5, day / 2);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      for (let dy = -r; dy <= r; dy += 0.5)
        for (let dx = -r; dx <= r; dx += 0.5)
          if (dx * dx + dy * dy <= r * r) v.px(x + dx, y + dy, c);
    }
  };
  /** Tinh thể / gai: tam giác đáy (bx±rong, by) đỉnh (dx, dy); mặt trái sáng, mặt phải tối hơn. */
  const gai = (bx, by, dx, dy, rong, R) => {
    v.da(
      [
        [bx - rong, by],
        [dx, dy],
        [bx, by],
      ],
      R[R.length - 1],
    );
    v.da(
      [
        [bx, by],
        [dx, dy],
        [bx + rong, by],
      ],
      R[Math.max(0, R.length - 3)],
    );
  };
  /** Ống thân theo đường `pts`, bán kính `ban(t)`; trả mẫu đường để gắn gai / chân. */
  const ong = (pts, ban, R, Rb, { bung = true, toi = 0 } = {}) => {
    const m = duong(pts);
    for (let i = 0; i < m.length; i++) {
      const t = i / (m.length - 1);
      const [x, y] = m[i];
      khoi(x, y, ban(t), ban(t) * 0.92, R, { lech: 0.04 - toi });
    }
    // bụng vảy đốt: dải sáng nửa dưới ống, đốt tối cách đều
    for (let i = 0; bung && i < m.length; i += 2) {
      const t = i / (m.length - 1);
      const [x, y] = m[i];
      const r = ban(t);
      if (r < 2) continue;
      khoi(x, y + r * 0.6, r * 0.5, r * 0.26, Rb, { lech: 0.05 });
    }
    for (let i = 6; bung && i < m.length; i += 10) {
      const t = i / (m.length - 1);
      const [x, y] = m[i];
      const r = ban(t);
      if (r < 2.5) continue;
      for (let d = r * 0.25; d < r * 0.8; d += 0.5) v.px(x, y + d, Rb[0]);
    }
    return m;
  };

  /** Chi nhiều đoạn qua các điểm [x, y, nửa rộng]: viền tối TÁCH chi khỏi thân, rồi lòng có bóng theo khoảng cách tới trục. */
  const chi = (pts, R, lech = 0.1) => {
    for (const luot of [1, 0]) {
      const best = new Map();
      for (let i = 0; i + 1 < pts.length; i++) {
        const [x0, y0, r0] = pts[i];
        const [x1, y1, r1] = pts[i + 1];
        const l2 = (x1 - x0) ** 2 + (y1 - y0) ** 2 || 1;
        const m = Math.max(r0, r1) + 1.5;
        for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++)
          for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
            const t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / l2));
            const ox = x - x0 - (x1 - x0) * t;
            const oy = y - y0 - (y1 - y0) * t;
            const rr = r0 + (r1 - r0) * t + luot * 0.9;
            const d = Math.hypot(ox, oy) / rr;
            const k = y * p.w + x;
            if (d <= 1 && !(best.has(k) && best.get(k)[0] <= d)) best.set(k, [d, ox / rr, oy / rr]);
          }
      }
      for (const [k, [, nx, ny]] of best) {
        const x = k % p.w;
        const y = (k - x) / p.w;
        const l = Math.max(0.25, Math.min(1, sang(nx * 0.9, ny * 0.9) + lech));
        v.px(x, y, luot ? R[0] : bac(R, l, x, y));
      }
    }
  };
  /** Bàn chân: đệm bẹt + ba vuốt to chúc ra trước; `R` màu da, `Q` màu vuốt, `to` cỡ. Đáy vuốt ở hàng `y`. */
  const ban3 = (x, y, R, Q, to) => {
    chi(
      [
        [x - to * 0.6, y - 2, to * 0.55],
        [x + to * 0.9, y - 1.8, to * 0.5],
      ],
      R,
    );
    for (let i = 0; i < 3; i++) {
      const vx = Math.round(x - to * 0.7 + i * to * 0.95);
      v.px(vx, y - 1, Q[2]);
      v.px(vx + 1, y - 1, Q[1]);
      v.px(vx + 1, y, Q[3]);
      if (to > 3) v.px(vx, y - 2, Q[3]); // bàn to: vuốt dài thêm một hàng
    }
  };

  if (id === "huyen_bang_giao") {
    // --- bóng + vệt sương nơi bò qua
    for (let i = 0; i < 8; i++) v.bong(6 + i * 6, 47.5 - (i % 2), 2.6, 0.9, 110, p.bang);
    v.bong(30, 46.5, 25, 2.6, 80);
    const s = nhip ? 2 : 0; // sóng thân đổi chiều
    const hs = nhip ? 1.6 : 0;
    const pts = [
      [3, 36 - s],
      [9, 41],
      [18, 42],
      [27, 37 + s],
      [35, 39 - s],
      [41, 34],
      [44, 27],
      [47, 21 + hs],
    ];
    const ban = (t) =>
      t < 0.3 ? 1 + (t / 0.3) * 4.6 : t > 0.8 ? 5.6 - ((t - 0.8) / 0.2) * 1.2 : 5.6;
    // dáng bước: chân `truoc` vươn tới, chân kia đạp lùi; nhịp sau đổi chéo (gần-sau cùng xa-trước)
    const TX = T.map((c) => mix(c, 0x0a1430, 0.3));
    const chanBang = (hx, hy, truoc, R, day) => {
      const fx = hx + (truoc ? 4.5 : -3.5);
      const nhac = truoc ? 1.5 : 0; // chân đang vươn nhấc khỏi đất
      chi(
        [
          [hx, hy, day],
          [hx + (truoc ? 3.5 : 1.5), hy + 4.5 - nhac * 0.5, day * 0.6],
          [fx, 44 - nhac, day * 0.42],
        ],
        R,
        R === T ? 0.16 : 0,
      );
      ban3(fx + 1, 46 - nhac, R, I, 2.6);
    };
    chanBang(24, 38, nhip, TX, 3.4);
    chanBang(42, 37, !nhip, TX, 3.2);
    const m = ong(pts, ban, T, B, { toi: 0.16 }); // lam HUYỀN: thân sẫm, chỉ mép trên bắt sáng
    // mũi đuôi: cột băng nhọn chĩa lên-trái
    gai(5, 37 - s, 2.5, 27 - s, 2, I);
    // hàng tinh thể băng dọc lưng, cao dần về cổ
    for (const t of [0.3, 0.42, 0.54, 0.64, 0.74]) {
      const i = Math.round(t * (m.length - 1));
      const [x, y] = m[i];
      const r = ban(t);
      const cao = 4 + (t - 0.3) * 12;
      gai(x, y - r + 1.2, x - 1.2, y - r - cao, 2.4, I);
    }
    // chân phía gần: đùi nở có vảy băng, viền tối tách khỏi thân
    chanBang(17, 39, !nhip, T, 3.8);
    chanBang(37, 36, nhip, T, 4.2);
    for (const [x, y] of [
      [16, 38],
      [18, 40],
      [36, 34],
      [38, 36],
    ]) {
      v.px(x, y, I[2]);
      v.px(x + 1, y + 1, T[1]);
    }
    // đầu: sọ + mõm dài, hàm dưới sáng, sừng pha lê vuốt ra sau, mắt trắng sáng có quầng, nanh băng
    const hx = 49;
    const hy = 17 + hs;
    gai(hx - 3, hy - 3, hx - 11, hy - 11, 1.8, I);
    gai(hx + 1, hy - 4, hx - 4, hy - 14, 2, I);
    khoi(hx, hy, 7.4, 5.6, T, { lech: 0.05 });
    khoi(hx + 6.5, hy + 2, 5.2, 3.4, T, { lech: 0.1 });
    khoi(hx + 4, hy + 4.2, 6.2, 1.6, B, { lech: 0.15 });
    for (const [x, y] of [
      [hx + 4, hy + 5.6],
      [hx + 8, hy + 5.4],
    ]) {
      v.px(x, y, 0xffffff);
      v.px(x, y + 1, 0xd8f0ff);
    }
    for (let yy = -2; yy <= 2; yy++)
      for (let xx = -2; xx <= 2; xx++)
        if (xx * xx + yy * yy <= 5) v.hoa(hx + 2 + xx, hy - 1.5 + yy, 0x9fe0ff, 110);
    v.px(hx + 2, hy - 1.5, p.mat);
    v.px(hx + 3, hy - 1.5, p.mat);
    v.px(hx + 2, hy - 2.5, 0xffffff);
    // hơi lạnh trước miệng
    v.hoa(hx + 13, hy + 3, p.bang, 150);
    v.hoa(hx + 14, hy + 5, p.bang, 110);
  } else {
    // Hàn Giao Hộ Vệ
    v.bong(32, 53, 27, 2.6, 85);
    const s = nhip ? -5 : 0; // đuôi quất lên
    const hs = nhip ? 2 : 0; // đầu nặng gật theo bước
    const A = thang(0x9db6cc, 4, { toi: 0x2a3a4a, sang: 0xf4f8ff }); // tấm giáp
    const X = thang(0xd8d4c4, 4, { toi: 0x5a5448, sang: 0xffffff }); // xương / sừng
    /** Chân trụ: đùi nở -> cổ chân -> bàn vuốt xương to; `truoc` = đang vươn tới và nhấc khỏi đất, ngược lại đạp lùi. */
    const TX = T.map((c) => mix(c, 0x0a1430, 0.34));
    const chanTru = (cx, top, R, truoc) => {
      const fx = cx + (truoc ? 3.5 : -2.5);
      const nhac = truoc ? 2 : 0;
      chi(
        [
          [cx, top, 6],
          [cx + (truoc ? 2.5 : 0.5), top + 5 - nhac * 0.5, 4.2],
          [fx, 48 - nhac, 3.4],
        ],
        R,
        R === T ? 0.1 : 0,
      );
      ban3(fx + 0.5, 52 - nhac, R, X, 4);
      if (R !== T) return;
      // miếng giáp gối
      khoi(cx + (truoc ? 2.8 : 0.6), top + 3.4 - nhac * 0.5, 3.4, 3, T.map(xa));
      khoi(cx + (truoc ? 2.4 : 0.2), top + 3 - nhac * 0.5, 2.8, 2.4, A, { lech: 0.06 });
    };
    // chân phía xa
    chanTru(26, 40, TX, nhip);
    chanTru(47, 40, TX, !nhip);
    // đuôi dày cụt gai xương (trái)
    ong(
      [
        [4, 46 + s],
        [7, 42 + s * 0.4],
        [12, 38],
      ],
      (t) => 1.6 + t * 4.4,
      T,
      B,
    );
    gai(5, 46 + s, 2, nhip ? 33 : 51, 1.4, X); // gai đuôi: rủ xuống / quất ngược lên
    // thân: khối lớn + bụng sáng
    khoi(30, 35, 22.5, 14, T, { lech: 0.17 });
    khoi(26, 44, 11, 4.4, B, { lech: -0.12 });
    for (const x of [21, 25, 29]) for (let y = 41; y < 48; y++) v.px(x + (y > 45 ? 1 : 0), y, B[0]); // đốt bụng
    // tấm giáp dọc lưng: hàng tấm cong có rãnh tối, mép trên sáng, rêu bám mép
    for (let i = 0; i < 6; i++) {
      const x = 13 + i * 6.6;
      const y = 25 + Math.abs(i - 2.6) * 1.5;
      khoi(x, y + 0.4, 4.4, 3.6, T.map(xa)); // rãnh tối giữa các tấm
      khoi(x - 0.6, y, 3.6, 2.9, A, { lech: 0.08 });
      if (i % 2 === 0) {
        v.px(x - 2, y + 2, 0x4f8a58);
        v.px(x - 1, y + 2.6, 0x3a6a44);
        v.px(x - 3, y + 2.6, 0x6aa060);
      }
      if (i === 3) v.px(x + 1, y - 1, A[1]); // vết mòn
    }
    // gai xương ở vai
    gai(40, 24, 38.5, 13, 2.6, X);
    gai(46, 27, 47, 18, 2.2, X);
    // cổ dày + đầu nặng
    ong(
      [
        [40, 33],
        [46, 26 + hs],
        [51, 21 + hs],
      ],
      (t) => 6.2 - t * 1.6,
      T,
      B,
      { bung: false },
    );
    // chân phía gần (sau cổ: bắp vai trước đè lên gốc cổ)
    chanTru(15, 39, T, !nhip);
    chanTru(36, 40, T, nhip);
    const hx = 54;
    const hy = 18 + hs;
    // sừng nguyên (sau) + sừng gãy (trước, mặt gãy lởm chởm)
    gai(hx - 5, hy - 4, hx - 11, hy - 15, 2.2, X);
    v.da(
      [
        [hx - 1, hy - 5],
        [hx - 1.5, hy - 10],
        [hx + 0.5, hy - 9],
        [hx + 1.5, hy - 11],
        [hx + 3, hy - 5],
      ],
      X[2],
    );
    v.px(hx + 0.5, hy - 9, X[0]);
    khoi(hx, hy, 8.6, 7.2, T, { lech: 0.05 });
    khoi(hx + 6, hy + 3, 5.4, 4, T, { lech: 0.1 });
    khoi(hx + 3.5, hy + 5.6, 7, 2, B, { lech: 0.12 });
    // sẹo chéo ngang mặt (sáng, có mép tối)
    for (let k = 0; k < 9; k++) {
      v.px(hx - 5 + k, hy - 3 + k * 0.7, p.bang);
      v.px(hx - 5 + k, hy - 2 + k * 0.7, T[0]);
    }
    // mắt vàng có quầng
    for (let yy = -2; yy <= 2; yy++)
      for (let xx = -2; xx <= 2; xx++)
        if (xx * xx + yy * yy <= 5) v.hoa(hx + 2 + xx, hy - 2 + yy, 0xffe0a0, 100);
    v.px(hx + 2, hy - 2, p.mat);
    v.px(hx + 3, hy - 2, p.mat);
    v.px(hx + 3, hy - 1, 0x2a1a08);
    // nanh
    for (const x of [hx + 4, hx + 8]) {
      v.px(x, hy + 7, 0xffffff);
      v.px(x, hy + 8, 0xd8e4ee);
    }
    v.hoa(hx + 13, hy + 5, p.bang, 140);
  }
  v.vien(mix(p.than, 0x02040c, 0.85), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
