// ĐÒN ĐÁNH THƯỜNG của TRÙM (#3809, QUYET_DINH_M3 mục 139.5), MẪU chờ duyệt, chưa nối vào game. Cùng khuôn với `don-quai-3.mjs` (vẽ hướng sang phải, không điểm nào vượt `tam`),
// trừ đòn `dat`: đặt vào chỗ trúng, cách tâm trùm `cach` px, KHÔNG quay theo hướng đánh vì có cột nước đứng (#3337), chỉ soi gương khi đánh sang trái (`lat`). To và nặng đòn hơn quái thường cùng họ. Hình đi theo động tác đánh có sẵn của thân: rắn há miệng táp, giao nhấc chân trước dậm xuống.
import { bam, cong, doi, em, kep, khuc, mang, net } from "../hieu-ung/but.mjs";
import { chop, giotDoc, luc, MAU, manh, quang } from "./don-quai-2.mjs";
import { dan } from "./don-quai-3.mjs";
import { BANG_2, DON_TRUM_2 } from "./don-trum-2.mjs";
import { moi, vien } from "./vt-but.mjs";

const { PI, abs, sin, cos, atan2, floor, hypot, max, min } = Math;

/** Vỡ thành mảng: bỏ từng ô vảy 4x3 so le, `tan` = phần đã mất. */
function vo(n, tan) {
  for (let y = 0; y < n.h; y++)
    for (let x = 0; x < n.w; x++) {
      const hang = floor(y / 3);
      if (bam(floor((x + (hang % 2) * 2) / 4), hang, 207) < tan) n.data[(y * n.w + x) * 4 + 3] = 0;
    }
}

// ---- XÀ VƯƠNG NGOẠM: đầu rắn bằng linh khí vọt ra khỏi miệng trùm, há toác rồi sập hàm; đầu vỡ thành vảy, còn lại hai vết nanh rỉ nọc
/** Đầu rắn nhìn ngang, bản lề hàm ở (x, y), mỗi hàm mở `ho` rad, phóng `c` lần. */
function dauRan(m, x, y, ho, c, P, mo, tan = 0) {
  const n = moi(m.w, m.h);
  const dat =
    (g) =>
    ([u, v, nhon]) => {
      const q = [x + (u * cos(g) - v * sin(g)) * c, y + (u * sin(g) + v * cos(g)) * c];
      return nhon ? [...q, 1] : q;
    };
  const nguoc = (g, u, v) => {
    const [a, b] = [(u - x) / c, (v - y) / c];
    return [a * cos(g) + b * sin(g), -a * sin(g) + b * cos(g)];
  };
  const [tren, duoi] = [dat(-ho), dat(ho * 0.8)];
  // lòng miệng sẫm giữa hai hàm
  if (ho > 0.12)
    mang(n, [[x - 3 * c, y], [...tren([20, 0]), 1], tren([8, 2]), duoi([8, -2]), [...duoi([18, 0]), 1]], () => P[4], null, 255); // prettier-ignore
  // hàm dưới
  mang(
    n,
    [
      [-7, -3],
      [4, -1.5],
      [15, -1.5],
      [21, -3, 1],
      [19, 3],
      [9, 6.5],
      [-5, 5],
    ].map(duoi),
    (u, v) => {
      // prettier-ignore
      const [, b] = nguoc(ho * 0.8, u, v);
      return b < 0.6 ? P[1] : b < 3.6 ? P[2] : P[3];
    },
  );
  for (const [a, L] of [[17, 7], [10, 4.5]]) // prettier-ignore
    mang(n, [[a - 1.8, -1, 1], [a + 0.6, -L * 0.5], [a - 1.4, -1 - L, 1], [a + 1.8, -1, 1]].map(duoi), () => 0xffffff, null, 255, 0.8); // prettier-ignore
  // hàm trên: sọ, gờ mày, mõm, gai gáy
  mang(
    n,
    [
      [-8, 3],
      [-17, -3, 1],
      [-9, -5],
      [-16, -12, 1],
      [-4, -12],
      [6, -15],
      [15, -11],
      [24, -9],
      [28, -3],
      [25, 1, 1],
      [12, 1.5],
    ].map(tren),
    (u, v) => {
      // prettier-ignore
      const [a, b] = nguoc(-ho, u, v);
      if (b > -0.8) return P[3];
      const vay = a < 9 && sin(a * 1.15 + b * 0.5) * sin(b * 1.3 - a * 0.4) > 0.42;
      return b < -10.5 + abs(a - 7) * 0.16 ? P[1] : vay ? P[3] : P[2];
    },
  );
  // mắt: khe sáng dưới gờ mày, lỗ mũi
  net(n, [[6, -5.5], [14, -7.6]].map(tren), () => 2.2, [[0.55, P[0], 255], [0, P[4], 255]]); // prettier-ignore
  n.phu(...tren([24, -5]), P[4]);
  // nanh trên dài cong về sau
  for (const [a, L] of [[21, 14], [13, 8]]) // prettier-ignore
    mang(n, [[a - 2.6, 0, 1], [a - 1.6, L * 0.45], [a - 4, L, 1], [a + 2, L * 0.45], [a + 2.2, 0, 1]].map(tren), (u, v) => (nguoc(-ho, u, v)[0] > a - 1.4 ? 0xffffff : P[1]), null, 255, 0.8); // prettier-ignore
  const o = moi(m.w, m.h);
  if (tan) vo(n, tan);
  vien(o, n, P[4]);
  dan(m, o, mo);
}
function xaNgoam(m, k, { X, Y, P, tam }) {
  const hx = X + [6, tam - 38, tam - 32, tam - 32, tam - 33][min(k, 4)];
  const hy = Y + [-3, -2, 1, 1.5, 1][min(k, 4)];
  const q = kep((k - 3) / 5);
  const mo = kep(1.3 - q * 1.05);
  // cổ linh khí kéo từ trùm tới đầu, đứt từ gốc
  const co = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return [
      X - 2 + (hx - X + 1) * t,
      Y + 2 + sin(t * PI * 1.6 + 0.3) * [3, 6, 2, 2, 3, 4, 5, 5, 5][k] * (1 - t * 0.6),
    ];
  });
  if (k && k < 6) {
    const ds = khuc(co, [0, 0, 0.1, 0.32, 0.56, 0.76][k], 1);
    quang(m, ds, (t) => 6 + 4 * t, P[2], 70);
    luc(m, ds, (t) => [0, 6, 6.5, 5.6, 4.2, 2.6][k] * (0.25 + 0.75 * t), P, mo);
  }
  if (k === 2) chop(m, hx + 17, hy + 1, 19, 10, P, 0.3);
  if (k < 5)
    dauRan(m, hx, hy, [0.3, 0.72, 0.05, 0.02, 0.1][k], [0.62, 1, 1, 1, 0.98][k], P, k === 0 ? 0.85 : 1, k === 4 ? 0.5 : 0); // prettier-ignore
  if (k === 1)
    // gió bị xé hai bên đầu khi vọt tới
    for (const s of [-1, 1])
      luc(m, cong([hx - 16, hy + s * 16], [hx - 2, hy + s * 22], [hx + 12, hy + s * 20]), (t) => 0.4 + 1.3 * sin(PI * t), P, 0.8); // prettier-ignore
  if (k > 1) {
    // dư chấn: hai hàng vết cắn cong, mở ra rồi tắt dần
    const s = (k - 2) / 6;
    if (k > 3)
      for (const b of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const g = b * (0.55 + i * 0.5);
          const [x, y] = [hx + 13 + cos(g) * 8, hy + sin(g) * 9];
          const L = (i === 1 ? 8 : 5) * (1 - s * 0.45);
          manh(m, x, y, PI / 2 - g * 0.25, L, 1.9, P, 255 * mo);
        }
    // vảy vỡ bay ra từ quanh mõm, nọc văng rồi rơi
    if (k > 2)
      for (let i = 0; i < 12; i++) {
        const t = em(0, 1, (k - 2.4) / 5.6) * (0.3 + bam(i, 201) * 0.7);
        const g = -2.9 + i * 0.5 + (bam(i, 202) - 0.5) * 0.5;
        const r = 10 + 12 * t;
        const x = hx + 13 + cos(g) * r * 0.86;
        const y = hy + sin(g) * r + 9 * t * t;
        const a = 255 * kep((1 - s) * 2.4);
        if (i % 2)
          giotDoc(m, x, y, atan2(sin(g) * 12 + 18 * t, cos(g) * 11), 2.7 - t * 0.9, [P[1], ...P.slice(1)], a); // prettier-ignore
        else manh(m, x, y, g + t * 4, 4.8 * (1 - s * 0.4), 2.2, [P[1], ...P.slice(1)], a);
      }
  }
}

// ---- GIAO VƯƠNG BỔ VUỐT: bàn vuốt rồng bằng nước nhấc cao rồi bổ xuống, bốn móng cày bốn rãnh, sóng vỡ tung ở cuối đường
/** Bàn vuốt giao: cổ tay vảy, ba ngón trước và một cựa, móng dài cong. Lòng bàn ở (x, y), ngón hướng `g`, `cup` = độ quắp. */
function banVuot(m, x, y, g, c, cup, xoe, P, mo, tan = 0) {
  const n = moi(m.w, m.h);
  const o = (a, b) => [x + (a * cos(g) - b * sin(g)) * c, y + (a * sin(g) + b * cos(g)) * c];
  const sang = (u, v) => {
    const b = (-(u - x) * sin(g) + (v - y) * cos(g)) / c;
    const a = ((u - x) * cos(g) + (v - y) * sin(g)) / c;
    if (sin(a * 1.2) * cos(b * 1.1 + (floor(a / 2.6) % 2) * 1.5) > 0.62) return P[3];
    return b < -3.5 ? P[1] : b < 4 ? P[2] : P[3];
  };
  const ngon = (b0, lech, L) => {
    const goc = o(3, b0);
    const h = g + lech * xoe;
    const khop = doi(...goc, h, L * 0.55 * c);
    const dot = doi(...khop, h + cup, L * 0.45 * c);
    net(n, [...khuc(cong(goc, khop, dot, null, 20), 0, 1)], (t) => (4.3 - t * 1.1) * c, [[0.62, P[1], 255], [0.26, P[2], 255], [0, P[3], 255]]); // prettier-ignore
    const m1 = doi(...dot, h + cup * 1.5, 7 * c);
    const m2 = doi(...m1, h + cup * 2.4, 6.5 * c);
    net(n, cong(dot, m1, m2, null, 20), (t) => 2.9 * c * (1 - t) ** 0.7 + 0.2, [[0.3, 0xffffff, 255], [0, P[1], 255]]); // prettier-ignore
  };
  // cổ tay tan dần ra sau thành nước
  mang(n, [[...o(-25, 2), 1], o(-16, -5), o(-4, -7.5), o(5, -7), o(8, 0), o(5, 7), o(-4, 7.5), o(-15, 6)], sang); // prettier-ignore
  ngon(6, 0.62, 13);
  ngon(-6, -0.5, 15);
  ngon(0, 0.06, 17);
  // vây khuỷu
  mang(n, [[...o(-8, -6), 1], [...o(-19, -14), 1], o(-15, -7), [...o(-17, -3), 1]], () => P[1], null, 255, 0.8); // prettier-ignore
  const r = moi(m.w, m.h);
  if (tan) vo(n, tan);
  vien(r, n, P[4]);
  dan(m, r, mo);
}
function giaoVuot(m, k, { X, Y, P, tam }) {
  const q = kep((k - 3) / 5);
  const mo = kep((1 - q) * 1.6);
  // đường bổ: từ trên cao vòng ra trước rồi cắm xuống
  const duong = cong([X + 12, Y - 36], [X + tam - 2, Y - 37], [X + tam - 21, Y + 19], null, 60);
  const dau = [0.05, 0.5, 1][min(k, 2)];
  const duoi = [0, 0, 0.12, 0.3, 0.46, 0.6, 0.72, 0.82, 0.9][k];
  if (k)
    for (let i = 0; i < 4; i++) {
      if (k > 3 && i % 3) continue; // trúng xong: bỏ hai rãnh giữa, không che người
      // bốn rãnh nước theo bốn móng, rãnh ngoài dài và dày nhất
      const le = (i - 1) * 6.2;
      const ds = khuc(duong, duoi + i * 0.03, dau - i * 0.03).map(([u, v], j, A) => {
        const [a, b] = [A[max(0, j - 1)], A[min(A.length - 1, j + 1)]];
        const g = atan2(b[1] - a[1], b[0] - a[0]);
        return doi(u, v, g + PI / 2, le + 3 + sin(j * 0.5 + i * 2 + k) * (0.4 + q * 1.8));
      });
      const day = [0, 3.4, 4.6, 4.2, 3.4, 2.6, 1.9, 1.3, 0.9][k] * [1.1, 1, 0.85, 0.65][i];
      if (i === 1 && k < 5) quang(m, ds, (t) => 9 * sin(PI * t) + 3, P[2], 60);
      luc(m, ds, (t) => day * (0.15 + 0.85 * t) * (t > 0.94 ? 0.75 : 1), P, mo * (1 - i * 0.1));
    }
  const [hx, hy] = [X + tam - 21, Y + 15];
  if (k === 2) chop(m, hx, hy + 1, 20, 10, P, 0.2);
  if (k < 4) {
    const [x, y, g, c, cup, xoe] = [
      [X + 15, Y - 22, -0.75, 0.8, 0.15, 1],
      [X + tam - 33, Y - 20, 0.7, 1, 0.34, 1],
      [hx - 7, hy - 19, 1.12, 1, 0.3, 0.62],
      [hx - 7, hy - 18, 1.16, 1, 0.34, 0.6],
    ][k];
    banVuot(m, x, y, g, c, cup, xoe, P, k ? 1 : 0.85, k === 3 ? 0.42 : 0);
  }
  if (k > 1) {
    // sóng vỡ: vành nước loang trên đất, từ đó nước dựng thành vương miện gai cong ra ngoài, hai bên cao, giữa thấp để còn thấy người đứng trong đó, rồi đổ xuống
    const s = (k - 2) / 6;
    const t = em(-0.35, 1, s);
    const moNuoc = kep((1 - s) * 2 + 0.15);
    const dayY = hy + 6;
    const rx = 9 + 9 * t;
    m.to((u, v) => {
      const d = hypot((u - hx) / rx, (v - dayY) / (rx * 0.36));
      if (d > 1) return null;
      return [d > 0.86 ? P[1] : d > 0.66 - t * 0.2 ? P[2] : P[3], (d > 0.66 ? 235 : 150) * moNuoc];
    });
    const n = moi(m.w, m.h);
    for (const i of [0, 6, 1, 5, 2, 4, 3]) {
      const e = (i - 3) / 3; // -1 trái .. 1 phải
      const cao = [19, 25, 12, 9, 11, 23, 17][i] * [0.62, 1, 0.98, 0.8, 0.52, 0.26, 0.1][k - 2];
      const x = hx + e * rx * 0.72;
      const y = dayY + (1 - e * e) * rx * 0.24;
      const ng = [x + e * (4 + 5 * t), y - cao];
      const w = 3.4 - abs(e) * 0.6;
      mang(n, [[x - w, y], [x - w * 0.5 + e * 0.5, y - cao * 0.5], [...ng, 1], [x + w * 0.55 + e * 1.2, y - cao * 0.45], [x + w, y], [x, y + 1.6]], (u, v) => // prettier-ignore
        y - v > cao * 0.74 ? P[0] : u < x + e * ((y - v) / cao) * 4 - 0.6 ? P[1] : P[2]); // prettier-ignore
    }
    if (k > 5) vo(n, (k - 5) * 0.16);
    const r = moi(m.w, m.h);
    vien(r, n, P[4]);
    dan(m, r, moNuoc);
    if (k > 2)
      for (let i = 0; i < 11; i++) {
        const w = em(0, 1, (k - 2.3) / 5.7) * (0.35 + bam(i, 211) * 0.65);
        const ben = i % 2 ? 1 : -1;
        const g = -PI / 2 + ben * (0.55 + bam(i, 213) * 0.75);
        const x = hx + ben * 7 + cos(g) * 12 * w;
        const y = hy - 4 + sin(g) * (14 + (50 + bam(i, 212) * 18) * w) + 52 * w * w;
        const a = 255 * kep((1 - s) * 2.4);
        if (i % 3)
          giotDoc(m, x, y, atan2(sin(g) * 50 + 104 * w, cos(g) * 11), 2.7 - w * 0.8, [P[1], ...P.slice(1)], a); // prettier-ignore
        else manh(m, x, y, g + w * 3, 4.8 * (1 - s * 0.4), 2, [P[1], ...P.slice(1)], a);
      }
  }
}

/** Bảng màu riêng của trùm: trùm không hệ thì theo màu thân. */
const BANG = {
  ...MAU,
  ...BANG_2,
  xich: [0xfff8d8, 0xffc860, 0xf0582c, 0xa01c1c, 0x38080c],
  thanh: [0xfaffd8, 0xc4ec6c, 0x58a83c, 0x286830, 0x0c2814],
  hac: [0xffffff, 0xa8f0f0, 0x30a4b8, 0x205870, 0x0c1c30],
};

/** `mau` = các bảng màu (mỗi bảng một hàng khung), `trum` = trùm dùng bảng nào. */
export const DON_TRUM = {
  "VQ-23": {
    ten: "Xà vương ngoạm",
    trum: { mang: "xich", thanh_xa: "thanh" },
    chu_thich: "đầu rắn linh khí vọt ra, há toác rồi sập hàm; đầu vỡ thành vảy, vết nanh rỉ nọc",
    phan: [{ ten: "ngoạm", kieu: "gan", ve: xaNgoam, thap: [1, 2, 4, 6], w: 70, h: 64, neo: [12, 32], khung: 9, ms: 50, xoay: true, tam: 57 }],
  },
  "VQ-24": {
    ten: "Giao vương bổ vuốt",
    trum: { hac_giao: "hac" },
    chu_thich: "bàn vuốt rồng bằng nước nhấc cao rồi bổ xuống, cày bốn rãnh, sóng vỡ hai bên",
    phan: [{ ten: "bổ vuốt", kieu: "dat", ve: giaoVuot, thap: [1, 2, 4, 6], w: 76, h: 92, goc: [6, 54], neo: [52, 75], khung: 9, ms: 50, R: 20, cach: 46, tam: 67, lat: true }],
  },
  ...DON_TRUM_2,
}; // prettier-ignore

/** Một khung của đoạn `p`, màu `mau`. */
export function veDonTrum(p, k, mau) {
  const m = moi(p.w, p.h);
  p.ve(m, k, { X: (p.goc ?? p.neo)[0], Y: (p.goc ?? p.neo)[1], P: BANG[mau], tam: p.tam, R: p.R });
  return m;
}
