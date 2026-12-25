// DẤU HIỆU TRẠNG THÁI, lô 2 (#2944, mục 100.4): trạng thái CÓ LỢI của người chơi, phù chín hệ và dấu chín hệ.
// Trên thân người (khung 56x44, neo (28, 30) = gốc người chơi; thanh máu ở -30 nên bốn hàng trên cùng bỏ trống). `lop: "sau"` = vẽ sau lưng nhân vật:
//   hộ thể = vỏ cầu mỏng quanh người | tăng tốc = luồng gió quanh chân | hồi phục = lá non và dấu cộng bay lên | hộ đạo = hào quang sau đầu
//   cường lực = mũi tên lửa đẩy LÊN hai bên (ngược với suy yếu) | vận khí = khí xoáy tụ vào ngực | phù = lá bùa lơ lửng cạnh vai.
// Dấu hệ nằm ở hàng chấm TRÊN thanh máu của quái (khung 18x18, neo ở tâm) nên không tranh chỗ với bảy hình quanh thân của lô 1.
import { Man, Truong, bam } from "./but.mjs";
import { vien } from "./tr-co-hai.mjs";

const { PI, abs, atan2, cos, floor, hypot, sin } = Math;
const TAU = PI * 2;
const W = 56;
const H = 44;
const KHUNG = 8;
const frac = (v) => v - floor(v);
/** Dán hình chấm điểm `S` (mỗi ký tự một màu trong `P`) với góc trên trái (x, y). */
const dan = (m, S, x, y, P, a = 255) =>
  S.forEach((h, j) => {
    for (let i = 0; i < h.length; i++)
      if (P[h[i]] !== undefined) m.phu(floor(x) + i, floor(y) + j, P[h[i]], a);
  });

/** TR-08 Hộ thể: vỏ cầu ngọc mỏng, vệt sáng chạy vòng quanh, mặt trong gần như trong suốt. */
function hoThe(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  m.to((x, y) => {
    const [dx, dy] = [(x - 28) / 20.5, (y - 24) / 18.2];
    const d = hypot(dx, dy);
    if (d > 1.06) return null;
    if (d > 1) return [0x5a3a08, 190]; // viền sẫm: vỏ vàng không chìm trên tuyết
    const g = frac((atan2(dy, dx) / TAU + 1 - t) * 1);
    if (d > 0.93)
      return [g < 0.16 ? 0xffffff : g < 0.34 ? 0xfff0a8 : 0xf0c048, g < 0.34 ? 255 : 215];
    if (d > 0.86) return [0xffe9a0, 90];
    // vệt bóng cong ở vai trái, như mặt kính
    if (d > 0.72 && d < 0.79 && dx < -0.2 && dy < -0.25) return [0xffffff, 190];
    return [0xffe08a, 22];
  });
  return m;
}

/** TR-09 Tăng tốc: hai luồng gió xanh ngọc cuốn quanh cổ chân, đuôi mảnh dần. */
function gio(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  for (const [i, [rx, ry, y]] of [
    [21, 5, 37],
    [14, 3.6, 33],
  ].entries()) {
    const T = new Truong(W, H);
    for (const nua of [0, 0.5]) {
      const dau = TAU * ((t + nua) * (i ? -1 : 1) + i * 0.2);
      const ds = Array.from({ length: 25 }, (_, j) => {
        const g = dau - (i ? -1 : 1) * (j / 24) * 2.2;
        return [28 + cos(g) * rx, y + sin(g) * ry];
      });
      T.net(
        ds,
        (u) => 1.7 * (1 - u) ** 0.6 + 0.2,
        (u) => 1 - u * 0.8,
      );
    }
    m.do(T, [
      [0.62, 0xffffff, 255],
      [0.34, 0x8ff5d0, 255],
      [0, 0x38b48c, 220],
    ]);
  }
  return vien(m, 0x0a3a30, 150);
}

const LA = ["...ab", ".aabb", "aabbc", "abbc.", "bc..."];
const CONG = ["..a..", "..b..", "abbba", "..b..", "..a.."];
/** TR-10 Hồi phục: lá non và dấu cộng sáng bay lên hai bên người, mờ dần ở trên. */
function hoi(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  for (const [x, lui, la] of [
    [5, 0, 1],
    [11, 0.5, 0],
    [46, 0.25, 1],
    [42, 0.75, 0],
    [50, 0.62, 0],
  ]) {
    const u = frac(t + lui);
    const px = x + sin(TAU * u) * 1.4;
    const py = 35 - u * 26;
    const a = u > 0.8 ? 195 : 255;
    if (la) dan(m, LA, px - 2, py - 2, { a: 0xe4ffb0, b: 0x6ee05a, c: 0x2f9a3c }, a);
    else dan(m, CONG, px - 2, py - 2, { a: 0x7cf07a, b: 0xffffff }, a);
  }
  return vien(m, 0x0c3a14);
}

/** TR-11 Hộ đạo: hào quang vàng sau đầu, mười hai tia dài ngắn xen nhau quay chậm. */
function haoQuang(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  const [cx, cy] = [28, 20.5];
  m.to((x, y) => {
    const d = hypot(x - cx, y - cy);
    // quay đúng hai tia mỗi vòng lặp: tia dài về chỗ tia dài
    const g = frac((atan2(y - cy, x - cx) / TAU + 1 - t / 6) * 12);
    const dai = floor(((atan2(y - cy, x - cx) / TAU + 1 - t / 6) * 12) % 2) === 0;
    if (d < 10.6) return null;
    if (d < 12) return [0xfff6c0, 255];
    if (d < 13) return [0xe0a830, 255];
    const R = dai ? 15.4 : 14.4;
    const rong = 0.36 * (1 - (d - 13) / (R - 12.6));
    return d < R && abs(g - 0.5) < rong ? [dai ? 0xffe27a : 0xe0a830, 255] : null;
  });
  return vien(m, 0x4a2c04, 170);
}

/** TR-12 Cường lực: mỗi bên người một cột mũi tên đỏ vàng đẩy LÊN, sáng dần khi lên. */
function cuong(k) {
  const m = new Man(W, H);
  const t = k / 4;
  for (const cx of [7.5, 48.5])
    for (let i = 0; i < 2; i++) {
      const u = frac(t / 2 + i / 2);
      const y = 35 - u * 13;
      const a = u > 0.88 || u < 0.08 ? 200 : 255;
      for (let d = -4; d <= 4; d++)
        for (let j = 0; j < 3; j++)
          m.phu(
            cx + d,
            y + abs(d) * 0.75 + j,
            j === 0 ? (u > 0.5 ? 0xfff2a0 : 0xffc04a) : j === 1 ? 0xff8a30 : 0xc8281c,
            a,
          );
    }
  return vien(m, 0x3c0808);
}

/** TR-13 Vận khí: sáu luồng khí lam xoáy từ ngoài tụ vào ngực, tâm sáng phập phồng. */
function vanKhi(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  const T = new Truong(W, H);
  for (let i = 0; i < 6; i++) {
    const u = frac(t + i * 0.5 + (i % 3) / 3);
    const goc = (TAU * i) / 6;
    const ds = Array.from({ length: 13 }, (_, j) => {
      const v = Math.max(0, u - (j / 12) * 0.42);
      const r = 23 * (1 - v);
      return [28 + cos(goc + v * 3) * r, 24 + sin(goc + v * 3) * r * 0.78];
    });
    T.net(
      ds,
      (q) => 1.8 * (1 - q) ** 0.7 + 0.3,
      (q) => 1 - q * 0.75,
    );
  }
  T.cham(28, 24, 3.4 + 1.3 * cos(TAU * t), 1);
  m.do(T, [
    [0.6, 0xffffff, 255],
    [0.3, 0x9adcff, 245],
    [0, 0x3a7ce0, 200],
  ]);
  return vien(m, 0x0a1c4c, 130);
}

// ---------- phù ----------
/** Hình chín hệ 7x7: gươm, lá, giọt, lửa, núi, tuyết, gió, sét, trăng khuyết. Đọc được bằng DÁNG, không chỉ bằng màu. */
export const HE = {
  kim: [".....aa", "....aaa", "...aaa.", "a.aaa..", ".aaa...", "..aa...", "aa..a.."],
  moc: ["....aaa", "..aaaaa", ".aaa.aa", ".aa.aaa", ".a.aaa.", ".aaaa..", "a......"],
  thuy: ["...a...", "...a...", "..aaa..", ".aaaaa.", ".aa.aa.", ".aaaaa.", "..aaa.."],
  hoa: ["..a....", "..aa...", ".aaa.a.", ".aaaaa.", "aaa.aaa", "aa...aa", ".aa.aa."],
  tho: [".......", "...a...", "..aaa..", "..a.aa.", ".aa..a.", ".a.a.aa", "aaaaaaa"],
  bang: ["a..a..a", ".a.a.a.", "..aaa..", "aaa.aaa", "..aaa..", ".a.a.a.", "a..a..a"],
  phong: ["...aa..", ".....a.", "aaaaa..", ".......", "aaaaaa.", "......a", "...aaa."],
  loi: ["...aaa.", "..aaa..", ".aaa...", ".aaaaa.", "...aa..", "..aa...", "..a...."],
  am: ["..aaa..", ".aa....", "aa.....", "aa.....", "aa....a", ".aaaaa.", "..aaa.."],
};
/** Màu hệ như thanh chiêu (`ELEMENT_COLOR`, `client/src/skill-bar.ts`; test giữ khớp) + sắc tối cùng tông. */
export const MAU_HE = {
  kim: [0xe0c25a, 0x5c4308],
  moc: [0x5fbf6a, 0x0f4a1c],
  thuy: [0x4a90e2, 0x0c2c66],
  hoa: [0xe8573a, 0x5c1208],
  tho: [0xb8885a, 0x46280c],
  bang: [0x8fd8f0, 0x12506c],
  phong: [0x9fe3c2, 0x145040],
  loi: [0xc58cf2, 0x44146c],
  am: [0x8a6fb0, 0x24103c],
};
export const TEN_HE = {
  kim: "Kim",
  moc: "Mộc",
  thuy: "Thủy",
  hoa: "Hỏa",
  tho: "Thổ",
  bang: "Băng",
  phong: "Phong",
  loi: "Lôi",
  am: "Âm",
};
export const DS_HE = Object.keys(HE);

/** Lá bùa giấy vàng 11x16 lơ lửng, góc trên trái (x, y); `loi` = màu dải và hình. */
function laBua(m, x, y, c, S, nghieng) {
  for (let j = 0; j < 16; j++) {
    const lech = nghieng * (j > 10 ? 1 : 0);
    for (let i = 0; i < 11; i++) {
      if ((i === 0 || i === 10) && (j === 0 || j === 15)) continue;
      const mep = i === 0 || i === 10 || j === 0 || j === 15;
      m.phu(x + i + lech, y + j, j < 3 && !mep ? c[0] : mep ? 0xc89a44 : 0xfff0b8, 255);
    }
    if (j > 11 && j < 14) for (const i of [3, 5, 7]) m.phu(x + i + lech, y + j, c[1], 255);
  }
  dan(m, S, x + 2, y + 4, { a: c[1] });
}
/** TR-14 Phù tốc chiêu: lá bùa có đồng hồ cát lật, cát chảy hết thì lật lại. */
function phuToc(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  const y = 6 + [0, 1, 1, 0, 0, -1, -1, 0][k % KHUNG];
  laBua(m, 43, y, [0x4ac0d8, 0x0e4658], ["aaaaaaa"], [0, 0, 1, 1, 0, 0, -1, -1][k % KHUNG]);
  // đồng hồ cát: phần trên vơi, phần dưới đầy
  const day = floor(t * 4) % 4;
  for (let j = 0; j < 7; j++) {
    const nua = abs(j - 3);
    for (let i = -3; i <= 3; i++) {
      if (abs(i) > nua) continue;
      const cat = j < 3 ? j >= day : j > 3 ? j >= 7 - day : true;
      m.phu(
        48 + i,
        y + 4 + j,
        abs(i) === nua || j === 0 || j === 6 ? 0x0e4658 : cat ? 0xe89020 : 0xffffff,
        255,
      );
    }
  }
  return vien(m, 0x2c1a06);
}

const KP = 6;
/** TR-15 Phù chín hệ: lá bùa màu hệ, giữa là hình của hệ, viền sáng nhịp theo. Khung `he * 6 + k`. */
function phuHe(n) {
  const he = DS_HE[floor(n / KP) % 9];
  const t = (n % KP) / KP;
  const m = new Man(W, H);
  const c = MAU_HE[he];
  const y = 6 + Math.round(1.3 * sin(TAU * t));
  const sang = 0.5 + 0.5 * cos(TAU * t);
  m.to((x, v) => {
    const d = hypot((x - 7.5) / 8, (v - y - 8) / 8.6);
    return d < 1 ? [c[0], 40 + 60 * sang * (1 - d)] : null;
  });
  laBua(m, 2, y, c, HE[he], [0, 1, 1, 0, -1, -1][n % KP]);
  for (let i = 0; i < 2; i++) {
    const u = frac(t + i / 2);
    m.phu(3 + bam(i, 3) * 9, y + 17 + u * 2, c[0], 255 * (1 - u));
  }
  return vien(m, 0x2c1a06);
}

const KD = 4;
/** Pha nửa trắng. */
const tron = (c) => ((c >> 1) & 0x7f7f7f) + 0x7f7f7f;
/** TR-16 Dấu chín hệ: đĩa màu hệ, hình của hệ khắc trắng, vành sáng co giãn. Khung `he * 4 + k`. */
function dauHe(n) {
  const he = DS_HE[floor(n / KD) % 9];
  const k = n % KD;
  const c = MAU_HE[he];
  const m = new Man(18, 18);
  const R = [8, 8, 8.6, 8.6][k];
  m.to((x, y) => {
    const d = hypot(x - 9, y - 9);
    if (d > R) return null;
    if (d > R - 1) return [0x100a14, 235];
    if (d > 6.2) return [k === 2 ? 0xffffff : k === 1 ? tron(c[0]) : c[0], 255];
    return [c[1], 255];
  });
  dan(m, HE[he], 5.5, 5.5, { a: k === 2 ? c[0] : 0xffffff });
  return m;
}

const the = (trang_thai, ten, khung, y, cho, them = {}) => ({
  trang_thai,
  w: W,
  h: H,
  so_khung: KHUNG,
  neo: [28, 30],
  lop: "truoc",
  khung,
  cho,
  ten: `Trạng thái: ${ten}`,
  chu_thich: y,
  dong_tac: [{ ten, khung: them.so_khung ?? KHUNG, ms: them.ms ?? 100, lap: true }],
  ngay: "2026-12-25",
  ...them,
});
const theoHe = (dau, n, ms) =>
  DS_HE.map((h) => ({ ten: `${dau} ${TEN_HE[h]}`, khung: n, ms, lap: true }));

export const TR_CO_LOI = {
  "TR-08": the(
    "shield",
    "Hộ thể",
    hoThe,
    "vỏ cầu vàng mỏng quanh người, vệt sáng chạy vòng, bên trong nhìn xuyên được",
    [6, 4, 50, 44],
  ),
  "TR-09": the(
    "haste",
    "Tăng tốc",
    gio,
    "hai luồng gió xanh ngọc cuốn quanh cổ chân (vẽ sau lưng)",
    [4, 26, 52, 44],
    { lop: "sau", so_khung: 4, ms: 90 },
  ),
  "TR-10": the(
    "regen",
    "Hồi phục",
    hoi,
    "lá non và dấu cộng sáng bay lên hai bên người",
    [0, 5, 55, 40],
  ),
  "TR-11": the(
    "dao_ho",
    "Hộ đạo",
    haoQuang,
    "hào quang vàng mười hai tia quay chậm sau đầu (vẽ sau lưng)",
    [12, 4, 44, 37],
    { lop: "sau" },
  ),
  "TR-12": the(
    "empower",
    "Cường Lực",
    cuong,
    "mũi tên đỏ vàng đẩy lên hai bên người, ngược với Suy yếu",
    [2, 20, 55, 43],
    { so_khung: 4, ms: 90 },
  ),
  "TR-13": the(
    "windup",
    "Vận Khí",
    vanKhi,
    "sáu luồng khí lam xoáy tụ vào ngực (vẽ sau lưng)",
    [3, 4, 53, 44],
    { lop: "sau" },
  ),
  "TR-14": the(
    "cdr_phu",
    "Phù Tốc Chiêu",
    phuToc,
    "lá bùa có đồng hồ cát lơ lửng cạnh vai phải",
    [41, 4, 56, 25],
    { ms: 160 },
  ),
  "TR-15": the(
    "amp",
    "Phù chín hệ",
    phuHe,
    "lá bùa màu hệ cạnh vai trái, giữa là hình riêng của từng hệ",
    [0, 4, 16, 26],
    {
      so_khung: 9 * KP,
      dong_tac: theoHe("Phù", KP, 130),
    },
  ),
  "TR-16": the(
    "mark",
    "Dấu chín hệ",
    dauHe,
    "đĩa màu hệ khắc hình của hệ, nằm ở hàng chấm trên thanh máu quái",
    [0, 0, 18, 18],
    {
      w: 18,
      h: 18,
      neo: [9, 9],
      so_khung: 9 * KD,
      dong_tac: theoHe("Dấu", KD, 150),
    },
  ),
};
