// Tàn hồn Yêu Hoàng (T-21), 120x108: TRÙM chương 10, tàn hồn đế vương bị Ngũ Tổ chém ngày Đoạn Thiên rồi phong dưới cửa trời, đứng giữa vầng hào quang chưa tắt.
// Áo bào tím đen viền vàng xoè rộng, gấu rách tan thành khói (không chân), cổ áo dựng cao, vai giáp gai, sừng ngà, vương miện gãy một ngọn, tóc bạc dài, xích phong ấn đứt còn đeo ở hai cổ tay.
// Đánh: vung tay gọi bóng cổng trời ập xuống trước mặt (Thiên Môn Áp Đỉnh). Động tác riêng: YÊU HOÀNG TỤ HỒN, hút hồn lửa Hổ Hoàng và hồn băng Bằng tộc vào ngực. Chết: gục xuống, hào quang vỡ, áo bào xẹp.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { soKhung, veDai, veNguoi } from "./xuong-nguoi.mjs";
import { haiTay, xuongVien } from "./xuong-vien.mjs";

const W = 120;
const H = 108;
const DAT = 98;
const PI = Math.PI;
const BAO = [0x0e0a18, 0x1e1534, 0x30224e, 0x46346e, 0x644e92, 0x8a70b8, 0xbca6e0];
const DA = [0x2c2438, 0x54465e, 0x86748c, 0xb8a6b8, 0xe4d8dc];
const VANG = [0x6c4418, 0xb07c28, 0xe8b848, 0xfce88c, 0xffffe0];
const NGA = [0x5c4a40, 0x9c8468, 0xd4c09c, 0xf8f0d8];
const TOC = [0x4c4860, 0x7c7894, 0xb0aec4, 0xdcdce8, 0xffffff];
const HO = [0xa82c10, 0xf07820, 0xffd868]; // hồn Hổ Hoàng
const BANG = [0x2c70b0, 0x74c8f0, 0xf0fcff]; // hồn Bằng tộc

const song = (t) => Math.sin(t * 2 * PI);
const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [50, 63],
  than: 1.5,
  dai: 21,
  co: [13, -0.06],
  dui: [15, 16],
  tay: [14, 14],
  chanX: [44, 58],
  tayV: [
    [4, 24],
    [14, 21],
  ],
  r: { hong: 10, bung: 10.6, vai: 12.4, so: 7.6, tay: 4.6, chan: 3 },
  saiDi: 12,
  saiChay: 20,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 3,
  dong: {
    tho: (k, t) => ({ tho: (1 - Math.cos(t * 2 * PI)) / 2, y: -1.4 * song(t), than: 0, mat: 1 }),
    di: (k, t) => ({
      y: -1.4 * song(t),
      than: -0.07,
      tay: haiTay([2 + 2 * song(t), 24], [15 - 2 * song(t), 20]),
    }),
    chay: (k, t) => ({
      x: 2,
      y: 1 - 1.6 * song(t),
      than: -0.3,
      dau: 0.14,
      tay: haiTay([-12 + song(t), 20], [-6, 22 + song(t)]),
    }),
    // gom tay -> vươn cao gọi cổng -> cổng hiện -> vả tay xuống, cổng ập -> ghì -> thu
    danh: (k) =>
      [
        { y: 1, than: 0.04, tay: haiTay([10, 16], [16, 10]) },
        { x: -2, y: -1, than: 0.14, dau: 0.16, tay: haiTay([18, -13], [23, -6]) },
        { x: -2, y: -3, than: 0.16, dau: 0.2, tay: haiTay([20, -17], [24, -11]) },
        { x: 1, y: 3, than: -0.26, dau: 0.02, tay: haiTay([23, 12], [25, 6]) },
        { x: 1, y: 4, than: -0.3, dau: -0.02, tay: haiTay([22, 15], [24, 10]) },
        { y: 1, than: -0.1, tay: haiTay([13, 21], [20, 16]) },
      ][k],
    trung: (k) => ({
      x: [-5, -4, -2][k],
      y: [-1, 1, 1][k],
      than: [0.28, 0.12, 0.04][k],
      dau: [0.4, -0.16, -0.06][k],
      tay: [haiTay([20, 8], [24, 0]), haiTay([12, 20], [20, 14]), haiTay([7, 23], [16, 19])][k],
    }),
    // ngửa -> khuỵu -> áo xẹp dần -> gục về trước -> nằm -> im
    chet: (k) => ({
      x: [-4, -3, -4, -6, -8, -8][k],
      y: [-1, 5, 12, 19, 23, 24][k],
      than: [0.3, 0.06, -0.24, -0.66, -1.14, -1.26][k],
      dau: [0.44, -0.2, -0.34, -0.44, -0.5, -0.56][k],
      mat: k < 2 ? 1 : 0,
      tho: 0,
      tay: [
        haiTay([18, -8], [22, -12]),
        haiTay([16, 16], [22, 10]),
        haiTay([18, 20], [24, 14]),
        haiTay([20, 18], [25, 12]),
        haiTay([24, 10], [27, 6]),
        haiTay([25, 9], [27, 5]),
      ][k],
    }),
    // cúi -> dang tay -> hút -> hút mạnh -> bừng sáng -> thu
    rieng: (k) => ({
      y: [1, 0, 0, 0, -1, 0][k],
      than: [-0.1, 0.06, 0.12, 0.14, 0.2, 0.02][k],
      dau: [-0.2, 0.06, 0.16, 0.2, 0.36, 0][k],
      tho: [0, 0.3, 0.7, 1, 1.4, 0.4][k],
      tay: [
        haiTay([9, 20], [16, 14]),
        haiTay([-14, 14], [23, 8]),
        haiTay([-20, 6], [25, -2]),
        haiTay([-20, 2], [25, -6]),
        haiTay([-18, -14], [22, -17]),
        haiTay([-4, 23], [17, 18]),
      ][k],
    }),
  },
};

const trong = (a, b) => a > 2 && a < W - 3 && b > 2 && b < DAT + 1;
const gioCua = (id) => ({ chay: 13, di: 4, danh: 2 })[id] ?? 0;

/** Xích đứt: các mắt nối nhau từ cổ tay, mắt tròn xen mắt nghiêng; hướng đổi dần `h0` -> `h1`, không chui xuống đất. */
function xich(v, o, n, h0, h1) {
  let [a, b] = o;
  for (let i = 0; i < n; i++) {
    const h = h0 + ((h1 - h0) * i) / Math.max(1, n - 1);
    const buoc =
      b + 3.4 * Math.sin(h) > DAT - 2
        ? [Math.cos(h) < 0 ? -3.4 : 3.4, 0]
        : [3.6 * Math.cos(h), 3.6 * Math.sin(h)];
    a = Math.max(5, Math.min(W - 6, a + buoc[0]));
    b = Math.max(5, Math.min(DAT - 2, b + buoc[1]));
    const [x, y] = [Math.round(a), Math.round(b)];
    if (i % 2) {
      for (let j = -1.6; j <= 1.6; j += 0.8)
        v.px(Math.round(a + Math.cos(h) * j), Math.round(b + Math.sin(h) * j), VANG[1]);
    } else
      for (const [d, e] of [
        [-1, -2],
        [0, -2],
        [1, -2],
        [-2, -1],
        [2, -1],
        [-2, 0],
        [2, 0],
        [-2, 1],
        [2, 1],
        [-1, 2],
        [0, 2],
        [1, 2],
      ])
        v.px(x + d, Math.min(DAT, y + e), VANG[e < 0 ? 3 : e > 0 ? 1 : 2]);
  }
}

/** Giáp vai: tảng tím viền vàng, ba gai cong chót vàng chĩa lên và ra (`huong` -1 = về sau, 1 = về trước). */
function giapVai(v, [a, b], huong, toi) {
  lop(
    v,
    (s) => {
      for (const [d, g, l] of [
        [-4, -0.3, 13],
        [0, 0.1, 16],
        [5, 0.62, 13],
      ]) {
        let [m, n] = [a + d * huong, b - 3];
        const doan = [];
        for (let i = 0; i < 5; i++) {
          const h = -PI / 2 + huong * (g + i * 0.12);
          const [p, q] = [m + (Math.cos(h) * l) / 5, n + (Math.sin(h) * l) / 5];
          doan.push([m, n, 2.6 - i * 0.44, p, q, 2.2 - i * 0.44]);
          [m, n] = [p, q];
        }
        s.khoi(
          doan,
          (x, y, f) =>
            y < b - l * 0.72 - 2 ? VANG[f > 0.5 ? 3 : 2] : tong(BAO, f * 0.95 + 0.1 - toi),
          { dinh: 0.4, day: 2 },
        );
      }
      s.khoi(
        [[a - 5 * huong, b + 1, 5, a + 5.4 * huong, b + 2.4, 5.4]],
        (x, y, f) => {
          const q = y - b - 3.6 + Math.abs(x - a) * 0.12;
          return Math.abs(q) < 0.8
            ? VANG[toi ? 1 : 3]
            : Math.abs(q - 1.2) < 0.5
              ? VANG[0]
              : tong(BAO, f * 0.98 + 0.1 - toi);
        },
        { dinh: 0.5, day: 4 },
      );
    },
    { dam: 0.5 },
  );
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: BAO,
  D: DA,
  ao: BAO,
  loe: 1.75,
  quan: Array(7).fill(null),
  giay: Array(7).fill(null),
  cheMat: true,
  mat: VANG[3],
  vien: 0x08050e,
  mauThan(u, w, s) {
    // vạt chéo viền vàng, giữa ngực là áo trong sáng hơn
    const q = w - 3 + Math.max(0, u + 4) * -0.5;
    const e = Math.abs(w - 2.4) - Math.max(0, (u + 5) * 0.42);
    if (Math.abs(e) < 0.95 && u > -5) return VANG[s > 0.55 ? 3 : 2];
    if (e < 0 && u > -5) return tong(BAO, s * 0.6 + 0.34 + (Math.round(u) % 3 === 0 ? 0.08 : 0));
    return tong(BAO, s * 0.86 + (q > 0 ? 0.02 : 0.05));
  },
  sauLung(v, x, k, id) {
    const t = k / soKhung(id);
    const gio = gioCua(id) / 13;
    // cổ tay xa: xích đứt
    const b = x.chan[2].ban;
    xich(v, b, 5, PI / 2 + gio * 0.9 + 0.16 * song(t), PI / 2 + gio * 0.9 + 0.4 * song(t + 0.2));
    // tóc bạc dài sau lưng, ba lọn
    const [m, n] = x.dau;
    for (const [i, d] of [0, 2.4, 5].entries())
      veDai(
        v,
        [m - 4 + d * 0.3, n + d],
        [8, 8, 8, 7, 6],
        PI * (0.66 + 0.02 * i) + gio * 0.7 + 0.1 * song(t + i * 0.2),
        PI * (0.5 + gio * 0.42) + 0.3 * song(t + 0.3 + i * 0.2),
        [3.6, 1],
        TOC,
        DAT - 2,
        0.2,
      );
  },
  trenThan(v, x, k, id) {
    const t = k / soKhung(id);
    const [hx, hy] = x.hong;
    const chet = id === "chet" ? k : 0;
    const gio = gioCua(id);
    // áo bào xoè: mỗi hàng một bề rộng; xẹp xuống thì loang rộng ra
    const y0 = Math.min(hy - 6, DAT - 14);
    const y1 = DAT - (chet > 2 ? 0 : 5);
    const cao = y1 - y0;
    const tam = (q) => hx - gio * q * q + 1.3 * q * song(t - q * 0.4);
    const rong = (q) => 10.6 + (chet ? 15 + chet * 2.4 : 17) * q ** (chet > 2 ? 0.6 : 0.85);
    lop(
      v,
      (s) => {
        const P = [];
        for (let i = 0; i <= 10; i++) P.push([tam(i / 10) - rong(i / 10), y0 + (cao * i) / 10]);
        // gấu rách răng cưa
        const nr = 11;
        for (let i = 0; i <= nr; i++) {
          const q = i / nr;
          const l = i % 2 ? 6 + 3 * bam(i, 411) + 1.4 * song(t + i * 0.27) : -2;
          P.push([
            tam(1) - rong(1) + 2 * rong(1) * q,
            Math.min(DAT, y1 + (chet > 2 ? Math.min(0, l) : l * 0.7)),
          ]);
        }
        for (let i = 10; i >= 0; i--) P.push([tam(i / 10) + rong(i / 10), y0 + (cao * i) / 10]);
        s.da(P, (a, b) => {
          const q = Math.max(0, Math.min(1.1, (b - y0) / cao));
          const e = (a + 0.5 - tam(q)) / rong(q);
          // vạt giữa mở ra, viền vàng hai mép; nếp gấp toả từ đai
          const mep = Math.abs(e - 0.2) - 0.16 - q * 0.14;
          if (Math.abs(mep) * rong(q) < 0.9) return VANG[e < 0.2 ? 3 : 2];
          if (mep < 0) {
            // tà trong: vân mây vàng mờ
            const vm = Math.sin(a * 0.9 + 2 * Math.sin(b * 0.32)) * Math.sin(b * 0.55);
            return vm > 0.72 ? VANG[1] : tong(BAO, 0.62 - q * 0.22 - Math.abs(e - 0.2) * 0.4);
          }
          const nep = 0.13 * Math.sin(e * 15 + q * 1.2) * Math.min(1, q * 3);
          const gau = q > 0.84 && q < 0.9;
          if (gau) return VANG[e > 0.55 ? 0 : 1 + (nep > 0 ? 1 : 0)];
          return tong(BAO, 0.66 - 0.2 * e - 0.34 * e * e + nep - (q > 0.9 ? 0.25 : 0));
        });
      },
      { dam: 0.4 },
    );
    // đai vàng khoá ngọc
    const g = Math.atan2(x.vai[1] - hy, x.vai[0] - hx) + PI / 2;
    const [c, d] = [Math.cos(g), Math.sin(g)];
    const o = x.T(-4.5, 0);
    const D = (a, b) => [o[0] + a * c - b * d, Math.min(DAT - 1, o[1] + a * d + b * c)];
    lop(v, (s) => {
      s.da(
        [D(-11, -2), D(11, -2), D(11.4, 1.8), D(-11.4, 1.8)],
        (a, b) => VANG[b % 3 === 0 ? 1 : a < o[0] - 5 ? 1 : 2],
      );
      s.khoi(
        [[...D(3, 0), 3.4]],
        (a, b, f) => (f > 0.66 ? 0xffe0f8 : f > 0.3 ? 0xd860b0 : 0x7c2468),
        { dinh: 0.4, day: 3 },
      );
    });
    // giáp vai xa, rồi cổ áo dựng cao ôm sau đầu
    if (chet < 4) giapVai(v, [x.chan[2].goc[0] + 3, x.chan[2].goc[1] - 1], 1, 0.2);
    const [m, n] = x.dau;
    const [vx, vy] = x.vai;
    lop(v, (s) => {
      s.da(
        [
          [vx - 9, vy - 3],
          [m - 13, n - 7],
          [m - 6, n + 1],
          [m + 1, n + 7],
          [vx + 4, vy + 2],
        ],
        (a, b) => (a - m < -9.6 + (b - n) * 0.12 ? VANG[2] : tong(BAO, 0.5 + (a - m) * 0.02)),
      );
      s.da(
        [
          [vx + 9, vy - 1],
          [m + 13, n + 1],
          [m + 7, n + 6],
          [vx + 2, vy + 2],
        ],
        (a, b) => (b < n + 4 ? VANG[2] : tong(BAO, 0.4)),
      );
    });
  },
  trenDau(v, x, D, r) {
    lop(
      v,
      (s) => {
        // sừng xa rồi sừng gần, cong vút lên và ra ngoài
        for (const [o, h0, cong, toi] of [
          [D(r * 0.7, -r * 0.5), -0.62, -0.2, 0.25],
          [D(-r * 0.7, -r * 0.5), -2.6, 0.24, 0],
        ]) {
          let [a, b] = o;
          const doan = [];
          for (let i = 0; i < 6; i++) {
            const h = h0 - x.gocDau + cong * i;
            const [p, q] = [a + Math.cos(h) * 3, b + Math.sin(h) * 3];
            doan.push([a, b, 2.9 - i * 0.44, p, q, 2.5 - i * 0.44]);
            [a, b] = [p, q];
          }
          s.khoi(
            doan,
            (m, n, f) => tong(NGA, f * 0.95 + 0.1 - toi - ((m + n) % 4 === 0 ? 0.14 : 0)),
            { dinh: 0.4, day: 2 },
          );
        }
        // tóc ôm sọ và lọn mai
        s.khoi(
          [[...D(-r * 0.3, -r * 0.36), r * 0.98]],
          (a, b, f) => tong(TOC, f * 0.8 + 0.06 * Math.sin(a * 1.7)),
          { dinh: 0.5, day: 3 },
        );
        s.khoi(
          [[...D(-r * 0.34, r * 0.1), 2.4, ...D(-r * 0.24, r * 1.4), 1.2]],
          (a, b, f) => tong(TOC, f * 0.9 + 0.06),
          { dinh: 0.4, day: 2 },
        );
        // mặt: gầy, sáng hơn áo để đọc được lúc nhỏ
        s.da(
          [
            D(-r * 0.12, -r * 0.5),
            D(r * 0.98, -r * 0.5),
            D(r * 1.06, r * 0.16),
            D(r * 0.86, r * 0.76),
            D(r * 0.48, r * 1.16),
            D(r * 0.02, r * 0.62),
          ],
          (a, b) => tong(DA, 0.95 - (b - x.dau[1]) * 0.05 - Math.max(0, x.dau[0] + 3 - a) * 0.08),
        );
      },
      { dam: 0.5 },
    );
    // vương miện: đai vàng, năm ngọn, một ngọn gãy cụt
    lop(v, (s) => {
      for (const [i, [q, l]] of [
        [-0.72, 0.8],
        [-0.3, 1.2],
        [0.16, 1.7],
        [0.6, 0.36],
        [0.98, 0.9],
      ].entries()) {
        const o = r * q;
        s.da(
          i === 3
            ? [
                D(o - 1.7, -r * 0.6),
                D(o - 1.5, -r * (0.8 + l)),
                D(o, -r * 0.98),
                D(o + 1.3, -r * (0.66 + l)),
                D(o + 1.7, -r * 0.6),
              ]
            : [D(o - 1.8, -r * 0.6), D(o, -r * (0.8 + l)), D(o + 1.8, -r * 0.6)],
          (a) => VANG[a & 1 ? 3 : 2],
        );
      }
      s.da(
        [
          D(-r * 1.02, -r * 0.98),
          D(r * 1.2, -r * 0.98),
          D(r * 1.16, -r * 0.46),
          D(-r * 0.98, -r * 0.46),
        ],
        (a, b) => VANG[(a + b) % 5 === 0 ? 1 : 2],
      );
    });
    v.khoi([[...D(r * 0.36, -r * 0.72), 1.5]], () => 0xe868b8, { dinh: 0.4, day: 1 });
    // hốc mắt, mày xếch, má hóp, miệng mím
    v.da(
      [D(0, -r * 0.24), D(r * 0.46, -r * 0.04), D(r * 0.42, r * 0.26), D(r * 0.04, r * 0.18)],
      BAO[0],
    );
    v.da(
      [D(r * 1.04, -r * 0.24), D(r * 0.66, -r * 0.04), D(r * 0.68, r * 0.26), D(r * 1, r * 0.18)],
      BAO[0],
    );
    v.net([D(r * 0.4, r * 0.76), D(r * 0.84, r * 0.7)], DA[0]);
    v.net([D(r * 0.08, r * 0.4), D(r * 0.24, r * 0.78)], DA[1]);
  },
  cam(v, x, k, id) {
    const t = k / soKhung(id);
    const c = x.chan[0];
    const gio = gioCua(id) / 13;
    // cổ tay áo viền vàng, còng phong ấn và xích đứt
    const g = Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]);
    const [cg, sg] = [Math.cos(g), Math.sin(g)];
    for (const [ban, n] of [[c, 6]]) {
      const o = [ban.ban[0] - cg * 3.4, ban.ban[1] - sg * 3.4];
      v.khoi(
        [[o[0] - sg * 5.6, o[1] + cg * 5.6, 1.5, o[0] + sg * 5.6, o[1] - cg * 5.6, 1.5]],
        (a, b, f) => VANG[f > 0.5 ? 3 : 2],
        { dinh: 0.4, day: 1.4 },
      );
      const quat = id === "danh" && (k === 3 || k === 4);
      xich(
        v,
        [ban.ban[0], Math.min(ban.ban[1] + 1, DAT - 4)],
        n,
        quat ? 0.5 : PI / 2 + gio * 0.9 + 0.16 * song(t + 0.1),
        quat ? 1.2 : PI / 2 + gio * 0.9 + 0.44 * song(t + 0.3),
      );
      v.khoi([[...ban.ban, 3.2]], (a, b, f) => tong(DA, f * 0.9), { dinh: 0.4, day: 2 });
      // móng dài
      for (const h of [-0.5, 0, 0.5])
        v.net(
          [
            [ban.ban[0] + Math.cos(g + h) * 2.6, ban.ban[1] + Math.sin(g + h) * 2.6],
            [ban.ban[0] + Math.cos(g + h) * 5.4, ban.ban[1] + Math.sin(g + h) * 5.4],
          ],
          DA[4],
        );
    }
    giapVai(v, [c.goc[0] - 2, Math.min(c.goc[1] - 1, DAT - 14)], -1, 0);
  },
  sau(v, x, D, k, id) {
    const t = k / soKhung(id);
    const { r } = { r: SO_DO.r.so };
    const chet = id === "chet" ? k : 0;
    // mắt vàng rực, vệt sáng kéo về sau
    if (x.p.mat !== 0) {
      for (const a of [0.24, 0.84]) {
        const [m, n] = D(r * a, r * 0.06).map(Math.floor);
        v.px(m, n, VANG[4]);
        v.px(m + 1, n, VANG[3]);
        v.px(m - 1, n, VANG[2]);
      }
    }
    haoQuang(v, x.dau, t, id, k);
    // khói tím dưới gấu áo
    const [hx, hy] = x.hong;
    const gio = gioCua(id);
    if (chet < 3)
      for (let y = DAT - 8; y <= DAT + 1; y++)
        for (let a = 4; a < W - 4; a++) {
          if (v.s.alpha(a, y)) continue;
          const e = Math.abs(a - hx + gio * 1.1) / (30 + (id === "chay" ? 6 : 0));
          if (e > 1) continue;
          const soi = 0.5 + 0.5 * Math.sin(a * 0.42 + y * 0.5 - t * 2 * PI);
          const m = 0.78 * (1 - e * e) * soi;
          if (m > 0.12) v.s.set(a, y, tron(BAO[2], BAO[5], soi * 0.8), Math.round(m * 255));
        }
    // tàn sáng vàng tím bay lên; lúc chết là hồn tan
    const n0 = chet ? 14 + chet * 4 : 12;
    for (let i = 0; i < n0; i++) {
      const q = (t + bam(i, 421)) % 1;
      const [a, b] = [
        Math.round(hx - 34 + bam(i, 422) * 74 - q * 4),
        Math.round(DAT - 6 - q * (chet > 2 ? 46 : 70)),
      ];
      if (!trong(a, b) || v.dac(a, b)) continue;
      v.phu(a, b, i % 3 ? VANG[3] : BAO[6], 0.95 * (1 - q));
      if (i % 2) v.phu(a, b + 1, i % 3 ? VANG[1] : BAO[4], 0.7 * (1 - q));
    }
    if (id === "danh" && k > 0 && k < 5) congTroi(v, k);
    if (id === "rieng" && k > 0 && k < 5) tuHon(v, x, k);
    void hy;
  },
};

/** Vầng hào quang sau đầu: vành vàng khuyết một đoạn, tia ngắn dài xen nhau xoay chậm; chỉ vẽ chỗ trống. Chết thì vỡ thành mảnh rơi. */
function haoQuang(v, [cx, cy], t, id, k) {
  const chet = id === "chet" ? k : 0;
  if (chet > 3) return;
  const manh = id === "rieng" ? [0.8, 0.9, 1, 1.1, 1.3, 1][k] : 1;
  const R = 20 * (id === "rieng" ? [1, 1, 1.02, 1.05, 1.16, 1.04][k] : 1);
  const doi = (t * PI) / 6;
  cy += 1;
  for (let b = 3; b < DAT; b++)
    for (let a = 3; a < W - 3; a++) {
      if (v.s.alpha(a, b)) continue;
      const [dx, dy] = [a + 0.5 - cx, b + 0.5 - cy];
      const d = Math.hypot(dx, dy);
      if (d > R + 9) continue;
      const g = Math.atan2(dy, dx);
      if (chet) {
        // từng mảnh vành rời ra, rơi xuống
        const i = Math.floor(((g + PI) / (2 * PI)) * 12);
        if (bam(i, 431) < chet * 0.24) continue;
        const e = d - R - chet * 1.6 * bam(i, 432);
        if (Math.abs(e) < 1.3 && Math.abs((((g + PI) * 6) / PI) % 1) > 0.14)
          v.phu(a, b, VANG[e < 0 ? 3 : 2], 0.95 - chet * 0.22);
        continue;
      }
      const khuyet = Math.abs(((g + 2.05 + 3 * PI) % (2 * PI)) - PI) < 0.2; // chỗ vành sứt, bên trái phía trên
      if (!khuyet && Math.abs(d - R) < 1.35) v.phu(a, b, VANG[d < R ? 3 : 2], 0.95);
      else if (!khuyet && Math.abs(d - R + 4) < 0.6) v.phu(a, b, VANG[2], 0.6);
      else if (d > R + 1.4) {
        const f = (((((g + doi) * 12) / (2 * PI)) % 1) + 1) % 1;
        const i = Math.floor((((g + doi) * 12) / (2 * PI) + 24) % 2);
        const l = (i ? 7.4 : 4.4) * manh;
        const e = d - R - 1.4;
        if (e < l && Math.abs(f - 0.5) * 2 * ((d * PI) / 12) < 1.9 * (1 - e / l) + 0.3)
          v.phu(a, b, VANG[e < l * 0.5 ? 3 : 2], 0.9);
      } else v.phu(a, b, VANG[2], (0.1 + 0.16 * (d / R)) * manh);
    }
}

/** Bóng cổng trời: hai cánh cửa đá vàng, trụ và mái; k = 1 hiện mờ trên cao, 2 rõ, 3 ập xuống đất, 4 rạn vỡ tan. */
function congTroi(v, k) {
  const [x0, x1] = [82, 115];
  const cao = 46;
  const dinh = [0, 5, 4, DAT - cao, DAT - cao + 1][k];
  const mo = [0, 0.4, 0.8, 1, 0.75][k];
  for (let b = dinh; b < dinh + cao; b++)
    for (let a = x0; a <= x1; a++) {
      const [m, n] = [a - x0, b - dinh];
      const rg = x1 - x0;
      let c;
      if (n < 8) {
        // mái cong hai đầu hếch
        const e = Math.abs(m - rg / 2) / (rg / 2);
        const day = 2 + (1 - e) * 3 - (e > 0.8 ? 2 : 0);
        if (n < 5 - day || (n > 6 && e > 0.9)) continue;
        c = n > 6 ? VANG[0] : VANG[n < 6 - day ? 3 : m % 4 === 0 ? 1 : 2];
      } else if (m < 3 || m > rg - 3) continue;
      else if (m < 7 || m > rg - 7)
        c = VANG[m === 3 || m === rg - 6 ? 3 : m === 6 || m === rg - 3 ? 0 : 2];
      else if (n < 11) c = VANG[1];
      else {
        // cánh cửa: đinh tán vàng, khe giữa sáng trắng
        const g = Math.abs(m - rg / 2);
        c =
          g < 1
            ? VANG[4]
            : g < 2
              ? VANG[2]
              : n % 7 === 3 && Math.round(g) % 4 === 0
                ? VANG[3]
                : tong(BAO, 0.52 + 0.12 * Math.sin(n * 0.4) - g * 0.012);
      }
      if (k === 4) {
        // rạn thành mảng, mảng rụng dần
        const q = bam(Math.floor((m + n * 0.4) / 6), Math.floor((n - m * 0.3) / 7), 441);
        if (q < 0.38) continue;
        if (((Math.floor(m + n * 0.4) % 6) + 6) % 6 === 0) c = VANG[4];
      }
      if (!trong(a, b)) continue;
      v.phu(a, b, c, mo);
    }
  if (k === 2)
    // vệt rơi phía trên đất: bóng cổng báo trước
    for (let a = x0; a <= x1; a++) if (!v.dac(a, DAT)) v.phu(a, DAT, VANG[2], 0.8);
  if (k === 3)
    for (let i = 0; i < 30; i++) {
      // bụi đá và tia toé ở chân cổng
      const q = bam(i, 442);
      const a = Math.round(x0 - 10 + q * (x1 - x0 + 12));
      const b = Math.round(DAT - 1 - bam(i, 443) * 12 * (1 - Math.abs(q - 0.5)));
      for (const [d, e] of [
        [0, 0],
        [1, 0],
        [0, 1],
      ])
        if (trong(a + d, b + e)) v.phu(a + d, b + e, VANG[i % 3 ? 3 : 4], 0.95);
    }
  if (k > 2)
    for (let a = x0 - 12; a < W - 3; a++)
      if (bam(a >> 1, 444) > 0.3 && !v.dac(a, DAT + 1))
        v.phu(a, DAT + 1, VANG[bam(a, 445) > 0.5 ? 3 : 2], k === 3 ? 1 : 0.6);
}

/** Tụ hồn: hồn lửa Hổ Hoàng (cam) và hồn băng Bằng tộc (xanh) cuộn xoắn vào ngực, đầu to đuôi nhọn; khung 4 thì ngực bừng sáng toả tia. */
function tuHon(v, x, k) {
  const o = x.T(8, 3);
  if (k < 4)
    for (const [m, C] of [HO, BANG].entries())
      for (let j = 0; j <= 90; j++) {
        const q = j / 90; // 0 = đuôi, 1 = đầu
        const g = m * PI + k * 1.1 + q * 2.5;
        const l = (56 - k * 10) * (1 - q * 0.42);
        const [a, b] = [o[0] + Math.cos(g) * l, o[1] + Math.sin(g) * l * 0.62];
        const r = 0.6 + 4.6 * q ** 1.4;
        const sau = Math.sin(g) < -0.15; // nửa vòng trên đi sau lưng
        for (let d = -r; d <= r; d += 0.8)
          for (let e = -r; e <= r; e += 0.8) {
            const f = Math.hypot(d, e) / r;
            const [p, s] = [Math.round(a + d), Math.round(b + e)];
            if (f > 1 || !trong(p, s) || (sau && q < 0.5 && v.dac(p, s))) continue;
            v.phu(p, s, C[f < 0.45 ? 2 : f < 0.78 ? 1 : 0], 0.35 + 0.6 * q);
          }
      }
  const R = [0, 3, 5, 7, 11][k];
  for (let b = -R; b <= R; b++)
    for (let a = -R; a <= R; a++) {
      const d = Math.hypot(a, b) / R;
      if (d < 1)
        v.phu(Math.round(o[0] + a), Math.round(o[1] + b), d < 0.5 ? VANG[4] : VANG[3], 1 - d * d);
    }
  if (k === 4)
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * 2 * PI + 0.1;
      for (let l = 13; l < 44; l++) {
        const [a, b] = [Math.round(o[0] + Math.cos(g) * l), Math.round(o[1] + Math.sin(g) * l)];
        if (trong(a, b) && !v.dac(a, b))
          v.phu(a, b, [HO[1], VANG[3], BANG[1]][i % 3], 0.95 * (1 - l / 46));
      }
    }
}

export const TAN_HON_YEU_HOANG = {
  ma: "T-21",
  w: W,
  h: H,
  rieng: "Yêu Hoàng Tụ Hồn",
  chu_thich:
    "Tàn hồn Yêu Hoàng 120x108, 39 khung: đế vương tóc bạc sừng ngà, vương miện gãy, hào quang vàng, áo bào tan khói, xích đứt; gọi cổng trời ập xuống, hút hồn lửa và hồn băng, chết thì hào quang vỡ",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
