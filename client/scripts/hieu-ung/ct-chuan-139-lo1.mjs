// Chiêu TRÙM vẽ lại theo chuẩn mục 139.3, lô 1 (người dùng duyệt kiểu vẽ và cho làm hàng loạt: QUYET_DINH_M3 mục 144): các chiêu VÀNH từng giống con dấu đều.
// Cùng luật với `ct-chuan-139.mjs`: ba nhịp, hình lệch tự nhiên, vật đứng dựng thẳng, không vượt vùng trúng, sau hai khung bùng nhất thì nhìn xuyên được.
import { Man, bam, dan, doi, gay, kep, mang, net, nhieu } from "./but.mjs";
import { xenTron } from "./ct-but.mjs";
import { dom, gaiBang, gomMau, lech, nem, nhat, suong, xuyen } from "./ct-chuan-139.mjs";

const { PI, abs, atan2, ceil, cos, floor, hypot, max, min, sin, sqrt } = Math;
const TAU = PI * 2;
/** Chỉ giữ phần trong vành [r0, r]. */
const vanh = (m, c, r0, r) =>
  nhat(m, (x, y) => { const d = hypot(x - c, y - c); return d < r0 || d > r ? 0 : 1; }); // prettier-ignore

// Nước của Giao Hoàng: chàm sâu, bọt trắng, điểm vàng
const NUOC = [0xffffff, 0xb4e4ff, 0x5c9cec, 0x2c54bc, 0x1c2c78, 0x0c1238];
const VANG = [0xfffbd8, 0xffdc6c, 0xe0a028, 0x8c5414];
/**
 * Bức tường sóng dựng quanh tâm ở bán kính `R`, cao tới `H`: mỗi hướng một cột nước, ngọn cuộn ra ngoài, đầu sóng rách thành vuốt bọt. Vẽ từ xa tới gần nên phía trước che phía sau.
 * `r0`, `r1`: vành được phép vẽ; cột nước tự thấp lại cho khỏi lấn ra ngoài.
 */
function tuongSong(m, c, R, H, { hat, mo = 1, r0 = 0, r1, gay: rach = 0, bot = 0.72 }) {
  const n = new Man(m.w, m.h);
  const N = ceil(TAU * (R + 10) * 1.6);
  const cot = Array.from({ length: N }, (_, i) => (TAU * i) / N).sort((a, b) => sin(a) - sin(b));
  for (const g of cot) {
    const [cg, sg] = [cos(g), sin(g)];
    const thap = nhieu(cg * 2.6 + 9, sg * 2.6 + 9, hat); // đoạn cao đoạn thấp
    const vuot = nhieu(cg * 15 + 30, sg * 15 + 30, hat + 3); // vuốt bọt
    const con = rach ? kep((nhieu(cg * 6 + 20, sg * 6 + 20, hat + 9) - rach) / 0.12) : 1; // chỗ sóng đứt thấp dần
    if (!con) continue;
    const r = R + (thap - 0.5) * R * 0.14;
    const [x, y] = [c + cg * r, c + sg * r];
    let h = (H * (0.35 + thap * 0.95) + vuot * H * 0.34) * con;
    const dx = cg * r;
    if (sg < 0) h = min(h, sg * r + sqrt(max(0, (r1 - 1) ** 2 - (dx * 1.05) ** 2)));
    else if (abs(dx) < r0 + 3) h = min(h, sg * r - sqrt(max(0, (r0 + 2) ** 2 - dx * dx)));
    const nga = min(9, max(0, h) * 0.45); // sóng thấp ngả ít, mép khỏi hở răng cưa
    for (let v = -2; v <= h; v += 0.7) {
      const t = kep(v / max(1, h));
      const u = x + cg * (t * t * nga - 2);
      const w = y - v + sg * t * t * 3;
      const soc = nhieu(cg * 24 + 40 + t * 1.5, sg * 24 + 40 + t * 1.5, hat + 5); // thớ nước dựng
      const ng = bot - vuot * 0.3;
      const mau =
        v > h - 1.6 || v < -1 ? NUOC[5]
        : t > ng ? (botKhoi(u, w, hat) > (sg * 0.06 + 0.53) ? NUOC[1] : nhieu(u * 0.3, w * 0.34, hat + 13) > 0.74 ? NUOC[2] : NUOC[0])
        : t > ng - 0.13 ? NUOC[1]
        : v < 2.2 ? NUOC[1]
        : soc > 0.62 ? NUOC[1]
        : soc > 0.45 ? NUOC[2]
        : t > 0.3 ? NUOC[3]
        : NUOC[4]; // prettier-ignore
      n.phu(u, w, mau);
    }
  }
  return dan(m, n, () => mo);
}
/** Khối bọt tròn lẫn nhau (bẻ toạ độ nên không lộ ô lưới). */
const botKhoi = (x, y, hat) => {
  const w = nhieu(x * 0.11 + 9, y * 0.11 + 9, hat + 11) * 3;
  return nhieu(x * 0.16 + w, y * 0.2 - w, hat + 12);
};
/** Mặt nước xoáy: nhiễu bị vặn theo bán kính, vệt bọt mảnh. */
const matNuoc = (m, c, r0, r1, xoay, a, hat) =>
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const r = hypot(dx, dy);
    const mep = r1 - 6 * nhieu(x * 0.07, y * 0.07, hat + 1);
    if (r < (r0 && r0 + 5 * nhieu(x * 0.09, y * 0.09, hat + 2)) || r > mep) return null;
    const q = r * 0.021 + xoay;
    const [u, v] = [dx * cos(q) - dy * sin(q), dx * sin(q) + dy * cos(q)];
    const g = atan2(v, u);
    const s = nhieu(cos(g) * 4.2 + 20, sin(g) * 4.2 + r * 0.045 + 20, hat);
    if (r > mep - 2.2) return [NUOC[0], a * 1.5];
    if (abs(s - 0.52) < 0.022) return [NUOC[1], a * 1.35];
    return s > 0.52 ? [NUOC[2], a] : s > 0.34 ? [NUOC[3], a] : [NUOC[4], a];
  });

// ---------------------------------------------------------------- CT-54 Long Tức Phúc Hải (Giao Hoàng, vành 70-260, vẽ nửa cỡ 35-130)
const BANG_TRIEU = Array.from({ length: 30 }, (_, i) => {
  const g = (TAU * (i + lech(i, 3) * 0.42)) / 30;
  const r = [62, 88, 110][i % 3] + lech(i, 5) * 9;
  return { g, x: cos(g) * r, y: sin(g) * r, h: 20 + bam(i, 7) * 20, w: 8 + bam(i, 9) * 7, n: cos(g) * (4 + bam(i, 11) * 8), i }; // prettier-ignore
}).sort((a, b) => a.y - b.y);
function longTuc(k) {
  const m = new Man(258, 258);
  const c = 129;
  const T = k - 2;
  const [r0, r1] = [36, 128.5];
  if (T < 0) {
    // vận: biển bị hút về quanh thân rồng, rút thành gờ nước xoáy dựng dần
    const R = [64, 54][k];
    for (let i = 0; i < 13; i++) {
      const g = (TAU * i) / 13 + lech(i, 13) * 0.25 + k * 0.5;
      const ds = Array.from({ length: 16 }, (_, q) => doi(c, c, g + q * 0.05, R + 26 - k * 6 + lech(i, 15) * 7 - q * 1.9)); // prettier-ignore
      net(m, ds, (t) => 0.5 + 2.2 * t * (1.3 - t), [[0.5, NUOC[0], 240], [0, NUOC[2], 170]]); // prettier-ignore
    }
    tuongSong(m, c, R - 8, [7, 13][k], { hat: 21 + k, r0, r1, bot: 0.6 });
    return vanh(gomMau(m, NUOC), c, r0, 80);
  }
  if (T < 3) {
    // nổ: biển dâng kín vành, sóng thần dựng tường quét từ trong ra
    matNuoc(m, c, r0, [121, 126, 121][T], -T * 0.5, [205, 150, 118][T], 31);
    if (T === 0) {
      tuongSong(m, c, 104, 15, { hat: 33, r0, r1, bot: 0.45 }); // gợn đầu chạm mép ngay khung nổ
      tuongSong(m, c, 70, 46, { hat: 35, r0, r1 });
    } else tuongSong(m, c, [0, 94, 106][T], [0, 50, 28][T], { hat: 35 + T, r0, r1, mo: T === 2 ? 0.8 : 0.66 }); // prettier-ignore
    // tia nước và hạt vàng văng khỏi đầu sóng
    for (let i = 0; i < 34; i++) {
      const g = (TAU * i) / 34 + lech(i, 41 + T) * 0.1;
      const r = [74, 92, 104][T] + lech(i, 43) * 10;
      const [x, y] = nem(c + cos(g) * r, c + sin(g) * r - 20 * (1 - T * 0.3), g, 14 + bam(i, 45) * 14, 10, 0.5); // prettier-ignore
      if (hypot(x - c, y - c) > r1 - 4) continue;
      dom(m, x, y, i % 4 ? 2 : 3, i % 5 ? NUOC[i % 2] : VANG[1], i % 5 ? NUOC[4] : VANG[3]);
    }
  } else matNuoc(m, c, r0, T === 3 ? 112 : 82, -1.4, [84, 46][T - 3], 31);
  // hơi lạnh bén vào: nước khựng lại, gai băng nhô lên từ chỗ sóng vừa qua rồi gãy
  if (T >= 1)
    for (const q of BANG_TRIEU) {
      const s = T - 1 - (q.i % 3) * 0.5;
      if (s < 0) continue;
      const [x, y] = [c + q.x, c + q.y];
      if (T < 4) {
        const len = [0.55, 1, 0.9][min(2, floor(s))];
        const h = min(q.h * len, q.y < 0 ? q.y + sqrt(max(0, (T === 3 ? 110 : 119) ** 2 - (abs(q.x) + 6) ** 2)) : 99);
        if (h < 5) continue;
        const n = new Man(m.w, m.h);
        gaiBang(n, x, y, h, q.w, q.n, T === 3 ? 0.4 : 0);
        dan(m, n, () => (T === 1 ? 1 : T === 2 ? 0.8 : 0.55));
      } else
        for (let j = 0; j < 3; j++)
          dom(m, x + lech(q.i, 51 + j) * 12, y + lech(q.i, 55 + j) * 7, j ? 1 : 2, NUOC[j % 2], NUOC[3], 120); // prettier-ignore
    }
  if (T >= 2) xuyen(m, [0, 0, 158, 150, 110][T]);
  return vanh(
    gomMau(m, [...NUOC, VANG[1], 0x6cc0ec, 0xc4f0ff]),
    c,
    r0,
    [r1, r1, 121.5, 112, 82][T],
  );
}

// ---------------------------------------------------------------- CT-55 Giao Long Ngâm (Giao Hoàng, vòng r 100)
/** Màng nước bật dựng từ vòng bán kính `R` quanh (x0, y0), loe ra khi lên cao; mép trên rách thành vuốt nhọn. */
function vuongMien(m, x0, y0, R, H, hat) {
  const n = new Man(m.w, m.h);
  const N = ceil(TAU * (R + 30) * 1.7);
  const cot = Array.from({ length: N }, (_, i) => (TAU * i) / N).sort((a, b) => sin(a) - sin(b));
  for (const g of cot) {
    const [cg, sg] = [cos(g), sin(g)];
    // vuốt: 9 chóp nhọn lệch cỡ
    const q = (g / TAU) * 9 + 0.35 * sin(g * 3 + 1);
    const i = floor(q);
    const nhon = 1 - abs(q - i - 0.5) * 2;
    const h = H * (sg < 0 ? 1 : 0.62) * (0.42 + 0.66 * nhon ** 1.5 * (0.6 + 0.6 * bam(i, hat)));
    for (let v = 0; v <= h; v += 0.6) {
      const t = v / h;
      const loe = 1 + 0.5 * (v / H) ** 1.7;
      const u = x0 + cg * R * loe;
      const w = y0 + sg * R * 0.62 * loe - v;
      const soc = nhieu(cg * 13 + 40, sg * 13 + 40, hat + 5) + nhon * 0.25;
      const mau = v < 1 ? NUOC[5] : v > h - 1.5 ? NUOC[3] : t > 0.8 ? NUOC[0] : soc > 0.84 ? NUOC[0] : soc > 0.68 ? NUOC[1] : soc > 0.5 ? NUOC[2] : sg < 0 ? NUOC[4] : NUOC[3]; // prettier-ignore
      n.phu(u, w, mau);
      n.phu(u + 0.6, w, mau);
    }
  }
  return dan(m, n);
}
function longNgam(k) {
  const m = new Man(204, 204);
  const c = 102;
  const T = k - 3;
  /** Long châu: quầng vàng, thân ngọc, đốm sáng lệch. */
  const chau = (y, R, a = 255) =>
    m.to((u, v) => {
      const d = hypot(u - c, v - y);
      if (d > R + 1) return null;
      if (d > R) return [NUOC[5], a];
      if (hypot(u - c + R * 0.35, v - y + R * 0.4) < R * 0.3) return [NUOC[0], a];
      return [v - y > R * 0.35 ? VANG[2] : v - y > -R * 0.1 ? VANG[1] : VANG[0], a];
    });
  if (T < 0) {
    // vận: long châu nhô lên rung bần bật, mặt nước quanh nó gợn dồn vào
    for (let i = 0; i < 3; i++) {
      const R = [64, 50, 36][k] - i * 13;
      if (R < 12) continue;
      const ds = Array.from({ length: 70 }, (_, q) => {
        const g = (TAU * q) / 69;
        return [c + cos(g) * (R + lech(floor(q / 3), i + k) * 1.8), c + 4 + sin(g) * (R * 0.82 + lech(floor(q / 3), i + k + 7) * 1.8)]; // prettier-ignore
      });
      net(m, ds, (t) => 0.7 + 1.5 * nhieu(t * 9, i + 2, 5 + k), [[0.4, NUOC[0], 240], [0, NUOC[2], 200]]); // prettier-ignore
    }
    for (let i = 0; i < 8 + k * 3; i++) {
      const g = bam(i, 61 + k) * TAU;
      const r = 14 + bam(i, 63 + k) * 26;
      dom(
        m,
        c + cos(g) * r,
        c + sin(g) * r * 0.8 - 6 - k * 5 * bam(i, 65),
        2,
        NUOC[i % 2],
        NUOC[4],
      ); // giọt nhảy trên mặt nước rung
    }
    const y = c - 3 - k * 5;
    for (const s of [-1, 1]) net(m, [[c + s * 2, y - 4], [c + s * (10 + k * 3), y - 9 - k], [c + s * (18 + k * 4), y - 3]], (t) => 1.5 * (1 - t) + 0.3, [[0, VANG[1], 230]]); // prettier-ignore
    chau(y, 7 + k);
    return xenTron(gomMau(m, [...NUOC, ...VANG]), [c, c], 99);
  }
  // mặt nước bị tiếng ngâm ép lõm, trong dần
  matNuoc(
    m,
    c,
    0,
    [88, 98, 99, 99, 98, 96, 92][T],
    T * 0.22,
    [170, 120, 96, 78, 60, 44, 26][T],
    71,
  );
  // ba đợt sóng âm nối nhau, mỗi đợt một bức sóng thấp dần khi ra mép
  for (const [i, [t0, H]] of [
    [0, 21],
    [1, 15],
    [2, 10],
  ].entries()) {
    const s = T - t0;
    if (s < 0 || s > 2) continue;
    const R = [50, 74, 90, 95][s];
    tuongSong(m, c, R, H * [1.1, 1, 0.62, 0.35][s], {
      hat: 73 + i * 7,
      r1: 99.5,
      mo: [1, 0.9, 0.55, 0.3][s] * (T > 3 ? 0.7 : 1),
      gay: [0, 0, 0.3, 0.46][s],
      bot: 0.5,
    });
  }
  if (T < 4) {
    // vương miện nước ở tâm: màng nước liền bật dựng, mép rách thành vuốt, đầu vuốt tách giọt; rồi đổ sập thành mưa giọt
    if (T < 2) {
      vuongMien(m, c, c + 6, [42, 52][T], [46, 56][T], 95);
      for (let i = 0; i < 16; i++) {
        const g = (TAU * i) / 16 + lech(i, 81) * 0.2;
        const r = [52, 66][T] + bam(i, 83) * 12;
        const [u, v] = [
          c + cos(g) * r,
          c - (sin(g) < 0 ? 42 : 24) * (0.8 + bam(i, 85) * 0.5) + sin(g) * r * 0.5,
        ];
        dom(m, u, v, i % 3 ? 2 : 3, i % 3 ? NUOC[i % 2] : VANG[1], i % 3 ? NUOC[4] : VANG[3]);
      }
    } else
      for (let i = 0; i < 30; i++) {
        const g = (TAU * i) / 30 + lech(i, 81) * 0.2;
        const t = (T - 1) * 0.36 + bam(i, 83) * 0.25;
        const [u, v] = nem(
          c + cos(g) * 24,
          c - 20 * (1 - t) + sin(g) * 16,
          g,
          30 + bam(i, 85) * 26,
          18,
          kep(t),
        );
        const z = i % 3 ? 2 : 3;
        net(m, [[u + 1, v], [u + 1 - cos(g) * 3, v - 6]], (q) => 1.2 * (1 - q), [[0, i % 3 ? NUOC[1] : VANG[0], 150]]); // prettier-ignore
        dom(
          m,
          u,
          v,
          z,
          i % 3 ? NUOC[i % 2] : VANG[1],
          i % 3 ? NUOC[4] : VANG[3],
          T === 3 ? 170 : 255,
        );
      }
    if (T === 0) {
      const P = Array.from({ length: 18 }, (_, i) => [...doi(c, c - 4, (TAU * i) / 18, i % 2 ? 12 : 25 + bam(i, 87) * 15), 1]); // prettier-ignore
      mang(m, P, (x, y) => (hypot(x - c, y - c + 4) < 15 ? NUOC[0] : VANG[0]), VANG[1]);
    }
    chau(c - [12, 20, 15, 7][T], [9, 10, 9, 8][T], T === 3 ? 200 : 255);
  }
  if (T >= 2) xuyen(m, T < 4 ? 155 : 140);
  return xenTron(gomMau(m, [...NUOC, ...VANG]), [c, c], 99.5);
}

// ---------------------------------------------------------------- CT-90 Thiên Môn Áp Đỉnh (Tàn hồn Yêu Hoàng, vành 90-290, vẽ nửa cỡ 45-145)
const SON = [0xff7858, 0xd03828, 0x8c1c20, 0x400c18];
const NGOC = [0xb8f4cc, 0x54bc94, 0x207460, 0x0c3430];
const DA = [0xf4e8c0, 0xb8a070, 0x746040, 0x342818];
/** Cổng trời nhìn chếch, chân giữa ở (x, y), cỡ `z`: bệ đá, cột son, mái ngọc hai tầng, biển vàng. `mo` 0..1 = cánh cửa mở, ánh vàng bên trong. */
function congTroi(m, x, y, z, mo) {
  const M = (P, c, day = 1.1) => mang(m, P.map(([u, v, n]) => [x + u * z, y + v * z, n ?? 1]), c, VANG_TOI, 255, day); // prettier-ignore
  const o = (u0, v0, u1, v1, c) => M([[u0, v0], [u0, v1], [u1, v1], [u1, v0]], c); // prettier-ignore
  o(-25, -3, 25, 4, (_u, v) => (v < y ? DA[0] : DA[2]));
  o(-20, -7, 20, -2, (_u, v) => (v < y - 4.6 * z ? DA[0] : DA[1]));
  // lòng cửa rực sáng, hai cánh dạt ra
  const mep = 12 * mo;
  o(-13, -29, 13, -7, (u, v) =>
    abs(u - x) < mep * z ? (abs(u - x) < mep * z * 0.55 ? VANG[0] : VANG[1]) : abs(abs(u - x) - mep * z) < 0.9 ? SON[3] : floor((v - y) / (5 * z)) % 2 && abs(abs(u - x) / z - 8) < 1.3 ? VANG[1] : u < x ? SON[0] : SON[1]); // prettier-ignore
  for (const s of [-1, 1])
    o(s * 13, -31, s * 18, -6, (u) => ((u - x) * s < 15 * z ? SON[0] : SON[2]));
  o(-20, -35, 20, -30, (_u, v) => (v < y - 32.5 * z ? VANG[1] : VANG[2]));
  const ngoi = (v0) => (u, v) => (v < y + (v0 + 3) * z ? NGOC[0] : floor((u - x) / (2.6 * z) + 90) % 2 ? NGOC[1] : NGOC[2]); // prettier-ignore
  M([[-32, -38], [-27, -34], [27, -34], [32, -38], [20, -42, 0], [13, -47], [-13, -47], [-20, -42, 0]], ngoi(-47)); // prettier-ignore
  o(-12, -52, 12, -46, (u) => (abs(u - x) < 5 * z ? VANG[1] : SON[1]));
  M(
    [
      [-23, -56],
      [-19, -51],
      [19, -51],
      [23, -56],
      [12, -60, 0],
      [0, -68],
      [-12, -60, 0],
    ],
    ngoi(-68),
  );
}
const VANG_TOI = 0x3c1c0c;
const CONG = [
  { g: -2.3, r: 82, z: 1.02, ng: -0.05 },
  { g: -0.72, r: 88, z: 0.94, ng: 0.06 },
  { g: 0.5, r: 98, z: 1.14, ng: -0.03 },
  { g: 2.42, r: 100, z: 1.24, ng: 0.05 },
].map((q, i) => ({ ...q, i, x: cos(q.g) * q.r, y: sin(q.g) * q.r + 14 })); // prettier-ignore
/** Dựng một cổng ra màn riêng rồi dán: `loc` khoét chỗ vỡ. */
function datCong(m, c, q, nhac, mo, loc, tach = 0) {
  const n = new Man(m.w, m.h);
  const [x0, y0] = [c + q.x, c + q.y - nhac];
  congTroi(n, x0, y0, q.z, mo);
  if (!tach) return dan(m, n, loc);
  // nứt đôi: hai nửa xoay quanh chân mình, ngả ra hai bên
  for (const s of [-1, 1]) {
    const [cg, sg] = [cos(tach * s), sin(tach * s)];
    const ch = x0 + s * 20 * q.z;
    m.to((u, v) => {
      const [dx, dy] = [u - ch, v - y0];
      const [a, b] = [ch + dx * cg + dy * sg, y0 - dx * sg + dy * cg];
      const khe = x0 + lech(floor(b / 5), 127 + q.i) * 3; // đường nứt gãy khúc
      if ((a - khe) * s < 0 || b > y0 + 5) return null;
      const i = (floor(b) * n.w + floor(a)) * 4;
      if (a < 0 || a >= n.w || b < 0 || !n.data[i + 3]) return null;
      const h = loc(u, v);
      return h ? [(n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2], 255 * h] : null;
    });
  }
  return m;
}
function thienMon(k) {
  const m = new Man(290, 290);
  const c = 145;
  const T = k - 2;
  const [r0, r1] = [46, 144];
  if (T < 0) {
    // vận: bóng cổng đổ xuống đất, cột sáng dẫn đường, cổng rơi từ trên xuống
    for (const q of CONG) {
      const [x, y] = [c + q.x, c + q.y];
      m.to((u, v) => (hypot((u - x) / (16 + k * 10), (v - y) / (5 + k * 3)) < 1 ? [0x1c0c18, 120 + k * 40] : null)); // prettier-ignore
      for (const s of [-1, 0, 1]) {
        const u = x + s * (10 + k * 4);
        net(m, [[u, y - 8], [u, y - 34 - bam(q.i, s + 2) * 10]], (t) => (s ? 1.3 : 2.4) * sin(PI * t), [[0.5, VANG[0], 235], [0, VANG[1], 190]]); // prettier-ignore
      }
      if (k === 1) datCong(m, c, { ...q, z: q.z * 0.56 }, 6, 0, () => 0.62);
    }
    return vanh(gomMau(m, [...VANG, 0x1c0c18, ...SON, ...NGOC]), c, r0, 132);
  }
  // sức nện: ánh vàng quét kín vành, vân đá rạn toả từ chân bốn cổng
  const mo = [1, 0.62, 0.42, 0.24][T];
  m.to((x, y) => {
    const r = hypot(x - c, y - c);
    const mep = [142, 117, 104, 88][T] - 7 * nhieu(x * 0.08, y * 0.08, 101);
    if (r > mep) return null;
    let gan = 1e9;
    for (const q of CONG) gan = min(gan, hypot(x - c - q.x, (y - c - q.y) * 1.35));
    const s = nhieu(x * 0.06 + 30, y * 0.06 + 30, 103);
    const o = floor(gan / 11); // từng vòng gợn cách 11 px, đứt khúc theo góc
    const song = (gan % 11) / 11;
    const dut = nhieu((x - c) * 0.05 + o * 7.3, (y - c) * 0.05 + o * 3.1, 105);
    const manhMe = o * 11 < [200, 60, 30, 0][T] ? 1 : 0;
    if (r > mep - 2) return [VANG[1], 235 * mo];
    if (manhMe && dut > 0.42 && song < 0.34 - gan * 0.0022)
      return [song < 0.13 ? VANG[0] : VANG[1], 225 * mo];
    return s > 0.56 ? [VANG[2], 165 * mo] : [VANG[3], 168 * mo];
  });
  for (const q of CONG)
    for (let i = 0; i < 7; i++) {
      const g = (TAU * i) / 7 + lech(q.i * 7 + i, 107) * 0.35;
      const a = [c + q.x, c + q.y];
      const ds = gay(a, doi(...a, g, 34 + bam(q.i * 7 + i, 109) * 26), 5, 5, q.i * 9 + i);
      net(m, ds, (t) => 3.6 * (1 - t) + 0.9, [[0, VANG_TOI, 235]], [1, 0.9, 0.7, 0.4][T]);
      if (T < 2) net(m, ds, (t) => 1.5 * (1 - t) + 0.2, [[0, VANG[0], 255]]);
    }
  for (const q of CONG) {
    const [x, y] = [c + q.x, c + q.y];
    // bụi đá hất ra hai bên chân cổng
    for (let i = 0; i < 5; i++)
      suong(m, x + (i - 2) * (13 + T * 4), y + 4 - T * 2 + abs(i - 2) * -2, 13 + T * 3, 8 + T * 2, [DA[0], DA[1]], [210, 130, 80, 44][T], 111 + q.i * 5 + i); // prettier-ignore
    if (T === 0) datCong(m, c, q, 0, 0.3, () => 1);
    else if (T === 1) {
      // cửa bật mở: luồng sáng ập ra phía trước, thân cổng nứt
      datCong(m, c, q, 0, 1, () => 0.7, 0.13);
      mang(m, [[x - 11 * q.z, y - 6, 1], [x - 21 * q.z, y + 19, 1], [x, y + 24, 1], [x + 21 * q.z, y + 19, 1], [x + 11 * q.z, y - 6, 1]], (_u, v) => (v < y + 7 ? VANG[0] : VANG[1]), null, 150); // prettier-ignore
    } else if (T === 2) datCong(m, c, q, -3, 1, () => 0.62, 0.62);
    // ngói, gỗ son, mảnh vàng văng
    for (let i = 0; i < 13; i++) {
      if (T === 0 || (T === 3 && i % 2)) continue;
      const g = (TAU * i) / 13 + lech(i, 131 + q.i) * 0.3;
      const t = [0.22, 0.48, 0.76, 0.98][T];
      const [u, v] = nem(x, y - 22 * q.z * (1 - t), g, 24 + bam(i, 133) * 26, 20, t);
      const R = (T < 2 ? 3.2 : 2.4) * (0.7 + bam(i, 135) * 0.6);
      const C = [NGOC, SON, VANG, DA][i % 4];
      const P = [0, 1, 2, 3].map((j) => [
        ...doi(u, v, (TAU * j) / 4 + i + T, R * (j % 2 ? 1 : 0.65)),
        1,
      ]);
      mang(m, P, (p) => (p < u ? C[0] : C[1]), VANG_TOI, [255, 255, 200, 110][T]);
    }
  }
  if (T >= 2) xuyen(m, [0, 0, 155, 120][T]);
  const C = [...VANG, VANG_TOI, ...SON, ...NGOC, ...DA];
  return vanh(gomMau(m, C), c, r0, [r1, 116.5, 104.5, 88][T]);
}

// ---------------------------------------------------------------- Mặt nạ của Hồ Vương (CT-97, CT-99)
const TIM = [0xfff8ff, 0xdcc4fc, 0xa878e8, 0x6a3cb4, 0x38206c, 0x180c34];
const SU = [0xfffaf0, 0xe8dcd4, 0xb8a0b0];
const DO_SON = [0xff6858, 0xc42434, 0x6c1028];
/** Nửa phải của đường bao mỗi loại mặt nạ (rộng ~28, cao ~40, tâm ở sống mũi); nửa trái lật lại. */
const BAO = [
  [[0, -12], [5, -14], [13, -28, 1], [16, -8], [14, 3], [7, 10], [0, 17, 1]],
  [[0, -14], [6, -15], [9, -24], [17, -31, 1], [15, -18], [15, -4], [16, 7], [9, 16], [0, 18]],
  [[0, -32, 1], [4, -21], [12, -18], [20, -8, 1], [14, -4], [13, 8], [8, 14], [0, 16]],
]; // prettier-ignore
/** Vẽ mặt nạ `loai` (0 hồ ly, 1 quỷ, 2 võ tướng) tâm (x, y), cỡ `z`; `sang` = mắt rực. */
function matNa(m, x, y, z, loai, sang) {
  const q = (s, P) => P.map(([u, v, n]) => [x + s * u * z, y + v * z, n ?? 0]);
  const B = BAO[loai];
  const nen = [SU, [TIM[1], TIM[2], TIM[3]], [VANG[0], VANG[1], VANG[2]]][loai];
  mang(m, [...q(1, B), ...q(-1, B.slice(1, -1).reverse())], (u, v) => {
    const [a, b] = [(u - x) / z, (v - y) / z];
    if (loai === 2 && b < -7) return abs(a) < 2.4 ? DO_SON[0] : b > -9.5 ? VANG[3] : a < -3 ? DO_SON[1] : DO_SON[2]; // prettier-ignore
    if (loai === 1 && b < -18) return a < 0 ? VANG[1] : VANG[2];
    return a + b * 0.25 > 9 ? nen[2] : a + b * 0.35 > 4 ? nen[1] : nen[0];
  }, TIM[5], 255, z > 2 ? 2.2 : 1.1); // prettier-ignore
  for (const s of [-1, 1]) {
    const M = (P, c, day = 0) => mang(m, q(s, P), c, day ? TIM[5] : null, 255, day);
    if (loai === 0) M([[8, -14, 1], [12.4, -23, 1], [13.6, -11, 1]], s < 0 ? DO_SON[0] : DO_SON[1]); // prettier-ignore
    // hốc mắt xếch, lửa trong mắt
    M([[2, 0, 1], [6, -5], [12.5, -8, 1], [11, -1], [6, 2.4]], TIM[5]); // prettier-ignore
    if (sang)
      M(
        [
          [4.4, -0.4, 1],
          [7, -3.2],
          [10.6, -5.2, 1],
          [8.6, -0.6],
        ],
        sang,
      );
    // mày / vệt son
    if (loai === 0) { M([[4, -8, 1], [9, -11], [13, -12, 1], [8, -9]], DO_SON[1]); M([[6, 6, 1], [13, 2, 1], [7, 8, 1]], DO_SON[1]); M([[0, 9, 1], [2.4, 8, 1], [0, 11.5, 1]], TIM[5]); } // prettier-ignore
    else if (loai === 1) { M([[1, -5, 1], [6, -9], [13, -13, 1], [7, -6]], DO_SON[1]); M([[0, 7, 1], [10, 6, 1], [9, 13], [0, 14, 1]], DO_SON[2]); M([[5, 14, 1], [6.6, 6, 1], [8.4, 13, 1]], SU[0]); M([[1, 7, 1], [4, 7, 1], [2.5, 11, 1]], SU[0]); } // prettier-ignore
    else { M([[0, 6, 1], [6, 6], [15, 14, 1], [6, 10], [0, 8, 1]], TIM[5]); M([[0, 11, 1], [3, 11, 1], [0, 22, 1]], TIM[5]); } // prettier-ignore
  }
}
/** Dựng mặt nạ ra màn riêng rồi dán nghiêng `ng`; `tach` > 0 thì nứt dọc, hai nửa xoay và dạt ra. */
function datNa(m, x, y, z, loai, { ng = 0, tach = 0, a = 1, sang = null } = {}) {
  const L = ceil(z * 76);
  const n = new Man(L, L);
  const o = L / 2;
  matNa(n, o, o, z, loai, sang);
  for (const s of tach ? [-1, 1] : [0]) {
    const g = ng + s * tach * 0.5;
    const [cg, sg] = [cos(g), sin(g)];
    const [cx, cy] = [x + s * tach * 11 * z, y + abs(s) * tach * (s > 0 ? 7 : 2) * z];
    m.to((u, v) => {
      const [dx, dy] = [u - cx, v - cy];
      const [p, q] = [dx * cg + dy * sg, -dx * sg + dy * cg];
      const [i, j] = [floor(p + o), floor(q + o)];
      if (i < 0 || j < 0 || i >= L || j >= L) return null;
      if (s && (p - lech(floor(q / (4 * z)), 141 + loai) * 2.6 * z) * s < 0) return null;
      const e = (j * L + i) * 4;
      return n.data[e + 3] ? [(n.data[e] << 16) | (n.data[e + 1] << 8) | n.data[e + 2], 255 * a] : null; // prettier-ignore
    });
  }
}
/** Khói tím xoáy trong vành: dày mỏng theo nhiễu, mép cuộn. */
const khoiXoay = (m, c, r0, r1, xoay, a, hat, day = 0.3) =>
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const r = hypot(dx, dy);
    if (r < r0 || r > r1) return null;
    const q = r * 0.024 + xoay;
    const [u, v] = [dx * cos(q) - dy * sin(q), dx * sin(q) + dy * cos(q)];
    const s = nhieu(u * 0.045 + 30, v * 0.045 + 30, hat) * 0.7 + nhieu(u * 0.13 + 50, v * 0.13 + 50, hat + 1) * 0.3; // prettier-ignore
    const d = s - day - 0.3 * kep((r - r1 + 15) / 15) ** 2;
    if (d < 0) return null;
    return d < 0.035 ? [TIM[1], a * 1.2] : d < 0.13 ? [TIM[2], a] : d < 0.25 ? [TIM[3], a] : [TIM[4], a]; // prettier-ignore
  });
/** Hồ hoả dựng đứng, chân ở (x, y), cao `h`, rộng `w`: gốc phình, ba lưỡi lệch nhau, viền tối, lõi trắng. */
function hoHoa(m, x, y, h, w, i, a = 255) {
  const n = lech(i, 151) * w * 0.55;
  const s = i % 2 ? 1 : -1;
  const P = (k) => [[-0.62, 0.08], [-1, -0.2], [-0.95, -0.58, 1], [-0.45, -0.42], [0, -1, 1], [0.34, -0.5], [0.8, -0.74, 1], [0.98, -0.22], [0.6, 0.08]].map(([u, v, g]) => [x + s * u * w * k + n * k * v * v, y + v * h * k, g ?? 0]); // prettier-ignore
  mang(m, P(1), TIM[3], TIM[5], a);
  mang(m, P(0.74), TIM[2], null, a);
  mang(m, P(0.5), TIM[0], null, a);
}
/** Mảnh mặt nạ vỡ: tam giác lệch, mặt trắng, mép son. */
const manhNa = (m, x, y, R, g, i, a = 255) =>
  mang(m, [0, 1, 2].map((j) => [...doi(x, y, g + (TAU * j) / 3 + lech(i * 3 + j, 153) * 0.5, R * (0.7 + bam(i, j + 155) * 0.6)), 1]), (u, v) => (v < y ? [SU[0], TIM[1], VANG[1]][i % 3] : [SU[1], DO_SON[1], VANG[2]][i % 3]), TIM[5], a); // prettier-ignore
const BANG_NA = [...TIM, ...SU, ...DO_SON, ...VANG];

// ---------------------------------------------------------------- CT-97 Huyễn Ảnh Vạn Tướng (Hồ Vương, vành 60-220, vẽ nửa cỡ 30-110)
const BAY_NA = Array.from({ length: 7 }, (_, i) => ({
  g: (TAU * (i + lech(i, 161) * 0.24)) / 7 - 1.3,
  r: lech(i, 163) * 5,
  z: 0.95 + bam(i, 165) * 0.35,
  ng: lech(i, 167) * 0.3,
  loai: [0, 1, 0, 2, 1, 0, 2][i],
  i,
})).sort((a, b) => sin(a.g) - sin(b.g));
function vanTuong(k) {
  const m = new Man(224, 224);
  const c = 112;
  const T = k - 2;
  const [r0, r1] = [31, 109.5];
  if (T < 0) {
    // vận: khói rút về quanh trùm, mặt nạ ló dần, mắt còn tối
    for (let i = 0; i < 11; i++) {
      const g = (TAU * i) / 11 + lech(i, 171) * 0.25 + k * 0.4;
      const ds = Array.from({ length: 14 }, (_, q) => doi(c, c, g + q * 0.07, 84 - k * 8 + lech(i, 173) * 8 - q * 2.5)); // prettier-ignore
      net(m, ds, (t) => 0.4 + 2.6 * sin(PI * t) * t, [[0.5, TIM[1], 235], [0, TIM[3], 180]]); // prettier-ignore
    }
    for (const q of BAY_NA) datNa(m, ...doi(c, c, q.g - 0.35 + k * 0.1, 47 + k * 4), q.z * [0.42, 0.62][k], q.loai, { ng: q.ng, a: [0.6, 1][k] }); // prettier-ignore
    return vanh(gomMau(m, BANG_NA), c, r0, 92);
  }
  khoiXoay(m, c, r0, [r1, r1, 109, 106, 98][T], -T * 0.45, [205, 165, 130, 92, 56][T], 175, [0.2, 0.28, 0.36, 0.44, 0.52][T]); // prettier-ignore
  for (const q of BAY_NA) {
    const R = [60, 82, 88, 90, 92][T] + q.r * (T ? 1 : 0.4);
    const g = q.g + [-0.14, 0, 0.05, 0.08, 0.1][T];
    const [x, y] = doi(c, c, g, R);
    if (T < 2) {
      // đuôi khói kéo sau mặt nạ đang lao
      const ds = Array.from({ length: 22 }, (_, j) =>
        doi(c, c, g - 0.75 * (1 - j / 21) ** 1.4, 33 + (R - 35) * (j / 21)),
      );
      net(m, ds, (t) => 1 + 9 * t ** 1.3 * (0.75 + 0.5 * nhieu(t * 7, q.i * 3, 187)), [[0.72, TIM[0], 225], [0.4, TIM[1], 225], [0.12, TIM[2], 225], [0, TIM[4], 225]]); // prettier-ignore
      datNa(m, x, y, q.z * [0.95, 1.18][T], q.loai, { ng: q.ng, sang: T ? [0xffe868, TIM[0], DO_SON[0]][q.loai] : TIM[1] }); // prettier-ignore
    } else if (T === 2) datNa(m, x, y, q.z * 1.15, q.loai, { ng: q.ng, tach: 0.5, a: 0.62 });
    if (T >= 1)
      for (let j = 0; j < 9; j++) {
        if (T === 4 && j % 2) continue;
        const t = [0, 0.16, 0.42, 0.7, 0.96][T];
        const b = (TAU * j) / 9 + lech(j, 181 + q.i) * 0.35;
        const [u, v] = nem(x + cos(b) * 9, y + sin(b) * 9, b, 20 + bam(j, 183 + q.i) * 20, 15, t);
        manhNa(m, u, v, [0, 2.6, 4.4, 3.6, 2.4][T], b + T, j + q.i, [0, 255, 215, 150, 90][T]);
      }
  }
  if (T >= 2) xuyen(m, [0, 0, 158, 130, 90][T]);
  return vanh(gomMau(m, BANG_NA), c, r0, [r1, r1, 109, 106, 98][T]);
}

// ---------------------------------------------------------------- CT-99 Hoá Hình (Hồ Vương, chỗ đáp r 95)
const VONG_HOA = Array.from({ length: 13 }, (_, i) => ({ g: (TAU * (i + lech(i, 191) * 0.34)) / 13, r: lech(i, 193) * 7, h: 24 + bam(i, 195) * 16, w: 8 + bam(i, 197) * 4, i })).sort((a, b) => sin(a.g) - sin(b.g)); // prettier-ignore
function matNaGiang(k) {
  const m = new Man(194, 194);
  const c = 97;
  const T = k - 3;
  const lua = (R, cao, a) => {
    for (const q of VONG_HOA) {
      const [x, y] = doi(c, c, q.g, R + q.r);
      const dinh = y - c + sqrt(max(0, 92 ** 2 - (abs(x - c) + 11) ** 2)); // chỗ trống tới mép vùng
      const h = min(q.h * cao, dinh);
      if (h > 5 && y < c + 88) hoHoa(m, x, y, h, q.w * (0.7 + cao * 0.3), q.i, a);
    }
  };
  if (T < 0) {
    // vận: bóng mặt nạ loang trên đất, hồ hoả bị hút vào, mặt nạ từ trên cao rơi xuống
    const R = [20, 30, 40][k];
    m.to((x, y) => {
      const d = hypot((x - c) / R, (y - c - 8) / (R * 0.66)) + (nhieu(x * 0.12, y * 0.12, 201) - 0.5) * 0.3; // prettier-ignore
      return d > 1 ? null : [d > 0.86 ? TIM[3] : TIM[5], d > 0.86 ? 200 : 115];
    });
    for (let i = 0; i < 9; i++) {
      const g = (TAU * i) / 9 + lech(i, 203) * 0.3 + k * 0.5;
      const r = [78, 64, 50][k] + lech(i, 205) * 8;
      const ds = Array.from({ length: 12 }, (_, q) => doi(c, c, g - q * 0.06, r + q * 1.4));
      net(m, ds, (t) => 2.4 * (1 - t) + 0.3, [[0.5, TIM[0], 240], [0.2, TIM[2], 220], [0, TIM[3], 190]]); // prettier-ignore
    }
    if (k) datNa(m, c + [0, -3, 2][k], c - [0, 62, 50][k], [0, 0.66, 1.1][k], 0, { ng: [0, 0.2, -0.1][k], a: [0, 0.6, 0.95][k] }); // prettier-ignore
    return xenTron(gomMau(m, BANG_NA), [c, c], 93);
  }
  // mặt đất bị nện: tro tím quét ra mép, vết nứt
  m.to((x, y) => {
    const r = hypot(x - c, y - c);
    const mep = [94, 94, 92, 89, 82, 74][T] - 7 * nhieu(x * 0.09, y * 0.09, 207);
    if (r > mep) return null;
    const a = [185, 150, 115, 88, 60, 34][T];
    return r > mep - 2 ? [TIM[1], a * 1.3] : [T < 2 ? TIM[4] : TIM[5], a];
  });
  khoiXoay(m, c, 0, [93, 93, 91, 88, 80, 72][T], -T * 0.25, [190, 150, 115, 85, 55, 28][T], 209, [0.4, 0.43, 0.46, 0.5, 0.54, 0.58][T]); // prettier-ignore
  for (let i = 0; i < 9; i++) {
    const g = (TAU * i) / 9 + lech(i, 211) * 0.3;
    const ds = gay([c, c + 6], doi(c, c + 6, g, 58 + bam(i, 213) * 24), 6, 6, 21 + i);
    net(m, ds, (t) => 4 * (1 - t) + 0.8, [[0, TIM[5], 240]], [1, 1, 0.8, 0.6, 0.4, 0.2][T]);
    if (T < 4) net(m, ds, (t) => 1.7 * (1 - t) + 0.3, [[0, T < 2 ? TIM[0] : TIM[1], 250]], [1, 1, 0.8, 0.5][T]); // prettier-ignore
  }
  if (T < 5) lua([56, 72, 80, 82, 83][T], [1.15, 1.05, 0.8, 0.55, 0.3][T], [255, 245, 200, 160, 120][T]); // prettier-ignore
  if (T === 0) datNa(m, c, c - 33, 1.95, 0, { ng: -0.07, sang: 0xffe868 });
  else if (T === 1) {
    // mặt nạ nứt đôi, luồng sáng phụt thẳng lên từ khe
    mang(m, [[c - 13, c + 26, 1], [c - 17, c - 30], [c - 5, c - 84, 1], [c + 2, c - 66], [c + 8, c - 80, 1], [c + 18, c - 26], [c + 14, c + 26, 1]], (x) => (abs(x - c) < 8 ? TIM[0] : TIM[1]), TIM[2], 225); // prettier-ignore
    datNa(m, c, c - 31, 1.9, 0, { ng: -0.07, tach: 0.8, sang: 0xffe868 });
  } else if (T === 2) datNa(m, c, c - 20, 1.8, 0, { ng: -0.07, tach: 1.9, a: 0.6 });
  // mảnh sứ lớn văng theo đường rơi
  for (let i = 0; i < 22; i++) {
    if (T > 3 && i % 2) continue;
    const g = (TAU * i) / 22 + lech(i, 215) * 0.25;
    const t = [0.1, 0.3, 0.58, 0.84, 1, 1][T];
    const [x, y] = nem(c + cos(g) * 18, c + sin(g) * 14, g, 36 + bam(i, 217) * 30, 24, t);
    if (T) manhNa(m, x, y, (3 + bam(i, 219) * 4.5) * [0, 0.9, 1, 0.9, 0.7, 0.5][T], g * 3 + T * 1.3, i, [0, 255, 220, 170, 130, 70][T]); // prettier-ignore
  }
  if (T >= 2) xuyen(m, [0, 0, 158, 140, 115, 70][T]);
  return xenTron(gomMau(m, BANG_NA), [c, c], 94.5);
}

const NGAY = "2027-01-02";
/** Phương án U của từng thẻ: trường `u` ở `the(...)`. */
export const LONG_TUC_139 = { ten: "chuẩn mục 139: sóng thần dựng tường rồi đóng băng", ngay: NGAY, so_khung: 7, van: 2, ve: longTuc, chu_thich: "Biển bị hút về quanh trùm rồi dựng thành tường sóng cuộn quét ra mép, hơi lạnh bén vào thì gai băng nhô lên từ mặt nước rồi gãy vụn (vẽ nửa cỡ)" }; // prettier-ignore
export const LONG_NGAM_139 = { ten: "chuẩn mục 139: ba đợt sóng âm và vương miện nước", ngay: NGAY, so_khung: 10, van: 3, ve: longNgam, chu_thich: "Long châu nhô lên rung bần bật, tiếng ngâm bật vương miện nước đầu đậu hạt vàng, ba đợt sóng âm nối nhau ra mép, để lại mặt nước xoáy loang dần" }; // prettier-ignore
export const THIEN_MON_139 = { ten: "chuẩn mục 139: bốn thiên môn nện xuống rồi vỡ", ngay: NGAY, so_khung: 6, van: 2, ve: thienMon, chu_thich: "Bóng cổng và cột sáng báo trước, bốn thiên môn lệch nhau nện xuống rạn đất, cửa bật mở ánh vàng ập ra, rồi cổng vỡ thành ngói ngọc và gỗ son (vẽ nửa cỡ)" }; // prettier-ignore
export const VAN_TUONG_139 = { ten: "chuẩn mục 139: bảy mặt nạ lao ra rồi vỡ", ngay: NGAY, so_khung: 7, van: 2, ve: vanTuong, chu_thich: "Khói tím rút về quanh trùm, mặt nạ hồ ly, quỷ, võ tướng ló ra rồi mở mắt lao ra mép kéo theo đuôi khói, nứt đôi thành mảnh sứ, khói tan (vẽ nửa cỡ)" }; // prettier-ignore
export const MAT_NA_139 = { ten: "chuẩn mục 139: mặt nạ hồ ly giáng xuống rồi nứt đôi", ngay: NGAY, so_khung: 9, van: 3, ve: matNaGiang, chu_thich: "Bóng loang trên đất, mặt nạ hồ ly khổng lồ rơi xuống nện nứt đất, tách đôi phụt luồng sáng, hồ hoả tím dựng quanh, mảnh sứ văng rồi tàn" }; // prettier-ignore
