// Tử Sa Hạt Vương (T-13), 125x88: TRÙM nhỏ canh cổng U Hồn Điện. Bọ cạp chúa thân dày, vỏ khoang tím sẫm / tím nhạt, vương miện gai, cụm tinh thể tử sa mọc trên lưng, đuôi to đốm sáng, ngòi mang giọt độc lớn.
// Đánh: càng chộp rồi đuôi bổ ngòi xuống, độc bắn toé hình nón. Động tác riêng: HOÀNG SA PHONG BẠO, cát tím vàng cuốn thành lốc quanh mình, siết lại rồi nổ tung.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { gai } from "./trum-thu.mjs";
import { haiCang, soDoHat, tamChan, veHatKhung, xuongHat } from "./xuong-hat.mjs";
import { theMoi } from "./xuong-nguoi.mjs";

const W = 125;
const H = 88;
const TIM = [0x0e0618, 0x1e0e30, 0x321a4a, 0x4a2a6a, 0x683e8e, 0x9464b8, 0xd4acec];
const NHAT = [0x2a1444, 0x482468, 0x6a3a92, 0x8a54b4, 0xaa76d0, 0xcca4e8, 0xf4e0ff];
const DOC = [0x6c18a0, 0xb040f0, 0xe08cff, 0xfff0ff];
const DA = [0x4c2478, 0x8c48c8, 0xd498f8, 0xffffff];
const CAT = [0x6c4a5c, 0xa87c70, 0xdcb078, 0xf8e0a8];

const SO_DO = soDoHat(1.3, W, {
  tx: 38,
  ty: 45.6,
  than: [18, 11],
  cang: 1.42,
  dot: 6,
  vuon: 0.55,
  daiDuoi: 64,
  rDuoi: [6, 4.7],
  goc: [2.24, -0.62],
  dui: [12.5, 15.5],
  rChan: 2,
  dong: {
    // thu mình gọi cát -> lốc dâng -> lốc cao -> siết, gồng -> nổ, càng xoè -> yên
    rieng: [
      { x: -1, y: 2, d1: 0.1, cang: haiCang([-3, 1, 0, 0.1]), chan: tamChan(0, 0.8) },
      { x: -1, y: 3, d0: 0.1, d1: 0.3, cang: haiCang([-4, 0, 0.3, 0.1]), chan: tamChan(0, 1.2) },
      { x: -1, y: 2, d0: 0.16, d1: 0.5, cang: haiCang([-3, -3, 0.6, 0.6]), chan: tamChan(0, 1.4) },
      { x: -1, y: 4, d0: 0.2, d1: 0.1, cang: haiCang([-5, 1, 0.5, 0]), chan: tamChan(0, 1.4) },
      { x: 0, y: -2, nghieng: 0.08, d0: 0, d1: 0.9, cang: haiCang([1, -5, 0.6, 1]) },
      { x: 0, y: 0.6, d1: 0.2, cang: haiCang([0, -1, 0.1, 0.6]) },
    ],
  },
});
const DAT = SO_DO.dat;

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: TIM,
  BU: [0x6c5078, 0xa084ac, 0xd0b8d4, 0xf4e8f4],
  ngoi: DOC,
  mat: 0xff9cff,
  vien: 0x0a0412,
  tam: 6,
  mauDot: (t) => TIM.map((c, i) => tron(c, NHAT[i], Math.max(0, t - 0.5) * 0.7)),
  // khoang sẫm / nhạt xen kẽ, mép dưới mỗi tấm có gờ sáng
  mauVo: (u, w, s, i) =>
    tong(i % 2 ? NHAT : TIM, s * 0.92 + (w > 0.24 && w < 0.4 ? 0.14 : 0) + (w < -0.75 ? 0.06 : 0)),
  sauDuoi(v, x, k, id) {
    // mỗi đốt một cặp đốm sáng, chạy nhịp từ gốc ra ngòi
    const tat = id === "chet" && k > 2;
    for (let i = 0; i < SO_DO.dot; i++) {
      const [a, b] = [x.duoi[i], x.duoi[i + 1]];
      const g = x.huong[i];
      const r = x.rDuoi(i) * 0.36;
      const m = (a[0] + b[0]) / 2 + 0.6 - Math.sin(g) * r;
      const n = (a[1] + b[1]) / 2 - Math.cos(g) * r;
      const ruc = !tat && (i + k) % 3 === 0;
      for (const [p, q, c] of [
        [0, 0, 3],
        [1, 0, 2],
        [0, 1, 2],
        [1, 1, 1],
        [-1, 0, 1],
        [0, -1, 1],
      ])
        v.px(Math.floor(m + p), Math.floor(n + q), DOC[tat ? 0 : Math.min(3, c + (ruc ? 1 : 0))]);
    }
  },
  trenThan(v, x, k, id) {
    if (x.p.lat > 0.3) return; // ngửa: tinh thể bẹp dưới lưng
    // cụm tinh thể tử sa mọc trên sống lưng, mỗi cụm ba mũi
    const g0 = -Math.PI / 2 - x.p.nghieng;
    const lon = id === "rieng" ? [1, 1.12, 1.25, 1.35, 1, 1][k] : 1;
    for (const [u, l] of [
      [-12.5, 8],
      [-5, 11.5],
      [3, 9.5],
    ])
      for (const [e, m, d] of [
        [-0.62, 0.68, -2],
        [0.5, 0.62, 2],
        [-0.12, 1, 0],
      ])
        gai(v, DAT, x.B(u + d * 0.7, -8.4 + Math.abs(d) * 0.4), g0 + e, l * m * lon * 1.3, 3, DA);
  },
  trenDau(v, x, D) {
    const K = x.k;
    // vương miện năm gai cong ra sau
    const nga = x.p.lat > 0.3;
    if (!nga)
      for (const [a, e, l] of [
        [-6, -2.5, 10],
        [6, -1.0, 7],
        [-3, -2.15, 13],
        [3.4, -1.3, 10],
        [0.4, -1.72, 14.5],
      ])
        gai(v, DAT, D(a * 1.1, -8.4 * K + Math.abs(a) * 0.3), e - x.p.nghieng, l, 2.4, [
          TIM[2],
          NHAT[3],
          NHAT[5],
          0xffffff,
        ]);
    // cụm mắt lớn phát sáng dưới vành gai
    for (const [a, b, r] of [
      [3.4, -3, 1.7],
      [6.6, -1.4, 1.2],
      [0.2, -3.6, 1],
    ])
      for (let q = -2; q <= 2; q++)
        for (let p = -2; p <= 2; p++) {
          const l = Math.hypot(p, q);
          if (l > r + 0.7) continue;
          const [m, n] = D(a * K + p, b * K * x.len + q);
          v.px(
            Math.floor(m),
            Math.floor(n),
            !x.p.mat || l > r ? TIM[0] : l < 0.8 ? 0xffffff : DOC[2],
          );
        }
  },
  cheMat: true,
  sau(v, x, _D, k, id) {
    const t = { tho: 4, di: 8, chay: 6 }[id] ? k / { tho: 4, di: 8, chay: 6 }[id] : 0;
    const [a, b] = x.kim;
    const cham = (m, n, c, d = 0.95, de = true) => {
      if (m < 2 || m > W - 3 || n < 2 || n > DAT || (!de && v.dac(Math.floor(m), Math.floor(n))))
        return;
      v.phu(m, n, c, d);
    };
    /** Vũng độc hình thấu kính sát đất, mép trên bắt sáng. */
    const vung = (tam, rong) => {
      for (let p = -rong; p <= rong; p++) {
        const day = 3.6 * Math.sqrt(1 - (p / rong) ** 2);
        for (let q = 0; q < day; q++)
          cham(
            tam + p,
            DAT + 1.4 - q - 1.4,
            DOC[q > day - 1.2 ? 2 : bam(p >> 1, q, 214) > 0.85 ? 3 : 1],
            0.92,
            false,
          );
      }
    };
    if (["tho", "di", "chay"].includes(id)) {
      // giọt độc nhỏ xuống + cát tím bay sát đất
      const y = b + 2 + t * t * 26;
      cham(a, y, DOC[3]);
      cham(a, y + 1, DOC[2]);
      cham(a + 1, y + 1, DOC[1]);
      for (let i = 0; i < 9; i++) {
        const f = (t + bam(i, 201)) % 1;
        const m = 8 + bam(i, 202) * 80 + f * 24;
        const n = DAT - 1 - Math.sin(f * Math.PI) * (3 + bam(i, 203) * 6);
        cham(m, n, CAT[1 + (i % 3)], 0.85, false);
        cham(m - 1, n, CAT[1], 0.6, false);
      }
    }
    if (id === "danh" && (k === 3 || k === 4)) {
      // ngòi bổ xuống: độc toé hình nón ra trước, vũng độc loang
      const xa = k === 3 ? 0.62 : 1;
      for (let i = 0; i < 46; i++) {
        const g = -0.95 + bam(i, 211) * (k === 3 ? 1.5 : 0.95);
        const l = (6 + bam(i, 212) * 30) * xa;
        const goc = k === 3 ? b : DAT - 2; // khung sau độc đã rơi tới đất rồi mới bắn lên
        const [m, n] = [a + 2 + Math.cos(g) * l, Math.min(DAT, goc + Math.sin(g) * l * 0.8)];
        const r = 0.8 + bam(i, 213) * (k === 3 ? 1.9 : 1.4);
        for (let q = -2; q <= 2; q++)
          for (let p = -2; p <= 2; p++)
            if (Math.hypot(p, q) <= r) cham(m + p, n + q, DOC[p + q < 0 ? 3 : 2 - (i % 2)]);
      }
      vung(a + 8 * xa, 21 * xa);
    }
    if (id === "chet" && k > 2) vung(x.tam[0] + 6, 26 + k * 5); // độc rỉ ra dưới xác
  },
};

/** Lốc cát: các dải cát dày ở đầu, mảnh dần về đuôi, xoắn trên phễu nở dần lên cao; `muc` 0..1 độ cao, `siet` thu hẹp phễu. Nửa trước chỉ là sợi mảnh để không che thân. */
function loc(v, k, muc, siet, truoc) {
  const N = 13;
  for (let i = 0; i < N; i++) {
    const cao = (i / (N - 1)) * 64 * muc;
    const rx = (36 + cao * 0.3) * siet;
    const dai = 2.2 + bam(i, 232) * 1.2;
    const n = Math.ceil(dai * rx);
    for (const nua of [0, Math.PI]) {
      const g0 = i * 1.7 + nua + k * 1.15;
      for (let j = 0; j < n; j++) {
        const g = g0 + (j / n) * dai;
        if (Math.sin(g) >= 0 !== truoc) continue;
        if (truoc && i % 3) continue;
        const f = j / n;
        const day = truoc ? 1 + f : 1 + 4.4 * f * f;
        const m = Math.floor(60 + Math.cos(g) * rx);
        const y = DAT - 3 - cao + Math.sin(g) * (5 + rx * 0.09);
        for (let q = 0; q < day; q++) {
          const b = Math.floor(y + q);
          if (m < 2 || m > W - 3 || b < 2 || b > DAT || (!truoc && v.dac(m, b))) continue;
          const c = i % 4 === 2 ? DOC[q < 1 ? 2 : 1] : CAT[q < 1 ? 3 : q < 2.4 ? 2 : 1];
          v.phu(m, b, c, bam(m, b, 235 + k) > 0.9 ? 0.5 : 0.94);
        }
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    // hạt cát lẫn trong lốc
    const cao = bam(i, 236) * 78 * muc;
    const g = bam(i, 237) * 6.283 + k * 1.2;
    const [m, y] = [60 + Math.cos(g) * (38 + cao * 0.3), DAT - 2 - cao];
    if (!truoc && m > 2 && m < W - 3 && y > 2 && !v.dac(Math.floor(m), Math.floor(y)))
      v.phu(m, y, CAT[2 + (i % 2)], 0.95);
  }
}

function ve(id, k) {
  const s = veHatKhung(VE, id, k);
  if (id !== "rieng") return s;
  const v = new Tranh(W, H);
  v.s = s;
  const muc = [0.16, 0.6, 1, 0.9, 0, 0][k];
  if (muc) {
    const siet = [1, 1, 0.98, 0.8][k];
    loc(v, k, muc, siet, false);
    loc(v, k, muc, siet, true);
  } else {
    // nổ: vành cát hất ra ngoài, tinh thể tím văng theo; khung sau lắng xuống
    const xa = k === 4 ? 1 : 1.22;
    for (let i = 0; i < 420; i++) {
      const g = bam(i, 241) * 6.283;
      const l = (36 + bam(i, 242) ** 0.6 * 25) * xa;
      const [m, y] = [60 + Math.cos(g) * l, 50 + Math.sin(g) * l * 0.78];
      if (m < 2 || m > W - 3 || y < 2 || y > DAT || v.dac(Math.floor(m), Math.floor(y))) continue;
      if (k === 5 && i % 3) continue;
      v.phu(m, y, i % 5 ? CAT[1 + (i % 3)] : DOC[2], 0.9);
      if (k === 4 && i % 2)
        for (const q of [1, 2, 3])
          v.phu(m - Math.cos(g) * q, y - Math.sin(g) * q, CAT[q > 1 ? 1 : 2], 0.8);
    }
    // cụm bụi cuộn sát đất hai bên
    for (let i = 0; i < 16; i++) {
      const ben = i % 2 ? 1 : -1;
      const r = (k === 4 ? 3.4 : 2) + bam(i, 243) * 3.4;
      const [m, y] = [
        60 + ben * (34 + bam(i, 244) * 22),
        DAT - r * 0.6 - bam(i, 245) * (k === 4 ? 9 : 4),
      ];
      for (let q = -6; q <= 6; q++)
        for (let e = -6; e <= 6; e++) {
          const l = Math.hypot(e, q);
          const [c, d] = [Math.floor(m + e), Math.floor(y + q)];
          if (l > r || c < 2 || c > W - 3 || d > DAT || v.dac(c, d)) continue;
          v.phu(c, d, CAT[e + q < -r * 0.6 ? 3 : e + q < r * 0.5 ? 2 : 1], k === 4 ? 0.9 : 0.6);
        }
    }
    if (k === 4)
      for (let i = 0; i < 11; i++) {
        const g = -Math.PI * (i / 10);
        const o = [60 + Math.cos(g) * 47, Math.min(DAT, DAT - 6 + Math.sin(g) * 66)];
        if (!v.dac(Math.floor(o[0]), Math.floor(o[1]))) gai(v, DAT, o, g, 13, 2.8, DA);
      }
  }
  return v.s;
}

export const TU_SA_HAT_VUONG = {
  ma: "T-13",
  the: { ...theMoi("T-13", "Tử Sa Hạt Vương", W, H), nhom: "T" },
  w: W,
  h: H,
  rieng: "Hoàng Sa Phong Bạo",
  chu_thich:
    "Tử Sa Hạt Vương 125x88, 39 khung: thở, bò, chạy, càng chộp rồi bổ ngòi toé độc, trúng đòn, chết lật ngửa, gọi lốc cát quanh mình rồi nổ; vương miện gai, tinh thể tím trên lưng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve,
};
