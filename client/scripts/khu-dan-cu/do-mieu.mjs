// Đồ của Cổ Miếu Hoang và Hồ Sen, hai khu mới của Lạc Hà cỡ 160 x 160 (QUYET_DINH_M3 mục 131). Bản vẽ sẵn, chưa vào game.
// Cùng quy ước với `do-giao.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY.
import { bam } from "../canh-quan/net.mjs";
import { DA, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, maiVo, vien } from "../ky-canh/net-chung.mjs";
import { KIEU, O } from "./nha.mjs";
import { chon } from "./nha-vung.mjs";

const { abs, cos, hypot, round, sin, sqrt } = Math;
const K = KIEU.lac_ha;
const REU = [0x34482a, 0x4c6636, 0x6c8a48, 0x92ac62];
const DONG_CU = [0x2c3a34, 0x46584a, 0x6a8068, 0x96a884, 0xc2caa0]; // đồng lên gỉ xanh
const TRO = [0x5a544e, 0x7c756c, 0xa39b8f];
const LA_SEN = [0x2a5a3e, 0x3c7a4c, 0x5a9a58, 0x86bc6c];
const SEN = [0xb8567c, 0xe088a4, 0xf6b8c8, 0xffe6ea];

const da = (p, q, m) => chon(DA, m + (bam(p >> 2, q >> 1, 5) - 0.5) * 1.3);
/** Rêu bám mặt trên của hình đã vẽ: `mat` là phần chỗ có rêu, càng xuống càng thưa. */
function reu(t, mat, hat) {
  for (let p = 1; p < t.w - 1; p++)
    for (let q = 1; q < t.h - 3; q++) {
      if (!t.dac(p, q) || t.dac(p, q - 1) || bam(p >> 2, hat, q >> 3) > mat) continue;
      const n = 1 + floorBam(p, hat, 3);
      for (let k = 0; k < n; k++) if (t.dac(p, q + k)) t.px(p, q + k, REU[k ? 1 : bam(p, q, hat) > 0.6 ? 3 : 2]); // prettier-ignore
    }
}
const floorBam = (a, b, n) => Math.floor(bam(a, b, 11) * n);
/** Cụm cỏ dại mọc ở chân hình. */
function co(t, x, y, cao, hat) {
  for (let i = -3; i <= 3; i++) {
    const h = cao * (0.5 + bam(i, hat, 4) * 0.5) - abs(i) * 0.6;
    t.net([[x + i, y], [x + i * 1.5, y - h]], REU[1 + (abs(i + hat) % 3)]); // prettier-ignore
  }
}
/** Đống ngói vỡ, gạch vụn. */
function dongNgoi(t, x0, x1, y, cao, hat) {
  const cx = (x0 + x1) / 2;
  const r = (x1 - x0) / 2;
  const vai = (p) => y - cao * sqrt(Math.max(0, 1 - ((p - cx) / r) ** 2)) * (0.8 + bam(p >> 2, hat, 2) * 0.3); // prettier-ignore
  for (let p = round(x0); p <= x1; p++) hop(t, p, round(vai(p)), p, y, (a, b) => da(a, b, b > y - 2 ? 0.6 : 1.4)); // prettier-ignore
  for (let i = 0; i < r * 1.4; i++) {
    const p = x0 + 3 + bam(i, hat, 21) * (x1 - x0 - 8);
    const q = vai(p) + 1 + bam(i, hat, 22) * (y - vai(p) - 4);
    const ng = bam(i, hat, 23);
    const [a, b] = [cos(ng * 2 - 1) * 5, sin(ng * 2 - 1) * 5];
    const m = ng > 0.75 ? K.TUONG : K.NGOI;
    t.da([[p, q], [p + a, q + b], [p + a - b * 0.5, q + b + 3], [p - b * 0.5, q + 3]], (u, v) => m[v < q + b * 0.5 + 1 ? 3 : 1 + (i % 2)]); // prettier-ignore
  }
}

/** Điện thờ đổ: nửa trái còn mái và vách, nửa phải chỉ còn chân tường, cột gãy và đống ngói. Chặn 9 x 3 ô dưới. */
export function mieuDo() {
  const w = 9 * O;
  const t = to(w + 18, 108);
  const [cx, y] = [t.w / 2, t.h - 2];
  const [x0, x1] = [cx - w / 2 + 2, cx + w / 2 - 3];
  hop(t, x0 - 1, y - 9, x1 + 1, y, (p, q) => (q === y - 9 ? DA[4] : (p + (((q - y + 9) / 3) | 0) * 7) % 13 === 0 ? DA[1] : da(p, q, p < cx ? 2.8 : 2))); // prettier-ignore
  const nen = y - 10;
  // vách: cao bên trái, sạt dần về bên phải
  const cao = (p) => {
    const k = (p - x0) / (x1 - x0);
    return round((k < 0.5 ? 38 : 38 - (k - 0.5) * 74) + (k < 0.5 ? 0 : (bam(p >> 2, 3, 9) - 0.5) * 7));
  }; // prettier-ignore
  for (let p = x0 + 6; p <= x1 - 4; p++)
    for (let q = nen - Math.max(3, cao(p)); q <= nen; q++) {
      const gach = bam(p >> 3, q >> 3, 14) > 0.7; // vữa bong lộ gạch
      const c = gach ? ((q % 4 === 0 || (p + (q >> 2) * 4) % 8 === 0) ? K.TUONG[0] : K.TUONG[1]) : K.VACH[bam(p >> 2, q >> 1, 8) > 0.8 ? 1 : q < nen - 32 ? 0 : 2]; // prettier-ignore
      t.px(p, q, q === nen - cao(p) ? K.TUONG[3] : c);
    }
  // cửa lớn tối om, một cánh còn treo lệch
  const c = round(cx - 22);
  hop(t, c - 13, nen - 30, c + 13, nen, (p, q) => (abs(p - c) > 11 || q < nen - 27 ? K.COT[abs(p - c) > 12 || q === nen - 30 ? 1 : 2] : q > nen - 7 ? 0x2c2428 : 0x1c161c)); // prettier-ignore
  t.da([[c + 1, nen - 26], [c + 11, nen - 23], [c + 12, nen], [c + 4, nen - 1]], (p, q) => K.COT[(q + 60) % 8 === 0 ? 1 : p < c + 7 ? 3 : 2]); // prettier-ignore
  // cửa sổ gãy chấn song
  const s = round(cx - 52);
  hop(t, s - 7, nen - 26, s + 7, nen - 11, (p, q) => (abs(p - s) === 7 || q === nen - 26 || q === nen - 11 ? K.COT[1] : (p - s + 9) % 3 === 0 && bam(p, 6, 2) > 0.35 ? K.COT[2] : 0x231c22)); // prettier-ignore
  // cột: hai cột còn đỡ mái, ba cột gãy
  for (const [d, h] of [
    [-66, 40],
    [-2, 40],
    [24, 27],
    [46, 15],
    [64, 21],
  ]) {
    const x = round(cx + d);
    hop(
      t,
      x - 2,
      nen - h,
      x + 2,
      nen,
      (p, q) => K.COT[p === x - 2 ? 1 : p < x + 1 ? 3 : 1 + (q % 5 === 0 ? 0 : 1)],
    );
    if (h < 40)
      t.da(
        [
          [x - 2, nen - h],
          [x + 3, nen - h],
          [x + 1, nen - h - 5],
        ],
        K.COT[3],
      ); // chỗ gãy tua gỗ // prettier-ignore
    hop(t, x - 4, nen - 2, x + 4, nen, (_p, q) => DA[q === nen - 2 ? 4 : 1]);
  }
  // mái: vẽ trọn rồi chỉ giữ nửa trái, mép gãy răng cưa
  const m = to(t.w, t.h);
  maiVo(m, { NGOI: K.NGOI, DONG: K.DIEM }, round(cx - 18), 60, nen - 34, nen - 66, 6, 38, 0.35, 3);
  hop(m, round(cx - 56), nen - 69, round(cx + 20), nen - 66, (p, q) => K.DIEM[q === nen - 69 ? 4 : p % 6 === 0 ? 1 : 2]); // prettier-ignore
  const gay = (q) => cx + 8 + (q - nen + 50) * 0.35 + (bam(q >> 2, 7, 3) - 0.5) * 12;
  for (let q = 0; q < t.h; q++)
    for (let p = 0; p < t.w; p++) if (m.dac(p, q) && p < gay(q)) t.px(p, q, m.mau(p, q));
  // rui gỗ trơ ra ở mép mái gãy
  for (const [a, b] of [[-58, 9], [-49, 14], [-40, 10]]) t.khoi([[cx, nen + a, 1.5, cx + 12 + b, nen + a + 9, 1.2]], (_p, _q, k) => chon(K.COT, 0.4 + k * 3), { day: 2 }); // prettier-ignore
  // xà đổ gác lên đống ngói
  dongNgoi(t, cx + 22, x1 - 1, nen + 2, 17, 4);
  t.khoi([[cx + 26, nen - 23, 2.6, cx + 62, nen - 7, 2.6]], (p, q, k) => chon(K.COT, 0.4 + k * 3 - ((p + q) % 9 === 0 ? 1 : 0)), { day: 3 }); // prettier-ignore
  // bậc thềm
  for (let i = 0; i < 4; i++) hop(t, c - 12 - i, y - 8 + i * 2, c + 12 + i, y - 7 + i * 2, (_p, q) => DA[q === y - 8 + i * 2 ? 4 : 1]); // prettier-ignore
  reu(t, 0.42, 6);
  for (const [x, h] of [[x0 + 5, 7], [cx + 12, 9], [x1 - 6, 10]]) co(t, round(x), y - 1, h, round(x)); // prettier-ignore
  return vien(t, MUC);
}

/** Lư hương đồng gỉ: miệng loe sứt một miếng, bụng nứt, một chân gãy nên hơi nghiêng; tro lạnh đổ ra bên phải. Chặn 2 x 1 ô. */
export function luHuong() {
  const t = to(48, 48);
  const [x, y] = [22, t.h - 2];
  const [c, s] = [cos(0.09), sin(0.09)];
  const ve = (px, py) => [x + px * c - py * s, y - 18 + px * s + py * c];
  const dong = (p, m) => chon(DONG_CU, (p < x - 4 ? 3.2 : p < x + 5 ? 2.4 : 1.3) + m);
  t.khoi([[x + 12, y - 2, 3, x + 21, y - 1, 1.6]], (_p, _q, k) => chon(TRO, k * 2.8), { day: 3 });
  // chân thú: hai chân còn, chân phải gãy cụt
  for (const [u, h] of [[-11, 14], [-1, 13], [10, 7]]) t.da([ve(u - 3, 2), ve(u + 3, 2), [x + u + 2, y - 14 + h], [x + u - 2, y - 14 + h]], (p) => dong(p, p < x + u ? 0.4 : -0.8)); // prettier-ignore
  // bụng tròn dẹt, thắt cổ, miệng loe
  t.da([ve(-15, -7), ve(15, -7), ve(16, -2), ve(11, 5), ve(-11, 5), ve(-16, -2)], (p, q) => { const v = -(p - x) * s + (q - y + 18) * c; return dong(p, v > 3 ? -1 : v < -5.4 ? -1.2 : abs(v + 1) < 0.6 ? -1.3 : (round(p) + 60) % 6 < 2 && v > -1 ? 0.8 : 0); }); // prettier-ignore
  t.da([ve(-12, -11), ve(12, -11), ve(12, -7), ve(-12, -7)], (p) => dong(p, -0.9));
  t.da(
    [ve(-17, -15), ve(9, -15), ve(11, -12.6), ve(17, -13.6), ve(17, -10.5), ve(-17, -10.5)],
    (p, q) => dong(p, q < y - 32 ? 1 : 0.2),
  ); // miệng sứt góc phải // prettier-ignore
  // hai quai đứng hình chữ nhật
  for (const h of [-1, 1]) {
    t.net(
      [ve(h * 14, -15), ve(h * 14, -22), ve(h * 9, -22), ve(h * 9, -15)],
      DONG_CU[h < 0 ? 4 : 2],
    );
    t.net([ve(h * 13, -16), ve(h * 13, -21), ve(h * 10, -21)], DONG_CU[1]);
  }
  t.net([ve(5, -12), ve(3, -6), ve(6, -2), ve(3, 4)], DONG_CU[0]); // vết nứt
  // ba chân nhang tàn
  for (const [u, h] of [[-5, 8], [-1, 11], [3, 6]]) t.net([ve(u, -15), ve(u + 1, -15 - h)], u === -1 ? 0xa8483a : 0x7a2c24); // prettier-ignore
  reu(t, 0.2, 9);
  return vien(t, MUC);
}

/** Tượng đá gãy: pho tượng ngồi trên đài sen, mất đầu, đầu lăn bên đài. Chặn 3 x 2 ô dưới. */
export function tuongGay() {
  const t = to(80, 74);
  const [x, y] = [30, t.h - 2];
  hop(t, x - 23, y - 10, x + 23, y, (p, q) => (q === y - 10 ? DA[4] : q === y - 5 ? DA[0] : da(p, q, p < x ? 2.7 : 1.7))); // prettier-ignore
  // đài sen: hai lớp cánh
  for (const [r, dy, h, n] of [
    [20, -10, 9, 7],
    [17, -14, 9, 6],
  ])
    for (let i = 0; i < n; i++) {
      const a = x - r + ((i + 0.5) * 2 * r) / n;
      const b = r / n + 1;
      t.da([[a - b, y + dy], [a + b, y + dy], [a + b * 0.9, y + dy - h * 0.6], [a, y + dy - h], [a - b * 0.9, y + dy - h * 0.6]], (p, q) => chon(DA, (p < a ? 3.4 : 2) - (q > y + dy - 2 ? 1.2 : 0) - (abs(p - a) > b - 1 ? 1 : 0))); // prettier-ignore
    }
  // gối xếp bằng, thân, vai; tay phải còn đặt trên gối, tay trái cụt
  const than = (p, q, k) =>
    chon(DA, 0.4 + k * 3.8 - (abs(sin((p - x) * 0.45 + (q - y) * 0.32)) < 0.14 ? 1.1 : 0));
  t.khoi([[x - 13, y - 25, 6, x + 13, y - 25, 6]], than, { day: 6 });
  t.khoi(
    [
      [x, y - 30, 9, x, y - 43, 10],
      [x - 8, y - 46, 5, x + 8, y - 46, 5],
    ],
    than,
    { day: 7 },
  );
  t.khoi([[x - 12, y - 45, 4.4, x - 15, y - 33, 3.6], [x - 15, y - 33, 3.6, x - 4, y - 28, 3]], than, { day: 4 }); // prettier-ignore
  t.khoi([[x + 12, y - 45, 4.4, x + 14, y - 39, 4]], than, { day: 4 });
  t.da(
    [
      [x + 10, y - 37],
      [x + 18, y - 38],
      [x + 15, y - 34],
    ],
    DA[4],
  ); // mặt gãy tay // prettier-ignore
  t.da(
    [
      [x - 5, y - 52],
      [x - 1, y - 55],
      [x + 3, y - 52],
      [x + 6, y - 53],
      [x + 5, y - 49],
      [x - 5, y - 49],
    ],
    DA[4],
  ); // cổ gãy // prettier-ignore
  t.net(
    [
      [x - 1, y - 49],
      [x + 3, y - 43],
      [x, y - 37],
      [x + 4, y - 31],
    ],
    DA[0],
  ); // nứt thân // prettier-ignore
  // đầu lăn: nằm nghiêng, búi tóc chỏng sang phải, mặt nhìn ra
  const [hx, hy] = [x + 31, y - 9];
  t.khoi([[hx + 9, hy + 1, 4.4]], (_p, _q, k) => chon(DA, k * 2.8), { day: 3 }); // búi tóc
  t.khoi([[hx - 1, hy, 9]], (p, _q, k) => chon(DA, p > hx + 4 ? 0.2 + k * 2.2 : 1.2 + k * 3.4), {
    day: 7,
  }); // tóc sẫm hơn mặt // prettier-ignore
  t.net(
    [
      [hx + 4, hy - 7],
      [hx + 3, hy],
      [hx + 4, hy + 7],
    ],
    DA[0],
  ); // chân tóc // prettier-ignore
  for (const h of [-1, 1])
    t.net(
      [
        [hx, hy + h * 5],
        [hx - 1, hy + h * 3],
        [hx, hy + h * 2],
      ],
      DA[0],
    ); // mắt khép // prettier-ignore
  t.net(
    [
      [hx - 1, hy],
      [hx - 4, hy],
    ],
    DA[1],
  ); // sống mũi // prettier-ignore
  t.net(
    [
      [hx - 6, hy - 1],
      [hx - 6, hy + 1],
    ],
    DA[0],
  ); // miệng // prettier-ignore
  reu(t, 0.4, 3);
  co(t, x - 24, y - 1, 8, 2);
  return vien(t, MUC);
}

/** Khóm sen hồng mùa hạ nổi trên nước, nằm trong 3 x 2 ô. `kieu`: 1 hai hoa nở, 2 nụ và gương sen, 3 chỉ có lá. */
export function senHa(kieu = 1) {
  const t = to(52, 42);
  const y = t.h - 8;
  const la = (x, b, r, khe) => {
    for (let q = -r; q <= r; q++)
      for (let p = -r - 1; p <= r + 1; p++)
        if (hypot(p, q / 0.5) <= r + 1.3 && t.dac(x + p, b + q)) t.px(x + p, b + q, 0x1c3a34); // ngăn lá sau // prettier-ignore
    for (let q = -r; q <= r; q++)
      for (let p = -r; p <= r; p++) {
        const k = hypot(p, q / 0.48) / r;
        const g = Math.atan2(q / 0.48, p);
        if (k > 1 || (k > 0.15 && abs(cos((g - khe) / 2)) > 0.985)) continue;
        const gan = abs(sin(g * 4.5)) < 0.16 && k > 0.2;
        t.px(x + p, b + q, LA_SEN[k > 0.86 ? (q < 0 ? 3 : 0) : gan ? 1 : p + q < -2 ? 3 : 2]);
      }
  };
  for (const [x, b, r, g] of [[13, y - 5, 10, 2.6], [38, y - 7, 9, 0.5], [30, y + 1, 11, 1.2]]) la(x, b, r, g); // prettier-ignore
  const cuong = (x, b, h) => (hop(t, x, b - h, x, b, LA_SEN[1]), b - h);
  const hoa = (x, b) => {
    for (const [a, m, h] of [[-8, 0, 8], [8, 0, 8], [-5, 1, 11], [5, 1, 11], [0, 2, 13]]) t.da([[x - 2, b], [x + 3, b], [x + 0.5 + a * 0.9 + 2.4, b - h * 0.55], [x + 0.5 + a, b - h], [x + 0.5 + a * 0.9 - 2.4, b - h * 0.55]], (p, q) => SEN[q > b - 2 ? m : q < b - h * 0.6 ? m : Math.min(3, m + 1)]); // prettier-ignore
    hop(t, x - 1, b - 4, x + 1, b - 3, DONG[4]);
  };
  if (kieu === 1) {
    hoa(33, cuong(33, y - 5, 8));
    hoa(15, cuong(15, y, 3));
  } else if (kieu === 2) {
    const a = cuong(17, y - 3, 12);
    t.da(
      [
        [14, a],
        [17.5, a - 10],
        [21, a],
        [17.5, a + 3],
      ],
      (p, q) => SEN[q < a - 5 ? 0 : p < 17 ? 3 : 2],
    ); // nụ // prettier-ignore
    const b = cuong(34, y - 4, 11);
    t.da(
      [
        [29, b - 5],
        [39, b - 5],
        [36, b + 1],
        [32, b + 1],
      ],
      (p) => LA_SEN[p < 34 ? 3 : 2],
    ); // gương sen // prettier-ignore
    hop(t, 29, b - 6, 38, b - 5, (p) => (p % 3 === 0 ? LA_SEN[0] : LA_SEN[3]));
  }
  return vien(t, 0x1c3a34);
}

/** Đèn đá nhỏ hai bên lối vào miếu, một chiếc còn đứng (`do = false`), một chiếc đổ. Chặn 1 ô. */
export function denDa(nga = false) {
  const t = to(nga ? 40 : 26, nga ? 24 : 42);
  const y = t.h - 2;
  if (nga) {
    // đế nằm lại, trụ gãy, lồng đèn và mái lăn ra
    hop(t, 3, y - 5, 16, y, (p, q) => (q === y - 5 ? DA[4] : da(p, q, p < 10 ? 2.8 : 1.8)));
    t.da([[7, y - 5], [12, y - 5], [12, y - 8], [9, y - 11], [7, y - 9]], (p) => DA[p < 9 ? 4 : 2]); // prettier-ignore
    t.da([[18, y - 9], [28, y - 11], [30, y - 2], [20, y]], (p, q) => (p > 21 && p < 27 && q > y - 9 && q < y - 3 ? 0x2a2428 : DA[p < 22 ? 3 : 2])); // prettier-ignore
    t.da([[31, y - 18], [36, y - 12], [35, y - 5], [30, y]], (p) => DA[p < 32 ? 1 : p < 34 ? 4 : 2]); // prettier-ignore
  } else {
    hop(t, 4, y - 5, 21, y, (p, q) => (q === y - 5 ? DA[4] : da(p, q, p < 12 ? 2.8 : 1.8)));
    hop(t, 10, y - 18, 15, y - 6, (p) => DA[p < 12 ? 3 : p < 15 ? 2 : 1]);
    hop(t, 6, y - 20, 19, y - 18, (_p, q) => DA[q === y - 20 ? 4 : 1]);
    hop(t, 7, y - 29, 18, y - 21, (p, q) => (abs(p - 12.5) < 3 && q > y - 28 ? 0x2a2428 : DA[p < 12 ? 3 : 2])); // prettier-ignore
    t.da([[2, y - 29], [24, y - 29], [17, y - 35], [9, y - 35]], (p, q) => DA[q > y - 31 ? 1 : p < 12 ? 4 : 2]); // prettier-ignore
    t.khoi([[13, y - 36, 2.4]], (_p, _q, s) => chon(DA, 1 + s * 3), { day: 2 });
  }
  reu(t, 0.4, nga ? 5 : 8);
  return vien(t, MUC);
}
