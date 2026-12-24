// Cửu Tiết Hạt (Q-35), 106x75, bảy động tác. Bọ cạp vàng đồng, đuôi CHÍN ĐỐT cong rất cao, mỗi đốt có vành sáng.
// Động tác riêng: CỬU TIẾT TIÊN, chín đốt lần lượt rực lên rồi đuôi quất như roi, để lại vệt cong.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { haiCang, soDoHat, veHatKhung, xuongHat } from "./xuong-hat.mjs";

const VANG = [0x2c1c0a, 0x543a14, 0x806020, 0xac8834, 0xd2b050, 0xf0d680, 0xfff6c8];
const SO_DO = soDoHat(1.1, 106, {
  ty: 47,
  than: [17.6, 8],
  cang: 1.05,
  dot: 9,
  vuon: 0.5,
  daiDuoi: 73,
  rDuoi: [4.2, 2.7],
  goc: [2.1, -1],
  dong: {
    rieng: [
      { x: -2, y: 2, d0: 0.2, d1: 0.4, cang: haiCang([-3, -1, 0.3, 0.3]) },
      { x: -3, y: 2.6, d0: 0.4, d1: 1.2, cang: haiCang([-4, -1, 0.4, 0.2]) },
      { x: -1, y: 0, nghieng: 0.05, d0: 0, d1: 1.1, cang: haiCang([-1, -3, 0.4, 0.8]) },
      { x: 3, y: 0, nghieng: -0.03, d0: -0.75, d1: 0.7, cang: haiCang([0, 0, 0, 0.9]) },
      { x: 3.4, y: 1.4, nghieng: -0.06, d0: -0.8, d1: 0.05, cang: haiCang([0, 2, -0.2, 0.5]) },
      { x: 1, y: 0.6, d0: -0.2, d1: 0, cang: haiCang([0, 0]) },
    ],
  },
});
const VE = {
  w: 106,
  h: 75,
  soDo: SO_DO,
  R: VANG,
  BU: [0x7c5c2c, 0xb08c4c, 0xdcc084, 0xfae8b8],
  ngoi: [0x30180a, 0x7c4414, 0xd08a2c, 0xffe08c],
  mat: 0xfff0a0,
  vien: 0x140c06,
  tam: 7,
  // hoa văn: gờ đồng dọc sống lưng
  mauVo(u, w, s) {
    return tong(
      this.R,
      s * 0.9 + (Math.abs(w + 0.35) < 0.09 ? -0.22 : 0.02) + (Math.abs(w + 0.5) < 0.07 ? 0.16 : 0),
    );
  },
  sauDuoi(v, x, k, id) {
    // vành sáng ở mỗi khớp; lúc vận roi thì các đốt rực dần từ gốc lên chót
    const ruc = id === "rieng" ? [3, 7, 9, 9, 9, 4][k] : 0;
    for (let i = 1; i < SO_DO.dot; i++) {
      const [a, b] = x.duoi[i];
      const h = (x.huong[i - 1] + x.huong[i]) / 2;
      const r = x.rDuoi(i);
      for (let d = -r + 0.5; d <= r - 0.5; d += 0.5) {
        const [m, n] = [a + Math.sin(h) * d, b + Math.cos(h) * d];
        if (v.dac(Math.floor(m), Math.floor(n)))
          v.px(
            Math.floor(m),
            Math.floor(n),
            i <= ruc ? 0xffffe0 : tron(0xffe89c, 0xb08030, (d + r) / (2 * r)),
          );
      }
      if (i <= ruc)
        for (let q = 0; q < 6.28; q += 0.5)
          v.phu(a + Math.cos(q) * (r - 1), b + Math.sin(q) * (r - 1), 0xffe070, 0.35);
    }
  },
  sau(v, x, D, k, id) {
    // bụi cát cuộn dưới chân khi đi, chạy
    if (id === "di" || id === "chay") {
      const n = id === "chay" ? 12 : 5;
      for (let i = 0; i < n; i++) {
        const a = x.tam[0] - 24 - bam(i, k, 1) * (id === "chay" ? 18 : 10);
        const b = SO_DO.dat - bam(i, k, 2) * (id === "chay" ? 7 : 3);
        if (a > 1) v.phu(a, b, 0xf0dca4, 0.8);
        if (a > 1) v.phu(a + 1, b, 0xd8bc80, 0.5);
      }
    }
    if (id === "rieng" && (k === 3 || k === 4)) {
      // vệt roi: ba cung mảnh sau chót đuôi, tâm ở gốc đuôi
      const [a, b] = x.duoi[0];
      const [m, n] = x.kim;
      const r0 = Math.hypot(m - a, n - b);
      const g0 = Math.atan2(b - n, m - a);
      for (const [d, l] of [
        [0, 1],
        [-1, 0.8],
        [-5, 0.75],
        [-6, 0.5],
        [-10, 0.5],
      ])
        for (let q = 0.05; q < l; q += 0.018) {
          const [e, f] = [a + Math.cos(g0 + q) * (r0 + d), b - Math.sin(g0 + q) * (r0 + d)];
          if (e > 1 && e < v.w - 2 && f > 1 && !v.dac(Math.round(e), Math.round(f)))
            v.phu(e, f, 0xfff0b0, (k === 4 ? 0.6 : 1) * (1 - (q / l) ** 2));
        }
    }
  },
};
export const CUU_TIET_HAT = {
  ma: "Q-35",
  w: 106,
  h: 75,
  rieng: "Cửu tiết tiên",
  chu_thich:
    "Cửu Tiết Hạt 106x75, 39 khung: thở, bò, chạy tung bụi, càng chộp rồi đuôi chích, trúng đòn, chết lật ngửa, chín đốt rực sáng rồi quất như roi; bọ cạp vàng đồng, đuôi chín đốt",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
