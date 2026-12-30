// Hiệu ứng CHIÊU TRÙM lô 22 (#3552): bốn chiêu của Giao Thủ Mộ (tím sẫm, cốt ngà, chuông đồng, đá mộ).
// Hai chiêu trùng tên với các trùm giao khác nên khác hẳn dáng: đàn dơi mộ, bộ xương rồng cuộn vòng.
import { Man, bam, cong, cung, doi, em, mang, net, nhieu } from "./but.mjs";
import { manh, the, xenNon, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const C = { bot: 0xfffaea, sang: 0xf0e4c0, vua: 0xc8b484, than: 0x8c7850, vien: 0x2c2018 };
const T = { sang: 0xdcb8ff, vua: 0x9468cc, than: 0x5c3c94, toi: 0x382460, vien: 0x180c2c };
const D = { sang: 0xffdc80, vua: 0xd89030, toi: 0x7c4414, vien: 0x2c1408 };
const M = { sang: 0xc0b8c8, vua: 0x8c8498, than: 0x5c5468, toi: 0x3c3448, vien: 0x18121c };
const du = (a, b) => ((a % b) + b) % b;

/** Khúc xương dọc đường `ds`: viền sẫm, thân ngà, gờ sáng lệch một bên. */
function xuong(m, ds, rong, mo = 1, toi = false) {
  net(m, ds, (t) => rong(t) + 1, [[0, C.vien, 250]], mo);
  net(m, ds, rong, [[0, toi ? C.than : C.vua, 255]], mo);
  net(m, ds.map(([x, y]) => [x - 0.6, y - 0.6]), (t) => max(0.4, rong(t) * 0.5), [[0, toi ? C.vua : C.sang, 255]], mo); // prettier-ignore
}

/** CT-139 Húc Mộ: hai cánh cửa mộ bằng đá chắn trước mũi trùm bị ủi đi, nứt dần rồi vỡ bung; sau lưng đất mộ cày hai luống, ma trơi tím chập chờn. */
function cuaMo(k) {
  const m = new Man(192, 92);
  const ny = 46;
  const mo = [1, 1, 1, 1, 1, 0.8, 0.5, 0.2][k];
  const vo = max(0, k - 4);
  const dai = [40, 84, 122, 134, 134, 134, 134, 134][k];
  // luống đất mộ hai bên, khói tím giữa
  m.to((x, y) => {
    const e = abs(y - ny);
    const u = 158 - x;
    if (u < 0 || u > dai) return null;
    const c = 31 + 1.5 * sin(x * 0.2 + k * 2);
    const r = abs(e - c);
    const mong = 1 - em(dai * 0.45, dai, u);
    if (r < 7 * (0.45 + 0.55 * mong)) {
      const s = nhieu(x * 0.22 + k * 1.6, y * 0.3, 4);
      return [r < 2 ? T.vien : s > 0.55 ? 0x7c6470 : 0x4c3848, 210 * mo * (0.3 + 0.7 * mong)];
    }
    if (e > 24) return null;
    const s = nhieu(x * 0.05 + k * 0.9, y * 0.11, 9);
    return s > 0.5 ? [s > 0.66 ? T.vua : T.than, 96 * mo * mong] : null;
  });
  // ma trơi: đốm lửa tím dạt về sau
  for (let i = 0; i < 9; i++) {
    const u = du(i * 37 + k * 15, 140) + 8;
    if (u > dai) continue;
    const [x, y] = [160 - u, ny + (i % 2 ? 1 : -1) * (13 + 7 * bam(i, 2))];
    const r = 3.4 - u * 0.012;
    mang(
      m,
      [[x + r, y], [x, y + r], [x - r * 1.2, y + r * 0.5], [x - r * 3.4, y + 2 * sin(k + i), 1], [x - r * 1.2, y - r * 0.5], [x, y - r]], // prettier-ignore
      (p, q) => (hypot(p - x, q - y) < r * 0.55 ? 0xffffff : p > x - r ? T.sang : T.vua),
      T.vien,
      255 * mo,
      0.7,
    );
  }
  if (!vo) {
    // hai cánh cửa: cao 40 mỗi cánh, dày 17, khe giữa; nứt theo k
    const x0 = 163 + [0, 1, 2, 3, 3][k]; // mép sau ở khe giữa; càng ra ngoài cánh càng xiên về sau
    m.to((x, y) => {
      const s = y < ny ? -1 : 1;
      const v = abs(y - ny); // 0 ở khe giữa
      const u = x - x0 + v * 0.58;
      if (v < 0.8 || v > 43.6 || u < 0 || u > 20) return null;
      if (v < 1.9 || v > 42.4 || u < 1.1 || u > 18.9) return [M.vien, 255];
      // mặt trên cánh cửa, mép trước sáng
      if (u > 14) return [u > 17 ? 0xe4e0ec : M.sang, 255];
      // vết nứt toả từ chỗ húc giữa cửa
      const nut = abs(sin(v * 0.42 + s + 2.6 * nhieu(u * 0.4, v * 0.3, 7)) * 9 - u + 3);
      if (k >= 1 && v < 9 + k * 9 && nut < 0.95) return [k >= 3 ? T.sang : M.vien, 255];
      // đinh đồng và khung chạm vuông, hình học
      if (hypot(u - 7.5, du(v, 10) - 5) < 2.2) return [hypot(u - 7, du(v, 10) - 4.4) < 1 ? D.sang : D.vua, 255]; // prettier-ignore
      if (abs(u - 7.5) > 5 && abs(u - 7.5) < 6) return [M.toi, 255];
      return [nhieu(u * 0.4, y * 0.25, 2) > 0.52 ? M.vua : M.than, 255];
    });
    for (const [i, s] of [-1, 1, -1, 1, -1, 1].entries())
      if (k) m.sao(x0 - 4 - 9 * bam(i, k), ny + s * (6 + 14 * bam(i, k, 3)), 1 + (i % 2), D.sang, 0xffffff, 250); // prettier-ignore
  } else
    // vỡ bung: tảng lớn văng sang hai bên và ngược về sau, mảnh nhỏ và đinh đồng xen giữa
    for (let i = 0; i < 24; i++) {
      const v0 = (i / 23 - 0.5) * 74;
      const x = 178 - abs(v0) * 0.6 - bam(i, 1) * 26 * vo;
      const y = max(9, min(83, ny + v0 * (0.92 + 0.05 * vo)));
      const r = (i % 3 ? 5.5 : 10.5) - vo * 0.7;
      const mau = i % 5 === 1 ? [D.sang, D.vua, D.vien] : [M.sang, M.than, M.vien];
      manh(m, x, y, i % 5 === 1 ? 2.6 : r, i * 1.7 + k * 0.5, mau, 255 * mo);
    }
  // vùng trúng phía trước là nửa hình tròn 50 px
  for (let y = 0; y < 92; y++)
    for (let x = 140; x < 192; x++)
      if (hypot(x + 0.5 - 140, y + 0.5 - ny) > 49.5) m.data[(y * 192 + x) * 4 + 3] = 0;
  return m;
}

/** Con dơi mộ bay về hướng `g`, nửa sải cánh `r`, `vo` 0..1 là nhịp vỗ. */
function conDoi(m, x, y, g, r, vo, a) {
  const R = (u, v) => [x + (u * cos(g) - v * sin(g)) * r, y + (u * sin(g) + v * cos(g)) * r];
  // cánh màng: ba chóp nhọn ở mép sau, xương cánh sáng dọc mép trước
  for (const s of [-1, 1]) {
    const V = (u, v) => R(u - 0.3 * vo * v, s * v * (1 - 0.3 * vo));
    mang(
      m,
      [[...V(0.16, 0.06), 1], [...V(0.36, 0.42), 1], [...V(0.02, 1), 1], [...V(-0.16, 0.66), 1], [...V(-0.42, 0.62), 1], [...V(-0.24, 0.34), 1], [...V(-0.42, 0.22), 1], [...V(-0.2, 0.06), 1]], // prettier-ignore
      (p, q) => (hypot(p - x, q - y) > r * 0.5 ? T.vua : T.than),
      T.vien,
      a,
      0.8,
    );
    net(m, [V(0.12, 0.08), V(0.27, 0.42), V(0.02, 0.92)], () => 0.7, [[0, T.sang, a]]);
  }
  mang(
    m,
    [
      [...R(0.1, 0.09), 1],
      [...R(-0.36, 0), 1],
      [...R(0.1, -0.09), 1],
    ],
    T.toi,
    T.vien,
    a,
    0.6,
  );
  // sọ ngà, hai tai
  mang(m, [[...R(0.58, 0.21), 1], [...R(0.08, 0.17), 1], [...R(0.08, -0.17), 1], [...R(0.58, -0.21), 1], [...R(0.44, 0), 1]], C.sang, T.vien, a, 0.7); // prettier-ignore
}

/** CT-140 Hàn Giao Thổ Tức: hơi mộ lạnh thổi tung đàn dơi xương bay túa kín nón, càng xa càng lớn, rồi rã thành tro và mảnh cốt. */
function danDoi(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const nua = PI / 3;
  const F = [52, 96, 134, 147, 147, 147][k];
  const mo = [1, 1, 1, 0.9, 0.55, 0.22][k];
  m.to((x, y) => {
    const d = hypot(x - nx, y - ny);
    const g = atan2(y - ny, x - nx);
    if (abs(g) > nua - 0.03 || d < 14 || d > F - 5 * sin(g * 8 + k) - 4) return null;
    const s = nhieu(g * 3.4 + 5, d * 0.03 - k * 0.8, 8);
    return s > 0.34 ? [s > 0.58 ? T.vua : T.than, (s > 0.6 ? 104 : 84) * mo] : null;
  });
  // năm lớp dơi, lớp sau thưa và nhỏ hơn
  const DOI = [];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 5 - (j % 2); i++) {
      const g =
        ((i + 0.5) / (5 - (j % 2)) - 0.5) * 2 * (nua - 0.17) + 0.05 * sin(k * 2 + i + j * 3);
      DOI.push([g, 46 + k * 40 - j * 38 - 8 * bam(i, j), i * 7 + j, 129 - j * 31]);
    }
  for (const [g, d0, h, tran] of DOI) {
    const d = min(d0, tran - 7 * bam(h, 2)); // mỗi lớp dừng ở một tầm riêng để không chồng nhau
    if (d < 34) continue;
    const r = 9.5 + d * 0.075;
    const [x, y] = doi(nx, ny, g, d);
    // tới mép nón thì rã
    if (d0 > 150 + 30 * bam(h, 4) || k === 5) {
      for (let q = 0; q < 3; q++) {
        const p = doi(x, y, h + q * 2.1, 5 + (k - 2) * 1.5);
        manh(m, ...p, 2.6, h + q, q ? [T.sang, T.than, T.vien] : [C.bot, C.vua, C.vien], 255 * mo);
      }
      continue;
    }
    conDoi(m, x, y, g + 0.25 * sin(h + k), r, 0.5 + 0.5 * sin(k * 2.2 + h), 255 * mo);
  }
  return xenNon(m, [nx, ny], 149, nua);
}

/** CT-141 Giao Long Ngâm: bộ xương cổ long cuộn thành vòng quanh trùm, đốt sống hiện từ đầu tới đuôi, tiếng ngâm làm hàng sườn xoè rung ra ngoài. */
function vongCot(k) {
  const m = new Man(204, 204);
  const n = 102;
  const mo = [1, 1, 1, 0.82, 0.5, 0.2][k];
  const hien = [0.34, 0.72, 1, 1, 1, 1][k];
  const xoe = [0.75, 0.86, 1, 1.05, 1.08, 1.1][k];
  const g0 = 1.25 + k * 0.05; // chỗ đầu, đuôi vòng ngược chiều kim đồng hồ
  const DAI = TAU * 0.93;
  const r0 = 58;
  // bóng tím dưới bộ xương
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    const g = du(g0 - atan2(y - n, x - n), TAU);
    if (d > 97 || d < 34 || g > DAI * hien) return null;
    const s = nhieu(x * 0.09, y * 0.09 + k, 6);
    return s > 0.5 ? [s > 0.64 ? T.vua : T.than, 88 * mo] : null;
  });
  const SO = 34;
  const vay = (i) => g0 - (i / SO) * DAI;
  for (let i = SO; i >= 1; i--) {
    if (i / SO > hien) continue;
    const g = vay(i);
    const to = sin(PI * min(1, 0.22 + (i / SO) * 0.86)) ** 0.7; // sườn dài ở bụng, ngắn dần về đuôi
    const rung = 0.05 * sin(i * 1.9 + k * 2.6);
    if (i > 2 && i % 2 === 0) {
      const p = doi(n, n, g, r0 + 4);
      const L = 35 * to * xoe;
      const [a, b] = [doi(n, n, g - 0.12 + rung, r0 + 4 + L * 0.6), doi(n, n, g - 0.34 + rung, r0 + 4 + L)]; // prettier-ignore
      xuong(m, cong(p, a, b, undefined, 22), (t) => 2.1 * (1 - t * 0.7), mo);
      const q = doi(n, n, g, r0 - 4);
      xuong(m, cong(q, doi(n, n, g - 0.1, r0 - 4 - 10 * to), doi(n, n, g - 0.36, r0 - 5 - 16 * to), undefined, 16), (t) => 1.6 * (1 - t * 0.7), mo, true); // prettier-ignore
    }
  }
  for (let i = SO; i >= 1; i--) {
    if (i / SO > hien) continue;
    const g = vay(i);
    const w = 5.6 * (1 - 0.62 * (i / SO));
    const [x, y] = doi(n, n, g, r0);
    mang(
      m,
      [[...doi(...doi(x, y, g, w), g + PI / 2, 2.4), 1], [...doi(...doi(x, y, g, w * 0.8), g - PI / 2, 2.6), 1], [...doi(...doi(x, y, g, -w), g - PI / 2, 2.4), 1], [...doi(...doi(x, y, g, -w * 0.8), g + PI / 2, 2.6), 1]], // prettier-ignore
      (p, q) => (hypot(p - x, q - y) < 1.3 ? T.vua : hypot(p - n, q - n) > r0 ? C.sang : C.vua),
      C.vien,
      255 * mo,
      0.8,
    );
  }
  // sọ rồng nhìn từ trên, mõm hướng theo chiều vòng, hai sừng vắt về sau
  const g = g0 + 0.12;
  const h = g + PI / 2;
  const [sx, sy] = doi(n, n, g, r0);
  const S = (u, v) => [sx + u * cos(h) - v * sin(h), sy + u * sin(h) + v * cos(h)];
  for (const s of [-1, 1]) xuong(m, cong(S(-5, s * 6), S(-17, s * 10), S(-27, s * 19), undefined, 20), (t) => 2.6 * (1 - t * 0.8), mo); // prettier-ignore
  mang(
    m,
    [[...S(25, 0), 1], S(22, 5), S(9, 6.5), [...S(3, 11), 1], S(-6, 9), [...S(-9, 0), 1], S(-6, -9), [...S(3, -11), 1], S(9, -6.5), S(22, -5)], // prettier-ignore
    (p, q) => {
      const v = -(p - sx) * sin(h) + (q - sy) * cos(h);
      return abs(v) < 0.8 ? C.than : v < 0 ? C.bot : C.sang;
    },
    C.vien,
    255 * mo,
    1.1,
  );
  for (const s of [-1, 1]) {
    const [ex, ey] = S(1, s * 5.2);
    m.to((p, q) => {
      const d = hypot(p - ex, q - ey);
      return d > 2.9 ? null : [d < 1.2 ? 0xffffff : d < 2.1 ? T.sang : T.vien, 255 * mo];
    });
    const [a, b] = S(20, s * 2);
    m.to((p, q) => (hypot(p - a, q - b) < 1 ? [C.vien, 255 * mo] : null));
  }
  // tiếng ngâm: cung sóng tím ngoài hàng sườn, đứt quãng
  if (k >= 1)
    for (let i = 0; i < 9; i++) {
      const u = g0 - 0.5 - (i / 9) * DAI * hien;
      if (i / 9 > hien - 0.1) continue;
      net(m, cung(n, n, 88 + k * 1.8, 88 + k * 1.8, u, u + 0.4, 18), (t) => 0.3 + 1.4 * sin(PI * t), [[0, T.sang, 235]], mo); // prettier-ignore
    }
  return xenTron(m, [n, n], 99);
}

/** Chuông đồng treo ở (x, y), nghiêng `g`, cỡ `r`. */
function chuong(m, x, y, g, r, a) {
  const R = (u, v) => [x + (u * cos(g) - v * sin(g)) * r, y + (u * sin(g) + v * cos(g)) * r];
  const [lx, ly] = R(-0.15 * sin(g) * 3, 1.75);
  m.to((p, q) => {
    const d = hypot(p - lx, q - ly);
    return d > r * 0.28 ? null : [d > r * 0.16 ? D.vien : D.sang, a];
  });
  mang(
    m,
    [[...R(-0.3, 0), 1], R(-0.6, 0.35), R(-0.66, 1), [...R(-1, 1.5), 1], [...R(1, 1.5), 1], R(0.66, 1), R(0.6, 0.35), [...R(0.3, 0), 1]], // prettier-ignore
    (p, q) => {
      const [u, v] = [(p - x) * cos(g) + (q - y) * sin(g), (q - y) * cos(g) - (p - x) * sin(g)];
      if (v > r * 1.18 && v < r * 1.34) return D.toi;
      return u < -r * 0.2 ? D.sang : u < r * 0.35 ? D.vua : D.toi;
    },
    D.vien,
    a,
    0.9,
  );
}

/** CT-142 Long Cốt Hộ Mộ: bốn cặp xương sườn khổng lồ trồi từ đất, cong khép trên đầu thành lồng, chuông đồng treo giữa đung đưa, lửa hồn chạy dọc sườn. */
function longSuon(k) {
  const m = new Man(118, 118);
  const n = 59;
  const t = du(k - 2, 4) / 4;
  const p = t * TAU;
  const mo = [1, 1, 1, 1, 1, 1, 0.62, 0.22][k];
  const moc = [0.34, 0.76, 1, 1, 1, 1, 1, 1][k];
  const dy = k >= 6 ? (k - 5) * 5 : 0;
  // bốn cặp theo chiều sâu: i = 0 xa nhất (tối, hẹp), 3 gần nhất
  for (let i = 0; i < 4; i++) {
    const rong = [27, 39, 49, 54][i];
    const day = [84, 90, 97, 105][i] + dy;
    const dinh = [15, 13, 15, 22][i] + dy;
    for (const s of [-1, 1]) {
      const P = cong(
        [n + s * rong * 0.72, day],
        [n + s * rong * 1.16, day - 26],
        [n + s * rong * 1.02, dinh + 8],
        [n + s * (4 + i * 1.5), dinh],
        60,
      );
      const Q = P.slice(0, max(2, floor(P.length * moc)));
      xuong(m, Q, (u) => (2.2 + i * 0.45) * (1 - 0.6 * u * moc), mo * (i < 2 ? 0.8 : 1), i < 2);
      // lửa hồn chạy lên dọc sườn, hai đốm mỗi xương, lặp đúng vòng
      if (k >= 1 && k <= 6)
        for (const e of [0, 0.5]) {
          const q = du(e + t / 2 + i * 0.13, 1);
          if (q > moc - 0.05) continue;
          const [x, y] = P[floor(q * (P.length - 1))];
          m.sao(x, y, q > 0.06 && q < 0.94 ? 2 : 1, T.sang, 0xffffff, 250 * mo);
        }
      // đất mộ đội lên ở chân
      const [cx, cy] = [n + s * rong * 0.72, day];
      m.to((x, y) => {
        const d = hypot((x - cx) / 7.5, (y - cy) / 3.2);
        return d > 1 || y > 116
          ? null
          : [d > 0.75 ? T.vien : y < cy ? 0x7c6470 : 0x4c3848, 235 * mo];
      });
    }
  }
  if (k >= 1 && k <= 6) {
    const g = 0.42 * sin(p);
    const y0 = 17 + dy;
    net(m, [[n, y0 - 4], doi(n, y0 - 4, g + PI / 2, 7)], () => 0.9, [[0, D.toi, 250]], mo);
    chuong(m, ...doi(n, y0 - 4, g + PI / 2, 6), g, 7, 255 * mo);
    // tiếng chuông: hai cung nhỏ hai bên, to nhất lúc chuông tới biên
    for (const s of [-1, 1]) {
      const v = 0.5 + 0.5 * s * -sin(p);
      net(m, cung(n, y0 + 5, 14 + 4 * v, 14 + 4 * v, PI / 2 - s * 1.75, PI / 2 - s * 0.95, 14), () => 0.4 + 0.7 * v, [[0, D.sang, 230]], mo); // prettier-ignore
    }
  }
  return m;
}

const TM = "giao_thu_mo";
const TEN = "Giao Thủ Mộ";
export const CT_THU_MO = {
  "CT-139": the(TM, "huc_mo", 192, 92, 8, [140, 46], cuaMo, `${TEN}: Húc Mộ (charge)`, "hai cánh cửa mộ đá đinh đồng bị ủi trước mũi, nứt dần rồi vỡ bung, sau lưng đất mộ cày hai luống, ma trơi tím", { bam: true }), // prettier-ignore
  "CT-140": the(TM, "tho_tuc", 154, 262, 6, [3, 131], danDoi, `${TEN}: Hàn Giao Thổ Tức (cone)`, "hơi mộ lạnh thổi tung đàn dơi xương bay túa kín nón, càng xa càng lớn, rồi rã thành tro và mảnh cốt"), // prettier-ignore
  "CT-141": the(TM, "long_ngam", 204, 204, 6, [102, 102], vongCot, `${TEN}: Giao Long Ngâm (circleAt)`, "bộ xương cổ long cuộn thành vòng quanh thân, hiện từ sọ tới đuôi, tiếng ngâm làm hàng sườn xoè rung"), // prettier-ignore
  "CT-142": the(TM, "long_cot", 118, 118, 8, [59, 76], longSuon, `${TEN}: Long Cốt Hộ Mộ (buff)`, "bốn cặp xương sườn khổng lồ trồi từ đất khép thành lồng, chuông đồng treo giữa đung đưa, lửa hồn chạy dọc sườn", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
};
