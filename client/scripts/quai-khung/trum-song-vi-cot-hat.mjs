// Song Vĩ Cốt Hạt (T-35, TÊN TẠM), 139x98: TRÙM Mê Hạt Hoang (mục 134), CHỜ DUYỆT, chưa vào game. LOÀI MỚI của Tiên Giới, KHÔNG theo nguồn Vạn Kiếp.
// Khác các hạt đã có: HAI đuôi (một ngòi tím, một ngòi lục), tấm lưng là xương trắng hở khe như lồng ngực, chân và càng đen đỏ, mặt nạ sọ thú.
// Đánh: hai đuôi bổ nối nhau, tím trước lục sau. Động tác riêng: SONG ĐỘC GIAO CHÂM, hai ngòi chụm trên đầu, hai thứ độc hoà làm một rồi đổ mưa kim xuống trước mặt.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { he } from "./bon-chan.mjs";
import { lerp } from "./dong-tac.mjs";
import { gai } from "./trum-thu.mjs";
import { haiCang, lopNho, soDoHat, tamChan, veHatKhung, xuongHat } from "./xuong-hat.mjs";

const W = 139;
const H = 98;
const VO = [0x0c0608, 0x1e0c10, 0x34141a, 0x521e22, 0x7a302c, 0xaa5240, 0xe09a78];
const XUONG = [0x2c2018, 0x5e4a36, 0x947a58, 0xc2a880, 0xe2cfa8, 0xf6ead0, 0xfffdf2];
const TIM = [0x3c0c5c, 0x8c2cc8, 0xd884ff, 0xfff0ff];
const LUC = [0x1c4c0c, 0x58a418, 0xb4ec48, 0xf8ffd0];

const SO_DO = soDoHat(1.45, W, {
  tx: 40,
  ty: 48.4,
  than: [16.5, 8.4],
  cang: 1.36,
  dot: 6,
  vuon: 0.5,
  daiDuoi: 58,
  rDuoi: [4.2, 3],
  goc: [1.86, -0.74],
  dui: [12, 15],
  rChan: 1.55,
  saiDi: 13,
  saiChay: 20,
  dong: {
    // `e0`, `e1`: góc gốc / chót của đuôi GẦN (lục) lệch so với lúc nghỉ
    danh: [
      {
        x: -3,
        y: 1,
        nghieng: 0.06,
        d0: 0.16,
        d1: 0.3,
        e0: 0.1,
        e1: 0.2,
        cang: haiCang([-2, -4, 0.4, 0.8]),
      },
      { x: 1, y: 0, d0: 0.1, d1: 0.5, e0: 0.2, e1: 0.5, cang: haiCang([4, 0, 0, 0.9]) },
      {
        x: 4,
        y: 1,
        nghieng: -0.08,
        d0: -0.72,
        d1: -0.2,
        e0: 0.1,
        e1: 0.6,
        no: 1,
        cang: haiCang([2, 2, -0.2, 0.3]),
      },
      {
        x: 5,
        y: 1,
        nghieng: -0.1,
        d0: -0.5,
        d1: 0.1,
        e0: -1.06,
        e1: -0.7,
        no: 2,
        cang: haiCang([2, 3, -0.3, 0.1]),
      },
      {
        x: 3,
        y: 1,
        nghieng: -0.04,
        d0: -0.2,
        d1: 0.3,
        e0: -0.7,
        e1: -0.1,
        no: 3,
        cang: haiCang([2, 1, -0.1, 0.2]),
      },
      { x: 1, y: 0.4, d0: -0.06, d1: 0.1, e0: -0.2, e1: 0.1, cang: haiCang([0, 0, 0, 0.5]) },
    ],
    // hạ mình, hai ngòi tìm nhau -> chụm, giọt đầu -> cầu độc lớn -> vỡ -> mưa kim cắm đất -> thu
    rieng: [
      {
        x: -1,
        y: 2,
        d1: 0.1,
        e0: -0.2,
        e1: -0.1,
        hop: 0.2,
        chan: tamChan(0, 0.8),
        cang: haiCang([-2, 1, 0, 0.2]),
      },
      {
        x: -2,
        y: 3,
        d0: 0.06,
        d1: 0.2,
        e0: -0.34,
        e1: -0.06,
        hop: 0.6,
        chan: tamChan(0, 1.2),
        cang: haiCang([-3, 0, 0.2, 0.4]),
      },
      {
        x: -2,
        y: 3.4,
        d0: 0.08,
        d1: 0.24,
        e0: -0.36,
        e1: -0.02,
        hop: 1,
        chan: tamChan(0, 1.4),
        cang: haiCang([-3, -2, 0.5, 0.8]),
      },
      {
        x: 0,
        y: 0,
        nghieng: 0.06,
        d0: -0.1,
        d1: 0.3,
        e0: -0.5,
        e1: 0.1,
        kim: 1,
        cang: haiCang([1, -5, 0.7, 1]),
      },
      { x: 2, y: 1, d0: -0.2, d1: 0.2, e0: -0.5, e1: 0, kim: 2, cang: haiCang([2, 0, 0.1, 0.5]) },
      { x: 1, y: 0.6, d0: -0.06, d1: 0.1, e0: -0.2, e1: 0, kim: 3, cang: haiCang([0, 0, 0, 0.3]) },
    ],
  },
});
const DAT = SO_DO.dat;

/** Đuôi gần: cùng cách tính với đuôi của `xuongHat`, gốc lùi nửa thân và ngả ra sau nhiều hơn để hai đuôi xoè chữ V. */
function duoiGan(x, id, t) {
  const { p, k } = x;
  const nhip = ["tho", "di", "chay"].includes(id) ? 1 : 0;
  const s = Math.sin(t * 2 * Math.PI);
  const c = Math.sin(t * 2 * Math.PI - 1.2);
  const chay = id === "chay" ? 0.3 : 0;
  const nga = p.lat > 0.3 || id === "chet";
  const e0 = p.e0 ?? (nga ? p.d0 * 0.9 : p.d0 * 0.6) + nhip * 0.05 * s + chay * 0.2;
  const e1 = p.e1 ?? (nga ? p.d1 * 1.1 : p.d1 * 0.5) + nhip * 0.14 * c + chay;
  const g0 = 2.5 + e0;
  const g1 = 0.02 + e1;
  const n = SO_DO.dot;
  const L = (SO_DO.daiDuoi * k * 0.92) / n;
  const r = (i) => lerp(4.3, 3.1, i / n) * k;
  const d = [x.B(-SO_DO.than[0] + 4, x.len * 1)];
  const h = [];
  for (let i = 0; i < n; i++) {
    const g = lerp(g0, g1, (i + 0.5) / n);
    h.push(g);
    const [a, b] = d[i];
    d.push([
      Math.max(r(i + 1) + 5, a + Math.cos(g) * L),
      Math.max(r(i + 1) + 9, Math.min(DAT - r(i + 1), b - Math.sin(g) * L * p.bep)),
    ]);
  }
  return { d, h, r };
}

function veDuoiGan(v, x, q) {
  const n = SO_DO.dot;
  for (let i = 0; i < n; i++) {
    const [a, b] = [q.d[i], q.d[i + 1]];
    const g = [lerp(a[0], b[0], 0.26), lerp(a[1], b[1], 0.26)];
    const e = [lerp(a[0], b[0], 0.8), lerp(a[1], b[1], 0.8)];
    lopNho(v, [[...g, q.r(i) * 0.84, ...e, q.r(i)]], (m, o, s) => tong(XUONG, s * 0.9 + 0.04), {
      dam: 0.7,
      day: q.r(i) * 1.1,
    });
  }
  const K = he(q.d[n], q.h[n - 1] - 0.35);
  const r = q.r(n) * 1.16;
  lopNho(
    v,
    [
      [...K(r * 0.5, 0), r],
      [...K(r * 1.5, 0.1 * r), r * 0.6],
    ],
    (m, o, s) => tong(LUC, s * 0.95),
    {
      dam: 0.55,
      day: r,
    },
  );
  const kim = [K(r * 1.7, 0), K(r * 2.7, r * 0.5), K(r * 3.3, r * 1.4)].map(([a, b]) => [
    a,
    Math.min(b, DAT - 0.4),
  ]);
  for (let i = 0; i < 2; i++)
    lopNho(
      v,
      [[...kim[i], 1.5 - i * 0.5, ...kim[i + 1], 1 - i * 0.3]],
      (m, o, s) => tong(LUC, s * 0.7),
      {
        dam: 0,
        day: 1,
      },
    );
  x.kimGan = kim[2];
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: VO,
  BU: [0x3a1418, 0x64242a, 0x94403c, 0xc87460],
  ngoi: TIM,
  mat: 0xb4ec48,
  vien: 0x080406,
  tam: 7,
  cheMat: true,
  mauDot: () => XUONG.map((c) => tron(c, 0x3c2850, 0.34)), // đuôi xa chìm vào bóng
  // tấm xương: gờ sáng giữa, khe giữa hai tấm hở thịt đỏ tối
  mauVo: (u, w, s) =>
    w > 0.3 ? tong(VO, s * 0.7 + 0.1) : tong(XUONG, s * 0.9 + 0.05 - (w > 0.16 ? 0.2 : 0)),
  sauDuoi(v, x, k, id) {
    const n = { tho: 4, di: 8, chay: 6 }[id];
    x.gan = duoiGan(x, id, n ? k / n : 0);
    veDuoiGan(v, x, x.gan);
  },
  trenThan(v, x) {
    const { p, k: K, B, len } = x;
    if (p.lat > 0.3) return;
    // xương sườn cong ôm mạn thân, chóp nhọn chìa ra dưới
    for (let i = 0; i < 5; i++) {
      const u = -11.6 + i * 5.4;
      const P = [B(u - 0.6, -5.6), B(u + 1.9, -1.6), B(u + 1.5, 2.6), B(u - 0.4, 6.4 * len)];
      for (let j = 0; j < 3; j++)
        lopNho(
          v,
          [[...P[j], (1.55 - j * 0.28) * K, ...P[j + 1], (1.27 - j * 0.28) * K]],
          (a, b, s) => tong(XUONG, s * 0.9 + 0.1),
          {
            dam: 0.75,
            dinh: 0.3,
            day: 1.6,
          },
        );
    }
    // gai sống lưng
    for (const [u, l] of [
      [-13, 6],
      [-8.4, 8],
      [-3.8, 9.4],
      [0.8, 8.6],
      [5.4, 7],
    ])
      gai(v, DAT, B(u, -7.6), -Math.PI / 2 - 0.5 - p.nghieng, l * K * 0.8, 2, [
        XUONG[1],
        XUONG[3],
        XUONG[5],
        XUONG[6],
      ]);
  },
  trenDau(v, x, D) {
    const K = x.k;
    const L = x.len;
    // mặt nạ sọ thú: trán tròn, mõm hở răng, hai sừng cong ngược
    for (const [a, g, l] of [
      [-3.4, -2.7, 12],
      [0.6, -2.3, 15],
    ])
      gai(v, DAT, D(a * K, -5.6 * K * L), L > 0 ? g - x.p.nghieng : -g, l, 2.6, [
        VO[1],
        VO[3],
        VO[5],
        0xffd8b8,
      ]);
    lopNho(
      v,
      [
        [...D(0.4 * K, -2 * K * L), 6.4 * K],
        [...D(4 * K, 0.8 * K * L), 4 * K, ...D(8.4 * K, 2 * K * L), 2.7 * K],
      ],
      (a, b, s) => tong(XUONG, s * 0.95 + 0.06),
      { dam: 0.7, dinh: 0.8, day: 5 },
    );
    // hốc mắt
    const O = D(2.6 * K, -1.4 * K * L);
    for (let b = -3; b <= 3; b++)
      for (let a = -3; a <= 3; a++) {
        const l = Math.hypot(a * 0.9, b * 1.1);
        if (l > 2.9) continue;
        v.px(
          Math.floor(O[0] + a),
          Math.floor(O[1] + b),
          x.p.mat && l < 1.5 ? (l < 0.8 ? LUC[3] : LUC[2]) : VO[0],
        );
      }
    v.net([D(6.4 * K, 0.6 * K * L), D(7.6 * K, 1.2 * K * L)], VO[0]);
    for (let i = 0; i < 5; i++) {
      const c = D((4 + i * 1.25) * K, (3.3 + i * 0.12) * K * L).map(Math.floor);
      v.px(...c, VO[0]);
      v.px(c[0], c[1] + L, XUONG[5]);
    }
  },
  sau(v, x, _D, k, id) {
    const { p } = x;
    const phu = (a, b, c, d = 0.94, de = false) => {
      if (a < 2 || a > W - 3 || b < 2 || b > DAT + 0.4) return;
      if (de || !v.dac(Math.floor(a), Math.floor(b))) v.phu(Math.floor(a), Math.floor(b), c, d);
    };
    const giot = (a, b, r, M) => {
      for (let q = -4; q <= 4; q++)
        for (let e = -4; e <= 4; e++) {
          const l = Math.hypot(e, q);
          if (l <= r) phu(a + e, b + q, M[l > r - 0.9 ? 1 : e + q < 0 ? 3 : 2]);
        }
    };
    const n = { tho: 4, di: 8, chay: 6 }[id];
    if (n) {
      // hai giọt độc rơi lệch nhịp
      for (const [o, M, f] of [
        [x.kim, TIM, k / n],
        [x.kimGan, LUC, (k / n + 0.5) % 1],
      ]) {
        const y = o[1] + 2 + f * f * 24;
        phu(o[0], y, M[3]);
        phu(o[0], y + 1, M[2]);
        phu(o[0] + 1, y + 1, M[1]);
      }
    }
    const vung = (c, r, M) => {
      for (let a = -r; a <= r; a++) {
        const d = 3.2 * Math.sqrt(1 - (a / r) ** 2);
        for (let q = 0; q < d; q++)
          phu(c + a, DAT - q, M[q > d - 1.1 ? 2 : bam(a >> 1, q, 361) > 0.86 ? 3 : 1], 0.92);
      }
    };
    const toe = (o, M, so, xa, hat) => {
      for (let i = 0; i < so; i++) {
        const g = -0.1 - bam(i, hat) * 2.6;
        const l = 4 + bam(i, hat + 1) * xa;
        giot(
          o[0] + Math.cos(g) * l,
          Math.min(DAT, o[1] + Math.sin(g) * l * 0.8),
          0.7 + bam(i, hat + 2) * 1.5,
          M,
        );
      }
    };
    if (p.no === 1) toe(x.kim, TIM, 20, 20, 362);
    if (p.no === 2) {
      vung(x.kim[0], 9, TIM);
      toe(x.kimGan, LUC, 22, 22, 365);
      vung(x.kimGan[0] + 2, 12, LUC);
    }
    if (p.no === 3) {
      vung(104, 13, TIM);
      vung(118, 15, LUC);
    }
    if (p.hop) {
      // hai dòng độc xoắn về một quả cầu nửa tím nửa lục trước hai ngòi
      const c = [(x.kim[0] + x.kimGan[0]) / 2 + 4, Math.min(x.kim[1], x.kimGan[1]) - 2];
      c[1] = Math.max(15, c[1]);
      for (const [o, M, d] of [
        [x.kim, TIM, 1],
        [x.kimGan, LUC, -1],
      ])
        for (let i = 0; i < 18; i++) {
          const f = i / 18;
          const e = Math.sin(f * Math.PI) * 5 * d;
          phu(lerp(o[0], c[0], f) + e * 0.5, lerp(o[1], c[1], f) - e, M[2 + (i % 2)], 0.95, true);
        }
      const r = 2.5 + 8.5 * p.hop;
      for (let b = -r; b <= r; b++)
        for (let a = -r; a <= r; a++) {
          const l = Math.hypot(a, b) / r;
          if (l > 1) continue;
          const g = Math.atan2(b, a) + l * 2.4 - k * 1.4;
          const M = Math.sin(g) > 0 ? TIM : LUC;
          phu(c[0] + a, c[1] + b, M[l < 0.3 ? 3 : l < 0.72 ? 2 : 1], 1, true);
        }
      if (p.hop === 1)
        for (let i = 0; i < 16; i++) {
          const g = (i / 16) * 6.283;
          for (let l = r + 2; l < r + 4 + (i % 2) * 2; l++)
            phu(c[0] + Math.cos(g) * l, c[1] + Math.sin(g) * l, i % 2 ? TIM[2] : LUC[2]);
        }
    }
    if (p.kim) {
      // mưa kim: bay chéo xuống -> cắm đất, toé -> chỉ còn vũng hai màu
      for (let i = 0; i < 17 && p.kim < 3; i++) {
        const M = i % 2 ? TIM : LUC;
        const a = 84 + i * 3;
        const b = p.kim === 1 ? 12 + bam(i, 371) * 52 : DAT - 3 - bam(i, 372) * 3;
        const d = p.kim === 1 ? 13 : 9;
        for (let j = 0; j < d; j++)
          for (const e of j < d * 0.6 ? [0, 1] : [0])
            phu(a - j * 0.34 + e, b - j, M[j < 2 ? 3 : e ? 1 : 2], 0.96, true);
        if (p.kim === 2) toe([a, DAT - 1], M, 2, 7, 374 + i);
      }
      if (p.kim > 1) {
        vung(96, 14, TIM);
        vung(119, 15, LUC);
      }
    }
    if (id === "chet" && k > 3) {
      vung(x.kim[0], 6 + k, TIM);
      vung(x.kimGan[0] + 6, 4 + k, LUC);
    }
  },
};

export const SONG_VI_COT_HAT = {
  ma: "T-35",
  the: { doi_tuong: "Song Vĩ Cốt Hạt", nhom: "T" },
  w: W,
  h: H,
  rieng: "Song Độc Giao Châm",
  chu_thich:
    "Song Vĩ Cốt Hạt 139x98, 39 khung: bọ cạp hai đuôi ngòi tím và lục, lưng xương trắng, mặt nạ sọ; bò, chạy, hai đuôi bổ nối nhau, chết lật ngửa, chụm ngòi đổ mưa kim",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
