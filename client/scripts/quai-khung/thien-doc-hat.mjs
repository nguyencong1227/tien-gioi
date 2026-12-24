// Thiên Độc Hạt (Q-36), 88x63, bảy động tác. Thân tím, ba TÚI ĐỘC phát sáng trên lưng phập phồng theo nhịp thở, ngòi nhỏ giọt độc.
// Động tác riêng: SƯƠNG ĐỘC, túi căng hết cỡ rồi xẹp, sương tím cuộn ra quanh mình.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { haiCang, lopNho, soDoHat, tamChan, veHatKhung, xuongHat } from "./xuong-hat.mjs";

const TIM = [0x1a1028, 0x302044, 0x4c3666, 0x6a5088, 0x8c70ac, 0xb298cc, 0xdcccec];
const DOC = [0x5c1c8c, 0x9c40dc, 0xd088ff, 0xf8e4ff];
const SO_DO = soDoHat(0.92, 88, {
  than: [17, 8.2],
  cang: 0.95,
  rDuoi: [4, 3.2],
  dong: {
    rieng: [
      { x: -1, y: 1, d1: 0.2, cang: haiCang([-2, 0, 0.1, 0.3]) },
      {
        x: -1.6,
        y: 2,
        d0: 0.15,
        d1: 0.5,
        mat: 0,
        chan: tamChan(0, 1.2),
        cang: haiCang([-3, 1, 0, 0.1]),
      },
      {
        x: -1.6,
        y: 2.4,
        d0: 0.2,
        d1: 0.7,
        mat: 0,
        chan: tamChan(0, 1.6),
        cang: haiCang([-3, 1, 0, 0.1]),
      },
      { x: 0, y: -1, nghieng: 0.06, d0: 0.1, d1: 0.9, cang: haiCang([0, -4, 0.5, 1]) },
      { x: 0, y: -0.4, nghieng: 0.04, d0: 0.08, d1: 0.7, cang: haiCang([0, -3, 0.4, 0.8]) },
      { x: 0, y: 0.4, d1: 0.2, cang: haiCang([0, -1, 0.1, 0.5]) },
    ],
  },
});
const cang = (id, k) => {
  if (id === "tho") return 1 + 0.16 * Math.sin((k / 4) * 2 * Math.PI);
  if (id === "rieng") return [1.1, 1.35, 1.6, 0.75, 0.7, 0.85][k];
  if (id === "chet") return [1.1, 0.95, 0.8, 0.65, 0.55, 0.5][k];
  return id === "trung" ? 0.85 : 1;
};
const VE = {
  w: 88,
  h: 63,
  soDo: SO_DO,
  R: TIM,
  BU: [0x6c5888, 0x9c88b8, 0xc8b8dc, 0xece4f6],
  ngoi: [0x3c1060, 0x7c30b8, 0xc878ff, 0xf4d8ff],
  mat: 0xffa0ff,
  vien: 0x0c0814,
  mauDot: (t) =>
    TIM.map((c, i) =>
      tron(
        c,
        [0x3c1060, 0x5c2090, 0x8038bc, 0xa458dc, 0xc484f4, 0xe0b4ff, 0xf8e8ff][i],
        Math.max(0, t - 0.45) * 1.3,
      ),
    ),
  trenThan(v, x, k, id) {
    const c = cang(id, k);
    const tat = id === "chet" ? k * 0.12 : 0;
    // ngửa thì túi bẹp dưới lưng, không thấy
    if (x.p.lat > 0.6) return;
    for (const [u, r] of [
      [-9.4, 2.9],
      [-1.6, 3.5],
      [6.2, 2.8],
    ])
      lopNho(
        v,
        [[...x.B(u, (-6.6 - c) * x.len), r * c * x.k]],
        (a, b, s) => tong(DOC, s * 1.02 - tat),
        { dam: 0.7, toi: 0x2c0c48, day: 4 },
      );
  },
  sau(v, x, D, k, id) {
    const n = DONG_TAC.find((d) => d.id === id).khung;
    const t = (k % n) / n;
    const [a, b] = x.kim;
    if (id !== "chet") {
      // giọt độc nhỏ từ ngòi
      const y = b + 1.6 + t * t * 15;
      if (y < SO_DO.dat) {
        v.px(a, y, DOC[2]);
        v.px(a, y + 1, DOC[1]);
      }
    }
    const suong = (cx, cy, rx, ry, so, dam, hat) => {
      for (let i = 0; i < so; i++) {
        const g = bam(i, hat, 1) * 6.283;
        const q = Math.sqrt(bam(i, hat, 2));
        const [m, y] = [cx + Math.cos(g) * rx * q, Math.min(SO_DO.dat, cy + Math.sin(g) * ry * q)];
        const r = 1.2 + bam(i, hat, 3) * 2.2;
        for (let j = Math.floor(-r); j <= r; j++)
          for (let e = Math.floor(-r); e <= r; e++) {
            const [c, f] = [Math.round(m + e), Math.round(y + j)];
            if (Math.hypot(e, j) > r || c < 1 || f < 1 || c > v.w - 2 || f > SO_DO.dat) continue;
            v.phu(c, f, j < 0 ? 0xe0b0ff : 0xa860dc, v.dac(c, f) ? dam * 0.35 : dam);
          }
      }
    };
    if (id === "rieng" && k > 2) {
      const lan = [0, 0, 0, 15, 26, 32][k];
      suong(x.tam[0] + 6, 48, lan, 9 + (k - 3) * 3, 26, [0, 0, 0, 0.75, 0.55, 0.3][k], k);
    } else if (id === "danh" && k === 3) suong(a, b, 7, 5, 7, 0.65, 3);
    else if (id === "chet" && k > 2)
      suong(x.tam[0], SO_DO.dat - 3, 24, 4, 12, 0.5 - (k - 3) * 0.12, k);
    else if (id !== "trung") {
      // hơi độc mỏng quanh miệng
      const [m, y] = D(7 * x.k, 2 * x.k);
      for (let i = 0; i < 4; i++)
        v.phu(m + 2 + i * 1.6, y - 2 + Math.sin(t * 6.283 + i * 1.6) * 2.4, 0xd8a0ff, 0.6);
    }
  },
};
export const THIEN_DOC_HAT = {
  ma: "Q-36",
  w: 88,
  h: 63,
  rieng: "Sương độc",
  chu_thich:
    "Thiên Độc Hạt 88x63, 39 khung: thở túi độc phập phồng, bò, chạy, càng chộp rồi đuôi chích, trúng đòn, chết lật ngửa, căng túi phun sương độc; thân tím, ngòi nhỏ giọt độc",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
