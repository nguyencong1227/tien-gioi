// Độc Tước (Q-10), 36x36: sẻ độc béo tròn lông lục, túi độc tím phập phồng trước cổ, mào dựng, mắt đỏ.
// Sẻ không bước mà NHẢY cả hai chân. Đánh: ngửa cổ dồn độc lên túi rồi nhổ. Động tác riêng: PHÌNH TÚI ĐỘC, túi căng to bằng cả đầu, hơi độc xì ra quanh mình.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { buocChan } from "./dong-tac.mjs";
import { lopNho } from "./xuong-hat.mjs";
import { chanChim, longRung, soKhungChim, veChim, xuongChim } from "./xuong-chim.mjs";
import { veCau } from "./xuong-nguoi.mjs";

const R = [0x123420, 0x1e5230, 0x327840, 0x54a04e, 0x86c868, 0xc0e890];
const DOC = [0x4a2478, 0x8a4cc4, 0xc48cf0, 0xf0d8ff];
const DAT = 30;
const PI = Math.PI;
/** Nhịp nhảy chụm chân: `t` 0..1, `tru` phần chạm đất. */
const nhay = (t, tru, sai, cao) => {
  const u = ((t % 1) + 1) % 1;
  const bay = u > tru ? Math.sin(((u - tru) / (1 - tru)) * PI) : 0;
  const nen = u < tru ? Math.sin((u / tru) * PI) : 0;
  return { bay, nen, chan: [0, 0.03].map((f) => buocChan(t - f, tru, sai, cao)) };
};
const SO_DO = {
  w: 36,
  dat: DAT,
  than: [15.4, 20.6],
  dai: 3.6,
  goc: 0.24,
  co: [4.6, 0.92],
  dui: [3.6, 4.4],
  chanX: [15.6, 18],
  duoi: [8.4, -0.2],
  mo: 4,
  quap: 0.6,
  maoCao: 6,
  r: { than: 5.8, nguc: 5, co: 3.2, so: 3.9, dui: 2 },
  saiDi: 5,
  saiChay: 8,
  truDi: 0.5,
  truChay: 0.42,
  nhac: 3,
  dong: {
    di: (k, t) => {
      const n = nhay(t, 0.5, 5, 3.4);
      return {
        y: 1 * n.nen - 3.2 * n.bay,
        nghieng: 0.14 * n.bay - 0.06 * n.nen,
        canh: 0.4 * n.bay,
        xoe: 0.4 * n.bay,
        duoi: 0.3 * n.nen,
        vuon: 0,
        co_: 0.06 * n.bay,
        tui: 0.3 * n.nen,
        chan: n.chan,
      };
    },
    chay: (k, t) => {
      const n = nhay(t, 0.42, 8, 4.4);
      return {
        y: 1.2 * n.nen - 4 * n.bay,
        nghieng: -0.2 + 0.24 * n.bay,
        canh: 0.3 + 1.2 * n.bay,
        xoe: 0.7,
        duoi: 0.2 * n.nen,
        vuon: 0.6,
        co_: -0.2,
        dau: 0.2,
        chan: n.chan,
      };
    },
    danh: (k) =>
      [
        { y: 0.6, nghieng: 0.05, co_: 0.1, tui: 0.6, canh: 0.1 },
        {
          x: -1.4,
          y: 1,
          nghieng: 0.24,
          co_: 0.3,
          dau: 0.3,
          tui: 1.3,
          canh: 0.3,
          xoe: 0.4,
          duoi: -0.2,
        },
        {
          x: -1.8,
          y: 0.8,
          nghieng: 0.36,
          co_: 0.36,
          dau: 0.46,
          tui: 1.9,
          canh: 0.5,
          xoe: 0.6,
          duoi: -0.3,
        },
        {
          x: 1,
          y: 1,
          nghieng: -0.3,
          co_: -0.4,
          dau: 0.1,
          vuon: 1.6,
          mo: 1,
          tui: 0.2,
          canh: 0.9,
          xoe: 0.9,
          duoi: 0.4,
          nho: 1,
          chan: chanChim([-1.4, 1]),
        },
        {
          x: 0.8,
          y: 1,
          nghieng: -0.22,
          co_: -0.3,
          dau: 0.06,
          vuon: 1,
          mo: 0.7,
          tui: 0,
          canh: 0.5,
          xoe: 0.6,
          duoi: 0.3,
          nho: 2,
          chan: chanChim([-1.4, 1]),
        },
        { y: 0.6, nghieng: -0.04, tui: 0.2, canh: 0.1, xoe: 0.1 },
      ][k],
    rieng: (k) => {
      const n = [0.5, 1.4, 2.4, 2.7, 1.2, 0.3][k];
      return {
        x: -n * 0.7,
        y: 0.6 - n * 0.2,
        nghieng: 0.06 * n,
        co_: 0.1 * n,
        dau: 0.08 * n,
        mo: k === 3 || k === 4 ? 0.8 : 0,
        tui: n,
        canh: 0.24 * n,
        xoe: 0.3 * n,
        duoi: 0.12 * n,
        hoi: k,
      };
    },
  },
};
const VE = {
  w: 36,
  h: 36,
  soDo: SO_DO,
  R,
  bung: [0x8a9c40, 0xb8cc60, 0xdce894, 0xf6fac8],
  mo: [0xa4501c, 0xf49438],
  mauChan: [0xa4501c, 0xf49438],
  mat: 0xff3c30,
  vien: 0x08180e,
  canh: { n: 5, dai: [7, 12], day: 1.8, buoc: 0.24 },
  trenDau(v, x, D, r) {
    // mào ba chỏm dựng, vạch vàng qua mắt
    for (const [a, l] of [
      [-0.5, 6],
      [0, 5.6],
      [0.5, 3.4],
    ]) {
      const G = D(-r * 0.2 - (a + 0.5) * 1.6, -r * 0.7);
      const h = PI * (0.8 + 0.3 * x.p.nam) + a * 0.5 + x.gocDau;
      lopNho(
        v,
        [
          [
            ...G,
            1.3,
            G[0] + Math.cos(h) * l * (1 - 0.4 * x.p.nam),
            G[1] - Math.sin(h) * l * (1 - 0.4 * x.p.nam),
            0.5,
          ],
        ],
        (p, q, s) => tong(R, s * 0.9),
        { dam: 0.4, day: 1.2, dinh: 0.3 },
      );
    }
  },
  truocVien(v, x, D, k, id) {
    // túi độc ở cổ: phình theo nhịp thở
    const { p } = x;
    const n =
      p.tui ??
      (id === "tho" ? 0.3 + 0.5 * p.tho : id === "chet" ? [1, 0.6, 0.3, 0.1, 0, 0][k] : 0.3);
    const r = 2.3 + n * 1.25;
    const c = D(1.2 + n * 0.5, SO_DO.r.so * 0.8 + r * 0.62);
    c[1] = Math.min(c[1], DAT - r + 0.4);
    lopNho(
      v,
      [[...c, r]],
      (a, b, s) =>
        tong(
          DOC,
          s * 0.92 + (Math.hypot(a - c[0] + r * 0.35, b - c[1] + r * 0.4) < r * 0.26 ? 0.4 : 0),
        ),
      { dam: 0.4, day: 2.6, dinh: 0.3 },
    );
    x.tui = [c, r];
  },
  sau(v, x, D, k, id) {
    const t = k / soKhungChim(id);
    const { p } = x;
    const [c, r] = x.tui;
    // gân sáng trên túi khi căng
    if (r > 3.6)
      for (const g of [0.4, 1.4, 2.4])
        v.px(c[0] + Math.cos(g) * r * 0.6, c[1] + Math.sin(g) * r * 0.6, DOC[0]);
    const mieng = D(SO_DO.r.so + SO_DO.mo * 0.6, 1);
    if (id === "tho" || id === "di") {
      const y = mieng[1] + 1 + t * 8;
      if (y < DAT) for (const d of [0, 1]) v.phu(mieng[0], y - d, DOC[2 - d], 0.9);
    }
    if (p.nho === 1) {
      veCau(v, [30.6, Math.min(24, mieng[1])], 2.6, DOC.slice(1), 3);
      for (let i = 0; i < 5; i++) v.phu(26 + i * 1.6, 25 + ((i * 3) % 4), DOC[2], 0.9);
    }
    if (p.nho === 2) veCau(v, [31.4, 22], 1.9, DOC.slice(1), 5);
    if (p.hoi > 1)
      for (let i = 0; i < 10; i++) {
        // hơi độc cuộn quanh, loang dần theo khung
        const g = (i / 10) * 2 * PI + k * 0.4;
        const R0 = 9 + (p.hoi - 2) * 2.4;
        const [a, b] = [17 + Math.cos(g) * R0 * 1.15, 20 + Math.sin(g) * R0 * 0.8];
        for (let m = -2; m <= 2; m++)
          for (let q = -2; q <= 2; q++)
            if (
              Math.hypot(m, q) < 2.2 &&
              a + m > 1 &&
              a + m < 34 &&
              b + q > 1 &&
              b + q < DAT &&
              !v.dac(Math.round(a + m), Math.round(b + q))
            )
              v.phu(a + m, b + q, DOC[q < 0 ? 2 : 1], 0.62 - (p.hoi - 2) * 0.12);
      }
    if (id === "trung" || (id === "chet" && k > 0))
      longRung(v, x.tam, 5, t, [R[1], R[3], R[5]], DAT, 11);
    if (id === "chet" && k > 2)
      // độc rỉ thành vũng
      for (let a = -3 - (k - 3) * 2; a <= 3 + (k - 3) * 2; a++)
        if (c[0] + a < 34)
          v.phu(c[0] + a, DAT + (Math.abs(a) < 3 ? 1 : 0), DOC[1 + (Math.abs(a) % 2)], 0.85);
  },
};
export const DOC_TUOC = {
  ma: "Q-10",
  w: 36,
  h: 36,
  rieng: "Phình túi độc",
  chu_thich:
    "Độc Tước 36x36, 39 khung: nhảy chụm chân, nhảy vỗ cánh, ngửa cổ dồn độc rồi nhổ, trúng đòn rụng lông, chết sấp độc rỉ, phình túi độc xì hơi; sẻ lục béo tròn, túi tím ở cổ",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongChim(id, k, SO_DO),
  ve: (id, k) => veChim(VE, id, k),
};
