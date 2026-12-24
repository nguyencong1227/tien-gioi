// Tàn Ảnh Hạt (Q-48), 83x58: BÓNG Hạt tộc bò lên từ cát nguội, vỏ tím khói gần đen, kẽ giáp rỉ sáng tím, đuôi sáu đốt thanh và chót nhỏ giọt khói; luôn kéo tàn ảnh.
// Đánh: gồng thấp rồi lao, đuôi bổ xuống. Động tác riêng: TAN KHÓI, thân rã từ chân lên chỉ còn hai mắt, rồi tụ lại.
import { bam, tron } from "../so-sanh-opus-56/net.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { haiCang, soDoHat, tamChan, veHatKhung, xuongHat } from "./xuong-hat.mjs";

const BONG = [0x0c0a14, 0x181424, 0x282238, 0x3e3654, 0x5c5078, 0x8474a4, 0xb4a4d0];
const KHOI = [0x4a3a70, 0x7a62ac, 0xb09ad0, 0xeadcff];
const SO_DO = soDoHat(0.86, 83, {
  than: [15.6, 6.4],
  cang: 1.12,
  dot: 6,
  daiDuoi: 60,
  vuon: 0.6,
  rDuoi: [3.1, 2.7],
  goc: [2.3, -1],
  rChan: 1.25,
  dong: {
    rieng: [
      { x: -1, y: 2, d1: 0.1, cang: haiCang([-2, 1, 0, 0.2]) },
      { x: -1, y: 5, d0: 0.1, d1: -0.1, chan: tamChan(0, 1.4), cang: haiCang([-3, 2, 0, 0.1]) },
      { x: -1, y: 7, d0: 0.16, d1: -0.3, chan: tamChan(0, 2), cang: haiCang([-4, 2, 0, 0.1]) },
      { x: 0, y: 3, nghieng: 0.05, d0: 0.1, d1: 0.5, cang: haiCang([0, -3, 0.4, 0.9]) },
      { x: 1, y: -1, nghieng: 0.08, d0: 0, d1: 0.9, cang: haiCang([1, -5, 0.6, 1]) },
      { x: 0, y: 0, nghieng: 0.02, d1: 0.3, cang: haiCang([0, -1, 0.1, 0.5]) },
    ],
  },
});
/** Phần thân đã rã thành khói theo khung. */
const RA = {
  rieng: [0.22, 0.55, 0.86, 0.62, 0.3, 0.12],
  chet: [0.05, 0.08, 0.12, 0.16, 0.2, 0.24],
  trung: [0.3, 0.2, 0.1],
};
const VE = {
  w: 83,
  h: 58,
  soDo: SO_DO,
  R: BONG,
  BU: [0x2c2440, 0x463a62, 0x6a5a8c, 0x9686b8],
  ngoi: [0x3a2468, 0x7a50c0, 0xc09cff, 0xf6ecff],
  mat: 0xf0e4ff,
  vien: 0x050409,
  tam: 5,
  mauDot: (t) => BONG.map((c, i) => tron(c, KHOI[Math.min(3, i >> 1)], t * 0.55)),
  // kẽ giữa hai tấm giáp hở ra ánh tím: thân rỗng, chỉ có khói bên trong
  trenThan(v, x, k, id) {
    const tat = id === "chet" ? k * 0.15 : 0;
    for (let i = 0; i < 4; i++)
      for (let j = -3; j <= 3; j++) {
        const [a, b] = x.B(-9.6 + i * 6.4 + Math.abs(j) * 0.35, j * 1.3 - 0.6).map(Math.round);
        if (v.dac(a, b))
          v.phu(a, b, j === 0 || j === -1 ? 0xeadcff : 0xb48cff, 0.85 - tat - Math.abs(j) * 0.12);
      }
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    const n = DONG_TAC.find((d) => d.id === id).khung;
    const t = k / n;
    const bong = [];
    for (let y = 0; y < v.h; y++)
      for (let a = 0; a < v.w; a++) if (v.dac(a, y)) bong.push([a, y, v.mau(a, y)]);
    const mat = D(2.4 * x.k, -SO_DO.than[1] * 0.34 * x.len * x.k).map(Math.floor);

    // rã từ dưới lên và từ sau tới: từng mảng khói liền nhau, chừa hai mắt
    const ra = RA[id]?.[k] ?? 0;
    for (const [a, y, c] of bong) {
      if (Math.abs(a - mat[0]) < 4 && Math.abs(y - mat[1]) < 3) continue;
      const song =
        0.5 +
        0.27 * Math.sin(a * 0.52 + y * 0.31 + bam(y >> 2, 3) * 2) +
        0.23 * Math.sin(y * 0.83 - a * 0.23);
      const nang = 0.62 + (y / SO_DO.dat) * 0.3 + (1 - a / v.w) * 0.24;
      if (song < ra * nang) v.s.set(a, y, tron(c, KHOI[1], 0.72), 165);
    }
    // tàn ảnh kéo sau: đúng dáng của khung này, mờ dần
    const in1 = (dx, dy, mau, dam, thua) => {
      for (const [a, y, c] of bong) {
        const [i, j] = [a + dx, y + dy];
        if (i < 1 || j < 1 || i > v.w - 2 || j > SO_DO.dat || v.s.alpha(i, j)) continue;
        if (thua && (i + j) % 2) continue;
        v.s.set(i, j, tron(c, mau, 0.6), Math.round(dam * 255));
      }
    };
    const keo = id === "chay" ? 4 : id === "danh" ? [2, 3, 6, 5, 3, 2][k] : 2;
    if (p.lat < 0.3) {
      in1(-keo, 0, KHOI[1], 0.42);
      in1(-keo * 2, 0, KHOI[0], 0.3, true);
    }
    // cụm khói tròn nhỏ
    const khoi = (cx, cy, r, dam) => {
      for (let j = Math.floor(cy - r); j <= cy + r; j++)
        for (let i = Math.floor(cx - r); i <= cx + r; i++) {
          if (Math.hypot(i - cx, j - cy) > r || i < 1 || j < 1 || i > v.w - 2 || j > SO_DO.dat)
            continue;
          v.phu(i, j, j < cy - r * 0.2 ? KHOI[2] : KHOI[1], v.dac(i, j) ? dam * 0.4 : dam);
        }
    };
    // chót đuôi nhỏ giọt khói: hai giọt lệch nửa chu kì, to ra khi rơi
    const [a, b] = x.kim;
    if (id !== "chet")
      for (const q of [0, 0.5]) {
        const u = (t + q) % 1;
        khoi(a - u * 3, b + 2 + u * u * 15, 0.9 + u * 1.3, 0.8 - u * 0.5);
      }
    if (id === "rieng" || (id === "chet" && k > 1)) {
      // khói là là mặt đất, dày theo phần thân đã rã
      for (let i = 0; i < 16; i++) {
        const g = bam(i, 41) * 2 - 1;
        const len = bam(i, 42) * ra * (id === "chet" ? 9 : 22);
        khoi(
          x.tam[0] + g * (16 + ra * 16),
          SO_DO.dat - 1.5 - len,
          1.2 + bam(i, 43) * 2.4,
          ra * 0.75,
        );
      }
    }
    // hai mắt là thứ cuối cùng còn lại giữa đám khói
    if (id === "rieng" && k > 0 && k < 4)
      for (const [i, j, c] of [
        [0, 0, 0xffffff],
        [1, 0, 0xffffff],
        [0, -1, KHOI[3]],
        [1, -1, KHOI[3]],
        [-1, 0, 0xb48cff],
        [2, 0, 0xb48cff],
      ])
        v.px(mat[0] + i, mat[1] + j, c);
    if (id === "danh" && k === 3)
      for (let i = 0; i < 9; i++)
        khoi(a + (i - 3) * 1.8, b + 2 + bam(i, 51) * 5, 1 + bam(i, 52) * 1.6, 0.7);
  },
};
export const TAN_ANH_HAT = {
  ma: "Q-48",
  // chưa từng có bản tự làm nên tự khai thẻ trang duyệt; `hien-tai.png` cắt một lần từ khung `mon-tan_anh_hat-0` của atlas
  the: {
    doi_tuong: "Tàn Ảnh Hạt",
    nhom: "Q",
    hien_tai: {
      anh: "Q-48/hien-tai.png",
      chu_thich: "đang mượn hình Huyết Vĩ Hạt đổi màu",
      co_goc: [87, 58],
    },
  },
  w: 83,
  h: 58,
  rieng: "Tan khói",
  chu_thich:
    "Tàn Ảnh Hạt 83x58, 39 khung: thở, bò, chạy, gồng rồi lao bổ đuôi, trúng đòn, chết lật ngửa rã khói, tan khói rồi tụ lại; bóng tím gần đen, kẽ giáp rỉ sáng, đuôi nhỏ khói",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
