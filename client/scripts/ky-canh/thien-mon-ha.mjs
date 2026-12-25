// Kỳ cảnh Thiên Môn Hạ (QUYET_DINH_M3 mục 104.3, 105; #2964): các vật đặt trên đảo bay, vẽ ở nửa cỡ (1 điểm = 2 px trong game) như cây và đá của cảnh quan.
// Mặt đảo, vách và bóng do `client/src/gfx/ground/sky-island.ts` vẽ. Bố cục ở `client/src/gfx/ky-canh/thien-mon-ha.ts`.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";

const DA = [0x3d4759, 0x5f6a7a, 0x7f8b9c, 0x9fabbb, 0xc3cedb, 0xe9eff6]; // đá lam nhạt, tối -> sáng
const VANG = [0x6e4a1c, 0xa9752b, 0xd9a441, 0xf5cf6e, 0xfff1b8];
const NGOI = [0x1c2f4a, 0x2a4a6d, 0x3a688f, 0x5a92b5, 0x9bcfe3]; // ngói lam ngọc
const CUA = [0x16203a, 0x223256, 0x314a78, 0x4a6da0];
const TUYET = [0xc9d6e4, 0xeef4fa, 0xffffff];
const MUC = 0x141a2c;

/** Viền sẫm quanh hình (chỗ trống kề điểm đặc). */
function vien(t, c = MUC) {
  const cho = [];
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++)
      if (
        !t.dac(x, y) &&
        (t.dac(x - 1, y) || t.dac(x + 1, y) || t.dac(x, y - 1) || t.dac(x, y + 1))
      )
        cho.push([x, y]);
  for (const [x, y] of cho) t.px(x, y, c);
  return t;
}
function hop(t, x0, y0, x1, y1, to) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) t.px(x, y, typeof to === "function" ? to(x, y) : to);
}

/** Mái cong: diềm mái ở `yMai`, nóc ở `yNoc`, đầu đao vểnh `venh` điểm, nóc rộng `noc` mỗi bên. */
function mai(t, cx, nua, yMai, yNoc, venh, noc) {
  for (let x = cx - nua; x <= cx + nua; x++) {
    const d = Math.abs(x - cx);
    const s = d / nua;
    const duoi = Math.round(yMai - venh * s ** 4);
    const k = Math.max(0, (d - noc) / (nua - noc));
    const tren = Math.round(yNoc + (duoi - 3 - yNoc) * Math.min(1, k ** 0.62));
    for (let y = tren; y <= duoi; y++) {
      const v = (y - tren) / Math.max(1, duoi - tren);
      const song = (x - cx + 600) % 4;
      let c = NGOI[song === 0 ? 0 : song === 1 ? 3 : 2];
      if (v > 0.55 && song !== 0) c = NGOI[song === 1 ? 2 : 1];
      if (y === duoi) c = VANG[1];
      else if (y === duoi - 1) c = song === 1 ? VANG[4] : VANG[3];
      else if (y === tren) c = VANG[2];
      else if (y <= tren + 1 && bam(x, yNoc, 3) > 0.35) c = TUYET[bam(x, y, 5) > 0.5 ? 2 : 1]; // tuyết đọng dọc nóc
      t.px(x, y, c);
    }
  }
  // đầu đao: móc vàng cong lên
  for (const h of [-1, 1]) {
    const x = cx + h * nua;
    const y = yMai - venh;
    t.net(
      [
        [x, y],
        [x + h * 2, y - 2],
        [x + h * 2, y - 5],
      ],
      VANG[3],
    );
  }
  t.net(
    [
      [cx - noc, yNoc - 1],
      [cx + noc, yNoc - 1],
    ],
    VANG[3],
  );
  for (const h of [-1, 1])
    t.net(
      [
        [cx + h * noc, yNoc - 1],
        [cx + h * (noc + 2), yNoc - 5],
      ],
      VANG[4],
    );
}

/** Trụ đá tròn có đế, đai vàng và rồng mây khắc chìm quấn quanh. */
function tru(t, x0, x1, y0, y1, seed) {
  const r = (x1 - x0) / 2;
  const cx = (x0 + x1) / 2;
  hop(t, x0, y0, x1, y1, (x, y) => {
    const u = (x - cx) / (r + 0.5);
    let l = 0.72 - Math.abs(u + 0.35) * 0.62;
    // dải xoắn lên trụ
    const p = (y + Math.asin(Math.max(-1, Math.min(1, u))) * 7 + seed) % 17;
    if (p < 5) l += p < 1.2 ? 0.2 : p > 3.8 ? -0.26 : 0.06;
    else if (bam(x, y, seed) > 0.93) l -= 0.12;
    return DA[Math.max(0, Math.min(5, Math.round(l * 6)))];
  });
  for (const y of [y0 + 1, y1 - 9]) {
    hop(t, x0 - 1, y, x1 + 1, y + 2, (x, yy) => VANG[yy === y ? 3 : yy === y + 1 ? 2 : 1]);
    t.px(x0 + 2, y, VANG[4]);
  }
  hop(t, x0 - 2, y1 - 5, x1 + 2, y1, (x, y) => DA[y === y1 - 5 ? 5 : x < cx ? 3 : 2]);
}

/** Cổng trời. `sang` 0..1: nhịp sáng của khe cửa và phong ấn. */
function congTroi(sang) {
  const t = new Tranh(124, 112);
  const cx = 62;
  // bậc đá
  for (let i = 0; i < 4; i++)
    hop(t, 8 + i * 4, 107 - i * 3, 115 - i * 4, 109 - i * 3, (x, y) =>
      y === 107 - i * 3
        ? DA[5]
        : (x + i * 5) % 13 === 0
          ? DA[1]
          : DA[3 - (y === 109 - i * 3 ? 1 : 0)],
    );
  // tường hai cánh + cửa
  hop(t, 36, 48, 88, 97, CUA[0]);
  hop(t, 38, 50, 86, 97, (x, y) => {
    const h = x < cx ? -1 : 1;
    const u = Math.abs(x - cx);
    if (u < 2) return tron(VANG[4], 0xffffff, 0.4 + 0.5 * sang);
    if (u === 2) return VANG[3];
    let c = CUA[2];
    if (u === 24 || u === 3) c = CUA[1];
    else if (h < 0 ? u > 20 : u < 7) c = CUA[3];
    // đinh vàng
    if ((u - 6) % 5 === 0 && (y - 54) % 6 === 0) c = VANG[4];
    else if ((u - 6) % 5 <= 1 && (y - 54) % 6 <= 1 && u > 5) c = VANG[1];
    return c;
  });
  // ánh sáng hắt ra từ khe cửa
  for (let y = 50; y <= 97; y++)
    for (let x = 40; x <= 84; x++) {
      const u = Math.abs(x + 0.5 - cx);
      const a = Math.max(0, 1 - u / (7 + 5 * sang)) * (0.35 + 0.3 * sang);
      if (u >= 2 && a > 0) t.phu(x, y, VANG[4], a);
    }
  // phong ấn tròn giữa cửa: hai vòng, tám vạch, nhân sáng
  const ay = 73;
  for (let y = ay - 15; y <= ay + 15; y++)
    for (let x = cx - 15; x <= cx + 15; x++) {
      const dx = x - cx;
      const dy = y - ay;
      const r = Math.hypot(dx, dy);
      const g = ((Math.atan2(dy, dx) / Math.PI) * 4 + 8.5) % 1;
      if (r <= 14.5 && r > 12.5) t.px(x, y, r > 13.5 ? VANG[1] : VANG[3]);
      else if (r <= 12.5 && r > 7.6)
        t.px(x, y, Math.abs(g - 0.5) < 0.12 ? tron(VANG[2], VANG[4], sang) : CUA[1]);
      else if (r <= 7.6 && r > 6) t.px(x, y, VANG[3]);
      else if (r <= 6) t.px(x, y, tron(r > 4 ? VANG[3] : VANG[4], 0xffffff, sang * (1 - r / 7)));
    }
  // trụ: hai trụ lớn, hai trụ nhỏ ngoài
  tru(t, 9, 15, 58, 100, 4);
  tru(t, 108, 114, 58, 100, 9);
  tru(t, 24, 37, 34, 100, 0);
  tru(t, 86, 99, 34, 100, 8);
  // xà ngang + hoành phi trơn có vân mây
  hop(t, 6, 52, 23, 57, (x, y) => VANG[y === 52 ? 3 : y === 57 ? 0 : 1]);
  hop(t, 100, 52, 117, 57, (x, y) => VANG[y === 52 ? 3 : y === 57 ? 0 : 1]);
  hop(t, 20, 39, 103, 47, (x, y) => {
    if (y === 39) return VANG[4];
    if (y === 47) return VANG[0];
    const m = (x - 20) % 12;
    return y > 41 && y < 45 && (m === 3 || m === 8 || (y === 43 && m > 3 && m < 8))
      ? VANG[3]
      : CUA[y < 43 ? 2 : 1];
  });
  // mái: hai mái nhỏ, mái lớn, mái trên
  mai(t, 13, 13, 53, 43, 4, 3);
  mai(t, 110, 13, 53, 43, 4, 3);
  hop(t, 44, 20, 80, 28, (x) => ((x - 44) % 6 < 2 ? VANG[1] : CUA[2]));
  mai(t, cx, 54, 40, 25, 8, 25);
  mai(t, cx, 33, 20, 8, 6, 13);
  // hoành phi treo dưới mái lớn
  hop(t, 48, 34, 76, 45, (x, y) =>
    x === 48 || x === 76 || y === 34 || y === 45 ? VANG[3] : CUA[0],
  );
  for (const [x, y, d] of [
    [52, 41, 5],
    [58, 37, 8],
    [60, 41, 5],
    [67, 39, 6],
  ])
    t.net(
      [
        [x, y],
        [x + d / 2, y - 1],
        [x + d, y],
      ],
      VANG[3],
    );
  // ngọc trên nóc
  t.khoi(
    [[cx, 4, 3]],
    (x, y, s) => [NGOI[2], NGOI[3], NGOI[4], 0xffffff][Math.min(3, Math.floor(s * 4))],
  );
  return vien(t);
}

/** Thác nước đổ: `pha` 0..5. Trên là mép tràn, dưới tan thành bụi nước. */
function thac(w, h, pha, seed) {
  const t = new Tranh(w, h);
  const M = [0x4c8fb0, 0x6fadc8, 0x9bcfe3, 0xc9e8f0, 0xffffff];
  for (let y = 0; y < h; y++) {
    const v = y / h;
    const le = 1.5 + v * -1.5 + Math.sin(y * 0.35 + seed) * 0.6;
    for (let x = 0; x < w; x++) {
      if (x < le || x > w - 1 - le) continue;
      // từng sợi nước rơi nhanh chậm khác nhau, chu kỳ 24 điểm chia hết cho 6 pha
      const soi = Math.floor(x / 2);
      const p = (y - pha * 4 + Math.floor(bam(soi, seed) * 24) + 240) % 24;
      let i = p < 3 ? 4 : p < 8 ? 3 : bam(soi, seed, 2) > 0.5 ? 2 : 1;
      if (x < le + 1 || x > w - 2 - le) i = Math.max(0, i - 2);
      const a = v < 0.62 ? 1 : 1 - (v - 0.62) / 0.38;
      if (a < 1 && bam(x, y - pha * 4 + 24, seed + 9) > a) continue; // tan dần thành hạt
      t.px(x, y, M[i]);
    }
  }
  return t;
}

/** Mây: `cum` là các múi; đáy phẳng, tan mép dưới. */
function may(w, h, cum, a) {
  const t = new Tranh(w, h);
  const R = [0xb7c9dc, 0xd3e0ec, 0xe9f1f8, 0xffffff];
  t.khoi(cum, (x, y, s) => R[Math.min(3, Math.floor(s * 4.4))], { dinh: 1.6, day: 7 });
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (t.dac(x, y)) {
        const d = Math.min(1, (h - 1 - y) / (h * 0.35));
        t.px(x, y, t.mau(x, y), Math.round(255 * a * (0.35 + 0.65 * d)));
      }
  return t;
}
const mayNho = () =>
  may(
    48,
    20,
    [
      [11, 13, 6],
      [21, 9, 7.5],
      [32, 11, 7],
      [40, 14, 4.5],
    ],
    0.85,
  );
const mayLon = () =>
  may(
    104,
    34,
    [
      [16, 24, 9],
      [33, 16, 12],
      [52, 18, 14],
      [70, 14, 11],
      [86, 22, 10],
      [50, 26, 8, 92, 27, 6],
    ],
    0.85,
  );

/** Một bậc mây: mặt trên phẳng và sáng để đứng được, viền vàng báo chỗ đặt chân. */
function bacMay() {
  const t = new Tranh(34, 18);
  t.khoi(
    [
      [8, 9, 5, 26, 9, 5],
      [12, 12, 4.5],
      [22, 12.5, 4],
    ],
    (x, y, s) => [0x9fb4cb, 0xb7c9dc, 0xd3e0ec, 0xf4f8fc][Math.min(3, Math.floor(s * 4.4))],
  );
  for (let y = 4; y <= 9; y++)
    for (let x = 0; x < 34; x++) {
      const r = ((x + 0.5 - 17) / 13) ** 2 + ((y + 0.5 - 7) / 3.4) ** 2;
      if (r < 1) t.px(x, y, r > 0.62 ? VANG[3] : 0xffffff);
    }
  return vien(t, 0x6f86a3);
}

/** Cầu xích: ván gỗ treo giữa hai dây xích, võng ở giữa. `w` điểm. */
function cauXich(w) {
  const h = 34;
  const t = new Tranh(w, h);
  const vong = (x) => Math.sin((x / (w - 1)) * Math.PI) * 5;
  const G = [0x3a2a20, 0x5d4431, 0x7c5d42, 0xa07c58];
  const xich = (y0, sang) => {
    for (let x = 0; x < w; x++) {
      const y = Math.round(y0 + vong(x));
      const m = x % 5;
      if (m < 3) {
        t.px(x, y - 1, DA[sang ? 4 : 3]);
        t.px(x, y + 1, DA[1]);
        if (m !== 1) t.px(x, y, DA[2]);
      } else t.px(x, y, DA[sang ? 5 : 3]);
    }
  };
  xich(4, false);
  for (let x = 0; x < w; x++) {
    const v = Math.round(vong(x));
    const o = x % 6;
    if (o === 5) continue;
    const tam = Math.floor(x / 6);
    const lech = bam(tam, 3) > 0.7 ? 1 : 0;
    for (let y = 10 + lech; y <= 22 + lech; y++) {
      let c = G[o === 0 ? 3 : o === 4 ? 1 : 2];
      if ((y + tam * 3) % 7 === 0) c = G[1];
      if (y === 22 + lech) c = G[0];
      if (y === 10 + lech && bam(x, 7) > 0.4) c = TUYET[1];
      t.px(x, y + v, c);
    }
    if (x % 18 === 2) {
      for (let y = 5; y < 11; y++) t.px(x, y + v, DA[2]);
      for (let y = 20; y < 27; y++) t.px(x, y + v, DA[3]);
    }
  }
  xich(27, true);
  // cọc neo hai đầu
  for (const x0 of [0, w - 5])
    for (const y0 of [0, 21])
      hop(t, x0, y0, x0 + 4, y0 + 12, (x, y) =>
        y < y0 + 2 ? VANG[3] : y > y0 + 10 ? DA[1] : DA[4 - Math.min(3, x - x0)],
      );
  return vien(t);
}

/** Dây xích lớn treo từ (0, y0) tới (w, y1), võng `v`: neo hai đảo với nhau. */
function xichTreo(w, y0, y1, v) {
  const h = Math.ceil(Math.max(y0, y1) + v + 6);
  const t = new Tranh(w, h);
  const P = [];
  for (let i = 0; i <= 200; i++) {
    const s = i / 200;
    P.push([3 + (w - 7) * s, y0 + 3 + (y1 - y0) * s + Math.sin(s * Math.PI) * v]);
  }
  let di = 0;
  let k = 0;
  for (let i = 1; i < P.length; i++) {
    di += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (di < 4.6) continue;
    di = 0;
    const [x, y] = P[i];
    if (k++ % 2)
      t.khoi(
        [[x - 1.6, y, 1.6, x + 1.6, y, 1.6]],
        (a, b, s) => DA[1 + Math.min(4, Math.floor(s * 5))],
      );
    else
      for (let b = -3; b <= 3; b++)
        for (let a = -3; a <= 3; a++) {
          const r = Math.hypot(a, b * 1.15);
          if (r < 3.4 && r > 1.5) t.px(x + a, y + b, DA[a + b < -1 ? 5 : a + b > 2 ? 1 : 3]);
        }
  }
  return vien(t);
}

/** Trận truyền tống trên mặt đảo: `pha` 0..3, các vạch chạy quanh vòng. */
function tran(pha) {
  const W = 52;
  const H = 36;
  const t = new Tranh(W, H);
  const L = [0x2a6f8f, 0x4fb3cf, 0x9be8f2, 0xffffff];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = (x + 0.5 - W / 2) / (W / 2 - 1);
      const dy = (y + 0.5 - H / 2) / (H / 2 - 1);
      const r = Math.hypot(dx, dy);
      if (r > 1) continue;
      const g = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1;
      let c = r > 0.93 ? DA[1] : r > 0.8 ? DA[4] : r > 0.76 ? DA[1] : DA[2];
      if (r > 0.8 && r <= 0.93 && Math.floor(g * 24) % 6 === 5) c = VANG[3];
      const o = Math.floor(g * 16);
      if (r > 0.56 && r <= 0.7)
        c = (o - pha + 16) % 4 === 0 ? L[3] : (o - pha + 16) % 4 === 1 ? L[2] : L[0];
      // hình vuông xoay lồng nhau
      const q = Math.abs(dx) + Math.abs(dy);
      const v = Math.max(Math.abs(dx), Math.abs(dy));
      if (r <= 0.56) c = Math.abs(q - 0.5) < 0.06 || Math.abs(v - 0.36) < 0.05 ? L[2] : DA[1];
      if (r < 0.16) c = pha % 2 ? L[3] : L[2];
      t.px(x, y, c);
    }
  return t;
}

/** Vầng sáng sau cổng: đĩa mờ dần theo nấc (hoà trộn cộng sáng trong game). */
function vangSang() {
  const t = new Tranh(168, 168);
  for (let y = 0; y < 168; y++)
    for (let x = 0; x < 168; x++) {
      const dx = x + 0.5 - 84;
      const dy = y + 0.5 - 84;
      const r = Math.hypot(dx, dy) / 84;
      if (r > 1) continue;
      const tia = Math.cos(Math.atan2(dy, dx) * 12) > 0.55 ? 0.14 : 0;
      const a = Math.floor(Math.max(0, (1 - r) * 0.62 + tia * (1 - r)) * 10) / 10;
      if (a > 0) t.px(x, y, r < 0.45 ? VANG[4] : VANG[3], Math.round(Math.min(1, a * 1.25) * 255));
    }
  return t;
}

/** Mọi vật: tên -> { khung, neo: [x, y] } (điểm nửa cỡ; neo là chỗ đặt vào toạ độ thế giới). */
export const VAT = {
  cong: { khung: [0, 0.5, 1].map(congTroi), neo: [62, 109] },
  vang: { khung: [vangSang()], neo: [84, 84] },
  thac_lon: { khung: [0, 1, 2, 3, 4, 5].map((p) => thac(26, 86, p, 1)), neo: [13, 0] },
  thac_nho: { khung: [0, 1, 2, 3, 4, 5].map((p) => thac(12, 60, p, 7)), neo: [6, 0] },
  may_lon: { khung: [mayLon()], neo: [52, 20] },
  may_nho: { khung: [mayNho()], neo: [24, 12] },
  bac_may: { khung: [bacMay()], neo: [17, 7] },
  cau: { khung: [cauXich(66)], neo: [0, 16] },
  xich: { khung: [xichTreo(54, 0, 72, 4)], neo: [3, 3] },
  tran: { khung: [0, 1, 2, 3].map(tran), neo: [26, 18] },
};
