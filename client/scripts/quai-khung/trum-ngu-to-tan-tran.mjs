// Ngũ Tổ Tàn Trận (T-18), 150x110: TRÙM chương 9, trận nhãn còn sót của đại trận Ngũ Tổ. Năm pho tượng đồng năm sắc áo tổ sư cử động CÙNG MỘT NHỊP như một người; sau lưng là đĩa đồng trận vỡ, dưới chân là trận đồ sao.
// Mỗi pho là một lượt `veNguoi` ở khung nhỏ (cùng tư thế, khác vóc / mũ / áo / pháp khí) rồi dán vào khung lớn, pho xa vẽ trước.
// Đánh: năm pho cùng giơ pháp khí bổ xuống, đất nứt sáng. Động tác riêng: NGŨ HÀNH PHONG ẤN, năm tia năm sắc dồn lên giữa đĩa thành ấn rồi dập xuống. Chết: đĩa sụp, năm pho cùng đổ, ánh trong mắt tắt.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { matLua, veKiem, veVuKhi } from "./giap.mjs";
import { soKhung, veCau, veDai, veNguoi } from "./xuong-nguoi.mjs";
import { haiChan, haiTay, tuTheVien, xuongVien } from "./xuong-vien.mjs";

const W = 150;
const H = 110;
const DAT = 100;
const PI = Math.PI;
// khung nhỏ của một pho
const w = 60;
const h = 68;
const d0 = 62;
const DONG = [0x2a1a14, 0x54341e, 0x8a5c2c, 0xbc8840, 0xe8c070];
const RI = [0x24443c, 0x3c7060, 0x6ca488];
const DIA = [0x1c1614, 0x3a2c22, 0x5c4630, 0x846844, 0xb09260];
const VANG = [0xb87418, 0xf4c440, 0xfff4b4];
const RAU = [0x8c8478, 0xc0b8a8, 0xe8e2d4, 0xffffff];

const SO_DO = {
  rong: w,
  dat: d0,
  hong: [28, 43],
  than: 1.52,
  dai: 12.6,
  co: [8.6, -0.04],
  dui: [8.6, 9.4],
  tay: [8, 8],
  chanX: [25, 32],
  tayV: [
    [9, 6],
    [8, 10],
  ],
  r: { hong: 5.8, bung: 6, vai: 6.4, so: 5.6, tay: 2.7, chan: 3 },
  saiDi: 7,
  saiChay: 11,
  truDi: 0.66,
  truChay: 0.5,
  nhac: 2.6,
  ngua: true,
  dong: {
    // tượng: không thở, chỉ mắt và pháp khí sáng dần, đầu gật một nấc
    tho: (k) => ({ tho: 0, y: 0, than: 0, co_: 0, dau: [0, 0, -0.08, -0.08][k], mat: 1 }),
    di: (k, t) => ({
      than: 0,
      dau: 0,
      tay: haiTay([9, 6 - Math.abs(Math.sin(t * 2 * PI))], [8, 10]),
    }),
    chay: (k, t) => ({
      than: -0.16,
      dau: 0.04,
      tay: haiTay([10, 3 + Math.sin(t * 4 * PI)], [9, 8]),
    }),
    danh: (k) =>
      [
        { x: -0.6, y: 1, tay: haiTay([8, 2], [8, 9]) },
        { x: -1.6, y: 1, than: 0.12, tay: haiTay([4, -11], [9, 4]), chan: haiChan([-2, 2]) },
        { x: -1.6, y: -0.6, than: 0.16, tay: haiTay([6, -14], [10, 1]), chan: haiChan([-2, 3]) },
        {
          x: 1,
          y: 3,
          than: -0.34,
          dau: 0.06,
          tay: haiTay([12, 7], [6, 10]),
          chan: haiChan([-4, 6]),
        },
        { x: 1, y: 3.6, than: -0.38, tay: haiTay([11, 9], [5, 11]), chan: haiChan([-4, 6]) },
        { x: 0, y: 1.4, than: -0.1, tay: haiTay([10, 6], [8, 10]), chan: haiChan([-1, 2]) },
      ][k],
    // bảng ngã ngửa chung, nâng nhẹ cho áo dày không lún
    chet: (k) => {
      const p = tuTheVien("chet", k, { ...SO_DO, dong: {} });
      if (k > 2) {
        p.y -= 1.6;
        p.chan = haiChan(
          [
            [17, 14],
            [19, 16],
            [19.4, 16.4],
          ][k - 3],
          [
            [3, 2],
            [1.4, 1],
            [1, 0.6],
          ][k - 3],
        );
      }
      return p;
    },
    rieng: (k) => ({
      y: [0, 0.6, -0.6, -1, 2.6, 0][k],
      than: [0, 0.04, 0.1, 0.12, -0.26, 0][k],
      dau: [0, 0.1, 0.26, 0.3, -0.1, 0][k],
      tay: [
        haiTay([9, 2], [9, 6]),
        haiTay([8, -8], [9, -3]),
        haiTay([6, -14], [9, -11]),
        haiTay([5, -14.6], [8, -12.6]),
        haiTay([12, 6], [11, 8]),
        haiTay([9, 5], [8, 9]),
      ][k],
    }),
  },
};

/** Áo tượng: men màu bong lộ đồng, loang rỉ xanh. */
const menAo = (R, hat) => (u, a, s) => {
  const m = bam(Math.floor(u / 2.4), Math.floor(a / 2.2), hat);
  if (Math.abs(u + 4.4) < 0.9) return VANG[s > 0.5 ? 1 : 0];
  if (m < 0.09) return tong(DONG, s * 0.9);
  if (m > 0.93) return tong(RI, s);
  return tong(R, s * 0.9 + (Math.abs(a - 1.6) < 0.7 ? -0.16 : 0.02));
};
const cham = (v, [a, b], c) => v.px(Math.floor(a), Math.floor(b), c);

/** Năm vị tổ: `x`, `y` chân đứng trong khung lớn; `R` men áo; `to` vẽ mũ / râu, `cam(v, tay, k, id, x)` vẽ pháp khí; `sang` màu nguyên tố [đậm, vừa, sáng]. */
const TO = [
  {
    ten: "tho",
    x: 125,
    y: 90,
    nga: -5,
    sang: [0xa86c10, 0xf0b830, 0xfff0a8],
    R: [0x3c2810, 0x68481c, 0x98702c, 0xc49a44, 0xe4c26c, 0xf8e4a4],
    r: { hong: 7.4, bung: 8.4, vai: 7.8, tay: 3.2 },
    to(v, D, r) {
      // đầu trọc, mày bạc, râu quai nón
      lop(
        v,
        (t) =>
          t.khoi(
            [
              [...D(r * 0.5, r * 0.62), r * 0.62],
              [...D(r * 0.4, r * 1.1), r * 0.36],
            ],
            (a, b, s) => tong(RAU, s),
            { dinh: 0.4, day: 2 },
          ),
        { dam: 0.3 },
      );
      cham(v, D(-r * 0.2, -r * 0.8), DONG[4]);
    },
    cam(v, [a, b]) {
      // ấn đá vuông núm rồng, mặt ấn sáng
      const y = Math.min(b, d0 - 5);
      lop(v, (t) => {
        t.da(
          [
            [a - 5, y - 4],
            [a + 6, y - 4],
            [a + 6, y + 5],
            [a - 5, y + 5],
          ],
          (m, n) => (n < y - 2 ? 0xf8e4a4 : m > a + 3 ? 0x98702c : 0xc49a44),
        );
        t.da(
          [
            [a - 2, y - 8],
            [a + 3, y - 8],
            [a + 3, y - 4],
            [a - 2, y - 4],
          ],
          0x98702c,
        );
        t.da(
          [
            [a - 2, y - 1],
            [a + 3, y - 1],
            [a + 3, y + 3],
            [a - 2, y + 3],
          ],
          VANG[2],
        );
      });
    },
  },
  {
    ten: "kim",
    x: 19,
    y: 90,
    nga: 14,
    sang: [0x8898b0, 0xd4e0f0, 0xffffff],
    R: [0x3c3a40, 0x68646a, 0x969090, 0xc0bab4, 0xe2dcd2, 0xfcf8f0],
    r: { hong: 5.4, bung: 5.2, vai: 6 },
    to(v, D, r) {
      // quan cao dát vàng, râu dài thẳng
      lop(
        v,
        (t) => {
          t.khoi([[...D(-r * 0.1, -r * 0.4), r * 0.98]], (a, b, s) => tong(RAU, s * 0.8), {
            dinh: 0.4,
            day: 2,
          });
          t.da(
            [
              D(-r * 0.5, -r * 1.1),
              D(-r * 0.6, -r * 2.2),
              D(r * 0.5, -r * 2.2),
              D(r * 0.4, -r * 1.1),
            ],
            (a) => VANG[a % 3 ? 1 : 0],
          );
        },
        { dam: 0.4 },
      );
      v.da(
        [D(-r * 0.1, -r * 0.3), D(r * 1, -r * 0.3), D(r * 0.9, r * 0.7), D(r * 0.1, r * 0.7)],
        (a, b) => tong(DONG, 0.78 - (b % 3) * 0.05),
      );
      veDai(v, D(r * 0.6, r * 0.7), [4, 4, 3], PI / 2, PI / 2 + 0.1, [1.9, 0.6], RAU, d0, 0.2);
    },
    cam(v, g, k, id, goc) {
      veKiem(v, g, goc, 21, 1.7, d0, {
        sat: [0x5c6c84, 0x9cb0c8, 0xe0ecf8, 0xffffff],
        chan: [0x54341e, VANG[1]],
      });
    },
  },
  {
    ten: "moc",
    x: 47,
    y: 95,
    nga: 7,
    sang: [0x1c8c3c, 0x5cdc5c, 0xd8ffb0],
    R: [0x10302a, 0x1c5444, 0x2e7a60, 0x4aa080, 0x7cc8a4, 0xb8ecd0],
    r: {},
    to(v, D, r) {
      veDai(v, D(r * 0.6, r * 0.7), [4, 4], PI / 2, PI / 2 + 0.3, [2, 0.6], RAU, d0, 0.2);
      // nón lá
      lop(
        v,
        (t) =>
          t.da(
            [D(-r * 1.7, -r * 0.24), D(-r * 0.1, -r * 1.8), D(r * 1.7, -r * 0.24), D(0, r * 0.04)],
            (a, b) =>
              [0x7c5c28, 0xb08c44, 0xdcbc6c][(a + b * 2) % 5 === 0 ? 0 : a < D(0, 0)[0] ? 2 : 1],
          ),
        { dam: 0.4 },
      );
    },
    cam(v, g, k, id, goc) {
      // mộc trượng đầu trổ tán lá
      const [c, s] = [Math.cos(goc), Math.sin(goc)];
      veVuKhi(
        v,
        g,
        goc,
        id === "chet" && k > 2 ? 12 : Math.min(22, (d0 - g[1]) / Math.max(0.3, -s)),
        15,
        1.4,
        d0,
        (i, j) =>
          Math.abs(j + Math.sin(i * 0.5) * 0.4) < 1.2
            ? [0x3c2414, 0x6c4424, 0x9c6c38][j < -0.2 ? 2 : j < 0.6 ? 1 : 0]
            : null,
      );
      const q = [g[0] + c * 16, Math.min(d0 - 6, g[1] + s * 16)];
      v.tan(
        [
          [q[0] - 3, q[1] + 1, 4.6, 3.8],
          [q[0] + 3.4, q[1], 4.6, 4],
          [q[0], q[1] - 3, 4.8, 3.8],
        ],
        [0x14482c, 0x1f7038, 0x38a048, 0x70d058, 0xc0f484],
        { hat: 3 },
      );
    },
  },
  {
    ten: "thuy",
    x: 101,
    y: 95,
    nga: 4,
    sang: [0x1c5cc8, 0x54b4f8, 0xe0f8ff],
    R: [0x141c44, 0x223470, 0x34529c, 0x4c78c4, 0x7ca8e4, 0xb8d8f8],
    r: { hong: 5.2, bung: 5.2, vai: 5.6 },
    to(v, D, r) {
      // khăn nho sinh hai dải buông
      veDai(
        v,
        D(-r * 0.8, -r * 0.1),
        [5, 5, 4],
        PI / 2 + 0.3,
        PI / 2 + 0.1,
        [1.7, 0.7],
        [0x141c44, 0x223470, 0x34529c, 0x4c78c4],
        d0,
        0.3,
      );
      lop(
        v,
        (t) => {
          t.khoi(
            [[...D(-r * 0.14, -r * 0.5), r * 0.98]],
            (a, b, s) => tong([0x141c44, 0x223470, 0x34529c, 0x4c78c4], s),
            { dinh: 0.4, day: 2.4 },
          );
          t.da(
            [D(-r * 0.8, -r * 1), D(-r * 0.7, -r * 1.9), D(r * 0.2, -r * 1.9), D(r * 0.4, -r * 1)],
            (a) => [0x223470, 0x34529c][a & 1],
          );
        },
        { dam: 0.4 },
      );
      v.da(
        [D(r * 0, -r * 0.28), D(r * 1, -r * 0.28), D(r * 0.9, r * 0.7), D(r * 0.1, r * 0.7)],
        (a, b) => tong(DONG, 0.8 - (b % 3) * 0.05),
      );
      v.net([D(-r * 0.9, -r * 0.42), D(r * 1, -r * 0.42)], VANG[1]);
    },
    cam(v, [a, b], k, id) {
      const y = id === "chet" && k > 2 ? d0 - 5 : b - 6;
      veCau(v, [a + 1, y], 5, [0x1c5cc8, 0x54b4f8, 0xf0fcff]);
    },
  },
  {
    ten: "hoa",
    x: 75,
    y: DAT,
    nga: 2,
    sang: [0xd83010, 0xff9020, 0xfff0a0],
    R: [0x3c0e14, 0x6c1c1e, 0xa03228, 0xcc5038, 0xe88058, 0xfcbc90],
    r: { hong: 6.4, bung: 6.6, vai: 7.2 },
    to(v, D, r, k, id) {
      // tóc lửa dựng, râu đỏ
      veDai(
        v,
        D(r * 0.6, r * 0.7),
        [4, 4],
        PI / 2,
        PI / 2 + 0.2,
        [2.2, 0.6],
        [0x98341c, 0xd86020, 0xf8a040, 0xffe08c],
        d0,
        0.2,
      );
      if (id !== "chet" || k < 3) lua(v, D(-r * 0.1, -r * 0.5), 5.6, 13, k * 1.7 + 2);
    },
    cam(v, [a, b], k, id) {
      if (id !== "chet" || k < 3) lua(v, [a, b + 1], 4.6, 13, k * 1.3);
    },
  },
];
/** Ngọn lửa đặc ba lớp mọc từ `o`, bề rộng `r`, cao `c`. */
function lua(v, [x, y], r, c, pha) {
  for (const [q, m] of [
    [1, 0xd83010],
    [0.7, 0xff8c20],
    [0.4, 0xfff0a0],
  ])
    for (let j = 0; j < c * q; j++) {
      const e = j / (c * q);
      const n = r * q * Math.sqrt(1 - e) * (0.8 + 0.4 * Math.sin(e * 6 + pha));
      const l = Math.sin(e * 5 - pha) * e * 2;
      for (let i = -n; i <= n; i += 0.5)
        if (x + i + l > 2 && x + i + l < v.w - 3 && y - j > 2) v.px(x + i + l, y - j, m);
    }
}

/** Góc pháp khí dài (trượng, kiếm) theo động tác. */
const gocKhi = (id, k) =>
  ({
    danh: [-1.5, -2.3, -1.9, 0.2, 0.36, -0.7],
    chay: Array(6).fill(-1.1),
    trung: [-1.9, -1.7, -1.6],
    chet: [-1.9, -2.1, -2.4, 0, 0, 0],
    rieng: [-1.57, -1.57, -1.57, -1.57, -0.3, -1.5],
  })[id]?.[k] ?? -1.5;

const soDoCua = (t) => ({ ...SO_DO, r: { ...SO_DO.r, ...t.r } });
/** Một pho tượng ở khung nhỏ. */
function vePho(t, id, k) {
  const chet = id === "chet" ? k : 0;
  const M = {
    w,
    h,
    soDo: soDoCua(t),
    R: t.R,
    D: DONG,
    loe: 1.7,
    quan: t.R.slice(0, 5),
    vay: { toi: 0.82, r: [(t.r.hong ?? 5.8) + 0.4, 4.6], gau: [VANG[0], VANG[0], VANG[1]] },
    mat: t.sang[2],
    cheMat: true,
    vien: 0x120c0c,
    mauThan: menAo(t.R, t.x),
    trenDau: (v, x, D, r) => t.to(v, D, r, k, id),
    cam: (v, x) => {
      const g = x.chan[0].ban;
      t.cam(v, chet > 2 ? [Math.max(12, Math.min(44, g[0])), d0 - 3] : g, k, id, gocKhi(id, k));
      if (chet < 3)
        v.khoi([[...g, 2.1]], (a, b, s) => tong(DONG, s * 0.95), { dinh: 0.4, day: 1.6 });
    },
    sau(v, x, D) {
      if (chet < 3)
        matLua(v, D, SO_DO.r.so, chet ? [t.sang[0], t.sang[0], t.sang[0]] : t.sang, {
          x: [0.14, 0.66],
          y: 0.02,
          chay: id === "danh" || id === "rieng" ? 1 : 0,
        });
      // vết nứt sáng lúc trúng đòn và lúc đổ
      const nut = id === "trung" ? 3 - k : chet;
      for (let i = 0; i < nut * 2; i++) {
        let [a, b] = x.T((bam(i, t.x) - 0.5) * 15, (bam(i, t.x, 2) - 0.5) * 9);
        for (let j = 0; j < 7; j++) {
          a += bam(i, j, t.x) * 2 - 1;
          b += 1;
          if (v.dac(Math.floor(a), Math.floor(b)))
            v.px(Math.floor(a), Math.floor(b), chet > 3 ? DONG[0] : t.sang[id === "trung" ? 2 : 1]);
        }
      }
    },
  };
  return veNguoi(M, id, k);
}

/** Đĩa đồng trận vỡ: tâm `c`, bán kính `R`, góc quay `q`, độ sáng ngôi sao `s` 0..1; `day` = mặt đất, phần dưới bị che. */
function veDia(v, [cx, cy], R, q, s, day) {
  for (let y = Math.floor(cy - R); y <= Math.min(cy + R, day); y++)
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const [a, b] = [x - cx, y - cy];
      const l = Math.hypot(a, b);
      const g = (((Math.atan2(b, a) - q) % (2 * PI)) + 2 * PI) % (2 * PI);
      // mép vỡ: một miếng lớn bên phải trên, vài mẻ nhỏ
      const vo =
        g > 5.1 && g < 5.95 ? 0.56 + 0.1 * Math.sin(g * 23) : g > 3.5 && g < 3.7 ? 0.88 : 1;
      if (l > R * vo || x < 2 || x > W - 3 || y < 2) continue;
      const f = l / R;
      const sang = 0.5 - a / R / 4 - b / R / 3;
      let c = tong(DIA, sang * 0.9);
      if (f > 0.93) c = tong(DIA, sang + 0.3);
      else if (f > 0.76) {
        // vành khắc vạch, không phải chữ
        const o = (g / (2 * PI)) * 40;
        c =
          o % 1 < 0.34 && f > 0.8 && f < 0.89
            ? s > 0.6
              ? VANG[1]
              : DIA[4]
            : tong(DIA, sang + 0.1);
      } else if (f > 0.72) c = DIA[0];
      if (bam(x >> 2, y >> 2, 341) < 0.12) c = tong(RI, sang);
      v.px(x, y, c);
    }
  // ngôi sao năm cánh nối năm sắc
  const dinh = Array.from({ length: 5 }, (_, i) => {
    const g = q - PI / 2 + (i * 2 * PI) / 5;
    return [cx + Math.cos(g) * R * 0.7, cy + Math.sin(g) * R * 0.7];
  });
  for (let i = 0; i < 5; i++) {
    const [p, o] = [dinh[i], dinh[(i + 2) % 5]];
    for (let j = 0; j <= 90; j++) {
      const [a, b] = [p[0] + ((o[0] - p[0]) * j) / 90, p[1] + ((o[1] - p[1]) * j) / 90].map(
        Math.round,
      );
      if (b <= day && v.dac(a, b)) v.px(a, b, s > 0.1 ? tron(DIA[4], VANG[2], s) : DIA[0]);
    }
  }
}
/** Mảnh đĩa vỡ cắm nghiêng hai bên lúc trận sụp, mỗi mảnh còn một khúc vành. */
function veManh(v, k) {
  for (const [x, l, n, g] of [
    [17, 33, 13, 0.3],
    [38, 36, 12, -0.16],
    [113, 35, 13, 0.2],
    [133, 31, 12, -0.34],
  ]) {
    const c = l - (k > 3 ? 3 : 0);
    const T = (a, b) => [x + a + Math.sin(g) * b, 92 - b * Math.cos(g)];
    v.da(
      [
        T(-n, 0),
        T(-n * 0.8, c * 0.7),
        T(-n * 0.2, c),
        T(n * 0.5, c * 0.86),
        T(n * 0.9, c * 0.4),
        T(n, 0),
      ],
      (a, b) => {
        if (bam(a >> 2, b >> 2, 342) < 0.12) return RI[1];
        const f = (92 - b) / c - ((a - x) / n) * 0.1;
        return f > 0.78 ? DIA[4] : f > 0.7 ? DIA[0] : tong(DIA, 0.44 - (a - x) * 0.012);
      },
    );
  }
}
/** Trận đồ sao trên mặt đất: hai vòng elip và sao, chỉ vào chỗ trống. */
function veTran(v, s, pha) {
  const [cx, cy] = [75, 96];
  const cho = (a, b, c, e) => {
    const [m, n] = [Math.round(a), Math.round(b)];
    if (m > 1 && m < W - 2 && n < H - 1 && !v.dac(m, n)) v.phu(m, n, c, e);
  };
  for (let i = 0; i < 700; i++) {
    const g = (i / 700) * 2 * PI;
    cho(cx + Math.cos(g) * 71, cy + Math.sin(g) * 11, VANG[1], 0.35 + 0.6 * s);
    if (Math.floor(i / 14) % 2)
      cho(cx + Math.cos(g) * 64, cy + Math.sin(g) * 9.4, VANG[0], 0.3 + 0.6 * s);
  }
  const d = Array.from({ length: 5 }, (_, i) => {
    const g = -PI / 2 + (i * 2 * PI) / 5 + pha;
    return [cx + Math.cos(g) * 64, cy + Math.sin(g) * 9.4];
  });
  for (let i = 0; i < 5; i++)
    for (let j = 0; j <= 160; j++) {
      const [p, o] = [d[i], d[(i + 2) % 5]];
      cho(
        p[0] + ((o[0] - p[0]) * j) / 160,
        p[1] + ((o[1] - p[1]) * j) / 160,
        VANG[s > 0.7 ? 2 : 1],
        0.3 + 0.65 * s,
      );
    }
}
/** Tia nguyên tố từ `a` tới `b`: lõi sáng, viền màu. */
function veTia(v, a, b, [m0, m1, m2], day) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
  for (let i = 0; i <= n; i++)
    for (let j = -day; j <= day; j++) {
      const f = i / n;
      const y = a[1] + (b[1] - a[1]) * f + Math.sin(f * 14) * 0.8 + j;
      const x = a[0] + (b[0] - a[0]) * f;
      if (x > 2 && x < W - 3 && y > 2 && y < DAT)
        v.phu(x, y, j === 0 ? m2 : Math.abs(j) < day ? m1 : m0, j === 0 ? 1 : 0.75);
    }
}

const sangSao = (id, k) =>
  ({
    tho: [0.15, 0.3, 0.5, 0.3],
    danh: [0.3, 0.6, 0.9, 1, 0.7, 0.3],
    trung: [0.9, 0.4, 0.2],
    chet: [0.7, 0.3, 0.1, 0, 0, 0],
    rieng: [0.3, 0.6, 0.9, 1, 1, 0.4],
  })[id]?.[k] ?? 0.3;

function ve(id, k0) {
  const k = k0 % soKhung(id);
  const v = new Tranh(W, H);
  const chet = id === "chet" ? k : 0;
  const s = sangSao(id, k);
  // đĩa: nhích theo nhịp bước, xoay lúc phong ấn, chết thì sụp xuống sau lưng tượng
  const nhun =
    id === "di"
      ? Math.round(Math.abs(Math.sin((k / 8) * 2 * PI)))
      : id === "chay"
        ? k % 3 === 1
          ? 1
          : 0
        : 0;
  const cy = 45 + nhun + [0, 3, 14, 40, 51, 53][chet] + (id === "danh" && k > 2 && k < 5 ? 2 : 0);
  const cd = [75 + (id === "trung" ? [-2, 2, -1][k] : 0) + chet, cy];
  veDia(
    v,
    cd,
    41,
    (id === "rieng" ? [0, 0.4, 1.0, 1.7, 2.1, 0][k] : 0) + [0, 0.1, 0.2, 0.36, 0.4, 0.4][chet],
    s,
    92,
  );
  if (chet > 2) veManh(v, chet);
  v.vien(0x100c0c, { sang: 0.7, khuat: 0.9 });
  const tay = [];
  for (const t of TO) {
    const f = vePho(t, id, k);
    const dx = t.x - 28 + (chet > 2 ? t.nga : chet > 1 ? t.nga >> 1 : 0);
    const dy = t.y - d0 - (chet > 3 && t.y === DAT ? 2 : 0); // pho giữa áo dày: nằm thì nâng cho khỏi lún
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const a = f.alpha(x, y);
        if (!a || x + dx < 2 || x + dx > W - 3) continue;
        if (a === 255) v.px(x + dx, y + dy, f.rgb(x, y));
        else v.phu(x + dx, y + dy, f.rgb(x, y), a / 255);
      }
    const g = xuongVien(id, k, soDoCua(t)).chan[0].ban;
    tay.push([g[0] + dx, g[1] + dy - 6, t.sang]);
  }
  veTran(v, chet > 2 ? 0 : s, id === "rieng" ? k * 0.21 : 0);
  if (id === "danh" && (k === 3 || k === 4)) {
    // trước mỗi pho đất nứt sáng màu nguyên tố, mảnh văng
    for (const [i, [a, , m]] of tay.entries()) {
      const y = TO[i].y;
      for (let j = 0; j < 26; j++) {
        const g = -PI * (0.1 + 0.8 * bam(i, j, 351));
        const l = (4 + 13 * bam(i, j, 352)) * (k === 3 ? 0.8 : 1.15);
        const [p, q] = [a + 3 + Math.cos(g) * l, y + Math.sin(g) * l];
        if (p > 2 && p < W - 3) v.phu(p, q, m[j % 3], k === 3 ? 0.95 : 0.7);
      }
      for (let j = -9; j <= 9; j++)
        if (a + j > 2 && a + j < W - 4)
          v.phu(a + 2 + j, y + (Math.abs(j) % 3 === 0 ? 1 : 0), m[Math.abs(j) < 4 ? 2 : 1], 0.95);
    }
  }
  if (id === "rieng" && k > 0 && k < 5) {
    const tam = k === 4 ? [75, 84] : [75, 22];
    if (k > 1 && k < 4) for (const [a, b, m] of tay) veTia(v, [a, b], tam, m, k === 3 ? 2 : 1);
    // ấn vuông ngũ sắc lớn dần rồi dập xuống
    const r = [0, 3, 7, 12, 15][k];
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const q = Math.max(Math.abs(x), Math.abs(y));
        const n = Math.min(4, Math.floor(((Math.atan2(y, x) + PI) / (2 * PI)) * 5));
        const c =
          q > r - 1.5
            ? VANG[2]
            : q > r - 3
              ? VANG[1]
              : Math.abs(Math.abs(x) - Math.abs(y)) < 1
                ? VANG[2]
                : TO[n].sang[1];
        const [m, o] = [tam[0] + x, tam[1] + (k === 4 ? y * 0.5 + 8 : y)];
        if (o > 2 && o < H - 2) v.phu(m, Math.round(o), c, 0.9);
      }
    if (k === 4)
      for (let i = 0; i < 420; i++) {
        const g = (i / 420) * 2 * PI;
        const [m, o] = [75 + Math.cos(g) * 58, 94 + Math.sin(g) * 9];
        v.phu(m, o, TO[i % 5].sang[2], 0.8);
        if (i % 4 === 0) v.phu(m, o - 2 - bam(i, 353) * 12, TO[i % 5].sang[1], 0.8);
      }
  }
  if (chet > 1)
    for (let i = 0; i < 34; i++) {
      // bụi đồng và mảnh vỡ
      const [m, o] = [
        Math.round(10 + bam(i, 361) * 130),
        Math.round(DAT - 3 - bam(i, 362) * (chet === 2 ? 60 : 44 / (chet - 1))),
      ];
      if (!v.dac(m, o)) v.phu(m, o, DIA[2 + (i % 3)], 0.7 - 0.1 * chet);
    }
  return v.s;
}

export const NGU_TO_TAN_TRAN = {
  ma: "T-18",
  w: W,
  h: H,
  rieng: "Ngũ Hành Phong Ấn",
  chu_thich:
    "Ngũ Tổ Tàn Trận 150x110, 39 khung: năm tượng đồng năm sắc áo cử động cùng một nhịp trước đĩa trận vỡ; cùng bổ pháp khí nứt đất, dồn năm tia thành ấn dập xuống, chết thì đĩa sụp, năm pho cùng đổ",
  ngay: "2026-12-25",
  soDo: { ...SO_DO, dat: DAT },
  /** Khớp của pho giữa (Hoả tổ), dời về khung lớn: năm pho cùng một nhịp chân nên một pho đại diện. */
  xuong(id, k) {
    const t = TO[4];
    const [dx, dy] = [t.x - 28, t.y - d0];
    const x = xuongVien(id, k, soDoCua(t));
    const doi = ([a, b]) => [a + dx, b + dy];
    return {
      ...x,
      dau: doi(x.dau),
      chan: x.chan.map((c) => ({ ...c, goc: doi(c.goc), gap: doi(c.gap), ban: doi(c.ban) })),
    };
  },
  ve,
};
