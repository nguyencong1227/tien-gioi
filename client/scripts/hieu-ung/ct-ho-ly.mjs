// Hiệu ứng CHIÊU TRÙM lô 14 (#2894, mục 100.4): ba chiêu của Ngọc Diện Hồ Cơ (hồ hoả hồng, hoa đào, lụa) và năm chiêu của Vạn Tướng Hồ Vương (mặt nạ, chín đuôi bạc, tím). Không vẽ thân trùm.
// Hai trùm có ba chiêu TRÙNG TÊN (Huyễn ảnh, Mị thuật, Hóa hình) nên cố ý khác hẳn dáng: bầy hồ chạy vòng / hai vành mặt nạ; quạt lụa / chín đuôi; hoa đào nở / mặt nạ tách đôi.
import { Man, bam, cong, cung, doi, mang, net } from "./but.mjs";
import { DO, bui, manh, the, xenNon, xenTron } from "./ct-but.mjs";
import { MAT_NA_139, VAN_TUONG_139 } from "./ct-chuan-139-lo1.mjs";
import { MI_THUAT_139 } from "./ct-chuan-139-lo4.mjs";

const { PI, abs, atan2, cos, floor, hypot, min, sin } = Math;
const TAU = PI * 2;
const H = { trang: 0xfff4f4, sang: 0xffb4c8, vua: 0xf0608c, toi: 0x8c2050, vien: 0x3c0c28 };
const L = { trang: 0xfff4d0, sang: 0xffc070, vua: 0xf07838, toi: 0x90281c };
const T = { trang: 0xffffff, sang: 0xd8d0f4, vua: 0xa088dc, toi: 0x54389c, vien: 0x1c1038 };
const V = { sang: 0xffe088, vua: 0xd8a030, toi: 0x7c4c10 };
const D = { trang: 0xffe8e0, sang: 0xff7868, vua: 0xd02840, toi: 0x680c24 };

/** Hồ ly chạy sang phải (h lông, s sáng, t tối, m mắt); hai nhịp chân. */
const HO = [
  "................h.h...",
  "...............hhhhh..",
  ".ss............hhhmhh.",
  "sssh.........hhhhhhsss",
  "ssshhhh..hhhhhhhhsss..",
  ".sshhhhhhhhhhhhhhs....",
  "...hhhhhhhhhhhhhss....",
  "....tt.hhhhhsshhh.....",
];
const CHAN = [
  ["......hh.hh...hhhh....", ".....tt...t......ttt.."],
  ["........hhhh.hhh......", ".........tt.tt........"],
];
/** Mặt nạ: hồ ly (tai nhọn, má son), quỷ (sừng, nanh), võ tướng (mũ, râu). v viền trán, d son, m hốc mắt. */
const NA = [
  ["s.........s", "ss.......ss", "sdsssssssds", "sssssdsssss", "ssmmsssmmss", "sdsmmsmmsds", "sddsssssdds", ".ssssmssss.", "..ssddsss..", "....sss...."], // prettier-ignore
  ["v.........v", "vv.......vv", ".vvhhhhhvv.", "hhhhhhhhhhh", "hdmmhhhmmdh", "hhdmmhmmdhh", "hhhhhmhhhhh", ".hsdddddsh.", ".hsdddddsh.", "...hhhhh..."], // prettier-ignore
  ["....ddd....", "..vvvdvvv..", ".vvvvvvvvv.", "vsssssssssv", "vsmmsssmmsv", ".sssssssss.", ".ssssmssss.", ".smmmdmmms.", "..mm...mm..", "..m.....m.."], // prettier-ignore
];

/** Vẽ hình bằng BẢN ĐỒ ĐIỂM tâm (x, y), viền 1 điểm tự sinh; `lat` = quay mặt sang trái; `cot(u)` lọc cột (mặt nạ vỡ đôi). */
function hinh(m, B, x, y, C, vien, a, lat = false, cot = () => true) {
  const [w, h] = [B[0].length, B.length];
  const [ox, oy] = [floor(x - w / 2), floor(y - h / 2)];
  const co = (u, v) => ((cot(u) && B[v]?.[u]) || ".") !== ".";
  for (let v = -1; v <= h; v++)
    for (let u = -1; u <= w; u++) {
      const px = ox + (lat ? w - 1 - u : u);
      if (co(u, v)) m.phu(px, oy + v, C[B[v][u]], a);
      else if (co(u - 1, v) || co(u + 1, v) || co(u, v - 1) || co(u, v + 1))
        m.phu(px, oy + v, vien, a);
    }
}
/** Ngọn hồ hoả cao `h` mọc từ (x, y) theo hướng `g`. */
const lua = (m, x, y, g, h, r, C, a, lac = 0) =>
  net(m, cong([x, y], doi(...doi(x, y, g, h * 0.5), g + PI / 2, r * 0.7 + lac), doi(x, y, g, h), undefined, 14), (t) => r * (1 - t) ** 0.8 + 0.3, [[0.7, C.trang, 250], [0.3, C.sang, 240], [0, C.vua, 215]], a); // prettier-ignore
/** Cánh hoa đào rơi. */
const canh = (m, x, y, r, g, a) => manh(m, x, y, r, g, [H.trang, H.sang, H.toi], a);
/** Bông đào năm cánh. */
function hoa(m, x, y, r, g, a) {
  for (let i = 0; i < 5; i++) {
    const [u, v] = doi(x, y, g + (i / 5) * TAU, r * 0.62);
    m.to((p, q) => {
      const d = hypot(p - u, q - v) / (r * 0.52);
      return d < 1 ? [d > 0.72 ? H.vua : H.trang, a] : null;
    });
  }
  m.to((p, q) => (hypot(p - x, q - y) < r * 0.3 ? [V.vua, a] : null));
}

/** CT-94 Huyễn ảnh (Hồ Cơ): năm bóng hồ ly lửa hồng chạy vòng quanh trùm, vòng chạy nở dần, đuôi lửa quét kín vành rồi bóng tan thành cánh đào. */
function bayHo(k) {
  const m = new Man(214, 214);
  const [nx, ny] = [107, 107];
  const mo = [0.85, 1, 1, 1, 1, 0.75, 0.3][k];
  const R = [44, 56, 68, 78, 84, 86, 88][k];
  const q0 = k * 0.5 - PI / 2;
  // đất cháy hồng: mảng quét của đuôi lửa, dày ở sát bóng hồ
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    if (r < 30.5 || r > min(104.5, R + 21)) return null;
    const g = ((((atan2(y - ny, x - nx) - q0) / TAU) * 5) % 1 + 1) % 1; // prettier-ignore
    if (r > min(104.5, R + 21) - 1.6) return [H.sang, 210 * mo];
    const e = g + (bam(floor(r / 4), floor(g * 9), k) - 0.5) * 0.25;
    return e > 0.62 ? [H.vua, 118 * mo] : e > 0.3 ? [H.vua, 78 * mo] : [H.toi, 46 * mo];
  });
  for (let i = 0; i < 5; i++) {
    const g = q0 + (i / 5) * TAU;
    // lưỡi lửa kéo sau đuôi
    for (let j = 1; j < 9; j++) {
      const a = g - j * 0.115 - 0.12;
      const [x, y] = doi(nx, ny, a, R + (j % 2 ? 3 : -4));
      if (k < 6) lua(m, x, y, a - 0.6 + (j % 2) * 0.5, (17 - j) * 0.95, 3.9 - j * 0.3, { trang: 0xffdce4, sang: 0xff90ac, vua: H.vua }, mo * (1 - j * 0.06)); // prettier-ignore
    }
    const [x, y] = doi(nx, ny, g, R);
    if (k < 5) hinh(m, [...HO, ...CHAN[(k + i) % 2]], x, y, { h: L.vua, s: L.trang, t: L.toi, m: H.vien }, H.vien, 255 * mo, sin(g) > 0); // prettier-ignore
    else
      for (let j = 0; j < 9; j++)
        canh(m, ...doi(x, y, j * 0.7 + i, 4 + (k - 5) * 6 + bam(i, j) * 9), 3, j * 1.3 + k, 250 * mo); // prettier-ignore
  }
  for (let y = 0; y < 214; y++)
    for (let x = 0; x < 214; x++)
      if (hypot(x + 0.5 - nx, y + 0.5 - ny) < 30) m.data[(y * 214 + x) * 4 + 3] = 0;
  return xenTron(m, [nx, ny], 105);
}

/** CT-95 Mị thuật (Hồ Cơ): cây quạt lụa khổng lồ xoè ra đúng hình nón, mặt quạt vẽ hoa đào; quạt phất một cái thì cánh hoa bay ra khỏi tranh. */
function quatLua(k) {
  const m = new Man(152, 264);
  const [nx, ny] = [2, 132];
  const mo = [1, 1, 1, 1, 0.75, 0.3][k];
  const mo_ = [18, 42, 58, 58, 58, 58][k] * DO; // nửa góc đã xoè
  const N = 12; // số nếp gấp
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    const g = atan2(y - ny, x - nx);
    if (abs(g) > mo_ || r < 54) return null;
    const u = ((g / mo_ + 1) / 2) * N;
    const n = u - floor(u);
    const R = 147 - 5 * abs(n - 0.5) * 2; // mép quạt gợn theo nếp
    if (r > R) return null;
    if (r > R - 3) return [V.vua, 235 * mo];
    if (r < 57) return [V.toi, 225 * mo];
    if (r > 128 && r < 130) return [H.toi, 130 * mo];
    return floor(u) % 2 ? [H.vua, 112 * mo] : [H.sang, 116 * mo];
  });
  // nan quạt
  for (let i = 0; i <= N; i += 2) {
    const g = (i / N - 0.5) * 2 * mo_ * 0.985;
    const ria = i === 0 || i === N;
    net(m, [doi(nx, ny, g, 8), doi(nx, ny, g, ria ? 145 : 140)], () => (ria ? 2.6 : 1.5), [[0.55, V.sang, 250], [0, V.toi, 245]], mo); // prettier-ignore
  }
  m.to((x, y) => (hypot(x - nx - 7, y - ny) < 4.5 ? [hypot(x - nx - 7, y - ny) < 2 ? H.trang : V.vua, 255 * mo] : null)); // prettier-ignore
  // cành đào vẽ trên lụa, theo độ xoè
  const P = (g, r) => doi(nx, ny, (g / 58) * mo_, r);
  if (k >= 1) {
    net(m, [P(-44, 70), P(-28, 84), P(-8, 88), P(10, 102), P(30, 104)], (t) => 2.2 - t * 1.4, [[0, H.vien, 225]], mo); // prettier-ignore
    net(m, [P(-20, 86), P(-14, 104), P(-18, 120)], (t) => 1.5 - t * 0.7, [[0, H.vien, 215]], mo);
  }
  const BONG = [[-34, 80, 8], [-17, 118, 9], [-6, 90, 7], [12, 104, 9], [31, 104, 8], [40, 82, 6], [-46, 112, 6]]; // prettier-ignore
  BONG.forEach(([g, r, c], i) => {
    if (k >= 2 && k <= 3) hoa(m, ...P(g, r), c, i, 250 * mo);
    if (k === 1) hoa(m, ...P(g, r), c * 0.55, i, 250 * mo);
    if (k >= 4)
      for (let j = 0; j < 5; j++) canh(m, ...P(g + (bam(i, j) - 0.5) * 16, min(141, r + (k - 3) * 11 + bam(j, i) * 14)), 3.6, j + i + k, 250 * mo); // prettier-ignore
  });
  // khung phất: ba làn gió mị chạy dọc mặt quạt
  if (k === 3)
    for (const r of [72, 97, 137])
      net(m, cung(nx, ny, r, r, -0.92, 0.92), (t) => 2.2 * sin(PI * t) + 0.3, [[0.4, H.trang, 235], [0, H.sang, 200]], mo); // prettier-ignore
  return xenNon(m, [nx, ny], 148.5, PI / 3);
}

/** CT-96 Hóa hình (Hồ Cơ): chỗ đáp xuống nở bung một đoá đào năm cánh, nhuỵ vàng bắn ra, dải lụa cuộn vòng ngoài rồi cánh rụng. */
function hoaNo(k) {
  const m = new Man(184, 184);
  const [nx, ny] = [92, 92];
  const mo = [1, 1, 1, 1, 1, 0.7, 0.28][k];
  const R = [24, 50, 74, 86, 88, 88, 88][k];
  const xoay = -PI / 2 + k * 0.05;
  for (let i = 0; i < 5; i++) {
    const g = xoay + (i / 5) * TAU;
    const roi = k >= 5 ? (k - 4) * 3 : 0;
    const q = (u, v) => doi(...doi(nx, ny, g, u * (R - roi) + roi), g + PI / 2, v * R);
    const C = [[...q(0.06, 0), 1], q(0.3, 0.2), q(0.68, 0.38), q(0.94, 0.24), [...q(0.86, 0), 1], q(0.94, -0.24), q(0.68, -0.38), q(0.3, -0.2)]; // prettier-ignore
    mang(m, C, (x, y) => {
      const r = hypot(x - nx, y - ny) / R;
      return [r < 0.42 ? H.vua : r < 0.72 ? H.sang : H.trang, r < 0.42 ? 150 : 105];
    }, H.vua, 235 * mo, 1.8); // prettier-ignore
    for (const v of [-0.16, 0, 0.16])
      net(m, [q(0.2, v * 0.3), q(0.45, v), q(0.7, v * 1.25)], (t) => 1.1 - t * 0.6, [[0, H.vua, 190]], mo); // prettier-ignore
  }
  // nhuỵ: mười lăm sợi vàng
  const n = [0.5, 0.42, 0.38, 0.36, 0.34, 0.3, 0.3][k] * R;
  for (let i = 0; i < 15; i++) {
    const g = xoay + (i / 15) * TAU + 0.2;
    const d = doi(nx, ny, g, n * (0.8 + (i % 3) * 0.14));
    net(m, [doi(nx, ny, g, 4), d], () => 1, [[0, V.vua, 235]], mo);
    m.sao(...d, 1, V.vua, V.sang, 255 * mo);
  }
  m.to((x, y) => (hypot(x - nx, y - ny) < 6 ? [hypot(x - nx + 1, y - ny + 1) < 3 ? V.sang : V.vua, 255 * mo] : null)); // prettier-ignore
  // khói hoá hình lúc đáp, rồi cánh rụng quanh vành
  if (k < 2) for (let i = 0; i < 7; i++) bui(m, ...doi(nx, ny, i * 0.9 + k, 12 + k * 26), 11 + k * 3, 150 - k * 50, H.sang); // prettier-ignore
  if (k >= 2)
    for (let i = 0; i < 16; i++)
      canh(m, ...doi(nx, ny, i * 0.393 + k * 0.16, 52 + ((i * 7 + k * 9) % 34)), 3.4, i * 1.1 + k * 0.6, 245 * mo); // prettier-ignore
  return xenTron(m, [nx, ny], 90);
}

const MAU_NA = [
  { s: T.trang, h: T.sang, d: D.vua, m: T.vien, v: V.vua },
  { s: T.trang, h: T.vua, d: D.vua, m: T.vien, v: V.sang },
  { s: 0xffd8b0, h: T.sang, d: D.vua, m: T.vien, v: V.vua },
];
/** CT-97 Huyễn ảnh vạn tướng (Hồ Vương): hai vành mặt nạ quay NGƯỢC chiều (trong sáu, ngoài mười hai) treo bằng tơ tím giật từ trùm; tơ đứt thì mặt nạ vỡ đôi. */
function vanTuong(k) {
  const m = new Man(224, 224);
  const [nx, ny] = [112, 112];
  const mo = [0.9, 1, 1, 1, 0.8, 0.3][k];
  const Ra = [62, 88, 109, 109, 109, 109][k];
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    if (r < 30.5 || r > Ra) return null;
    if (r > Ra - 1.8) return [T.sang, 220 * mo];
    const s = sin(atan2(y - ny, x - nx) * 6 + r * 0.09 - k * 0.8);
    return s > 0.35 ? [T.vua, 118 * mo] : [T.toi, 118 * mo];
  });
  const vanh = (so, r, q, loai) => {
    for (let i = 0; i < so; i++) {
      const g = q + (i / so) * TAU;
      const [x, y] = doi(nx, ny, g, r);
      if (k < 4) net(m, [doi(nx, ny, g, 32), doi(nx, ny, g, r - 6)], () => 0.8, [[0, T.sang, 205]], mo); // prettier-ignore
      const j = (i + loai) % 3;
      const tach = k >= 4 ? (k - 3) * 3 : 0;
      if (!tach) hinh(m, NA[j], x, y, MAU_NA[j], T.vien, 255 * mo);
      else
        for (const s of [-1, 1])
          hinh(m, NA[j], x + s * tach, y + (s > 0 ? tach : 0), MAU_NA[j], T.vien, 255 * mo, false, (u) => (s < 0 ? u < 5 : u > 5)); // prettier-ignore
    }
  };
  vanh(6, [44, 47, 50, 50, 50, 50][k], -PI / 2 + k * 0.13, 0);
  if (k >= 1) vanh(12, [0, 74, 92, 92, 92, 92][k], -PI / 2 + 0.26 - k * 0.11, 1);
  return xenTron(m, [nx, ny], 110);
}

/** CT-98 Mị thuật (Hồ Vương): CHÍN cái đuôi bạc phóng ra xoè kín hình nón, uốn sóng lệch pha, chót đuôi thắp hồ hoả tím rồi bung thành đốm. */
function chinDuoi(k) {
  const m = new Man(152, 264);
  const [nx, ny] = [2, 132];
  const mo = [1, 1, 1, 1, 0.5, 0.22][k];
  const R = [48, 92, 138, 138, 136, 134][k];
  for (const i of [-4, 4, -3, 3, -2, 2, -1, 1, 0]) {
    const g = i * 12.4 * DO;
    const S = Array.from({ length: 34 }, (_, j) => {
      const t = j / 33;
      return doi(...doi(nx, ny, g, 6 + t * (R - 6)), g + PI / 2, sin(t * 6.4 - k * 1.5 + i * 0.9) * 4.2 * t); // prettier-ignore
    });
    const be = (t) => (R / 138) * 9.6 * min(1, 0.12 + 1.6 * t ** 2.4) * (t > 0.74 ? ((1 - t) / 0.26) ** 0.62 : 1) + 0.4; // prettier-ignore
    net(
      m,
      S,
      be,
      [
        [0.58, T.trang, 118],
        [0.3, T.sang, 118],
        [0.13, T.toi, 118],
        [0, T.vien, 205],
      ],
      mo,
    );
    // chót đuôi đặc, sợi lông giữa
    net(m, S.slice(26), (t) => be(0.79 + t * 0.21) + 0.6, [[0.35, T.trang, 252], [0.18, T.sang, 250], [0, T.vien, 250]], mo); // prettier-ignore
    net(m, S.slice(4, 25), (t) => 1.1 * sin(PI * t) + 0.2, [[0, T.toi, 170]], mo);
    const [x, y] = S[33];
    if (k === 2 || k === 3) lua(m, ...doi(x, y, g, -3), g, 10, 3, { trang: T.trang, sang: H.sang, vua: H.vua }, 1); // prettier-ignore
    if (k >= 4) for (let j = 0; j < 4; j++) m.sao(...doi(nx, ny, g + (bam(i + 9, j) - 0.5) * 0.18, 96 + bam(j, i + 9) * 46), j % 2 ? 1 : 2, H.vua, H.trang, 250 * mo); // prettier-ignore
  }
  return xenNon(m, [nx, ny], 148.5, PI / 3);
}

/** CT-99 Hóa hình (Hồ Vương): mặt nạ hồ ly lớn đập xuống chỗ đáp, nứt giữa rồi hai nửa trượt ra hai bên lộ luồng sáng; sóng chấn mang mười ngọn hồ hoả ra mép. */
function matNaVo(k) {
  const m = new Man(194, 194);
  const [nx, ny] = [97, 97];
  const mo = [1, 1, 1, 1, 0.72, 0.28][k];
  const R = [26, 48, 72, 90, 93, 93][k];
  const tach = [0, 1, 9, 21, 30, 35][k];
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    if (r > R) return null;
    if (r > R - 2.4) return [T.trang, 225 * mo];
    if (r > R - 9) return [T.vua, 130 * mo];
    return [T.toi, 112 * mo];
  });
  for (let i = 0; i < 10; i++) {
    const g = (i / 10) * TAU + 0.31;
    if (k >= 1) lua(m, ...doi(nx, ny, g, R - 16), g, 14, 4.4, { trang: T.trang, sang: T.sang, vua: T.vua }, mo, k % 2 ? 2 : -2); // prettier-ignore
  }
  // luồng sáng giữa hai nửa
  if (k >= 1)
    m.to((x, y) => {
      const [u, v] = [abs(x - nx) / (tach + 1.5), abs(y - ny) / (k >= 4 ? 26 : 38)];
      if (u > 1 || v > 1 || u > 1 - v * v) return null;
      return [u < 0.4 ? H.trang : H.sang, (u < 0.4 ? 215 : 150) * mo];
    });
  // hai nửa mặt nạ
  for (const s of [-1, 1]) {
    const q = (u, v) => [nx + s * (tach + u), ny + v + (k >= 2 ? (k - 1) * 1.5 * (s > 0 ? 1 : 0.4) : 0)]; // prettier-ignore
    const nut = [q(0, 34), q(3 * s, 24), q(-2 * s, 14), q(3 * s, 4), q(-2 * s, -6), q(2 * s, -16)].map((p) => [...p, 1]); // prettier-ignore
    mang(m, [[...q(1, -20), 1], q(12, -22), [...q(23, -42), 1], q(31, -20), q(31, 2), q(20, 20), ...nut], (x, y) => {
      const [u, v] = [s * (x - nx) - tach, y - ny];
      if (v < -20 && u > 17 && u < 25 && v > -32) return D.vua; // lòng tai
      return u > 24 || v > 18 ? T.sang : T.trang;
    }, T.vien, 255 * mo, 1.7); // prettier-ignore
    // hốc mắt xếch, má son, chấm trán
    mang(m, [[...q(6, -1), 1], q(14, -8), [...q(25, -13), 1], q(18, -1)], T.vien, null, 255 * mo);
    net(m, [q(8, -13), q(16, -18), q(26, -21)], (t) => 1.8 * sin(PI * t) + 0.5, [[0, D.vua, 255]], mo); // prettier-ignore
    for (const v of [5, 10])
      net(m, [q(16, v + 1), q(29, v - 4)], (t) => 1.6 - t, [[0, D.vua, 255]], mo);
    net(m, [q(4, 21), q(9, 18)], () => 1.2, [[0, D.toi, 255]], mo);
  }
  return xenTron(m, [nx, ny], 95);
}

/** CT-100 Gọi Ngân Hồ: hai đốm lửa bạc quay vòng âm dương rồi đứng yên, từ mỗi đốm hiện ra một hồ ly bạc NGỒI quay lưng vào nhau. */
function goiHo(k) {
  const m = new Man(118, 100);
  const [nx, ny] = [59, 60];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.65, 0.28][k];
  const F = { trang: 0xffffff, sang: 0xc8e4ff, vua: 0x78a8f0 };
  net(m, cung(nx, ny + 26, 50, 9, 0, TAU), () => 1.3, [[0, F.vua, 210]], mo);
  for (const s of [-1, 1]) {
    const hien = [0, 0, 0, 0.45, 0.8, 1, 1, 1][k];
    if (k <= 3) {
      const g = k * 1.05 + (s > 0 ? PI : 0) - 0.6;
      const [r, e] = [[34, 28, 25, 27][k], [0.5, 0.6, 0.6, 0.3][k]];
      const x = nx + cos(g) * r;
      const y = ny - 2 + sin(g) * r * e;
      const D_ = cung(nx, ny - 2, r, r * e, g - 1.5, g, 24);
      net(m, D_, (t) => 6 * t ** 1.4 + 0.3, [[0.5, F.trang, 235], [0, F.vua, 190]], mo * (k === 3 ? 0.5 : 1)); // prettier-ignore
      if (k < 3) lua(m, x, y + 4, -PI / 2, 20, 6.4, F, mo, s * 2);
    }
    if (!hien) continue;
    // hồ ly ngồi: mặt quay ra ngoài, đuôi dựng cong vào giữa, chót đuôi thắp lửa
    const q = (u, v) => [nx + s * (22 + u), ny + 26 - v];
    const a = 255 * mo * hien;
    net(m, cong(q(-6, 3), q(-22, 4), q(-20, 24), q(-11, 32), 30), (t) => 5.6 * sin(PI * (0.12 + t * 0.86)) ** 0.8 + 0.5, [[0.4, T.trang, 255], [0, T.sang, 255]], (mo * hien)); // prettier-ignore
    mang(m, [[...q(12, 0), 1], q(10, 14), q(9, 24), q(1, 27), q(-5, 16), q(-10, 7), [...q(-10, 0), 1]], (x) => (s * (x - nx) - 22 > 4 ? T.trang : T.sang), T.vien, a, 1.3); // prettier-ignore
    mang(m, [[...q(18, 27), 1], q(10, 24), q(1, 26), [...q(-1, 41), 1], q(4, 35), [...q(8, 42), 1], q(11, 33)], (x) => (s * (x - nx) - 22 > 3 ? T.trang : T.sang), T.vien, a, 1.3); // prettier-ignore
    net(m, [q(7, 30), q(10, 29)], () => 1.1, [[0, T.vien, 255]], mo * hien);
    net(m, [q(3, 1), q(5, 12)], () => 0.8, [[0, T.vua, 230]], mo * hien);
    if (k >= 4 && k <= 6) lua(m, ...q(-11, 32), -PI / 2, 15 + (k % 2) * 3, 4.2, F, mo, k % 2 ? 1 : -1); // prettier-ignore
  }
  if (k >= 6) for (let i = 0; i < 12; i++) m.sao(...doi(nx, ny, i * 0.524, 24 + (k - 6) * 10 + bam(i, 2) * 12), i % 3 ? 1 : 2, F.vua, F.trang, 250 * mo); // prettier-ignore
  return m;
}

/** CT-101 Yêu huyết tái sinh (Hồ Vương): hồ ly bạc cuộn tròn ngủ quanh một viên HUYẾT CHÂU, thân phập phồng theo nhịp châu đập, giọt máu từ ngoài chảy ngược vào châu. */
function cuonHo(k) {
  const m = new Man(120, 120);
  const [nx, ny] = [67, 58];
  const mo = [0.7, 1, 1, 1, 1, 1, 0.65, 0.25][k];
  const p = ((k - 2) / 4) * TAU;
  const tho = k >= 1 && k <= 5 ? cos(p) : 0;
  const no = k >= 6 ? (k - 5) * 4 : [5, 2, 0, 0, 0, 0][k];
  // giọt máu bay vào, mỗi vòng lặp đi hết một phần tám vòng tròn và nửa quãng
  if (k >= 1 && k <= 5)
    for (let i = 0; i < 8; i++) {
      const t = ((((k - 2) / 4 + (i % 2) * 0.5) % 1) + 1) % 1;
      const g = (i / 8) * TAU + 0.2;
      const r = 49 - t * 26;
      net(m, [doi(nx, ny, g - 0.1, r + 7), doi(nx, ny, g, r)], (u) => 0.4 + u * 2, [[0.5, D.sang, 250], [0, D.vua, 235]], mo); // prettier-ignore
    }
  const q = (g, r) => [nx + cos(g) * (r + no), ny + sin(g) * (r + no) * 0.86];
  // thân cuộn: từ mông (dưới phải) vòng qua trên tới vai (dưới trái)
  const than = Array.from({ length: 60 }, (_, i) => q(0.95 - (i / 59) * 4.4, 32));
  const day = (t) => (8.4 + tho * 1.2) * (0.82 + 0.18 * sin(PI * t));
  net(m, than, (t) => day(t) + 1.5, [[0, T.vien, 250]], mo);
  net(
    m,
    than,
    day,
    [
      [0.62, T.trang, 255],
      [0.25, T.sang, 255],
      [0, T.vua, 255],
    ],
    mo,
  );
  for (let i = 0; i < 9; i++) {
    const g = 0.5 - i * 0.44;
    net(m, [q(g, 36 + tho), q(g - 0.13, 40 + tho)], () => 0.8, [[0, T.vua, 235]], mo);
  }
  // đuôi xù quấn từ mông xuống dưới, phủ trước mũi
  const duoi = Array.from({ length: 40 }, (_, i) => q(0.75 + (i / 39) * 2.75, 32 + (i / 39) * 27 + tho)); // prettier-ignore
  const xu = (t) => (10.5 + tho) * sin(PI * (0.12 + t * 0.87)) ** 0.75;
  net(m, duoi, (t) => xu(t) + 1.5, [[0, T.vien, 250]], mo);
  net(
    m,
    duoi,
    xu,
    [
      [0.5, T.sang, 255],
      [0, T.vua, 255],
    ],
    mo,
  );
  net(m, duoi.slice(27), (t) => xu(0.69 + t * 0.31) * 0.92, [[0, T.trang, 255]], mo);
  // đầu gối lên đuôi: hai tai, mắt nhắm
  const [hx, hy] = q(2.5, 30);
  mang(m, [[hx - 12, hy - 15, 1], [hx - 5, hy - 9], [hx + 2, hy - 10], [hx + 8, hy - 17, 1], [hx + 11, hy - 4], [hx + 9, hy + 5], [hx + 2, hy + 12, 1], [hx - 8, hy + 6], [hx - 12, hy - 3]], (x, y) => (y > hy + 3 ? T.trang : x < hx ? T.sang : T.trang), T.vien, 255 * mo, 1.5); // prettier-ignore
  for (const s of [-1, 1])
    net(m, [[hx + s * 5 - 2.5, hy - 1], [hx + s * 5, hy + 1], [hx + s * 5 + 2.5, hy - 1]], () => 0.9, [[0, D.toi, 255]], mo); // prettier-ignore
  m.phu(hx + 1.5, hy + 9, D.toi, 255 * mo);
  // huyết châu
  const r0 = 11.4 + tho * 2;
  m.to((x, y) => {
    const d = hypot(x - nx, y - ny);
    if (d < r0) return [hypot(x - nx + 4, y - ny + 5) < 3 ? D.trang : d > r0 - 1.6 ? D.toi : hypot(x - nx + 2, y - ny + 2) < r0 * 0.6 ? D.sang : D.vua, 255 * mo]; // prettier-ignore
    return d < r0 + 4 ? [D.vua, 95 * mo] : null;
  });
  if (k >= 6) for (let i = 0; i < 12; i++) m.sao(...doi(nx, ny, i * 0.524 + 0.2, 20 + (k - 6) * 14 + bam(i, 3) * 14), i % 3 ? 1 : 2, D.sang, D.trang, 250 * mo); // prettier-ignore
  return m;
}

const HC = "ngoc_dien_ho_co";
const HV = "van_tuong_ho_vuong";
const [TC, TV] = ["Ngọc Diện Hồ Cơ", "Vạn Tướng Hồ Vương"];
export const CT_HO_LY = {
  "CT-94": the(HC, "huyen_anh", 214, 214, 7, [107, 107], bayHo, `${TC}: Huyễn ảnh (ring)`, "năm bóng hồ ly lửa chạy vòng quanh trùm, vòng nở dần, đuôi lửa hồng quét kín vành rồi tan thành cánh đào (vẽ nửa cỡ)", { ti_le: 2 }), // prettier-ignore
  "CT-95": the(HC, "mi_thuat", 152, 264, 6, [2, 132], quatLua, `${TC}: Mị thuật (cone)`, "quạt lụa khổng lồ xoè đúng hình nón, mặt quạt vẽ cành đào, phất một cái thì cánh hoa bay ra khỏi tranh", { u: MI_THUAT_139 }), // prettier-ignore
  "CT-96": the(HC, "hoa_hinh", 184, 184, 7, [92, 92], hoaNo, `${TC}: Hóa hình (blink)`, "chỗ đáp nở bung một đoá đào năm cánh, nhuỵ vàng bắn ra, khói hồng tan, cánh rụng quanh vành"), // prettier-ignore
  "CT-97": the(HV, "huyen_anh", 224, 224, 6, [112, 112], vanTuong, `${TV}: Huyễn ảnh vạn tướng (ring)`, "hai vành mặt nạ hồ, quỷ, tướng quay ngược chiều, treo bằng tơ tím, tơ đứt thì vỡ đôi (vẽ nửa cỡ)", { ti_le: 2, u: VAN_TUONG_139 }), // prettier-ignore
  "CT-98": the(HV, "mi_thuat", 152, 264, 6, [2, 132], chinDuoi, `${TV}: Mị thuật (cone)`, "chín cái đuôi bạc phóng ra xoè kín nón, uốn sóng lệch pha, chót đuôi thắp hồ hoả rồi bung thành đốm"), // prettier-ignore
  "CT-99": the(HV, "hoa_hinh", 194, 194, 6, [97, 97], matNaVo, `${TV}: Hóa hình (blink)`, "mặt nạ hồ ly lớn đập xuống, nứt giữa rồi hai nửa trượt ra, sóng chấn mang mười ngọn hồ hoả ra mép", { u: MAT_NA_139 }), // prettier-ignore
  "CT-100": the(HV, "chan_than_goi", 118, 100, 8, [59, 60], goiHo, `${TV}: Gọi Ngân Hồ (summon)`, "hai đốm lửa bạc quay vòng rồi mỗi đốm hiện ra một hồ ly bạc ngồi, chót đuôi thắp lửa"), // prettier-ignore
  "CT-101": the(HV, "yeu_huyet", 120, 120, 8, [67, 58], cuonHo, `${TV}: Yêu huyết tái sinh (heal)`, "hồ ly bạc cuộn tròn quanh viên huyết châu, thân phập phồng theo nhịp châu đập, giọt máu chảy ngược vào", { pha: { lap: [2, 5] } }), // prettier-ignore
};
