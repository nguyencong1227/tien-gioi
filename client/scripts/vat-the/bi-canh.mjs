// CỬA BÍ CẢNH (#2941 lô 2): vách núi có đôi cánh cửa đá. Khung 0-7 cửa đóng, khe cửa và hoa sen thở sáng (lặp); khung 8-15 hai cánh trượt ra, lộ khoảng không đầy sao (một lượt).
import { bam, cong, em, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { bong, da, dom, moi, N, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, abs, hypot, atan2, floor } = Math;
const [W, H] = [120, 112];
const [X, Y] = [60, 102];
const DA = [0xc4c0b4, 0x9c988e, 0x76746e, 0x55545a, 0x3a3a44];
const NGOC = [0xf0fff8, 0x8cf0d4, 0x3cb0a4, 0x1c6470];
/** Trong lòng cửa: chữ nhật đầu vòm, rộng 2 * 22. */
const long = (x, y, r = 22) =>
  abs(x - X) <= r && y <= Y - 6 && (y >= 52 || hypot(x - X, (y - 52) * 0.95) <= r);

function cuaBiCanh(k) {
  const m = moi(W, H);
  const mo = k < N ? 0 : em(0, 6, k - N); // 0 đóng .. 1 mở hết
  const tho = 0.5 + 0.5 * sin((k / N) * TAU);
  bong(m, X, Y + 3, 54, 6);
  const n = moi(W, H);
  // vách núi nhiều mỏm
  mang(
    n,
    [
      [5, Y + 3, 1],
      [8, 82],
      [15, 62, 1],
      [17, 44],
      [27, 30, 1],
      [34, 20],
      [44, 16, 1],
      [57, 7],
      [69, 10, 1],
      [80, 22],
      [91, 27, 1],
      [99, 46],
      [104, 60, 1],
      [111, 82],
      [115, Y + 3, 1],
    ],
    (x, y) => {
      const go = nhieu(x / 13, y / 17, 71);
      const lop = abs(((y + go * 26 + x * 0.22) % 17) - 8.5);
      if (lop < 0.7) return DA[4];
      return da(DA, 0.62 - (x - 40) / 150 - (y - 20) / 260 + (go - 0.5) * 0.5, x, y, 72, 0.3);
    },
  );
  // khung cửa
  n.to((x, y) => {
    if (!long(x, y, 29) || long(x, y)) return null;
    const vom = y < 52;
    const g = atan2(y - 52, x - X);
    const mach = vom ? abs(((g / PI) * 9) % 1) < 0.09 : (y - 52) % 11 < 1;
    if (mach) return [DA[4], 255];
    const mep = long(x, y, 23.5) || !long(x, y, 27.6);
    return [mep ? DA[3] : da(DA, vom ? 0.72 - (x - X) / 90 : x < X ? 0.76 : 0.5, x, y, 73), 255];
  });
  // bậc thềm
  for (const [y0, w] of [
    [Y - 6, 32],
    [Y - 2, 38],
  ])
    n.to((x, y) =>
      abs(x - X) > w || y < y0 || y > y0 + 5
        ? null
        : [y < y0 + 1.4 ? DA[0] : da(DA, 0.46, x, y, 74), 255],
    );
  vien(m, n, 0x1c1c26);

  // khoảng không phía sau cánh cửa
  m.to((x, y) => {
    if (!long(x, y)) return null;
    const d = hypot(x - X, (y - 66) * 0.7);
    const g = atan2((y - 66) * 0.7, x - X);
    const s = sin(2 * g + d * 0.3 + (k / N) * TAU);
    const c =
      d < 4 + mo * 3
        ? NGOC[0]
        : s > 0.62 - (d < 13 ? 0.3 : 0)
          ? NGOC[2]
          : s > 0.1
            ? 0x24506c
            : 0x141c3c;
    return [bam(floor(x), floor(y), 75) > 0.975 ? 0xe4fff4 : c, 255];
  });
  // hai cánh đá trượt vào vách
  const lech = Math.round(mo * 23);
  for (const s of [-1, 1])
    m.to((x, y) => {
      const u = x - s * lech; // toạ độ trên cánh lúc đóng
      if (!long(x, y) || !long(u, y) || (u - X) * s < 0) return null;
      const e = abs(u - X);
      const r = hypot(u - X, y - 66);
      if (e < 1) return [mo ? DA[4] : tho > 0.5 ? NGOC[0] : NGOC[1], 255];
      if (e < 2.2) return [mo ? DA[3] : NGOC[2], 255];
      // đài sen chạm nổi, cắt đôi theo khe cửa
      if (r < 13.5) {
        const g = atan2(y - 66, u - X);
        const canh = 9.5 + 3.4 * abs(cos(g * 4));
        if (r < 3.6) return [tho > 0.4 || mo ? NGOC[0] : NGOC[1], 255];
        if (abs(r - canh) < 0.8 || (r < canh && abs(sin(g * 4)) < 0.16))
          return [mo || tho > 0.3 ? NGOC[1] : NGOC[2], 255];
        if (r < canh) return [NGOC[3], 255];
      }
      if (!long(u, y, 19.4) || (y > 84 && y < 85.2)) return [DA[4], 255];
      // đinh đồng
      if (y > 87 && y < 94 && hypot(((e - 3) % 6) - 3, y - 90.5) < 1.7) return [0xd8b060, 255];
      return [da(DA, 0.44 - s * 0.1, u, y, 76, 0.26), 255];
    });
  // lúc mở: ánh ngọc hắt ra thềm, bụi đá rơi ở mép vòm
  if (mo > 0) {
    m.to((x, y) => {
      const t = (y - (Y - 6)) / 10;
      return t < 0 || t > 1 || abs(x - X) > lech * (1 + t * 0.7)
        ? null
        : [NGOC[1], 105 * (1 - t) * mo];
    });
    for (let i = 0; i < 12; i++) {
      const t = (k - N) / 7 + bam(i, 77) * 0.5 - 0.25;
      if (t <= 0 || t >= 1) continue;
      m.phu(X + (bam(i, 78) - 0.5) * 50, 34 + t * t * 62, DA[i % 3], 255 * (1 - t * 0.5));
      m.phu(X + (bam(i, 78) - 0.5) * 50 + 1, 34 + t * t * 62, DA[(i % 3) + 1], 255 * (1 - t * 0.5));
    }
  }
  // hai đèn đá và cỏ dại
  for (const s of [-1, 1]) {
    const x = X + s * 44;
    const q = moi(W, H);
    q.to((u, v) => {
      const e = abs(u - x);
      if (v > Y - 3 && v < Y + 3) return e < 6 ? [da(DA, 0.5 - (u - x) / 16, u, v, 79), 255] : null;
      if (v > Y - 13 && v <= Y - 3) return e < 2.4 ? [u < x ? DA[1] : DA[3], 255] : null;
      if (v > Y - 21 && v <= Y - 13)
        return e < 4.6 ? [e > 3 ? DA[2] : tho > 0.5 ? NGOC[0] : NGOC[1], 255] : null;
      const m_ = (v - (Y - 26)) / 5;
      return m_ > 0 && m_ < 1 && e < 1.5 + m_ * 6 ? [u < x ? DA[0] : DA[2], 255] : null;
    });
    vien(m, q, 0x1c1c26);
  }
  for (const [x, L] of [
    [22, 6],
    [25, 8],
    [28, 5],
    [94, 7],
    [97, 5],
    [30, 32],
    [84, 34],
  ].filter(([, l]) => l < 20))
    net(
      m,
      cong([x, Y + 3], [x, Y + 3 - L / 2], [x + 2 + sin((k / N) * TAU + x), Y + 3 - L]),
      (t) => 1.1 - t * 0.6,
      [[0, x % 2 ? 0x7ca45c : 0x5c8448, 255]],
    );
  dom(m, k % N, 6, X, Y - 12, 30, 62, 0x8cf0d4, 0xf0fff8, 80);
  return m;
}

export const BI_CANH = {
  "VT-07": {
    ten: "Cửa bí cảnh: vách núi song môn",
    chu_thich:
      "LƯU Ý: game CHƯA có vật này. Tick là THÊM VẬT MỚI ở cửa vào bí cảnh (cạnh Thủ môn, Lạc Hà), cần thêm việc client. Đóng: đài sen thở sáng. Mở: hai cánh trượt vào vách.",
    w: W,
    h: H,
    neo: [X, Y],
    ve: cuaBiCanh,
    dong_tac: [
      { ten: "đóng", khung: N, ms: 130, lap: true },
      { ten: "mở", khung: N, ms: 110, lap: false },
    ],
  },
};
