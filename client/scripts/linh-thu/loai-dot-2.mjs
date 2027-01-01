// Mười hai linh thú đợt hai LT-07..18 (QUYET_DINH_M3 mục 132.3, 134), CHỜ người dùng duyệt, chưa đóng gói vào game. Tên và nét theo bản sao Vạn Kiếp; hình tự vẽ.
import { BUNG_VANG, DO, DONG_TAC, HONG, TAU, TRANG, VANG, bonChan, buoc, duoiXu, tapChong, vongCo } from "./than.mjs"; // prettier-ignore

const { abs, cos, floor, hypot, min, PI, sin } = Math;
const MUC = [0x12141c, 0x1e222e, 0x303646, 0x4c5468, 0x7c86a0];
const LUA = [0xa82810, 0xe45018, 0xfc9030, 0xffd868];
const DA_XANH = [0x2c4854, 0x44687a, 0x6490a0, 0x90bcc4, 0xc4e0e0];
const DA_NHAT = [0x8ca4a4, 0xb8ccc8, 0xdce8e0, 0xf4faf0];
const MONG = [0x2c2420, 0x4c4038, 0x746458];
const XICH = [0x6c1418, 0xa4282a, 0xd84c3c, 0xf48460, 0xffc49c];
const TIM = [0x3c2470, 0x5c3ca0, 0x8460cc, 0xb090ec, 0xdcc8fc];
const DA_MAT = [0xb88468, 0xe0b090, 0xf8d4b4, 0xffecd4];
const SUNG = [0xa07830, 0xd8b050, 0xf8dc88, 0xfff8d0];
const MAY = [0x6c94c0, 0x98c0e0, 0xc4e0f4, 0xe8f6ff];
const CU = [0x201c28, 0x342e40, 0x504860, 0x786c88, 0xa89cb4];
const CANH_DOI = [0x2c1c34, 0x48304c, 0x6c4868, 0x946884];
const NGOC_THO = [0x8c9cbc, 0xbcccdc, 0xe4eef4, 0xf8fcff, 0xffffff];
const REU = [0x2c4828, 0x446c38, 0x689450, 0x98bc74, 0xc8dca0];
const MACH = [0x1c3020, 0x284428];
const BUNG_RUA = [0x9c8c50, 0xc8b874, 0xe8dca0, 0xf8f0c8];
const CHON = [0x8c4c14, 0xc47c20, 0xf0ac3c, 0xffd474, 0xfff0b0];
const DEN_MAT = { d: 0x14101c, s: 0xffffff };

/** Thanh Ngưu Ấu Tử: nghé xanh đá, trán gồ hai u sừng, mõm rộng. */
const NGHE = {
  S: DA_XANH,
  Smom: DA_NHAT,
  Stai: DA_XANH,
  dai: 9.4,
  than: 4.6,
  chan: 4.2,
  rChan: 1.7,
  sai: 4.8,
  nhac: 1.6,
  rDau: 5.2,
  dau: [3.2, 3.9],
  mauMat: 0x9c5c20,
  mui: 0x50606c,
  mat: [0.8, 0.56, 0.2],
  mom: [[0.72, -0.16, -0.34, 0.5], [1.06, 0, -0.44, 0.48], [0.72, 0.16, -0.34, 0.5]], // prettier-ignore
  tai: [
    [-0.2, 0.86, 0.3, 0.3],
    [-0.24, 1.26, 0.28, 0.3],
    [-0.26, 1.56, 0.14, 0.14],
  ],
  hoaTai: (_p, t, n) => (n[0] > 0.3 && t > 0.3 ? HONG : null),
  hoaThan: ([f, r, u], _t, n) => (n[2] < -0.4 ? DA_NHAT : (floor(f * 0.5 + 40) * 5 + floor(r * 0.5 + u * 0.4 + 40) * 3) % 7 === 0 ? 1.1 : null), // prettier-ignore
  hoaChan: (_p, t) => (t > 0.86 ? MONG : null),
  duoi: duoiXu([[0, 1.4, 0.9], [-2.2, 1, 0.7], [-3.2, -1.6, 0.7], [-3.4, -4, 1.5]], 1.6, 2.4), // prettier-ignore
  hoaDuoi: tapChong(0.72, MUC),
  nhay: true,
  them: (k, o) => {
    for (const b of [-1, 1]) k.chuoi([o(0.1, 0.5 * b, 0.84, 0.28), o(0.12, 0.6 * b, 1, 0.22)], SUNG); // prettier-ignore
  },
};

/** Mặc Ngọc Linh Miêu: mèo mực, mắt xanh ngọc, đuôi dựng cong. */
const MEO = {
  S: MUC,
  dai: 8.2,
  than: 3.2,
  chan: 4.2,
  rChan: 1.1,
  sai: 5,
  nhac: 1.9,
  rDau: 4.9,
  dau: [2.4, 4.9],
  mauMat: 0x58f0b8,
  kieuMat: ["md", "mm"],
  mui: 0xe08c98,
  mat: [0.82, 0.48, 0.08],
  mom: [[0.74, 0, -0.34, 0.34], [0.9, 0, -0.36, 0.24]], // prettier-ignore
  tai: [
    [-0.08, 0.62, 0.6, 0.38],
    [-0.1, 0.8, 1.06, 0.22],
    [-0.12, 0.86, 1.34, 0.08],
  ],
  hoaTai: (_p, t, n) => (n[0] > 0.5 && t < 0.6 ? [0x503048, 0x845068] : null),
  hoaThan: (_p, _t, n) => (n[2] > 0.8 ? 0.9 : null),
  duoi: duoiXu([[0, 0.8, 1], [-2.4, 2, 0.95], [-3.8, 5, 0.95], [-3.4, 8.4, 0.95], [-4.6, 11, 0.9]], 1.8, 3.4), // prettier-ignore
  nhay: true,
};

/** Xích Diễm Ấu Câu: ngựa non vảy đỏ, bờm và đuôi là lửa, sống mũi trắng. */
const NGUA = {
  S: XICH,
  Smom: [0xa4282a, 0xd84c3c, 0xf48460, 0xffc49c],
  dai: 7.6,
  than: 3.3,
  chan: 8,
  rChan: 1,
  sai: 7,
  nhac: 2.6,
  rDau: 3.9,
  dau: [5, 7],
  toiCo: 1.4,
  nangCo: 0.6,
  mauMat: 0x1c0c10,
  kieuMat: ["sd", "dd"],
  mat: [0.72, 0.66, 0.34],
  mom: [[0.7, 0, -0.3, 0.72], [1.5, 0, -0.84, 0.56]], // prettier-ignore
  mui: 0x4c1014,
  tai: [
    [-0.3, 0.6, 0.8, 0.28],
    [-0.34, 0.76, 1.44, 0.12],
  ],
  hoaDau: ([f, r, u]) => (f > 0.3 && abs(r) < 0.2 && u > -0.2 ? [0xffe8d0, 0xfff8ec] : null),
  hoaThan: ([f, r, u], _t, n) => (n[2] < -0.45 ? 0.9 : (floor(f * 0.62 + 40) + floor((abs(r) + u) * 0.62 + 40)) % 2 ? -0.7 : null), // prettier-ignore
  hoaChan: (_p, t) => (t > 0.86 ? MONG : t > 0.66 ? LUA : null),
  Sduoi: LUA,
  duoi: duoiXu([[0, 1.4, 1], [-2.2, 2, 1.5], [-4, 0.4, 1.7], [-5, -2.6, 1.3], [-5.6, -5, 0.5]], 2, 2.6), // prettier-ignore
  hoaDuoi: (_p, t) => (t > 0.7 ? 1 : t < 0.3 ? -1 : null),
  nhay: true,
  them: (k, o, i, di, { L, uT, df, du }) => {
    k.chuoi([[L - 0.4, 0, uT + 0.6, 2.9], [(L + df) / 2, 0, (uT + du) / 2 + 0.3, 2.2], [df - 0.8, 0, du - 0.4, 2.4]], XICH); // prettier-ignore
    for (let j = 0; j < 4; j++) {
      const t = j / 3;
      const [f, u] = [df - 2.2 - t * (df - L - 0.4), du + 2.8 - t * (du - uT) * 0.72];
      const v = sin((i / (di ? 8 : 4)) * TAU - j * 1.1) * 0.7;
      k.chuoi([[f, 0, u, 1.3], [f - 1.5, v * 0.6, u + 0.8, 0.9], [f - 2.6, v, u + 1.5 + v * 0.4, 0.5]], LUA, { gop: j > 0, hoa: (_p, q) => (q > 0.6 ? 0.9 : -0.3) }); // prettier-ignore
    }
  },
};

/** Tử Điện Ấu Hầu: khỉ con lông tím, đuôi dài móc lên, má hồng, chóp lông toé điện. */
const KHI = {
  S: TIM,
  vai: 3.4, // vai cao, tay dài chống đất: nhìn ngang ra khỉ chứ không ra mèo
  toiCo: 0.9,
  dai: 6.4,
  than: 3,
  chan: 3.8,
  rChan: 1.2,
  sai: 5,
  nhac: 2,
  rDau: 5.1,
  dau: [2.6, 4.4],
  mauMat: 0x6c3c20,
  mui: 0x84503c,
  mat: [0.86, 0.34, 0.14],
  Smom: DA_MAT,
  mom: [[0.66, 0, -0.34, 0.5], [1, 0, -0.38, 0.42]], // prettier-ignore
  tai: [
    [-0.06, 0.92, 0.08, 0.34],
    [-0.06, 1.12, 0.1, 0.34],
  ],
  hoaTai: (_p, t, n) =>
    n[0] > 0.45 || (t > 0.5 && n[0] > -0.3 && abs(n[1]) > 0.5) ? DA_MAT : null,
  hoaDau: ([f, r, u]) => (f > 0.3 && hypot((abs(r) - 0.3) / 0.36, (u - 0.08) / 0.34) < 1 ? DA_MAT : f > 0.34 && u > -0.7 && u < 0.4 ? DA_MAT : u > 0.72 ? 1 : null), // prettier-ignore
  hoaThan: (_p, _t, n) => (n[2] < -0.4 ? DA_MAT : null),
  hoaChan: (_p, t) => (t > 0.84 ? DA_MAT : null),
  duoi: (pha, di) => Array.from({ length: 12 }, (_, j) => {
    const t = j / 11;
    const g = -0.5 + t * 5;
    return [-3.4 - 3 * sin(min(g, 3.3)) * (t < 0.15 ? t / 0.15 : 1), t * 4.2 + sin(pha * TAU - t * 3) * t * (di ? 1.6 : 1), 1 + t * 12 + (t > 0.75 ? -(t - 0.75) * 12 : 0), 0.95 - t * 0.2];
  }), // prettier-ignore
  nhay: true,
  them: (k, o, i) => {
    // chỏm lông dựng vì tĩnh điện
    for (const r of [-0.34, 0, 0.34]) k.chuoi([o(-0.1, r, 0.86, 0.26), o(-0.2, r * 1.5, 1.3, 0.08)], TIM, { hoa: (_p, t) => (t > 0.5 ? 1.6 : null) }); // prettier-ignore
    const [f, r] = [[-3, 1], [-1.4, -1], [-4, -1], [-2.4, 1]][i % 4]; // prettier-ignore
    k.cham(o(f, 0.7 * r, -0.5, 0), ["e.", ".e"], { e: 0xfff088 }, { hut: 4 });
  },
};

/** Thực Thiết Ấu Thú: gấu con đen trắng tròn lẳn. */
const GAU = {
  S: TRANG,
  Stai: MUC,
  dai: 7,
  than: 5.1,
  chan: 2.8,
  rChan: 2,
  sai: 3.6,
  nhac: 1.3,
  rDau: 6,
  dau: [3, 4.4],
  mauMat: 0xffffff,
  kieuMat: ["sd", "dd"],
  mat: [0.84, 0.42, 0.08],
  mom: [[0.74, 0, -0.34, 0.38], [0.94, 0, -0.36, 0.3]], // prettier-ignore
  tai: [
    [-0.1, 0.72, 0.66, 0.3],
    [-0.1, 0.8, 0.82, 0.3],
  ],
  hoaDau: ([f, r, u]) => (f > 0.2 && hypot((abs(r) - 0.46) / 0.27, (u - 0.02 + (abs(r) - 0.46) * 0.5) / 0.32) < 1 ? MUC : null), // prettier-ignore
  hoaThan: ([f]) => (f > 1.2 && f < 5.4 ? MUC : null),
  hoaChan: () => MUC,
  duoi: () => [[0, 0, 1, 1.4], [-1.6, 0, 1.4, 1.5]], // prettier-ignore
  nhay: true,
};

/** Bạch Trạch Ấu Thú: thú non lông trắng đầu dê, hai mầm sừng vàng, bờm mây lam, chòm râu. */
const TRACH = {
  S: TRANG,
  dai: 8.4,
  than: 4,
  chan: 5,
  rChan: 1.3,
  sai: 5.2,
  nhac: 1.9,
  rDau: 4.6,
  dau: [3.4, 6],
  toiCo: 0.6,
  nangCo: 0.8,
  mauMat: 0x2c68b8,
  kieuMat: ["sd", "md"],
  mui: 0x54648c,
  mat: [0.78, 0.56, 0.2],
  mom: [[0.8, 0, -0.3, 0.54], [1.3, 0, -0.46, 0.42]], // prettier-ignore
  Stai: TRANG,
  tai: [
    [-0.24, 0.86, 0.28, 0.26],
    [-0.34, 1.3, 0.06, 0.26],
    [-0.38, 1.54, -0.2, 0.12],
  ],
  hoaTai: (_p, t, n) => (n[0] > 0.3 && t > 0.3 ? HONG : null),
  hoaChan: (_p, t) => (t > 0.88 ? SUNG : t > 0.55 && t < 0.72 ? MAY : null),
  Sduoi: MAY,
  duoi: duoiXu([[0, 1.4, 1.3], [-2.6, 2.6, 2.1], [-4.4, 5.2, 2.3], [-4, 8, 1.5], [-2.8, 9.2, 0.8]], 1.8, 3.4), // prettier-ignore
  hoaDuoi: tapChong(0.6, TRANG),
  nhay: true,
  them: (k, o) => {
    for (const b of [-1, 1]) k.chuoi([o(0.1, 0.42 * b, 0.82, 0.26), o(-0.12, 0.54 * b, 1.24, 0.2), o(-0.4, 0.6 * b, 1.5, 0.11)], SUNG); // prettier-ignore
    k.chuoi([o(0.96, 0, -0.9, 0.22), o(0.9, 0, -1.3, 0.1)], MAY);
    // bờm mây quanh gáy, ba cụm tròn
    for (const [f, r, u] of [[-0.86, 0, 0.5], [-1, 0.6, -0.1], [-1, -0.6, -0.1], [-1.1, 0, -0.46]]) k.chuoi([o(f, r, u, 0.48)], MAY); // prettier-ignore
    k.cham(o(0.84, 0, 0.52, 0), ["v"], { v: 0xf0b838 }, { hut: 3 });
  },
};

/** Ngọc Thố: thỏ trắng ngả lam, tai dài, đuôi bông, trên trán có chấm trăng. */
const THO = {
  S: NGOC_THO,
  dai: 5.4,
  than: 3.8,
  chan: 2.2,
  rChan: 1.3,
  sai: 4,
  nhac: 2.2,
  rDau: 4.7,
  dau: [2, 4.2],
  mauMat: 0xe03c58,
  kieuMat: ["md", "mm"],
  mui: 0xf08ca0,
  mat: [0.84, 0.48, 0.14],
  mom: [[0.7, 0, -0.34, 0.4], [0.92, 0, -0.38, 0.26]], // prettier-ignore
  ma: [0.5, 0.4, -0.42, 0.36],
  tai: [
    [-0.2, 0.36, 0.8, 0.26],
    [-0.34, 0.5, 1.5, 0.32],
    [-0.5, 0.62, 2.2, 0.26],
    [-0.6, 0.66, 2.6, 0.1],
  ],
  hoaTai: (_p, t, n) => (n[0] > 0.4 && t > 0.1 && t < 0.86 ? HONG : null),
  duoi: () => [[0, 0, 1.6, 1.6], [-1.4, 0, 2.4, 1.9]], // prettier-ignore
  nhay: true,
  them: (k, o) => k.cham(o(0.76, 0, 0.58, 0), ["ll"], { l: 0x88c8f4 }, { hut: 3 }),
};

/** Tầm Bảo Ấu Điêu: chồn vàng thân dài thấp, mũi đỏ chót, đuôi xù chóp sẫm. */
const DIEU = {
  S: CHON,
  dai: 12.4,
  than: 2.9,
  chan: 2.5,
  rChan: 1.1,
  sai: 3.8,
  nhac: 1.4,
  rDau: 4.1,
  dau: [2, 3.3],
  mong: 0.5,
  toiCo: 0.6,
  mauMat: 0x3c2414,
  kieuMat: ["sd", "dd"],
  mui: 0xf02c2c,
  mat: [0.8, 0.5, 0.2],
  Smom: BUNG_VANG,
  mom: [[0.78, 0, -0.26, 0.44], [1.34, 0, -0.34, 0.26]], // prettier-ignore
  tai: [
    [-0.14, 0.78, 0.56, 0.3],
    [-0.14, 0.9, 0.74, 0.26],
  ],
  hoaTai: (_p, _t, n) => (n[0] > 0.5 ? HONG : null),
  hoaThan: (_p, _t, n) => (n[2] < -0.3 ? BUNG_VANG : n[2] > 0.74 ? -1 : null),
  hoaDau: ([, , u]) => (u < -0.3 ? BUNG_VANG : null),
  hoaChan: (_p, t) => (t > 0.6 ? MONG : null),
  duoi: duoiXu([[0, 0.4, 1.3], [-3, 1.2, 2.1], [-5.8, 2.8, 2.4], [-7.8, 5.4, 1.7], [-8.6, 7.4, 0.7]], 2, 2.6), // prettier-ignore
  hoaDuoi: tapChong(0.68, MONG),
  nhay: true,
};

/** Chim đứng hai chân: Hỏa Nha và Dạ Ảnh Kiêu. Đi bằng bước ngắn, thân lắc nhẹ; cánh gập hai bên. */
function chim(k, c, dt, i) {
  const di = dt === "di";
  const pha = i / DONG_TAC[dt];
  const tho = di ? 0 : [0, 0.25, 0.5, 0.25][i];
  const nhun = di ? abs(sin(pha * TAU)) * 1.2 : 0;
  const uT = c.chan + c.than * 0.8 + nhun;
  const lac = di ? sin(pha * TAU) * 0.5 : 0;
  for (const b of [-1, 1]) {
    const [x, y] = di ? buoc(pha + (b > 0 ? 0.5 : 0), 4.4, 1.8) : [0, 0];
    const r = b * c.than * 0.5;
    k.chuoi([[0, r, uT - 2, 0.9], [x - 0.4, r, 0.9 + y, 0.65], [x + 1.8, r, 0.6 + y, 0.6]], c.Schan); // prettier-ignore
  }
  const [vf, vu] = c.doc; // trục thân: nghiêng tới (quạ) hay dựng đứng (cú)
  k.chuoi(c.duoi.map(([f, u, R]) => [f, 0, uT + u, R]), c.S, { hoa: c.hoaDuoi }); // prettier-ignore
  k.chuoi([[-vf, lac, uT - vu * 0.5, c.than], [vf, lac, uT + vu + tho * 0.4, c.than * 0.9]], c.S, { hoa: c.hoaThan, nen: 0.4 }); // prettier-ignore
  for (const b of [-1, 1]) {
    const xoe = di ? abs(sin(pha * TAU)) * 0.9 : tho * 0.5;
    k.chuoi(c.canh.map(([f, r, u, R], j) => [f, lac + b * (r + (xoe * j) / 3), uT + u, R]), c.S, { hoa: c.hoaCanh }); // prettier-ignore
  }
  const R = c.rDau;
  const dua = di ? sin(pha * TAU * 2) * 0.5 : 0;
  const [df, du] = [vf + c.dau[0] + dua, uT + vu + c.dau[1] + tho * 0.5];
  const o = (f, r, u, m) => [df + f * R, lac + r * R, du + u * R, m * R];
  vongCo(k, [vf + c.co[0], lac, uT + vu + c.co[1]], c.co[2], 0.9);
  k.chuoi([o(0, 0, 0, 1)], c.S, { hoa: (p) => c.hoaDau?.([(p[0] - df) / R, (p[1] - lac) / R, (p[2] - du) / R]) ?? null }); // prettier-ignore
  k.chuoi(c.mo.map((m) => o(...m)), VANG); // prettier-ignore
  const nham = !di && i === 3;
  for (const b of [-1, 1]) k.cham(o(c.mat[0], c.mat[1] * b, c.mat[2], 0), nham ? c.nhamMat : c.kieuMat, { ...DEN_MAT, m: c.mauMat }, { hut: 2.4 }); // prettier-ignore
  c.them?.(k, o);
}
const QUA = {
  S: MUC,
  Schan: [0x5c4838, 0x8c7050],
  chan: 3.6,
  than: 3.9,
  doc: [2, 1.6],
  rDau: 3.9,
  dau: [1.2, 3.6],
  co: [0.6, 1.1, 3.4],
  duoi: [[-3.6, 0.2, 2], [-7, -0.6, 1.8], [-9.6, -1, 1.2]], // prettier-ignore
  hoaDuoi: (_p, t) => (t > 0.66 ? LUA : null),
  canh: [[1.6, 2.9, 1.6, 2.3], [-2, 3.1, 0.6, 2.4], [-5.4, 2.4, -0.2, 1.6], [-7.4, 1.8, -0.4, 0.9]], // prettier-ignore
  hoaCanh: ([f], t) => (t > 0.6 ? LUA : (f + 20) % 2.2 < 0.6 ? 1.1 : null),
  mo: [[0.8, 0, -0.3, 0.28], [1.5, 0, -0.44, 0.22], [1.9, 0, -0.56, 0.12]], // prettier-ignore
  mat: [0.7, 0.56, 0.3],
  mauMat: 0xfff4d8,
  kieuMat: ["md", "mm"],
  nhamMat: ["..", "mm"],
  them: (k, o) => {
    for (const [f, u] of [[-0.3, 1.5], [-0.6, 1.3]]) k.chuoi([o(f, 0, 0.8, 0.26), o(f - 0.3, 0, u, 0.1)], LUA); // prettier-ignore
  },
};
const KIEU = {
  S: CU,
  Schan: [0x8c6c30, 0xc8a050],
  chan: 1.8,
  than: 4.5,
  doc: [0.3, 3.4],
  rDau: 5.4,
  dau: [0.6, 4.6],
  co: [0.4, 1.2, 4.5],
  duoi: [[-3, -1, 2], [-5.4, -3, 1.6]], // prettier-ignore
  canh: [[0.2, 3.9, 3, 2.2], [-0.8, 4.3, 0, 2.3], [-2.4, 3.6, -2.8, 1.5]], // prettier-ignore
  hoaCanh: ([, , u], t) => (t > 0.3 && (u + 20) % 2 < 0.7 ? 1.2 : null),
  hoaThan: ([, r, u], _t, n) => (n[0] > 0.3 ? ((u + 20 + abs(r) * 0.5) % 2.2 < 0.8 ? 0.4 : 1.7) : null), // prettier-ignore
  hoaDau: ([f, r, u]) => {
    const g = hypot((abs(r) - 0.38) / 0.42, (u - 0.02) / 0.46);
    return f > 0.1 && g < 1 ? (g > 0.78 ? 0.6 : 2) : null;
  },
  mo: [[0.9, 0, -0.16, 0.18], [1, 0, -0.38, 0.12]], // prettier-ignore
  mat: [0.84, 0.4, 0.06],
  mauMat: 0xffc828,
  kieuMat: ["mmm", "mdm", "mmm"],
  nhamMat: ["...", "ddd", "..."],
  them: (k, o) => {
    for (const b of [-1, 1]) k.chuoi([o(0, 0.58 * b, 0.7, 0.28), o(-0.06, 0.86 * b, 1.16, 0.1)], CU); // prettier-ignore
    // nơ sau gáy, một khối liền: dây cổ bị đầu che, chỉ hở hai đốm đỏ như đôi mắt
    k.chuoi([o(-1, -0.5, -0.66, 0.24), o(-1.06, 0, -0.74, 0.2), o(-1, 0.5, -0.66, 0.24)], DO); // prettier-ignore
  },
};

/** Huyền Dực Ấu Bức: dơi non bay là là, thân cầu lông, cánh màng đập theo nhịp. */
function doi(k, dt, i) {
  const di = dt === "di";
  const n = DONG_TAC[dt];
  // mỗi vòng khung là hai lần đập cánh khi đi, một lần khi lơ lửng
  const g = (i / n) * TAU * (di ? 2 : 1);
  const dap = sin(g);
  const u = 14 - dap * 1.3;
  for (const b of [-1, 1]) {
    // màng cánh: quét các gân từ vai ra chóp, mép sau khía lượn
    const ngang = k.huong === "ngang"; // nhìn ngang thì cánh ngả về sau, không thì chỉ thấy mép cánh
    const chop = ngang ? [-13, 5 * b, u + 6 + dap * 6] : [1.2, 13.2 * b, u + 3.4 + dap * 5.4];
    const khuyu = ngang ? [-6.6, 4 * b, u + 7 + dap * 3] : [2, 6.4 * b, u + 4.6 + dap * 2.6];
    for (let t = 0; t <= 1; t += 0.05) {
      const r = t < 0.45 ? t / 0.45 : (t - 0.45) / 0.55;
      const [A, B] =
        t < 0.45 ? [[ngang ? -2.6 : 0.6, 2.4 * b, u + (ngang ? 2.4 : 1)], khuyu] : [khuyu, chop];
      const m = A.map((v, j) => v + (B[j] - v) * r);
      const sau =
        (1 - t * 0.72) *
        (ngang ? 8 * min(1, 0.2 + t * 2.6) : 8) *
        (0.74 + 0.26 * abs(cos(t * PI * 3)));
      k.chuoi([[...m, 0.8], [m[0] - sau * 0.5, m[1], m[2] - sau * 0.55, 0.7], [m[0] - sau * 0.72, m[1] * 0.97, m[2] - sau, 0.5]], CANH_DOI, { gop: t > 0, hoa: (_p, q) => (q < 0.1 ? MUC : abs(sin(t * PI * 3)) < 0.24 ? -1 : q > 0.7 ? 1 : null) }); // prettier-ignore
    }
  }
  for (const b of [-1, 1]) k.chuoi([[-0.6, 1.2 * b, u - 3.4, 0.7], [-0.4, 1.3 * b, u - 5, 0.5]], MONG); // prettier-ignore
  k.chuoi([[-0.6, 0, u - 1, 3.2], [0.4, 0, u + 1.4, 3.1]], MUC, { nen: 0.5, hoa: (_p, _t, m) => (m[0] > 0.4 && m[2] < 0.1 ? 1.6 : null) }); // prettier-ignore
  vongCo(k, [0.9, 0, u + 2.1], 3.1, 0.9);
  const [df, du] = [1.6, u + 5.2];
  k.chuoi([[df, 0, du, 4]], MUC, { nen: 0.3 });
  for (const b of [-1, 1]) {
    k.chuoi([[df - 0.4, 2.3 * b, du + 2.6, 1.7], [df - 0.6, 3.6 * b, du + 5.2, 1.3], [df - 0.7, 4.2 * b, du + 7, 0.5]], MUC, { hoa: (_p, t, m) => (m[0] > 0.3 && t < 0.8 ? [0x7c4868, 0xb87090, 0xe8a8b8] : null) }); // prettier-ignore
    k.cham([df + 3, 1.8 * b, du + 0.5], !di && i === 3 ? ["..", "mm"] : ["md", "mm"], { ...DEN_MAT, m: 0xff6078 }, { hut: 2.4 }); // prettier-ignore
  }
  k.chuoi([[df + 3.4, 0, du - 1, 1.1]], [0x7c4868, 0xb87090, 0xe8a8b8]);
  if (k.huong !== "up") k.cham([df + 4, 0, du - 2.6], ["f.f"], { f: 0xffffff }, { hut: 3 });
  // nơ sau gáy: nhìn từ sau vẫn nhận ra linh thú
  k.chuoi([[-2.8, -1.8, u + 2.4, 1.1], [-3, 0, u + 2, 0.9], [-2.8, 1.8, u + 2.4, 1.1]], DO); // prettier-ignore
}

/** Thanh Văn Ấu Quy: rùa con mai rêu vân ô vuông. Nghỉ thì khung cuối rụt nửa đầu. */
function rua(k, dt, i) {
  const di = dt === "di";
  const pha = i / DONG_TAC[dt];
  const lac = di ? sin(pha * TAU) * 0.5 : 0;
  const u = 4.4 + (di ? abs(sin(pha * TAU)) * 0.5 : [0, 0.2, 0.4, 0.2][i]);
  [[5, -1, 0], [5, 1, 0.5], [-5, -1, 0.5], [-5, 1, 0]].forEach(([f, b, l]) => {
    const [x, y] = di ? buoc(pha + l, 4, 1.2) : [0, 0];
    k.chuoi([[f * 0.8, b * 4.4, u - 1, 1.9], [f + x, b * 5.8, 1.5 + y, 1.6]], REU, { nen: 1 });
  }); // prettier-ignore
  k.chuoi(
    [
      [-7, lac, u - 1, 1.2],
      [-9.4, lac * 2, u - 2, 0.5],
    ],
    REU,
    { nen: 1 },
  );
  // mai: vành dưới sáng, vòm trên chia ô
  const vanMai = ([f, r, c], _t, n) => {
    if (c < u - 0.3) return BUNG_RUA;
    const q = [(f + 41.9) % 4.2, (r + 41.9 + 2.1) % 4.2];
    if (c < u + 0.9) return -1.4;
    return q[0] < 0.8 || q[1] < 0.8 ? MACH : n[2] > 0.5 ? 0.8 : 0;
  };
  k.chuoi(
    [
      [-2.4, lac, u + 0.6, 6.2],
      [1.6, lac, u + 0.6, 6.2],
    ],
    REU,
    { hoa: vanMai, nen: 0.2 },
  );
  const rut = !di && i === 2 ? -1.6 : 0;
  const [df, du] = [10.4 + rut, u + 3.2];
  k.chuoi(
    [
      [6, lac, u + 0.4, 2.4],
      [df - 1, lac, du - 0.6, 2.4],
    ],
    REU,
    { nen: 1.2 },
  );
  vongCo(k, [8 + rut * 0.5, lac, u + 1.6], 2.8, 0.7);
  k.chuoi([[df, lac, du, 3.1], [df + 1.6, lac, du - 0.5, 2.5]], REU, { nen: 1.2, hoa: (_p, _t, n) => (n[2] < -0.35 ? BUNG_RUA : null) }); // prettier-ignore
  for (const b of [-1, 1]) k.cham([df + 2, lac + 2 * b, du + 0.9], !di && i === 3 ? ["..", "dd"] : ["sd", "dd"], DEN_MAT, { hut: 2.4 }); // prettier-ignore
  // nơ ở chỗ cao nhất của mai
  k.chuoi([[-1.4, lac - 2.3, u + 7.2, 1.2], [-1.4, lac, u + 7, 1], [-1.4, lac + 2.3, u + 7.2, 1.2]], DO); // prettier-ignore
}

const cham = (a, b, m) => (floor(a * 3.4 + 40) * 7 + floor(b * 5 + 40) * 13) % m === 0;
export const LINH_THU_2 = [
  { id: "hoa_nha", ten: "Hỏa Nha", the: "LT-07", vien: 0x0c0c14, ve: (k, dt, i) => chim(k, QUA, dt, i), trung: { S: MUC, hoa: ([a, b]) => (cham(a, b, 4) ? LUA : null) } }, // prettier-ignore
  { id: "thanh_nguu_au_tu", ten: "Thanh Ngưu Ấu Tử", the: "LT-08", vien: 0x182830, ve: (k, dt, i) => bonChan(k, NGHE, dt, i), trung: { S: DA_XANH, R: 6.4, cao: 16, hoa: ([a, b]) => (abs(((b + 2 + 0.16 * sin(a * 5)) % 0.44) - 0.2) < 0.06 ? -1.4 : null) } }, // prettier-ignore
  { id: "mac_ngoc_linh_mieu", ten: "Mặc Ngọc Linh Miêu", the: "LT-09", vien: 0x0a0a12, ve: (k, dt, i) => bonChan(k, MEO, dt, i), trung: { S: MUC, hoa: ([a, b]) => (hypot((abs(a) - 0.4) / 0.24, (b - 0.1) / 0.12) < 1 ? [0x30b088, 0x58f0b8] : null) } }, // prettier-ignore
  { id: "xich_diem_au_cau", ten: "Xích Diễm Ấu Câu", the: "LT-10", vien: 0x380c10, ve: (k, dt, i) => bonChan(k, NGUA, dt, i), trung: { S: XICH, hoa: ([a, b]) => ((floor(a * 3 + 40) + floor(b * 5 + 40)) % 2 ? -1 : 0.6) } }, // prettier-ignore
  { id: "tu_dien_au_hau", ten: "Tử Điện Ấu Hầu", the: "LT-11", vien: 0x201040, ve: (k, dt, i) => bonChan(k, KHI, dt, i), trung: { S: TIM, hoa: ([a, b]) => (abs(a - 0.5 * (abs(((b * 2.2 + 4) % 1) - 0.5) * 2 - 0.5)) < 0.12 ? [0xfff088, 0xffffff] : null) } }, // prettier-ignore
  { id: "thuc_thiet_au_thu", ten: "Thực Thiết Ấu Thú", the: "LT-12", vien: 0x14161e, ve: (k, dt, i) => bonChan(k, GAU, dt, i), trung: { S: TRANG, R: 6.2, hoa: ([a, b]) => (sin(a * 4 + 1) + sin(b * 5 - a * 2) > 0.7 ? MUC : null) } }, // prettier-ignore
  { id: "bach_trach_au_thu", ten: "Bạch Trạch Ấu Thú", the: "LT-13", vien: 0x34405c, ve: (k, dt, i) => bonChan(k, TRACH, dt, i), trung: { S: [0xa89c84, 0xd0c4a8, 0xf0e8d0, 0xfffcf0], hoa: ([a, b]) => (abs(hypot(a * 1.1, b) - 0.42) < 0.08 || abs(hypot(a * 1.1, b) - 0.8) < 0.06 ? MAY : null) } }, // prettier-ignore
  { id: "da_anh_kieu", ten: "Dạ Ảnh Kiêu", the: "LT-14", vien: 0x100c18, ve: (k, dt, i) => chim(k, KIEU, dt, i), trung: { S: CU, hoa: ([a, b]) => { const g = hypot((abs(a) - 0.36) / 0.3, (b - 0.16) / 0.2); return g < 0.45 ? MUC : g < 1 ? VANG : cham(a, b, 3) ? 1.4 : null; } } }, // prettier-ignore
  { id: "huyen_duc_au_buc", ten: "Huyền Dực Ấu Bức", the: "LT-15", vien: 0x0c0812, ve: doi, trung: { S: MUC, cao: 14, R: 5, hoa: ([a, b]) => (abs(b + 0.1 - 0.5 * abs(sin(a * 3.4))) < 0.09 ? CANH_DOI : null) } }, // prettier-ignore
  { id: "ngoc_tho", ten: "Ngọc Thố", the: "LT-16", vien: 0x34406a, ve: (k, dt, i) => bonChan(k, THO, dt, i), trung: { S: NGOC_THO, hoa: ([a, b]) => (hypot(a + 0.1, (b - 0.1) * 1.2) < 0.46 ? MAY : null) } }, // prettier-ignore
  { id: "thanh_van_au_quy", ten: "Thanh Văn Ấu Quy", the: "LT-17", vien: 0x142414, ve: rua, trung: { S: REU, cao: 13, R: 6.2, hoa: ([a, b]) => ((a * 2.4 + 40) % 1 < 0.16 || (b * 2.4 + 40) % 1 < 0.16 ? MACH : 0.6) } }, // prettier-ignore
  { id: "tam_bao_au_dieu", ten: "Tầm Bảo Ấu Điêu", the: "LT-18", vien: 0x40200c, ve: (k, dt, i) => bonChan(k, DIEU, dt, i), trung: { S: CHON, cao: 13, R: 4.8, hoa: ([a, b]) => (abs(b) < 0.14 ? DO : cham(a, b, 5) ? 1.2 : null) } }, // prettier-ignore
];
