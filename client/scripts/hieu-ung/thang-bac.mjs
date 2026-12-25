/* global process */
// THANG HÀO NHOÁNG của chiêu, phần HÌNH (#2842, QUYET_DINH_M3 mục 102.6; hợp đồng số: `docs/THANG_HAO_NHOANG.md`).
// Hình riêng của từng chiêu (`hu-<hệ>.mjs`) giữ nguyên; bậc chỉ THÊM lớp trang trí quanh người dùng và trong tầm của hình:
//   quầng chân (bậc 2+), vành + dư ảnh (3+), hoa văn trận + chớp tại chỗ (4+), đáp đòn thứ hai (5), vành tầng (tầng 4+).
// Lớp trang trí vẽ riêng theo HỆ (nét ở `NET_HE`): hoạ tiết bay ra, số cánh và sao giữa trận của mỗi hệ một khác.
// `node client/scripts/hieu-ung/thang-bac.mjs` ghi tờ lớp `docs/art/hieu-ung-bac/`, thẻ duyệt `BC-01..10` và ảnh so bậc.
// CHỜ DUYỆT, chưa vào game. Tất định (không Math.random).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { bam, dan, doi, em, gay, Man, mang, net, Truong } from "./but.mjs";
import { HU_TAT_CA } from "./hu.mjs";

/** Số của bảng mục 2 trong `docs/THANG_HAO_NHOANG.md` (test canh khớp). `hat` = [Thấp, Vừa, Cao trở lên]. */
export const BAC = [
  { bac: 1, co: 1.0, hat: [6, 10, 12], duAnh: 0 },
  { bac: 2, co: 1.1, hat: [8, 14, 18], duAnh: 0 },
  { bac: 3, co: 1.25, hat: [10, 20, 26], duAnh: 1 },
  { bac: 4, co: 1.4, hat: [14, 28, 36], duAnh: 2 },
  { bac: 5, co: 1.6, hat: [18, 38, 48], duAnh: 3 },
];
/** Các lớp có mặt ở một bậc. Hồ sơ Thấp (0) bỏ lớp phụ nhưng bậc 3+ vẫn còn quầng (mục 4 của hợp đồng). */
export function lopCua(bac, hoSo = 2, tang = 1) {
  const cao = hoSo > 0;
  return {
    quang: bac >= (cao ? 2 : 3),
    vanh: cao && bac >= 3,
    duAnh: cao ? BAC[bac - 1].duAnh : 0,
    tran: cao && bac >= 4,
    chop: cao && bac >= 4,
    dap: cao && bac >= 5,
    vanhTang: tang >= 4,
    co: BAC[bac - 1].co * (1 + 0.04 * (tang - 1)),
    hat: Math.floor(BAC[bac - 1].hat[hoSo] * (1 + 0.08 * (tang - 1))),
  };
}

/** Nét của từng hệ: `mau` [lõi, sáng, giữa, tối], `canh` số hoạ tiết trên trận, `sao` [số đỉnh, bước nối] của hình giữa. */
export const NET_HE = {
  hoa: { ten: "Hỏa", chieu: "HU-24", mau: [0xfff3c4, 0xffb93c, 0xf0601c, 0x8c1c10], canh: 8, sao: [8, 3] }, // prettier-ignore
  kim: { ten: "Kim", chieu: "HU-01", mau: [0xfffce8, 0xffe27a, 0xd9a02c, 0x6e4710], canh: 6, sao: [6, 2] }, // prettier-ignore
  moc: { ten: "Mộc", chieu: "HU-11", mau: [0xf0ffd0, 0xa4e05a, 0x48a044, 0x1c5228], canh: 10, sao: [5, 1] }, // prettier-ignore
  thuy: { ten: "Thủy", chieu: "HU-64", mau: [0xe8faff, 0x7cc8f8, 0x3478d0, 0x18387c], canh: 7, sao: [7, 1] }, // prettier-ignore
  tho: { ten: "Thổ", chieu: "HU-28", mau: [0xfff0c8, 0xdcae68, 0x9c6c38, 0x4c3018], canh: 4, sao: [4, 1] }, // prettier-ignore
  bang: { ten: "Băng", chieu: "HU-42", mau: [0xffffff, 0xbcecfc, 0x64b4e4, 0x2a5c9c], canh: 6, sao: [6, 3] }, // prettier-ignore
  phong: { ten: "Phong", chieu: "HU-46", mau: [0xf4fff8, 0xaeeccc, 0x58b498, 0x246054], canh: 5, sao: [3, 1] }, // prettier-ignore
  loi: { ten: "Lôi", chieu: "HU-50", mau: [0xffffff, 0xe0bcff, 0x9c5ce8, 0x482088], canh: 9, sao: [9, 4] }, // prettier-ignore
  am: { ten: "Âm", chieu: "HU-72", mau: [0xe8dcff, 0xa48cdc, 0x64489c, 0x281848], canh: 8, sao: [5, 2] }, // prettier-ignore
  none: { ten: "Vô sắc", chieu: "HU-57", mau: [0xffffff, 0xdcd6c8, 0xa09888, 0x4c463c], canh: 12, sao: [8, 2] }, // prettier-ignore
};

/** Một hoạ tiết của hệ `he` tại (x, y), hướng `g`, cỡ `c` (~nửa chiều dài, px), độ đậm `mo` 0..1. */
export function hoaTiet(m, he, x, y, g, c, mo = 1) {
  const [loi, sang, giua, toi] = NET_HE[he].mau;
  const a = 255 * mo;
  if (c < 1.6) return void m.phu(x, y, c < 1 ? giua : sang, a);
  const p = (u, v, nhon) => [...doi(...doi(x, y, g, u * c), g + Math.PI / 2, v * c), nhon];
  const bac = [[0.55, loi, 255], [0.25, sang, 255], [0, giua, 230]]; // prettier-ignore
  if (he === "hoa") {
    // lưỡi lửa: gốc tròn, ngọn cong
    mang(m, [p(-0.9, 0), p(-0.4, 0.6), p(0.3, 0.35), p(1.2, 0.3, 1), p(0.3, -0.25), p(-0.4, -0.6)], (u, v, e) => (e > c * 0.3 ? loi : e > c * 0.12 ? sang : giua), null, a); // prettier-ignore
  } else if (he === "kim") {
    m.kiem(...p(1.2, 0).slice(0, 2), g, c * 2.4, Math.max(0.8, c * 0.24), { sang: loi, giua: sang, toi: giua, chan: toi, chuoi: toi }, a); // prettier-ignore
  } else if (he === "moc") {
    // lá: hai mặt sáng tối, gân giữa
    mang(m, [p(-1, 0, 1), p(-0.1, 0.55), p(1.1, 0, 1), p(-0.1, -0.55)], (u, v) => ((v - y) * Math.cos(g) - (u - x) * Math.sin(g) > 0 ? giua : sang), null, a); // prettier-ignore
    if (c > 3) net(m, [p(-1.2, 0), p(0.8, 0)], () => 0.6, [[0, toi, 220]], mo);
  } else if (he === "thuy") {
    mang(m, [p(-1.2, 0, 1), p(0.1, 0.55), p(0.8, 0), p(0.1, -0.55)], (u, v, e) => (e > c * 0.28 ? sang : giua), null, a); // prettier-ignore
    m.phu(...p(0.2, -0.2).slice(0, 2), loi, a);
  } else if (he === "tho") {
    // mảnh đá góc cạnh, mặt trên sáng
    mang(m, [p(-0.9, 0.2, 1), p(-0.3, 0.8, 1), p(0.7, 0.55, 1), p(0.95, -0.3, 1), p(0, -0.85, 1)], (u, v) => (v < y - c * 0.1 ? sang : giua), c > 2.4 ? toi : null, a); // prettier-ignore
  } else if (he === "bang") {
    // tinh thể: thoi dài hai mặt
    mang(m, [p(-0.8, 0, 1), p(0.1, 0.4, 1), p(1.2, 0, 1), p(0.1, -0.4, 1)], (u, v) => ((v - y) * Math.cos(g) - (u - x) * Math.sin(g) > 0 ? giua : loi), null, a); // prettier-ignore
    if (c > 3) net(m, [p(-0.5, 0.8), p(0.1, 0), p(-0.5, -0.8)], () => 0.6, [[0, sang, 230]], mo);
  } else if (he === "phong") {
    // móc gió: vòng xoắn thuôn
    const ds = Array.from({ length: 22 }, (_, i) => {
      const t = i / 21;
      const r = 1.05 * (1 - t * 0.75);
      return p(-0.2 + Math.cos(t * 5) * r, Math.sin(t * 5) * r);
    });
    net(m, ds, (t) => c * 0.24 * (1 - t) + 0.4, bac, mo);
  } else if (he === "loi") {
    net(m, gay(p(-1.2, 0), p(1.3, 0), 4, c * 0.6, 7), (t) => c * 0.2 * (1 - t) + 0.5, bac, mo);
  } else if (he === "am") {
    // trăng khuyết
    mang(m, [p(-0.5, 1, 1), p(0.7, 0.75), p(0.7, -0.75), p(-0.5, -1, 1), p(0.15, 0)], (u, v, e) => (e > c * 0.16 ? loi : sang), null, a); // prettier-ignore
  } else {
    // khí thuần: hạt tròn có lõi, đuôi mảnh
    net(m, [p(-1.3, 0), p(0.3, 0)], (t) => 0.3 + t * c * 0.42, bac, mo);
  }
}

/** Độ dẹt của mọi lớp nằm trên đất (nhìn chếch như bóng dưới chân nhân vật). */
export const DET = 0.62;
/** Cỡ chuẩn (nửa trục ngang, px) quanh chân người dùng ở `co` = 1. */
export const R_CHAN = 27;
/** Độ đục trần của lớp phủ diện rộng (mục 4 của hợp đồng). */
export const DUC_MAX = 0.45;

/** QUẦNG: sáng ở lòng, tan dần ra mép bằng điểm thưa (không vòng cứng như tấm bia); vẽ dưới nhân vật. */
export function veQuang(m, he, cx, cy, r, mo = 1) {
  const [, sang, giua] = NET_HE[he].mau;
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // ma trận Bayer 4x4
  m.to((x, y) => {
    const d = Math.hypot(x - cx, (y - cy) / DET) / r;
    if (d >= 1) return null;
    const v = (1 - d) * 1.5 - (B[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] / 16) * 0.55;
    if (v <= 0) return null;
    return [v > 0.62 ? sang : giua, 255 * DUC_MAX * mo * (v > 0.62 ? 1 : v > 0.25 ? 0.8 : 0.55)];
  });
}
/** VÀNH: nét thuôn quanh chân, dày ở phía trước, `mo` nhạt dần khi nở. */
export function veVanh(m, he, cx, cy, r, mo = 1, day = 1.5) {
  const [loi, sang, giua] = NET_HE[he].mau;
  const ds = Array.from({ length: 97 }, (_, i) => {
    const g = (i / 96) * Math.PI * 2;
    return [cx + Math.cos(g) * r, cy + Math.sin(g) * r * DET];
  });
  net(m, ds, (t) => day * (0.55 + 0.45 * Math.sin(t * Math.PI)), [[0.7, loi, 255], [0.3, sang, 240], [0, giua, 200]], mo); // prettier-ignore
}
/** HOA VĂN TRẬN của hệ: hai vòng, `canh` hoạ tiết ở giữa hai vòng, sao `sao` ở lòng; `quay` rad, `hien` 0..1 vẽ dần. */
export function veTran(m, he, cx, cy, r, quay = 0, mo = 1, hien = 1) {
  const { mau, canh, sao } = NET_HE[he];
  const [loi, sang, giua, toi] = mau;
  const o = (g, k) => [cx + Math.cos(g) * r * k, cy + Math.sin(g) * r * k * DET];
  const vong = (k, d, c, n = 96) =>
    net(m, Array.from({ length: Math.max(2, Math.round(n * hien)) + 1 }, (_, i) => o(quay + (i / n) * Math.PI * 2, k)), () => d, c, mo); // prettier-ignore
  vong(1, 1.1, [[0.4, sang, 255], [0, giua, 220]]); // prettier-ignore
  vong(0.66, 0.7, [[0, giua, 220]]);
  const [n, buoc] = sao;
  for (let i = 0; i < n; i++) {
    if ((i + 1) / n > hien) break;
    const g = (j) => -quay + (j / n) * Math.PI * 2 - Math.PI / 2;
    net(m, [o(g(i), 0.62), o(g(i + buoc), 0.62)], () => 0.6, [[0, buoc > 1 ? sang : loi, 210]], mo);
  }
  for (let i = 0; i < canh; i++) {
    if ((i + 1) / canh > hien) break;
    const g = quay + (i / canh) * Math.PI * 2;
    const [x, y] = o(g, 0.83);
    m.phu(x, y + 1, toi, 160 * mo);
    hoaTiet(m, he, x, y, Math.atan2(Math.sin(g) * DET, Math.cos(g)), Math.max(1.8, r * 0.1), mo);
  }
}
/** CHỚP TẠI CHỖ: ngôi sao sáng ngắn ở chỗ trúng (lõi nhỏ, tia nhọn dài ngắn xen kẽ), không phủ màn. */
export function veChop(m, he, cx, cy, r, mo = 1) {
  const [loi, sang, giua] = NET_HE[he].mau;
  const T = new Truong(m.w, m.h).cham(cx, cy, r * 0.42, 1);
  for (let i = 0; i < 8; i++) {
    const L = r * (i % 2 ? 0.85 : 1.5);
    T.net([[cx, cy], doi(cx, cy, (i / 8) * Math.PI * 2, L)], (t) => (1 - t) * r * 0.17 + 0.3, (t) => 0.95 - t * 0.5); // prettier-ignore
  }
  m.do(T, [[0.5, loi, 255], [0.22, sang, 235], [0, giua, 170]], mo); // prettier-ignore
}
/** ĐÁP ĐÒN THỨ HAI: vòng hoạ tiết lớn của hệ bung ra từ chỗ trúng; `t` 0..1. */
export function veDap(m, he, cx, cy, r, t, det = 1) {
  const mo = 1 - em(0.55, 1, t);
  const { canh } = NET_HE[he];
  veVanhDung(m, he, cx, cy, r * (0.35 + 0.65 * em(0, 0.8, t)), mo * 0.9, det);
  for (let i = 0; i < canh; i++) {
    const g = (i / canh) * Math.PI * 2 + 0.3;
    const d = r * (0.3 + 0.62 * em(0, 0.8, t));
    // không to hơn khe giữa hai cánh, để vòng không dính thành đĩa che hình chiêu
    hoaTiet(
      m,
      he,
      cx + Math.cos(g) * d,
      cy + Math.sin(g) * d * det,
      g,
      Math.min(r * (0.24 - 0.08 * t), (d * 2.6) / canh),
      mo,
    );
  }
}
/** Vành đứt quãng quanh chỗ trúng; `det` = độ dẹt (1 = đứng). */
function veVanhDung(m, he, cx, cy, r, mo, det) {
  const [, sang, giua] = NET_HE[he].mau;
  for (let i = 0; i < 6; i++) {
    const g0 = (i / 6) * Math.PI * 2;
    const ds = Array.from({ length: 13 }, (_, j) => {
      const g = g0 + (j / 12) * 0.75;
      return [cx + Math.cos(g) * r, cy + Math.sin(g) * r * det];
    });
    net(m, ds, (t) => 1.4 * Math.sin(t * Math.PI) + 0.4, [[0.4, sang, 240], [0, giua, 190]], mo); // prettier-ignore
  }
}

// --- Ảnh dựng thử: một chiêu hình quạt có sẵn của mỗi hệ, cùng một hình gốc ở cả năm bậc. ---
/** Khung dựng thử: người dùng đứng ở `NEO`, chân dưới đó 22 px. */
export const KHUNG = { w: 192, h: 176, so: 10, neo: [54, 88], chan: 22 };
let nguoi;
const nhanVat = () => (nguoi ??= composeFrame(SIZES.U ?? Object.values(SIZES)[0], { ...LOOKS.nam, kiem: null }, "right", "idle", 0)); // prettier-ignore

/**
 * LUẬT ĐẶT LỚP theo hình chiêu (#2842). Quầng, vành, trận luôn ở CHÂN NGƯỜI DÙNG; chớp, đáp đòn, hạt ở CHỖ TRÚNG:
 *   huong (cone, fan, line, dash, chain): 0,58 tầm, về phía đang nhìn, không rộng hơn bề ngang của hình;
 *   than (self, aura): vòng dẹt trên đất quanh chân, vẽ DƯỚI người (không nổ đè lên mặt), hạt bay quanh người;
 *   vung (ground, zone, trap, totem, nova): tâm vùng, không ra khỏi vùng;
 *   bay (bolt): nơi đạn trúng, chỉ bắt đầu sau khi đạn tới.
 */
export const NHOM_HINH = {
  cone: "huong", fan: "huong", line: "huong", dash: "huong", chain: "huong",
  self: "than", aura: "than",
  ground: "vung", zone: "vung", trap: "vung", totem: "vung", nova: "vung",
  bolt: "bay",
}; // prettier-ignore
/** Chiêu thử của từng hình khác hình quạt: hệ, mã HU. */
export const THU_HINH = {
  self: { ten: "lên bản thân", he: "none", chieu: "HU-59" },
  line: { ten: "đường thẳng", he: "moc", chieu: "HU-10" },
  bolt: { ten: "đạn bay", he: "bang", chieu: "HU-67" },
  ground: { ten: "nện xuống đất", he: "tho", chieu: "HU-33" },
  zone: { ten: "vùng lưu lại", he: "hoa", chieu: "HU-93" },
  trap: { ten: "bẫy", he: "bang", chieu: "HU-66" },
};
/** Quãng đạn bay trong ảnh thử (px). */
const BAY = 130;

/** Bố cục ảnh thử: cỡ khung, chỗ đứng `nguoi` (giữa thân), chỗ trúng `trung`, bán kính `tam` được phép trang trí quanh đó, khung bắt đầu trúng `tu`, chỗ đặt neo của tờ HU ở khung `k`. */
export function boCuc(hinh, hu) {
  const nhom = NHOM_HINH[hinh];
  const [ax, ay] = hu.neo;
  if (nhom === "huong") {
    const tam = hu.w - ax;
    const [nx, ny] = KHUNG.neo;
    const w = Math.max(KHUNG.w, nx + tam + 4);
    return { nhom, w, h: KHUNG.h, nguoi: [nx, ny], trung: [nx + tam * 0.58, ny], tam, r: Math.min(tam * 0.36, ay * 0.8), chop: Math.min(tam * 0.27, ay * 0.6), tu: 3, dat: () => [nx, ny] }; // prettier-ignore
  }
  const le = 60; // chỗ cho quầng chân lớn nhất
  if (nhom === "than") {
    const [w, h] = [Math.max(hu.w + 8, le * 2), hu.h + 34];
    const nx = Math.max(ax + 4, le);
    const ny = ay + 6 - KHUNG.chan;
    const r = Math.min(ax, hu.w - ax);
    return { nhom, w, h, nguoi: [nx, ny], trung: [nx, ny + KHUNG.chan], tam: r, r: r * 0.86, chop: 0, tu: 3, dat: () => [nx, ny + KHUNG.chan] }; // prettier-ignore
  }
  if (nhom === "vung") {
    const r = Math.min(ax, hu.w - ax, ay, hu.h - ay);
    const nx = le;
    const cx = nx + 22 + ax;
    const h = Math.max(hu.h + 8, KHUNG.h - 20);
    const cy = Math.round((h - hu.h) / 2) + ay;
    return { nhom, w: cx + hu.w - ax + 4, h, nguoi: [nx, Math.min(cy, h - 60)], trung: [cx, cy], tam: r, r: r * 0.7, chop: r * 0.45, tu: 3, dat: () => [cx, cy] }; // prettier-ignore
  }
  const [b0, b1] = hu.pha.bay;
  const [nx, cy] = [ax + 4, Math.max(ay + 4, 66)]; // đuôi đạn lúc rời tay không cụt ở mép thẻ
  const r = Math.min(hu.w - ax, ay, hu.h - ay);
  const tx = nx + BAY;
  return { nhom, w: tx + hu.w - ax + 4, h: Math.max(cy + hu.h - ay + 4, cy + 64), nguoi: [nx, cy], trung: [tx, cy], tam: r, r: r * 0.7, chop: r * 0.6, tu: hu.pha.trung[0], dat: (k) => [nx + BAY * Math.min(1, Math.max(0, k - b0 + 0.6) / (b1 - b0 + 1)), cy] }; // prettier-ignore
}

/** Khung của một tờ HU, vẽ một lần rồi nhớ (dư ảnh dùng lại khung trước; người gọi chỉ đọc). */
const NHO_KHUNG = new Map();
export function khungHu(hu, j) {
  if (!NHO_KHUNG.has(hu)) NHO_KHUNG.set(hu, []);
  return (NHO_KHUNG.get(hu)[j] ??= hu.khung(j));
}

/** Khung thứ `k` (0..9) của hệ `he` ở bậc `bac`, tầng `tang`, hồ sơ `hoSo` (0 Thấp, 1 Vừa, 2 Cao). `hinh` = hình chiêu thử (mặc định hình quạt của hệ). `coNguoi` = vẽ cả nhân vật. */
export function dungThu(he, bac, k, { tang = 1, hoSo = 2, coNguoi = true, hinh = "cone" } = {}) {
  const hu = HU_TAT_CA[(hinh === "cone" ? NET_HE[he] : THU_HINH[hinh]).chieu];
  const B = boCuc(hinh, hu);
  const m = new Man(B.w, B.h);
  const L = lopCua(bac, hoSo, tang);
  const [nx, ny] = B.nguoi;
  const cy = ny + KHUNG.chan;
  const t = k / (KHUNG.so - 1);
  const mo = em(-0.12, 0.15, t) * (1 - em(0.72, 1, t));
  const r = R_CHAN * L.co;
  // dưới chân
  if (L.quang) veQuang(m, he, nx, cy, r, mo);
  if (L.tran) veTran(m, he, nx, cy, r, t * 0.9, mo, em(-0.1, 0.35, t));
  if (L.vanh) veVanh(m, he, nx, cy, r * (0.7 + 0.42 * em(0, 0.6, t)), mo * (1 - em(0.35, 0.8, t) * 0.7)); // prettier-ignore
  if (L.vanhTang) veVanh(m, he, nx, cy, r * 1.16, mo * 0.9, 1);
  const [tx, ty] = B.trung;
  const dap = (det) => veDap(m, he, tx, ty, B.r, (k - B.tu - 1) / (KHUNG.so - B.tu - 1), det);
  if (L.dap && k > B.tu && B.nhom === "than") dap(DET);
  if (coNguoi) {
    const p = nhanVat();
    dan(m, { w: m.w, h: m.h, data: datVao(p, m, nx - p.w / 2, ny - p.h / 2) });
  }
  // hình của chiêu (giữ nguyên cỡ: đây là tầm đánh thật) + dư ảnh là chính các khung trước đó
  const ve = (j, q) => {
    if (j < 0 || j >= hu.so_khung) return;
    const [X, Y] = B.dat(j);
    const f = khungHu(hu, j);
    dan(m, { w: m.w, h: m.h, data: datVao(f, m, X - hu.neo[0], Y - hu.neo[1]) }, () => q);
  };
  for (let i = L.duAnh; i >= 1; i--) ve(k - i, 0.42 - i * 0.09);
  ve(k, 1);
  // chỗ trúng: mọi thứ bay ra dừng trong tầm của hình
  if (L.chop && B.chop > 0 && k >= B.tu && k <= B.tu + 1) veChop(m, he, tx, ty, Math.min((bac === 5 ? 17 : 12) * L.co, B.chop), k === B.tu ? 1 : 0.55); // prettier-ignore
  if (L.dap && k > B.tu && B.nhom !== "than") dap(1);
  for (let i = 0; i < L.hat; i++) {
    const sinh = B.tu - 2 + bam(i, 3) * 4;
    const doiHat = (k - sinh) / 4.5;
    if (doiHat < 0 || doiHat >= 1) continue;
    const c = (1.3 + bam(i, 23) * 1.9) * L.co * (1 - doiHat * 0.5);
    const ra = bam(i, 17) * 0.5 + 0.5 * em(-0.2, 1, doiHat);
    const mh = 1 - em(0.5, 1, doiHat);
    if (B.nhom === "huong") {
      const g = (bam(i, 11) - 0.5) * (hinh === "line" ? 0.16 : 1.9);
      const d = B.tam * (0.25 + 0.62 * ra);
      hoaTiet(m, he, nx + Math.cos(g) * d, ny + Math.sin(g) * d, g, c, mh);
    } else {
      if (k < B.tu && B.nhom === "bay") continue; // đạn chưa tới thì chưa có mảnh văng
      const g = bam(i, 11) * Math.PI * 2;
      const o = B.nhom === "than" ? [tx, B.nguoi[1]] : [tx, ty];
      hoaTiet(m, he, ...doi(...o, g, B.tam * (0.3 + 0.52 * ra)), g, c, mh);
    }
  }
  return m;
}
/** Chép khung `f` vào mảng cỡ màn `m` tại (ox, oy), cắt phần thừa. */
function datVao(f, m, ox, oy) {
  const out = new Uint8ClampedArray(m.w * m.h * 4);
  ox = Math.round(ox);
  oy = Math.round(oy);
  for (let y = 0; y < f.h; y++) {
    const Y = y + oy;
    if (Y < 0 || Y >= m.h) continue;
    for (let x = 0; x < f.w; x++) {
      const X = x + ox;
      if (X < 0 || X >= m.w) continue;
      const s = (y * f.w + x) * 4;
      out.set(f.data.subarray(s, s + 4), (Y * m.w + X) * 4);
    }
  }
  return out;
}

const cheo = (s, f, ox) => {
  for (let y = 0; y < f.h; y++)
    s.data.set(f.data.subarray(y * f.w * 4, (y + 1) * f.w * 4), (y * s.w + ox) * 4);
};
/** Tờ LỚP cho client (chưa vào gói): `tran-<hệ>.png` 1 khung; `dap-<hệ>.png` 5 khung. Cỡ ứng với bậc 5. */
export const LOP = { tran: { w: 96, h: 62, so: 1, r: 43 }, dap: { w: 100, h: 100, so: 5, r: 42 } };
export function toLop(he, ten) {
  const { w, h, so, r } = LOP[ten];
  const s = new Surface(w * so, h);
  for (let k = 0; k < so; k++) {
    const m = new Man(w, h);
    if (ten === "tran") veTran(m, he, w / 2, h / 2, r);
    else veDap(m, he, w / 2, h / 2, r, k / so);
    cheo(s, m, k * w);
  }
  return s;
}

export const NGAY = "2026-12-25";
export const MA_BC = Object.keys(NET_HE).map((he, i) => [`BC-${String(i + 1).padStart(2, "0")}`, he]); // prettier-ignore
/** Thẻ của từng hình chiêu: BC-11 trở đi. */
export const MA_HINH = Object.keys(THU_HINH).map((hinh, i) => [`BC-${11 + i}`, hinh]);
export function theBac(he, hinh = "cone") {
  let s;
  BAC.forEach(({ bac }, b) => {
    for (let k = 0; k < KHUNG.so; k++) {
      const f = dungThu(he, bac, k, { hinh });
      s ??= new Surface(f.w * KHUNG.so * BAC.length, f.h);
      cheo(s, f, (b * KHUNG.so + k) * f.w);
    }
  });
  return s;
}
const TEN_BAC = ["Luyện Khí", "Trúc Cơ", "Kim Đan, Nguyên Anh", "Hóa Thần, Luyện Hư", "Hợp Thể trở lên"]; // prettier-ignore

export function ghiThe(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf-8")) : { phien_ban: 1, ma: {} }; // prettier-ignore
  const the = [
    ...MA_BC.map(([ma, he]) => [ma, he, "cone", `Thang hào nhoáng của chiêu hệ ${NET_HE[he].ten}: bậc 1 đến 5`]), // prettier-ignore
    ...MA_HINH.map(([ma, h]) => [ma, THU_HINH[h].he, h, `Thang hào nhoáng của chiêu ${THU_HINH[h].ten}: bậc 1 đến 5`]), // prettier-ignore
  ];
  for (const [ma, he, hinh, doi_tuong] of the) {
    const s = theBac(he, hinh);
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), s.toPNG());
    manifest.ma[ma] = {
      doi_tuong,
      nhom: "HU",
      phuong_an: [
        {
          chu: "T",
          ten: "thang bậc v1",
          anh: `${ma}/T.png`,
          chu_thich:
            "CÙNG một chiêu ở năm bậc, để so độ hào nhoáng: bậc cao thêm quầng, vành, dư ảnh, trận dưới chân, chớp, đáp đòn thứ hai. Tầm đánh không đổi",
          co_goc: [s.w / KHUNG.so / BAC.length, s.h],
          so_khung: KHUNG.so * BAC.length,
          dong_tac: BAC.map(({ bac }, i) => ({ ten: `Bậc ${bac} (${TEN_BAC[i]})`, khung: KHUNG.so, ms: 70, lap: true })), // prettier-ignore
          ngay: NGAY,
        },
      ],
    };
  }
  const text = JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]"); // prettier-ignore
  fs.writeFileSync(file, `${text}\n`);
}
export function ghiLop(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const he of Object.keys(NET_HE))
    for (const ten of Object.keys(LOP))
      fs.writeFileSync(path.join(dir, `${ten}-${he}.png`), toLop(he, ten).toPNG());
}
/** Ảnh so: mỗi hàng một hệ, mỗi cột một bậc, khung `k`, nền cỏ. */
export function anhSo(ds, k, chon = {}) {
  const s = new Surface(KHUNG.w * BAC.length, KHUNG.h * ds.length).fill(0x5f7f4c);
  ds.forEach((he, i) =>
    BAC.forEach(({ bac }, b) => {
      const f = dungThu(he, bac, k, chon);
      const o = new Surface(f.w, f.h);
      o.data.set(f.data);
      s.blit(o, b * KHUNG.w, i * KHUNG.h);
    }),
  );
  return s;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const goc = fileURLToPath(new URL("../../../docs", import.meta.url));
  ghiLop(path.join(goc, "art/hieu-ung-bac"));
  ghiThe(path.join(goc, "art/tu-lam"));
}
