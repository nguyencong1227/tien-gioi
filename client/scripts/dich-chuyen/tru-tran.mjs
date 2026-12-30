// Trụ trận dịch chuyển trong bản đồ (QUYET_DINH_M3 mục 131.5, #3527) và dấu trên Sơn Hà Đồ. CHỜ người dùng duyệt: game chưa đọc, không tờ nào vào `client/public/`.
// Khác cổng sang bản đồ khác (vòng đá tròn đứng, xoáy xanh ngọc): đây là bệ đá thấp, trụ mảnh, tinh thạch xanh lam treo trên đầu trụ. Ba trạng thái khác nhau cả ở DÁNG, không chỉ ở màu.
import { bam, Tranh } from "../canh-quan/net.mjs";
import { vien } from "../ky-canh/net-chung.mjs";

const { abs, atan2, cos, floor, hypot, max, min, PI, round, sin } = Math;
const TAU = PI * 2;
/** (cx, cy) là tâm mặt bệ: chỗ đặt `WaypointDef.x, y`. */
export const KHUNG = { w: 96, h: 136, cx: 48, cy: 100 };
/** Số khung mỗi trạng thái: `mo` lặp, `dung` chạy một lượt rồi về `mo`. */
export const TRANG_THAI = { chua: 1, mo: 8, dung: 8 };

const VIEN = 0x1e1a22;
const DA = [0x3e3a42, 0x5a5660, 0x7c7880, 0x9e9a9e, 0xc2beb8, 0xdedacf];
const REU = [0x3e5a2c, 0x587c38, 0x7ca04a];
const LAM = [0x1c3c78, 0x2c68b8, 0x4c9cf0, 0x9cd4ff, 0xf0faff];
const NGUOI = [0x34343e, 0x4e505c, 0x6c707c, 0x8e929c, 0xb0b4ba]; // tinh thạch chưa thức
const kep = (v, a = 0, b = 1) => max(a, min(b, v));

const [RX, RY] = [38, 21];
const TREN = 5; // bệ hai bậc, mỗi bậc cao chừng này
const DAY_TRU = KHUNG.cy - 2;
const DAU_TRU = 50;

/** Một bậc tròn: thành đá phía trước rồi mặt trên. `mat(d, g, x, y)` trả màu mặt. */
function bac(t, cy, rx, ry, cao, mat) {
  const { cx } = KHUNG;
  for (let y = floor(cy - ry); y <= cy + ry + cao; y++)
    for (let x = floor(cx - rx); x <= cx + rx; x++) {
      const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
      const d = hypot(a, b);
      if (d <= 1) t.px(x, y, mat(d, atan2(b, a), x, y));
      else if (abs(a) < 1 && y + 0.5 > cy) {
        const day = cy + ry * Math.sqrt(1 - a * a);
        if (y + 0.5 > day + cao) continue;
        const khe = floor((Math.asin(a) + PI) * 5.2);
        const mep = floor((Math.asin(a) + PI) * 5.2 + 0.09) !== khe;
        const l = 2.6 - a * 1.5 - (y - day) * 0.16 + (bam(khe, cao) - 0.5) * 0.7;
        t.px(x, y, mep ? DA[0] : DA[kep(floor(l), 0, 4)]);
      }
    }
}

/** Mức sáng của trạng thái ở khung `k`. */
function muc(tt, k) {
  if (tt === "chua") return { sang: 0, nhip: 0, bay: 0 };
  if (tt === "mo") return { sang: 0.55, nhip: k / 8, bay: 5 + round(1.6 * sin((k / 8) * TAU)) };
  const s = [0.7, 0.85, 1, 1, 1, 0.9, 0.75, 0.6][k];
  return { sang: s, nhip: (k * 2) / 8, bay: [6, 8, 10, 11, 11, 9, 7, 6][k] };
}

/** Bệ hai bậc: vòng khắc và tám nét toả ra tám hướng (la bàn), sáng khi đã mở. */
function be(t, tt, k) {
  const { sang, nhip } = muc(tt, k);
  const nen = (d, g, x, y) => {
    const l = 3.3 - cos(g - PI / 4) * d * 0.5 + (bam(floor(x / 3), floor(y / 2), 5) - 0.5) * 0.9;
    return DA[kep(floor(l), 1, 5)];
  };
  bac(t, KHUNG.cy + TREN, RX + 5, RY + 3.5, TREN, (d, g, x, y) => (d > 0.965 ? DA[4] : nen(d, g, x, y))); // prettier-ignore
  bac(t, KHUNG.cy, RX - 2, RY - 1.5, TREN, (d, g, x, y) => {
    const o = (((g + PI) / TAU) * 8) % 1;
    const vach = d > 0.5 && d < 0.72 && abs(o - 0.5) * d * 28 < 1.5;
    const vong = abs(d - 0.8) < 0.034 || abs(d - 0.44) < 0.05;
    if (d > 0.955) return DA[5];
    if (!vach && !vong) return nen(d, g, x, y);
    if (!sang) return DA[0];
    const w = max(0, cos(g - nhip * TAU)) ** 4;
    return LAM[kep(floor(1.2 + sang * 1.6 + w * 1.6), 1, 4)];
  });
}

/** Trụ tám cạnh: ba mặt thấy được, ba đai khắc, đài hứng trên đầu. */
function tru(t, tt, k) {
  const { cx } = KHUNG;
  const { sang, nhip } = muc(tt, k);
  const cot = (y0, y1, nua) => {
    for (let y = y0; y <= y1; y++) {
      const w = nua(y);
      for (let x = Math.ceil(cx - w); x < cx + w; x++) {
        const u = (x + 0.5 - cx) / w;
        const m = u < -0.42 ? 4 : u < 0.42 ? 3 : 1;
        t.px(x, y, DA[m + (bam(floor(x / 2), floor(y / 3), 9) > 0.86 ? -1 : 0)]);
      }
    }
  };
  // đổ bóng chân trụ lên mặt bệ
  for (let y = -4; y <= 5; y++) for (let x = -10; x <= 15; x++) if (((x - 2.5) / 12.5) ** 2 + (y / 5) ** 2 < 1) t.phu(cx + x, DAY_TRU + y, 0x1e1a22, 0.42); // prettier-ignore
  cot(DAY_TRU - 5, DAY_TRU + 2, (y) => 10.4 - (DAY_TRU + 2 - y) * 0.28); // đế
  cot(DAU_TRU + 7, DAY_TRU - 6, (y) => 5.6 + ((y - DAU_TRU) / (DAY_TRU - DAU_TRU)) * 2); // thân
  cot(DAU_TRU, DAU_TRU + 6, (y) => 10.6 - (y - DAU_TRU) * 0.8); // đài
  for (let x = -10; x < 10; x++) t.px(cx + x, DAU_TRU, DA[5]);
  for (let x = -7; x < 8; x++) t.px(cx + x, DAU_TRU + 7, DA[0]);
  for (let x = -8; x < 8; x++) t.px(cx + x, DAY_TRU - 6, DA[0]);
  // khắc: ba hình thoi nối bằng rãnh dọc, sáng dâng từ dưới lên
  const R = (y) => {
    if (!sang) return DA[0];
    const w = max(0, cos(TAU * ((DAY_TRU - y) / 42 - nhip))) ** 3;
    return LAM[kep(floor(1.4 + sang * 1.5 + w * 1.4), 2, 4)];
  };
  for (let y = DAU_TRU + 11; y <= DAY_TRU - 10; y++) {
    const q = (y - DAU_TRU - 16) / 11;
    const lech = abs(q - round(q)) * 11;
    const r = round(q) >= 0 && round(q) <= 2 && lech <= 3 ? 3 - round(lech) : -1;
    if (r < 0) t.px(cx, y, R(y));
    else for (const a of new Set([-r, r])) t.px(cx + a, y, R(y));
  }
}

/** Tinh thạch hai chóp, năm mặt. `nga` 1 là nằm nghiêng trong đài. */
function tinhThach(t, cx, cy, sang, nga) {
  const R = sang ? LAM : NGUOI;
  const [cs, sn] = [cos(nga * 0.62), sin(nga * 0.62)];
  for (let y = -17; y <= 17; y++)
    for (let x = -17; x <= 17; x++) {
      const a = (x + 0.5) * cs + (y + 0.5) * sn;
      const b = -(x + 0.5) * sn + (y + 0.5) * cs;
      const w = b < -3 ? (b + 15) * 0.62 : (14 - b) * 0.44;
      if (abs(a) > w || w <= 0) continue;
      const u = a / w;
      let m = u < -0.25 ? 3 : u < 0.4 ? 2 : 1;
      if (b > -3) m -= u < -0.25 ? 1 : u < 0.4 ? 0 : 1;
      if (abs(b + 3) < 0.6 && u < 0.4) m = 4;
      if (sang > 0.8) m = min(4, m + 1);
      t.px(cx + x, cy + y, R[max(0, m)]);
    }
}

/** Vòng đồng nghiêng quanh tinh thạch; `sau` vẽ nửa sau. Chưa mở thì vòng rơi, gác lệch trên đài. */
function vong(t, tt, k, cy, sau) {
  const g0 = tt === "chua" ? 0.34 : -0.3 + 0.1 * sin((k / 8) * TAU);
  const DONG = [0x5e4018, 0xa87828, 0xe8c058, 0xfff0b0];
  for (let q = 0; q < TAU; q += 0.02) {
    if (sin(q) < 0 !== sau) continue;
    const [a, b] = [17.5 * cos(q), 4.4 * sin(q)];
    const x = floor(KHUNG.cx + a * cos(g0) - b * sin(g0));
    const y = floor(cy + a * sin(g0) + b * cos(g0));
    const m = sau ? 1 : cos(q) < -0.2 ? 3 : 2;
    t.px(x, y, DONG[tt === "chua" ? max(0, m - 1) : m]);
    t.px(x, y + 1, DONG[max(0, m - 2)]);
  }
}

/** Rêu và cỏ mọc: chỉ khi chưa ai mở. */
function reu(t) {
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      if (!t.dac(x, y) || t.dac(x, y - 1)) continue;
      const n = bam(floor(x / 5), floor(y / 9), 21);
      if (n < 0.3) continue;
      const d = 1 + floor(bam(x, 3, 22) * 4 * n);
      for (let i = 0; i < d; i++) if (t.dac(x, y + i)) t.px(x, y + i, REU[i === 0 ? 2 : i < 3 ? 1 : 0]); // prettier-ignore
    }
  for (const [x, y, h] of [[13, 120, 7], [16, 122, 9], [19, 123, 6], [76, 122, 8], [80, 121, 10], [83, 119, 6], [60, 126, 5], [57, 126, 7]]) for (let i = 0; i < h; i++) t.px(x + round((bam(x, 1) - 0.5) * i * 0.7), y - i, REU[i < h * 0.35 ? 0 : i < h * 0.75 ? 1 : 2]); // prettier-ignore
}

/** Đang dùng: vòng sáng dâng quanh trụ. Không tô kín, người đứng trong vẫn thấy rõ. */
function sangDang(t, k, sau) {
  const { cx, cy } = KHUNG;
  for (let i = 0; i < 3; i++) {
    const o = k / 8 + i / 3 - 0.34;
    if (o < 0 || o > 1) continue;
    const y0 = cy - o * 78;
    const r = 34 - o * 13;
    for (let q = 0; q < TAU; q += 0.03) {
      if (sin(q) < 0 !== sau) continue;
      const a = (1 - o * 0.55) * (sau ? 0.75 : 1);
      const [x, y] = [floor(cx + r * cos(q)), floor(y0 + r * 0.5 * sin(q))];
      t.phu(x, y, LAM[sau ? 2 : 4], a);
      if (!sau) t.phu(x, y + 1, LAM[2], a * 0.7);
    }
  }
  if (sau) return;
  for (let i = 0; i < 16; i++) {
    const o = (bam(i, 1, 41) + k / 8) % 1;
    const g = bam(i, 2, 41) * TAU;
    const [x, y] = [round(cx + 31 * cos(g)), round(cy + 15 * sin(g) - o * 62)];
    for (let j = 0; j < 4; j++) t.phu(x, y + j, LAM[j ? 3 : 4], 0.9 * (1 - o) * (1 - j * 0.2));
  }
}

/** Bệ: lớp sát đất, vẽ DƯỚI mọi thân để người đứng lên được. */
export function lopBe(tt, k = 0) {
  const t = new Tranh(KHUNG.w, KHUNG.h);
  be(t, tt, k);
  vien(t, VIEN);
  if (tt === "chua") reu(t);
  return t.s;
}
/** Trụ, tinh thạch, ánh sáng: xếp theo chân (z = tâm bệ). */
export function lopTru(tt, k = 0) {
  const { cx } = KHUNG;
  const { sang, bay } = muc(tt, k);
  const than = new Tranh(KHUNG.w, KHUNG.h);
  tru(than, tt, k);
  const ngoc = new Tranh(KHUNG.w, KHUNG.h);
  const cy = tt === "chua" ? DAU_TRU - 5 : DAU_TRU - 13 - bay;
  vong(ngoc, tt, k, cy + (tt === "chua" ? 3 : 0), true);
  tinhThach(ngoc, cx, cy, sang, tt === "chua" ? 1 : 0);
  vong(ngoc, tt, k, cy + (tt === "chua" ? 3 : 0), false);
  vien(ngoc, VIEN);
  if (tt === "chua") {
    // tinh thạch cắm trong đài: trụ che phần dưới
    vien(than, VIEN);
    reu(than);
    ngoc.s.blit(than.s, 0, 0);
    return ngoc.s;
  }
  const t = new Tranh(KHUNG.w, KHUNG.h);
  if (tt === "dung") sangDang(t, k, true);
  t.s.blit(vien(than, VIEN).s, 0, 0);
  t.s.blit(ngoc.s, 0, 0);
  if (tt === "dung") sangDang(t, k, false);
  return t.s;
}

/** Dấu Sơn Hà Đồ: hình trụ có tinh thạch; khác chấm tròn (cổng, NPC) và kim cương (đích nhiệm vụ). `to` cho bản đồ lớn (15x15 kể cả viền), không thì cho bản đồ nhỏ (11x10). Chưa mở: rỗng lòng, xám. */
const DAU = {
  to: ["......1......", ".....132.....", "....13322....", "...1333222...", "....13222....", ".....122.....", "......1......", "......4......", ".....444.....", ".....444.....", ".....444.....", "...4444444...", "..444444444.."],
  nho: ["....1....", "...132...", "..13322..", "...122...", "....1....", "...444...", "...444...", ".4444444."],
}; // prettier-ignore
export function dauBanDo(mo, to = true) {
  const hinh = DAU[to ? "to" : "nho"];
  const t = new Tranh(hinh[0].length + 2, hinh.length + 2);
  const M = mo ? { 1: LAM[2], 2: LAM[2], 3: LAM[4], 4: 0xf6efdc } : { 1: 0xdcdee6, 4: 0xdcdee6 };
  const o = (x, y) => hinh[y]?.[x] ?? ".";
  hinh.forEach((h, y) =>
    [...h].forEach((c, x) => {
      if (c === ".") return;
      const trong = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => o(x + a, y + b) !== "."); // prettier-ignore
      t.px(x + 1, y + 1, mo ? M[c] : trong ? 0x3a3c44 : M[1]);
    }),
  );
  return vien(t, 0x0c0a08).s;
}
