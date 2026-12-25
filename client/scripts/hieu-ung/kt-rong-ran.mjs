// RỒNG / RẮN VẼ LẠI ở khoảnh khắc của trùm (#2986, mục 108, lô ba): phương án U của KT-01, 02, 03 (họ Xà) và KT-06 (họ Giao).
// Hang nứt, cột lửa, nội đan, vũng nước, mưa giữ như bản T: hàm vẽ gốc nhận hàm thay thế rồi gọi đúng lớp. Tất định.
import { cong, dan, khuc, Man, nhieu } from "./but.mjs";
import { dauRan, dauRong, RAN_LUA, RONG_BANG, taoManMin, thanKhoi } from "./dau-mau.mjs";
import { veThan } from "./hu-rong-ran.mjs";
import { NEO } from "./kk-but.mjs";

const { PI, sin, cos, min, max, abs } = Math;
const TAU = PI * 2;
const [CX, CY] = NEO;

/** Hoa văn thoi dọc lưng. */
const thoi = (P, cach) => (a, lg) => {
  const e = abs(((a / cach) % 1) - 0.5) * 2 + abs(lg - 0.35) * 1.5;
  return e < 0.62 ? P.hoa : e < 0.86 ? P.bung : null;
};
const gop = (m, n, P, loc) => {
  const lop = new Man(m.w, m.h);
  n.gop(lop, P.vien);
  dan(m, lop, loc);
};

// --- KT-01: đôi mãng lửa, một đỏ một than hồng ------------------------------------------------------------------------------------------

const MANG_THAN = {
  ...RAN_LUA,
  da: [0xffc4a0, 0xcc5a48, 0x8c3040, 0x581c34, 0x341224],
  hoa: [0xffb040, 0xe07028, 0xa84420],
  mat: [0xffffff, 0xfff080, 0xffc020, 0xc06810],
};
function doiMang(m, k, { len, duoi, mo }) {
  if (k < 1 || duoi >= 1) return;
  const n = taoManMin(m.w, m.h);
  const con = [
    [1, RAN_LUA],
    [-1, MANG_THAN],
  ].map(([s, P]) => {
    const D = Array.from({ length: 200 }, (_, i) => {
      const t = i / 199;
      const g = s * PI * 0.5 + t * TAU * 1.25;
      return [CX + cos(g) * 25, CY - 4 - t * 84 + sin(g) * 9, sin(g) >= 0 ? 2 : 0];
    });
    return [khuc(D, duoi, max(len, 0.2)), P];
  });
  for (const lop of [0, 2])
    for (const [ds, P] of con)
      if (ds.length > 5)
        veThan(n, ds, (t) => 1.8 + 4.6 * sin(min(1, t * 1.7) * PI * 0.5), P, { hoa: thoi(P, 12), vay: 3.4, lop: [lop] }); // prettier-ignore
  for (const [ds, P] of con) {
    const [x, y] = ds.at(-1);
    dauRan(n, x, y - 2, [0, 0.26, 0.3, 0.34, 0.34, 0.34, 0.34][k], P, { goc: x >= CX ? -0.12 : 0.12, lat: x >= CX ? 1 : -1, ha: [0, 0.3, 0.5, 0.7, 1, 0.8, 0.4][k], t: k / 4 }); // prettier-ignore
  }
  gop(m, n, RAN_LUA, (x, y) => (k === 6 && nhieu(x / 4, y / 4, 6) < 0.42 ? 0 : mo));
}
export const XA_HIEN_MOI = (ve) => ({
  ten: "đôi mãng vẽ lại theo mẫu DM-02",
  ve: (k) => ve(k, doiMang),
  chu_thich:
    "Hai con mãng, một lửa một than, từ miệng hang trồi lên quấn xoắn quanh chỗ trùm rồi quay ra hai bên há hàm; hang nứt và tàn lửa giữ như bản T",
});

// --- KT-02: vỏ rắn lột trong mờ -----------------------------------------------------------------------------------------------------------

const VO = {
  ...RAN_LUA,
  da: [0xfffbf0, 0xffe4c4, 0xeabc94, 0xcc9070, 0xa06858],
  bung: [0xffffff, 0xfff0d8, 0xf0d0a8, 0xc89c80],
  hoa: [0xf4b888, 0xd48860, 0xa8604c],
  mieng: [0xffe0cc, 0xe0ac94, 0xb07c70, 0x885858],
  loi: [0xffe8d8, 0xe8b8a0, 0xc08c80],
  luoi: [0xf4c0a8, 0xd89880, 0xb07468],
  noc: [0xfff4dc, 0xf0d8b0, 0xd0b088],
  mat: [0xffffff, 0xfff4d8, 0xf0dcb8, 0xd0b090],
  vien: 0x5a3028,
};
function voRan(n, k) {
  const a = taoManMin(n.w, n.h);
  const phong = [0.94, 1, 1.04, 1.05, 1.04, 1.02, 1, 1][k];
  const d = (u, v) => [CX + u * phong, CY + v * phong];
  // Cuộn dưới đất rồi cổ dựng chữ S, đầu ngẩng nhìn sang phải.
  const vong = Array.from({ length: 80 }, (_, i) => {
    const g = PI * 1.1 + (i / 79) * TAU * 1.05;
    return [...d(cos(g) * 27, -4 - (i / 79) * 8 + sin(g) * 8), sin(g) >= 0 ? 2 : 0];
  });
  veThan(a, vong, (t) => 2 + 6 * min(1, t * 2), VO, { hoa: thoi(VO, 14), vay: 4 });
  const [x0, y0] = vong.at(-1);
  const co = cong([x0, y0], d(-8, -34), d(-52, -46), d(-24, -67), 60);
  thanKhoi(a, co, (t) => 8 + 1.5 * sin(t * PI), VO, { hoa: thoi(VO, 14), vay: 4 });
  dauRan(a, ...d(-24, -67), 0.56 * phong, VO, { goc: 0.04, ha: 0.55, t: 0.2 });
  const lop = new Man(n.w, n.h);
  a.gop(lop, VO.vien);
  // thân vỏ trong mờ nhưng nét viền gần đặc: trên nền cát, tuyết vẫn đọc ra con rắn
  const laVien = (x, y) => {
    const i = (Math.floor(y) * lop.w + Math.floor(x)) * 4;
    return ((lop.data[i] << 16) | (lop.data[i + 1] << 8) | lop.data[i + 2]) === VO.vien;
  };
  dan(n, lop, (x, y) => (laVien(x, y) ? 0.94 : 0.68));
}
export const XA_LOT_MOI = (ve) => ({
  ten: "vỏ rắn lột vẽ lại theo mẫu DM-02",
  ve: (k) => ve(k, voRan),
  chu_thich:
    "Lột xác: vỏ rắn trong mờ còn nguyên đầu, nanh và hoa văn, rách răng cưa ở giữa rồi hai nửa đổ sang hai bên; lửa mới và vảy bắn giữ như bản T",
});

// --- KT-03: hồn mãng ngậm nội đan -----------------------------------------------------------------------------------------------------------

const HON_XA = {
  ...RAN_LUA,
  da: [0xfff4e8, 0xffd0b4, 0xf09c84, 0xc8685c, 0x8c4048],
  bung: [0xffffff, 0xffeedc, 0xf4c8a8, 0xc88c78],
  hoa: [0xe88468, 0xc05850, 0x883848],
  vien: 0x6c2c34,
};
function honMang(m, k, dy) {
  if (k > 6) return;
  const n = taoManMin(m.w, m.h);
  const P = HON_XA;
  const [hx, hy] = [CX - 35, dy + 4];
  const cao = CY - 4 - hy;
  // Thân xoắn từ đất lên, cổ vòng ra bên trái, đầu nhìn phải ngậm lấy nội đan ở giữa.
  const D = Array.from({ length: 160 }, (_, i) => {
    const t = i / 159;
    return [CX + 2 + sin(t * 7 + k * 0.7) * (25 - t * 8), CY - 4 - t * max(4, cao * 0.62)];
  });
  const [ax, ay] = D.at(-1);
  for (const q of cong([ax, ay], [ax - 4, ay - cao * 0.2], [hx - 24, hy + 16], [hx, hy], 40).slice(
    1,
  ))
    D.push(q);
  const ds = khuc(D, k * 0.09, 1);
  thanKhoi(n, ds, (t) => 1.4 + 5 * sin(min(1, t * 1.5) * PI * 0.5), P, { hoa: thoi(P, 12), vay: 3.4 }); // prettier-ignore
  dauRan(n, hx, hy, 0.34, P, { goc: -0.05, ha: [0.5, 0.7, 0.8, 0.9, 1, 0.6, 0.3][k], t: k / 4 });
  const a = [0.55, 0.85, 0.92, 0.92, 0.85, 0.6, 0.3][k];
  gop(m, n, P, (x, y) => (nhieu(x / 4, y / 4, 8) < (k - 3) * 0.17 ? 0 : a));
}
export const XA_GUC_MOI = (ve) => ({
  ten: "hồn mãng vẽ lại theo mẫu DM-02",
  ve: (k) => ve(k, honMang),
  chu_thich:
    "Hồn mãng xoắn mình bay lên, hàm ngậm nội đan đang sáng; đan nứt rồi vỡ thì hồn tan thành khói; vảy rã và tro nguội giữ như bản T",
});

// --- KT-06: long hồn bằng nước --------------------------------------------------------------------------------------------------------------

const LONG_HON = {
  ...RONG_BANG,
  da: [0xf4ffff, 0xb4f0f8, 0x74ccdc, 0x409cb8, 0x246480],
  bung: [0xffffff, 0xe8fffc, 0xb8e8ec, 0x78b0c0],
  bom: [0xffffff, 0xdcffff, 0x98dce8, 0x4c98b0],
  sung: [0xffffff, 0xe4f8f0, 0xa4ccc8, 0x64949c],
  mat: [0xffffff, 0xffffe0, 0xffe890, 0xc8a850],
  vien: 0x1c4c64,
};
function longHon(m, k) {
  if (k < 1) return;
  const P = LONG_HON;
  const D = Array.from({ length: 240 }, (_, i) => {
    const t = i / 239;
    return [CX - 8 + sin(t * 8.2) * (30 - t * 6), CY - 6 - t * 72];
  });
  const dau = [0, 0.16, 0.45, 0.72, 0.9, 1, 1, 1][k];
  const duoi = [0, 0, 0, 0.06, 0.2, 0.42, 0.62, 0.8][k];
  const ds = khuc(D, duoi, dau);
  const [x, y] = ds.at(-1);
  const lat = cos(dau * 8.2) >= 0 ? 1 : -1;
  const n = taoManMin(m.w, m.h);
  veThan(n, ds.map(([u, v]) => [u, v, 2]), (t) => 1.4 + 5.6 * sin(min(1, t * 1.6 + 0.1) * PI * 0.5), P, { lung: lat > 0 ? -1 : 1, gai: { cach: 7, cao: 0.9, mau: P.bom }, vay: 3.8 }); // prettier-ignore
  dauRong(n, x, y, 0.38, P, { goc: lat * -0.32, lat, ha: [0, 0.4, 0.8, 1, 0.8, 0.5, 0.3, 0.2][k], t: k / 4 }); // prettier-ignore
  const a = [0, 0.92, 0.95, 0.95, 0.9, 0.75, 0.5, 0.25][k];
  gop(m, n, P, (u, v) => (k >= 5 && nhieu(u / 4, v / 4, 8) < (k - 4) * 0.16 ? 0 : a));
}
export const GIAO_GUC_MOI = (ve) => ({
  ten: "long hồn vẽ lại theo mẫu DM-01",
  ve: (k) => ve(k, longHon),
  chu_thich:
    "Long hồn bằng nước, sừng nhánh bờm trắng, uốn khúc rời vũng nước bay lên trời, há hàm ngâm rồi tan thành mưa; vũng và mưa giữ như bản T",
});
