// ĐÒN QUÁI Mê Hạt Hoang, đợt hai (#3794; QUYET_DINH_M3 mục 134, 139.3), MẪU chờ duyệt, chưa nối vào game. Cùng khuôn và cùng luật với `don-quai-me-hat.mjs`.
// Nền vùng này là cát sáng: hình nào cũng phải có viền tối, màu chính tránh vàng cam.
import { bam, cong, doi, em, kep, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { bui, chop, hon, luc, quang } from "./don-quai-2.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, hypot, atan2, floor, min } = Math;

// ---- XƯƠNG RỒNG PHÓNG GAI: hoa đỏ nở bung, năm gai tím bay thành chùm cuốn theo cánh hoa; trúng thì gai cắm nghiêng xuống đất, phụt phấn độc
/** [lõi, sáng, chính, sẫm, viền] */
const HOA = [0xfff0f4, 0xff9cba, 0xe63474, 0x9c1650, 0x380622];
const TIM = [0xfaf2ff, 0xe0a4f4, 0x9a48b8, 0x5c2480, 0x240a34];
const PHAN = [0xffd6ea, 0xd884d8, 0x8c489c];

/** Gai dài `L`, mũi tại (x, y): gốc ngà, mũi tím thẫm độc. */
function gai(m, x, y, g, L, r, a = 255) {
  const n = moi(m.w, m.h);
  mang(
    n,
    [[x, y, 1], [...doi(...doi(x, y, g + PI, L * 0.55), g + PI / 2, r * 0.62), 1], [...doi(...doi(x, y, g + PI, L * 0.94), g + PI / 2, r), 1], [...doi(x, y, g + PI, L), 1], [...doi(...doi(x, y, g + PI, L * 0.94), g - PI / 2, r), 1], [...doi(...doi(x, y, g + PI, L * 0.55), g - PI / 2, r * 0.62), 1]],
    (u, v) => {
      const d = (x - u) * cos(g) + (y - v) * sin(g);
      const tren = (v - y) * cos(g) - (u - x) * sin(g) < 0;
      return d < L * 0.42 ? (tren ? TIM[2] : TIM[3]) : d < L * 0.6 ? TIM[1] : tren ? TIM[0] : 0xe0b4c8;
    },
  ); // prettier-ignore
  const o = moi(m.w, m.h);
  vien(o, n, TIM[4]);
  for (let i = 0; i < o.data.length; i += 4)
    m.phu((i / 4) % m.w, floor(i / 4 / m.w), (o.data[i] << 16) | (o.data[i + 1] << 8) | o.data[i + 2], (o.data[i + 3] * a) / 255); // prettier-ignore
}
/** Cánh hoa lật: `lat` 0..1 = mặt nghiêng, hẹp lại khi xoay cạnh. */
const canhHoa = (m, x, y, g, L, lat, a = 255) =>
  mang(
    m,
    [[...doi(x, y, g, L), 1], doi(x, y, g + PI / 2, L * (0.34 + 0.3 * lat)), [...doi(x, y, g + PI, L * 0.8), 1], doi(x, y, g - PI / 2, L * (0.34 + 0.24 * lat))],
    (u, v) => ((u - x) * -sin(g) + (v - y) * cos(g) < 0 ? HOA[1] : HOA[2]),
    HOA[4],
    a,
    0.8,
  ); // prettier-ignore

function gaiPhut(m, k, { X, Y }) {
  const q = k / 4;
  // hoa bung: vòng cánh mở lệch về phía trước rồi rụng
  for (let i = 0; i < 8; i++) {
    const g = (i / 8) * TAU + 0.3;
    const r = 3 + (9 + 4 * cos(g)) * em(-0.3, 0.8, q);
    const [x, y] = doi(X, Y, g, r);
    canhHoa(m, x, y + q * q * 4, g + q * 1.4, 5.6 - q * 2, 1 - q * 0.6, 255 * kep((1.1 - q) * 2));
  }
  if (k < 2) chop(m, X + 1, Y, [9, 12][k], 7, HOA, 0.4);
  // năm gai rời hoa, xoè nan quạt rồi chụm lại thành chùm
  const xa = [9, 21, 31][k];
  if (xa)
    for (const s of [-2, 2, -1, 1, 0]) {
      const g = s * [0.4, 0.22, 0.13][k];
      gai(m, ...doi(X, Y, g, xa + (s ? 2 - Math.abs(s) * 2 : 3)), g, 14, 1.9);
    }
  for (let i = 0; i < 5; i++) {
    const [x, y] = doi(X, Y, (i - 2) * 0.55 + PI, 4 + 11 * em(-0.1, 1, q));
    bui(m, x, y, 2.6 + q * 2, 190 * (1 - q), i, PHAN);
  }
}

function gaiBay(m, k, { X, Y }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 20, Y], [X - 3, Y]], (t) => 3 + 4 * t, TIM[2], 55); // prettier-ignore
  // vệt phấn độc gợn phía sau
  for (const s of [-1, 1]) {
    const ds = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      return [X - 36 + t * 24, Y + s * 2.4 + sin(t * 5 - g + s) * 2.6 * (1 - t)];
    });
    net(m, ds, (t) => 0.4 + 1.3 * t, [[0.4, PHAN[1], 190], [0, PHAN[2], 130]]); // prettier-ignore
  }
  // năm gai quay quanh trục bay: gai khuất vẽ trước, gai nổi vẽ sau
  const ba = [0, 1, 2, 3, 4].map((i) => {
    const h = g + (i * TAU) / 5;
    return [sin(h), Y + cos(h) * 5.6, i];
  });
  ba.sort((a, b) => a[0] - b[0]);
  for (const [z, y, i] of ba)
    gai(m, X + 5 - ((i * 2) % 5) * 2.2 + z, y, (Y - y) * 0.03, 18 + z * 1.5, 1.9 + z * 0.35);
  // cánh hoa cuốn theo, tụt dần về sau
  for (let i = 0; i < 4; i++) {
    const t = (i / 4 + k / 8) % 1;
    const a = 255 * kep((1 - t) * 3) * kep(t * 8);
    canhHoa(m, X - 9 - t * 25, Y + sin(t * 7 + i * 2) * 6, t * 9 + i, 3.9 - t, 0.5 + 0.5 * sin(t * 12 + i), a); // prettier-ignore
  }
}

function gaiTrung(m, k, { X, Y }) {
  const q = k / 8;
  const mo = kep((1 - q) * 2.4);
  // đất nứt quanh chỗ cắm, ngả tím
  const R = [8, 13, 17, 18, 18, 18, 17, 16, 14][k];
  m.to((x, y) => {
    const [u, v] = [(x - X) / R, (y - Y - 2) / (R * 0.4)];
    const a = atan2(v, u);
    const d = hypot(u, v) / (0.62 + 0.38 * bam(floor((a / TAU + 1) * 13) % 13, 71));
    if (d > 1) return null;
    const h = nhieu(x / 2.6, y / 1.7, 8);
    return [d > 0.82 ? TIM[4] : h > 0.56 ? TIM[2] : TIM[3], (d > 0.82 ? 170 : 205) * mo];
  });
  // phấn độc phụt lên thành hoa: cụm tròn nở ra rồi trôi
  if (k > 0)
    for (let i = 0; i < 9; i++) {
      const g = -PI * (0.1 + bam(i, 74) * 0.8);
      const t = (k - 0.5) / 7.5;
      const [x, y] = doi(X, Y - 5, g, (3 + 20 * em(-0.2, 1, t)) * (0.25 + bam(i, 75) * 0.75));
      bui(m, x + t * 4, y - t * 6, (3.6 + bam(i, 73) * 3) * (0.8 + t * 0.45), 225 * (1 - t) ** 0.9, i + 2, PHAN); // prettier-ignore
    }
  // năm gai cắm: lao xuống, rung, rồi mục tan từ đuôi
  const cam = [[-5, -1, 1.32], [8, 0, 1.86], [-12, 2, 1.02], [13, 4, 2.14], [1, 6, 1.5]]; // prettier-ignore
  for (const [i, [dx, dy, g0]] of cam.entries()) {
    const roi = [5, 2][k] ?? 0;
    const g = g0 + (k > 1 && k < 5 ? sin(k * 2.4 + i) * 0.07 : 0);
    const a = 255 * kep((1.06 - q) * 2.6 - i * 0.12);
    const L = ((Math.abs(dx) > 10 ? 15 : 17) + bam(i, 76) * 5) * (k > 5 ? 1 - (k - 5) * 0.13 : 1);
    gai(m, X + dx - cos(g) * roi, Y + dy - sin(g) * roi, g, L, 2.3, a);
  }
  if (k === 0 || k === 1) chop(m, X, Y - 5, [13, 17][k], 9, HOA, 0.2);
  // cánh hoa rơi lả tả
  if (k > 0)
    for (let i = 0; i < 7; i++) {
      const t = (k - 0.5) / 8;
      const g = -PI * (0.1 + (i / 6) * 0.8);
      const x = X + cos(g) * (9 + 13 * em(-0.3, 0.9, t)) + sin(t * 9 + i) * 2;
      const y = Y - 6 + sin(g) * 25 * em(-0.5, 0.6, t) + t * t * 21;
      canhHoa(m, x, min(y, Y + 7), i + t * 7, 4.6 - t * 1.4, 0.5 + 0.5 * sin(t * 11 + i), 255 * kep((1 - t) * 2.2)); // prettier-ignore
    }
  if (k > 0 && k < 5)
    for (let i = 0; i < 6; i++) {
      const t = k / 5;
      const g = -PI + ((i + 0.5) * PI) / 6;
      hon(m, X + cos(g) * (10 + 12 * t), Y + sin(g) * 30 * t * (1 - t) + 3, 2.2 - t, i + k, 255 * kep((1 - t) * 3)); // prettier-ignore
    }
}

// ---- NHỆN PHÓNG LƯỚI: cuộn tơ xoay tít kéo theo sợi; trúng thì lưới bung phẳng trên đất, mặt quỷ loé lên giữa lưới, rồi các sợi đứt và co lại
const TO = [0xffffff, 0xe4ecf8, 0xa4b4d4, 0x586890, 0x1c2038];
const LUA = [0xffd4e0, 0xff3452, 0xb01038];
const NOC = [0xe6f88c, 0x9ccc2c, 0x2c4c10];

const soi = (m, ds, r, a = 255) =>
  net(m, ds, typeof r === "function" ? r : () => r, [[0.5, TO[0], a], [0.26, TO[1], a], [0, TO[4], a * 0.92]]); // prettier-ignore

function toPhut(m, k, { X, Y }) {
  const q = k / 4;
  // chùm sợi bắn ra, mỗi sợi một nhịp, đầu sợi vón cục
  for (let i = 0; i < 6; i++) {
    const g = (i - 2.5) * 0.24;
    const dai = [12, 23, 31, 32, 32][k] * (0.72 + bam(i, 41) * 0.28);
    const dau = doi(X, Y, g, dai);
    const goc = doi(X, Y, g, dai * [0, 0, 0.3, 0.62, 0.84][k]);
    const giua = [(goc[0] + dau[0]) / 2, (goc[1] + dau[1]) / 2 + sin(i * 2.3 + k) * (2 + q * 3)];
    soi(m, cong(goc, giua, dau, null, 24), (t) => 0.8 + t * (1.3 - q * 0.6), 255 * kep((1.15 - q) * 2)); // prettier-ignore
  }
  if (k < 2) chop(m, X + 1, Y, [10, 11][k], 8, TO, 0.1);
  for (let i = 0; i < 4; i++) {
    const [x, y] = doi(X, Y, PI + (i - 1.5) * 0.6, 4 + 9 * em(-0.2, 1, q));
    bui(m, x, y, 2.6 + q * 2.4, 200 * (1 - q), i + 4, [TO[0], TO[1], TO[2]]);
  }
}

function toBay(m, k, { X, Y }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 14, Y], [X, Y]], (t) => 3 + 6 * t, TO[2], 60); // prettier-ignore
  // bốn sợi kéo sau, uốn sóng chạy về đuôi
  for (let i = 0; i < 4; i++) {
    const L = [35, 29, 36, 27][i];
    const ds = Array.from({ length: 31 }, (_, j) => {
      const t = j / 30; // 0 = đuôi
      const u = 1 - t;
      return [X - 3 - u * L, Y + (i - 1.5) * (2.2 + u * 2.6) + sin(u * 6.3 - g + i * 1.9) * 3 * u];
    });
    soi(m, ds, (t) => 0.7 + 1.1 * t);
  }
  // cuộn tơ: các vòng sợi quấn quanh, xoay theo khung
  const n = moi(m.w, m.h);
  n.to((x, y) => {
    const [u, v] = [(x - X) / 6.9, (y - Y) / 6.9];
    const d = hypot(u, v);
    if (d > 1) return null;
    const a = atan2(v, u) + g;
    const w = sin(a * 2 + d * 5) + sin(u * 6 * cos(g) + v * 6 * sin(g)) * 0.25;
    const s = v * 0.55 + u * 0.2 + d * 0.25;
    return [w > 0.72 ? TO[3] : w > 0.3 || s > 0.62 ? TO[2] : s < 0.1 ? TO[0] : TO[1], 255];
  });
  // giọt nọc dính trên cuộn
  for (let i = 0; i < 2; i++) {
    const [x, y] = [X + cos(g + i * PI) * 3.4, Y + sin(g + i * PI) * 3.4];
    n.to((u, v) => (hypot(u - x, v - y) < 1.5 ? [u + v < x + y ? NOC[0] : NOC[1], 255] : null));
  }
  vien(m, n, TO[4]);
}

/** Lưới nằm trên đất, nở tới bán kính `R`. */
function toTrung(m, k, { X, Y }) {
  const R = [9, 19, 25.5, 24.5, 25, 25, 25, 25, 25][k];
  const q = kep((k - 4) / 4); // phần đứt
  const mo = [1, 1, 1, 1, 1, 0.95, 0.82, 0.6, 0.34][k];
  const dep = 0.5;
  const nan = 9;
  const dinh = (i, r) => {
    const g = (i / nan) * TAU + 0.16 + (bam(i % nan, 51) - 0.5) * 0.22;
    const xa = R * r * (0.86 + 0.14 * bam(i % nan, 52) + 0.06 * cos(g));
    return [X + cos(g) * xa, Y + sin(g) * xa * dep];
  };
  // bóng lưới hằn trên đất: tách tơ trắng khỏi cát
  m.to((x, y) => {
    const d = hypot(x - X, (y - Y - 1) / dep) / R;
    return d < 0.94 ? [0x2c2c48, (d < 0.6 ? 150 : 100) * mo * (1 - q) ** 0.7] : null;
  });
  // nan dọc, đứt dần từ ngoài vào rồi quăn lên
  for (let i = 0; i < nan; i++) {
    const dut = q > bam(i, 53) * 0.8;
    const r = dut ? 1 - q * 0.55 : 1;
    const [x, y] = dinh(i, r);
    const ds = cong([X, Y], [(X + x) / 2, (Y + y) / 2 + 0.8], [x, y - (dut ? q * 6 : 0)], null, 30);
    soi(m, ds, (t) => 0.75 + 0.4 * t, 255 * mo);
    if (!dut && k > 1) m.sao(x, y, 1, TO[2], TO[0], 255 * mo);
  }
  // ba vòng tơ võng giữa hai nan; khúc nào đứt thì mất
  if (k > 0)
    for (const [j, r] of [0.42, 0.68, 0.92].entries())
      for (let i = 0; i < nan; i++) {
        if (q > 0.1 + bam(i, j, 54) * 0.8) continue;
        const [a, b] = [dinh(i, r), dinh(i + 1, r)];
        const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const vong = [X + (c[0] - X) * 0.86, Y + (c[1] - Y) * 0.86];
        soi(m, cong(a, vong, b, null, 14), 0.95, 255 * mo);
      }
  // mặt quỷ loé giữa lưới: hai mắt xếch và miệng răng cưa
  const sang = [0, 0.5, 1, 1, 0.8, 0.45, 0, 0, 0][k];
  if (sang) {
    const a = 255 * sang;
    const TOI = 0x1c0c20;
    for (const s of [-1, 1]) {
      mang(m, [[X + s * 1.6, Y + 0.6, 1], [X + s * 7, Y - 6.4], [X + s * 14, Y - 8, 1], [X + s * 10, Y + 0.4]], TOI, null, a); // prettier-ignore
      mang(m, [[X + s * 3.6, Y - 0.6, 1], [X + s * 7.4, Y - 4.4], [X + s * 11.6, Y - 6.2, 1], [X + s * 8.8, Y - 1.2]], (u, v) => (v < Y - 3 ? LUA[0] : LUA[1]), null, a); // prettier-ignore
    }
    // miệng: khe tối cong, răng cưa sáng chạy giữa
    const cuoi = (t) => [X - 11 + t * 22, Y + 3.6 + sin(t * PI) * 3.4];
    net(m, Array.from({ length: 23 }, (_, i) => cuoi(i / 22)), (t) => 1 + 2.3 * sin(PI * t), [[0, TOI, a]]); // prettier-ignore
    for (let i = 1; i < 10; i++) {
      const [x, y] = cuoi(i / 10);
      for (let j = 0; j < 2; j++) m.phu(x, y + (i % 2 ? -j : j), j ? LUA[1] : LUA[0], a);
    }
  }
  if (k === 0 || k === 1) chop(m, X, Y - 6, [13, 15][k], 9, TO, 0.3);
  // cục tơ văng lên rồi rơi, kéo sợi ngắn
  if (k > 0 && k < 7)
    for (let i = 0; i < 9; i++) {
      const t = (k - 0.3) / 6.4;
      const g = -PI + ((i + 0.5) * PI) / 9;
      const x = X + cos(g) * (6 + (6 + bam(i, 56) * 13) * em(-0.4, 1, t));
      const cao = (8 + 27 * -sin(g) * (0.25 + bam(i, 57) * 0.8)) * 4 * t * (1 - t);
      const y = Y - 1 - cao + t * 3;
      const a = 255 * kep((1 - t) * 3);
      soi(m, [[x - cos(g) * 5, y + 5 * (1 - 2 * t)], [x, y]], (w) => 0.5 + w * (i % 3 ? 1.6 : 2.3), a); // prettier-ignore
      if (i % 3 === 0) luc(m, [[x, y], [x + 0.6, y]], () => 1.5, [NOC[0], NOC[0], NOC[1], NOC[1], NOC[2]], a / 255); // prettier-ignore
    }
}

export const DON_ME_HAT_2 = {
  "DQ-12": {
    ten: "Xương rồng phóng gai",
    loai: "xuong_rong_tinh",
    he: "doc",
    chu_thich: "hoa nở bung, năm gai tím bay thành chùm cuốn cánh hoa; trúng thì gai cắm xuống đất, phụt phấn độc",
    phan: [
      { ten: "nở hoa", kieu: "phut", ve: gaiPhut, thap: [1, 3], w: 64, h: 46, neo: [25, 22], khung: 5, ms: 50, xoay: true },
      { ten: "bay", kieu: "dan", ve: gaiBay, thap: [0, 4], w: 54, h: 26, neo: [43, 13], khung: 8, ms: 55, lap: true, xoay: true },
      { ten: "trúng, cắm gai", kieu: "trung", ve: gaiTrung, thap: [0, 2, 4, 7], w: 60, h: 54, neo: [30, 41], khung: 9, ms: 70 },
    ],
  },
  "DQ-13": {
    ten: "Nhện phóng lưới tơ",
    loai: "quy_dien_chu",
    he: "am",
    chu_thich: "cuộn tơ xoay kéo sợi; trúng thì lưới bung trên đất, mặt quỷ loé giữa lưới rồi sợi đứt dần",
    phan: [
      { ten: "phụt tơ", kieu: "phut", ve: toPhut, thap: [1, 3], w: 64, h: 46, neo: [24, 22], khung: 5, ms: 50, xoay: true },
      { ten: "bay", kieu: "dan", ve: toBay, thap: [0, 4], w: 56, h: 28, neo: [44, 14], khung: 8, ms: 55, lap: true, xoay: true },
      { ten: "trúng, bung lưới", kieu: "trung", ve: toTrung, thap: [1, 3, 5, 8], w: 58, h: 54, neo: [29, 38], khung: 9, ms: 70 },
    ],
  },
}; // prettier-ignore
