// RỒNG / RẮN VẼ LẠI, lô hai (#2986, mục 108): phương án U của HU-109 (rắn biển) và HU-127 (lôi long). Phần không phải rồng / rắn giữ nguyên bản T:
// hàm vẽ gốc nhận hàm thay thế rồi gọi đúng chỗ, đúng lớp. Tất định (không Math.random).
import { cong, dan, Man, nhieu } from "./but.mjs";
import { dauRan, dauRong, RAN_LUC, RONG_VANG, taoManMin, thanKhoi } from "./dau-mau.mjs";
import { veThan } from "./hu-rong-ran.mjs";

const { PI, sin, cos, min, floor, atan2 } = Math;
const TAU = PI * 2;

// --- HU-109 Quy Xà Hộ Thể: rắn BIỂN khoanh đen trắng xanh -------------------------------------------------------------------------------

const RAN_BIEN = {
  ...RAN_LUC,
  da: [0xe8fff4, 0x9ce8dc, 0x54b8c4, 0x2c7c9c, 0x1c4c70],
  bung: [0xffffff, 0xf0fce8, 0xc0dcc8, 0x7ca4a0],
  hoa: [0x2c6088, 0x1c3c68, 0x142848],
  mat: [0xffffff, 0xffec70, 0xffb428, 0xc06c10],
  vien: 0x0c1c34,
};
/** Khoanh tối đều nhau quanh thân (nét riêng của rắn biển). */
const khoanh = (a, lg) => (((a / 12) % 1) + (lg > 0.3 ? 0 : 0.08) < 0.42 ? RAN_BIEN.hoa : null);

function ranBien(m, T, k, truoc, mo) {
  if (T.length < 6) return;
  const n = taoManMin(m.w, m.h);
  const P = RAN_BIEN;
  const du = T.length > 80;
  // Bỏ khúc cổ cũ, nối cổ mới: vươn khỏi vai mai rùa rồi chĩa đầu ra ngoài.
  const ds = T.filter((_, i) => i < 70).map(([x, y, t]) => [x, y, t ? 2 : 0]);
  const nhip = sin((k / 4) * TAU) * 1.5;
  const [hx, hy] = [121, 60 + nhip];
  if (du) {
    const [ax, ay] = ds.at(-1);
    for (const [x, y] of cong([ax, ay], [ax + 40, ay + 14], [hx - 34, hy + 10], [hx, hy], 44).slice(
      1,
    ))
      // prettier-ignore
      ds.push([x, y, 3]);
  }
  const ti = ds.length / 114;
  veThan(n, ds, (t) => 1.6 + 5 * sin(min(1, t * ti * 2) * PI * 0.5), P, { hoa: khoanh, vay: 3.6, lop: truoc ? [2, 3] : [0] }); // prettier-ignore
  if (du && truoc)
    dauRan(n, hx, hy, 0.4, P, { goc: -0.05, ha: [0.3, 0.9, 1, 0.5][(k + 1) % 4], t: k / 4 });
  const lop = new Man(m.w, m.h);
  n.gop(lop, P.vien);
  dan(m, lop, (x, y) => (k === 6 && nhieu(x / 4, y / 4, 6) < 0.4 ? 0 : mo));
}
export const QUY_XA_MOI = (ve) => ({
  ten: "rắn biển vẽ lại theo mẫu DM-02",
  w: 176,
  ve: (k) => ve(k, { w: 176, ran: ranBien }),
  chu_thich:
    "Rắn biển khoanh xanh trắng quấn hai vòng dưới chân mai rùa, cổ vươn khỏi vai mai, há hàm doạ kẻ tới gần; mai rùa và sóng giữ như bản T",
});

// --- HU-127 Lôi Kiếp Giáng Thế: lôi long sừng sét -----------------------------------------------------------------------------------------

const RONG_LOI = {
  ...RONG_VANG,
  da: [0xf0e4ff, 0xb88cff, 0x8450e0, 0x5428a8, 0x301868],
  bung: [0xffffff, 0xf0e4ff, 0xc4a4f4, 0x7c54c4],
  bom: [0xffffff, 0xe0ccff, 0xa87cf0, 0x5c34b0],
  sung: [0xffffff, 0xfff0a0, 0xf4bc34, 0x9c6420],
  rau: [0xffffff, 0xffec80, 0xe0a428],
  mat: [0xffffff, 0xffc070, 0xff5c20, 0xb42c10],
  vien: 0x180c38,
};

/** Rồng lao thẳng từ trời xuống dấu: thân uốn phía trên, đầu chúi, khung 3 há hàm ngoạm đất. */
function loiLong(m, k) {
  if (k < 1 || k > 3) return;
  const P = RONG_LOI;
  const [hx, hy] = [[60, 49], [88, 62], [70, 92]][k - 1]; // prettier-ignore
  const lat = [1, -1, 1][k - 1];
  const goc = [0.85, 0.95, 1.2][k - 1];
  const dai = [34, 52, 78][k - 1];
  const g = lat > 0 ? goc : PI - goc;
  const [ux, uy] = [cos(g), sin(g)];
  const cao = hy - dai;
  const ds = cong(
    [hx - lat * [22, 6, -26][k - 1], cao],
    [hx + lat * [6, 62, 66][k - 1], cao + dai * 0.2],
    [hx - ux * [16, 40, 62][k - 1], hy - uy * [16, 30, 42][k - 1]],
    [hx, hy],
    80,
  );
  const n = taoManMin(m.w, m.h);
  thanKhoi(n, ds, (t) => 1.4 + 6 * sin(min(1, t * 1.6 + 0.08) * PI * 0.5), P, { lung: lat > 0 ? -1 : 1, gai: { cach: 7, cao: 1, mau: P.sung }, vay: 4 }); // prettier-ignore
  dauRong(n, hx, hy, 0.42, P, { goc: goc * lat, lat, ha: [0.4, 0.8, 1][k - 1], t: k / 4, kieu: "loi" }); // prettier-ignore
  n.gop(m, P.vien);
  // Tia sét vụn bắn khỏi thân.
  for (let i = 8; i < ds.length * 0.5; i += 13) {
    const [x, y] = ds[i];
    const h = atan2(ds[i + 2][1] - y, ds[i + 2][0] - x) + (i % 2 ? PI / 2 : -PI / 2);
    let [u, v] = [x + cos(h) * 11, y + sin(h) * 11];
    for (let q = 0; q < 9; q++) {
      m.phu(floor(u), floor(v), q % 3 ? 0xdcc8ff : 0xffffff, 240);
      u += cos(h + (q % 4 < 2 ? 0.9 : -0.9));
      v += sin(h + (q % 4 < 2 ? 0.9 : -0.9));
    }
  }
}
export const LOI_KIEP_MOI = (ve) => ({
  ten: "lôi long vẽ lại theo mẫu DM-01",
  ve: (k) => ve(k, loiLong),
  chu_thich:
    "Lôi long tím, sừng sét vàng, bờm sét tím gãy khúc, uốn mình từ trời lao xuống há hàm ngoạm đúng dấu; mạng nứt và cột sét giữ như bản T",
});
