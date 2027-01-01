// Cảnh quan Hàn Giao Lĩnh vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 121 A1, #3426): `docs/canh-quan-cho/han_giao_linh.md`. Chưa có gói bản đồ nên game chưa đọc.
// Chất riêng: đáy biển cổ trồi lên thành núi băng. San hô hoá đá, tảo khổng lồ đông cứng đứng lẫn tùng ngả gió; đá phiến tách lớp như vảy giao.
// Cách làm như `u-hung-linh.mjs`: `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, mọi điểm ảnh đặc hẳn.
import { biaLuat, danCanh, mocNeo } from "../../khu-dan-cu/do-giao.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";
import { phan, phuTuyet, vo } from "./u-hung-linh.mjs";

const { abs, ceil, floor, hypot, min, PI, round, sin } = Math;
const VIEN = 0x0f1620;
const TUYET = [0x86a0b4, 0xb4cad8, 0xd8e6ee, 0xf0f7fa, 0xffffff];
const BANG = [0x2b5f7c, 0x4f94b0, 0x86c4d6, 0xbfe6ee, 0xf2fdff];
const DA = [0x1b2430, 0x2f3c4c, 0x4a5b6e, 0x6b7f92, 0x95a8b6, 0xc4d2da];
const DA_LAM = [0x16283a, 0x26445c, 0x3c6680, 0x5e8ea6, 0x8fb8c8, 0xc6e0e8];
const SAN_HO = [
  [0x33293a, 0x5e4c60, 0x8e7486, 0xbda2a8, 0xe6d4cc],
  [0x272b3e, 0x474e6a, 0x6e7896, 0x9ea8bf, 0xd4dbe6],
];
const TAO = [
  [0x10282c, 0x1e4648, 0x346864, 0x5c9084, 0x9cc4b4],
  [0x1f2420, 0x3a4434, 0x5c6a4a, 0x889468, 0xbcc498],
];
const TUNG = [
  [0x0e1f2a, 0x183846, 0x285664, 0x427c86, 0x78aeb0],
  [0x161e2c, 0x283650, 0x415474, 0x657c9a, 0x9cb2c6],
];
const GO = [0x1b1a22, 0x322f3a, 0x504b55, 0x757078, 0x9f9ba0];
const LIEU = [
  [0x3c6a80, 0x6aa2b6, 0xa2d2de, 0xdcf4f8],
  [0x4c5c84, 0x7e92b8, 0xb4c6de, 0xe6eef8],
];
const CO = [
  [0x4c6470, 0x7c96a0, 0xaec4ca, 0xe2eef0],
  [0x3f5c5c, 0x648680, 0x92b0a2, 0xccdcca],
];

const REU_BANG = [
  [0x24504c, 0x3c7468, 0x5c9884, 0x9cc8b0],
  [0x4a5c64, 0x6e838a, 0x98adb2, 0xd0dee0],
];
const HOA_MUOI = [
  [0x7c94a4, 0xb8ccd8, 0xe6f0f4, 0xffffff],
  [0x8c7486, 0xc8a4b0, 0xecd0d4, 0xfff4ee],
];
const LAU = [
  [0x3c5058, 0x66808a, 0x94acb2, 0xdceaee],
  [0x443c3c, 0x74665e, 0xa49484, 0xe4dccc],
];

const o = (w = 16, h = 16) => new Tranh(w, h);
/** Bóng tiếp đất: đốm đặc so le ở mép, màu ngả theo nền đá phiến lạnh. */
function bong(v, cx, cy, rx, ry) {
  for (let y = floor(cy - ry); y <= cy + ry; y++)
    for (let x = floor(cx - rx); x <= cx + rx; x++) {
      const k = hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
      if (k < 1 && v.s.inside(x, y) && (k < 0.8 || (x + y) % 2 === 0)) v.px(x, y, 0x74878f);
    }
}
/** Gờ tuyết dẹt ôm chân, tâm `cx`, nửa rộng `r`. */
function chan(v, cx, r, y = v.h - 1) {
  for (let x = ceil(cx - r); x <= cx + r; x++) {
    const a = abs(x + 0.5 - cx) / r;
    if (a > 1) continue;
    v.px(x, y, TUYET[1]);
    if (a < 0.8 && bam(x >> 1, r, 4) < 0.85) v.px(x, y - 1, TUYET[a < 0.4 ? 3 : 2]);
  }
}

// ------------------------------------------------------------------ CÂY
/** Tùng ngả gió: thân cong, mỗi tầng cành là một dải dài bay về phía khuất gió, phía đón gió trơ; giữa các tầng hở trời. */
function tungNga(m, d) {
  const v = o(32, 48);
  const R = TUNG[m];
  const h = d === 1 ? -1 : 1;
  const [so, ngon, nga] = [[5, 7, 6], [6, 4, 5], [4, 17, 7]][d]; // prettier-ignore
  const goc = [16 - h * 7, 45];
  const f = (k) => [goc[0] + h * nga * k ** 1.6, goc[1] - (goc[1] - ngon) * k];
  bong(v, goc[0] + h * 5, 45, 9, 2.4);
  phan(v, (t) => {
    const n = 9;
    t.khoi(Array.from({ length: n }, (_, i) => [...f(i / n), 2.6 - (i / n) * 1.6, ...f((i + 1) / n), 2.6 - ((i + 1) / n) * 1.6]), vo(GO, 5 + d), { dinh: 0.4, day: 2 }); // prettier-ignore
    for (const k of [0.3, 0.5, 0.68]) kho(t, [[...f(k), f(k)[0] - h * 4, f(k)[1] - 1.6, 0, 2]], GO);
  });
  for (let i = 0; i < so; i++) {
    const k = 0.3 + (i / (so - 1)) * 0.68;
    const [x, y] = f(k);
    const dai = (d === 2 ? 16 : 16.8) * (1 - (k - 0.3) * 0.85) * (0.88 + bam(i, d, 6) * 0.2);
    const mep = (a) => -sin((a / dai) * PI * 0.55) * 3.6 + (a / dai) ** 3 * 2;
    phan(
      v,
      (t) => {
        for (let a = -3; a <= dai; a++) {
          const u = a / dai;
          const day = a < 0 ? 2.6 + a * 0.6 : 5 * (1 - u) ** 0.6 + 0.6;
          const rang = [0, 1.8, 0.6, -0.9][(a + i * 3 + 40) % 4] * (1 - u * 0.5);
          for (let q = 0; q <= day + rang; q++) {
            const l = 0.74 - (q / (day + 1)) * 0.5 - (h > 0 ? u * 0.08 : -u * 0.08) + (bam(a, q, i + d * 9) - 0.5) * 0.16; // prettier-ignore
            t.px(x + h * a, y + mep(a) + q, tong(R, l));
          }
        }
      },
      { tuyet: { day: 2, ti: 0.62, hat: i * 5 + d }, vien: VIEN },
    );
    // băng rủ ở nửa ngoài
    for (const a of [0.45, 0.75]) {
      if (bam(i, d, a * 100) > 0.6) continue;
      const [p, q] = [round(x + h * dai * a), round(y + mep(dai * a) + 5 * (1 - a) ** 0.6 + 2)];
      for (let c = 0; c < 3; c++) v.px(p, q + c, BANG[4 - c]);
    }
  }
  chan(v, goc[0] + h, 5, 46);
  return v;
}

/** San hô hoá đá: cành chẻ đôi mập, đầu tù lấm lỗ; đứng thay cây lá. */
function sanHo(m, d) {
  const v = o(32, 48);
  const R = SAN_HO[m];
  const ong = [];
  // dựng cành quanh gốc (22, 37) rồi ép hẹp, kéo cao cho vừa khung một ô chân
  const X = (x) => 16 + (x - 22) * 0.7;
  const Y = (y) => 45 + (y - 37) * 1.14;
  const moc = (x, y, goc, dai, r, tang, k) => {
    const [x1, y1] = [x + sin(goc) * dai, y - Math.cos(goc) * dai];
    ong.push([X(x), Y(y), r, X(x1), Y(y1), r * 0.82]);
    if (!tang) return;
    for (const h of [-1, 1])
      moc(x1, y1, goc * 0.62 + h * (0.42 + bam(k, h + 2, d) * 0.3), dai * (0.74 + bam(k, h + 5, d) * 0.16), r * 0.76, tang - 1, k * 2 + (h > 0 ? 1 : 0)); // prettier-ignore
  };
  bong(v, 16, 45, 9, 2.4);
  ong.push([12.4, 45, 1.5, 19.6, 45, 1.5]); // gốc bè ra bám đá
  if (d === 0) {
    // quạt chẻ ba ngay từ gốc
    ong.push([16, 45, 3.4, 16, 41, 3.2]);
    moc(21, 34, -0.46, 11, 2.7, 2, 1);
    moc(23, 34, 0.46, 10, 2.6, 2, 3);
    moc(22, 34, 0.04, 13, 2.5, 1, 5);
  } else if (d === 1) {
    moc(21, 37, -0.2, 9, 3, 3, 1);
    moc(28, 37, 0.28, 7, 2.4, 2, 3);
  } else {
    // dáng quạt gãy một bên
    moc(24, 37, -0.35, 10, 3.4, 3, 2);
    ong.push([X(25), Y(34), 2.4, X(31), Y(27), 1.9]);
  }
  phan(
    v,
    (t) =>
      t.khoi(ong, (x, y, s) => (bam(x, y, 71 + d) < 0.07 && s > 0.35 ? R[0] : tong(R, s * 0.95 + (bam(x >> 1, y >> 1, d) - 0.5) * 0.14)), { dinh: 0.35, day: 2.4 }), // prettier-ignore
    { tuyet: { day: 1, ti: 0.5, hat: 21 + d }, vien: VIEN },
  );
  chan(v, 16, 7, 46);
  return v;
}

/** Tảo khổng lồ đông cứng: mấy dải lá uốn đứng như trong nước, mép viền băng, phao khí bám dọc sống. */
function taoBang(m, d) {
  const v = o(32, 48);
  const R = TAO[m];
  const DAI = [
    [[11, 30, 1.2, 0.2], [21, 34, -1.1, 1.8], [16, 42, 1, 0.9]],
    [[20, 28, -1.4, 0.6], [12, 40, 1.2, 2.2]],
    [[8, 22, 1, 1.4], [24, 26, -1, 0.3], [17, 33, -1.2, 2.6], [13, 38, 1.1, 0.1]],
  ][d]; // prettier-ignore
  bong(v, 16, 45, 10, 2.4);
  for (const [i, [x, cao, h, pha]] of DAI.entries())
    phan(
      v,
      (t) => {
        for (let q = 0; q <= cao; q++) {
          const k = q / cao;
          const cx = x + sin(k * 5.4 + pha) * 3.2 * (0.3 + k) * h;
          const r = 3.6 * sin(PI * (0.12 + k * 0.86)) ** 0.6 + (floor(q / 3) % 2 ? 0.7 : -0.2);
          for (let p = floor(cx - r); p <= cx + r; p++) {
            const u = (p + 0.5 - cx) / r;
            if (abs(u) > 1) continue;
            const nep = sin(k * 5.4 + pha + 1.2) * u * 0.24;
            const l = abs(u) < 0.2 ? 0.86 : 0.5 - u * 0.16 + nep + k * 0.16 - ((q + round(abs(u) * 3)) % 4 === 0 ? 0.16 : 0); // prettier-ignore
            t.px(p, 45 - q, tong(R, l));
          }
        }
        for (const k of [0.34, 0.66]) {
          const cx = x + sin(k * 5.4 + pha) * 3.2 * (0.3 + k) * h + h * 2;
          t.khoi([[cx, 45 - k * cao, 1.4]], (_x, _y, s) => tong(BANG, 0.25 + s * 0.75), { day: 1.8 }); // prettier-ignore
        }
      },
      { tuyet: { day: 1, ti: 0.75, hat: 41 + i }, vien: VIEN },
    );
  chan(v, 16, 9, 46);
  return v;
}

/** Liễu băng: thân vặn, tán là chùm tua băng rủ. */
function lieuBang(m, d) {
  const v = o(32, 48);
  const R = LIEU[m];
  const h = d ? -1 : 1;
  bong(v, 16, 45, 9, 2.6);
  phan(
    v,
    (t) =>
    t.khoi([[16 - h * 2, 45, 3.4, 16 + h, 34, 2.6], [16 + h, 34, 2.6, 16 - h, 22, 2.2], [16 - h, 24, 1.8, 16 - h * 6, 14, 1.2], [16 - h, 23, 1.9, 16 + h * 6, 13, 1.3], [16 - h, 22, 1.6, 16, 10, 1.1]], vo(GO, 9 + d, 0.2), { dinh: 0.5, day: 2.4 }), // prettier-ignore
  );
  // tua rủ: xa trước gần sau, tua giữa ngắn để hở thân
  const tua = Array.from({ length: 27 }, (_, i) => {
    const a = (i / 26) * 2 - 1;
    return {
      a,
      x: 16 + a * (d ? 10.2 : 11.2),
      y: (d ? 10 - a * 3 : 5) + a * a * 11 + bam(i, d, 3) * 3,
      lop: bam(i, d, 8),
    };
  }).sort((p, q) => p.lop - q.lop);
  phan(
    v,
    (t) => {
      for (let y = 3; y < 24; y++)
        for (let x = 2; x < 30; x++) {
          const k = hypot(
            (x + 0.5 - 16) / 11.8,
            (y + 0.5 - (d ? 18 - (x - 16) * 0.24 : 14)) / (d ? 9 : 11),
          );
          if (k < 1 && y < (d ? 18 : 14) + bam(x, d, 6) * 4) t.px(x, y, tong(R, 0.72 - (x - 16) * 0.012 - (y - 3) * 0.035 + (bam(x >> 1, y >> 1, d) - 0.5) * 0.3)); // prettier-ignore
        }
      for (const { a, x, y, lop } of tua) {
        const dai =
          (d ? 7 + (a + 1) * 9 : 12 + abs(a) * 9) * (0.72 + bam(round(x * 3), d, 7) * 0.4);
        for (let q = 0; q < dai; q++) {
          const p = x + sin(q * 0.22 + lop * 6) * 0.9 + a * q * 0.05;
          const l = 0.36 + lop * 0.45 - a * 0.12 - (q / dai) * 0.12;
          t.px(p, y + q, q > dai - 2 ? 0xffffff : tong(R, l));
          if (q < dai * 0.6) t.px(p + 1, y + q, tong(R, l - 0.24));
        }
      }
    },
    { vien: 0x24465a, sang: 0.7 },
  );
  chan(v, 15, 7, 46);
  return v;
}

/** Tùng vảy cổ thụ (2x2): thân vặn hình chữ S, vỏ nứt thành vảy xếp hàng so le như thân giao; tán là mấy tầng lá dẹt xoè lệch hai bên. */
function tungCoThu(m, d) {
  const v = o(64, 64);
  const R = TUNG[m];
  const h = d ? -1 : 1;
  const X = (x) => 32 + h * x * 0.88;
  const Y = (y) => 60 + (y - 72) * 0.84;
  bong(v, 32, 60, 22, 3.6);
  const THAN = [[-2, 72, 8, -5, 58, 6], [-5, 58, 6, 4, 45, 5.2], [4, 45, 5.2, 0, 30, 4], [0, 30, 4, 6, 17, 2.4], [-3, 71, 4, -15, 73, 1.6], [2, 71, 4, 13, 73, 1.6], [3, 46, 3.4, 20, 36, 1.6], [0, 35, 3, -18, 27, 1.4], [-5, 55, 3, -19, 48, 1.3]]; // prettier-ignore
  phan(
    v,
    (t) =>
      t.khoi(THAN.map(([a, b, r, c, e, q]) => [X(a), Y(b), r * 0.92, X(c), Y(e), q * 0.92]), (x, y, s) => {
        // vảy: hàng cao 4 lệch nửa bước, mép dưới cong hình chữ U sẫm, sát trên mép là bụng vảy sáng
        const hang = floor(y / 4);
        const u = (((x + (hang % 2) * 3) % 6) + 6) % 6;
        const mep = [0, 2, 3, 3, 2, 0][u];
        return tong(GO, s * 0.9 + (y % 4 === mep ? -0.24 : y % 4 === mep - 1 ? 0.14 : 0));
      }, { dinh: 0.7, day: 4 }), // prettier-ignore
    { tuyet: { day: 1, ti: 0.4, hat: 60 + d }, vien: VIEN },
  );
  // tầng lá: [tâm x, y, nửa rộng, nửa cao], xa trước gần sau
  const TANG = [[8, 12, 13, 5.4], [-9, 19, 14, 5.6], [18, 24, 14, 5.6], [-19, 30, 14, 5.8], [3, 30, 13, 5.2], [21, 38, 12, 5.2], [-20, 47, 11, 4.8]]; // prettier-ignore
  for (const [i, [a, b, rong, cao]] of TANG.entries()) {
    const [cx, cy, rx, ry] = [X(a), Y(b), rong * 0.88, cao * 0.9];
    phan(
      v,
      (t) => {
        for (let x = ceil(cx - rx); x < cx + rx; x++) {
          const u = (x + 0.5 - cx) / rx;
          const go = sin(u * 7 + i * 2) * 0.9;
          const tren = cy - ry * (1 - u * u) ** 0.5 + go * (1 - u * u);
          const duoi =
            cy +
            ry * 0.45 * (1 - u * u) ** 0.4 +
            [0, 2.4, 1, -0.6, 1.6][(x + i * 3) % 5] * (1 - abs(u) * 0.6);
          for (let y = round(tren); y <= duoi; y++) {
            const k = (y - tren) / (duoi - tren + 1);
            t.px(x, y, tong(R, 0.8 - k * 0.62 - u * 0.12 + (bam(x, y >> 1, i + d * 9) - 0.5) * 0.24)); // prettier-ignore
          }
        }
      },
      { tuyet: { day: 2, ti: 0.6, hat: i * 7 + d }, vien: VIEN },
    );
    for (const q of [-0.6, 0.1, 0.65]) {
      if (bam(i, d, q * 50) > 0.6) continue;
      const [x, y] = [round(cx + rx * q), round(cy + ry * 0.5 + 2)];
      for (let c = 0; c < 4; c++) v.px(x, y + c, BANG[4 - c]);
    }
  }
  chan(v, 32, 15, 62);
  return v;
}

/** San hô bụi thấp: bụi rộng hơn cao, nhiều nhánh mảnh chẻ chạc ngay từ gốc, hở trời giữa các nhánh. */
function sanHoNon(m, d) {
  const v = o(32, 32);
  const R = SAN_HO[m];
  bong(v, 16, 29, 10, 2.4);
  const n = [5, 6, 5][d];
  const lop = [[], []];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n - 0.5) * 2.7 + (bam(i, d, 4) - 0.5) * 0.24;
    const c = (d === 1 ? 5 : 5.8) * (0.82 + bam(i, d, 5) * 0.36);
    const g = [16 + a * 2, 29];
    const moc = (x, y, goc, dai, r, tang) => {
      const [x1, y1] = [x + sin(goc) * dai, y - Math.cos(goc) * dai * 1.2];
      lop[i % 2].push([x, y, r, x1, y1, r * 0.8]);
      if (tang) for (const h of [-1, 1]) moc(x1, y1, goc * 0.7 + h * (0.5 + bam(i, h + 3, d) * 0.2), dai * (0.62 + bam(i, h + 6, d) * 0.2), r * 0.82, tang - 1); // prettier-ignore
    };
    moc(...g, a * 0.86, c, 1.5, 2);
  }
  for (const [i, ong] of lop.entries())
    phan(
      v,
      (t) => t.khoi(ong, (x, y, s) => tong(R, s * 0.86 + (i ? 0.08 : -0.12) + (28 - y) * 0.008), { dinh: 0.2, day: 1.4 }), // prettier-ignore
      { tuyet: { day: 1, ti: 0.3, hat: 80 + d + i }, vien: VIEN },
    );
  chan(v, 16, 7, 30);
  return v;
}

// ------------------------------------------------------------------ ĐÁ
/** Tảng đá phiến góc cạnh: khối đẽo mặt phẳng, trên mặt có vài khe tách lớp cong như mép vảy, dưới khe là gờ bắt sáng. */
function phien(t, cx, cy, rx, ry, hat, R = DA, lop = 3) {
  khoiDa(t, { cx, cy, rx, ry, hat, n: 6 + (hat % 3), R, vat: 0.36 });
  for (let i = 1; i <= lop; i++) {
    const y0 = cy - ry + (i / (lop + 0.6)) * ry * 2;
    const lech = (bam(i, hat, 9) - 0.5) * rx;
    for (let x = ceil(cx - rx); x < cx + rx; x++) {
      const u = (x + 0.5 - cx - lech) / rx;
      if (bam(x >> 2, i, hat) < 0.22) continue; // khe đứt quãng
      const y = round(y0 + u * u * 3.2 - u * 1.4);
      if (!t.dac(x, y) || !t.dac(x, y + 1)) continue;
      t.px(x, y, R[1]);
      if (u < 0.3) t.px(x, y + 1, R[4]);
    }
  }
}
/**
 * Vài tảng xếp trước sau, mỗi tảng viền, bóng và tuyết riêng. Bóng và vệt tuyết bám chân TỪNG tảng, không kẻ ngang cả ô: đá rải theo lưới nên đường chân chung là lộ hàng gạch (góp ý của N ở #3710).
 */
const daPhien = (v, ds, ti = 0.7) => {
  for (const [cx, cy, rx, ry] of ds) bong(v, cx, cy + ry - 1, rx + 1, 2.6);
  for (const [i, [cx, cy, rx, ry, R, lop]] of ds.entries()) {
    phan(v, (t) => phien(t, cx, cy, rx, ry, i * 13 + round(cx * 3), R, lop), { tuyet: { day: 2, ti, hat: i + round(cx) }, vien: VIEN }); // prettier-ignore
    // tuyết dồn một bên chân, dài ngắn khác nhau
    const k = bam(round(cx * 7), round(cy * 5), 17);
    const x0 = cx - rx * (0.9 - k * 0.7);
    for (let x = floor(x0); x < x0 + rx * (0.5 + k * 0.5); x++)
      if (bam(x, i, 18) > 0.25) v.px(x, min(v.h - 1, round(cy + ry) - (bam(x >> 1, i, 19) < 0.4 ? 1 : 0)), TUYET[x & 1 ? 1 : 2]); // prettier-ignore
  }
};
function daVay(_m, d) {
  const v = o();
  daPhien(v, [
    [[8, 7, 6.8, 6, DA, 2]],
    [[11, 7.6, 4, 6.4, DA_LAM, 2], [4.4, 11.4, 3.8, 3.6, DA, 1]],
    [[8.6, 10.4, 7, 4.6, DA, 1]],
    [[4.8, 7, 4.2, 6.2, DA, 2], [11.8, 11.4, 3.4, 3.4, DA_LAM, 1]],
  ][d]); // prettier-ignore
  return v;
}
/** Đá tảng: chân mỗi dáng cao thấp khác nhau, vài tảng chạm mép khung để khối liền kề dính thành sườn núi. */
function daTangVay(_m, d) {
  const v = o(32, 32);
  daPhien(v, [
    [[23, 10, 8.8, 10, DA_LAM, 3], [9.6, 15, 9.6, 13, DA, 3], [24, 25, 8, 6.4, DA, 1]],
    [[25, 8.4, 6.8, 7.6, DA_LAM, 2], [12, 11.4, 12, 11.4, DA, 3], [22.6, 22.6, 9.2, 8.4, DA, 2], [6, 27.4, 5.4, 4, DA_LAM, 0]],
    [[8, 9.6, 8, 9.6, DA, 3], [22.4, 17, 9.6, 14, DA_LAM, 3], [7.6, 24.6, 7.6, 6.4, DA, 1]],
    [[24, 7, 8, 7, DA, 2], [8.4, 10, 8.4, 10, DA_LAM, 3], [17, 23, 14.6, 8.4, DA, 2]],
  ][d]); // prettier-ignore
  return v;
}
function daDaiVay(_m, d) {
  const v = o(32, 16);
  daPhien(v, [
    [[17, 7.4, 14.4, 5.8, DA, 2], [5, 12.6, 4, 2.6, DA_LAM, 0]],
    [[8.6, 7, 8, 6, DA, 2], [23.6, 10.6, 7.6, 4.4, DA_LAM, 1]],
    [[22.6, 7, 8.8, 6.2, DA_LAM, 2], [8, 11, 7.4, 4, DA, 1]],
  ][d]); // prettier-ignore
  return v;
}
/** Đá phiến lam: mấy phiến mỏng dựng nghiêng cùng một phía như vây lưng, cạnh trên bắt sáng. */
function daVayLam(_m, d) {
  const v = o();
  bong(v, 8, 13, 8, 3);
  const h = d % 2 ? -1 : 1;
  const DS = [[[10, 12, 3], [6, 9, 3], [12, 6, 2.4]], [[7, 13, 3.2], [11, 8, 2.8]], [[5, 7, 2.6], [9, 11, 3], [13, 5, 2]], [[8, 10, 4], [4, 6, 2.4]]][d]; // prettier-ignore
  for (const [i, [x, c, r]] of DS.entries())
    phan(v, (t) => {
      for (let q = 0; q <= c; q++) {
        const k = q / c;
        const cx = 8 + h * (x - 8) + h * k * 2.6;
        const rr = r * (1 - k ** 2.2 * 0.8);
        for (let p = floor(cx - rr); p < cx + rr; p++) {
          const u = (p + 0.5 - cx) / rr;
          if (abs(u) > 1) continue;
          const l = (u < -0.3 ? 0.8 : u < 0.35 ? 0.56 : 0.3) + k * 0.12 - ((q + i) % 4 === 0 ? 0.2 : 0);
          t.px(p, 14 - q, tong(DA_LAM, l));
        }
      }
    }, { tuyet: { day: 1, ti: 0.7, hat: i + d }, vien: VIEN }); // prettier-ignore
  chan(v, 8 - h * 2, 4);
  return v;
}
/** Đá vụn phủ giá: đống mảnh phiến dẹt đổ chồng, giá đọng kẽ. */
function daVun(_m, d) {
  const v = o();
  daPhien(v, [
    [[8, 7.6, 4, 2.8, DA_LAM, 0], [4.6, 10.6, 4, 3, DA, 0], [11.4, 11, 4, 3, DA, 0]],
    [[11, 8.6, 3.6, 2.8, DA, 0], [5.4, 9.4, 4.4, 3.4, DA, 0], [10.6, 12, 3.4, 2.2, DA_LAM, 0]],
    [[5, 8.6, 3.4, 2.6, DA, 0], [10.6, 9.6, 4.6, 3.6, DA_LAM, 0], [5.2, 12, 3.6, 2.2, DA, 0]],
  ][d], 0.5); // prettier-ignore
  return v;
}
/** Cụm trụ băng: lăng trụ vát đỉnh, mặt trái sáng, mặt phải sẫm. */
function truBang(_m, d) {
  const v = o(16, 32);
  bong(v, 8, 29, 8, 3);
  const DS = [
    [[11, 14, 3, 0.8], [5.6, 25, 3.4, -0.5], [10, 10, 2.8, 0.2]],
    [[4.6, 13, 2.8, -1], [9.6, 21, 3.6, 0.7], [4.8, 7, 2.6, 0]],
  ][d]; // prettier-ignore
  for (const [cx, cao, r, xe] of DS)
    phan(v, (t) => {
      for (let q = 0; q <= cao; q++) {
        const k = q / cao;
        const c = cx + xe * k * 3;
        const rr = k > 0.76 ? r * (1 - (k - 0.76) / 0.26) : r * (1 - k * 0.12);
        for (let x = floor(c - rr); x < c + rr; x++) {
          const u = (x + 0.5 - c) / r;
          if (abs(x + 0.5 - c) > rr) continue;
          const l = (u < -0.35 ? 0.9 : u < 0.25 ? 0.62 : 0.34) + (q < 4 ? -0.18 : 0) + (bam(x, q >> 2, d) - 0.5) * 0.12; // prettier-ignore
          t.px(x, 29 - q, tong(BANG, l));
        }
      }
    }, { vien: 0x173448 }); // prettier-ignore
  chan(v, d ? 10 : 6, 4.5, 30);
  return v;
}

// ------------------------------------------------------------------ THẢM
/** Cỏ bạc: chỗ giao trườn qua, cỏ rạp về một phía và bạc trắng. */
function coBac(m, d) {
  const v = o();
  const R = CO[m];
  const n = [7, 9, 5][d];
  for (let i = 0; i < n; i++) {
    const x = 2 + (i / n) * 9 + bam(i, d, 1) * 2;
    const y = 14 - bam(i, d, 2) * 5;
    const c = 4 + bam(i, d, 3) * 5;
    for (let k = 0; k <= c; k++) v.px(x + (k / c) ** 2 * 5, y - k, R[k > c * 0.72 ? 3 : k > c * 0.35 ? 2 : 1]); // prettier-ignore
    v.px(x - 1, y, R[0]);
  }
  return v;
}
/** Vỏ ốc, sao biển đá và xương cá lẫn trong sỏi: dấu đáy biển cũ. */
function voOc(_m, d) {
  const v = o();
  if (d === 0) {
    // ốc xoắn
    v.khoi([[6, 9, 3.6], [9.6, 11, 1.8, 12, 12.4, 0.6]], (x, y, s) => ((floor(hypot(x - 5.6, y - 8.8) * 1.3 + Math.atan2(y - 8.8, x - 5.6) / PI) % 2 ? SAN_HO[0] : SAN_HO[1])[s > 0.6 ? 4 : s > 0.35 ? 3 : 2]), { day: 3 }); // prettier-ignore
    v.vien(VIEN);
  } else if (d === 1) {
    // xương cá
    const X = [0x8c8c88, 0xd4d2c4, 0xf4f2e6];
    v.net([[3, 11], [12, 6]], X[1]); // prettier-ignore
    for (const [x, c] of [[5, 2], [7, 3], [9, 2.4], [11, 1.6]]) { const y = 12.6 - x * 0.55; v.net([[x, y - c], [x + 1, y + c]], X[2]); } // prettier-ignore
    v.khoi([[13, 5.6, 1.9]], (_x, _y, s) => X[s > 0.5 ? 2 : 1], { day: 2 });
    v.px(13, 5, VIEN);
    v.net([[3, 11], [1, 9]], X[1]); // prettier-ignore
    v.net([[3, 11], [2, 14]], X[0]); // prettier-ignore
  } else {
    // sao biển hoá đá
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2 - PI / 2 + 0.2;
      v.khoi([[8, 9, 1.9, 8 + Math.cos(a) * 5, 9 + sin(a) * 4.4, 0.8]], (_x, _y, s) => tong(SAN_HO[0], 0.25 + s * 0.7), { day: 2 }); // prettier-ignore
    }
    v.vien(VIEN);
  }
  return v;
}
/** Vảy giao rụng, ánh lam. */
function manhVay(_m, d) {
  const v = o();
  for (const [i, [x, y]] of [
    [
      [4, 5],
      [11, 10],
    ],
    [
      [8, 8],
      [3, 12],
      [12, 4],
    ],
    [
      [6, 10],
      [10, 5],
    ],
  ][d].entries()) {
    // prettier-ignore
    const r = i ? 1.9 : 2.7;
    for (let q = -3; q <= 3; q++)
      for (let p = -3; p <= 3; p++) {
        if ((q < 0 ? hypot(p, q * 1.1) : abs(p) + q * 0.8) > r) continue;
        v.px(x + p, y + q, BANG[p + q < -1 ? 4 : p + q < 1 ? 2 : 1]);
      }
  }
  v.vien(0x24465a, { sang: 0.5 });
  return v;
}
/** Vụn băng nứt trồi khỏi đất. */
function bangVun(_m, d) {
  const v = o();
  for (const [x, y, c, h] of [
    [
      [4, 13, 7, 1],
      [8, 14, 10, -1],
      [12, 13, 5, 1],
    ],
    [
      [5, 13, 9, -1],
      [10, 13, 6, 1],
    ],
    [
      [3, 12, 4, 1],
      [7, 13, 6, 1],
      [11, 14, 9, 1],
    ],
  ][d]) {
    v.da([[x - 2, y], [x, y], [x + h * 2, y - c]], BANG[4]); // prettier-ignore
    v.da([[x, y], [x + 2.6, y], [x + h * 2, y - c]], BANG[2]); // prettier-ignore
    v.px(x + 2, y, BANG[1]);
  }
  v.vien(0x24465a, { sang: 0.5 });
  phuTuyet(v, { day: 1, ti: 0.25, hat: d });
  return v;
}

/** Rêu băng: thảm dẹt sát đất, mép rã thành đốm; không tô khối (tô thì thành hòn đá), giá đọng lấm tấm. */
function reuBang(m, d) {
  const v = o();
  const R = REU_BANG[m];
  const DS = [[[5, 8, 5, 3], [10.6, 10.4, 4.6, 2.6]], [[9, 6.4, 5, 2.4], [6, 10.6, 5, 2.8]], [[7.6, 9, 7, 2.6], [10.6, 6, 3, 1.8]]][d]; // prettier-ignore
  for (let y = 2; y < 15; y++)
    for (let x = 0; x < 16; x++) {
      const k = Math.max(...DS.map(([cx, cy, rx, ry]) => 1 - hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry))); // prettier-ignore
      const n = bam(x, y, d + 30);
      if (k + (n - 0.5) * 0.7 < 0.06) continue;
      const cum = bam(x >> 1, y >> 1, d + 50);
      v.px(x, y, R[n > 0.93 ? 3 : cum > 0.62 ? 2 : cum > 0.2 ? 1 : 0]);
    }
  return v;
}
/** Hoa muối: hoa bốn cánh li ti kết từ tinh thể muối trên cuống lá xám. */
function hoaMuoi(m, d) {
  const v = o();
  const R = HOA_MUOI[m];
  const DS = [[[4, 6], [9, 4], [12, 9], [7, 10]], [[5, 5], [11, 7], [6, 11]], [[3, 9], [8, 6], [12, 5], [11, 11], [6, 12]]][d]; // prettier-ignore
  for (const [x, y] of DS) {
    v.net([[x, y + 1], [x + 1, min(15, y + 4)]], CO[1][1]); // prettier-ignore
    v.px(x + 2, min(15, y + 3), CO[1][2]);
  }
  for (const [x, y] of DS) {
    for (const [p, q, c] of [[0, -1, 2], [-1, 0, 2], [1, 0, 1], [0, 1, 1], [0, 0, 3]]) v.px(x + p, y + q, R[c]); // prettier-ignore
    v.px(x + 1, y + 1, R[0]);
  }
  return v;
}
/** Sen lạnh một ô: lá tròn khuyết khe nổi sát nước, hoa nở hoặc nụ. */
function senNho(m, d) {
  const v = o();
  const LA = [0x1f4f55, 0x2f7470, 0x4f9d8d, 0x7cc0a6, 0xb4e0c8];
  const DS = [[[5, 11, 4.4], [11.6, 8.6, 3.6]], [[10, 11, 4.8], [4, 7.6, 3]], [[7.6, 10, 5.4]]][d]; // prettier-ignore
  for (const [i, [cx, cy, r]] of DS.entries())
    for (let y = floor(cy - r); y <= cy + r; y++)
      for (let x = floor(cx - r); x <= cx + r; x++) {
        const [a, b] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / (r * 0.6)];
        const k = hypot(a, b);
        if (k > 1 || (abs(y - floor(cy)) < 1 && (i ? a > 0.2 : a < -0.2))) continue;
        v.px(x, y, k > 0.76 ? LA[b < 0 ? 4 : 1] : LA[(x + y * 2) % 5 === 0 ? 2 : 3]);
      }
  const [x, y] = [[7, 9], [9, 9], [8, 8]][d]; // prettier-ignore
  if (m) {
    v.net([[x, y], [x, y - 3]], LA[1]); // prettier-ignore
    v.da([[x - 2, y - 3], [x + 0.5, y - 8], [x + 3, y - 3], [x + 0.5, y - 1]], (p) => (p < x ? 0xffffff : p > x ? 0x9cbcd4 : 0xdcecf6)); // prettier-ignore
  } else
    for (const [a, c, h] of [[-4, 0x9cbcd4, 3], [4, 0x9cbcd4, 3], [-2, 0xdcecf6, 5], [2, 0xc4d8ea, 5], [0, 0xffffff, 6]])
      v.da([[x - 0.6, y + 1], [x + 1.6, y + 1], [x + 1.5 + a * 0.8, y - h * 0.5], [x + 0.5 + a, y - h], [x - 0.5 + a * 0.8, y - h * 0.5]], c); // prettier-ignore
  v.px(x, y, 0xe8c878);
  v.vien(0x16283a, { sang: 0.5 });
  return v;
}
/** Lau giá: thân đứng dày sát mép nước, bông bọc giá ngả một phía. */
function lauGia(m, d) {
  const v = o();
  const R = LAU[m];
  const n = [6, 7, 5][d];
  for (let i = 0; i < n; i++) {
    const x = 2 + (i / n) * 11 + bam(i, d, 1) * 1.4;
    const c = 7 + bam(i, d, 2) * 5;
    const f = (k) => [x + k * k * 2.2, 15 - c * k];
    v.net([f(0), f(0.5), f(1)], (b) => R[b ? 2 : 1]);
    const [p, q] = f(1);
    for (let k = 0; k < 4; k++) v.px(p + (k < 2 ? 1 : 0), q + k - 1, k ? R[3] : 0xffffff);
    if (i % 2) v.net([f(0.3), [x - 2, 15 - c * 0.55]], R[1]); // prettier-ignore
    v.px(x, 15, R[0]);
  }
  return v;
}

/** CỎ CAO (che nửa người): ba khóm cỏ bạc cao rạp một phía, ba khóm rong đông lá bản uốn sóng. */
function coCao(d) {
  const v = o();
  const R = d < 3 ? [...CO[d % 2], 0xffffff] : TAO[d % 2];
  const n = d < 3 ? 12 : 6;
  const goc = (x) => 15 - ((x - 7.5) / 7.5) ** 2 * 3;
  for (let i = 0; i < n; i++) {
    const x = 2 + (((i * 5) % n) / n) * 11.5;
    const c = 8 + bam(i, d, 81) * 5 - abs(x - 7.5) * 0.35;
    for (let q = 0; q <= c; q++) {
      const k = q / c;
      const lech = d < 3 ? k * k * 4 - 1 : sin(k * 5 + i + d) * 1.5;
      const l = 0.2 + k * 0.5 + (bam(i, d, 83) - 0.5) * 0.3;
      v.px(x + lech, goc(x) - q, q > c - 1 ? 0xf0f7fa : tong(R, l));
      if (d >= 3 && k < 0.85) v.px(x + lech + 1, goc(x) - q, tong(R, l - 0.2));
    }
  }
  return v;
}
export const CO_CAO = { so: 6, ve: coCao };

/** `cỡ` khung: cây rộng chân x 32, cao `Cao` x 16 của md, đá 1x1 / 2x2 / 2x1 / 1x2 ô, thảm 1 ô. */
export const HINH = {
  tung_nga_gio: { dang: 3, ve: tungNga },
  san_ho_da: { dang: 3, ve: sanHo },
  tao_dong_bang: { dang: 3, ve: taoBang },
  lieu_bang: { dang: 2, ve: lieuBang },
  tung_vay_co_thu: { dang: 2, ve: tungCoThu },
  san_ho_non: { dang: 3, ve: sanHoNon },
  da_vay: { dang: 4, ve: daVay },
  da_vay_lam: { dang: 4, ve: daVayLam },
  da_vun: { dang: 3, ve: daVun },
  da_tang_vay: { dang: 4, ve: daTangVay },
  da_dai_vay: { dang: 3, ve: daDaiVay },
  tru_bang: { dang: 2, ve: truBang },
  co_bac: { dang: 3, ve: coBac },
  vo_oc_xuong_ca: { dang: 3, ve: voOc },
  vay_giao_rung: { dang: 3, ve: manhVay },
  bang_vun: { dang: 3, ve: bangVun },
  reu_bang: { dang: 3, ve: reuBang },
  hoa_muoi: { dang: 3, ve: hoaMuoi },
  lau_gia: { dang: 3, ve: lauGia },
  sen_lanh: { dang: 3, ve: senNho },
  // đồ cảnh dùng chung hình với trại (`khu-dan-cu/do-giao.mjs`)
  mo_neo: { dang: 2, ve: (_m, d) => mocNeo(d + 1) },
  bia_luat: { dang: 1, ve: () => biaLuat() },
  dan_canh: { dang: 1, ve: () => danCanh() },
};
/** Số màu của từng loài (đá và vụn chỉ có một). */
export const SO_MAU = {
  tung_nga_gio: 2,
  san_ho_da: 2,
  tao_dong_bang: 2,
  lieu_bang: 2,
  tung_vay_co_thu: 2,
  san_ho_non: 2,
  co_bac: 2,
  reu_bang: 2,
  hoa_muoi: 2,
  lau_gia: 2,
  sen_lanh: 2,
};
