// Kỳ cảnh U Hồn Điện (QUYET_DINH_M3 mục 104.3; #2964): tháp hồn vỡ thành từng tầng lơ lửng, chính điện đổ nát trôi trên hồ, sông hồn, đèn hồn.
// Vẽ ở nửa cỡ (1 điểm = 2 px trong game). Bố cục ở `bo-cuc-u-hon-dien.ts`.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { hop, may, vien } from "./net-chung.mjs";

const SA = [0x3a2a24, 0x5c4632, 0x84683f, 0xad8d58, 0xcfb27c, 0xecd9a8]; // sa thạch
const NGOI = [0x1d1a38, 0x2f2c5a, 0x474480, 0x6a68a8, 0x9a9ad0]; // ngói tím chàm
const DONG = [0x3f3218, 0x74592a, 0xa98440, 0xd9b765, 0xf6e6a8];
const HON = [0x3c4fa0, 0x5f86dc, 0x93c8f6, 0xd6f3ff, 0xffffff];
const MUC = 0x15101c;

/** Mái cong vỡ: `lo` = mức vỡ 0..1 (thủng lỗ, sứt diềm). */
function mai(t, cx, nua, yMai, yNoc, venh, noc, lo, seed) {
  for (let x = cx - nua; x <= cx + nua; x++) {
    const d = Math.abs(x + 0.5 - cx);
    const s = d / nua;
    const duoi = Math.round(yMai - venh * s ** 4);
    const k = Math.max(0, (d - noc) / (nua - noc));
    const tren = Math.round(yNoc + (duoi - 3 - yNoc) * Math.min(1, k ** 0.62));
    for (let y = tren; y <= duoi; y++) {
      const g = bam(Math.floor((x + (y >> 2)) / 4), Math.floor(y / 4), seed);
      const mep = Math.hypot(
        (x - cx - nua * 0.5) / (nua * 0.34),
        (y - (yMai + yNoc) / 2) / ((yMai - yNoc) * 0.62),
      );
      if (lo > 0 && mep < 0.75 + g * 0.5 * lo + (lo - 0.5)) continue; // lỗ thủng lớn lệch một bên
      if (lo > 0 && g > 1 - lo * 0.1) continue;
      const v = (y - tren) / Math.max(1, duoi - tren);
      const song = (((x - cx) % 4) + 4) % 4;
      let c = NGOI[song < 1 ? 0 : song < 2 ? 3 : 2];
      if (v > 0.55 && song >= 1) c = NGOI[song < 2 ? 2 : 1];
      if (y === duoi) c = DONG[1];
      else if (y === duoi - 1) c = song < 2 && song >= 1 ? DONG[4] : DONG[2];
      else if (y === tren) c = DONG[2];
      t.px(x, y, c);
    }
  }
  for (const h of [-1, 1]) {
    const x = cx + h * nua;
    const y = yMai - venh;
    t.net(
      [
        [x, y],
        [x + h * 2, y - 2],
        [x + h * 2, y - 5],
      ],
      DONG[3],
    );
  }
}

/** Gạch sa thạch: mạch so le, sáng trên-trái. */
const gach = (seed) => (x, y) => {
  const h = Math.floor(y / 5);
  const o = x + (h % 2) * 5;
  if (y % 5 === 4 || o % 10 === 9) return SA[1];
  const n = bam(Math.floor(o / 10), h, seed);
  if (y % 5 === 0 || o % 10 === 0) return SA[4];
  return n > 0.82 ? SA[2] : n > 0.2 ? SA[3] : SA[4];
};

/** Đáy vỡ của một mảnh lơ lửng: gạch buông lởm chởm, sáng hồn hắt từ dưới lên. */
function dayVo(t, x0, x1, y0, sau, seed) {
  const to = gach(seed);
  const cx = (x0 + x1) / 2;
  const nua = (x1 - x0) / 2;
  for (let x = x0; x <= x1; x++) {
    const s = Math.abs(x - cx) / nua;
    const d = Math.max(
      1,
      sau * (1 - s ** 1.8) * (0.55 + 0.45 * bam(x >> 2, seed, 1)) + bam(x >> 1, seed, 2) * 3,
    );
    for (let y = y0; y < y0 + d; y++) {
      const v = (y - y0) / d;
      t.px(x, y, v > 0.72 ? tron(SA[1], HON[1], 0.55) : tron(to(x, y), SA[0], 0.25 + v * 0.55));
    }
  }
}

function cot(t, x0, w, y0, y1, seed) {
  hop(t, x0, y0, x0 + w - 1, y1, (x, y) => {
    const u = (x - x0 + 0.5) / w;
    let c = SA[u < 0.25 ? 4 : u < 0.55 ? 5 : u < 0.8 ? 3 : 1];
    if (bam(x >> 1, y >> 2, seed) > 0.92) c = SA[2];
    return c;
  });
  hop(t, x0 - 1, y0, x0 + w, y0 + 2, (x, y) => SA[y === y0 ? 5 : 2]);
  hop(t, x0 - 1, y1 - 2, x0 + w, y1, (x, y) => SA[y === y1 - 2 ? 5 : 2]);
}

/** Một tầng tháp: đế gạch vỡ đáy, thân hai cửa sổ cháy lửa hồn, mái cong. `nua` nửa rộng mái; `sang` 0..1. */
function tang(nua, caoThan, lo, seed, dinh, sang) {
  const caoMai = Math.round(nua * 0.36) + 5;
  const w = nua * 2 + 10;
  const nTren = dinh ? 26 : 0;
  const h = nTren + caoMai + caoThan + 18;
  const t = new Tranh(w, h);
  const cx = w / 2;
  const than = Math.round(nua * 0.66);
  const yMai = nTren + caoMai + 3;
  const yT = yMai - 3;
  const yD = yMai + caoThan;
  hop(t, cx - than, yT, cx + than - 1, yD, gach(seed));
  hop(t, cx - than, yT, cx + than - 1, yT + 4, (x, y) => tron(gach(seed)(x, y), MUC, 0.5)); // bóng mái
  // cửa vòm giữa + hai cột
  const cua = Math.max(4, Math.round(than * 0.3));
  for (let y = yMai + 3; y <= yD - 2; y++)
    for (let x = cx - cua; x < cx + cua; x++) {
      const u = (x + 0.5 - cx) / cua;
      if (y < yMai + 3 + cua * (1 - Math.sqrt(Math.max(0, 1 - u * u)))) continue;
      const q = (yD - y) / (yD - yMai);
      const lua = 0.5 + 0.5 * Math.sin(x * 0.9 + y * 0.5 + sang * 6.28);
      t.px(x, y, tron(HON[q < 0.35 ? 3 : q < 0.7 ? 2 : 1], q < 0.3 ? 0xffffff : HON[0], lua * 0.4));
    }
  for (const k of [-1, 1]) cot(t, Math.round(cx + k * (than - 3) - 2), 4, yT + 2, yD, seed);
  // lan can / đế
  hop(t, cx - than - 4, yD - 1, cx + than + 3, yD + 3, (x, y) =>
    y === yD - 1 ? SA[5] : y > yD + 1 ? SA[1] : SA[3],
  );
  dayVo(t, cx - than - 3, cx + than + 2, yD + 4, 12, seed + 3);
  mai(
    t,
    cx,
    nua,
    yMai,
    nTren + 1,
    Math.round(nua * 0.17),
    dinh ? 3 : Math.round(nua * 0.45),
    lo,
    seed,
  );
  if (dinh) {
    // chóp đồng chín vòng, ngọc hồn ở đỉnh
    for (let i = 0; i < 6; i++)
      hop(
        t,
        cx - 4 + (i >> 1),
        nTren - 3 - i * 3,
        cx + 3 - (i >> 1),
        nTren - 2 - i * 3,
        (x) => DONG[x < cx ? 4 : 2],
      );
    hop(t, cx - 1, 6, cx, nTren, DONG[1]);
    t.khoi([[cx, 5, 4]], (x, y, s) => HON[Math.min(4, 1 + Math.floor(s * 3 + sang))]);
  }
  return vien(t, MUC);
}

/** Chính điện đổ nát: nền gạch vỡ đáy, sáu cột (hai cột gãy), mái thủng lỗ lớn để lửa hồn bốc lên, cửa lớn cháy sáng. */
function chinhDien(sang) {
  const t = new Tranh(132, 106);
  const cx = 66;
  const yD = 78;
  // tường trong tối, cửa lửa hồn
  hop(t, 20, 40, 111, yD, (x, y) => tron(gach(5)(x, y), MUC, 0.42));
  for (let y = 46; y <= yD; y++)
    for (let x = cx - 14; x < cx + 14; x++) {
      const u = (x + 0.5 - cx) / 14;
      if (y < 46 + 9 * (1 - Math.sqrt(Math.max(0, 1 - u * u)))) continue;
      const lua = Math.sin(x * 0.7 + sang * 6.28) + Math.sin(y * 0.45 - sang * 6.28 + x * 0.2);
      const q = (yD - y) / 32 + Math.abs(u) * 0.5 - lua * 0.13;
      t.px(x, y, HON[q < 0.3 ? 4 : q < 0.55 ? 3 : q < 0.85 ? 2 : q < 1.1 ? 1 : 0]);
    }
  hop(t, cx - 16, 44, cx - 15, yD, (x) => DONG[x === cx - 16 ? 3 : 1]);
  hop(t, cx + 14, 44, cx + 15, yD, (x) => DONG[x === cx + 14 ? 3 : 1]);
  cot(t, 14, 7, 38, yD, 1);
  cot(t, 31, 7, 38, yD, 2);
  cot(t, 94, 7, 52, yD, 3);
  cot(t, 111, 7, 63, yD, 4);
  for (const [x0, y0] of [
    [94, 52],
    [111, 63],
  ])
    for (let x = x0 - 1; x < x0 + 8; x++)
      for (let y = y0; y < y0 + bam(x, y0) * 6; y++) t.s.set(x, y, 0, 0);
  // nền ba bậc + đáy vỡ
  for (let i = 0; i < 3; i++)
    hop(t, 9 - i * 3, yD + 1 + i * 3, 122 + i * 3, yD + 3 + i * 3 - (i >> 1), (x, y) =>
      y === yD + 1 + i * 3 ? SA[5] : (x + i * 4) % 11 === 0 ? SA[1] : SA[3],
    );
  dayVo(t, 14, 110, yD + 9, 17, 21);
  // mái lớn thủng bên phải, mái trên chỉ còn nửa trái
  mai(t, cx, 60, 40, 21, 8, 26, 0.95, 33);
  // nửa phải mái đã sập: dọn mẩu sót, chỉ còn vì kèo trơ
  for (let x = 84; x < 132; x++) for (let y = 14; y < 41; y++) t.s.set(x, y, 0, 0);
  for (const [a, b, c, d] of [
    [80, 25, 104, 36],
    [84, 38, 117, 40],
    [98, 34, 98, 40],
    [89, 30, 89, 40],
  ])
    for (const k of [0, 1])
      t.net(
        [
          [a, b + k],
          [c, d + k],
        ],
        k ? SA[0] : SA[1],
      );
  hop(t, 53, 18, 78, 24, (x, y) => tron(gach(9)(x, y), MUC, 0.3));
  mai(t, 65, 23, 19, 9, 4, 10, 0.6, 47);
  // lửa hồn bốc qua lỗ mái
  for (let i = 0; i < 70; i++) {
    const s = ((i / 70 + sang) % 1) * 26;
    const x = 88 + Math.sin(i * 2.4 + s * 0.25) * (7 - s * 0.18);
    const y = 34 - s;
    if (y > 1) t.phu(x, y, HON[s < 9 ? 3 : 2], 0.75 * (1 - s / 27));
  }
  return vien(t, MUC);
}

/** Mảnh vỡ rời: đầu cột, góc mái, bậc thềm. */
function manhCot() {
  const t = new Tranh(18, 62);
  cot(t, 5, 8, 6, 50, 6);
  for (let x = 4; x < 14; x++) for (let y = 6; y < 6 + bam(x, 3) * 7; y++) t.s.set(x, y, 0, 0);
  dayVo(t, 4, 13, 51, 7, 12);
  return vien(t, MUC);
}
function manhMai() {
  const t = new Tranh(48, 32);
  mai(t, 40, 34, 22, 5, 6, 8, 0, 51);
  for (let y = 0; y < 32; y++)
    for (let x = 34 + Math.floor(bam(y >> 1, 4) * 7); x < 48; x++) t.s.set(x, y, 0, 0);
  dayVo(t, 12, 34, 23, 6, 14);
  return vien(t, MUC);
}
function manhThem() {
  const t = new Tranh(44, 28);
  for (let i = 0; i < 3; i++)
    hop(t, 4 + i * 5, 11 - i * 3, 39 - i * 2, 13 - i * 3, (x, y) =>
      y === 11 - i * 3 ? SA[5] : (x + i * 3) % 9 === 0 ? SA[1] : SA[3],
    );
  dayVo(t, 3, 40, 14, 11, 17);
  return vien(t, MUC);
}

/** Cột sáng hồn xuyên giữa tháp, sợi sáng trôi lên. */
function cotHon(pha) {
  const t = new Tranh(20, 130);
  for (let y = 0; y < 130; y++)
    for (let x = 0; x < 20; x++) {
      const u = Math.abs(x + 0.5 - 10) / 10;
      const soi = (y + pha * 6 + Math.floor(bam(x, 5) * 24)) % 24;
      const a =
        (1 - u) ** 1.2 *
        (0.62 + (soi < 7 ? 0.38 : 0)) *
        Math.min(1, y / 30) *
        Math.min(1, (130 - y) / 16);
      if (a > 0.06)
        t.px(x, y, u < 0.3 ? HON[3] : HON[2], Math.round((Math.floor(a * 8) / 8) * 255));
    }
  return t;
}

/** Một khúc sông hồn 64 điểm, nối đầu đuôi được; `pha` 0..7 (nước trôi 8 điểm mỗi khung). */
function songHon(pha) {
  const W = 64;
  const H = 30;
  const t = new Tranh(W, H);
  const T2 = Math.PI * 2;
  for (let x = 0; x < W; x++) {
    const g = (x / W) * T2;
    const m = 15 + Math.sin(g) * 3.5;
    const r = 8.5 + Math.sin(g * 2 + 1) * 1.6;
    for (let y = 0; y < H; y++) {
      const v = (y + 0.5 - m) / r;
      if (Math.abs(v) > 1) continue;
      const tr = ((x - pha * 8) / W) * T2;
      const s = Math.sin(tr * 3 + v * 3.2) + Math.sin(tr * 2 - v * 4.6 + 1.3);
      const mep = Math.abs(v) > 0.8;
      const a = mep ? 0.34 : s > 1.15 ? 0.92 : s > 0.35 ? 0.66 : 0.46;
      t.px(x, y, HON[mep ? 1 : s > 1.15 ? 3 : s > 0.35 ? 2 : 1], Math.round(a * 255));
    }
  }
  return t;
}

/** Đèn hồn: lồng đồng nhỏ, lửa lam lay động. */
function denHon(pha) {
  const t = new Tranh(16, 26);
  for (let y = 0; y < 26; y++)
    for (let x = 0; x < 16; x++) {
      const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 13);
      if (d < 8 && d > 4) t.px(x, y, HON[2], d < 6 ? 90 : 45);
    }
  hop(t, 5, 7, 10, 8, (x) => DONG[x < 8 ? 3 : 1]);
  hop(t, 4, 18, 11, 19, (x) => DONG[x < 8 ? 3 : 1]);
  hop(t, 5, 9, 10, 17, (x, y) => {
    const s = Math.abs(x + 0.5 - 8 - Math.sin(pha * 1.57 + y * 0.6) * 0.8);
    return x === 5 || x === 10 ? DONG[1] : y < 11 && s > 1 ? HON[1] : s < 1.2 ? HON[4] : HON[3];
  });
  hop(t, 7, 4, 8, 6, DONG[2]);
  hop(t, 7, 20, 8, 23, (x, y) => (y % 2 ? HON[1] : HON[2]));
  return t;
}

/** Bóng tròn dẹt trên mặt đất / mặt nước, hai nấc. */
function bong(w, h) {
  const t = new Tranh(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d =
        Math.hypot((x + 0.5 - w / 2) / (w / 2), (y + 0.5 - h / 2) / (h / 2)) +
        (bam(x >> 1, y >> 1, 2) - 0.5) * 0.1;
      if (d < 1) t.px(x, y, 0x241c34, d < 0.72 ? 110 : 60);
    }
  return t;
}

const NHIP = [0, 0.25, 0.5, 0.75];
export const VAT = {
  dien: { khung: NHIP.map(chinhDien), neo: [66, 88] },
  tang_1: { khung: [0, 0.5].map((s) => tang(32, 22, 0, 3, false, s)), neo: [37, 42] },
  tang_2: { khung: [0, 0.5].map((s) => tang(27, 19, 0.5, 14, false, s)), neo: [32, 37] },
  tang_3: { khung: [0, 0.5].map((s) => tang(22, 17, 0.35, 25, false, s)), neo: [27, 33] },
  tang_4: { khung: [0, 0.5].map((s) => tang(17, 14, 0, 36, true, s)), neo: [22, 54] },
  manh_cot: { khung: [manhCot()], neo: [9, 56] },
  manh_mai: { khung: [manhMai()], neo: [24, 24] },
  manh_them: { khung: [manhThem()], neo: [22, 14] },
  cot_hon: { khung: [0, 1, 2, 3].map(cotHon), neo: [10, 130] },
  bong_lon: { khung: [bong(112, 34)], neo: [56, 17] },
  bong_vua: { khung: [bong(56, 20)], neo: [28, 10] },
  bong_nho: { khung: [bong(22, 9)], neo: [11, 4] },
  song: { khung: [0, 1, 2, 3, 4, 5, 6, 7].map(songHon), neo: [0, 15] },
  den_hon: { khung: [0, 1, 2, 3].map(denHon), neo: [8, 24] },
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
        [0x6f78b8, 0x8f9ad2, 0xb2bfe8, 0xd8e2fa],
      ),
    ],
    neo: [46, 14],
  },
};
