// Chiêu TRÙM vẽ lại theo chuẩn mục 139.3, lô 6 (QUYET_DINH_M3 mục 144): CT-128 của Trấn Uyên Giao. Đòn đường thẳng xoay theo hướng đánh nên nhìn TỪ TRÊN XUỐNG, không dựng vật đứng.
import { Man, bam, dan, doi, em, gay, mang, net, nhieu } from "./but.mjs";
import { dom, gomMau, lech, nhat, xuyen } from "./ct-chuan-139.mjs";

const { PI, abs, floor, max, min, sin } = Math;
const TAU = PI * 2;
const BANG = [0xffffff, 0xc4ecff, 0x6cc0f0, 0x2c78c0, 0x143c78, 0x08163c];
const [NX, NY, DAI] = [2, 30, 252];

/** Nửa bề rộng khe nước ở `x`, mỗi bờ (`s` = -1 trên, 1 dưới) gãy khúc một kiểu. */
const bo = (x, s) => {
  const q = x / 11 + 1.6 * sin(x * 0.05 + s) + (s > 0 ? 40 : 4);
  const i = floor(q);
  const [a, b] = [bam(i, 1021), bam(i + 1, 1021)];
  return 13 + 11 * (a + (b - a) * (q - i));
};
// Tảng băng trôi: to nhỏ xen kẽ, chỗ dày chỗ thưa
const TANG = Array.from({ length: 17 }, (_, i) => ({
  i,
  x: 14 + i * 13.6 + lech(i, 1023) * 6,
  y: lech(i, 1025) * 11,
  r: i % 3 === 0 ? 11.5 + bam(i, 1027) * 3.5 : 4.5 + bam(i, 1027) * 4,
  g: bam(i, 1029) * TAU,
})).sort((a, b) => a.r - b.r);
/** Tảng băng gãy cạnh: mặt trắng, mảng bóng xanh, rìa chàm, vệt nứt. */
function tang(m, x, y, r, g, i, mo) {
  const n = 5 + (i % 3);
  const P = Array.from({ length: n }, (_, j) => [...doi(x, y, g + (TAU * (j + lech(j, i + 1031) * 0.28)) / n, r * (0.78 + 0.34 * bam(j, i + 1033))), 1]); // prettier-ignore
  const o = (k, dx, dy) => P.map(([u, v, c]) => [x + (u - x) * k + dx, y + (v - y) * k + dy, c]);
  mang(m, o(1.06, -2.2, 1.6), BANG[4], BANG[5], 255 * mo, 1.2); // bề dày
  mang(m, P, (u, v) => (nhieu(u * 0.13 + i, v * 0.13 + 9, 1035) > 0.56 ? BANG[1] : BANG[0]), BANG[3], 255 * mo, 1.2); // prettier-ignore
  if (r > 8) {
    const ds = gay(doi(x, y, g + 0.4, r * 0.8), doi(x, y, g + 3.3, r * 0.75), 4, 2.4, i);
    net(m, ds, (t) => 1.1 - t * 0.5, [[0, BANG[2], 255]], mo);
  }
}
/** Ngọn triều chắn ngang khe, lưng cong về phía trước, mép bọt xoè ngón; đỉnh ở `x`. */
function ngonTrieu(m, x, w, cao, hat, mo) {
  const dinh = (v) => x - 13 * (v / w) ** 2 + 3 * sin(v * 0.33 + hat);
  m.to((u, y) => {
    const v = y - NY;
    if (abs(v) > w || u > DAI + 1) return null;
    const ngon = 7 * max(0, nhieu(v * 0.36 + 20, hat, 1037) - 0.38) * 2; // ngón bọt
    const e = dinh(v) + ngon - u;
    if (e < 0 || e > cao) return null;
    if (e < 1.3) return [BANG[5], 235 * mo];
    const t = e / cao + 0.3 * (nhieu(u * 0.12, v * 0.5, hat + 1039) - 0.5);
    return [t < 0.3 ? BANG[0] : t < 0.46 ? BANG[1] : t < 0.7 ? BANG[2] : BANG[3], 255 * mo * (t > 0.8 ? 0.6 : 1)]; // prettier-ignore
  });
}
function trieuBang(k) {
  const m = new Man(256, 60);
  const T = k - 2;
  if (T < 0) {
    // vận: vết nứt chạy dọc đường, nhánh toả hai bên, bóng nước sẫm dồn bên dưới
    const X = [128, 246][k];
    const ds = gay([NX + 2, NY], [X, NY + 3], 11, 6, 1041);
    net(m, ds, (t) => (k ? 7.5 : 5) * (1 - t * 0.7), [[0, BANG[4], 120]]);
    for (let j = 1; j < ds.length - 1; j++) {
      if (bam(j, 1042) < 0.2) continue;
      const s = bam(j, 1044) < 0.5 ? 1 : -1;
      const nh = gay(ds[j], [ds[j][0] + 5 + bam(j, 1043) * 20, NY + s * (9 + bam(j, 1045) * 16)], 4, 5, j + 1047); // prettier-ignore
      net(m, nh, (t) => 2.1 - t * 1.3, [[0, BANG[4], 230]]);
      net(m, nh, (t) => 0.9 - t * 0.6, [[0, BANG[0], 255]]);
    }
    net(m, ds, (t) => 3.1 - t * 1.2, [[0, BANG[5], 240]]);
    net(m, ds, (t) => 1.3 - t * 0.5, [[0, BANG[0], 255]]);
    return gioi(gomMau(m, BANG, 40));
  }
  const mo = [1, 1, 1, 0.85, 0.6, 0.32][T];
  const rong = [1, 1.08, 1.04, 0.96, 0.9, 0.86][T];
  const dong = [0, 0, 0.1, 0.5, 0.85, 1][T]; // nước đông lại
  // khe nước sẫm cuộn theo dòng, bờ băng vỡ trắng
  m.to((x, y) => {
    if (x < NX || x > DAI) return null;
    const s = y < NY ? -1 : 1;
    const w = bo(x, s) * rong * em(-12, 16, x) * em(DAI + 5, DAI - 20 + 9 * s, x);
    const e = abs(y - NY) - w;
    if (e > 3.4) return null;
    if (e > 2.3) return [BANG[4], 230 * mo];
    if (e > 0) return [e > 1.2 ? BANG[1] : BANG[0], 250 * mo];
    if (e > -3) return [BANG[5], 225 * mo];
    const n = nhieu(x * 0.055 - T * 1.3, y * 0.34, 1049);
    const c = nhieu(x * 0.09 + 30, y * 0.11 + 30, 1051);
    if (dong && c < dong * 0.75) return [abs(c - dong * 0.75) < 0.03 ? BANG[0] : c > 0.3 ? BANG[2] : BANG[1], 130 * mo]; // prettier-ignore
    return [n > 0.72 ? BANG[1] : n > 0.6 ? BANG[2] : n > 0.44 ? BANG[3] : BANG[4], [235, 200, 170, 150, 130, 110][T] * mo]; // prettier-ignore
  });
  // các ngọn triều nối nhau
  const N = [[62, 128, 196, 250], [88, 158, 224, 252], [118, 190, 246], [156, 232], [], []][T]; // prettier-ignore
  const n = new Man(m.w, m.h);
  for (const [j, x] of N.entries()) ngonTrieu(n, x, 21 - ((j + T) % 2) * 3, [22, 20, 16, 11][T], j * 3 + 2, 1); // prettier-ignore
  const bang = new Man(m.w, m.h);
  for (const q of TANG) {
    const x = min(244 - q.r * 0.6, q.x + [0, 12, 21, 26, 28, 29][T] * (0.7 + 0.6 * bam(q.i, 1053)));
    const r = q.r * [0.95, 1, 1, 0.94, 0.86, 0.74][T];
    const y = NY + max(-17, min(17, q.y * [0.7, 1.05, 1.15, 1.15, 1.15, 1.15][T]));
    tang(bang, x, y, r, q.g + lech(q.i, 1055) * T * 0.22, q.i, 1);
  }
  dan(m, n, () => [1, 1, 0.85, 0.6][T] ?? 0);
  dan(m, bang, () => mo);
  // bọt và vụn băng bắn khỏi hai bờ
  if (T < 4)
    for (let i = 0; i < 30; i++) {
      const s = i % 2 ? 1 : -1;
      const x = 10 + bam(i, 1057) * 232 + T * 4;
      const y = NY + s * min(25, 14 + bam(i, 1059) * 6 + T * 3.4);
      dom(m, x, y, i % 4 ? 2 : 3, BANG[i % 2], BANG[4], 255 * mo);
    }
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m);
  return gioi(m);
}
/** Không lấn ra ngoài đường trúng. */
const gioi = (m) => nhat(m, (x, y) => (abs(y - NY) > 27.4 || x > 253 || x < NX ? 0 : 1));

export const HAN_TRIEU_139 = { ten: "chuẩn mục 139: mặt hồ toác, triều băng cuốn tảng băng trôi", ngay: "2027-01-02", so_khung: 8, van: 2, ve: trieuBang, chu_thich: "Vết nứt chạy dọc mặt hồ, khe nước sẫm toác ra, các ngọn triều nối nhau xô tảng băng to nhỏ về cuối đường, dồn lại rồi nước đông và tan (vẽ nửa cỡ)" }; // prettier-ignore
