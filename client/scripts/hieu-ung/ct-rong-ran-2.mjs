// RỒNG VẼ LẠI ở chiêu của Long Huyết Giao Vương (#2986, mục 108, lô ba): phương án U của CT-49, CT-50. Vệt nước, bọt sóng, cú nổ giữ như bản T.
// Cả hai vẽ NỬA cỡ như bản T. CT-49 đầu nhìn nghiêng (`nghieng: true`, xem `ct-rong-ran.mjs`).
import { dan, Man } from "./but.mjs";
import { dauRong, RONG_BANG, RONG_VANG, taoManMin, thanKhoi } from "./dau-mau.mjs";
import { veThan } from "./hu-rong-ran.mjs";

const { PI, sin, cos, min, max, atan2 } = Math;
const TAU = PI * 2;

/** Giao máu (đỏ, bờm vàng) và giao nước (lam, bờm trắng). */
const GIAO_MAU = {
  ...RONG_VANG,
  da: [0xffb09c, 0xec4c4c, 0xb82440, 0x7c1430, 0x480c24],
  bung: [0xfff0d0, 0xffcc94, 0xe08c60, 0x9c4c40],
  bom: [0xfffbd8, 0xffdc6c, 0xe0a028, 0x8c5414],
  vien: 0x2c0618,
};
const GIAO_LAM = {
  ...RONG_BANG,
  da: [0xe0f8ff, 0x80c0f0, 0x4484d0, 0x28549c, 0x182c64],
  bom: [0xffffff, 0xd4f0ff, 0x90c0ec, 0x4870ac],
  vien: 0x101c48,
};

/** Hai con giao bện nhau: con lam đầu trên, con đỏ đầu dưới, đổi bên theo từng múi. */
function songGiao(m, k, { X, duoi, mo }) {
  if (k > 5) return;
  const ny = 30;
  const hx = X - [16, 20, 20, 20, 16, 14][k];
  const n = taoManMin(m.w, m.h);
  const N = 100;
  const than = (s) =>
    Array.from({ length: N + 1 }, (_, i) => {
      const t = i / N;
      const x = duoi + (hx - duoi) * t;
      const g = (1 - t) * (hx - duoi) * 0.075; // 0 ở cổ: hai đầu luôn trên / dưới
      return [x, ny + s * 12 * cos(g) * min(1, t * 5), s * sin(g) >= 0 ? 2 : 0];
    });
  const o = { vay: 3, gai: null };
  const r = (t) => 1 + 3.8 * min(1, t * 2.2);
  if (hx - duoi > 6)
    for (const lop of [0, 2])
      for (const [s, P] of [
        [-1, GIAO_LAM],
        [1, GIAO_MAU],
      ])
        veThan(n, than(s), r, P, { ...o, lop: [lop], gai: { cach: 5, cao: 0.7, mau: P.bom } });
  if (k <= 4)
    for (const [s, P, kieu] of [
      [1, GIAO_MAU, "long"],
      [-1, GIAO_LAM, "giao"],
    ])
      dauRong(n, hx + (s > 0 ? 3 : -7), ny + s * 10 + 1, 0.24, P, { goc: s * -0.1, ha: [0.4, 1, 0.7, 1, 0.5][(k + (s > 0 ? 0 : 2)) % 5], t: k / 4, kieu }); // prettier-ignore
  const lop = new Man(m.w, m.h);
  n.gop(lop, GIAO_MAU.vien);
  dan(m, lop, () => mo);
}
export const SONG_GIAO_MOI = (ve) => ({
  ten: "hai giao vẽ lại theo mẫu DM-01",
  nghieng: true,
  ve: (k) => ve(k, songGiao),
  chu_thich:
    "Giao nước lam và giao máu đỏ bện nhau lao thẳng, hai đầu rồng há ngậm luân phiên; vệt nước hai màu và cú nổ cuối đường giữ như bản T (vẽ nửa cỡ)",
});

/** Rồng máu bơi vòng theo vành, lưng và sừng quay ra ngoài; khúc sau đầu đặc, càng về đuôi càng trong để không che người đứng trong vùng. */
function rongVanh(m, k, { quay, sai, mo }) {
  const c = 122;
  const P = GIAO_MAU;
  const rd = [64, 76, 82, 83, 84][k];
  const rt = [50, 54, 60, 66, 70][k];
  const N = 150;
  const dai = min(sai, 5);
  const than = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const g = quay - dai * (1 - t);
    const r = rt + (rd - rt) * t + 4 * sin(t * 17 - k) * (1 - t);
    return [c + cos(g) * r, c + sin(g) * r];
  });
  const n = taoManMin(m.w, m.h);
  thanKhoi(n, than, (t) => 1.6 + 7.6 * sin(min(1, t * 1.7) * PI * 0.5), P, { gai: { cach: 9, cao: 0.9, mau: P.bom }, vay: 5 }); // prettier-ignore
  const [x, y] = than.at(-1);
  dauRong(n, x, y, 0.4, P, { goc: quay + PI / 2 + 0.12, ha: [0.5, 1, 0.7, 1, 0.6][k], t: k / 4 });
  const lop = new Man(m.w, m.h);
  n.gop(lop, P.vien);
  dan(m, lop, (u, v) => {
    const g = (((quay - atan2(v - c, u - c)) % TAU) + TAU) % TAU; // góc tính lùi từ đầu
    const sau = g > TAU - 0.9 ? 0 : g;
    return mo * (1 - 0.42 * max(0, min(1, (sau - 0.7) / 0.6)));
  });
  return m;
}
export const LONG_TUC_MOI = (ve) => ({
  ten: "rồng máu vẽ lại theo mẫu DM-01",
  ve: (k) => ve(k, rongVanh),
  chu_thich:
    "Rồng máu bờm vàng bơi quấn quanh vành vùng, sừng và gai lưng quay ra ngoài, há hàm đuổi theo sóng bọt; lòng vòng để trống (vẽ nửa cỡ)",
});
