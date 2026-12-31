// Đồ của vùng ẩn Hàn Giao Lĩnh (mục 121 A, #3426): khe nứt lối vào, cửa vực, sọ rồng ngậm châu, trụ vuốt giữ lửa hồn. Bản phác, chưa vào game.
// Cùng quy ước với `do-giao.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY.
import { bam } from "../canh-quan/net.mjs";
import { MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { DA_MO, daMo, HON, SUNG, VAY, vayQuat, XUONG } from "./giao-toc.mjs";
import { chon, O } from "./nha-vung.mjs";

const { abs, cos, hypot, PI, round, sin, sqrt } = Math;
const BANG = [0x5a8aa6, 0x9cc8da, 0xd6eef5, 0xffffff];
const xuong = (p, q, s) => chon(XUONG, 0.5 + s * 3.9 - (bam(p >> 1, q >> 2, 6) > 0.88 ? 1 : 0));
const lua = (t, x, y, cao) => {
  t.da([[x - 4, y - 3], [x - 2, y + 1], [x + 3, y + 1], [x + 5, y - 4], [x + 2, y - cao * 0.6], [x + 1, y - cao], [x - 2, y - cao * 0.55]], HON[1]); // prettier-ignore
  t.da([[x - 2, y - 2], [x + 3, y - 1], [x + 3, y - 4], [x + 1, y - cao * 0.6]], HON[2]); // prettier-ignore
  hop(t, x, y - 3, x + 1, y - 1, HON[3]);
};

/** Khe nứt trên nền băng: lối xuống vùng ẩn. Mọi chỗ ứng viên dùng ĐÚNG hình này nên nhìn không biết chỗ nào đang mở. Nằm bẹt, không chặn. */
export function kheNut() {
  const t = to(52, 30);
  const tim = [[4, 20], [11, 16], [17, 18], [24, 13], [31, 15], [38, 9], [47, 7]]; // prettier-ignore
  const day = [2, 5, 7.5, 9, 7.5, 5, 1.5];
  const tren = tim.map(([x, y], i) => [x, y - day[i] * 0.45]);
  const duoi = tim.map(([x, y], i) => [x, y + day[i] * 0.55]).reverse();
  const no = (k) => [
    ...tren.map(([x, y]) => [x, y - k]),
    ...duoi.map(([x, y]) => [x, y + k * 1.3]),
  ];
  t.da(no(2.6), (p, q) => chon(BANG, 1.6 + (bam(p >> 1, q >> 1, 8) - 0.5) * 2)); // mép băng
  t.da(no(0.4), (p, q) => {
    const i = Math.min(5, Math.max(0, tim.findIndex(([x]) => x > p) - 1));
    const y = tim[i][1] + ((tim[i + 1][1] - tim[i][1]) * (p - tim[i][0])) / (tim[i + 1][0] - tim[i][0]);
    return q < y - 1 ? VAY[1] : q < y + 1.5 ? VAY[0] : HON[q > y + 3 ? 1 : 0]; // vách trong tối, đáy hắt sáng lam
  }); // prettier-ignore
  for (const [a, b] of [[[17, 23], [14, 27]], [[33, 19], [37, 23]], [[24, 8], [21, 3]], [[38, 6], [41, 2]]]) t.net([a, b], BANG[0]); // prettier-ignore
  // hai mảnh vảy rồng cắm bên mép
  for (const [x, y, h] of [[8, 14, -1], [42, 13, 1]]) t.da([[x - 3, y], [x + 3, y], [x + h * 3, y - 7]], (p) => VAY[p < x ? 4 : 3]); // prettier-ignore
  return vien(t, MUC);
}

/** Trụ vuốt rồng giữ lửa hồn, gọn trong một ô. */
export function truLua() {
  const t = to(24, 44);
  const y = t.h - 2;
  hop(t, 4, y - 4, 19, y, (p, q) => DA_MO[q === y - 4 ? 4 : p < 12 ? 2 : 1]);
  hop(t, 8, y - 18, 15, y - 5, (p, q) => daMo(p, q, p < 12 ? 0.5 : -0.5));
  lua(t, 11, y - 20, 16);
  for (const [h, x] of [[-1, 11.5], [1, 11.5]])
    t.khoi([[x, y - 18, 2.6, x + h * 6, y - 23, 2], [x + h * 6, y - 23, 2, x + h * 5, y - 32, 0.7]], xuong, { day: 3 }); // prettier-ignore
  return vien(t, MUC);
}

/** Cửa vực: vách đá mộ rộng 9 ô, lòng cửa 3 ô để đi qua; hai cánh đá đã hé sang bên, giao vảy lam nằm vắt trên xà. */
export function cuaVuc() {
  const w = 9 * O;
  const t = to(w + 4, 126);
  const [cx, y] = [t.w / 2, t.h - 2];
  const long = 1.5 * O;
  const vom = (p) => y - 46 - 16 * sqrt(Math.max(0, 1 - ((p + 0.5 - cx) / (long + 9)) ** 2));
  const dinh = (p) => y - 84 + abs(p + 0.5 - cx) * 0.24;
  for (let p = 2; p < t.w - 2; p++) {
    const d = abs(p + 0.5 - cx);
    for (let q = round(dinh(p)); q <= y; q++) {
      if (d < long && q > vom(p)) continue; // lòng cửa
      let c;
      if (d < long + 9 && q > vom(p) - 1) {
        // cánh cửa đá hé, khắc vạch sóng (không phải chữ), khe lửa lam
        const k = d - long;
        c = k < 1 ? HON[1] : k > 7.6 ? DA_MO[0] : (q + round(sin(k * 1.1) * 1.6)) % 9 === 0 ? HON[0] : chon(DA_MO, p < cx ? 3.1 : 2.1); // prettier-ignore
      } else if (d < long + 14 && q > vom(p) - 7)
        c = chon(XUONG, (p < cx ? 2.8 : 1.6) + (q % 7 === 0 ? -1.4 : 0)); // khung xương
      else c = daMo(p, q, (cx - p) / w + 0.1 - (q > y - 6 ? 0.5 : 0));
      if (q < dinh(p) + 3) c = DA_MO[4];
      t.px(p, q, c);
    }
  }
  // hai trụ ngoài
  for (const h of [-1, 1]) {
    const x = round(cx + h * 58);
    hop(t, x - 9, y - 72, x + 8, y, (p, q) => vayQuat(p, q, 3.5 - (p - x + 9) * 0.13, 6, 5));
    hop(t, x - 11, y - 6, x + 10, y, (p, q) => DA_MO[q === y - 6 ? 4 : p < x ? 2 : 1]);
    hop(t, x - 11, y - 76, x + 10, y - 71, (p, q) => DA_MO[q === y - 76 ? 4 : p < x ? 3 : 1]);
    lua(t, x, y - 78, 15);
  }
  // giao nằm vắt trên xà: thân uốn từ trái, đầu gục ở giữa nhìn xuống người vào
  const g = (k) => [cx - 50 + k * 100, y - 88 - sin(k * PI * 3) * 6 - sin(k * PI) * 5];
  const n = 30;
  t.khoi(Array.from({ length: n }, (_, i) => { const r = (k) => 2.4 + sin(k * PI) * 5.2; return [...g(i / n), r(i / n), ...g((i + 1) / n), r((i + 1) / n)]; }), (p, q, s) => vayQuat(p, q, 0.6 + s * 4.2, 6, 4), { day: 6, dinh: 0.6 }); // prettier-ignore
  for (const h of [-1, 1]) {
    t.khoi([[cx + h * 6, y - 92, 2.6, cx + h * 13, y - 104, 2], [cx + h * 13, y - 104, 2, cx + h * 12, y - 117, 0.8], [cx + h * 13, y - 104, 1.6, cx + h * 21, y - 109, 0.8]], (_p, _q, s) => chon(SUNG, 0.3 + s * 3.2), { day: 2 }); // prettier-ignore
    for (const [a, b] of [[20, -96], [21, -88], [17, -81]]) t.da([[cx + h * 9, y - 92], [cx + h * 9, y - 84], [cx + h * a, y + b]], VAY[h < 0 ? 4 : 3]); // prettier-ignore
  }
  t.khoi([[cx - 4, y - 89, 9, cx + 4, y - 89, 9], [cx - 2.5, y - 77, 6, cx + 2.5, y - 77, 6]], (p, q, s) => (q > y - 75 ? VAY[5] : vayQuat(p, q, 1 + s * 4.2, 4, 3)), { day: 6 }); // prettier-ignore
  for (const h of [-1, 1]) {
    t.net([[cx + h * 9 - 0.5, y - 92], [cx + h * 3 - 0.5, y - 89]], VAY[0]); // prettier-ignore
    t.net(
      [
        [cx + h * 8 - 0.5, y - 88],
        [cx + h * 4 - 0.5, y - 87],
      ],
      VAY[0],
    ); // mắt nhắm: nó đang ngủ // prettier-ignore
    t.px(cx + (h < 0 ? -3 : 2), y - 77, MUC);
  }
  return vien(t, MUC);
}

/** Sọ rồng tổ nằm trên bệ, hàm há ngậm viên châu lửa hồn: chỗ nhận truyền thừa. Chặn 7 x 2 ô dưới. */
export function soRong() {
  const t = to(7 * O + 4, 112);
  const [cx, y] = [t.w / 2, t.h - 2];
  for (const [a, h] of [[0, 0], [6, 7]])
    hop(t, 3 + a, y - h - 7, t.w - 4 - a, y - h, (p, q) => (q < y - h - 5 ? DA_MO[q === y - h - 7 ? 4 : 3] : q === y - h ? DA_MO[0] : daMo(p, q, p < cx ? 0.4 : -0.5))); // prettier-ignore
  const b = y - 15;
  // sừng nai lớn ngả ra sau
  for (const h of [-1, 1])
    t.khoi([[cx + h * 14, b - 50, 5, cx + h * 33, b - 64, 4], [cx + h * 33, b - 64, 4, cx + h * 41, b - 88, 1.4], [cx + h * 33, b - 64, 3.2, cx + h * 51, b - 68, 1.2], [cx + h * 23, b - 57, 3, cx + h * 24, b - 80, 1.2]], (_p, _q, s) => chon(SUNG, 0.2 + s * 3.4), { day: 4 }); // prettier-ignore
  // gai má
  for (const h of [-1, 1]) for (const [i, [a, c]] of [[42, -40], [41, -28], [35, -17]].entries()) t.da([[cx + h * 19, b - 44 + i * 9], [cx + h * 19, b - 32 + i * 8], [cx + h * a, b + c]], XUONG[h < 0 ? 3 - (i % 2) : 1]); // prettier-ignore
  // hàm dưới
  t.khoi([[cx - 22, b - 26, 5, cx - 13, b - 4, 5], [cx + 22, b - 26, 5, cx + 13, b - 4, 5], [cx - 13, b - 4, 5, cx + 13, b - 4, 5]], xuong, { day: 5 }); // prettier-ignore
  // khoang miệng tối và viên châu
  t.da([[cx - 17, b - 24], [cx + 17, b - 24], [cx + 12, b - 8], [cx - 12, b - 8]], VAY[0]); // prettier-ignore
  t.khoi([[cx, b - 14, 8]], (_p, _q, s) => chon(HON, 0.3 + s * 3.8), { day: 7 });
  // sọ: trán rộng, mõm chúc xuống
  t.khoi([[cx - 13, b - 46, 14, cx + 13, b - 46, 14], [cx - 9, b - 29, 9, cx + 9, b - 29, 9]], xuong, { day: 9 }); // prettier-ignore
  for (const h of [-1, 1]) {
    t.khoi([[cx + h * 15, b - 43, 6.6, cx + h * 11, b - 39, 4.4]], (_p, _q, _s, f) => (f < 1.4 ? XUONG[0] : f < 3 ? VAY[0] : HON[f > 5 ? 3 : f > 4 ? 1 : 0]), { day: 3 }); // prettier-ignore
    t.net([[cx + h * 25, b - 54], [cx + h * 6, b - 46]], XUONG[0]); // prettier-ignore
    t.da(
      [
        [cx + h * 3, b - 30],
        [cx + h * 7, b - 31],
        [cx + h * 5, b - 25],
      ],
      XUONG[0],
    ); // lỗ mũi // prettier-ignore
  }
  t.net(
    [
      [cx - 1, b - 58],
      [cx + 1, b - 50],
      [cx - 1, b - 42],
      [cx, b - 34],
    ],
    XUONG[1],
  ); // khớp sọ // prettier-ignore
  for (const [i, x] of [-15, -9, -3, 3, 9, 15].entries()) {
    const c = i === 0 || i === 5 ? 12 : i % 2 ? 5 : 7;
    t.da([[cx + x - 2.5, b - 22], [cx + x + 2.5, b - 22], [cx + x, b - 22 + c]], XUONG[x < 0 ? 4 : 3]); // prettier-ignore
  }
  // vỏ băng đọng trên trán
  for (let p = 0; p < t.w; p++)
    for (let q = 1; q < b - 30; q++)
      if (t.dac(p, q) && !t.dac(p, q - 1) && bam(p >> 2, 5, q >> 3) < 0.5) {
        t.px(p, q, BANG[3]);
        if (hypot(p - cx, 0) < 26 && cos(p) > 0) t.px(p, q + 1, BANG[2]);
      }
  return vien(t, MUC);
}
