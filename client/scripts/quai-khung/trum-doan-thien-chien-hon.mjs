// Đoạn Thiên Chiến Hồn (T-16), 88x109: TRÙM nhỏ Kiếm Trạch, hồn vị tướng cầm cờ của liên quân, chết đứng trên Kiếm Đài mà tay chưa buông cán cờ.
// Giáp lá xanh tím, mũ mở mặt có ngù gãy, mặt chỉ còn khoảng tối với hai mắt sáng, râu khói bạc, ba mũi tên gãy còn cắm trên người; từ gối xuống tan thành khói. Cờ lớn màu gạch rách bay phía trên đầu.
// Đánh: vung cả cây cờ chém xuống (Âm Sát Trảm). Động tác riêng: CHIẾN KỲ QUYỂN VÂN, múa cờ cuộn mây thành vòng quanh người. Chết: cán cờ gãy, khuỵu một gối nhưng KHÔNG ngã, tay vẫn nắm cán.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { giapLa, giapVai, matLua, veVuKhi } from "./giap.mjs";
import { soKhung, theMoi, veDai, veNguoi } from "./xuong-nguoi.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";

const W = 88;
const H = 109;
const DAT = 97;
const PI = Math.PI;
const HON = [0x161836, 0x272b58, 0x3e4482, 0x5b63a6, 0x838bc8, 0xb0b8e6, 0xe6eaff];
const TOI = [0x12132a, 0x1f2146, 0x30346a, 0x484e8c, 0x6a72b0];
const CO = [0x34121c, 0x64262c, 0x96423a, 0xbc624c, 0xdc8c6c, 0xf4bc98];
const DONG = [0x4a3c34, 0x8c7450, 0xc8ae78, 0xf4e4b4];
const LUA = [0x6472e0, 0xaebaff, 0xffffff];
const RAU = [0x4c5488, 0x8088bc, 0xb8c0e4, 0xeceeff];
const CAN = [0x3a3650, 0x6c6888, 0xa8a4c0, 0xdcd8ec];

const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [35, 69],
  than: 1.5,
  dai: 19,
  co: [11.6, 0],
  dui: [13.4, 14],
  tay: [11.6, 12],
  chanX: [29, 41],
  tayV: [
    [19, 9],
    [18, 16],
  ],
  r: { hong: 8, bung: 8.2, vai: 10, so: 7.6, tay: 3.7, chan: 4.4 },
  saiDi: 13,
  saiChay: 20,
  truDi: 0.62,
  truChay: 0.44,
  nhac: 4,
  ngua: true,
  dong: {
    tho: (k, t) => ({
      tho: (1 - Math.cos(t * 2 * PI)) / 2,
      y: -1.4 * Math.sin(t * PI) ** 2,
      than: 0,
      mat: 1,
      vk: -PI / 2,
      gio: PI + 0.06 * Math.sin(t * 2 * PI),
    }),
    di: (k, t) => ({
      than: -0.05,
      tay: haiTay([18, 7 + Math.cos(t * 4 * PI)], [17, 14 + Math.cos(t * 4 * PI)]),
      vk: -PI / 2 - 0.05 + 0.03 * Math.sin(t * 2 * PI),
      gio: PI - 0.06,
    }),
    // chạy: hạ cờ chếch ra sau vai, vải kéo dài sau lưng
    chay: (k, t) => ({
      than: -0.26,
      dau: 0.1,
      tay: haiTay([18, 7 + Math.cos(t * 4 * PI)], [9, 13 + Math.cos(t * 4 * PI)]),
      vk: -2.34 + 0.03 * Math.sin(t * 2 * PI),
      gio: PI - 0.2,
      tam: 45,
      doc: 24,
    }),
    // hạ tấn -> vung cờ ra sau -> qua đầu -> chém xuống -> ghì -> thu
    danh: (k) =>
      [
        {
          x: -1,
          y: 2,
          than: 0.04,
          tay: haiTay([15, 5], [15, 12]),
          vk: -1.8,
          gio: PI,
          tam: 46,
          doc: 34,
        },
        {
          x: -3,
          y: 4,
          than: 0.14,
          chan: haiChan([-5, 4]),
          tay: haiTay([4, -6], [14, 2]),
          vk: -2.42,
          gio: PI * 0.62,
          tam: 34,
          doc: 24,
        },
        {
          x: -3,
          y: 2,
          than: 0,
          chan: haiChan([-6, 6]),
          tay: haiTay([12, -10], [16, 0]),
          vk: -1.2,
          gio: PI * 1.02,
          tam: 34,
          doc: 24,
        },
        {
          x: -5,
          y: 6,
          than: -0.36,
          dau: 0.08,
          chan: haiChan([-9, 12]),
          tay: haiTay([15, 7], [8, 10]),
          vk: 0.5,
          gio: -1.8,
          tam: 36,
          doc: 26,
          chem: 1,
        },
        {
          x: -5,
          y: 7,
          than: -0.4,
          dau: 0.04,
          chan: haiChan([-9, 12]),
          tay: haiTay([14, 10], [7, 12]),
          vk: 0.62,
          gio: PI * 0.94,
          tam: 34,
          doc: 26,
          chem: 2,
        },
        {
          x: -2,
          y: 3,
          than: -0.1,
          chan: haiChan([-3, 5]),
          tay: haiTay([17, 5], [16, 13]),
          vk: -1.1,
          gio: PI * 0.94,
          tam: 42,
          doc: 30,
        },
      ][k],
    trung: (k) => ({
      x: [-2, -3, -1][k],
      y: [0, 2, 1][k],
      than: [0.24, 0.12, 0.04][k],
      dau: [0.4, -0.2, -0.08][k],
      tay: [haiTay([20, 4], [18, 12]), haiTay([20, 7], [18, 15]), haiTay([19.4, 8], [18, 16])][k],
      vk: -PI / 2 + [-0.16, -0.09, -0.03][k],
      gio: [PI * 0.86, PI * 0.93, PI][k],
    }),
    // loạng choạng -> chống cờ -> cán gãy -> khuỵu một gối -> đầu gục, vẫn nắm cán
    chet: (k) => ({
      x: [-2, -1, 0, 0, 1, 1][k],
      y: [0, 4, 9, 15, 18, 18.6][k],
      than: [0.2, 0, -0.1, -0.24, -0.4, -0.48][k],
      dau: [0.36, 0, -0.2, -0.36, -0.56, -0.66][k],
      mat: 0,
      tho: 0,
      chan: haiChan(
        [
          [0, 0],
          [-2, 2],
          [-7, 5],
          [-14, 8],
          [-16, 8],
          [-16, 8],
        ][k],
        [0, 0, 0, 0, 0, 0],
      ),
      tay: [
        haiTay([19, 2], [18, 10]),
        haiTay([20, 4], [19, 12]),
        haiTay([20, 4], [19, 11]),
        haiTay([20, 3], [19, 9]),
        haiTay([19, 3], [18, 9]),
        haiTay([18.6, 3.4], [17.6, 9]),
      ][k],
      vk: -PI / 2 + [-0.12, -0.05, 0.02, 0.03, 0.03, 0.03][k],
      gio: [PI * 0.9, PI * 0.8, 0, 0, 0, 0][k],
      gay: k > 1 ? k - 1 : 0,
    }),
    // giơ cờ -> quét ra sau -> hạ -> quét ra trước -> giương cao giữa vòng mây -> về
    rieng: (k) => ({
      x: [0, -2, -2, 0, 0, 0][k],
      y: [-1, 2, 5, 4, -2, 0][k],
      than: [0.06, 0.14, 0, -0.2, 0.08, 0][k],
      dau: [0.1, 0, 0, 0, 0.2, 0][k],
      chan: haiChan([0, -3, -6, -6, -2, 0].map((a) => [a, -a])[k]),
      tay: [
        haiTay([17, -2], [16, 7]),
        haiTay([5, -9], [13, 0]),
        haiTay([15, 9], [6, 10]),
        haiTay([18, 0], [11, 6]),
        haiTay([15, -8], [15, 2]),
        haiTay([18.6, 7], [17.6, 15]),
      ][k],
      vk: [-1.5, -2.5, 0.2, -0.5, -1.62, -1.57][k],
      gio: [PI * 1.02, PI * 0.6, -1.95, PI * 0.66, PI * 1.03, PI][k],
      tam: [48, 34, 32, 34, 38, undefined][k],
      doc: [40, 22, 24, 24, 26, undefined][k],
      may: k,
    }),
  },
};

/** Cây cờ trận: cán dài bịt đồng, mũi giáo, ngù; `truoc` / `sau` là phần cán trước / sau tay. */
function canCo(v, tay, goc, sau, truoc, gay) {
  veVuKhi(v, tay, goc, sau, truoc, 3.4, DAT, (i, j) => {
    const q = truoc - i;
    if (gay) {
      // cán gãy: đầu xơ vát chéo
      if (Math.abs(j) > 1.3 || q < 1.6 + j * 1.4) return null;
      return q < 4 ? CAN[3] : CAN[j < -0.4 ? 3 : j < 0.5 ? 2 : 0];
    }
    if (q < 10)
      return Math.abs(j) <= Math.min(2.9, q * 0.46)
        ? Math.abs(j) < 0.5
          ? LUA[2]
          : HON[j < 0 ? 6 : 4]
        : null;
    if (q < 12.6) return Math.abs(j) < 3 ? DONG[j < -0.8 ? 3 : j < 1 ? 2 : 0] : null;
    if (Math.abs(j) > 1.3) return null;
    if (i < -sau + 3) return DONG[j < 0 ? 2 : 1];
    return Math.round(i) % 13 === 0 ? DONG[1] : CAN[j < -0.4 ? 3 : j < 0.5 ? 2 : 0];
  });
}
/**
 * Lá cờ rách: mép bám cán dài `cao`, vải bay theo hướng `gio` (góc màn hình) dài `dai`, gợn sóng theo pha `t`; mép ngoài tua, vài lỗ cháy, dải viền sáng và một vòng tròn ở giữa.
 */
function laCo(v, goc0, doc, cao, gio, dai, t) {
  const ve = (toi) =>
    lop(
      v,
      (s) => {
        const [ux, uy] = [Math.cos(gio), Math.sin(gio)];
        for (let j = 0; j < cao; j += 0.45) {
          const f = j / cao;
          // tua: mỗi dải vải rách sâu một kiểu
          const d =
            dai * (0.98 - 0.42 * bam(Math.floor(j / 3.2), 281) * (0.6 + f * 0.6)) -
            (Math.floor(j) % 3 ? 0 : 1.4);
          for (let i = 0; i < d; i += 0.45) {
            const e = i / dai;
            const pha = (e * 1.25 - t) * 2 * PI + f * 0.7;
            const song = Math.sin(pha) * 3 * Math.min(1, e * 2.2);
            const x = goc0[0] - doc[0] * j + ux * i - uy * song * 0.4;
            const y = goc0[1] - doc[1] * j + uy * i + ux * -song + e * e * 4;
            if (x < 2 || x > W - 3 || y < 2 || y > DAT) continue;
            const lo =
              ((e - 0.72) / 0.09) ** 2 + ((f - 0.3) / 0.12) ** 2 < 1 ||
              ((e - 0.44) / 0.05) ** 2 + ((f - 0.86) / 0.09) ** 2 < 1;
            if (lo) continue;
            const r = Math.hypot((e - 0.36) * dai, (f - 0.46) * cao);
            const l = 0.52 + Math.cos(pha) * 0.26 - f * 0.12;
            const mep = f < 0.08 || f > 0.93 || i > d - 1.4;
            s.px(
              x,
              y,
              mep
                ? CO[i > d - 1.4 ? 0 : 1]
                : Math.abs(r - cao * 0.25) < 1.1
                  ? tron(tong(CO, l), DONG[3], 0.62)
                  : r < cao * 0.1
                    ? DONG[2]
                    : tong(CO, l - toi),
            );
          }
        }
      },
      { dam: 0.3 },
    );
  ve(0);
}
/** Mũi tên gãy cắm trên người: thân ngắn, lông đuôi. */
function tenGay(v, [x, y], g, l) {
  for (let i = 0; i <= l; i += 0.5) {
    const [a, b] = [x + Math.cos(g) * i, y + Math.sin(g) * i];
    if (a < 3 || b < 3 || a > W - 4 || b > DAT) continue;
    v.px(a, b, DONG[2]);
    v.px(a, b + 1, DONG[0]);
    if (i > l - 4)
      for (const d of [-1, 1])
        v.px(a - Math.sin(g) * d * 1.4, b + Math.cos(g) * d * 1.4, i % 2 ? CO[3] : CO[4]);
  }
}

const goc = (x) => x.p.vk ?? -PI / 2;
/** Phần cán trước / sau tay: đứng thẳng thì mũi sát đỉnh khung, đốc sát đất. */
function tamCan(x) {
  const [, b] = x.chan[0].ban;
  const s = -Math.sin(goc(x));
  return [
    x.p.tam ?? Math.min(54, (b - 3) / Math.max(0.3, s)),
    x.p.doc ?? (DAT - b) / Math.max(0.3, s),
  ];
}

/** Lá cờ của khung này, buộc ngay dưới ngù giáo. */
function coBay(v, x, k, id) {
  const [a, b] = x.chan[0].ban;
  const g = goc(x);
  const doc = [Math.cos(g), Math.sin(g)];
  const l = tamCan(x)[0] - 12;
  const o = [a + doc[0] * l, b + doc[1] * l];
  laCo(v, o, doc, 22, x.p.gio, id === "chay" ? 27 : 42, k / soKhung(id));
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: HON,
  D: TOI,
  ao: [0x1c1f44, 0x2c3064, 0x444a88, 0x646cae, 0x8e96d0],
  quan: TOI,
  giay: HON,
  vay: { toi: 0.7, r: [8.6, 7.4], gau: CO },
  cheMat: true,
  mat: LUA[1],
  vien: 0x0a0a1c,
  mauThan(u, w, s) {
    if (u < -7.4 && u > -10.6) return u < -9.8 ? DONG[0] : tong(CO, s * 0.9);
    // hộ tâm kính tròn trước ngực, nứt chéo
    const r = Math.hypot(u - 3, w - 3.6);
    if (r < 4.8)
      return Math.abs(u - 3 - (w - 3.6) * 0.7) < 0.5
        ? HON[0]
        : r > 3.8
          ? DONG[r > 4.3 ? 0 : 2]
          : tong(HON, s * 0.7 + 0.32);
    return giapLa(HON, 3.2)(u, w, s * 0.94);
  },
  sauLung(v, x, k, id) {
    if (!x.p.gay && !x.p.chem) coBay(v, x, k, id); // cờ bay sau đầu, không che mũ
    // áo choàng tả tơi thành dải khói
    const t = k / soKhung(id);
    const bay = { tho: 0.2, di: 0.4, chay: 1, danh: 0.5, trung: 0.2, chet: 0.12, rieng: 0.6 }[id];
    const o = [x.vai[0] - 4, x.vai[1] + 1];
    const thap = id === "chet" && k > 2 ? 0.74 : 1;
    for (const [i, l] of [13, 16, 14].entries()) {
      const g = PI / 2 + bay + (i - 1) * 0.2 + 0.1 * Math.sin((t + i * 0.27) * 2 * PI);
      const L = l * thap;
      veDai(
        v,
        [o[0] + 1 - i * 2, o[1]],
        [L, L, L * 0.7],
        g,
        g - 0.1 + bay * 0.3,
        [4.4, 1.2],
        i === 1 ? TOI : TOI.slice(0, 4),
        DAT - 1,
        0.35,
      );
    }
    tenGay(v, x.T(4, -7), PI + 0.5 - x.p.than, 11);
    tenGay(v, x.T(-3, -6), PI + 0.16 - x.p.than, 9);
  },
  trenDau(v, x, D, r) {
    const g0 = -x.gocDau;
    // râu khói bạc rủ trước ngực
    for (const [e, l, d] of [
      [0.2, 5, 0],
      [0.62, 6, 1],
    ])
      veDai(
        v,
        D(r * e, r * 0.72),
        [l, l * 0.8],
        PI / 2 + 0.3 - d * 0.3 + g0 * 0.3,
        PI / 2 + 0.6 - d * 0.2,
        [2.5, 0.6],
        RAU,
        DAT,
        0.25,
      );
    lop(
      v,
      (t) => {
        // diềm che gáy hai lớp
        t.da(
          [
            D(-r * 0.3, -r * 0.2),
            D(-r * 1.1, -r * 0.1),
            D(-r * 1.55, r * 1.1),
            D(-r * 0.4, r * 1.1),
          ],
          (a, b) => HON[(b + (a >> 2)) % 3 ? 2 : 1],
        );
        t.khoi([[...D(-r * 0.04, -r * 0.36), r * 1.04]], (a, b, s) => tong(HON, s * 0.96 + 0.02), {
          dinh: 0.4,
          day: 3.4,
        });
      },
      { dam: 0.4 },
    );
    // khoảng tối thay mặt
    v.da(
      [D(-r * 0.1, -r * 0.2), D(r * 1.04, -r * 0.2), D(r * 0.96, r * 0.66), D(r * 0.2, r * 0.84)],
      0x0a0a1e,
    );
    // vành mũ đồng, má che
    v.da(
      [
        D(-r * 1.1, -r * 0.42),
        D(r * 1.26, -r * 0.42),
        D(r * 1.2, -r * 0.14),
        D(-r * 1.1, -r * 0.14),
      ],
      DONG[2],
    );
    v.net([D(-r * 1.08, -r * 0.1), D(r * 1.2, -r * 0.1)], DONG[0]);
    // sừng trăng khuyết trước trán, một bên gãy cụt
    v.da(
      [
        D(r * 0.5, -r * 0.5),
        D(r * 1.02, -r * 1.36),
        D(r * 1.16, -r * 2.06),
        D(r * 1.44, -r * 1.2),
        D(r * 0.98, -r * 0.44),
      ],
      DONG[3],
    );
    v.da(
      [
        D(-r * 0.2, -r * 0.6),
        D(-r * 0.5, -r * 1.34),
        D(-r * 0.12, -r * 1.5),
        D(r * 0.24, -r * 0.6),
      ],
      DONG[1],
    );
    // ngù đỏ gạch ngắn hất sau gáy
    const ru = x.p.gay ? 0.5 * x.p.gay : 0; // chết: ngù rũ xuống gáy
    for (const e of [-2.5 - ru, -2.9 - ru])
      veDai(
        v,
        D(-r * 0.4, -r * 1.16),
        [5, 5, 4],
        g0 + e,
        g0 + e - 0.9,
        [2.3, 0.6],
        CO.slice(1),
        DAT,
        0.4,
      );
  },
  cam(v, x, k, id) {
    const g = x.chan[0].ban;
    const a = goc(x);
    const { gay } = x.p;
    const [truoc, sau] = tamCan(x);
    if (gay) {
      canCo(v, g, a, (DAT - g[1]) / -Math.sin(a), 15, true);
    } else {
      canCo(v, g, a, sau, truoc, false);
      if (x.p.chem) coBay(v, x, k, id);
    }
    v.khoi([[...g, 3.2]], (m, n, s) => tong(HON, s * 0.95), { dinh: 0.4, day: 2.2 });
    giapVai(v, x, HON, 6.6, DONG[2], DAT);
    tenGay(v, [x.chan[0].goc[0] - 1, x.chan[0].goc[1] - 5], -1.9, 9);
    if (gay) coRoi(v, x, gay);
  },
  sau(v, x, D, k, id) {
    const n = soKhung(id);
    const t = k / n;
    const chet = id === "chet" ? k : 0;
    if (chet < 4)
      matLua(v, D, SO_DO.r.so, chet > 2 ? [LUA[0], LUA[0], LUA[0]] : LUA, {
        y: 0.14,
        x: [0.24, 0.76],
        chay: chet > 1 ? 0 : id === "danh" || id === "rieng" ? 2 : 1,
      });
    // từ gối xuống tan thành khói; cây cờ thì vẫn đặc
    const g = x.chan[0].ban;
    const a0 = goc(x);
    const [truoc, sau] = tamCan(x);
    // cách trục cán bao xa (ngoài hai đầu cán thì kể như xa)
    const xa = (a, b) => {
      const [m, n] = [a - g[0], b - g[1]];
      const i = m * Math.cos(a0) + n * Math.sin(a0);
      return i > truoc || i < -sau - 3 ? 9 : Math.abs(m * Math.sin(a0) - n * Math.cos(a0));
    };
    const day = chet > 2 ? 5 : 15;
    for (let y = DAT - day; y <= DAT + 4; y++)
      for (let a = 1; a < W - 1; a++) {
        if (!v.dac(a, y) || xa(a, y) < 3) continue;
        const q = (y - DAT + day) / day;
        const song =
          0.5 + 0.5 * Math.sin(a * 0.62 + y * 0.2 + (t + bam(y >> 1, 285) * 0.15) * 2 * PI);
        v.s.set(
          a,
          y,
          tron(v.mau(a, y), LUA[0], q * 0.5),
          Math.round(255 - Math.min(1, q * 1.3) * (90 + song * 130)),
        );
      }
    // hào quang tím mờ ôm người (chỉ chỗ trống) và sợi khói bốc
    const tam = [x.hong[0], (x.hong[1] + x.vai[1]) / 2];
    const mo = [0.2, 0.18, 0.15, 0.1, 0.06, 0.04][chet];
    for (let y = 3; y < DAT; y++)
      for (let a = 2; a < W - 2; a++) {
        const l = Math.hypot((a - tam[0]) / 32, (y - tam[1]) / 40);
        if (l < 1 && !v.s.alpha(a, y)) v.s.set(a, y, LUA[0], Math.round(255 * mo * (1 - l) ** 0.7));
      }
    for (let i = 0; i < 12; i++) {
      const q = (t + i / 12) % 1;
      const a = x.hong[0] + (bam(i, 286) - 0.5) * 44 - q * 5;
      const b = DAT - 1 - q * (chet > 2 ? 46 : 26);
      for (const [d, e] of [
        [0, 0],
        [1, 0],
        [0, 1],
      ]) {
        const [m, o] = [Math.round(a + d), Math.round(b + e)];
        if (m > 2 && m < W - 3 && !v.dac(m, o)) v.phu(m, o, LUA[d || e ? 0 : 1], 0.8 * (1 - q));
      }
    }
    if (x.p.chem === 1) vetChem(v, g);
    if (x.p.chem)
      for (let i = 0; i < 24; i++) {
        // đất toé khói âm ở mũi cờ
        const h = -PI * (0.1 + 0.8 * bam(i, 287));
        const l = (4 + 16 * bam(i, 288)) * (x.p.chem === 1 ? 0.7 : 1);
        const [a, b] = [74 + Math.cos(h) * l, DAT - 1 + Math.sin(h) * l];
        if (a > 3 && a < W - 4 && !v.dac(Math.round(a), Math.round(b)))
          v.phu(a, b, LUA[i % 3 ? 0 : 2], 0.85);
      }
    if (x.p.may !== undefined) vongMay(v, x, x.p.may);
  },
};
/** Nửa cờ gãy rơi xuống rồi phủ lên lưng và đất sau người. */
function coRoi(v, x, m) {
  const q = Math.min(1, (m - 1) / 2);
  const o = [x.vai[0] + 6 - 12 * q, x.vai[1] - 20 + 14 * q];
  const h = -0.3 - 0.5 * q;
  // nửa cán trên cùng mũi giáo
  if (m < 2) canCo(v, o, h, 14, 22, false);
  const c = [x.vai[0] - 2, x.vai[1] - (m < 2 ? 12 : 5)];
  for (const [i, l] of [12, 14, 13, 11].entries())
    veDai(
      v,
      [c[0] + 3 - i * 3.4, c[1] + i * 1.6],
      [l, l, l * 0.8],
      PI / 2 + 0.24 + i * 0.12 + (1 - q) * 0.5,
      PI / 2 + 0.1 + i * 0.16,
      [4.4, 3],
      i % 2 ? CO.slice(0, 4) : CO.slice(0, 5),
      DAT - 1,
      0.4,
    );
  if (m >= 2) canCo(v, [16, DAT - 2.4], 3.06, 8, 13, false);
}
/** Vệt chém âm khí: lưỡi liềm tím từ trên đầu xuống mũi cờ. */
function vetChem(v, [a, b]) {
  for (let i = 0; i <= 360; i++) {
    const q = i / 360;
    const h = -1.75 + q * 2.2;
    const day = 11 * Math.sin(PI * q ** 1.5);
    for (let d = 0; d < day; d += 0.6) {
      const [m, n] = [a - 16 + Math.cos(h) * (44 - d), b - 2 + Math.sin(h) * (48 - d)];
      if (m < 3 || m > W - 3 || n < 2 || n > DAT || v.dac(Math.round(m), Math.round(n))) continue;
      v.phu(m, n, d < 1.6 ? LUA[2] : d < day * 0.5 ? LUA[1] : LUA[0], 0.4 + 0.5 * q);
    }
  }
}
/** Vòng mây cuộn quanh người: các cụm mây chạy trên một elip, cụm ở nửa sau bị người che. */
function vongMay(v, x, k) {
  const ro = [0.25, 0.6, 0.85, 1, 1, 0.4][k];
  const rx = [20, 26, 31, 34, 36, 38][k];
  const cy = [90, 86, 80, 74, 68, 62][k];
  // từng cụm chồng lên nhau thành dải liền, dày mỏng không đều; nửa sau vẽ trước và bị người che
  const cum = Array.from({ length: 46 }, (_, i) => {
    const h = (i / 46) * 2 * PI + k * 0.55;
    const day = 0.5 + 0.5 * Math.sin(i * 0.82) * Math.sin(i * 0.27 + 1);
    return [42 + Math.cos(h) * rx, cy + Math.sin(h) * 9 + bam(i, 291) * 2, 2 + 3.4 * day, h];
  }).sort((p, q) => Math.sin(p[3]) - Math.sin(q[3]));
  const lop1 = new Map();
  for (const [cx, y0, r, h] of cum)
    for (let b = -r; b <= r; b++)
      for (let a = -r; a <= r; a++) {
        const [m, n] = [Math.round(cx + a), Math.round(y0 + b)];
        if (Math.hypot(a, b * 1.2) > r || m < 2 || m > W - 3 || n < 2 || n > DAT) continue;
        if (v.dac(m, n) && Math.sin(h) < 0.1) continue;
        const s = -b / r - (a / r) * 0.3;
        lop1.set(n * W + m, s > 0.5 ? LUA[2] : s > 0 ? RAU[3] : s > -0.5 ? RAU[2] : LUA[0]);
      }
  for (const [o, c] of lop1) v.phu(o % W, Math.floor(o / W), c, ro * 0.8);
  // tia sét mảnh nhảy trong mây lúc mạnh nhất
  if (k === 3 || k === 4)
    for (const [i, x0] of [12, 72].entries()) {
      let [a, b] = [x0, cy - 24];
      for (let j = 0; j < 22; j++) {
        a += Math.round((bam(j >> 1, i, k + 290) - 0.5) * 3);
        b += 1;
        if (a > 2 && a < W - 3 && !v.dac(a, Math.round(b))) v.phu(a, b, LUA[2], 0.95);
      }
    }
}

export const DOAN_THIEN_CHIEN_HON = {
  ma: "T-16",
  the: { ...theMoi("T-16", "Đoạn Thiên Chiến Hồn", W, H), nhom: "T" },
  w: W,
  h: H,
  dinh: { dung: 0.3, nam: 0.36 }, // chết ĐỨNG: khuỵu một gối, không ngã, nên đỉnh hình cao hơn loài nằm bẹp
  rieng: "Chiến Kỳ Quyển Vân",
  chu_thich:
    "Đoạn Thiên Chiến Hồn 88x109, 39 khung: hồn tướng cầm cờ, chân tan khói; đi, chạy, vung cờ chém xuống, trúng đòn, chết khuỵu gối tay còn nắm cán cờ gãy, múa cờ cuộn vòng mây sét",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
