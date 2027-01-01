// Hiệu ứng CHIÊU TRÙM lô 13 (#2894, mục 100.4): năm chiêu của Tàn hồn Yêu Hoàng (vàng đế vương, son, ngọc, hồn hổ cam, hồn bằng băng). Không vẽ thân trùm.
import { LAM_THE_139 } from "./ct-chuan-139.mjs";
import { Man, bam, cong, cung, doi, mang, net, nhieu } from "./but.mjs";
import { DO, manh, the, xenLan, xenNon, xenTron } from "./ct-but.mjs";
import { hon } from "./ct-ho-hoang.mjs";
import { THIEN_MON_139 } from "./ct-chuan-139-lo1.mjs";

const { PI, abs, atan2, cos, floor, hypot, min, sin } = Math;
const TAU = PI * 2;
const V = { trang: 0xfffbe0, sang: 0xffe088, vua: 0xd8a030, toi: 0x7c4c10, vien: 0x2c1808 };
const S = { sang: 0xf87058, vua: 0xc02c28, toi: 0x601018 };
const N = { sang: 0xb8f8d8, vua: 0x48b890, toi: 0x186048 };
const L = { trang: 0xfff4c8, sang: 0xffc060, vua: 0xf07820, toi: 0x8c2c10 };
const B = { trang: 0xffffff, sang: 0xc8ecff, vua: 0x78b8e8, toi: 0x2c5c98, vien: 0x0c1c38 };
const MUC = 0x1c1420;

/** CT-89 Yêu Hoàng Lâm Thế: thanh mũ miện vàng cong quét ra xa, sau nó MƯỜI MỘT chuỗi ngọc rủ về phía trùm. */
function mienLuu(k) {
  const m = new Man(170, 294);
  const [nx, ny] = [1, 147];
  const mo = [1, 1, 1, 0.8, 0.3][k];
  const R = [66, 118, 158, 158, 158][k];
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    const g = abs(atan2(y - ny, x - nx)) / DO;
    if (r < 24 || r > R || g > 59) return null;
    return [g > 57 ? V.sang : S.toi, (g > 57 ? 200 : 58) * mo];
  });
  // chuỗi ngọc: hạt tròn xen kẽ son, ngọc, vàng; chuỗi giữa dài hơn hai bên
  for (let i = -5; i <= 5; i++) {
    const g = i * 10.6 * DO;
    const dai = min(R - 26, 96 - abs(i) * 5);
    const lac = (r) => g + 0.035 * sin(r * 0.06 + k * 1.7) * ((R - r) / 60);
    net(m, Array.from({ length: 20 }, (_, j) => doi(nx, ny, lac(R - (j / 19) * dai), R - (j / 19) * dai)), () => 0.6, [[0, V.vua, 210]], mo); // prettier-ignore
    for (let j = 0; j * 12 + 13 < dai; j++) {
      const r = R - 13 - j * 12;
      const C = [S, N, V][(j + abs(i)) % 3];
      const [x, y] = doi(nx, ny, lac(r), r);
      m.to((u, v) => {
        const d = hypot(u - x, v - y);
        if (d > 3.5) return null;
        return [d > 2.5 ? MUC : u + v < x + y - 1 ? C.sang : C.vua, 245 * mo];
      });
    }
  }
  // thanh miện: ba lớp, hai đầu cuộn, giữa gắn ngọc
  for (const [r, w, C] of [
    [R + 3, 6.4, [[0, V.vien, 255]]],
    [R + 3, 5, [[0.55, V.sang, 255], [0, V.vua, 255]]], // prettier-ignore
  ])
    net(m, cung(nx, ny, r, r, -58 * DO, 58 * DO, 60), () => w, C, mo);
  for (let i = -5; i <= 5; i++) {
    const [x, y] = doi(nx, ny, i * 10.6 * DO, R + 3);
    m.to((u, v) => (hypot(u - x, v - y) < 2.6 ? [i % 2 ? N.vua : S.vua, 255 * mo] : null));
  }
  if (k >= 2)
    for (let i = 0; i < 16; i++) m.sao(...doi(nx, ny, (bam(i, k) - 0.5) * 1.95, 60 + bam(k, i) * 90), i % 3 ? 1 : 2, V.sang, V.trang, 250 * mo); // prettier-ignore
  return xenNon(m, [nx, ny], 168.5, PI / 3);
}

/** Cổng trời nhìn chếch: hai cột son, mái cong hai tầng, cánh cửa đinh vàng. Chân ở (x, y), `ty` cỡ. */
function congTroi(m, x, y, ty, a) {
  const q = (u, v) => [x + u * ty, y + v * ty];
  const M = (P, c, day = 1.1) => mang(m, P.map(([u, v, nh]) => [...q(u, v), nh]), c, V.vien, a, day); // prettier-ignore
  M([[-15, 0, 1], [-15, -24, 1], [15, -24, 1], [15, 0, 1]], (u) => (abs(u - x) < 0.8 ? V.vien : S.vua)); // prettier-ignore
  for (const s of [-1, 1])
    for (const v of [-19, -13, -7])
      for (const u of [4, 9])
        m.to((c, d) => (hypot(c - x - s * u * ty, d - y - v * ty) < 1.1 ? [V.sang, a] : null));
  for (const s of [-1, 1]) M([[s * 14, 2, 1], [s * 14, -27, 1], [s * 19, -27, 1], [s * 19, 2, 1]], (u) => ((u - x) * s < 16 * ty ? V.sang : V.vua)); // prettier-ignore
  M([[-29, -29, 1], [-17, -31], [-12, -38, 1], [12, -38, 1], [17, -31], [29, -29, 1], [22, -25, 1], [-22, -25, 1]], (_u, v) => (v < y - 31 * ty ? N.vua : N.toi)); // prettier-ignore
  M([[-19, -41, 1], [-9, -43], [0, -50, 1], [9, -43], [19, -41, 1], [13, -37, 1], [-13, -37, 1]], (_u, v) => (v < y - 43 * ty ? N.sang : N.vua)); // prettier-ignore
}
/** CT-90 Thiên Môn Áp Đỉnh: BỐN cổng trời từ trên cao ập xuống bốn phía, chạm đất thì vành sáng khoá bốn cổng lại. */
function thienMon(k) {
  const m = new Man(290, 290);
  const n = 145;
  const mo = [0.9, 1, 1, 0.3][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    if (d < 46 || d > 143.5) return null;
    if (d > 141 || d < 48) return [V.sang, 235 * mo];
    if (d > 134 && floor((atan2(y - n, x - n) / TAU) * 72 + 72) % 2) return [V.vua, 200 * mo];
    // sóng nện: chạm đất thì gợn vành
    if (k >= 2 && abs(((d - 46) % 22) - 11) < 1.3) return [V.sang, 108 * mo];
    return [V.toi, 62 * mo];
  });
  const cao = [18, 9, 0, 0][k];
  for (let i = 0; i < 4; i++) {
    const [x, y] = doi(n, n, i * (PI / 2) - PI / 4, 97);
    m.to((u, v) => {
      const e = hypot((u - x) / 36, (v - y - 24) / 10);
      return e < 1 ? [MUC, 120 * mo] : null;
    });
    if (k >= 2)
      for (let j = 0; j < 9; j++) manh(m, x + (j - 4) * 9, y + 28 + bam(i, j) * 8, 3.6, i + j, [V.sang, V.toi, V.vien], 250 * mo); // prettier-ignore
    if (k < 2)
      for (const s of [-1, 0, 1]) net(m, [[x + s * 17, y - cao - 34], [x + s * 17, y - cao - 50]], (t) => 1.7 * (1 - t) + 0.2, [[0, V.sang, 215]], mo); // prettier-ignore
    congTroi(m, x, y + 22 - cao, 1.2, 255 * (k === 0 ? 0.45 : mo));
  }
  // khoá: bốn dải sáng nối cổng này sang cổng kia
  if (k === 2)
    for (let i = 0; i < 4; i++) {
      const g = i * (PI / 2) - PI / 4;
      net(m, cung(n, n, 97, 97, g + 0.44, g + PI / 2 - 0.44, 40), () => 2.2, [[0.5, V.trang, 250], [0, V.sang, 200]]); // prettier-ignore
    }
  for (let y = 0; y < 290; y++)
    for (let x = 0; x < 290; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 45.5 || d > 143.8) m.data[(y * 290 + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-91 Hồn Hổ Hoàng: hai vuốt hồn hổ chồm tới trước, hai sườn lửa vằn đen chạy dọc hai bên trùm, đuôi vằn quất phía sau. */
function honHo(k) {
  const m = new Man(216, 102);
  const [nx, ny] = [160, 51];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.6, 0.25][k];
  const p = ((k - 2) / 4) * TAU;
  const dai = [0.55, 0.85, 1, 1, 1, 1, 1, 1][k];
  for (const s of [-1, 1]) {
    // sườn: dải lửa từ vai ra sau, mép ngoài thành lưỡi lửa
    m.to((x, y) => {
      const u = (nx + 20 - x) / (128 * dai); // 0 vai .. 1 hông
      if (u < 0 || u > 1) return null;
      const v = (y - ny) * s;
      const trong = 21 + 5 * u;
      const song = 3.4 * abs(sin(u * 9 + p * 0.5)) + 1.5 * sin(u * 13 - p);
      const ngoai = 24 + 17 * sin(PI * min(1, u * 0.86 + 0.14)) ** 0.7 + song;
      if (v < trong || v > ngoai) return null;
      if (v > ngoai - 2) return [L.sang, 225 * mo];
      // vằn đen vuốt chéo, trôi về sau
      const c = (((u * 7 - (v - trong) * 0.035 - (k - 2) / 4) % 1) + 1) % 1;
      const w = 0.34 * min(1, (ngoai - v) / 9);
      if (c < w) return [MUC, 235 * mo];
      return [v > ngoai - 7 ? L.vua : L.sang, 215 * mo];
    });
    // chân trước: bắp lửa + bàn vuốt, hai chân so le theo nhịp
    const x0 = nx + 25 + 7 * sin(p + (s > 0 ? PI : 0));
    const y0 = ny + s * 24;
    if (k <= 5) {
      net(m, [[nx + 4, ny + s * 30], [x0, y0]], (t) => 7 - t, [[0.4, L.sang, 240], [0, L.vua, 240]], mo); // prettier-ignore
      m.to((u, v) => {
        const e = hypot((u - x0 - 3) / 10, (v - y0) / 9.5);
        return e < 1 ? [e > 0.86 ? L.toi : L.trang, 250 * mo] : null;
      });
      for (const j of [-1, 0, 1]) {
        const g = j * 0.42;
        mang(m, [[...doi(x0 + 9, y0 + j * 5.4, g, 12), 1], doi(x0 + 10, y0 + j * 5.4, g + 1.4, 2.6), [...doi(x0 + 9, y0 + j * 5.4, g + PI, 1), 1], doi(x0 + 10, y0 + j * 5.4, g - 1.4, 2.6)], () => 0xffffff, MUC, 255 * mo, 1); // prettier-ignore
      }
    }
  }
  // đuôi vằn uốn sóng
  const D = Array.from({ length: 30 }, (_, i) => {
    const t = i / 29;
    return [nx - 62 - t * 88 * dai, ny + 13 * t * sin(t * 4.4 - p)];
  });
  net(m, D, (t) => 5 - 2 * t, [[0, L.toi, 240]], mo);
  net(
    m,
    D,
    (t) => 3.8 - 1.6 * t,
    [
      [0.4, L.sang, 250],
      [0, L.vua, 250],
    ],
    mo,
  );
  for (let i = 4; i < 29; i += 5) {
    const [a, b] = [D[i], D[i + 1] ?? D[i]];
    const g = atan2(b[1] - a[1], b[0] - a[0]) + PI / 2;
    net(m, [doi(...a, g, -3.6), doi(...a, g, 3.6)], () => 1.5, [[0, MUC, 250]], mo);
  }
  return xenLan(m, [nx, ny], 99);
}

/** Bóng chim bằng nhìn từ trên: sải cánh `S0`, đầu chúc xuống. */
function chimBang(m, x, y, s0, cup, a) {
  const C = (u, v) => (v < y ? B.sang : B.vua);
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      // lông cánh mọc dọc xương cánh: đầu cánh dài và vươn ngang, sát thân ngắn và chĩa ra sau
      const g = -PI / 2 + s * (1.5 - i * 0.2 - cup);
      const o = [x + s * (17 - i * 2.8) * s0, y - (7 - i * 0.8) * s0];
      const dai = (29 - i * 2.4) * s0;
      const q = (u, v) => doi(...doi(...o, g, u), g + PI / 2, v);
      mang(m, [[...q(0, 0), 1], q(dai * 0.55, -2.9 * s0), [...q(dai, 0), 1], q(dai * 0.55, 2.9 * s0)], C, i === 0 ? B.vien : B.toi, a, 0.8); // prettier-ignore
    }
  // đuôi quạt, thân, đầu mỏ chúc xuống
  for (const j of [-1, 0, 1]) mang(m, [[x, y - 4 * s0, 1], [x + (j * 6 - 3) * s0, y - 17 * s0], [x + j * 9 * s0, y - 22 * s0, 1], [x + (j * 6 + 3) * s0, y - 17 * s0]], C, B.vien, a, 1); // prettier-ignore
  mang(m, [[x, y - 9 * s0], [x + 5 * s0, y], [x + 4 * s0, y + 9 * s0], [x, y + 17 * s0, 1], [x - 4 * s0, y + 9 * s0], [x - 5 * s0, y]], (u, v) => (v > y + 11 * s0 ? V.sang : u < x ? B.trang : B.sang), B.vien, a, 1.1); // prettier-ignore
}
/** CT-92 Hồn Bằng Lão Tổ (MỘT vòng): hồn chim bằng băng từ trên cao bổ xuống to dần, mỏ chạm tâm thì vỡ thành vành lông băng. */
function honBang(k) {
  const m = new Man(114, 114);
  const n = 57;
  const mo = [0.8, 1, 1, 1, 0.9, 0.7, 0.45, 0.2][k];
  const R = [24, 34, 44, 54, 54, 54, 54, 54][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    if (d > R) return null;
    if (d > R - 1.6) return [B.trang, 220 * mo];
    return [nhieu(x * 0.1, y * 0.1, 2) > 0.5 ? B.vua : B.toi, (k >= 3 ? 96 : 66) * mo];
  });
  if (k <= 3) chimBang(m, n, [22, 30, 40, 42][k], [0.45, 0.72, 1, 1.04][k], [0, 0, 0.1, 0.35][k], [200, 240, 255, 255][k]); // prettier-ignore
  if (k >= 3) {
    // vành lông băng vỡ ra, sóng gợn
    const r = [0, 0, 0, 20, 30, 38, 43, 46][k];
    net(m, cung(n, n, r + 6, r + 6, 0, TAU), () => 1.6, [[0.4, B.trang, 240], [0, B.sang, 200]], mo); // prettier-ignore
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU + 0.13;
      const q = (u, v) => doi(...doi(n, n, g, u), g + PI / 2, v);
      if (k > 3) mang(m, [[...q(r - 12, 0), 1], q(r - 3, -3), [...q(r + 5, 0), 1], q(r - 3, 3)], (_u, v) => (v < n ? B.trang : B.sang), B.toi, 245 * mo, 1); // prettier-ignore
    }
  }
  return xenTron(m, [n, n], 54.5);
}

/** CT-93 Yêu Hoàng Tụ Hồn: mũ miện lưu (ván phẳng, chuỗi ngọc rủ hai đầu) treo trên đỉnh, năm dải hồn từ vành đất uốn bay lên nạp vào miện, ngọc giữa miện bừng theo nhịp. */
function tuHon(k) {
  const m = new Man(118, 120);
  const [nx, ny] = [59, 66];
  const mo = [0.7, 1, 1, 1, 1, 1, 0.6, 0.25][k];
  const p = ((k - 2) / 4) * TAU;
  const y0 = ny - 44 + [8, 3, 0, 0, 0, 0, -1, -3][k] + (k >= 2 && k <= 5 ? 1.5 * sin(p) : 0);
  net(m, cung(nx, ny + 38, 48, 11, 0, TAU), () => 1.5, [[0.4, V.trang, 235], [0, V.vua, 210]], mo); // prettier-ignore
  for (let i = 0; i < 5; i++) {
    // dải thứ i: gốc rải trên vành, uốn ra ngoài rồi chụm về miện; dải giữa đi sau lưng nên chỉ còn nét mảnh
    const j = i - 2;
    const D = cong([nx + j * 22, ny + 38 + (2 - abs(j)) * 4], [nx + j * 29, ny + 6], [nx + j * 25, ny - 30], [nx + j * 5, y0 + 9], 40); // prettier-ignore
    if (k >= 1 && k <= 6 && j) net(m, D, (t) => 1.5 - t * 0.7, [[0.4, V.sang, 200], [0, V.vua, 150]], mo); // prettier-ignore
    if (!j || k < 1 || k > 5) continue;
    for (const le of [0, 0.5]) {
      const t = ((((k - 2) / 4) * 0.5 + le + i * 0.13) % 1 + 1) % 1; // prettier-ignore
      const c = min(39, floor(t * 40));
      const g = atan2(D[c + 1][1] - D[c][1], D[c + 1][0] - D[c][0]);
      hon(m, ...D[c], g, 13, 4.2 - t * 1.6, i % 2 ? L : { trang: 0xffffff, sang: B.sang, vua: B.vua, toi: B.toi }, mo * min(1, t * 6 + 0.2)); // prettier-ignore
    }
  }
  // miện lưu nhìn chếch: ván miện phẳng, hai đầu rủ chuỗi ngọc đung đưa, chỏm mũ vàng đai son, trâm ngang
  const M = (P, c, day = 1.2) => mang(m, P, c, V.vien, 255 * mo, day);
  const lac = k >= 2 && k <= 5 ? sin(p) : 0;
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = nx + s * (16.5 + i * 5.5);
      for (let h = 0; h < 4; h++) {
        const [u, v] = [x + lac * h * 0.5, y0 - 5.5 + h * 4];
        m.to((a, b) => {
          const d = hypot(a - u, b - v);
          return d < 1.5 ? [[N.sang, 0xffffff, S.sang][(h + i) % 3], 255 * mo] : d < 2.4 ? [V.vien, 230 * mo] : null; // prettier-ignore
        });
      }
    }
  M([[nx - 11, y0 + 8, 1], [nx - 12, y0 - 2], [nx - 9, y0 - 9, 1], [nx + 9, y0 - 9, 1], [nx + 12, y0 - 2], [nx + 11, y0 + 8, 1]], (x, y) => (y > y0 + 3 ? S.vua : x < nx - 2 ? V.sang : V.vua)); // prettier-ignore
  net(m, [[nx - 17, y0 - 0.5], [nx + 17, y0 - 0.5]], () => 1.6, [[0.6, V.trang, 255], [0, V.toi, 255]], mo); // prettier-ignore
  M([[nx - 27, y0 - 14, 1], [nx + 27, y0 - 14, 1], [nx + 31, y0 - 8, 1], [nx - 31, y0 - 8, 1]], (_x, y) => (y > y0 - 10.4 ? V.sang : S.vua)); // prettier-ignore
  const r = 3.2 + 1.1 * cos(p);
  m.to((x, y) => {
    const d = hypot(x - nx, y - y0 + 0.5);
    return d < r ? [d < r * 0.5 ? 0xffffff : N.vua, 255 * mo] : null;
  });
  if (k >= 6)
    for (let i = 0; i < 12; i++) m.sao(...doi(nx, ny - 6, i * 0.524, 26 + (k - 6) * 12 + bam(i, 1) * 10), i % 3 ? 1 : 2, V.sang, V.trang, 250 * mo); // prettier-ignore
  return m;
}

const YH = "tan_hon_yeu_hoang";
const TEN = "Tàn hồn Yêu Hoàng";
export const CT_YEU_HOANG = {
  "CT-89": the(YH, "yeu_hoang_lam_the", 170, 294, 5, [1, 147], mienLuu, `${TEN}: Yêu Hoàng Lâm Thế (cone)`, "thanh miện vàng cong quét ra xa, sau nó mười một chuỗi ngọc rủ lắc về phía trùm", { u: LAM_THE_139 }), // prettier-ignore
  "CT-90": the(YH, "thien_mon_ap_dinh", 290, 290, 4, [145, 145], thienMon, `${TEN}: Thiên Môn Áp Đỉnh (ring)`, "bốn cổng trời từ trên cao ập xuống bốn phía, chạm đất thì dải sáng khoá bốn cổng (vẽ nửa cỡ)", { ti_le: 2, u: THIEN_MON_139 }), // prettier-ignore
  "CT-91": the(YH, "hon_ho_hoang", 216, 102, 8, [160, 51], honHo, `${TEN}: Hồn Hổ Hoàng (charge)`, "hai vuốt hồn hổ chồm tới trước, hai sườn lửa vằn đen hai bên trùm, đuôi vằn quất phía sau", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-92": the(YH, "hon_bang_lao_to", 114, 114, 8, [57, 57], honBang, `${TEN}: Hồn Bằng Lão Tổ (rain)`, "hồn chim bằng băng bổ xuống to dần, mỏ chạm tâm thì vỡ thành vành lông băng (hình của một vòng)"), // prettier-ignore
  "CT-93": the(YH, "yeu_hoang_tu_hon", 118, 120, 8, [59, 66], tuHon, `${TEN}: Yêu Hoàng Tụ Hồn (heal)`, "mũ miện lưu ván phẳng rủ chuỗi ngọc treo trên đỉnh, các dải hồn từ vành đất uốn bay lên nạp vào miện", { pha: { lap: [2, 5] } }), // prettier-ignore
};
