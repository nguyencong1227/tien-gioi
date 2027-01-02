// NPC NHIỀU KHUNG (#2864, QUYET_DINH_M3 mục 100.3), CHỜ DUYỆT, chưa vào game: mỗi người đứng thở + một động tác theo nghề.
// Khung gốc là hình NPC đã duyệt: `drawNpcSpriteTuLam(id, P)` (gen-assets.mjs) vẽ từng phần theo tư thế `P`; thiếu `P` thì ra đúng hình cũ.
//
// `P`: `co` + `goc` = cỡ ô và chỗ đặt khung 36x42; `[dx, dy]` nguyên cho từng phần: `dau` (đầu, tóc, râu), `tayT` / `tayP` (tay trái / phải nhìn từ người xem,
// kèm đồ cầm ở tay đó), `vat` (đồ dựng bên phải), `den` (đèn lồng + quầng), `nep` (nếp vạt); `bo` = các phần KHÔNG vẽ (tư thế tự vẽ thay); `nham` = nhắm mắt;
// `lua` = [cao, nghiêng] của lửa lò; `quang` = độ lớn quầng đèn; `sau` / `truoc` / `cuoi` = nét riêng vẽ sau lưng, trước thân (dưới râu), trên cùng.

import { NPC_DONG_TAC_CHO_DUYET } from "./dong-tac-an-gia.mjs";
import { NPC_DONG_TAC_DONG_PHU } from "./dong-tac-dong-phu.mjs";
import { NPC_DONG_TAC_HAN_GIAO } from "./dong-tac-han-giao.mjs";
import { NPC_DONG_TAC_SA_O } from "./dong-tac-sa-o.mjs";
import { NPC_DONG_TAC_SU_GIA } from "./dong-tac-su-gia.mjs";
import { NPC_DONG_TAC_UY_VAN } from "./dong-tac-uy-van.mjs";

const TAU = Math.PI * 2;
const rad = (d) => (d * Math.PI) / 180;

/** Bề mặt vẽ lệch `(dx, dy)`: cùng các phép vẽ của `Surface`, toạ độ vẫn theo khung gốc 36x42. */
export function lech(s, dx, dy) {
  if (!dx && !dy) return s;
  return {
    set: (x, y, ...r) => s.set(x + dx, y + dy, ...r),
    rect: (x, y, ...r) => s.rect(x + dx, y + dy, ...r),
    erase: (x, y, ...r) => s.erase(x + dx, y + dy, ...r),
    ellipse: (x, y, ...r) => s.ellipse(x + dx, y + dy, ...r),
    circle: (x, y, ...r) => s.circle(x + dx, y + dy, ...r),
    ring: (x, y, ...r) => s.ring(x + dx, y + dy, ...r),
    line: (a, b, c, d, ...r) => s.line(a + dx, b + dy, c + dx, d + dy, ...r),
    tri: (a, b, c, d, e, f, ...r) => s.tri(a + dx, b + dy, c + dx, d + dy, e + dx, f + dy, ...r),
  };
}

/** Điểm cách `(x, y)` một đoạn `u` dọc hướng `goc` (độ, 0 = sang phải, 90 = xuống) và `v` sang bên phải hướng đó. */
export const diem = (x, y, goc, u, v = 0) => {
  const [c, n] = [Math.cos(rad(goc)), Math.sin(rad(goc))];
  return [x + c * u - n * v, y + n * u + c * v];
};

/** Cánh tay hai khúc: tay áo từ vai tới khuỷu (loe), cẳng tay tới bàn tay. `tran` = cẳng tay trần (áo xắn). */
export function canhTay(s, K, [vx, vy], [kx, ky], [tx, ty], { toi = false, tran = false } = {}) {
  const ao = toi ? K.robeD : K.robe;
  s.line(vx, vy, kx, ky, ao, 5);
  if (tran) s.line(kx, ky, tx, ty, K.SKIN, 3);
  else {
    s.line(kx, ky, tx, ty, ao, 4);
    s.line(kx, ky + 1.4, tx, ty + 1.4, toi ? K.robeDD : K.robeD, 1);
    s.circle(kx + (tx - kx) * 0.78, ky + (ty - ky) * 0.78, 1.9, toi ? K.trimD : K.trim);
  }
  s.circle(tx, ty, 1.7, K.SKIN);
  s.set(Math.round(tx) + 1, Math.round(ty) + 1, K.SKIN_D);
}

/** Nhịp thở chung 8 khung: đầu hạ trước, tay theo sau một khung, chớp mắt một lần. Khung 0 là đúng hình đã duyệt. */
const DAU = [0, 0, 0, 1, 1, 1, 0, 0];
const TAY = [0, 0, 0, 0, 1, 1, 1, 0];
const tho = (f) => ({
  dau: [0, DAU[f]],
  tayT: [0, TAY[f]],
  tayP: [0, TAY[f]],
  vat: [0, 0],
  nep: [[0, 0, 0, 1, 1, 1, 0, 0][f], 0],
  nham: f === 5,
});

// ---------- thợ rèn ----------
const LO_REN = { co: [54, 48], goc: [1, 6] };
/** Đe sắt trên đôn gỗ bên phải thợ rèn, phôi thép nung đặt trên mặt đe (`nong` 0..1). */
function de(s, nong) {
  s.ellipse(43.5, 38, 7, 2.4, 0x000000, 75);
  s.rect(40, 33, 8, 5, 0x6b4a2c);
  s.rect(40, 33, 2, 5, 0x8a6540);
  s.rect(40, 35, 8, 1, 0x3a3d44);
  s.rect(42, 31, 4, 2, 0x4c5058);
  s.rect(38, 28, 12, 3, 0x6e737b);
  s.rect(38, 28, 12, 1, 0xb4bac2);
  s.tri(37, 28, 37, 30, 35.4, 28.4, 0x8a9098);
  s.rect(38, 30, 12, 1, 0x4c5058);
  s.rect(40, 26, 8, 2, nong > 0.6 ? 0xff8a2a : 0xc8523a);
  s.rect(42, 26, 4, 1, nong > 0.6 ? 0xffe08a : 0xff8a2a);
}
/** Búa rèn cầm ở `(x, y)`, cán chỉ hướng `goc`: cùng màu và cỡ với búa của hình gốc. */
function bua(s, K, x, y, goc) {
  const o = (u, v) => diem(x, y, goc, u, v);
  s.line(...o(-5, 0), ...o(12, 0), K.WOOD, 2);
  s.line(...o(-4, -0.6), ...o(10, -0.6), 0x8a5f38, 0.8);
  const khoi = (u0, u1, v0, v1, c) =>
    K.quad(s, ...o(u0, v0), ...o(u1, v0), ...o(u1, v1), ...o(u0, v1), c);
  khoi(11, 15.4, -3.4, 3.4, 0x6e737b);
  khoi(14.4, 15.4, -3.4, 3.4, 0xb4bac2);
  khoi(11, 15.4, 2, 3.4, 0x4c5058);
}
const TIA = [
  [-5, -3],
  [-3, -6],
  [1, -7],
  [5, -5],
  [7, -2],
  [-7, 0],
];
function tiaLua(s, xa, mau) {
  TIA.forEach(([x, y], i) => {
    if (xa > 1 && i % 2) return;
    s.set(44 + x * xa, 25 + y * xa + (xa > 1 ? 1 : 0), mau[i % mau.length]);
  });
}
/** [góc búa, bàn tay, khuỷu, đầu, tia lửa] của từng khung đập. */
const REN = [
  null,
  [-100, [29, 21], [29, 26], [0, 0], 0],
  [-128, [28, 14], [31, 19], [-1, -1], 0],
  [-62, [32, 16], [31, 20], [0, 0], 0],
  [4, [30.6, 22.4], [28.6, 24], [1, 1], 1],
  [-14, [31, 21.6], [28.8, 24], [1, 1], 1.7],
  [-46, [31, 22], [29, 25], [0, 1], 0],
  [-76, [30, 25], [28, 25.6], [0, 0], 0],
];
const renSat = (f) => {
  if (!REN[f]) return { sau: (s) => de(s, 0) };
  const [goc, tay, khuyu, dau, tia] = REN[f];
  return {
    dau,
    tayT: [0, f === 4 || f === 5 ? 1 : 0],
    nham: f === 4,
    bo: ["vat", "tayP"],
    sau: (s) => de(s, f >= 4 && f <= 6 ? 1 : 0),
    cuoi(s, K) {
      bua(s, K, ...tay, goc);
      canhTay(s, K, [25.4, 21.6], khuyu, tay, { toi: true, tran: true });
      if (tia) tiaLua(s, tia, [0xffe08a, 0xff8a2a, 0xfff6d0]);
    },
  };
};

// ---------- dược sư ----------
/** Hồ lô có miệng chỉ hướng `goc`, tâm bầu lớn ở `(x, y)`. */
function hoLo(s, x, y, goc, nut, ti = 1) {
  const o = (u, v = 0) => diem(x, y, goc, u * ti, v * ti);
  s.circle(...o(0), 3.3 * ti, 0xc9922c);
  s.circle(...o(-0.8, 0.8), 2 * ti, 0xa87420);
  s.circle(...o(4.2), 2.2 * ti, 0xd8a63a);
  s.circle(...o(2.4), 1.4 * ti, 0xa31d1d);
  s.line(...o(6), ...o(7.2), nut ? 0xa31d1d : 0x5c3d24, 1.4);
  s.set(...o(0.6, -1.6), 0xf2cf6a);
  s.set(...o(4.6, -0.8), 0xffe9a8);
}
/** Chén sứ men lam, `day` = mức thuốc 0..2. */
function chen(s, x, y, day) {
  s.rect(x - 3, y, 7, 1, 0xf0ece1);
  if (day) s.rect(x - 2, y, 5, 1, day > 1 ? 0xa8e68a : 0x5f9a58);
  s.rect(x - 2, y + 1, 5, 1, 0xd8dee4);
  s.rect(x - 2, y + 2, 5, 1, 0x4a6fb0);
  s.rect(x - 1, y + 3, 3, 1, 0xa9b4be);
}
/** [góc miệng, tâm bầu, chén, dòng thuốc, mức thuốc, nút] */
const ROT = [
  null,
  [-90, [28.6, 27], [11, 30], 0, 0, true],
  [-125, [27.6, 24.6], [14, 31], 0, 0, false],
  [164, [26.4, 24], [17, 31], 1, 1, false],
  [152, [26, 22.6], [17, 31], 2, 1, false],
  [152, [26, 22.6], [17, 31], 2, 2, false],
  [-160, [27, 24], [15, 31], 0, 2, false],
  [-96, [28.4, 27], [12, 30], 0, 2, true],
];
const rotThuoc = (f) => {
  if (!ROT[f]) return {};
  const [goc, bau, ch, dong, day, nut] = ROT[f];
  return {
    dau: [0, f >= 3 && f <= 5 ? 1 : 0],
    bo: ["vat", "tayT", "tayP"],
    truoc(s, K) {
      canhTay(s, K, [11.4, 21.6], [9.8, 27], [ch[0] - 3, ch[1] + 2.4]);
      chen(s, ...ch, day);
      // tay đỡ sau đáy bầu: hồ lô vẽ ĐÈ lên tay áo, chỉ ngón cái vòng ra trước
      const tayDo = [bau[0] + 1.6, bau[1] + 2.6];
      canhTay(s, K, [25.4, 21.4], [30, 25.6], tayDo, { toi: true });
      hoLo(s, ...bau, goc, nut);
      s.circle(...tayDo, 1.2, K.SKIN);
    },
    cuoi(s) {
      if (!dong) return;
      const [mx, my] = diem(...bau, goc, 7.6);
      s.rect(Math.round(mx), Math.round(my), 1, ch[1] - Math.round(my), 0xc8f0a8);
      if (dong > 1)
        s.rect(Math.round(mx) + 1, Math.round(my) + 1, 1, ch[1] - Math.round(my) - 1, 0x7fd06a);
      if (day > 1) {
        s.set(ch[0] - 3, ch[1] - 2, 0xeaf8e0);
        s.set(ch[0] - 2, ch[1] - 4, 0xeaf8e0);
      }
    },
  };
};

// ---------- đan sư ----------
/** Quạt lá cầm ở `(x, y)`, chỉ hướng `goc`. */
function quat(s, K, x, y, goc) {
  const o = (u, v = 0) => diem(x, y, goc, u, v);
  s.line(x, y, ...o(4), K.WOOD, 1);
  s.circle(...o(7.2), 4.2, 0x7a6236);
  s.circle(...o(6.8), 3.3, 0xd9c79a);
  s.circle(...o(7.6), 2.8, 0xd9c79a);
  for (const v of [-2, 0, 2]) s.line(...o(3.6), ...o(9.4, v), 0xa8925e, 0.8);
}
const LUA = [
  [1, 0],
  [1.12, 0.6],
  [0.92, -0.4],
  [1.06, 0],
  [1.2, -0.6],
  [0.96, 0.6],
  [1.1, 0.2],
  [0.94, -0.3],
];
/** [góc quạt, bàn tay, khuỷu, lửa] */
const QUAT = [
  null,
  [-112, [12, 30], [8.8, 27.4], [1, 0]],
  [-62, [15, 31], [9.6, 28.6], [1.1, 0.4]],
  [-12, [17, 29.4], [11, 28.8], [1.35, 1.4]],
  [-56, [16, 31], [10.2, 28.8], [1.25, 0]],
  [-8, [17.4, 29.4], [11, 28.8], [1.6, 1.6]],
  [-62, [15, 31], [9.6, 28.6], [1.4, -0.4]],
  [-114, [11.6, 30.4], [8.8, 27.4], [1.15, 0]],
];
const quatLo = (f) => {
  if (!QUAT[f]) return {};
  const [goc, tay, khuyu, lua] = QUAT[f];
  return {
    dau: [f === 3 || f === 5 ? 1 : 0, f >= 2 && f <= 6 ? 1 : 0],
    bo: ["tayT"],
    lua,
    truoc: (s, K) => canhTay(s, K, [11.4, 21.6], khuyu, tay),
    cuoi(s, K) {
      // quạt đè lên chòm râu, viền sẫm cho khỏi lẫn màu
      quat(s, K, ...tay, goc);
      s.circle(...tay, 1.7, K.SKIN);
      if (lua[0] < 1.3) return;
      s.set(28 + lua[1], 17, 0xffd65a);
      s.set(33, 19 - (f % 2) * 2, 0xff8a2a);
      s.set(31, 14 + (f % 3), 0xffd65a);
    },
  };
};

// ---------- phù sư ----------
/** Số nét phù đã sáng, chỗ đầu bút, bàn tay. */
const VE = [
  null,
  [0, [22, 20], [15.6, 27]],
  [1, [28.4, 15.6], [21, 22.6]],
  [3, [30, 17.4], [22, 24]],
  [5, [29, 19.6], [21.6, 26]],
  [7, [31, 21.8], [23, 27.6]],
  [8, [22, 21], [15.6, 27.6]],
  [8, [10, 20], [9.8, 29]],
];
const vePhu = (f) => {
  if (!VE[f]) return {};
  const [net, but, tay] = VE[f];
  return {
    dau: [f >= 2 && f <= 5 ? 1 : 0, f >= 2 && f <= 5 ? 1 : 0],
    bo: ["tayT"],
    truoc(s, K) {
      canhTay(s, K, [11.4, 21.6], [10.6 + (tay[0] - 10) * 0.3, 28], tay);
    },
    cuoi(s, K) {
      if (net >= 8) {
        // phù thành: giấy sáng lên, hai đốm linh quang bay ra
        const m = f === 6 ? 0xfff6d0 : 0xf7ebb8;
        s.rect(28, 13, 4, 10, m);
        s.set(26, 12 - (f % 2) * 2, 0xffd65a);
        s.set(33, 9, 0xffd65a);
        if (f === 6) s.set(30, 7, 0xffe9a0);
      }
      for (let k = 0; k < Math.min(net, 6); k++) s.set(29 + (k % 2), 15 + k, 0xff5a2a);
      if (net > 6) {
        s.set(28, 22, 0xff5a2a);
        s.set(31, 22, 0xff5a2a);
      }
      const dx = but[0] - tay[0];
      const dy = but[1] - tay[1];
      const d = Math.hypot(dx, dy) || 1;
      s.line(tay[0] - (dx / d) * 2, tay[1] - (dy / d) * 2, but[0], but[1], K.WOOD, 1.2);
      s.line(but[0] - (dx / d) * 2.4, but[1] - (dy / d) * 2.4, but[0], but[1], 0x2b2623, 2);
      s.set(but[0], but[1], 0xd83a2a);
      s.circle(...tay, 1.7, K.SKIN);
    },
  };
};

// ---------- trưởng trấn ----------
/** Bàn tay vuốt dọc chòm râu: [bàn tay, khuỷu, đầu]. */
const VUOT = [
  null,
  [
    [12.6, 26],
    [8.8, 27.4],
    [0, 0],
  ],
  [
    [15.6, 20.6],
    [8.6, 26],
    [0, -1],
  ],
  [
    [16.6, 22],
    [8.8, 26.4],
    [0, -1],
  ],
  [
    [17, 24],
    [9, 27],
    [0, 0],
  ],
  [
    [17.4, 26],
    [9.4, 28],
    [0, 1],
  ],
  [
    [16.4, 28],
    [9.4, 28.4],
    [0, 1],
  ],
  [
    [12, 29.6],
    [9, 27.6],
    [0, 0],
  ],
];
const vuotRau = (f) => {
  if (!VUOT[f]) return {};
  const [tay, khuyu, dau] = VUOT[f];
  return {
    dau,
    nham: f === 3 || f === 4,
    bo: ["tayT"],
    cuoi: (s, K) => canhTay(s, K, [11, 22.4], khuyu, tay),
  };
};

// ---------- thủ môn ----------
const soiDen = (f) => {
  const cao = [0, -1, -3, -4, -4, -3, -2, -1][f];
  const dua = [0, 1, 1, -1, 1, -1, -1, 0][f];
  return {
    dau: [[0, 0, 0, 1, 1, 1, 0, 0][f], 0],
    tayP: [0, cao],
    vat: [0, cao],
    den: [dua, cao],
    quang: [1, 1.05, 1.2, 1.4, 1.5, 1.4, 1.2, 1.05][f],
    truoc(s) {
      // ngọc phù trước ngực sáng theo đèn
      if (f < 2 || f > 6) return;
      s.rect(17, 29, 3, 3, 0xb8f4ff);
      s.set(18, 30, 0xffffff);
    },
  };
};

// ---------- lái buôn ----------
/** [bàn tay, khuỷu, đồng tiền [x, y, nửa bề ngang] đang bay, đầu] */
const TUNG = [
  null,
  [[26.4, 28.6], [28.4, 26], null, [0, 1]],
  [
    [28, 24.4],
    [29.6, 26.4],
    [28.4, 20.6, 2.6],
    [0, 0],
  ],
  [
    [28.6, 22.6],
    [30, 25.8],
    [29, 12.6, 1],
    [0, 0],
  ],
  [
    [28.6, 22.6],
    [30, 25.8],
    [29.4, 5.4, 2.6],
    [0, -1],
  ],
  [
    [28.4, 23],
    [30, 26],
    [29, 13.6, 1],
    [0, 0],
  ],
  [
    [27.8, 25],
    [29.6, 26.6],
    [28.2, 21.2, 2.6],
    [0, 0],
  ],
  [[26.4, 28], [28.6, 26], null, [0, 1]],
];
const tungTien = (f) => {
  if (!TUNG[f]) return {};
  const [tay, khuyu, tien, dau] = TUNG[f];
  return {
    dau,
    bo: ["tayP"],
    cuoi(s, K) {
      canhTay(s, K, [25.4, 21.6], khuyu, tay, { toi: true });
      // xâu tiền vẫn treo dưới bàn tay như hình gốc, ngón cái búng một đồng lên
      const [x, y] = [Math.round(tay[0]), Math.round(tay[1]) + 2];
      s.rect(x, y, 1, 5, 0x8a6a3a);
      for (const d of [0, 2, 4]) s.rect(x - 1, y + d, 3, 1, 0xe6c365);
      if (!tien) return;
      const [tx, ty, r] = tien;
      s.ellipse(tx, ty, r + 1, 3.6, 0x3a2a1c);
      s.ellipse(tx, ty, r, 2.6, 0xe6c365);
      if (r > 2) {
        s.set(Math.round(tx), Math.round(ty), 0x5c4020);
        s.set(Math.round(tx) - 1, Math.round(ty) - 1, 0xfff6d0);
      }
    },
  };
};

// ---------- lính giữ ải ----------
/** Ô cao hơn sáu hàng để mũi giáo nhấc lên không bị cắt. */
const LO_GIAO = { co: [36, 48], goc: [0, 6] };
const damGiao = (f) => {
  const cao = [0, -1, -3, -5, -2, 0, 0, 0][f];
  return {
    dau: [0, [0, 0, 0, -1, 0, 1, 1, 0][f]],
    vat: [0, cao],
    tayP: [0, cao],
    nham: f === 5,
    cuoi(s) {
      // bụi tung ở chân cán giáo: gần rồi loe ra
      const bui = {
        5: [
          [-3, 0],
          [3, 0],
          [-2, -1],
          [2, -1],
        ],
        6: [
          [-5, -1],
          [4, -2],
          [-4, 0],
        ],
        7: [[-6, -2]],
      }[f];
      for (const [x, y] of bui ?? []) s.set(30 + x, 36 + y, 0xd8ccb0);
    },
  };
};

// ---------- tán tu ----------
/** [góc miệng bầu, tâm bầu, khuỷu, đầu] */
const UONG = [
  null,
  [-90, [9.4, 30], [7.6, 26.6], [0, 0]],
  [-74, [10.4, 24.6], [6.6, 26], [0, 0]],
  [-46, [12.8, 20.8], [6.6, 24.4], [0, 0]],
  [-30, [12.4, 19.6], [6.4, 23.6], [0, -1]],
  [-20, [12, 18.8], [6.2, 23], [0, -1]],
  [-64, [11, 23.4], [6.6, 25.6], [0, 0]],
  [-90, [9.6, 29], [7.4, 26.4], [0, 0]],
];
const uongRuou = (f) => {
  if (!UONG[f]) return {};
  const [goc, bau, khuyu, dau] = UONG[f];
  return {
    dau,
    nham: f === 4 || f === 5,
    bo: ["tayT"],
    cuoi(s, K) {
      const tay = diem(...bau, goc, -2.2, -0.6);
      canhTay(s, K, [11, 22], khuyu, tay);
      hoLo(s, ...bau, goc, false, 0.72);
      s.circle(...tay, 1.3, K.SKIN);
    },
  };
};

// ---------- người xem cờ ----------
/** [bàn tay, khuỷu, đầu, quân cờ: 0 chưa có, 1 cầm ở tay, 2 đã đặt] */
const CO = [
  null,
  [[26.4, 26], [28.6, 26], [0, 0], 0],
  [[23, 20.4], [28.4, 25], [0, 1], 1],
  [[22.6, 19.6], [28.4, 24.6], [0, 1], 1],
  [[22.4, 23], [28.6, 25.4], [0, 1], 1],
  [[21, 26.4], [28, 27], [0, 1], 2],
  [[24, 24.4], [28.6, 26], [0, 0], 2],
  [[25.4, 28], [28.4, 26.4], [0, 0], 2],
];
const datCo = (f) => {
  if (!CO[f]) return {};
  const [tay, khuyu, dau, quan] = CO[f];
  return {
    dau,
    nham: f === 3,
    bo: ["tayP"],
    cuoi(s, K) {
      if (quan === 2) s.rect(18, 27, 2, 2, 0x1d1a16);
      canhTay(s, K, [25.4, 21.6], khuyu, tay, { toi: true });
      if (quan === 1) s.rect(Math.round(tay[0]) - 2, Math.round(tay[1]), 2, 2, 0x1d1a16);
      if (f === 6) {
        s.set(17, 26, 0xffffff);
        s.set(20, 25, 0xffe9a0);
      }
    },
  };
};

// ---------- người bán phục sức ----------
/** Tay phải rút dải lụa khỏi chồng vải rồi giơ lên cho khách xem: [bàn tay, khuỷu, độ lượn của lụa] */
const RU_LUA = [
  null,
  [[25, 26.4], [28.6, 26], 0],
  [[27.4, 21.6], [30, 25], 1],
  [[29, 16.4], [30.4, 22.6], 2],
  [[29.4, 12.6], [30.6, 20.4], -2],
  [[29.2, 14.6], [30.6, 21.4], 1.6],
  [[28, 20.6], [30.2, 24.6], -1],
  [[25.8, 25.4], [28.8, 26], 0.6],
];
const ruLua = (f) => {
  if (!RU_LUA[f]) return {};
  const [tay, khuyu, luon] = RU_LUA[f];
  return {
    dau: [f >= 3 && f <= 5 ? 1 : 0, f === 4 ? -1 : 0],
    nham: f === 5,
    bo: ["tayP"],
    cuoi(s, K) {
      canhTay(s, K, [25.4, 21.6], khuyu, tay, { toi: true });
      // dải lụa đỏ sọc vàng căng từ bàn tay xuống chồng vải, giữa dải lượn theo gió
      const y0 = Math.round(tay[1]);
      for (let y = y0; y <= 29; y++) {
        const t = (y - y0) / Math.max(1, 29 - y0);
        const x = Math.round(tay[0] - 2 + (20 - tay[0]) * t + luon * Math.sin(Math.PI * 2 * t));
        s.rect(x, y, 5, 1, 0xc2443c);
        s.set(x, y, 0xe06a5a);
        s.set(x + 4, y, 0x8c2c28);
        if ((y - y0) % 5 === 3) s.rect(x + 1, y, 3, 1, 0xe6c365);
      }
      s.circle(...tay, 1.6, K.SKIN);
    },
  };
};

// ---------- người trang điểm ----------
/** Chải tóc soi gương: [sống lược x, đầu lược y, khuỷu, gương nhấc lên, vệt sáng trên gương 0..2] */
const CHAI = [
  null,
  [6, 19, [7.4, 26.4], 0, 0],
  [7, 9, [6.4, 22], -1, 0],
  [8, 11, [6.6, 23], -1, 1],
  [8, 15, [6.8, 25], -1, 2],
  [6, 12, [6.2, 23.4], -1, 1],
  [8, 16, [6.8, 25.4], -1, 0],
  [6, 22, [7.4, 27], 0, 0],
];
const chaiToc = (f) => {
  if (!CHAI[f]) return {};
  const [x, y, khuyu, guong, vet] = CHAI[f];
  return {
    dau: [f >= 2 && f <= 6 ? 1 : 0, 0],
    tayP: [0, guong],
    nham: f === 4,
    bo: ["tayT"],
    cuoi(s, K) {
      const tay = [x - 0.4, y + 6];
      canhTay(s, K, [11, 21.6], khuyu, tay);
      // lược quay răng về phía tóc
      s.rect(x - 1, y, 2, 8, 0xd09a58);
      s.rect(x - 1, y, 1, 8, 0xa8743c);
      for (let i = 0; i < 8; i += 2) s.rect(x + 1, y + i, 3, 1, 0xe0b070);
      s.circle(...tay, 1.5, K.SKIN);
      if (vet) {
        // ánh gương loé
        s.set(27, 14, 0xffffff);
        s.set(28, 13, 0xffffff);
        if (vet > 1)
          for (const [a, b] of [
            [32, 11],
            [33, 12],
            [32, 13],
            [31, 12],
            [32, 12],
          ])
            s.set(a, b, 0xffffff);
      }
    },
  };
};

/** Động tác theo nghề, dùng chung cho mọi NPC cùng nghề. */
const NGHE = {
  ren: {
    ...LO_REN,
    tho: (f) => ({ vat: [0, TAY[f]], sau: (s) => de(s, 0) }),
    nghe: { ten: "Rèn sắt", ms: 95, khung: renSat },
  },
  den: {
    // rộng thêm hai cột phải: quầng đèn lúc đưa ra xa (#3924)
    co: [38, 42],
    tho: (f) => ({
      den: [[0, 0, 1, 1, 0, 0, -1, -1][f], 0],
      quang: 1 + 0.08 * Math.sin((TAU * f) / 8),
    }),
    nghe: { ten: "Soi đèn", ms: 150, khung: soiDen },
  },
  buon: { nghe: { ten: "Tung đồng tiền", ms: 110, khung: tungTien } },
  giao: { ...LO_GIAO, nghe: { ten: "Dậm giáo", ms: 120, khung: damGiao } },
};
/** Bảng động tác: `tho(f)` / `nghe(f)` trả tư thế `P`; khung 0 của cả hai là hình đã duyệt nên nối vào nhau không giật. */
export const NPC_DONG_TAC = {
  truong_tran: {
    ma: "NPC-01-DT",
    ten: "Trưởng trấn Lâm Thanh Tùng",
    nghe: { ten: "Vuốt râu", ms: 150, khung: vuotRau },
  },
  duoc_su: {
    ma: "NPC-02-DT",
    ten: "Dược sư Hà lão",
    tho: (f) => ({ vat: [0, TAY[f]] }),
    nghe: { ten: "Rót thuốc", ms: 150, khung: rotThuoc },
  },
  tho_ren: { ma: "NPC-03-DT", ten: "Thợ rèn Thiết Ngưu", ...NGHE.ren },
  thu_mon: { ma: "NPC-13-DT", ten: "Thủ môn Huyền Cơ", ...NGHE.den },
  lao_dan: {
    ma: "NPC-14-DT",
    ten: "Đan sư Mộc Diên",
    tho: (f) => ({ lua: LUA[f] }),
    nghe: { ten: "Quạt lò", ms: 120, khung: quatLo },
  },
  lao_phu: {
    ma: "NPC-15-DT",
    ten: "Phù sư Tô Linh Ấn",
    nghe: { ten: "Vẽ phù", ms: 150, khung: vePhu },
  },
  // đợt hai: NPC các trạm Thanh Lộ, Vọng Sương, Hàn Vân, Tuyết Đao Quan
  lai_buon: { ma: "NPC-05-DT", ten: "Lái buôn Mạc Thông", ...NGHE.buon },
  tran_uy: { ma: "NPC-06-DT", ten: "Trạm úy Lôi Báo", ...NGHE.giao },
  tram_truong: { ma: "NPC-07-DT", ten: "Trạm trưởng Tống Vân Hạc", ...NGHE.den },
  lai_buon_suong: { ma: "NPC-08-DT", ten: "Lái buôn Phó Quang", ...NGHE.buon },
  tho_ren_suong: { ma: "NPC-09-DT", ten: "Thợ rèn Hồ Thiết", ...NGHE.ren },
  tram_truong_han: { ma: "NPC-10-DT", ten: "Trạm trưởng Thôi Tuyết Phong", ...NGHE.den },
  lai_buon_han: { ma: "NPC-11-DT", ten: "Lái buôn Kỳ Thiên Lộc", ...NGHE.buon },
  tho_ren_han: { ma: "NPC-12-DT", ten: "Thợ rèn Lô Băng Thiết", ...NGHE.ren },
  tho_ren_tuyet_dao: { ma: "NPC-16-DT", ten: "Thợ rèn Đồng Lão Thiết", ...NGHE.ren },
  quan_uy_tuyet_dao: { ma: "NPC-17-DT", ten: "Quan úy Ngô Cự", ...NGHE.giao },
  lai_buon_tuyet_dao: { ma: "NPC-18-DT", ten: "Lái buôn Chu Bách Lượng", ...NGHE.buon },
  do_thap_tam_nuong: {
    ma: "NPC-19-DT",
    ten: "Tán tu Đỗ Thập Tam Nương",
    // cây cung chống đất: tay nắm cung không nhấp nhô theo hơi thở
    tho: () => ({ tayP: [0, 0] }),
    nghe: { ten: "Uống rượu", ms: 160, khung: uongRuou },
  },
  doan_moc_thu: {
    ma: "NPC-20-DT",
    ten: "Người xem cờ Đoan Mộc Thu",
    nghe: { ten: "Đặt quân cờ", ms: 170, khung: datCo },
  },
  // đợt ba: tiều phu, sáu người Uy Vân Kinh, thợ rèn Bến Vong Xuyên
  ...NPC_DONG_TAC_UY_VAN,
  // hai NPC ngoại trang
  tong_cam_nhi: {
    ma: "NT-01-DT",
    ten: "Người bán phục sức Tống Cẩm Nhi",
    nghe: { ten: "Rũ lụa cho khách xem", ms: 140, khung: ruLua },
  },
  cam_tu_guong: {
    ma: "NT-02-DT",
    ten: "Người trang điểm Cầm Tú",
    nghe: { ten: "Chải tóc soi gương", ms: 150, khung: chaiToc },
  },
};
export {
  NPC_DONG_TAC_CHO_DUYET,
  NPC_DONG_TAC_DONG_PHU,
  NPC_DONG_TAC_HAN_GIAO,
  NPC_DONG_TAC_SA_O,
  NPC_DONG_TAC_SU_GIA,
};
export const SO_KHUNG = 8;
export const THO_MS = 190;
export const NPC_DT_NGAY = "2026-12-25";

/** Tư thế của một khung: `kieu` = `tho` (đứng thở) hoặc `nghe` (động tác theo nghề). */
export function tuTheNpc(id, kieu, f) {
  const v =
    NPC_DONG_TAC[id] ??
    NPC_DONG_TAC_CHO_DUYET[id] ??
    NPC_DONG_TAC_HAN_GIAO[id] ??
    NPC_DONG_TAC_DONG_PHU[id] ??
    NPC_DONG_TAC_SU_GIA[id] ??
    NPC_DONG_TAC_SA_O[id];
  const P = kieu === "tho" ? { ...tho(f), ...v.tho?.(f) } : v.nghe.khung(f);
  return { co: v.co, goc: v.goc, ...P };
}

/** Thẻ trang duyệt (`bang` = bảng động tác, mặc định là người đang dùng trong game): dải 8 khung đứng thở + 8 khung theo nghề. `ve(id, P)` = `drawNpcSpriteTuLam`, `moi(w, h)` tạo bề mặt. */
export function theNpcDongTac(ve, moi, bang = NPC_DONG_TAC) {
  return Object.entries(bang).map(([id, v]) => {
    const khung = ["tho", "nghe"].flatMap((k) =>
      Array.from({ length: SO_KHUNG }, (_, f) => ve(id, tuTheNpc(id, k, f))),
    );
    const { w, h } = khung[0];
    const dai = moi(w * khung.length, h);
    khung.forEach((k, i) => dai.blit(k, i * w, 0));
    return { id, v, dai, w, h, so: khung.length };
  });
}
