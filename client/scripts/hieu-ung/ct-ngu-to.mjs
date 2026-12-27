// Hiệu ứng CHIÊU TRÙM lô 12 (#2894, mục 100.4): năm chiêu của Ngũ Tổ Tàn Trận (trận đồ vàng cũ, năm màu ngũ hành, tượng binh gốm). Không vẽ thân trùm.
// "Cổ Chiến Trảm" và "Liên Quân Trận" trùng tên với Cổ Chiến Khôi Tướng (CT-64, CT-66) nên cố ý khác hẳn dáng.
import { Man, bam, cung, doi, gay, mang, net } from "./but.mjs";
import { DO, bui, khungHuong, manh, the, xenNon, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, sin } = Math;
const TAU = PI * 2;
const V = { trang: 0xfff8d8, sang: 0xffd868, vua: 0xd09428, toi: 0x74480c, vien: 0x2a1604 };
/** Ngũ hành theo vòng tương sinh: Mộc, Hỏa, Thổ, Kim, Thủy. */
const HANH = [
  { ten: "moc", sang: 0xa8f088, vua: 0x48b048, toi: 0x1c5c2c },
  { ten: "hoa", sang: 0xffc070, vua: 0xf05028, toi: 0x881c10 },
  { ten: "tho", sang: 0xf0d898, vua: 0xb08848, toi: 0x5c4020 },
  { ten: "kim", sang: 0xffffff, vua: 0xb8c4d0, toi: 0x586878 },
  { ten: "thuy", sang: 0xa8dcff, vua: 0x3c80e0, toi: 0x1c3c88 },
];
const MUC = 0x14101c;

/** Một trong năm món binh khí tổ sư: `i` 0 côn gỗ, 1 đao lửa, 2 chuỳ đá, 3 kiếm thép, 4 xoa nước. Gốc cán (x, y), hướng `g`, dài `L`. */
function binhKhi(m, i, x, y, g, L, a) {
  const H = HANH[i];
  const q = (u, v) => doi(...doi(x, y, g, u), g + PI / 2, v);
  const mau = (u, v) => (-(u - x) * sin(g) + (v - y) * cos(g) < 0 ? H.sang : H.vua);
  const can = i === 0 ? L : L * 0.6;
  net(m, [q(0, 0), q(can, 0)], () => (i === 0 ? 4 : 2.8), [[0, MUC, a]]);
  net(m, [q(0, 0), q(can, 0)], () => (i === 0 ? 2.8 : 1.6), [[0.5, i === 0 ? H.sang : V.vua, a], [0, i === 0 ? H.vua : V.toi, a]]); // prettier-ignore
  const M = (P) => mang(m, P, mau, MUC, a, 1.2);
  if (i === 0) for (const u of [0.3, 0.55, 0.8, 0.97]) net(m, [q(L * u, -4), q(L * u, 4)], () => 1.8, [[0, V.sang, a]]); // prettier-ignore
  if (i === 1)
    M([[...q(L * 0.55, -4), 1], q(L * 0.75, -5), [...q(L, -7), 1], q(L * 0.9, 6), q(L * 0.72, 9), [...q(L * 0.55, 4), 1]]); // prettier-ignore
  if (i === 2)
    M([q(L * 0.58, -9), q(L * 0.8, -13), q(L * 0.98, -8), q(L, 0), q(L * 0.98, 8), q(L * 0.8, 13), q(L * 0.58, 9)]); // prettier-ignore
  if (i === 3) {
    M([[...q(L * 0.4, -4), 1], [...q(L * 0.9, -4), 1], [...q(L, 0), 1], [...q(L * 0.9, 4), 1], [...q(L * 0.4, 4), 1]]); // prettier-ignore
    net(m, [q(L * 0.4, -9), q(L * 0.4, 9)], () => 2, [[0, V.sang, a]]);
  }
  if (i === 4) {
    // xoa ba ngạnh: ngạnh giữa dài, hai bên cong ra
    for (const [r, C] of [
      [3.4, [[0, MUC, a]]],
      [2, [[0.5, H.sang, a], [0, H.vua, a]]],
    ])
      for (const s of [-1, 0, 1])
        net(m, [q(L * 0.6, 0), q(L * 0.66, s * 11), q(L * 0.8, s * 12), q(L - abs(s) * 9, s * 9)], (t) => r * (1 - t * 0.7), C); // prettier-ignore
    net(m, [q(L * 0.56, -4), q(L * 0.56, 4)], () => 2, [[0, V.sang, a]]);
  }
}
/** CT-75 Cổ Chiến Trảm: năm món binh khí của năm tổ sư (côn, đao, chuỳ, kiếm, xoa) lần lượt bổ xuống từ trên xuống dưới, mỗi món một màu. */
function namBinh(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const mo = [1, 1, 1, 1, 1, 0.34][k];
  for (let i = 0; i < 5; i++) {
    const q = k - i; // số khung đã qua từ lúc món thứ i chạm đất
    if (q < 0) continue;
    const g = (-46 + i * 23) * DO;
    const H = HANH[i];
    // vết nứt sáng dưới chỗ bổ + mảnh văng
    const mm = mo * max(0.4, 1 - q * 0.15);
    net(m, gay(doi(nx, ny, g, 30), doi(nx, ny, g, 145), 9, 4, i * 3 + 1), (t) => 1.1 + 2.4 * t, [[0.6, H.sang, 240], [0, H.toi, 200]], mm); // prettier-ignore
    for (const s of [-1, 1])
      net(m, gay(doi(nx, ny, g, 104), doi(nx, ny, g + s * 0.17, 140), 4, 3, i + 9), (t) => 1.6 * (1 - t) + 0.4, [[0, H.toi, 215]], mm); // prettier-ignore
    if (q <= 2)
      for (let j = 0; j < 7; j++)
        manh(m, ...doi(nx, ny, g + (bam(i, j) - 0.5) * 0.4, 88 + bam(j, i) * 44 + q * 4), 3.8, i + j + q, [H.sang, H.toi, MUC], 255 * mm); // prettier-ignore
    if (q) continue;
    // vệt quật từ trên xuống, dày ở sát binh khí
    for (const r of [132, 118])
      net(m, cung(nx, ny, r, r, max(-1.02, g - 0.42), g - 0.05, 24), (t) => 0.3 + (r > 125 ? 4.6 : 2.4) * t, [[0.6, 0xffffff, 230], [0, H.sang, 160]]); // prettier-ignore
    binhKhi(m, i, ...doi(nx, ny, g, 12), g, 122, 255);
  }
  return xenNon(m, [nx, ny], 149, PI / 3);
}

/** Tượng binh gốm nhìn nghiêng sang phải: búi tóc, mặt, giáp phiến, vạt giáp, hai chân (h ngù, v vàng, s sáng, g gốm, t tối, m mắt). */
const TUONG = [
  "...hh...",
  "..vvv...",
  ".vvvvv..",
  ".tsssg..",
  ".tssms..",
  "..gss...",
  ".vvvvvv.",
  "ssgtgtgs",
  "sstgtggs",
  "s.gtgt.g",
  ".vvvvvv.",
  ".sgsgsg.",
  ".sgtgtg.",
];
const CHAN = [
  [".ss..gg.", ".sg..gt.", ".sg..gt.", ".ttt.ttt"],
  ["..ssgg..", "..sggt..", "...sgt..", "...tttt."],
];
const GOM = { h: 0xf05028, v: 0xf0b040, s: 0xf0c098, g: 0xb87450, t: 0x70402c, m: MUC };
/** Mũi giáo của tượng binh, tính từ chân lính. */
const MUI_GIAO = [
  [11, -11, 0xffffff],
  [12, -11, 0xffffff],
  [13, -12, 0xffffff],
  [11, -12, 0xb8c4d0],
  [12, -12, 0xffffff],
  [12, -10, V.vien],
  [13, -11, V.vien],
  [11, -10, V.vien],
];
/**
 * Tượng binh gốm: chân (x, y), nhịp bước `b`; viền tối 1 điểm quanh từng khối nên nền cát, nền vàng vẫn tách hình.
 * Thân mờ như bóng ma, chỉ mũ và mũi giáo đặc. `vo` > 0: đầu, thân, chân rời nhau và lăn đi.
 */
function tuongBinh(m, x, y, b, mo, vo = 0, hat = 0, huong = "phai") {
  const cham = (u, v, c, a) => {
    // ghi thẳng để hai mảng chồng nhau không cộng độ đục
    if (u < 0 || v < 0 || u >= m.w || v >= m.h) return;
    const i = (v * m.w + u) * 4;
    m.data.set([c >> 16, (c >> 8) & 255, c & 255, a], i);
  };
  const H = [...TUONG, ...CHAN[b]];
  for (const [r0, r1, dx, dy] of [
    [13, 17, -3 - hat * 2, 0],
    [6, 13, 1, 2],
    [0, 6, 6 + hat * 3, 7],
  ]) {
    const [ox, oy] = [floor(x - 4 + dx * vo), floor(y - 17 + dy * vo)];
    const co = (u, v) => v >= r0 && v < r1 && (H[v]?.[u] ?? ".") !== ".";
    for (let v = r0 - 1; v <= r1; v++)
      for (let u = -1; u <= 8; u++) {
        const mu = v < 3 || vo;
        if (co(u, v)) cham(ox + u, oy + v, GOM[H[v][u]], (mu ? 255 : 156) * mo);
        else if (co(u - 1, v) || co(u + 1, v) || co(u, v - 1) || co(u, v + 1))
          if (v >= r0 || !r0 || vo) cham(ox + u, oy + v, V.vien, (vo ? 235 : 156) * mo);
      }
  }
  if (vo) return;
  // đánh lên / xuống: giáo chĩa theo hướng đòn (xoay quanh tay cầm, hơi ngả ra ngoài), người vẫn đứng
  if (huong !== "phai") {
    const s = huong === "len" ? -1 : 1;
    for (let t = -5; t < 11; t++) {
      const [u, v] = [floor(x + 3 + t / 3), floor(y - 7 + s * t)];
      cham(u, v, 0xd89848, 235 * mo);
      cham(u + 1, v, V.vien, 156 * mo);
    }
    for (const [u, v, c] of MUI_GIAO) cham(floor(x + 3 - v - 7), floor(y - 7 + s * u), c, 255 * mo);
    return;
  }
  // giáo chúc về trước, cán có viền dưới
  for (let t = -5; t < 11; t++) {
    const [u, v] = [floor(x + t), floor(y - 7 - t / 3)];
    cham(u, v, 0xd89848, 235 * mo);
    cham(u, v + 1, V.vien, 156 * mo);
  }
  for (const [u, v, c] of MUI_GIAO) cham(floor(x + u), floor(y + v), c, 255 * mo);
}
/** CT-76 đánh LÊN / XUỐNG: cùng đội hình và nền, lính đứng, hàng xa vẽ trước. */
function tuongTranDoc(k, huong) {
  const K = khungHuong(huong, 252, 62, [4, 31]);
  const m = new Man(K.w, K.h);
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.3][k];
  const dau = [34, 78, 122, 166, 210, 232, 232, 232][k];
  const duoi = max(8, dau - 176);
  m.to((X, Y) => nenTran(...K.vao(X, Y), k, dau, mo));
  const L = [];
  for (let h = 0; h < 3; h++)
    for (let i = 5; i >= 0; i--) {
      const u = dau - 9 - i * 29 - h * 7;
      // chân lính lùi nửa thân về phía trùm / tiến ra để thân nằm giữa chỗ của nó như tờ hướng phải
      const [x, y] = K.ra(huong === "len" ? u - 6 : u + 8, 31 + (h - 1) * 18);
      if (u >= duoi && y >= 18) L.push([x - 2, y, i, h]);
    }
  L.sort((a, b) => a[1] - b[1]);
  for (const [x, y, i, h] of L)
    if (k <= 5) tuongBinh(m, x, y + ((i + k) % 2), (i + k + h) % 2, mo, 0, 0, huong);
    else {
      tuongBinh(m, x, y, 0, mo, k === 6 ? 0.8 : 1.3, bam(i, h, 5));
      for (let j = 0; j < 3; j++)
        manh(m, x + (bam(i, j, h) - 0.6) * (12 + (k - 6) * 10), y - 3 - bam(j, i, h) * 9, 2.8, i + j, [0xe8b088, 0x8c5034, V.vien], 250 * mo); // prettier-ignore
    }
  for (let Y = 0; Y < K.h; Y++)
    for (let X = 0; X < K.w; X++) {
      const [x, y] = K.vao(X + 0.5, Y + 0.5);
      if (abs(y - 31) > 29.6 || x > 247) m.data[(Y * K.w + X) * 4 + 3] = 0;
    }
  return m;
}
/** Nền trận ở toạ độ tờ hướng phải: bụi đường + hai vạch biên. */
function nenTran(x, y, k, dau, mo) {
  const dy = abs(y - 31);
  if (x < 4 || x > dau + 6 || dy > 28.4) return null;
  if (dy > 26.6) return [floor((x - k * 4) / 7) % 2 ? V.sang : V.toi, 215 * mo];
  const s = bam(floor(x / 5 + k), floor(y / 3), 3);
  return s > 0.72 ? [0xe0c088, 92 * mo] : [0x9c7440, 58 * mo];
}
/** CT-76 Liên Quân Trận: ba hàng tượng binh gốm từ chỗ trùm xông ra, chúc giáo chạy hết đường rồi rã thành đầu, thân, chân. */
function tuongTran(k, huong = "phai") {
  if (huong !== "phai") return tuongTranDoc(k, huong);
  const m = new Man(252, 62);
  const [nx, ny] = [4, 31];
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.3][k];
  const dau = [34, 78, 122, 166, 210, 232, 232, 232][k];
  const duoi = max(nx + 4, dau - 176);
  m.to((x, y) => nenTran(x, y, k, dau, mo));
  for (let h = 0; h < 3; h++)
    for (let i = 5; i >= 0; i--) {
      const x = dau - 9 - i * 29 - h * 7;
      const y = ny - 9 + h * 18;
      if (x < duoi) continue;
      if (k <= 5) tuongBinh(m, x, y + ((i + k) % 2), (i + k + h) % 2, mo);
      else {
        tuongBinh(m, x, y, 0, mo, k === 6 ? 0.8 : 1.3, bam(i, h, 5));
        for (let j = 0; j < 3; j++)
          manh(m, x + (bam(i, j, h) - 0.6) * (12 + (k - 6) * 10), y - 3 - bam(j, i, h) * 9, 2.8, i + j, [0xe8b088, 0x8c5034, V.vien], 250 * mo); // prettier-ignore
      }
    }
  for (let y = 0; y < 62; y++)
    for (let x = 0; x < 252; x++)
      if (abs(y + 0.5 - ny) > 29.6 || x > nx + 243) m.data[(y * 252 + x) * 4 + 3] = 0;
  return m;
}
/** CT-77 Ngũ Lôi (MỘT vòng): năm mặt trống sấm quanh vành, sét nối thành ngôi sao năm cánh, rồi một cột sét giáng vào tâm. */
function nguLoi(k) {
  const m = new Man(114, 114);
  const n = 57;
  const mo = [0.85, 1, 1, 1, 1, 0.72, 0.42, 0.2][k];
  const X = [0xffffff, 0xb0e8ff, 0x4890f8, 0x1c3c90];
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    if (d > 54) return null;
    return d > 52.4
      ? [V.sang, 225 * mo]
      : [k >= 4 ? 0x3868c8 : 0x1c2c60, (k === 4 ? 118 : 84) * mo];
  });
  const T = Array.from({ length: 5 }, (_, i) => doi(n, n, -PI / 2 + (i / 5) * TAU, 42));
  // sao năm cánh: mỗi khung thêm cạnh
  const canh = [0, 2, 5, 5, 5, 0, 0, 0][k];
  for (let i = 0; i < canh; i++)
    net(m, gay(T[(i * 2) % 5], T[(i * 2 + 2) % 5], 9, 3.2, i * 5 + k), () => 1.8, [[0.6, X[0], 255], [0.25, X[1], 245], [0, X[2], 170]], k === 4 ? 0.6 : 1); // prettier-ignore
  // trống: mặt da sáng, vành đinh, màu ngũ hành
  for (const [i, [x, y]] of T.entries()) {
    const rung = k >= 1 && k <= 4 ? (i + k) % 2 : 0;
    const r = 8 + rung;
    m.to((u, v) => {
      const d = hypot(u - x, v - y);
      if (d > r) return null;
      if (d > r - 1.2) return [MUC, 250 * mo];
      if (d > r - 3.2)
        return [floor((atan2(v - y, u - x) / TAU) * 12 + 12) % 2 ? V.sang : HANH[i].toi, 250 * mo];
      return [d < 2 ? HANH[i].toi : HANH[i][u + v < x + y ? "sang" : "vua"], 250 * mo];
    });
  }
  // cột sét giáng từ trên xuống tâm, toé rễ
  if (k >= 3 && k <= 5) {
    const B = [[0.6, X[0], 255], [0.28, X[1], 250], [0, X[2], 200]]; // prettier-ignore
    net(m, gay([n + 7, 4], [n, n], 6, 5, k * 7), () => (k === 4 ? 4.4 : 2.4), B, mo);
    if (k >= 4)
      for (let i = 0; i < 8; i++) {
        const g = (i / 8) * TAU + 0.3;
        net(
          m,
          gay([n, n], doi(n, n, g, k === 4 ? 25 : 33), 4, 4, i + k),
          (t) => 2 * (1 - t) + 0.5,
          B,
          mo,
        );
      }
  }
  if (k >= 5)
    for (let i = 0; i < 14; i++) m.sao(...doi(n, n, i * 0.449, 12 + (k - 5) * 10 + bam(i, 2) * 10), 1, X[1], X[0], 250 * mo); // prettier-ignore
  return xenTron(m, [n, n], 54.5);
}

/** Hình của một hành trong ấn: lá, lửa, núi, kiếm, sóng. */
function hinhHanh(m, i, x, y, a) {
  const M = (P, c) => mang(m, P, c, MUC, a, 1);
  const H = HANH[i];
  if (i === 0) {
    M([[x, y - 10, 1], [x + 7, y - 1], [x, y + 8, 1], [x - 7, y - 1]], (u) => (u < x ? H.sang : H.vua)); // prettier-ignore
    net(m, [[x, y - 7], [x, y + 10]], () => 0.8, [[0, H.toi, a]]);
  } else if (i === 1)
    M([[x + 1, y - 11, 1], [x + 6, y - 1], [x + 7, y + 5], [x, y + 9], [x - 7, y + 5], [x - 6, y - 1], [x - 3, y - 4, 1]], (u, v) => (hypot(u - x, v - y - 4) < 3.6 ? H.sang : H.vua)); // prettier-ignore
  else if (i === 2)
    M([[x - 11, y + 8, 1], [x - 4, y - 5, 1], [x, y + 1, 1], [x + 4, y - 9, 1], [x + 11, y + 8, 1]], (u, v) => (v < y - 2 ? H.sang : u < x ? H.vua : H.toi)); // prettier-ignore
  else if (i === 3) {
    M([[x, y - 11, 1], [x + 3, y - 6, 1], [x + 3, y + 4, 1], [x - 3, y + 4, 1], [x - 3, y - 6, 1]], (u) => (u < x ? H.sang : H.vua)); // prettier-ignore
    net(m, [[x - 6, y + 4], [x + 6, y + 4]], () => 1.4, [[0, V.sang, a]]);
    net(m, [[x, y + 5], [x, y + 10]], () => 1.3, [[0, H.toi, a]]);
  } else
    for (const d of [-6, 0, 6])
      net(m, Array.from({ length: 21 }, (_, j) => [x - 10 + j, y + d + 2.6 * sin(j * 0.63)]), () => 1.6, [[0.5, H.sang, a], [0, H.vua, a]]); // prettier-ignore
}
/** CT-78 Ngũ Hành Phong Ấn: vành ấn vàng khắc vạch, năm ấn ngũ hành sáng lên lần lượt, dải tương sinh nối vòng rồi khoá lại. */
function phongAn(k) {
  const m = new Man(258, 258);
  const n = 129;
  const mo = [0.8, 1, 1, 1, 0.34][k];
  const quay = k * 0.09;
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    const g = atan2(y - n, x - n);
    if (d < 41 || d > 126.5) return null;
    if (d > 124 || d < 43) return [V.sang, 235 * mo];
    if (d > 116) {
      // vành khắc: vạch dài ngắn kiểu la bàn, quay chậm
      const t = ((((g + quay) / TAU) * 60) % 1) + 1;
      const c = floor(((g + quay) / TAU) * 60 + 60);
      if (t % 1 < 0.3 && (c % 3 === 0 || d > 120)) return [V.sang, 235 * mo];
      return [V.toi, 120 * mo];
    }
    if (d > 114.5) return [V.vua, 200 * mo];
    if (d < 49 && floor(((g - quay * 2) / TAU) * 40 + 40) % 2) return [V.vua, 150 * mo];
    return [k === 3 ? V.vua : V.toi, (k === 3 ? 84 : 66) * mo];
  });
  const T = Array.from({ length: 5 }, (_, i) => -PI / 2 + (i / 5) * TAU);
  const sangTo = [1, 3, 5, 5, 5][k];
  // dải tương sinh: chuyển màu từ hành này sang hành kia
  for (let i = 0; i < 5; i++) {
    if (k < 1 || i >= sangTo - (k < 2 ? 1 : 0)) continue;
    const [a, b] = [T[i] + 0.24, T[i] + TAU / 5 - 0.24];
    const L = cung(n, n, 92, 92, a, b, 40);
    net(m, L.slice(0, 21), () => 2.2, [[0.55, HANH[i].sang, 235], [0, HANH[i].toi, 200]], mo); // prettier-ignore
    net(m, L.slice(20), () => 2.2, [[0.55, HANH[(i + 1) % 5].sang, 235], [0, HANH[(i + 1) % 5].toi, 200]], mo); // prettier-ignore
  }
  // sao tương khắc: khoá ở khung 3
  if (k === 3)
    for (let i = 0; i < 5; i++) {
      const [p, q] = [doi(n, n, T[i], 72), doi(n, n, T[(i + 1) % 5], 72)];
      const giua = doi(n, n, T[i] + PI / 5, 50);
      net(m, [p, giua, q], () => 1.6, [
        [0.4, V.trang, 250],
        [0, V.sang, 210],
      ]);
    }
  for (const [i, g] of T.entries()) {
    const [x, y] = doi(n, n, g, 92);
    const bat = i < sangTo;
    // hình rực ở khung vừa sáng và khung khoá, giữa hai lúc đó dịu lại cho thấy người đứng trong ấn
    const vuaSang = bat && (k === 0 || k === 3 || i >= [1, 3, 5, 5, 5][k - 1]);
    m.to((u, v) => {
      const d = hypot(u - x, v - y);
      if (d > 18) return null;
      if (d > 16.8) return [MUC, 240 * mo];
      if (d > 14.6) return [bat ? V.sang : V.toi, 245 * mo];
      return [bat ? HANH[i].toi : MUC, (vuaSang ? 130 : 40) * mo];
    });
    if (bat) hinhHanh(m, i, x, y, (vuaSang ? 255 : 95) * mo);
  }
  for (let y = 0; y < 258; y++)
    for (let x = 0; x < 258; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 40.6 || d > 127.5) m.data[(y * 258 + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-79 Thần Giáp Ngũ Tổ: năm mảnh cổ giáp vàng (mũ trụ, hai giáp vai, hai giáp chân) bay vào vị trí quanh thân, tia vàng nối các mảnh. */
function thanGiap(k) {
  const m = new Man(120, 120);
  const [nx, ny] = [60, 62];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.72, 0.3][k];
  const p = ((k - 2) / 4) * TAU;
  const xa = [4, 2, 0, 0, 0, 0, 2, 4][k];
  const nh = k >= 2 && k <= 5 ? sin(p) * 1.6 : 0;
  // tia nối: chạy vòng qua năm mảnh, đốm sáng trôi theo
  const D = [[nx, ny - 40], [nx + 42, ny - 14], [nx + 31, ny + 34], [nx - 31, ny + 34], [nx - 42, ny - 14]]; // prettier-ignore
  if (k >= 1)
    for (let i = 0; i < 5; i++) {
      const [a, b] = [D[i], D[(i + 1) % 5]];
      net(m, [a, b], () => 1, [[0, V.sang, 200]], mo);
      const t = (((k - 2) / 4) % 1) + (k < 2 ? 1 : 0);
      m.sao(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 3, V.sang, V.trang, 250 * mo);
    }
  const loe = (g) => 3 * max(0, cos(p - g)); // ánh lướt qua từng mảnh
  const to = (i, s, cx, cy) => (x, y, e) => {
    if (e < 2.2) return V.sang;
    if (abs((x - cx) * s + (y - cy) - 4 + loe(i * 1.26) * 3) < 1.6) return V.trang;
    return (x - cx) * s + (y - cy) * 0.6 < 0 ? V.vua : V.toi;
  };
  const M = (P, f) => mang(m, P, f, V.vien, 255 * mo, 1.2);
  // mũ trụ: chỏm tròn, sừng cong hai bên, ngù đỏ
  const y0 = ny - 40 - xa + nh;
  for (const s of [-1, 1]) M([[nx + s * 8, y0 + 3, 1], [nx + s * 17, y0 + 1], [nx + s * 21, y0 - 11, 1], [nx + s * 14, y0 - 4], [nx + s * 8, y0 - 4, 1]], V.sang); // prettier-ignore
  M([[nx - 12, y0 + 7, 1], [nx - 11, y0 - 4], [nx, y0 - 12], [nx + 11, y0 - 4], [nx + 12, y0 + 7, 1], [nx, y0 + 3, 1]], to(0, 1, nx, y0)); // prettier-ignore
  net(m, [[nx, y0 - 11], [nx - 3, y0 - 17]], (t) => 2.6 - t * 1.4, [[0, 0xf05028, 255]], mo); // prettier-ignore
  m.sao(nx, y0 - 2, 2, HANH[4].sang, 0xffffff, 255 * mo);
  for (const s of [-1, 1]) {
    // giáp vai ba lớp lợp
    const [x1, y1] = [nx + s * (42 + xa), ny - 14 - nh];
    for (const j of [2, 1, 0])
      M([[x1 - s * 11, y1 - 9 + j * 6, 1], [x1 + s * 4, y1 - 11 + j * 6], [x1 + s * (12 - j), y1 - 1 + j * 6, 1], [x1 + s * 2, y1 + 5 + j * 5], [x1 - s * 9, y1 + 2 + j * 6, 1]], to(1 + (s < 0 ? 3 : 0), s, x1, y1 + j * 6)); // prettier-ignore
    // giáp chân
    const [x2, y2] = [nx + s * (31 + xa), ny + 36 + nh * 0.6 + xa * 0.4];
    M([[x2 - 8, y2 - 13, 1], [x2 + 8, y2 - 13, 1], [x2 + 9, y2 - 2], [x2 + 5, y2 + 12, 1], [x2 - 5, y2 + 12, 1], [x2 - 9, y2 - 2]], to(2 + (s < 0 ? 1 : 0), s, x2, y2)); // prettier-ignore
  }
  if (k === 0) for (let i = 0; i < 6; i++) bui(m, nx + (i - 2.5) * 14, ny + 48, 5, 110, V.sang);
  return m;
}

const NT = "ngu_to_tan_tran";
const TEN = "Ngũ Tổ Tàn Trận";
export const CT_NGU_TO = {
  "CT-75": the(NT, "co_chien_tram", 154, 262, 6, [3, 131], namBinh, `${TEN}: Cổ Chiến Trảm (cone)`, "năm món binh khí tổ sư (côn, đao, chuỳ, kiếm, xoa) lần lượt bổ xuống từ trên xuống dưới, mỗi món một màu"), // prettier-ignore
  "CT-76": the(NT, "lien_quan_tran", 252, 62, 8, [4, 31], tuongTran, `${TEN}: Liên Quân Trận (line)`, "ba hàng tượng binh gốm xông ra chúc giáo chạy hết đường rồi rã thành đầu, thân, chân gốm (vẽ nửa cỡ)", { ti_le: 2, doc: true }), // prettier-ignore
  "CT-77": the(NT, "ngu_loi", 114, 114, 8, [57, 57], nguLoi, `${TEN}: Ngũ Lôi (rain)`, "năm mặt trống sấm quanh vành, sét nối thành sao năm cánh rồi giáng một cột vào tâm (hình của một vòng)"), // prettier-ignore
  "CT-78": the(NT, "ngu_hanh_phong_an", 258, 258, 5, [129, 129], phongAn, `${TEN}: Ngũ Hành Phong Ấn (ring)`, "vành ấn vàng khắc vạch, năm ấn ngũ hành sáng lần lượt, dải tương sinh nối vòng rồi khoá (vẽ nửa cỡ)", { ti_le: 2 }), // prettier-ignore
  "CT-79": the(NT, "than_giap_ngu_to", 120, 120, 8, [60, 62], thanGiap, `${TEN}: Thần Giáp Ngũ Tổ (buff)`, "năm mảnh cổ giáp vàng (mũ trụ, hai vai, hai chân) bay vào quanh thân, tia vàng nối các mảnh", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
};
