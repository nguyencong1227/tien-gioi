// Trấn Môn Thạch Tướng (Hàn Giao Lĩnh, #3440), 92x88: tượng thần tướng bằng đá đứng canh cổng một tiên cung đã sập. Cổng không còn, nó vẫn chặn đúng chỗ cổng:
// tay xa ôm luôn CÁNH CỬA đá đinh đồng làm khiên, tay gần cầm chuỳ đá. Giáp đá mẻ, tuyết đọng trên vai và mũ, mạch trận văn lam chạy trong khe giáp (chỉ là nét gãy, không phải chữ).
// Đánh: vung chuỳ qua đầu rồi đập đất. Động tác riêng: CHẶN CỔNG, cắm cánh cửa xuống, bóng cổng xưa bằng ánh lam dựng lên quanh mình.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { giapVai, soDoNga, veVuKhi } from "./giap.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, veNguoi, vetCao } from "./xuong-nguoi.mjs";

const W = 92;
const H = 88;
const DAT = 80;
const PI = Math.PI;
const DA = [0x23282c, 0x3d464a, 0x5c686a, 0x808c8a, 0xa6b0aa, 0xc8cfc6, 0xe6eae2];
const REU = [0x2c4a38, 0x4a7050, 0x7a9c6c];
const TUYET = [0xb4cada, 0xe2eef4, 0xffffff];
const LAM = [0x1c6c94, 0x38b8dc, 0xa8f0ff, 0xffffff];
const DONG = [0x4a3018, 0x946428, 0xdcac50];
const GO = [0x30241e, 0x54392a, 0x7a563c, 0xa07c58];
const NGA = [0, 1, 3, 4, 5, 5];
const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [33, 54],
  than: 1.5,
  dai: 17,
  co: [8.6, 0],
  dui: [12.6, 13],
  tay: [10.6, 11],
  chanX: [28, 40],
  tayV: [
    [-2, 17],
    [16, 9],
  ],
  r: { hong: 8, bung: 9.4, vai: 9, so: 6, tay: 3.7, chan: 4.6 },
  saiDi: 11,
  saiChay: 17,
  truDi: 0.66,
  truChay: 0.52,
  nhac: 4,
  ngua: true,
  dong: {
    di: (k, t) => ({
      tay: haiTay([-2 + 2 * Math.cos(t * 2 * PI), 17], [16, 9 + Math.sin(t * 4 * PI)]),
      vk: -2.6 + 0.06 * Math.sin(t * 2 * PI),
    }),
    chay: (k, t) => ({
      than: -0.24,
      dau: 0.14,
      tay: haiTay([-3 + 3 * Math.cos(t * 2 * PI), 17], [18, 7]),
      vk: -2.5 + 0.12 * Math.sin(t * 2 * PI),
    }),
    danh: (k) =>
      [
        { x: -0.6, y: 1, than: 0.04, tay: haiTay([-4, 14], [16, 9]), vk: -2.5 },
        { x: -2.4, y: 2, than: 0.16, dau: 0.1, tay: haiTay([-8, -8], [17, 6]), vk: -2.2 },
        { x: -2, y: -0.6, than: 0.22, dau: 0.2, ham: 0.8, tay: haiTay([-3, -18], [17, 4]), vk: -2 },
        {
          x: 4,
          y: 4,
          than: -0.42,
          dau: 0.1,
          ham: 1,
          chan: haiChan([-3, 6]),
          tay: haiTay([16, 15], [13, 12]),
          vk: 0.86,
          dap: 1,
        },
        {
          x: 4,
          y: 4.8,
          than: -0.46,
          dau: 0.06,
          ham: 0.4,
          chan: haiChan([-3, 6]),
          tay: haiTay([15, 16], [13, 13]),
          vk: 0.84,
          dap: 2,
        },
        { x: 1, y: 1.6, than: -0.12, tay: haiTay([8, 15], [15, 10]), vk: 0.5 },
      ][k],
    trung: (k) =>
      [
        { x: -2, than: 0.24, dau: 0.3, ham: 0.6, mat: 0, tay: haiTay([-5, 14], [17, 2]), vk: 2.7 },
        { x: -2.6, y: 2, than: 0.1, dau: -0.2, mat: 0, tay: haiTay([-5, 16], [16, 7]), vk: 2.9 },
        { x: -1, y: 1, than: 0.02, tay: haiTay([-1, 16], [16, 8]), vk: -2.5 },
      ][k],
    rieng: (k) => {
      const n = [0.2, 0.6, 1, 1, 1, 0.4][k];
      return {
        y: 1 + 2.4 * n,
        than: -0.06 * n,
        chan: haiChan([-4 * n, 4 * n]),
        tay: haiTay([-2 - n, 17 - n], [18, 9 + 3 * n]),
        vk: -2.6 + 0.1 * n,
        cong: k,
      };
    },
  },
};

/** Cánh cửa đá: tâm (cx, cy), nửa rộng 7,5, nửa cao 17, nghiêng `goc`; ba hàng đinh đồng và vòng gõ mặt thú. */
function veCua(v, [cx, cy], goc, sang, dap = 1) {
  const [c, s] = [Math.cos(goc), Math.sin(goc)];
  lop(v, (t) => {
    for (let y = -26; y <= 26; y++)
      for (let x = -26; x <= 26; x++) {
        const [a, b] = [(x * c + y * s) / dap, y * c - x * s];
        const [m, n] = [Math.round(cx + x), Math.round(cy + y)];
        if (Math.abs(a) > 7.6 || Math.abs(b) > 17 || m < 2 || n < 2 || m > W - 3 || n > DAT)
          continue;
        // góc trên vỡ mất một mảng
        if (b < -12 + a * 0.8 + bam(Math.round(a), 3) * 2 - 3) continue;
        const mep = Math.abs(a) > 6 || Math.abs(b) > 15.2;
        let mau = tong(DA, mep ? 0.8 - (a > 0 ? 0.24 : 0) : 0.52 - a * 0.012);
        if (!mep) {
          const [u, w] = [
            Math.abs(Math.abs(a) - 3.2),
            Math.abs(((((b + 40) % 6.4) + 6.4) % 6.4) - 3.2),
          ];
          const d = Math.hypot(u, w);
          if (d < 1.5 && Math.abs(b) > 4.4) mau = DONG[d < 0.8 ? 2 : 1];
          else if (Math.abs(a) < 0.5) mau = DA[1];
          const r = Math.hypot(a, b + 1.5);
          const vong = Math.hypot(a, b - 1.4);
          if (r < 2.9) mau = DONG[r < 1.8 ? 2 : 1];
          else if (vong < 4.4) mau = vong > 3.2 ? DONG[2] : DA[1];
          if (sang && Math.abs(b) < 14 && Math.abs(Math.abs(a) - 5.4) < 0.5)
            mau = LAM[sang > 0.8 ? 2 : 1];
        }
        if (bam(Math.round(a / 2), Math.round(b / 2), 9) > 0.93 && b > 2) mau = REU[1];
        t.px(m, n, mau);
      }
  });
}
const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: DA,
  D: DA.slice(0, 6),
  quan: DA,
  giay: DA.slice(0, 5),
  vay: { toi: 0.12, r: [8.4, 6.4], gau: DONG },
  loe: 1.1,
  cheMat: true,
  mat: LAM[2],
  vien: 0x0e1216,
  mauThan(u, w, s, x) {
    // giáp ngực: hai phiến lớn, thắt lưng đồng mặt thú, mạch lam trong khe
    const sang = x.p.sang ?? 0.6;
    if (u < -5.6 && u > -8.6) return Math.hypot(u + 7, w - 3) < 2.2 ? DONG[2] : DONG[1];
    const khe = Math.abs(w - 1.6 - Math.sign(u - 2) * 1.2) < 0.7 && u > -5;
    const ngang = Math.abs(u - 2 - Math.abs(w - 2) * 0.22) < 0.7;
    if (khe || ngang) return sang > 0.1 ? LAM[sang > 0.8 ? 2 : 1] : DA[0];
    if (bam(Math.round(u / 2), Math.round(w / 2), 4) > 0.9) return tong(DA, s * 0.6); // vết mẻ
    if (u < 0 && w < -3 && bam(Math.round(u / 1.6), Math.round(w / 1.6)) > 0.5) return tong(REU, s);
    return tong(DA, s * 0.86 + (u > 2 ? 0.08 : 0));
  },
  sauLung(v, x, k, id) {
    const chet = id === "chet" ? k : 0;
    if (chet > 1) return;
    const g = x.chan[2].ban;
    const ha = x.p.cong != null || x.p.dap;
    const cy = ha ? DAT - 17 : Math.min(DAT - 17.4, g[1] + 2);
    const cx = Math.min(W - 10.5, g[0] + 4);
    veCua(
      v,
      [cx, cy],
      id === "chay" ? 0.1 : id === "trung" ? 0.12 - k * 0.05 : 0,
      x.p.cong ? 1 : 0,
    );
  },
  trenThan(v, x, k, id) {
    // giáp che đùi: hai phiến đá rủ trước hông
    if (id === "chet" && k > 1) return;
    for (const [d, w] of [
      [-4.6, 4],
      [4, 4.4],
    ])
      lop(v, (t) => {
        for (let b = 0; b <= 12; b++)
          for (let a = -w; a <= w; a++) {
            const [m, n] = [Math.round(x.hong[0] + d + a), Math.round(x.hong[1] + 1 + b)];
            if (n > DAT || (b > 10 && Math.abs(a) > w - 2)) continue;
            t.px(
              m,
              n,
              b > 9.4
                ? DONG[1]
                : Math.abs(a) > w - 1
                  ? DA[2]
                  : tong(DA, 0.76 - a * 0.05 - b * 0.02),
            );
          }
      });
  },
  trenDau(v, x, D, r) {
    const ha = x.p.ham * 2;
    // hàm vuông có râu đá, mũ trụ ốp má, chóp mũ và hai cánh phượng
    lop(v, (t) =>
      t.khoi(
        [[...D(1.6, 3 + ha), 4.2, ...D(2.6, 6 + ha), 2.6]],
        (a, b, s) => tong(DA, s * 0.7 - (Math.round(a) % 2 ? 0.14 : 0)),
        { dinh: 0.4, day: 3 },
      ),
    );
    lop(v, (t) =>
      t.khoi(
        [
          [...D(-0.8, -2.4), r * 0.98],
          [...D(-3, 1.6), 3.6],
          [...D(-0.6, -6.4), 2.4, ...D(-0.6, -9.6), 1],
        ],
        (a, b, s) => tong(DA, s * 0.92 + 0.04),
        { dinh: 0.6, day: 3.6 },
      ),
    );
    for (let i = -5; i <= 6; i += 0.5)
      for (const j of [0, 1]) v.px(...D(i, -2.6 + j).map(Math.floor), DONG[j ? 1 : 2]);
    for (let i = 0; i < 4; i++) {
      const [g, h] = [D(-2.6, -2 - i * 0.6), D(-7.6 - i * 0.7, -4 - i * 2.4)];
      if (Math.min(h[0], h[1]) > 3 && Math.max(g[1], h[1]) < DAT)
        for (const e of [0, 1])
          v.net(
            [
              [g[0], g[1] + e],
              [h[0], h[1] + e],
            ],
            DA[e ? 2 : 5],
          );
    }
  },
  cam(v, x, k, id) {
    const chet = id === "chet" ? k : 0;
    const vai = id === "chet" ? [-1.4, -1, -0.6, 0, 0, 0][k] : (x.p.vk ?? -2.6);
    // giáp vai đá có tuyết đọng
    giapVai(v, x, DA, 6.4, DONG[1], DAT);
    if (chet < 3)
      v.khoi(
        [
          [
            x.chan[0].goc[0] - 3.4,
            x.chan[0].goc[1] - 4.8,
            1.8,
            x.chan[0].goc[0] + 0.4,
            x.chan[0].goc[1] - 5.8,
            1.7,
          ],
        ],
        (a, b, s) => tong(TUYET, s + 0.2),
        { dinh: 0.4, day: 2 },
      );
    const g = chet > 2 ? [57, DAT - 5] : x.chan[0].ban;
    // chuỳ: cán gỗ bọc đồng, đầu đá tám cạnh có đai lam
    lop(v, (t) =>
      veVuKhi(t, g, vai, 7, 21, 6.4, DAT, (i, j) => {
        const q = i - 12;
        if (q > 0) {
          const n = Math.min(6.2, 3.4 + q * 0.9, (9.4 - q) * 1.4 + 1.6);
          if (Math.abs(j) > n) return null;
          if (Math.abs(q - 4.6) < 0.7) return chet > 3 ? DA[1] : LAM[2];
          return tong(DA, 0.56 - j * 0.07 - (Math.abs(Math.abs(j) - 2.4) < 0.4 ? 0.2 : 0));
        }
        if (i > 9.6) return Math.abs(j) < 2.4 ? DONG[j < 0 ? 2 : 1] : null;
        return Math.abs(j) < 1.4 ? GO[j < -0.4 ? 3 : j < 0.6 ? 2 : 0] : null;
      }),
    );
    if (chet < 3) v.khoi([[...g, 3.6]], (a, b, s) => tong(DA, s * 0.9), { dinh: 0.4, day: 2.4 });
    if (chet > 1)
      veCua(
        v,
        [70 + chet, [0, 0, DAT - 14, DAT - 6, DAT - 4, DAT - 4][k]],
        [0, 0, 0.5, 1.2, 1.5, 1.52][k],
        0,
        [1, 1, 1, 0.7, 0.55, 0.55][k],
      );
  },
  sau(v, x, D, k, id) {
    const n = soKhung(id);
    const t = k / n;
    const { p } = x;
    const chet = id === "chet" ? k : 0;
    // khe mắt lam dưới vành mũ
    for (const e of [1, 4])
      for (const i of [0, 1, 2]) {
        const [a, b] = D(e + i * 0.8, 0.2).map(Math.floor);
        if (b <= DAT) v.px(a, b, p.mat && chet === 0 ? LAM[i === 1 ? 3 : 1] : DA[0]);
      }
    if (p.dap) {
      if (p.dap === 1) vetCao(v, [40, 46], 34, -1.5, 0.5, [LAM[1], LAM[3]], 4.4);
      // đất nứt, đá tảng bật lên quanh chỗ chuỳ chạm
      for (let i = 0; i < 11; i++) {
        const q = p.dap === 1 ? 0.55 : 1;
        const [a, b] = [
          58 + (i - 4) * 4.4 * (0.7 + q * 0.4),
          DAT - Math.sin((0.25 + bam(i, 2) * 0.5) * PI) * 15 * q * bam(i, 7) - 1,
        ];
        const r = 1 + bam(i, 3) * 1.8;
        if (a < W - 5 && a > 4)
          v.khoi([[a, Math.min(b, DAT - r), r]], (m, y, s) => tong(DA, s), { dinh: 0.3, day: 2 });
      }
      for (let i = 0; i < 26; i++) {
        const a = 40 + i * 1.9;
        const b = DAT + ((i * 7) % 3) - 1;
        if (a < W - 3 && !v.dac(Math.round(a), b)) v.phu(a, b, i % 3 ? DA[0] : LAM[1], 0.9);
      }
    }
    if (p.cong != null) veCong(v, p.cong);
    if (id === "di" || id === "chay" || id === "trung")
      for (let i = 0; i < 7; i++) {
        // bụi đá và tuyết rơi theo mỗi bước nặng
        const q = (t * 2 + i / 7) % 1;
        const [a, b] = [x.vai[0] - 9 + i * 3 - q * 2, x.vai[1] + 4 + q * 34];
        if (b < DAT) v.phu(a, b, i % 2 ? TUYET[1] : DA[4], 0.9 - q * 0.4);
      }
    if (chet > 1)
      // giáp vỡ rơi thành đá vụn
      for (let i = 0; i < 5 + chet * 3; i++) {
        const r = 1 + bam(i, 6) * (chet > 3 ? 2.2 : 1.4);
        const a = 8 + bam(i, 8) * 72;
        const b = chet === 2 ? DAT - r - bam(i, 9) * 22 : DAT - r + 0.6;
        v.khoi([[a, b, r]], (m, y, s) => tong(DA, s * 0.9), { dinh: 0.3, day: 2 });
      }
    if (chet > 2)
      for (let i = 0; i < 9; i++)
        v.phu(
          14 + i * 6,
          62 - (chet - 3) * 11 - bam(i, 5) * 10,
          LAM[1 + (i & 1)],
          0.9 - (chet - 3) * 0.22,
        );
  },
};
/** Bóng cổng xưa: hai trụ và mái cong bằng ánh lam, dựng dần (khung 0-2), rực (3), tan (4-5). Vẽ SAU thân: chỉ phủ chỗ trống. */
function veCong(v, k) {
  const [cao, mo] = [
    [0.25, 0.5],
    [0.7, 0.7],
    [1, 0.85],
    [1, 1],
    [1, 0.7],
    [1, 0.32],
  ][k];
  const phu = (a, b, c, m) => {
    if (a > 1 && a < W - 2 && b > 1 && b <= DAT && !v.dac(Math.round(a), Math.round(b)))
      v.phu(a, b, c, m * mo);
  };
  const dinh = DAT - 62 * cao;
  for (const x0 of [8, 82])
    for (let y = DAT; y > dinh; y--)
      for (let i = -3; i <= 3; i++)
        phu(
          x0 + i,
          y,
          Math.abs(i) === 3 ? LAM[2] : y % 9 === 0 ? LAM[1] : LAM[0],
          Math.abs(i) === 3 ? 1 : 0.5,
        );
  if (cao === 1) {
    for (let a = 1; a < W - 1; a++) {
      const cong = ((a - 45) / 45) ** 4 * 7; // đầu mái hếch lên
      for (let j = 0; j < 6; j++)
        phu(
          a,
          15 - cong + j,
          j === 0 ? LAM[3] : j === 5 ? LAM[2] : a % 4 ? LAM[0] : LAM[1],
          j === 0 || j === 5 ? 1 : 0.6,
        );
      if (a > 8 && a < 82) for (const y of [23, 26]) phu(a, y, LAM[1], 0.8);
    }
    if (k === 3)
      for (let a = 13; a < 78; a++)
        for (let y = 28; y < DAT; y++)
          if ((a * 2 + y) % 11 === 0) phu(a, y, tron(LAM[1], LAM[2], bam(a, y)), 0.55);
  }
}
const sdK = (id, k) => soDoNga(SO_DO, id, k, NGA);
export const TRAN_MON_THACH_TUONG = {
  ma: "Q-84",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Trấn Môn Thạch Tướng", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Chặn cổng",
  chu_thich:
    "Trấn Môn Thạch Tướng 92x88, 39 khung: tượng đá mũ cánh, cánh cửa đá làm khiên, chuỳ đá; bước nặng rơi bụi, vung chuỳ đập đất, chết vỡ thành đá vụn, cắm cửa dựng bóng cổng xưa",
  ngay: "2026-12-29",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, sdK(id, k)),
  ve: (id, k) => veNguoi({ ...VE, soDo: sdK(id, k) }, id, k),
};
