// Chiêu TRÙM vẽ lại theo chuẩn mục 139.3, lô 3 (QUYET_DINH_M3 mục 144): sáu chiêu VŨNG. Người chơi đứng trong vũng lâu nên mặt vũng nhìn xuyên được, khung lặp nối liền mạch (mọi chuyển động
// trong lúc lặp đi theo pha vòng `p`), vật dựng đứng lệch nhau, khung nổ bùng rồi lắng thành vũng.
import { Man, bam, dan, doi, gay, kep, mang, net, nhieu } from "./but.mjs";
import { xenTron } from "./ct-but.mjs";
import { dom, gaiBang, gomMau, lech, nem, nhat, suong, xuyen } from "./ct-chuan-139.mjs";
import { gonAm, troi } from "./ct-chuan-139-lo2.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
/** Mép vũng theo góc: méo lệch, không phải hình tròn. */
const mepVung = (R, g, hat) => R * (1 - 0.13 * nhieu(cos(g) * 2.4 + 20, sin(g) * 2.4 + 20, hat) - 0.05 * nhieu(cos(g) * 8 + 20, sin(g) * 8 + 20, hat + 1)); // prettier-ignore
/** Mặt vũng: `C` = [viền sáng, sáng, vừa, tối, sẫm]; `p` 0..1 = pha lặp (nhiễu trôi theo vòng tròn nên hết vòng thì khớp lại). */
const matVung = (m, c, R, { C, a, p = 0, hat, tan = 0 }) =>
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const r = hypot(dx, dy);
    if (r > R) return null;
    const e = mepVung(R, atan2(dy, dx), hat);
    if (r > e) return null;
    const [u, v] = [cos(TAU * p) * 0.28, sin(TAU * p) * 0.28];
    const b = nhieu(x * 0.035 + 9 + v, y * 0.035 + 9 - u, hat + 2) * 2.2;
    const s = nhieu(x * 0.05 + b + u + 30, y * 0.075 + b + v + 30, hat + 3);
    if (tan && nhieu(x * 0.09, y * 0.09, hat + 4) < tan) return null;
    if (r > e - 2.2) return [C[0], min(255, a * 1.5)];
    if (r > e - 5) return [C[3], a * 1.1];
    return abs(s - 0.5) < 0.018 ? [C[1], a * 1.3] : s > 0.5 ? [C[2], a] : s > 0.3 ? [C[3], a] : [C[4], a]; // prettier-ignore
  });
/** Bọt phồng rồi vỡ, mỗi bọt một nhịp lệch trong vòng lặp. */
const botSoi = (m, c, R, so, p, C, hat, a = 235) => {
  for (let i = 0; i < so; i++) {
    const q = (p + bam(i, hat)) % 1;
    const [x, y] = doi(c, c, bam(i, hat + 1) * TAU, R * (0.15 + 0.68 * bam(i, hat + 2)));
    const r = (1.6 + bam(i, hat + 3) * 3.2) * min(1, q * 1.6);
    if (q < 0.72) {
      m.to((u, v) => {
        const d = hypot(u - x, v - y);
        if (d > r + 0.6) return null;
        return hypot(u - x + r * 0.35, v - y + r * 0.4) < r * 0.34 ? [C[0], a] : d > r - 0.7 ? [C[1], a] : [C[2], a * 0.75]; // prettier-ignore
      });
    } else
      for (let j = 0; j < 4; j++) {
        const g = -PI / 2 + lech(i * 4 + j, hat + 5) * 1.3;
        dom(m, ...doi(x, y, g, r + (q - 0.72) * 26), 1, C[j % 2], C[2], a);
      }
  }
};
/** Cột bắn toé lúc nổ: giọt văng theo đường ném quanh vũng. */
const toe = (m, c, R, so, t, C, hat, a = 255) => {
  for (let i = 0; i < so; i++) {
    const g = (TAU * i) / so + lech(i, hat) * 0.2;
    const [x, y] = nem(
      ...doi(c, c, g, R * 0.22),
      g,
      R * (0.34 + bam(i, hat + 1) * 0.34),
      R * 0.42,
      t,
    );
    const z = i % 4 ? 2 : 3;
    net(m, [[x - cos(g) * 5, y - 4 + t * 8], [x, y]], (q) => 1.1 * q + 0.2, [[0, C[1], a * 0.8]]); // prettier-ignore
    dom(m, x - z / 2, y - z / 2, z, C[i % 2], C[2], a);
  }
};
/** Vệt rút vào tâm lúc vận. */
const rut = (m, c, R, so, k, C, hat) => {
  for (let i = 0; i < so; i++) {
    const g = (TAU * i) / so + lech(i, hat) * 0.3 + k * 0.5;
    const ds = Array.from({ length: 12 }, (_, q) => doi(c, c, g + q * 0.07, R * (1 - k * 0.18) + lech(i, hat + 1) * 4 - q * R * 0.028)); // prettier-ignore
    net(m, ds, (t) => 0.3 + 2.3 * t * (1.3 - t), [
      [0.5, C[0], 235],
      [0, C[1], 190],
    ]);
  }
};
/** Chỗ đặt vật đứng: `so` chỗ lệch nhau trong vũng, xa trước gần sau. */
const cho = (so, r0, r1, hat, lui = 8) =>
  Array.from({ length: so }, (_, i) => {
    const g = (TAU * (i + lech(i, hat) * 0.28)) / so + 0.4;
    const r = r0 + (r1 - r0) * ((i * 0.618 + bam(i, hat + 1) * 0.35) % 1);
    return { i, x: cos(g) * r, y: sin(g) * r + lui, s: cos(g) < 0 ? -1 : 1, z: 0.85 + bam(i, hat + 2) * 0.4 };
  }).sort((a, b) => a.y - b.y); // prettier-ignore
/** Dán màn `n` nhạt đi `mo`, `ro` > 0 thì rã lỗ chỗ. */
const danMo = (m, n, mo, ro = 0, hat = 9) => dan(m, n, (u, v) => (ro && nhieu(u * 0.15, v * 0.15, hat) < ro ? 0 : mo)); // prettier-ignore
/**
 * Khung chung của một vũng: `ve3(m, c, k)` vẽ nhịp vận; `nen(m, c, T, p, a, tan)` mặt vũng; `dung(n, c, T, len, p)` vật đứng cao `len` 0..1.
 * Tờ gồm `van` khung vận, 2 khung nổ, `lap` khung lặp, 2 khung tan.
 */
const khungVung =
  (W, van, lap, { mau, ve3, nen, dung, no, R }) =>
  (k) => {
    const m = new Man(W, W);
    const c = W / 2;
    const T = k - van;
    if (T < 0) {
      ve3(m, c, k);
      nhat(m, (x, y) => (hypot(x - c, y - c) < 38 ? 0.6 : 1)); // người đứng giữa vũng vẫn thấy được từ lúc vận
      return xenTron(gomMau(m, mau), [c, c], R);
    }
    const L = T - 2;
    const p = T < 2 ? 0 : (L % lap) / lap;
    const tan = L >= lap ? L - lap + 1 : 0;
    nen(m, c, p, T === 0 ? 215 : T === 1 ? 148 : [135, 100, 54][tan], [0, 0.24, 0.5][tan], [1, 1, 1, 0.94, 0.84][tan ? tan + 2 : 0]); // prettier-ignore
    const n = new Man(W, W);
    dung(n, c, T, T === 0 ? 1.12 : T === 1 ? 1.22 : 1, p);
    danMo(m, n, T < 2 ? 1 : [0.84, 0.55, 0.3][tan], [0, 0.4, 0.6][tan]);
    if (T < 2) no(m, c, T);
    if (T >= 2) xuyen(m, [158, 120, 66][tan]);
    return xenTron(gomMau(m, mau), [c, c], R);
  };

// ---------------------------------------------------------------- CT-42 Huyết Trì (Huyết Ma Hộ Pháp, vũng r 70)
const MAU = [0xffc8b0, 0xff5c50, 0xc81c30, 0x840c24, 0x440818, 0x1c0410];
const VANG = [0xfff4b8, 0xf0b040, 0x8c5414];
const TAY = cho(6, 16, 48, 601, 12);
/** Bàn tay máu thò lên khỏi vũng, cổ tay ở (x, y), cao ~34: năm ngón cong quặp, `nam` 0..1 = khép. */
function tayMau(m, x, y, z, s, nam, ng) {
  const q = (u, v) => [x + (u * s - v * ng) * z, y + v * z];
  const ong = (P, r0, r1) => { net(m, P, (t) => (r0 + (r1 - r0) * t) * z + 1.2, [[0, MAU[5], 255]]); net(m, P, (t) => (r0 + (r1 - r0) * t) * z, [[0.6, MAU[1], 255], [0.25, MAU[2], 255], [0, MAU[3], 255]]); }; // prettier-ignore
  ong([q(0, 2), q(-1, -6), q(0, -14)], 5.4, 4);
  const N = [
    [-5, -18, -11, -26, -8],
    [-2.4, -20, -5, -33, -1],
    [1, -21, 2, -35, 3],
    [4, -19, 8, -31, 6],
  ];
  for (const [a, b, u, v, e] of N) ong([q(a * 0.6, b + 3), q(u * (1 - nam * 0.25), v + nam * 5), q(u * (1 - nam * 0.5) + e * 0.5 + 2, v + 1 + nam * 11)], 2.3, 1); // prettier-ignore
  ong([q(-3, -13), q(-10, -15), q(-12 + nam * 5, -21 + nam * 3)], 2.5, 1.1);
  mang(m, [q(-6, -13), q(-5.4, -21), q(4.6, -22), q(6, -14), q(3, -10), q(-3, -10)], (u, v) => (nhieu(u * 0.3, v * 0.3, 603) > 0.55 ? MAU[1] : MAU[2]), MAU[5], 255, 1); // prettier-ignore
  for (const [a, b] of [[-4, -8], [3, -4]]) { const [u, v] = q(a, b); dom(m, u, v, 1, MAU[0], MAU[3]); } // prettier-ignore
}
const huyetTri = khungVung(144, 3, 6, {
  R: 69.5,
  mau: [...MAU, ...VANG],
  ve3: (m, c, k) => {
    rut(m, c, 58, 9, k, [MAU[1], MAU[3]], 605);
    matVung(m, c, [14, 24, 34][k], {
      C: [MAU[1], MAU[1], MAU[2], MAU[3], MAU[4]],
      a: 140,
      hat: 607,
    });
    botSoi(m, c, [12, 20, 30][k], 5 + k * 2, k * 0.3, [MAU[0], MAU[1], MAU[3]], 609);
  },
  nen: (m, c, p, a, tan, z) => {
    matVung(m, c, 69 * (z ?? 1), {
      C: [VANG[1], MAU[1], MAU[2], MAU[3], MAU[4]],
      a,
      p,
      hat: 611,
      tan,
    });
    botSoi(m, c, 60, tan ? 5 : 13, p, [MAU[0], MAU[1], MAU[3]], 613);
  },
  dung: (n, c, T, len, p) => {
    for (const q of TAY) {
      const w = TAU * (p + q.i * 0.37);
      const [x, y] = [c + q.x, c + q.y];
      const z = min(q.z * len * (T < 0 ? 0 : 1) * (T === 0 && q.i % 2 ? 0.6 : 1), troi(c, 68, x, y, 11) / 37); // prettier-ignore
      tayMau(n, x, y, max(0.3, z), q.s, T < 2 ? 0 : 0.5 + 0.5 * sin(w), 0.1 * cos(w) + lech(q.i, 615) * 0.16); // prettier-ignore
      net(
        n,
        [
          [x - 8 * z, y + 2],
          [x, y + 4],
          [x + 8 * z, y + 2],
        ],
        () => 1.1,
        [[0, MAU[1], 235]],
      );
    }
  },
  no: (m, c, T) => toe(m, c, 69, 26, [0.35, 0.72][T], [MAU[0], MAU[1], MAU[3]], 617),
});

// ---------------------------------------------------------------- CT-86 Minh Hoả Phần Hồn (Hổ Hoàng tàn hồn, vũng r 70)
const MINH = [0xf4fff0, 0x9cffdc, 0x3cd8b4, 0x14808c, 0x0c4460, 0x081c30];
const THAN = [0xffc070, 0xe0702c, 0x4c2c28, 0x2c1c20, 0x180f16];
// hai hồn bên phải tách nhau ra cho khỏi che mặt
const HON = cho(6, 18, 50, 621, 12).map((q) => ({ ...q, ...{ 5: { x: 20, y: -12 }, 0: { x: 43, y: 19 } }[q.i] })); // prettier-ignore
/** Ngọn minh hoả cao ~38 có mặt hồn há miệng gào bên trong; lưỡi lửa lay theo pha `w`. */
function honLua(m, x, y, z, w) {
  const d = (v) => 3.4 * sin(w + v * 2.2) * v;
  const P = (k) => [[-7, 1], [-10.5, -8], [-9 + d(0.5), -20], [-10 + d(0.6), -27, 1], [-4.5 + d(0.6), -22], [-1 + d(1), -40, 1], [3 + d(0.7), -24], [8 + d(0.6), -31, 1], [8.6 + d(0.4), -17], [10.5, -7], [7, 1], [0, 3]].map(([u, v, n]) => [x + u * k * z, y + v * k * z, n ?? 0]); // prettier-ignore
  mang(m, P(1), MINH[3], MINH[5], 255, 1.3);
  mang(m, P(0.82), MINH[2], null, 255);
  mang(m, P(0.6), MINH[1], null, 255);
  const q = (L) => L.map(([u, v, n]) => [x + u * z + d(0.25), y + v * z, n ?? 0]);
  mang(m, q([[-6.4, -12], [-5.5, -18], [0, -20.5], [5.5, -18], [6.4, -12], [4, -6], [3, -1.4], [-3, -1.4], [-4, -6]]), MINH[0], null); // prettier-ignore
  for (const s of [-1, 1]) mang(m, q([[s * 1.2, -12.4], [s * 3.4, -15.4], [s * 5.2, -13], [s * 3.4, -10]]), MINH[5], null); // prettier-ignore
  mang(
    m,
    q([
      [-2.3, -7.4],
      [0, -8.6],
      [2.3, -7.4],
      [1.7, -2.2],
      [-1.7, -2.2],
    ]),
    MINH[5],
    null,
  );
}
const minhHoa = khungVung(142, 3, 6, {
  R: 69.5,
  mau: [...MINH, ...THAN],
  ve3: (m, c, k) => {
    rut(m, c, 60, 8, k, [MINH[0], MINH[3]], 623);
    matVung(m, c, [14, 25, 36][k], { C: [MINH[2], THAN[1], THAN[2], THAN[3], THAN[4]], a: 140, hat: 625 }); // prettier-ignore
    for (const q of HON) if (q.i <= k * 2 + 1) honLua(m, c + q.x * 0.5, c + q.y * 0.5, 0.32 + k * 0.1, q.i); // prettier-ignore
  },
  nen: (m, c, p, a, tan, z) => {
    matVung(m, c, 69 * (z ?? 1), { C: [MINH[2], THAN[1], THAN[2], THAN[3], THAN[4]], a: a * 1.05, p: 0, hat: 627, tan }); // prettier-ignore
    for (let i = 0; i < 9; i++) {
      const ds = gay(doi(c, c, (TAU * i) / 9 + lech(i, 629) * 0.3, 8), doi(c, c, (TAU * i) / 9 + lech(i, 631) * 0.3, 40 + bam(i, 633) * 20), 5, 5, i + 31); // prettier-ignore
      net(m, ds, (t) => 2 * (1 - t) + 0.7, [[0, THAN[1], 230]], tan ? 0.5 : 1);
      net(m, ds, (t) => 0.9 * (1 - t) + 0.2, [[0, THAN[0], 120 + 110 * (0.5 + 0.5 * sin(TAU * p + i))]], tan ? 0.5 : 1); // prettier-ignore
    }
    for (let i = 0; i < 14; i++) {
      const q = (p + bam(i, 635)) % 1;
      const [x, y] = doi(c, c, bam(i, 637) * TAU, 54 * bam(i, 639) ** 0.5);
      dom(m, x + 3 * sin(q * 6 + i), y - q * 20, q < 0.6 ? 2 : 1, MINH[i % 3], MINH[3], 230);
    }
  },
  dung: (n, c, T, len, p) => {
    for (const q of HON) {
      const [x, y] = [c + q.x, c + q.y];
      const z = min(q.z * len * (1 + 0.07 * sin(TAU * p + q.i * 2)), troi(c, 68, x, y, 11) / 41);
      honLua(n, x, y, max(0.4, z), TAU * (p + q.i * 0.3));
    }
  },
  no: (m, c, T) => toe(m, c, 69, 24, [0.35, 0.72][T], [MINH[0], MINH[1], MINH[3]], 641),
});

// ---------------------------------------------------------------- CT-103 Phun độc bủa vũng (Xà Quân, đầm mực độc r 88)
const MUC = [0xc8e8ff, 0x7c9cd0, 0x44588c, 0x28304c, 0x141828, 0x080a14];
const DOC = [0xf0ffa0, 0xa8e040, 0x4c8c28];
const RAN = cho(5, 30, 60, 651, 16);
/** Rắn mực ngóc đầu khỏi đầm, cao ~46: thân uốn S lắc theo pha `w`, mang bành, mắt và lưỡi xanh độc. */
function ranMuc(m, x, y, z, s, w) {
  const D = Array.from({ length: 22 }, (_, i) => {
    const t = i / 21;
    return [x + s * z * (8 * sin(t * 4.2 + 0.6) * (1 - t * 0.3) + 3.5 * sin(w) * t * t + 5 * t), y - 40 * z * t]; // prettier-ignore
  });
  const r = (t) => z * (6 - 2 * t + 4.4 * kep(1 - abs(t - 0.74) / 0.2));
  net(m, D, (t) => r(t) + 1.3, [[0, MUC[5], 255]]);
  net(m, D, r, [
    [0.6, MUC[0], 255],
    [0.28, MUC[1], 255],
    [0, MUC[2], 255],
  ]);
  for (let i = 1; i < 20; i += 2) net(m, [[D[i][0] - r(i / 21) * 0.45, D[i][1]], [D[i][0] + r(i / 21) * 0.45, D[i][1] + 0.6]], () => 0.8, [[0, i % 4 === 1 ? DOC[2] : MUC[2], 240]]); // prettier-ignore
  const [hx, hy] = D[21];
  const q = (L) => L.map(([u, v, n]) => [hx + u * z * s, hy + v * z, n ?? 0]);
  mang(m, q([[-7, 1], [-6, -6], [0, -9], [8, -7], [14, -3, 1], [13, 0], [5, 1.5], [0, 4]]), (_u, v) => (v < hy - 3.5 * z ? MUC[0] : MUC[1]), MUC[5], 255, 1.3); // prettier-ignore
  mang(
    m,
    q([
      [0, 2],
      [6, 2],
      [12, 7, 1],
      [4, 7.4],
    ]),
    MUC[2],
    MUC[5],
    255,
    1,
  );
  net(
    m,
    q([
      [9, 1.4],
      [15, 3],
      [20, 1 + 2 * sin(w)],
    ]),
    () => 1.1,
    [[0, DOC[1], 255]],
  );
  const [a, b] = q([[3.6, -5]])[0];
  dom(m, floor(a) - 1, floor(b) - 1, 4, MUC[5], MUC[5]);
  dom(m, floor(a), floor(b), 2, DOC[0], DOC[1]);
  // nanh cong và lưỡi chẻ
  mang(m, q([[7.5, 0.6, 1], [10, 0.4, 1], [8.4, 5.6, 1]]), 0xffffff, MUC[5], 255, 0.7); // prettier-ignore
}
const damMuc = khungVung(180, 2, 5, {
  R: 88.5,
  mau: [...MUC, ...DOC],
  ve3: (m, c, k) => {
    rut(m, c, 74, 9, k, [DOC[0], MUC[3]], 653);
    matVung(m, c, [24, 42][k], { C: [MUC[1], DOC[1], MUC[3], MUC[4], MUC[5]], a: 140, hat: 655 });
    botSoi(m, c, [20, 36][k], 6 + k * 3, k * 0.4, [DOC[0], DOC[1], DOC[2]], 657);
  },
  nen: (m, c, p, a, tan, z) => {
    matVung(m, c, 88 * (z ?? 1), { C: [MUC[1], DOC[2], MUC[3], MUC[4], MUC[5]], a: a * 1.05, p, hat: 659, tan }); // prettier-ignore
    botSoi(m, c, 76, tan ? 6 : 15, p, [DOC[0], DOC[1], DOC[2]], 661);
  },
  dung: (n, c, T, len, p) => {
    for (const q of RAN) {
      const [x, y] = [c + q.x, c + q.y];
      const z = min(q.z * 1.12 * len, troi(c, 86, x + q.s * 8, y, 12) / 50);
      ranMuc(n, x, y, max(0.4, z), q.s, TAU * (p + q.i * 0.23));
      net(
        n,
        [
          [x - 10 * z, y],
          [x, y + 3.4],
          [x + 10 * z, y],
        ],
        () => 1.2,
        [[0, MUC[0], 220]],
      );
    }
  },
  no: (m, c, T) => {
    toe(m, c, 88, 30, [0.35, 0.72][T], [DOC[0], DOC[1], DOC[2]], 663);
    gonAm(m, c, [58, 76][T], 3, [MUC[0], MUC[1]], 220, 665, 0.3);
  },
});

// ---------------------------------------------------------------- CT-106 Phun độc bủa vũng (Xà Vương, đầm ngọc độc quanh miếu cổ, r 92)
const NGOC = [0xf0ffe0, 0x90f8a0, 0x34b868, 0x187048, 0x0c4034, 0x06201c];
const DA = [0xd8d8c0, 0x989c88, 0x606858, 0x363e38, 0x141c1a];
const DEN = [[-34, -14, 1, 0.12], [30, -24, 0.9, -0.1], [52, 20, 1.1, 0.16], [-12, 46, 1.3, -0.08], [-58, 24, 1.05, 0.2]].map(([x, y, z, ng], i) => ({ i, x, y: y + 12, z, ng })).sort((a, b) => a.y - b.y); // prettier-ignore
/** Đèn đá miếu cổ chìm nghiêng trong đầm, cao ~44, lửa độc xanh trong lồng đèn lay theo `w`. */
function denDa(m, x, y, z, ng, w) {
  const M = (P, c, v = DA[4], day = 1.2) => mang(m, P.map(([a, b, n]) => [x + (a - b * ng) * z, y + b * z, n ?? 1]), c, v, 255, day); // prettier-ignore
  const da = (u, v) => {
    const a = (u - x) / z + ((v - y) / z) * ng;
    return nhieu(u * 0.25, v * 0.25, 671) > 0.68 ? NGOC[3] : a < -2 ? DA[0] : a < 3 ? DA[1] : DA[2];
  };
  M(
    [
      [-5, 3],
      [-4, -18],
      [4, -18],
      [5, 3],
    ],
    da,
  );
  M(
    [
      [-9, -18],
      [-7, -22],
      [7, -22],
      [9, -18],
    ],
    da,
  );
  M(
    [
      [-7, -22],
      [-7, -32],
      [7, -32],
      [7, -22],
    ],
    DA[3],
  );
  // lửa độc
  const d = 1.6 * sin(w);
  M(
    [
      [-4.6, -22.6, 0],
      [-4.4, -27, 0],
      [d, -33.4],
      [4.4, -27, 0],
      [4.6, -22.6, 0],
    ],
    NGOC[2],
    null,
  );
  M([[-2.6, -22.6, 0], [-2.4, -26, 0], [d * 0.8, -31], [2.4, -26, 0], [2.6, -22.6, 0]], NGOC[0], null); // prettier-ignore
  M([[-13, -30], [-9, -35, 0], [-3, -39, 0], [0, -45], [3, -39, 0], [9, -35, 0], [13, -30], [8, -32], [-8, -32]], da); // prettier-ignore
}
const damMieu = khungVung(188, 2, 4, {
  R: 91.5,
  mau: [...NGOC, ...DA],
  ve3: (m, c, k) => {
    rut(m, c, 78, 9, k, [NGOC[0], NGOC[3]], 673);
    matVung(m, c, [24, 44][k], { C: [NGOC[1], NGOC[1], NGOC[2], NGOC[3], NGOC[4]], a: 140, hat: 675 }); // prettier-ignore
    botSoi(m, c, [20, 38][k], 6 + k * 3, k * 0.4, [NGOC[0], NGOC[1], NGOC[3]], 677);
  },
  nen: (m, c, p, a, tan, z) => {
    matVung(m, c, 91 * (z ?? 1), { C: [NGOC[1], NGOC[1], NGOC[2], NGOC[3], NGOC[4]], a, p, hat: 679, tan }); // prettier-ignore
    botSoi(m, c, 78, tan ? 6 : 14, p, [NGOC[0], NGOC[1], NGOC[3]], 681);
  },
  dung: (n, c, T, len, p) => {
    for (const q of DEN) {
      const [x, y] = [c + q.x, c + q.y];
      const z = min(q.z * len, troi(c, 90, x, y, 13) / 47);
      denDa(n, x, y + (T < 2 ? 0 : sin(TAU * (p + q.i * 0.3))), max(0.4, z), q.ng, TAU * (p + q.i * 0.27)); // prettier-ignore
      net(
        n,
        [
          [x - 9 * z, y + 2],
          [x, y + 5],
          [x + 9 * z, y + 2],
        ],
        () => 1.3,
        [[0, NGOC[1], 235]],
      );
      // hơi độc bốc lên từ đèn
      const h = (p + q.i * 0.31) % 1;
      if (T >= 2) suong(n, x + 4 * sin(h * 5), max(10, y - 42 * z - h * 14), 9 + h * 5, 5 + h * 3, [NGOC[1], NGOC[2]], 150 * (1 - h), 683 + q.i); // prettier-ignore
    }
  },
  no: (m, c, T) => {
    toe(m, c, 91, 30, [0.35, 0.72][T], [NGOC[0], NGOC[1], NGOC[3]], 685);
    gonAm(m, c, [60, 78][T], 3, [NGOC[0], NGOC[1]], 220, 687, 0.3);
  },
});

// ---------------------------------------------------------------- CT-16 Vùng băng giá (Thiên Hàn Vương, vũng r 70)
const BANG = [0xffffff, 0xc4f0ff, 0x6cc0ec, 0x2c74b8, 0x123a6c];
const CUM = cho(7, 16, 54, 691, 10);
const vungBang = khungVung(144, 3, 6, {
  R: 69.5,
  mau: BANG,
  ve3: (m, c, k) => {
    rut(m, c, 60, 10, k, [BANG[0], BANG[2]], 693);
    matVung(m, c, [16, 28, 40][k], { C: [BANG[0], BANG[0], BANG[1], BANG[2], BANG[3]], a: 165, hat: 695 }); // prettier-ignore
    for (const q of CUM) if (q.i < 2 + k * 2) gaiBang(m, c + q.x * 0.55, c + q.y * 0.55, 7 + k * 4, 5, lech(q.i, 697) * 3); // prettier-ignore
  },
  nen: (m, c, p, a, tan, z) => {
    matVung(m, c, 69 * (z ?? 1), { C: [BANG[0], BANG[0], BANG[1], BANG[2], BANG[3]], a: a * 0.95, hat: 699, tan }); // prettier-ignore
    for (let i = 0; i < 8; i++) {
      const g = (TAU * i) / 8 + lech(i, 701) * 0.35;
      net(m, gay(doi(c, c, g, 6), doi(c, c, g, 40 + bam(i, 703) * 22), 5, 5, i + 61), (t) => 1.5 * (1 - t) + 0.4, [[0, BANG[0], 220]], tan ? 0.5 : 1); // prettier-ignore
    }
    // gió tuyết xoáy quanh
    for (let i = 0; i < 7; i++) {
      const g = TAU * (p / 7 + i / 7) + lech(0, 705) * 0.3;
      const r = 56 - (i % 3) * 13;
      const ds = Array.from({ length: 14 }, (_, q) => doi(c, c, g + q * 0.055, r - q * 0.5));
      if (i % 7 < 7)
        net(m, ds, (t) => 1.9 * sin(PI * t) + 0.2, [[0, BANG[0], 200]], tan ? 0.4 : 0.9);
    }
  },
  dung: (n, c, T, len, p) => {
    for (const q of CUM) {
      const [x, y] = [c + q.x, c + q.y];
      const tr = troi(c, 68, x, y, 10);
      // mỗi cụm ba gai: giữa cao, hai bên thấp ngả ra
      for (const [u, h, w, ng] of [[-7, 17, 8, -5], [7, 20, 8, 6], [0, 36, 11, lech(q.i, 707) * 4]]) gaiBang(n, x + u * q.z, y + (u ? 0 : 2), min(tr, h * q.z * len), w * q.z, ng); // prettier-ignore
      if (T >= 2 && (p * 6 + q.i) % 3 < 1) {
        // lấp lánh chạy quanh các cụm
        const [a, b] = [x - 2, y - min(tr, 26 * q.z)];
        net(
          n,
          [
            [a - 4, b],
            [a + 4, b],
          ],
          (t) => 1.1 * sin(PI * t),
          [[0, BANG[0], 255]],
        );
        net(
          n,
          [
            [a, b - 5],
            [a, b + 5],
          ],
          (t) => 1.1 * sin(PI * t),
          [[0, BANG[0], 255]],
        );
      }
    }
  },
  no: (m, c, T) => {
    toe(m, c, 69, 26, [0.35, 0.72][T], [BANG[0], BANG[1], BANG[3]], 709);
    for (let i = 0; i < 6; i++) suong(m, ...doi(c, c, i * 1.05 + 0.3, 42 + T * 10), 14 + T * 3, 7 + T * 2, [BANG[0], BANG[1]], [170, 110][T], 711 + i); // prettier-ignore
  },
});

// ---------------------------------------------------------------- CT-31 Vũng huyết nguyệt (Thiên Lang Vương, vũng r 70)
const NGUYET = [0xfff0d0, 0xffa078, 0xec4838, 0xa81c30, 0x580c28, 0x200618];
/** Trăng máu mọc khỏi vũng: đĩa trăng có vết lõm, quầng lưỡi liềm sáng bên trái, máu nhỏ giọt từ mép dưới theo pha `p`. */
function trangMau(m, x, y, R, p, y1) {
  m.to((u, v) => {
    const [dx, dy] = [u - x, v - y];
    const d = hypot(dx, dy);
    if (v > y1 + 2.5 * sin(u * 0.3 + TAU * p)) return null; // phần còn chìm
    if (d > R + 1.3) return null;
    if (d > R) return [NGUYET[5], 255];
    const e = hypot(dx - R * 0.5, dy - R * 0.18);
    const n = nhieu(u * 0.14 + 9, v * 0.14 + 9, 721);
    if (n > 0.66 && d < R * 0.86) return [e < R ? NGUYET[4] : NGUYET[2], 255];
    return [e < R * 0.96 ? NGUYET[3] : e < R * 1.08 ? NGUYET[2] : d > R - 2.4 ? NGUYET[0] : NGUYET[1], 255]; // prettier-ignore
  });
  for (let i = 0; i < 6; i++) {
    const u = x + (i - 2.5) * R * 0.3;
    const v0 = y + Math.sqrt(max(0, R * R - (u - x) ** 2)) - 1;
    if (v0 > y1) continue;
    const q = (p + bam(i, 723)) % 1;
    net(
      m,
      [
        [u, v0],
        [u, v0 + 3 + 5 * q],
      ],
      (t) => 1.5 * (1 - t * 0.6),
      [[0, NGUYET[2], 255]],
    );
    dom(m, u - 1, v0 + 6 + q * (y1 - v0 + 6), 2, NGUYET[1], NGUYET[4]);
  }
}
/** Dải máu dâng từ vũng, uốn quanh trăng. */
const daiMau = [[-44, 18, 34], [40, 26, 38], [-22, 44, 26], [24, 50, 24], [54, -2, 26], [-54, -6, 24]].map(([x, y, h], i) => ({ i, x, y, h })); // prettier-ignore
const vungNguyet = khungVung(144, 3, 6, {
  R: 69.5,
  mau: NGUYET,
  ve3: (m, c, k) => {
    rut(m, c, 60, 9, k, [NGUYET[1], NGUYET[3]], 725);
    matVung(m, c, [16, 27, 38][k], { C: [NGUYET[1], NGUYET[1], NGUYET[2], NGUYET[3], NGUYET[4]], a: 140, hat: 727 }); // prettier-ignore
    if (k) trangMau(m, c, c + 8 - k * 4, 9 + k * 4, 0, c + 4);
  },
  nen: (m, c, p, a, tan, z) => {
    matVung(m, c, 69 * (z ?? 1), { C: [NGUYET[2], NGUYET[1], NGUYET[3], NGUYET[4], NGUYET[5]], a, p, hat: 729, tan }); // prettier-ignore
    // bóng trăng dập dềnh trên mặt vũng
    for (let i = 0; i < 6; i++) {
      const w = 20 - i * 2.6 + 3 * sin(TAU * p + i * 1.7);
      net(m, [[c - w + 2 * cos(TAU * p + i), c + 24 + i * 5], [c, c + 25 + i * 5], [c + w, c + 24 + i * 5]], (t) => 1.5 * sin(PI * t) + 0.2, [[0, i % 2 ? NGUYET[2] : NGUYET[1], 220]], tan ? 0.4 : 1); // prettier-ignore
    }
  },
  dung: (n, c, T, len, p) => {
    const w = TAU * p;
    trangMau(n, c + 2, c - 22 + 1.6 * sin(w) + (T === 0 ? 12 : 0), 28 * (T < 2 ? len * 0.96 : 1), p, c + (T === 0 ? 8 : 14)); // prettier-ignore
    for (const q of daiMau) {
      const [x, y] = [c + q.x, c + q.y];
      const h = min(q.h * len * (0.85 + 0.15 * sin(w + q.i * 2)), troi(c, 67, x, y, 6));
      const ds = Array.from({ length: 12 }, (_, i) => [x + 4.5 * sin(i * 0.55 + w + q.i) * (i / 11), y - (h * i) / 11]); // prettier-ignore
      net(n, ds, (t) => 4.6 * (1 - t) ** 0.8 + 1.6, [[0, NGUYET[5], 255]]);
      net(n, ds, (t) => 4.6 * (1 - t) ** 0.8 + 0.5, [[0.55, NGUYET[1], 255], [0.2, NGUYET[2], 255], [0, NGUYET[3], 255]]); // prettier-ignore
    }
  },
  no: (m, c, T) => toe(m, c, 69, 26, [0.35, 0.72][T], [NGUYET[0], NGUYET[1], NGUYET[3]], 731),
});

const NGAY = "2027-01-02";
const the = (ten, ve, van, lap, chu_thich) => ({ ten: `chuẩn mục 139: ${ten}`, ngay: NGAY, so_khung: van + lap + 4, van, pha: { lap: [van + 2, van + 1 + lap] }, ve, chu_thich }); // prettier-ignore
export const HUYET_TRI_139 = the("ao máu thò tay quặp", huyetTri, 3, 6, "Máu rút về tâm rồi trào thành ao, sáu bàn tay máu thò lên khép mở liên tục, bọt máu sôi, hết giờ thì tay rã chìm xuống"); // prettier-ignore
export const MINH_HOA_139 = the("hồn gào trong minh hoả", minhHoa, 3, 6, "Đất cháy nứt than hồng, sáu ngọn minh hoả xanh phụt lên, trong mỗi ngọn một hồn há miệng gào, tàn lửa bay, rồi lịm dần"); // prettier-ignore
export const DAM_MUC_139 = the("rắn mực ngóc đầu khỏi đầm", damMuc, 2, 5, "Nọc đen trào thành đầm, năm con rắn mực bành mang ngóc đầu lắc lư thè lưỡi xanh, bọt độc phồng rồi vỡ"); // prettier-ignore
export const DAM_MIEU_139 = the("đèn đá miếu cổ chìm trong đầm độc", damMieu, 2, 4, "Đầm ngọc độc dâng lên, năm đèn đá miếu cổ nghiêng ngả trồi khỏi nước, lửa độc cháy trong lồng đèn, hơi độc bốc lên"); // prettier-ignore
export const VUNG_BANG_139 = the("cụm gai băng mọc trong gió tuyết", vungBang, 3, 6, "Hơi lạnh tụ vào, mặt đất đóng băng nứt trắng, bảy cụm gai băng trồi lên, gió tuyết xoáy quanh, rồi băng rã"); // prettier-ignore
export const VUNG_NGUYET_139 = the("trăng máu mọc khỏi vũng", vungNguyet, 3, 6, "Máu loang thành vũng, trăng máu mọc lên nhỏ giọt, sáu dải máu dâng uốn quanh, bóng trăng dập dềnh trên mặt vũng"); // prettier-ignore
