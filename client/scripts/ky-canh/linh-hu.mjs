// Kỳ cảnh Linh Hư Bí Cảnh (QUYET_DINH_M3 mục 104.3; #2964): núi bạch ngọc treo trên hồ có thác đổ, đài sen ngọc nâng linh châu, vòng Kính Trăng, cá linh bơi giữa không trung.
// Vẽ ở nửa cỡ (1 điểm = 2 px trong game). Bố cục ở `bo-cuc-linh-hu.ts`.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { hop, maiVo, may, vien } from "./net-chung.mjs";

const NGOC = [0x1f3d4b, 0x376270, 0x5b8d97, 0x8fbcbc, 0xc4e2da, 0xf3fffa]; // bạch ngọc
const REU = [0x1c4a45, 0x2c6d5c, 0x479677, 0x7cc49a, 0xb9eec4];
const TIM = [0x3b3a78, 0x625aa6, 0x9486d8, 0xc3b2fb, 0xe6dcff, 0xffffff];
const LAM = [0x1d6f96, 0x3fa9cc, 0x7fe0ee, 0xc9fbfa, 0xffffff];
const VANG = [0x4a3a1c, 0x84652c, 0xbd9446, 0xe8c873, 0xfff0b8];
const NGOI = [0x173a4c, 0x215a6c, 0x31808c, 0x52aaa9, 0x93d9cd];
const MUC = 0x12242f;
const T2 = Math.PI * 2;

/** Một ngọn núi: mặt trái sáng, mặt phải khuất, sống núi gấp khúc, thớ đá xiên. */
function ngon(t, cx, dinh, nua, day, seed) {
  for (let y = dinh; y <= day; y++) {
    const v = (y - dinh) / (day - dinh);
    const r = 1.5 + (nua - 1.5) * v ** 0.72;
    const song = cx + (bam(y >> 3, seed) - 0.5) * r * 0.55;
    const trai = cx - r + (bam(y >> 2, seed, 1) - 0.5) * 4 * Math.min(1, v * 6);
    const phai = cx + r + (bam(y >> 2, seed, 2) - 0.5) * 4 * Math.min(1, v * 6);
    for (let x = Math.ceil(trai); x <= phai; x++) {
      const sang = x < song;
      const xien = sang ? x + (y >> 1) : x - (y >> 1);
      const tho = bam(Math.floor(xien / 6), Math.floor((y + bam(xien >> 2, seed) * 8) / 11), seed);
      let k = sang ? 4 : 2;
      if (tho > 0.72) k++;
      else if (tho < 0.25) k--;
      if (Math.abs(x - song) < 1 && sang) k = 5;
      if (v > 0.8 && !sang) k = Math.min(k, 1 + (tho > 0.5 ? 1 : 0));
      t.px(x, y, NGOC[k]);
    }
  }
}

/** Chóp đá chúc ngược dưới đáy núi: tối dần xuống, mũi ánh lam. */
function chop(t, cx, y0, dai, nua, seed) {
  for (let y = y0; y < y0 + dai; y++) {
    const v = (y - y0) / dai;
    const r = nua * (1 - v) ** 0.8 + (bam(y >> 2, seed) - 0.5) * 3 * (1 - v);
    const song = cx + (bam(y >> 3, seed, 4) - 0.5) * r * 0.5;
    for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      const sang = x < song;
      const tho = bam(Math.floor((sang ? x - (y >> 1) : x + (y >> 1)) / 5), y >> 3, seed);
      const k = (sang ? 3 : 1) + (tho > 0.7 ? 1 : tho < 0.25 ? -1 : 0);
      const c = tron(NGOC[k], NGOC[0], 0.1 + v * 0.35);
      t.px(x, y, v > 0.82 ? tron(c, LAM[2], (v - 0.82) * 3.6) : c);
    }
  }
}

/** Dải rêu cỏ phủ một bậc đá, rủ lởm chởm xuống. */
function bacReu(t, x0, x1, y, seed) {
  for (let x = x0; x <= x1; x++) {
    const m = Math.min(1, (x - x0 + 1) / 5, (x1 - x + 1) / 5);
    const ru = 2 + Math.round(m * (2 + bam(x >> 1, seed) * 6));
    for (let j = -Math.round(2 * m); j < ru; j++)
      if (t.dac(x, y + j)) t.px(x, y + j, REU[j < 0 ? 4 : j < 2 ? 3 : j < ru - 2 ? 2 : 1]);
  }
}

/** Cây hoa tím nhỏ trên núi. */
function cayHoa(t, x, y, r, seed) {
  t.net(
    [
      [x, y],
      [x + 1, y - r],
      [x - 1, y - r * 1.6],
    ],
    MUC,
  );
  t.tan(
    [
      [x - r * 0.7, y - r * 1.5, r * 0.8, r * 0.55],
      [x + r * 0.8, y - r * 1.7, r * 0.8, r * 0.55],
      [x, y - r * 2.1, r, r * 0.7],
    ],
    TIM.slice(0, 5),
    { hat: seed, la: 2 },
  );
}

/** Thuỷ đình nhỏ: mái cong hai tầng, bốn cột. */
function dinh(t, cx, y) {
  for (const k of [-11, -4, 3, 10])
    hop(t, cx + k, y - 13, cx + k + 1, y, (x) => VANG[x === cx + k ? 3 : 1]);
  hop(t, cx - 9, y - 12, cx + 9, y - 1, (x, yy) =>
    t.mau(x, yy) === VANG[3] || t.mau(x, yy) === VANG[1]
      ? t.mau(x, yy)
      : yy < y - 9
        ? MUC
        : tron(LAM[1], MUC, 0.45),
  );
  hop(t, cx - 14, y, cx + 14, y + 2, (x, yy) => NGOC[yy === y ? 5 : 3]);
  maiVo(t, { NGOI, DONG: VANG }, cx, 18, y - 12, y - 20, 4, 7, 0, 3);
  hop(t, cx - 6, y - 23, cx + 6, y - 20, (x) => NGOC[x < cx ? 4 : 2]);
  maiVo(t, { NGOI, DONG: VANG }, cx, 11, y - 23, y - 31, 3, 2, 0, 5);
  hop(t, cx, y - 35, cx, y - 31, VANG[4]);
}

/** Núi treo 144 x 176: ba ngọn, đình ở lưng núi, đáy đá buông nhọn có tinh thể sáng. */
function nui() {
  const t = new Tranh(144, 176);
  // đáy buông xuống trước (các chóp đá chúc ngược, chóp giữa dài nhất), thân núi đè lên
  for (const [cx, dai, nua, seed] of [
    [20, 14, 15, 51],
    [126, 13, 13, 52],
    [38, 27, 18, 53],
    [108, 25, 19, 54],
    [88, 40, 19, 55],
    [54, 38, 18, 56],
    [71, 52, 20, 57],
  ])
    chop(t, cx, 118, dai, nua, seed);
  ngon(t, 116, 54, 25, 122, 11);
  ngon(t, 45, 50, 33, 122, 23);
  ngon(t, 90, 13, 34, 122, 7);
  ngon(t, 66, 76, 30, 124, 31);
  ngon(t, 22, 88, 18, 122, 41);
  ngon(t, 126, 92, 15, 122, 43);
  // mặt bệ và các bậc rêu
  for (let x = 4; x < 140; x++) {
    const m = 118 + Math.round(3 * Math.sin((x / 144) * Math.PI)) + (bam(x >> 2, 8) > 0.6 ? 1 : 0);
    for (let y = m - 4; y < m + 3; y++) t.px(x, y, REU[y < m - 2 ? 4 : y < m ? 3 : 2]);
  }
  bacReu(t, 4, 139, 121, 1);
  bacReu(t, 72, 108, 62, 2);
  bacReu(t, 26, 58, 78, 3);
  bacReu(t, 98, 134, 88, 4);
  bacReu(t, 46, 86, 98, 5);
  // tuyết ngọc sáng ở đỉnh
  for (const [cx, y0] of [
    [90, 13],
    [45, 50],
    [116, 54],
  ])
    for (let y = y0; y < y0 + 9; y++)
      for (let x = cx - 9; x < cx + 9; x++)
        if (t.dac(x, y) && y < y0 + 5 + bam(x >> 1, y0) * 5)
          t.px(x, y, x < cx ? 0xffffff : NGOC[4]);
  dinh(t, 104, 116);
  // bậc đá lên đình
  for (let i = 0; i < 6; i++)
    hop(t, 98 - i * 3, 117 + (i >> 1), 101 - i * 3, 118 + (i >> 1), NGOC[5]);
  cayHoa(t, 24, 117, 8, 2);
  cayHoa(t, 76, 117, 7, 5);
  cayHoa(t, 130, 116, 6, 7);
  cayHoa(t, 40, 77, 5, 9);
  cayHoa(t, 84, 61, 5, 12);
  // tinh thể lam mọc ở chân
  for (const [x, y, h] of [
    [12, 119, 11],
    [16, 120, 7],
    [34, 120, 8],
    [120, 119, 9],
  ])
    t.da(
      [
        [x, y - h],
        [x + 3, y - h + 4],
        [x + 2, y],
        [x - 2, y],
        [x - 2, y - h + 4],
      ],
      (a) => LAM[a < x ? 4 : 2],
    );
  // khe suối từ lưng núi xuống mép bệ (nối với thác)
  t.net(
    [
      [60, 80],
      [57, 92],
      [61, 104],
      [58, 122],
    ],
    LAM[3],
  );
  t.net(
    [
      [61, 82],
      [58, 92],
      [62, 104],
      [59, 122],
    ],
    LAM[2],
  );
  return vien(t, MUC);
}

/** Thác từ mép bệ rơi xuống hồ, tan dần thành sương; 6 khung. */
function thac(k) {
  const t = new Tranh(20, 72);
  for (let y = 0; y < 72; y++) {
    const v = y / 72;
    const r = 3.5 + v * 4;
    for (let x = 0; x < 20; x++) {
      const u = Math.abs(x + 0.5 - 10) / r;
      if (u > 1) continue;
      const s = (y - k * 4 + Math.floor(bam(x, 7) * 24) + 48) % 24;
      const a = (1 - u * u * 0.5) * (1 - v * 0.55);
      t.px(x, y, s < 5 ? LAM[4] : s < 12 ? LAM[3] : LAM[2], Math.round(a * (s < 12 ? 235 : 180)));
    }
  }
  return t;
}
/** Bọt chỗ thác chạm nước: vòng gợn lan, 6 khung. */
function bot(k) {
  const t = new Tranh(56, 24);
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 56; x++) {
      const d = Math.hypot((x + 0.5 - 28) / 28, (y + 0.5 - 12) / 12);
      if (d > 1) continue;
      const g = (d * 3 - k / 6 + 9) % 1;
      if (g < 0.22) t.px(x, y, LAM[3], Math.round(200 * (1 - d)));
      else if (d < 0.3 && bam(x, y, k) > 0.35) t.px(x, y, LAM[4], 220);
    }
  return t;
}

/** Một cánh sen: từ gốc tới mũi, bụng rộng `r`; tô sáng theo chiều dài, gân giữa. */
function canh(t, x0, y0, x1, y1, r, toi) {
  const dai = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / dai;
  const uy = (y1 - y0) / dai;
  const rong = (s) => r * Math.sin(Math.PI * Math.min(1, 0.14 + s * 0.86)) ** 0.75;
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      const a = x + 0.5 - x0;
      const b = y + 0.5 - y0;
      const s = (a * ux + b * uy) / dai;
      if (s < 0 || s > 1) continue;
      const n = a * -uy + b * ux;
      const w = rong(s);
      const u = Math.abs(n) / w;
      if (u > 1) continue;
      let k = 1.2 + s * 2.6 - toi + (n * (uy <= 0 ? 1 : -1) < 0 ? 0.5 : -0.3);
      if (u > 0.82) k += 1.1;
      if (Math.abs(n) < 0.7 && s < 0.85) k -= 0.9;
      else if (Math.abs(Math.abs(n) - w * 0.45) < 0.45 && s < 0.7) k -= 0.45;
      const c = TIM[Math.max(0, Math.min(5, Math.round(k)))];
      t.px(x, y, s < 0.22 ? tron(c, LAM[2], 0.55) : c);
      if (u > 0.93) t.px(x, y, tron(c, 0x2a2c60, 0.55));
    }
}
/** Đài sen 120 x 84: hai lớp cánh sau, gương sen, hai lớp cánh trước, lá đỡ. */
function sen() {
  const t = new Tranh(120, 84);
  const cx = 60;
  // lá sen trải mặt nước
  for (const [x, y, rx, ry, g] of [
    [22, 70, 21, 9, 0.4],
    [98, 70, 21, 9, 2.6],
    [60, 74, 30, 9, 9],
  ])
    for (let j = Math.floor(-ry); j <= ry; j++)
      for (let i = -rx; i <= rx; i++) {
        const d = Math.hypot(i / rx, j / ry);
        const goc = Math.atan2(j / ry, i / rx);
        if (d > 1 || Math.abs(goc - g) < 0.16) continue;
        const gan = Math.abs(((goc * 9) / Math.PI + 18) % 1) < 0.14 && d > 0.15;
        t.px(x + i, y + j, REU[d > 0.9 ? 4 : gan ? 3 : j < 0 ? 2 : 1]);
      }
  for (const [x, y, r] of [
    [60, 4, 12],
    [42, 9, 11],
    [78, 9, 11],
    [25, 20, 10],
    [95, 20, 10],
  ])
    canh(t, cx + (x - cx) * 0.25, 58, x, y, r, 0.9);
  for (const [x, y, r] of [
    [50, 17, 11],
    [70, 17, 11],
    [33, 25, 11],
    [87, 25, 11],
    [12, 38, 10],
    [108, 38, 10],
  ])
    canh(t, cx + (x - cx) * 0.25, 62, x, y, r, 0.3);
  // gương sen vàng, tâm sáng
  for (let y = 38; y < 60; y++)
    for (let x = 38; x < 82; x++) {
      const d = Math.hypot((x + 0.5 - cx) / 21, (y + 0.5 - 48) / 9);
      if (d > 1) continue;
      const hat = (x + (y >> 2) * 3) % 6 < 2 && y % 4 < 2;
      t.px(x, y, d < 0.35 ? LAM[4] : hat ? VANG[1] : VANG[d > 0.85 ? 4 : y < 48 ? 3 : 2]);
    }
  for (const [x, y, r] of [
    [6, 56, 9],
    [114, 56, 9],
    [24, 66, 11],
    [96, 66, 11],
  ])
    canh(t, cx + (x - cx) * 0.35, 58, x, y, r, 0);
  for (const [x, y, r] of [
    [42, 76, 12],
    [78, 76, 12],
    [60, 80, 13],
  ])
    canh(t, cx + (x - cx) * 0.4, 52, x, y, r, 0.1);
  return vien(t, 0x23285a);
}

/** Linh châu lơ lửng trên gương sen, quầng sáng thở; 4 khung. */
function chau(k) {
  const t = new Tranh(44, 44);
  const tho = 0.5 + 0.5 * Math.sin((k / 4) * T2);
  for (let y = 0; y < 44; y++)
    for (let x = 0; x < 44; x++) {
      const d = Math.hypot(x + 0.5 - 22, y + 0.5 - 22);
      const tia = Math.cos(Math.atan2(y - 21.5, x - 21.5) * 8 + (k / 4) * T2) > 0.6;
      const r = 15 + tho * 4 + (tia ? 3 : 0);
      if (d > 9 && d < r) t.px(x, y, LAM[2], Math.round(150 * (1 - (d - 9) / (r - 9))) + 12);
    }
  t.khoi([[22, 22, 9]], (x, y, s) => LAM[Math.min(4, Math.floor(s * 5.2))], { day: 9 });
  // vân linh khí trong châu
  for (let i = 0; i < 26; i++) {
    const a = i * 0.28 + (k / 4) * T2;
    t.px(22 + Math.cos(a) * (i * 0.24), 22 + Math.sin(a) * (i * 0.2), TIM[3]);
  }
  hop(t, 18, 16, 20, 17, 0xffffff);
  return t;
}

/** Vòng Kính Trăng 116 x 124: vành bạch ngọc khảm vàng, sứt góc trên phải, đứng trên gộp đá giữa nước. */
const VR = 52;
const VT = 39;
const VY = 56;
function vong() {
  const t = new Tranh(116, 124);
  const cx = 58;
  for (let y = 0; y < 116; y++)
    for (let x = 0; x < 116; x++) {
      const a = x + 0.5 - cx;
      const b = y + 0.5 - VY;
      const d = Math.hypot(a, b);
      if (d > VR || d < VT) continue;
      const g = Math.atan2(b, a);
      // chỗ sứt
      const lech = (bam(Math.floor(d / 3), 5) - 0.5) * 0.12;
      if (g > -0.95 + lech && g < -0.55 + lech) continue;
      const q = (d - VT) / (VR - VT);
      const l = (-a * 0.55 - b * 0.75) / d; // hướng sáng của mặt ngoài
      let k = 2.6 + (q > 0.5 ? l : -l) * 1.6;
      const o = (((g / T2) * 16 + 16) % 1) * 1;
      let c = NGOC[Math.max(0, Math.min(5, Math.round(k + (bam(x >> 2, y >> 2, 9) - 0.5) * 0.7)))];
      if (o < 0.035) c = NGOC[0];
      if (q < 0.14 || q > 0.88)
        c = VANG[l * (q > 0.5 ? 1 : -1) > 0.2 ? 4 : l * (q > 0.5 ? 1 : -1) > -0.4 ? 2 : 1];
      // ô khảm giọt sáng giữa mỗi đốt
      const oo = (o - 0.52) * 18;
      const qq = (q - 0.5) * 9;
      const e = Math.abs(oo) / 3.4 + Math.abs(qq) / 2.4;
      if (e < 1) c = e < 0.55 ? LAM[3] : LAM[1];
      t.px(x, y, c);
    }
  // gộp đá nổi trên mặt nước ôm chân vòng; KHÔNG có bậc hay lối bước lên, để không ai tưởng là cửa đi được
  for (const [x, dinh, nua, day, seed] of [
    [cx - 40, 88, 13, 117, 61],
    [cx + 42, 85, 12, 117, 62],
    [cx - 24, 99, 15, 119, 63],
    [cx + 27, 97, 15, 119, 64],
    [cx + 2, 106, 17, 120, 65],
    [cx - 47, 104, 9, 121, 66],
    [cx + 48, 103, 8, 121, 67],
    [cx - 12, 111, 13, 122, 68],
    [cx + 17, 110, 13, 122, 69],
  ])
    ngon(t, x, dinh, nua, day, seed);
  // rêu bám đỉnh đá, chân đá chìm vào nước
  for (let x = 0; x < t.w; x++)
    for (let y = 84; y < 124; y++) {
      if (!t.dac(x, y)) continue;
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - VY);
      if (d > VR && !t.dac(x, y - 1) && bam(x >> 2, 6) > 0.35)
        for (let j = 0; j < 2 + bam(x, 8) * 2; j++) t.px(x, y + j, REU[j ? 2 : 4]);
      if (y > 117) t.px(x, y, tron(t.mau(x, y), LAM[1], 0.55));
    }
  return vien(t, MUC);
}
/** Mặt gương trong vòng: trời đêm, trăng và biển mây; KHÔNG xoáy, để không ai tưởng là cổng đi được. 4 khung: sao nhấp nháy, mây trôi khép kín. */
function guong(k) {
  const n = VT * 2;
  const t = new Tranh(n, n);
  const DEM = [0x16265a, 0x213a78, 0x305698, 0x4a7fb4];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const d = Math.hypot(x + 0.5 - VT, y + 0.5 - VT) / VT;
      if (d > 1) continue;
      const v = y / n + (bam(x >> 1, y >> 1, 3) - 0.5) * 0.1;
      let c = DEM[Math.max(0, Math.min(3, Math.floor(v * 4.4)))];
      if (bam(x, y, 17) > 0.985 && y < 52)
        c = Math.floor(bam(x, y, 5) * 4) === k ? 0xffffff : LAM[2];
      // trăng tròn lệch trái, quầng hai nấc, vết loang nhạt
      const m = Math.hypot(x + 0.5 - 33, y + 0.5 - 30);
      if (m < 21) c = tron(c, LAM[2], m < 17 ? 0.34 : 0.16);
      if (m < 13)
        c = bam((x + 2) >> 2, y >> 2, 21) > 0.76 ? 0xd3e6ee : x + y < 58 ? 0xffffff : 0xeef7f4;
      // ba lớp mây, lớp gần sáng hơn
      for (const [y0, bien, buoc, mau] of [
        [50, 3, 2, 0x5f8fc4],
        [58, 3.5, 3, 0x93bfe0],
        [66, 3, 2, 0xcfe8f4],
      ]) {
        const g = ((x / n) * buoc + (k / 4) * (buoc === 3 ? -1 : 1)) * T2;
        const mep = y0 - Math.abs(Math.sin(g / 2)) * bien * 2 - Math.sin(g) * 1.2;
        if (y > mep) c = y < mep + 1.5 ? tron(mau, 0xffffff, 0.45) : mau;
      }
      if (d > 0.93) c = tron(c, DEM[0], 0.45);
      t.px(x, y, c);
    }
  return t;
}
/** Mảnh vòng vỡ trôi gần chỗ sứt. */
function manh(w, h, seed) {
  const t = new Tranh(w + 4, h + 4);
  t.da(
    [
      [3, 2 + h * 0.3],
      [2 + w * 0.6, 2],
      [2 + w, 2 + h * 0.5],
      [2 + w * 0.55, 2 + h],
      [2 + w * 0.15, 2 + h * 0.8],
    ],
    (x, y) =>
      y < h * 0.35 + 2 ? VANG[3] : NGOC[x < w * 0.5 ? 5 : bam(x >> 1, y >> 1, seed) > 0.5 ? 3 : 2],
  );
  return vien(t, MUC);
}

/** Cá linh: thân sáng, đuôi và vây như dải lụa; khung i bơi về hướng i / 16 vòng (0 = sang phải, xuôi kim đồng hồ). */
function ca(i) {
  const n = 40;
  const t = new Tranh(n, n);
  const g = (i / 16) * T2;
  const c = Math.cos(g);
  const s = Math.sin(g);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = x + 0.5 - 20;
      const b = (y + 0.5 - 20) / 0.8; // nhìn chếch từ trên
      const u = a * c + b * s;
      const v = -a * s + b * c - Math.sin(u * 0.28) * 1.6;
      // thân bầu, đầu tròn; đuôi hai dải lụa; đôi vây ngực xoè
      const than =
        u > -9 && u < 11 ? 5 * Math.min(1, (11 - u) / 5) ** 0.5 * Math.min(1, (u + 10) / 11) : 0;
      const duoi = -u - 7;
      if (Math.abs(v) < than) {
        const mat = u > 6.5 && u < 8.5 && Math.abs(v) > 1.8 && Math.abs(v) < 3.4;
        const dom = Math.hypot(u - 3, v) < 2.6 || Math.hypot(u + 3, v) < 1.8;
        t.px(x, y, mat ? MUC : dom ? VANG[3] : Math.abs(v) > than - 1.1 ? LAM[1] : LAM[4]);
      } else if (duoi > 0 && duoi < 12 && Math.abs(Math.abs(v) - duoi * 0.38) < 1 + duoi * 0.2)
        t.px(x, y, duoi < 5 ? LAM[4] : LAM[3], duoi < 8 ? 240 : 150);
      else if (u > -1 && u < 5 && Math.abs(v) < 4.5 + (5 - u) * 0.9) t.px(x, y, LAM[3], 210);
    }
  return t;
}

/** Bóng dẹt trên mặt nước. */
function bong(w, h, c = 0x123a55) {
  const t = new Tranh(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d =
        Math.hypot((x + 0.5 - w / 2) / (w / 2), (y + 0.5 - h / 2) / (h / 2)) +
        (bam(x >> 1, y >> 1, 2) - 0.5) * 0.1;
      if (d < 1) t.px(x, y, c, d < 0.72 ? 110 : 60);
    }
  return t;
}

const day = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const VAT = {
  nui: { khung: [nui()], neo: [72, 176] },
  thac: { khung: day(6, thac), neo: [10, 0] },
  bot: { khung: day(6, bot), neo: [28, 12] },
  sen: { khung: [sen()], neo: [60, 78] },
  chau: { khung: day(4, chau), neo: [22, 40] },
  vong: { khung: [vong()], neo: [58, 123] },
  guong: { khung: day(4, guong), neo: [VT, 123 - VY + VT] },
  manh_1: { khung: [manh(11, 9, 1)], neo: [7, 11] },
  manh_2: { khung: [manh(7, 7, 2)], neo: [5, 9] },
  ca_linh: { khung: day(16, ca), neo: [20, 20] },
  bong_nui: { khung: [bong(120, 34)], neo: [60, 17] },
  bong_sen: { khung: [bong(116, 26)], neo: [58, 13] },
  suong: {
    khung: [
      may(
        92,
        24,
        [
          [14, 17, 7, 78, 17, 6],
          [30, 12, 9],
          [46, 10, 10],
          [62, 12, 9],
        ],
        0.5,
        [0x8fc9d6, 0xb0dfe4, 0xd0f0ee, 0xf2fffc],
      ),
    ],
    neo: [46, 14],
  },
};
