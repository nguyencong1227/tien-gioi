// Lang Vương (T-06), 64x58: TRÙM nhỏ, thủ lĩnh Lang Lĩnh. Sói chiến lông đỏ hung ức sâu hông thon, bờm hổ phách dựng ngược, sẹo đen vắt qua mắt, vòng cổ nanh thú, đuôi chổi vàng nhạt.
// Đánh: rạp mình rồi chồm tới ngoạm xé (Xé nát). Động tác riêng: TIẾNG HÚ LANG LĨNH, ngồi thụp hai chân sau, ngửa cổ hú, sóng âm toả từ mõm.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai, giuKhung, veThu } from "./trum-thu.mjs";

const DO = [0x260c10, 0x4a1a18, 0x7c2e1e, 0xac4628, 0xd06a3a, 0xf0a060];
const BOM = [0x8a3812, 0xc4641a, 0xf0a030, 0xffe080];
const BOMT = [0x4e1c10, 0x7e3414, 0xb45a1c, 0xe89838];
const KEM = [0x9c7038, 0xd0a850, 0xf0d888, 0xfff6cc];
const NANH = [0xa89878, 0xdcd0b0, 0xfffcec];
const DAT = 50;

/** Vòng sóng âm tâm mõm, vẽ SAU lưng sói; đứt quãng cho ra nhịp rung, mờ dần khi toả. */
function songAm(v, tam, r, dam) {
  const n = Math.ceil(r * 7);
  for (let i = 0; i < n; i++) {
    const g = (i / n) * 2 * Math.PI;
    if (Math.sin(g * 9 + r) < -0.72) continue;
    for (let q = 0; q < 3; q++) {
      const a = tam[0] + Math.cos(g) * (r - q);
      const b = tam[1] + Math.sin(g) * (r - q);
      if (a > 2 && a < v.w - 3 && b > 2 && b < DAT)
        v.phu(a, b, [KEM[3], KEM[2], BOM[2]][q], dam * (1 - q * 0.3));
    }
  }
}

const loai = {
  w: 64,
  h: 58,
  R: DO,
  B: [0x7a4024, 0xb47848, 0xe0ac74, 0xf8d8a4],
  vuot: [0xf0e8d0, 0xffffff],
  vien: 0x140608,
  mat: [0xf08818, 0xfff4b0, 0x3a0c00],
  may: 0x260c10,
  mui: 0x180a0c,
  hong: 0x701820,
  luoi: 0xe06468,
  tat: { cao: 0.4, R: [0x1c0a0e, 0x34141a, 0x522220, 0x74342a, 0x9a4c34] },
  rChan: [3.7, 4.7, 2.1],
  than: { hong: 5.6, lung: 5, nguc: 7.6, u: 4.8, uCao: 2.4, co: 6, gay: 5, bung: 3.6 },
  duoi: { dai: [3.6, 3.6, 3.4], goc: -0.1, cong: -0.2, r: [1.9, 2.6], le: 6 },
  dau: { to: 0.86, mom: 9.2, momR: 2.9, ha: 2.3 },
  bong: 19,
  soDo: {
    co_the: 1.3,
    dat: DAT,
    hong: [20, 33],
    vai: [36, 30.4],
    dui: [9, 8.8],
    tay: [9, 8.6],
    ban: [4.6, 3.2],
    co: [11.6, 0.62],
    chan: [36, 16, 41, 22],
    saiDi: 11,
    saiChay: 17,
    nhac: 4,
    dauSan: 43,
    haToiDa: 11,
    danh: (k, chan) =>
      [
        { x: -2, y: 3, co: -1, co_: -0.3, dau: 0.1, ham: 0.2, duoi: 0.4, chan: chan([0, 0, 0, 0]) },
        {
          x: -4,
          y: 5,
          nghieng: -0.1,
          co: -1.6,
          co_: -0.42,
          dau: 0.16,
          ham: 0.5,
          duoi: 0.7,
          chan: chan([1, 1, 0, 1]),
        },
        {
          x: 1,
          y: 0,
          nghieng: 0.22,
          co: 1.6,
          co_: -0.1,
          dau: 0.14,
          ham: 1.1,
          vuot: 1,
          duoi: -0.1,
          chan: chan([5, -3, 4, -2], [10, 0, 7, 0], [-0.5, 0.2, -0.4, 0.2]),
        },
        {
          x: -2,
          y: 2.4,
          nghieng: -0.08,
          co: 1.4,
          co_: -0.36,
          dau: -0.1,
          ham: 0.24,
          duoi: 0.5,
          xe: 1,
          chan: chan([4, -4, 2, -3]),
        },
        {
          x: -1,
          y: 2,
          co_: -0.06,
          dau: 0.3,
          ham: 0.5,
          duoi: 0.2,
          xe: 2,
          chan: chan([3, -3, 1.4, -2]),
        },
        { x: 0.4, y: 1, co_: -0.06, ham: 0.1, chan: chan([1, -1, 0.4, -0.6]) },
      ][k],
    rieng: (k, chan) => {
      const n = [0.35, 0.8, 1, 1, 0.9, 0.35][k];
      return {
        x: -1.6 * n,
        y: 5 * n,
        nghieng: 0.3 * n,
        co_: 0.12 * n,
        dau: 0.62 * n,
        ham: [0, 0.25, 0.7, 0.8, 0.6, 0.1][k],
        tho: 1.4 * n,
        duoi: 0.2 - 0.3 * n,
        chan: chan([-1 * n, 2.4 * n, -1 * n, 2.4 * n]),
      };
    },
  },
  // tàn lửa bay quanh mình
  nen(v, x, k, id) {
    if (id === "rieng")
      for (let j = 0; j < 3; j++) {
        const t = k - 1 - j;
        if (t >= 0) songAm(v, [x.dau[0] + 5, x.dau[1] - 4], 11 + t * 8, 0.95 - t * 0.2);
      }
    if (id === "chet" && k > 2) return;
    for (let i = 0; i < 6; i++) {
      const t = (x.pha + bam(i, 81)) % 1;
      const a = 8 + bam(i, 82) * 40 - t * 3;
      const b = DAT - 4 - t * 30;
      v.phu(a, b, KEM[2], 0.95 * (1 - t));
      v.phu(a, b + 1, BOM[1], 0.7 * (1 - t));
    }
  },
  truocThan(v, x) {
    // đuôi chổi: một khối lông phồng thuôn về chót, nửa ngoài vàng nhạt
    const d = x.dotDuoi;
    const [a, b] = [d.at(-2), d.at(-1)];
    const nam = x.p.nam ?? 0;
    const g =
      Math.atan2(b[1] - a[1], b[0] - a[0]) +
      (0.5 + 0.12 * Math.sin(x.pha * 2 * Math.PI)) * (1 - nam);
    const giu = giuKhung(v, DAT - 3.4);
    const c = giu([b[0] + Math.cos(g) * 5, b[1] + Math.sin(g) * 5]);
    const e = giu([c[0] + Math.cos(g + 0.5) * 5, c[1] + Math.sin(g + 0.5) * 5]);
    lop(v, (t) =>
      t.khoi(
        [
          [...a, 2.2, ...b, 3.4],
          [...b, 3.4, ...c, 2.7],
          [...c, 2.7, ...e, 0.5],
        ],
        (p, q, s) => {
          const xa = Math.hypot(p - a[0], q - a[1]) + bam(p, q, 83) * 2.4;
          return tong(xa < 5 ? DO.slice(1) : KEM, s * 0.95 - (bam(p, q >> 1, 84) > 0.8 ? 0.2 : 0));
        },
        { dinh: 0.6, day: 3 },
      ),
    );
  },
  lung(v, x) {
    // lông gáy dựng dọc lưng, thấp dần về hông
    const nam = x.p.nam ?? 0;
    for (let i = 0; i < 6; i++) {
      const s = x.song(0.06 + i * 0.1);
      const l = (3 + i * 0.7 + (i % 2)) * (1 - nam * 0.4);
      gai(v, DAT, [s.o[0], s.o[1] + 1.2], s.g - 0.85, l, 1.7, i % 2 ? BOM : BOMT);
    }
  },
  sauDau(v, x) {
    const { p, vai, dau } = x;
    const nam = p.nam ?? 0;
    const phong = (1 - nam * 0.35) * (1 + p.tho * 0.04) * (p.xe === 1 ? 1.15 : 1);
    const nhip = (i) => 0.07 * Math.sin(x.pha * 2 * Math.PI + i * 1.7);
    // tai xa
    gai(v, DAT, x.D(1, -5), -x.gocDau - 1.75, 7.4, 1.9, [DO[0], DO[0], DO[1], DO[2]]);
    // bờm: hai lớp túm lông từ gáy xuống vai
    for (const [M, l0, rong, n, buoc] of [
      [BOMT, 11.6, 2.9, 6, 0.085],
      [BOM, 8.6, 2.6, 5, 0.09],
    ])
      for (let i = n - 1; i >= 0; i--) {
        const s = x.song(1 - i * buoc);
        const l = (l0 + 2 * bam(i, n) - i * 0.4) * phong;
        gai(v, DAT, [s.o[0] + 0.6, s.o[1] + 2.4], s.g - 0.5 + nhip(i), l, rong, M);
      }
    // yếm lông ức
    const uc = [(vai[0] + dau[0]) / 2 + 2.6, (vai[1] + dau[1]) / 2 + 3.6];
    for (let i = 0; i < 4; i++)
      gai(
        v,
        DAT,
        [uc[0] - 2.6 + i * 1.5, uc[1] + 3 - i * 1.5],
        1.9 - i * 0.24 + nhip(i),
        (6.4 - i * 0.5) * (1 - nam * 0.4),
        1.8,
        i % 2 ? KEM : BOM,
      );
    // vòng cổ nanh thú: dây da vắt qua cổ + năm nanh
    const A = x.song(0.84).o;
    const B = [uc[0] + 2, uc[1] + 1.4];
    const V = (t) => {
      const c = [(A[0] + B[0]) / 2 - 2.6, (A[1] + B[1]) / 2 + 3.4];
      const u = 1 - t;
      return [0, 1].map((j) => u * u * A[j] + 2 * u * t * c[j] + t * t * B[j]);
    };
    v.net(
      Array.from({ length: 9 }, (_, i) => V(i / 8)),
      0x2c1410,
    );
    for (let i = 0; i < 5; i++) {
      const o = V(0.2 + i * 0.19);
      gai(v, DAT, o, Math.PI / 2 + 0.3 - i * 0.1, i === 2 ? 4.6 : 3.4, 1, [...NANH, NANH[2]]);
    }
  },
  trenDau(v, x) {
    const { D } = x;
    // tai gần
    const o = D(-2.4, -4.4);
    const g = -x.gocDau - 1.95 - (x.p.nam ?? 0) * 0.5;
    gai(v, DAT, o, g, 8.4, 2.3, [DO[1], DO[3], DO[4], DO[5]]);
    gai(
      v,
      DAT,
      [o[0] + Math.cos(g) * 1.4, o[1] + Math.sin(g) * 1.4],
      g,
      4.4,
      0.8,
      [0x8a3a40, 0x8a3a40, 0xb85a58, 0xb85a58],
    );
    // lông má
    for (let i = 0; i < 3; i++)
      gai(
        v,
        DAT,
        D(-3 + i * 1.2, 2.4 + i * 1.2),
        -x.gocDau + 2.7 - i * 0.3,
        5,
        1.6,
        i % 2 ? BOM : KEM,
      );
  },
  sau(v, x) {
    const { p, D } = x;
    const giu = giuKhung(v, DAT);
    // sẹo đen vắt chéo qua mắt, viền da non
    v.net([D(1.4, -5.6), D(2.6, -2.4)], DO[0]);
    v.net([D(3.2, 1.6), D(4, 4)], DO[0]);
    v.net([D(2.4, -5.4), D(3.4, -2.8)], 0xe89078);
    if (p.xe) {
      // vệt xé: ba vệt nanh cong chéo xuống trước mõm, khung sau đứt thành tia
      const o = giu([x.dau[0] + 3, x.dau[1] - 9]);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j <= 24; j++) {
          const t = j / 24;
          if (p.xe === 2 && (t < 0.4 || j % 3 === 0)) continue;
          const day = Math.sin(t * Math.PI) * (p.xe === 1 ? 2.2 : 1);
          const a = o[0] + i * 4.4 + Math.sin(t * Math.PI) * 4 - t * 5;
          for (let q = 0; q <= day; q++)
            if (a + q < v.w - 2)
              v.phu(a + q, o[1] + i + t * 25, q ? BOM[2] : KEM[3], p.xe === 1 ? 1 : 0.6);
        }
    }
  },
};

export const LANG_VUONG = {
  ma: "T-06",
  w: 64,
  h: 58,
  rieng: "Hú Lang Lĩnh",
  chu_thich:
    "Lang Vương 64x58, 39 khung: thở, đi, chạy, rạp mình rồi chồm ngoạm xé, trúng đòn, chết gục, ngửa cổ hú toả sóng âm; sói chiến đỏ hung, bờm hổ phách, sẹo qua mắt, vòng cổ nanh thú",
  ngay: "2026-12-24",
  the: {
    doi_tuong: "Lang Vương",
    nhom: "T",
    hien_tai: {
      anh: "T-06/hien-tai.png",
      chu_thich: "hình đang dùng trong game, một thế đứng",
      co_goc: [64, 58],
    },
  },
  soDo: loai.soDo,
  ve: (id, k) => veThu(loai, id, k),
};
