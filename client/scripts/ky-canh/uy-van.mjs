// Kỳ cảnh Uy Vân Kinh (QUYET_DINH_M3 mục 104.3; #2964): trận đồ lớn trên đất, hai tháp trấn kẹp đường. Vẽ ở nửa cỡ (1 điểm = 2 px trong game). Bố cục ở `bo-cuc-uy-van.ts`.
// Cảnh báo đòn của quái màu ĐỎ: trận đồ chỉ dùng vàng kim và tím, nét mảnh, không tô mảng.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { hop, maiVo, vien } from "./net-chung.mjs";

const DA = [0x2a1719, 0x43211f, 0x6b3b36, 0x8a534a, 0xb0766a, 0xd9a596]; // đá đỏ sẫm của kinh thành
const NGOI = [0x14101c, 0x241c30, 0x372c46, 0x534463, 0x7d6b8c];
const VANG = [0x5a3a14, 0x9a6a22, 0xd4a03c, 0xf4cf70, 0xfff3c0];
const TIM = [0x3a2060, 0x6a3fa8, 0xa678e0, 0xe0c8ff];
const VAI = [0x3c1016, 0x661c22, 0x8c2f34, 0xb0504e];
const MUC = 0x100a10;
const mai = (t, ...a) => maiVo(t, { NGOI, DONG: VANG }, ...a);

/** Đá xây khối lớn: mạch so le, sáng từ trên-trái. */
const xay = (seed, cx, nua) => (x, y) => {
  const h = Math.floor(y / 6);
  const o = x + (h % 2) * 6;
  const u = (x + 0.5 - cx) / nua;
  let l = 3.1 - u * 1.5 - (u > 0.72 ? 0.9 : 0);
  if (y % 6 === 5 || o % 12 === 11) l -= 1.5;
  else if (y % 6 === 0 || o % 12 === 0) l += 0.7;
  l += (bam(Math.floor(o / 12), h, seed) - 0.5) * 0.9;
  return DA[Math.max(0, Math.min(5, Math.round(l)))];
};

/** Lá phù lớn dán dọc thân tháp: một dải sóng uốn từ trên xuống qua ba chấm tròn (vân trang trí, KHÔNG phải nét chữ). */
function phu(t, x0, y0, w, h, sang) {
  hop(t, x0, y0, x0 + w, y0 + h, (x, y) => {
    if (x === x0 || x === x0 + w || y === y0 || y === y0 + h) return VANG[1];
    const v = (y - y0) / h;
    const c = x - x0 - w / 2;
    const song = Math.abs(c - Math.sin(v * Math.PI * 4) * w * 0.27) < 1;
    const cham = [0.125, 0.375, 0.625, 0.875].some(
      (q, k) => Math.hypot(c + (k % 2 ? -1 : 1) * w * 0.2, (v - q) * h) < 1.5,
    );
    return song || cham
      ? tron(TIM[1], TIM[3], sang)
      : tron(VANG[2], VANG[3], 0.55 + (bam(x, y, 3) - 0.5) * 0.2);
  });
  for (let x = x0; x <= x0 + w; x++) if (bam(x, y0, 5) > 0.55) t.s.set(x, y0 + h, 0, 0); // mép dưới sờn
}

/** Cờ huyết cũ rủ dọc góc tháp. */
function co(t, x0, y0, w, h, seed) {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (y > h - 5 && bam(x, seed) * 6 < y - h + 5) continue;
      const s = Math.sin(y * 0.22 + x * 0.5 + seed);
      t.px(
        x0 + x + Math.round(Math.sin(y * 0.12 + seed) * 0.8),
        y0 + y,
        VAI[s > 0.5 ? 3 : s > -0.4 ? 2 : 1],
      );
    }
  hop(t, x0 - 1, y0 - 1, x0 + w, y0, VANG[1]);
}

/** Một tầng thân tháp + mái; trả về y của nóc mái (chỗ đặt tầng trên). */
function tang(t, cx, yD, nua, cao, seed, sang, lo = 0) {
  const yT = yD - cao;
  hop(t, cx - nua, yT, cx + nua - 1, yD, xay(seed, cx, nua));
  // ba ô cửa vòm, ô giữa sáng nhất
  for (const k of [-0.58, 0, 0.58]) {
    const x0 = Math.round(cx + nua * k);
    const r = k === 0 ? 5 : 3.4;
    for (let y = yT + 6; y <= yD - 3; y++)
      for (let x = Math.floor(x0 - r); x < x0 + r; x++) {
        const u = (x + 0.5 - x0) / r;
        if (Math.abs(u) > 1 || y < yT + 6 + r * (1 - Math.sqrt(1 - u * u))) continue;
        const q = (yD - y) / cao;
        const l = k === 0 ? 0.5 + sang * 0.5 : 0.3 + (1 - sang) * 0.3;
        t.px(
          x,
          y,
          Math.abs(u) > 0.78
            ? DA[0]
            : tron(tron(VANG[0], VANG[2], l), VANG[4], Math.max(0, 0.5 - q) * l),
        );
      }
  }
  hop(t, cx - nua - 3, yD - 1, cx + nua + 2, yD + 2, (x, y) =>
    y === yD - 1 ? DA[5] : y === yD + 2 ? DA[0] : DA[3],
  );
  hop(t, cx - nua, yT, cx + nua - 1, yT + 3, (x, y) => tron(xay(seed, cx, nua)(x, y), MUC, 0.55));
  const yNoc = yT - Math.round(nua * 0.3) - 3;
  mai(t, cx, nua + 11, yT + 3, yNoc, 6, Math.round(nua * 0.74), lo, seed);
  return yNoc;
}

/** Chuông đồng treo đầu mái. */
const chuong = (t, x, y) => {
  t.net(
    [
      [x, y],
      [x, y + 2],
    ],
    VANG[1],
  );
  hop(t, x - 1, y + 3, x + 1, y + 6, (a) => VANG[a < x ? 3 : a === x ? 2 : 1]);
};

/** Bệ tháp: ba bậc đá, bốn trụ góc quấn xích, gờ vàng. */
function be(t, cx, yD, nua) {
  for (let i = 0; i < 4; i++)
    hop(t, cx - nua + i * 3, yD - 4 - i * 5, cx + nua - 1 - i * 3, yD - i * 5, (x, y) =>
      y === yD - 4 - i * 5 ? DA[5] : xay(3 + i, cx, nua)(x, y),
    );
  hop(t, cx - nua + 9, yD - 21, cx + nua - 10, yD - 20, VANG[2]);
  return yD - 21;
}

/** Ngọc trấn trên đỉnh: vòng kim bao quanh, sáng theo nhịp. */
function ngoc(t, cx, y, sang) {
  for (let i = 0; i < 6; i++)
    hop(t, cx - 5 + i, y + 19 - i * 3, cx + 4 - i, y + 21 - i * 3, (x) => VANG[x < cx ? 3 : 1]);
  for (let b = -13; b <= 13; b++)
    for (let a = -13; a <= 13; a++) {
      const d = Math.hypot(a + 0.5, (b + 0.5) * 1.05);
      if (d < 12.6 && d > 10.4) t.px(cx + a, y - 6 + b, VANG[a + b < -4 ? 4 : a + b < 6 ? 2 : 1]);
    }
  t.khoi([[cx, y - 6, 6.4]], (x, yy, s) =>
    s > 0.82 ? 0xffffff : tron(TIM[1], TIM[3], Math.min(1, s * 0.7 + sang * 0.45)),
  );
}

/** Tháp trấn phía tây, còn nguyên: bệ, sáu tầng, ngọc trên đỉnh. */
function thapNguyen(sang) {
  const t = new Tranh(104, 268);
  const cx = 52;
  let y = be(t, cx, 265, 49);
  const RONG = [34, 32, 30, 28, 25, 22];
  for (let i = 0; i < 6; i++)
    y = tang(t, cx, y, RONG[i], 24 - (i >> 1), 11 + i * 7, (sang + i * 0.3) % 1);
  ngoc(t, cx, y - 18, sang);
  phu(t, cx - 6, 156, 11, 44, sang);
  for (const [x, yy, h, s] of [
    [14, 206, 34, 1],
    [83, 206, 34, 4],
    [20, 122, 28, 7],
    [78, 122, 28, 9],
  ])
    co(t, x, yy, 7, h, s);
  for (const [x, yy] of [
    [8, 219],
    [95, 219],
  ])
    chuong(t, x, yy);
  return vien(t, MUC);
}

/** Tháp phía đông: chỉ còn hai tầng, tầng ba vỡ, mép tường lởm chởm. */
function thapGay(sang) {
  const t = new Tranh(96, 128);
  const cx = 48;
  let y = be(t, cx, 125, 36);
  y = tang(t, cx, y, 30, 24, 41, sang);
  y = tang(t, cx, y, 27, 22, 50, (sang + 0.4) % 1, 0.7);
  // tầng gãy: tường chỉ còn một phần
  for (let x = cx - 24; x < cx + 24; x++) {
    const h = 6 + bam(x >> 2, 6) * 9 + Math.max(0, (cx - x) * 0.35);
    for (let yy = y - h; yy <= y + 2; yy++)
      t.px(x, Math.round(yy), yy < y - h + 2 ? DA[5] : xay(77, cx, 24)(x, Math.round(yy)));
  }
  phu(t, cx - 5, 62, 10, 32, sang);
  co(t, 13, 72, 6, 28, 3);
  co(t, 77, 74, 6, 22, 8);
  return vien(t, MUC);
}

/** Phần đỉnh gãy của tháp đông, lơ lửng nghiêng phía trên. */
function dinhGay(sang) {
  const t = new Tranh(92, 92);
  const cx = 44;
  const y = tang(t, cx, 72, 22, 19, 91, sang);
  ngoc(t, cx, y - 18, sang * 0.7);
  for (let x = cx - 24; x < cx + 24; x++) {
    const d = 4 + (1 - Math.abs(x - cx) / 24) * 9 * (0.5 + bam(x >> 1, 7));
    for (let yy = 75; yy < 75 + d; yy++)
      t.px(x, yy, yy > 72 + d ? TIM[1] : DA[bam(x >> 1, yy >> 1, 4) > 0.5 ? 1 : 2]);
  }
  // nghiêng: xô ngang theo chiều cao
  const n = new Tranh(92, 92);
  for (let yy = 0; yy < 92; yy++)
    for (let x = 0; x < 92; x++)
      if (t.dac(x, yy)) n.px(x + Math.round((60 - yy) * 0.14), yy, t.mau(x, yy));
  return vien(n, MUC);
}

/** Trận đồ trên mặt đất: ba vòng khắc, sao tám cánh lồng nhau, mạch nối ra ngoài. Nét mảnh, chỗ trống giữa các nét để lộ đất. */
function tranDo() {
  const W = 300;
  const H = 200;
  const t = new Tranh(W, H);
  const net = (x, y, c, a) => {
    if (bam(x >> 1, y >> 1, 13) > 0.9) return; // nét mòn, đứt quãng
    t.px(x, y, c, a);
  };
  const T2 = Math.PI * 2;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = (x + 0.5 - W / 2) / (W / 2 - 1);
      const dy = (y + 0.5 - H / 2) / (H / 2 - 1);
      const r = Math.hypot(dx, dy);
      if (r > 1) continue;
      const g = (Math.atan2(dy, dx) / T2 + 1) % 1;
      const d = (a) => Math.abs(r - a) * (W / 2);
      // vòng ngoài màu tím: vòng vàng cam lớn dễ bị tưởng là mép vùng báo đòn
      if (d(0.985) < 1.6 || d(0.8) < 1.1) net(x, y, TIM[1], 200);
      else if (d(0.4) < 1.3) net(x, y, VANG[2], 190);
      else if (d(0.955) < 0.7 || d(0.83) < 0.6) net(x, y, TIM[2], 150);
      else if (d(0.37) < 0.6) net(x, y, VANG[1], 170);
      else if (r > 0.84 && r < 0.95) {
        // dải khắc giữa hai vòng ngoài: vạch dài ngắn xen kẽ, không phải chữ
        const k = Math.floor(g * 96);
        const u = g * 96 - k;
        const b = bam(k, 5);
        if (u < 0.32 && r < 0.86 + b * 0.08) net(x, y, TIM[2], 150);
      } else if (r < 0.8 && r > 0.4) {
        // hai hình vuông xoay lồng nhau (sao tám cánh)
        for (const o of [0, 1 / 8]) {
          const a = (((g + o) * 4) % 1) * (Math.PI / 2) - Math.PI / 4;
          if (Math.abs(r * Math.cos(a) - 0.8 * Math.SQRT1_2) * (W / 2) < 0.9)
            net(x, y, o ? TIM[2] : VANG[2], 175);
        }
        // tám mạch nối tâm ra vòng ngoài
        const m = Math.abs(((g * 8 + 0.5) % 1) - 0.5) / 8;
        if (m * T2 * r * (W / 2) < 0.8) net(x, y, TIM[1], 150);
      }
    }
  return t;
}

/** Phù văn tám hướng: sáng lần lượt quanh trận (`k` 0..7 là độ sáng giảm dần). */
function phuVan(k) {
  const t = new Tranh(34, 24);
  const s = k === 0 ? 1 : k === 1 ? 0.6 : k === 7 ? 0.45 : 0.12;
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 34; x++) {
      const dx = (x + 0.5 - 17) / 16;
      const dy = (y + 0.5 - 12) / 11;
      const r = Math.hypot(dx, dy);
      const q = Math.abs(dx) + Math.abs(dy);
      if (Math.abs(r - 0.9) < 0.07 || Math.abs(q - 0.62) < 0.07 || (r < 0.2 && r > 0.02))
        t.px(x, y, tron(VANG[1], VANG[4], s), 150 + Math.round(90 * s));
      else if (r < 0.9 && s > 0.4) t.px(x, y, TIM[2], Math.round(70 * s));
    }
  return t;
}

/** Tâm trận: ấn khắc tám cánh trên đất, thở sáng rồi dịu tại chỗ. KHÔNG xoáy, không lõi sáng: cổng thật của vùng là xoáy vàng, tâm trận lại nằm ngay trên đường (#3107). */
function tamTran(pha) {
  const t = new Tranh(92, 62);
  const T2 = Math.PI * 2;
  const s = 0.5 - 0.5 * Math.cos((pha / TAM.length) * T2);
  for (let y = 0; y < 62; y++)
    for (let x = 0; x < 92; x++) {
      const dx = (x + 0.5 - 46) / 45;
      const dy = (y + 0.5 - 31) / 30;
      const r = Math.hypot(dx, dy);
      if (r > 1 || bam(x >> 1, y >> 1, 29) > 0.88) continue; // nét mòn như vành ngoài
      // cánh thoi: nửa góc hẹp dần về hai đầu cánh
      const g = Math.abs((((Math.atan2(dy, dx) / T2) * 8 + 8.5) % 1) - 0.5) / 8;
      const lech = g * T2 * r * 45;
      const rong = r > 0.3 && r < 0.86 ? 6.5 * Math.min((r - 0.3) / 0.3, (0.86 - r) / 0.26, 1) : -9;
      if (Math.abs(r - 0.96) < 0.025) t.px(x, y, VANG[2], 180);
      else if (Math.abs(r - 0.24) < 0.03) t.px(x, y, VANG[1], 170);
      else if (Math.abs(lech - rong) < 0.9) t.px(x, y, tron(VANG[1], VANG[3], s), 185);
      else if (lech < rong) t.px(x, y, TIM[2], Math.round(45 + 60 * s));
    }
  return t;
}

function bongThap() {
  const t = new Tranh(80, 26);
  for (let y = 0; y < 26; y++)
    for (let x = 0; x < 80; x++) {
      const d =
        Math.hypot((x + 0.5 - 40) / 40, (y + 0.5 - 13) / 13) + (bam(x >> 1, y >> 1, 2) - 0.5) * 0.1;
      if (d < 1) t.px(x, y, 0x1c1018, d < 0.72 ? 110 : 60);
    }
  return t;
}

const TAM = [0, 1, 2, 3, 4, 5];
export const VAT = {
  thap_nguyen: { khung: [0, 0.5].map(thapNguyen), neo: [52, 262] },
  thap_gay: { khung: [0, 0.5].map(thapGay), neo: [48, 122] },
  dinh_gay: { khung: [0, 0.5].map(dinhGay), neo: [44, 80] },
  tran_do: { khung: [tranDo()], neo: [150, 100] },
  phu_van: { khung: [0, 1, 2, 3, 4, 5, 6, 7].map(phuVan), neo: [17, 12] },
  tam_tran: { khung: TAM.map(tamTran), neo: [46, 31] },
  bong: { khung: [bongThap()], neo: [40, 13] },
};
