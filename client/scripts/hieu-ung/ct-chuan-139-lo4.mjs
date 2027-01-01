// Chiêu TRÙM vẽ lại theo chuẩn mục 139.3, lô 4 (QUYET_DINH_M3 mục 144): ba chiêu NÓN 120 độ, tầm 150. Nón bị client xoay theo hướng đòn nên không dựng vật đứng: mọi hình lao RA XA
// trùm (mép trái tờ), lệch nhau về góc, tầm và thời điểm.
import { Man, bam, dan, doi, em, gay, mang, net, nhieu } from "./but.mjs";
import { xenNon } from "./ct-but.mjs";
import { dom, gomMau, lech, nem, suong, xuyen } from "./ct-chuan-139.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math;
const R0 = 148;
/** Khung chung: hai khung vận rồi bảy khung nổ -> tan; `van(m, O, k)`, `no(m, O, T, mo)` tự vẽ, ở đây lo xén nón, gom màu và cho nhìn xuyên sau hai khung bùng nhất. */
const khungNon =
  (w, h, neo, { mau, van, no }) =>
  (k) => {
    const m = new Man(w, h);
    const T = k - 2;
    if (T < 0) van(m, neo, k);
    else no(m, neo, T, [1, 1, 1, 1, 0.85, 0.6, 0.32][T]);
    gomMau(m, mau, 40);
    if (T >= 3) xuyen(m);
    return xenNon(m, neo, R0, PI / 3);
  };
/** Lúc vận: luồng khí bị hút ngược về trước ngực trùm, dài ngắn lệch nhau. */
const hut = (m, [nx, ny], k, C, hat, so = 10) => {
  for (let i = 0; i < so; i++) {
    const g = -0.92 + (1.84 * i) / (so - 1) + lech(i, hat) * 0.09;
    const r = 92 - k * 32 + lech(i, hat + 1) * 18;
    const ds = Array.from({ length: 14 }, (_, q) => doi(nx, ny, g + sin(q * 0.5 + i) * 0.05, r - q * 2.2)); // prettier-ignore
    net(m, ds, (t) => 0.4 + t * 2.1, [[0.55, C[0], 255], [0.2, C[1], 235], [0, C[2], 170]]); // prettier-ignore
  }
};
/** Khe nứt toả ra xa trên đất, lòng than theo màu `C`. */
const nut = (m, [nx, ny], so, dai, C, hat, mo) => {
  for (let i = 0; i < so; i++) {
    const g = -0.9 + (1.8 * i) / (so - 1) + lech(i, hat) * 0.08;
    const ds = gay(doi(nx, ny, g, 28 + bam(i, hat + 1) * 24), doi(nx, ny, g + lech(i, hat + 2) * 0.12, min(dai, 104 + bam(i, hat + 3) * 40)), 6, 3.4, hat + 4 + i); // prettier-ignore
    net(m, ds, (t) => 3 * sin(PI * t) ** 0.6 + 0.4, [[0, C[1], 200]], mo);
    net(m, ds, (t) => 1.2 * sin(PI * t) + 0.2, [[0, C[0], 245]], mo);
  }
};

// ---------------------------------------------------------------- CT-115 Vượn chưởng (Thính Pháp Viên Vương)
const VANG = [0xfffbe0, 0xffe07c, 0xf0a830, 0xb0641c, 0x5c2c10, 0x2c1408];
/** Bàn tay vượn: lòng (x, y), ngón chĩa theo `g`, cỡ `z`; `lat` = 1 tay phải, -1 tay trái. */
const NGON = [[-0.5, 46, 6.4], [-0.17, 53, 7], [0.16, 51, 7], [0.5, 43, 6.2], [1.25, 36, 7.4]]; // prettier-ignore
function banTay(m, x, y, g, z, lat, mo = 1) {
  const n = new Man(m.w, m.h);
  const P = (u, v) => doi(...doi(x, y, g, u * z), g + PI / 2, v * z * lat);
  const khoi = (a, mau) => {
    for (const [q, dai, r] of NGON) {
      const D = [0.3, 0.62, 1].map((t, i) => P(cos(q * (1 - i * 0.12)) * dai * t, sin(q * (1 - i * 0.12)) * dai * t)); // prettier-ignore
      net(n, D, (t) => (r - t * 1.6) * z + a, [[0, mau, 255]]);
    }
    n.to((u, v) => (hypot(u - x, v - y) < 21 * z + a ? [mau, 255] : null));
    // cổ tay xù lông, tua về phía sau
    for (let i = 0; i < 7; i++) {
      const v = -13 + i * 4.3;
      net(n, [P(-8, v), P(-22 - bam(i, 801) * 16, v * 1.25)], (t) => 4.6 * z * (1 - t) + a * (1 - t), [[0, mau, 255]]); // prettier-ignore
    }
  };
  khoi(2.2, VANG[5]);
  khoi(0, VANG[2]);
  // mặt sáng ở phía trước, gan tay và đốt ngón khắc chìm
  for (const [q, dai, r] of NGON) {
    const D = [0.5, 0.75, 0.97].map((t) => P(cos(q * 0.9) * dai * t, sin(q * 0.9) * dai * t - 1.2));
    net(n, D, (t) => r * 0.5 * z * (0.6 + 0.4 * t), [
      [0.72, VANG[0], 255],
      [0, VANG[1], 255],
    ]);
    for (const t of [0.56, 0.78]) {
      const [c, s] = [cos(q * 0.93) * dai * t, sin(q * 0.93) * dai * t];
      net(n, [P(c - r * 0.5 * sin(q), s + r * 0.6), P(c + r * 0.5 * sin(q), s - r * 0.6)], () => 0.8 * z, [[0, VANG[3], 255]]); // prettier-ignore
    }
  }
  n.to((u, v) => {
    const [dx, dy] = [u - x, v - y];
    const t = (dx * cos(g) + dy * sin(g)) / z;
    return hypot(dx, dy) < 16 * z ? [t > 5 ? VANG[1] : t > -6 ? VANG[2] : VANG[3], 255] : null;
  });
  net(n, [P(8, -14), P(3, -4), P(5, 6), P(12, 13)], () => 1.1 * z, [[0, VANG[4], 255]]);
  net(n, [P(-12, -8), P(-3, 0), P(-1, 10)], () => 1 * z, [[0, VANG[4], 255]]);
  return dan(m, n, () => mo);
}
/** Ba chưởng nối nhau: góc, tầm tới, cỡ, tay, khung bắt đầu. */
const CHUONG = [
  { g: -0.56, r: 92, z: 0.74, lat: 1, t: 0 },
  { g: 0.56, r: 88, z: 0.78, lat: -1, t: 0 },
  { g: -0.03, r: 79, z: 1.12, lat: 1, t: 1 },
];
const phachChuong = khungNon(154, 262, [3, 131], {
  mau: VANG,
  van: (m, O, k) => {
    hut(m, O, k, [VANG[0], VANG[2], VANG[4]], 811);
    banTay(m, O[0] + 12 + k * 5, O[1] + 2, -0.1, 0.34 + k * 0.1, 1);
  },
  no: (m, O, T, mo) => {
    const [nx, ny] = O;
    if (T >= 1) nut(m, O, 9, 70 + T * 34, [VANG[T < 5 ? 2 : 3], VANG[5]], 821, mo);
    for (const [i, q] of CHUONG.entries()) {
      const s = T - q.t;
      if (s < 0) continue;
      const r = q.r * [0.62, 1, 1, 1, 1, 1, 1][s];
      const [x, y] = doi(nx, ny, q.g, r);
      if (s < 2) {
        // luồng gió kéo theo sau chưởng
        for (let j = 0; j < 7; j++) {
          const v = (j - 3) * 5.4 * q.z;
          const a = doi(...doi(nx, ny, q.g, 14 + bam(i * 7 + j, 823) * 22), q.g + PI / 2, v * 0.6);
          const b = doi(...doi(nx, ny, q.g, r - 16 * q.z), q.g + PI / 2, v);
          net(m, [a, b], (t) => 2.4 * t * (1 - (j % 2) * 0.5) + 0.3, [[0.4, VANG[1], 245], [0, VANG[3], 215]]); // prettier-ignore
        }
        banTay(m, x, y, q.g, q.z * (s ? 1 : 0.8), q.lat);
      } else if (s < 6) {
        // dấu chưởng lún xuống đất, mép còn rực
        const n = new Man(m.w, m.h);
        banTay(n, x, y, q.g, q.z, q.lat);
        m.to((u, v) => {
          const p = ((v | 0) * m.w + (u | 0)) * 4;
          if (!n.data[p + 3]) return null;
          if (nhieu(u * 0.14, v * 0.14, 825) < (s - 2) * 0.15) return null;
          return n.data[p] < 0x50 ? [VANG[s < 4 ? 1 : 2], 240 * mo] : [VANG[5], 120 * mo];
        });
      }
      // đất đá văng trước mũi chưởng
      if (s >= 1 && s < 5)
        for (let j = 0; j < 12; j++) {
          const [u, v] = nem(...doi(x, y, q.g, 30 * q.z), q.g + lech(i * 12 + j, 827) * 1.5, 14 + bam(j, 829) * 34, 12, s / 4); // prettier-ignore
          dom(m, u, v, j % 3 ? 2 : 3, VANG[1 + (j % 3)], VANG[5], 255 * mo);
        }
    }
    if (T >= 2)
      for (let i = 0; i < 9; i++) {
        const [x, y] = doi(nx, ny, -0.9 + i * 0.225, 66 + bam(i, 831) * 66);
        suong(m, x, y, 13 + T * 1.5, 9 + T, [0xffe07c, 0xb0641c], [0, 0, 150, 120, 85, 60, 40][T], 833 + i); // prettier-ignore
      }
  },
});

// ---------------------------------------------------------------- CT-111 Yêu Hống (Đại Thánh Viên)
const GAM = [0xfbffdc, 0xd8f07c, 0x84bc3c, 0x3c7430, 0x1c3c20, 0x0c1c14];
const GO = [0xe8b468, 0x94582c];
/** Một làn sóng gầm: lưỡi liềm méo, mép trước lởm chởm như hàm răng, chỗ dày chỗ đứt. */
const lanSong = (m, [nx, ny], r, day, lo, hi, hat, mo) =>
  m.to((x, y) => {
    const [dx, dy] = [x - nx, y - ny];
    const g = atan2(dy, dx);
    if (g < lo || g > hi) return null;
    const d = hypot(dx, dy);
    const ria = sin((PI * (g - lo)) / (hi - lo)) ** 0.5;
    const o = g * 11 + hat;
    const rang = (1 - abs((o - Math.floor(o)) * 2 - 1)) * 13 * (0.4 + bam(Math.floor(o), hat));
    const ngoai = min(R0 - 1, r + rang * ria + nhieu(g * 4 + 20, hat, 3) * 8);
    const t = (ngoai - d) / (day * ria + 0.1);
    if (t < 0 || t > 1 || (t > 0.45 && nhieu(g * 16 + 30, d * 0.05, hat) < 0.4)) return null;
    return t < 0.12 ? [GAM[4], 255 * mo] : t < 0.34 ? [GAM[0], 255 * mo] : t < 0.58 ? [GAM[1], 245 * mo] : t < 0.8 ? [GAM[2], 215 * mo] : [GAM[3], 160 * mo]; // prettier-ignore
  });
/** Bốn làn: lệch góc, lệch nhịp, tầm tối đa. */
const LAN = [
  { lo: -0.98, hi: 0.72, t: 0, day: 25, x: 1 },
  { lo: -0.6, hi: 1.0, t: 1, day: 21, x: 0.93 },
  { lo: -1.0, hi: 0.3, t: 2, day: 17, x: 0.86 },
  { lo: -0.2, hi: 0.95, t: 3, day: 14, x: 0.8 },
];
const la = (m, x, y, g, z, i, mo) =>
  mang(m, [[...doi(x, y, g, 6 * z), 1], doi(x, y, g + PI / 2, 2.7 * z), [...doi(x, y, g + PI, 5 * z), 1], doi(x, y, g - PI / 2, 2.7 * z)], (_u, v) => (i % 4 === 0 ? (v < y ? GO[0] : GO[1]) : v < y ? GAM[1] : GAM[2]), GAM[5], 255 * mo); // prettier-ignore
const yeuHong = khungNon(154, 262, [3, 131], {
  mau: [...GAM, ...GO],
  van: (m, O, k) => {
    hut(m, O, k, [GAM[0], GAM[2], GAM[4]], 841);
    for (let i = 0; i < 7; i++) la(m, ...doi(...O, lech(i, 843) * 0.85, 84 - k * 30 - bam(i, 845) * 24), i * 1.3 + k, 0.8, i, 1); // prettier-ignore
  },
  no: (m, O, T, mo) => {
    const [nx, ny] = O;
    // rãnh đất bị tiếng gầm cày lên
    if (T >= 1) nut(m, O, 8, 74 + T * 36, [T < 4 ? GO[0] : GO[1], GAM[5]], 851, mo);
    for (const [i, q] of LAN.entries()) {
      const s = T - q.t;
      if (s < 0 || s > 3) continue;
      lanSong(m, O, [58, 104, 126, 131][s] * q.x, q.day * [1, 1.15, 0.9, 0.5][s], q.lo, q.hi, 853 + i * 3, mo * [1, 1, 0.85, 0.5][s]); // prettier-ignore
    }
    // vệt gió xé dọc
    if (T < 5)
      for (let i = 0; i < 13; i++) {
        const g = -0.94 + i * 0.157 + lech(i, 857) * 0.05;
        const b = [52, 98, 128, 138, 140][T] * (0.72 + bam(i, 859) * 0.25);
        net(m, [doi(nx, ny, g, max(12, b - 46)), doi(nx, ny, g + 0.02, b)], (t) => 1.5 * sin(PI * t) + 0.2, [[0, i % 3 ? GAM[1] : GAM[0], 225]], mo); // prettier-ignore
      }
    // lá và dăm gỗ bị thổi bay, xoay loạn
    for (let i = 0; i < 26; i++) {
      const r = min(
        142,
        20 + bam(i, 861) * 62 + [6, 40, 62, 74, 82, 87, 90][T] * (0.6 + bam(i, 863) * 0.5),
      );
      if (r >= 141) continue;
      const [x, y] = doi(nx, ny, lech(i, 865) * 0.94, r);
      la(m, x, y, bam(i, 867) * 6 + T * (1 + bam(i, 869)), 0.7 + bam(i, 871) * 0.55, i, mo);
    }
    if (T >= 2)
      for (let i = 0; i < 9; i++) {
        const [x, y] = doi(nx, ny, -0.88 + i * 0.22, 70 + bam(i, 873) * 62);
        suong(m, x, y, 14 + T, 9 + T, [GAM[2], GAM[3]], [0, 0, 130, 110, 80, 60, 42][T], 875 + i);
      }
  },
});

// ---------------------------------------------------------------- CT-95 Mị thuật (Ngọc Diện Hồ Cơ)
const MI = [0xfffafc, 0xffc8dc, 0xf87cac, 0xc43c7c, 0x6c1850, 0x300c2c];
const canh = (m, x, y, r, g, mo) =>
  mang(m, [[...doi(x, y, g, r), 1], doi(x, y, g + 1.25, r * 0.72), [...doi(x, y, g + PI, r * 0.8), 1], doi(x, y, g - 1.25, r * 0.72)], (_u, v) => (v < y ? MI[0] : MI[1]), MI[3], 255 * mo, 0.9); // prettier-ignore
/** Đuôi hồ ly quất ra: góc, tầm, cỡ, biên uốn, khung bắt đầu. */
const DUOI = [
  { g: -0.8, r: 128, z: 0.8, u: 0.2, t: 0 },
  { g: -0.38, r: 143, z: 1, u: -0.17, t: 0 },
  { g: 0.03, r: 134, z: 1.15, u: 0.19, t: 0 },
  { g: 0.42, r: 144, z: 0.95, u: -0.2, t: 1 },
  { g: 0.82, r: 124, z: 0.82, u: 0.15, t: 1 },
];
const miThuat = khungNon(152, 264, [2, 132], {
  mau: MI,
  van: (m, O, k) => {
    hut(m, O, k, [MI[0], MI[2], MI[4]], 881);
    for (let i = 0; i < 8; i++) canh(m, ...doi(...O, lech(i, 883) * 0.85, 84 - k * 32 - bam(i, 885) * 22), 4.4, i * 1.7 + k, 1); // prettier-ignore
  },
  no: (m, O, T, mo) => {
    const [nx, ny] = O;
    // sương mị loang theo mặt sóng, loãng dần
    const dau = [62, 116, 142, 147, 147, 147, 147][T];
    m.to((x, y) => {
      const [r, g] = [hypot(x - nx, y - ny), atan2(y - ny, x - nx)];
      const R = dau - 16 * nhieu(g * 6 + 20, T * 0.5, 887);
      if (r > R || r < T * 9) return null;
      const n = nhieu(g * 7 + 30, r * 0.04 - T * 0.7, 889) * 0.65 + nhieu(x * 0.11, y * 0.11, 891) * 0.35; // prettier-ignore
      const v = n * (0.6 + 0.4 * em(0, 26, R - r)) - T * 0.02;
      if (R - r < 2.2 && T < 4) return [MI[1], 235 * mo];
      return v < 0.34 ? null : [v > 0.6 ? MI[1] : v > 0.46 ? MI[2] : MI[3], (T < 3 ? 120 : 95) * mo]; // prettier-ignore
    });
    for (const [i, q] of DUOI.entries()) {
      const s = T - q.t;
      if (s < 0 || s > 4) continue;
      const L = q.r * [0.55, 0.97, 1, 1, 1][s];
      const tu = [0.06, 0.08, 0.1, 0.12, 0.14][s];
      const n = new Man(m.w, m.h);
      const ds = Array.from({ length: 26 }, (_, j) => {
        const t = tu + ((1 - tu) * j) / 25;
        return doi(nx, ny, q.g + q.u * sin(t * 4.4 + s * 0.7 + i) * (0.3 + 0.7 * t), L * t);
      });
      // đuôi xù: phình ở hai phần ba rồi nhọn, chóp trắng
      const rong = (t) => (11.5 * sin(PI * min(1, t * 0.86 + 0.1)) ** 1.4 * (0.35 + t) + 0.5) * q.z * [1, 1, 1, 0.94, 0.86][s]; // prettier-ignore
      const a = mo * [1, 1, 0.95, 0.85, 0.7][s];
      net(n, ds, (t) => rong(t) + 1.8, [[0, MI[[5, 5, 4, 3, 2][s]], [255, 255, 235, 150, 90][s]]]);
      net(n, ds, rong, [[0.62, MI[1], 255], [0.28, MI[2], 255], [0, MI[3], 255]]); // prettier-ignore
      net(n, ds.slice(17), (t) => rong(0.66 + t * 0.34) * 0.86, [[0.2, MI[0], 255], [0, MI[1], 255]]); // prettier-ignore
      // túm lông bờm hai bên
      for (let j = 5; j < 22; j += 3)
        for (const b of [-1, 1]) {
          const h = atan2(ds[j + 1][1] - ds[j][1], ds[j + 1][0] - ds[j][0]);
          const w = rong(j / 25);
          const c = doi(...ds[j], h + (b * PI) / 2, w * 0.7);
          net(n, [c, doi(...c, h + b * 0.55, 6 + w * 0.7)], (t) => 2.4 * (1 - t) + 0.3, [[0, j > 16 ? MI[0] : MI[2], 255]]); // prettier-ignore
        }
      // tan từ gốc ra ngọn: lông rã thành lỗ chỗ, mờ dần, cả cái đuôi vẫn đọc được tới khung cuối
      const tan = [-1, -1, 0.1, 0.3, 0.48][s];
      dan(m, n, (x, y) => {
        const p = hypot(x - nx, y - ny) / L + (nhieu(x * 0.2, y * 0.2, 903) - 0.5) * 0.5;
        return a * em(tan, tan + 0.34, p);
      });
    }
    // cánh đào cuốn theo, tới nơi thì rơi chậm
    for (let i = 0; i < 30; i++) {
      const r = 22 + bam(i, 893) * 60 + [0, 34, 52, 60, 64, 67, 69][T] * (0.5 + bam(i, 895) * 0.5);
      const g = lech(i, 897) * 0.9 + sin(T * 0.8 + i) * 0.05;
      if (r < 141) canh(m, ...doi(nx, ny, g, r), 2.6 + bam(i, 899) * 2.6, i * 1.9 + T * 0.9, mo);
    }
    // ánh mị loé bốn cánh ở chóp đuôi
    if (T === 1 || T === 2)
      for (const [i, q] of DUOI.entries()) {
        const [x, y] = doi(nx, ny, q.g * 0.93 + 0.1, q.r * (0.6 + bam(i, 901) * 0.3));
        const z = i % 2 === T % 2 ? 9 : 5;
        for (const g of [0, PI / 2]) net(m, [doi(x, y, g, -z), [x, y], doi(x, y, g, z)], (t) => 1.7 * sin(PI * t) ** 2 + 0.2, [[0, MI[0], 255]]); // prettier-ignore
      }
  },
});

const NGAY = "2027-01-02";
const the = (ten, ve, chu_thich) => ({ ten: `chuẩn mục 139: ${ten}`, ngay: NGAY, so_khung: 9, van: 2, ve, chu_thich }); // prettier-ignore
export const PHACH_CHUONG_139 = the("ba chưởng vượn nối nhau", phachChuong, "Khí vàng hút về lòng tay rồi ba chưởng vượn nối nhau đẩy ra, chưởng giữa lớn nhất; đất nứt, đá văng, ba dấu bàn tay lún rực mép rồi nguội"); // prettier-ignore
export const YEU_HONG_139 = the("tiếng gầm cày đất, lá bay loạn", yeuHong, "Hơi bị hít vào rồi gầm ra bốn làn sóng lưỡi liềm lởm chởm như hàm răng, lệch góc lệch nhịp, đất bị cày rãnh, lá và dăm gỗ bay loạn"); // prettier-ignore
export const MI_THUAT_139 = the("năm đuôi hồ ly quất ra trong mưa cánh đào", miThuat, "Cánh đào hút về rồi năm đuôi hồ ly xù chóp trắng quất ra lệch nhịp trong sương mị hồng, cánh đào cuốn theo rồi rơi chậm"); // prettier-ignore
