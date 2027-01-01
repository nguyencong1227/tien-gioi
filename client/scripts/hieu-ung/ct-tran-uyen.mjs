// Hiệu ứng CHIÊU TRÙM lô 19 (#3552): bốn chiêu của Trấn Uyên Giao (băng hồ xanh thẫm, sương trắng, hàn châu ngọc lam).
// Ba chiêu trùng tên với các trùm giao ở Triều Khư nên khác hẳn dáng: cành sương mọc, mặt hồ nứt đôi, bông tuyết ngân.
import { Man, bam, cung, doi, em, mang, net, nhieu } from "./but.mjs";
import { manh, the, xenNon, xenTron } from "./ct-but.mjs";
import { LONG_NGAM_TUYET_139, NHAT_VAN_139, THO_TUC_139 } from "./ct-chuan-139-lo5.mjs";
import { HAN_TRIEU_139 } from "./ct-chuan-139-lo6.mjs";

const { PI, abs, atan2, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const B = {
  bot: 0xffffff,
  sang: 0xd4f2ff,
  vua: 0x86c4f0,
  than: 0x3c78c0,
  toi: 0x1c3c80,
  vien: 0x0a1638,
};
const CH = { loi: 0xf0ffff, vua: 0x5ce0e8, toi: 0x1c88a8 };

/** Tinh thể băng nằm trên đất: gốc `g0`, chĩa hướng `g`, dài `L`, nửa rộng `r`; nửa sáng nửa tối, sống giữa trắng. */
function tinhThe(m, [x, y], g, L, r, a) {
  const [mx, my] = doi(x, y, g, L);
  mang(
    m,
    [
      [...doi(x, y, g + PI / 2, r * 0.55), 1],
      [...doi(...doi(x, y, g, L * 0.62), g + PI / 2, r), 1],
      [mx, my, 1],
      [...doi(...doi(x, y, g, L * 0.62), g - PI / 2, r), 1],
      [...doi(x, y, g - PI / 2, r * 0.55), 1],
    ],
    (u, v) => {
      const n = -(u - x) * sin(g) + (v - y) * Math.cos(g);
      if (abs(n) < 0.7) return B.bot;
      return n < 0 ? B.sang : hypot(u - x, v - y) > L * 0.62 ? B.vua : B.than;
    },
    B.vien,
    a,
    1,
  );
}

/** CT-127 Hàn Giao Thổ Tức: hơi lạnh thành ba cành sương muối như dương xỉ mọc loang trên đất, nhánh con dài đâm so le, đầu cành kết nụ băng rồi gãy vụn. */
function canhSuong(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const nua = PI / 3;
  const moc = [0.3, 0.62, 0.92, 1, 1, 1][k];
  const mo = [1, 1, 1, 0.62, 0.46, 0.2][k];
  // mặt đất phủ sương, mép lởm chởm theo từng cành
  m.to((x, y) => {
    const d = hypot(x - nx, y - ny);
    const g = atan2(y - ny, x - nx);
    const mep = 147 * moc * (0.86 + 0.13 * Math.cos(g * 9.2));
    if (abs(g) > nua - 0.03 || d < 18) return null;
    if (d > mep) {
      // sương mỏng phủ kín tới rìa vùng trúng: chỗ giữa hai cành cũng là chỗ dính đòn
      if (d > 147 * moc) return null;
      if (d > 147 * moc - 1.6) return [B.sang, 105 * mo];
      return [nhieu(x * 0.09 + k * 0.4, y * 0.09, 12) > 0.5 ? B.sang : B.vua, 72 * mo];
    }
    if (d > mep - 1.4) return [B.bot, 112 * mo];
    const s = nhieu(x * 0.13, y * 0.13, 7);
    return [s > 0.62 ? B.sang : s > 0.4 ? B.vua : B.than, (s > 0.62 ? 118 : 88) * mo];
  });
  const doan = (p, q, r, day) => {
    if (day) net(m, [p, q], (t) => r + 1.1 - t * r * 0.6, [[0, B.vien, 235]], mo);
    net(m, [p, q], (t) => r * (1 - t * 0.6), [[0, r > 1.6 ? B.sang : B.vua, 255]], mo);
    if (r > 1.6) net(m, [p, q], () => 0.6, [[0, B.bot, 255]], mo);
  };
  for (let i = 0; i < 3; i++) {
    const g = (i - 1) * 0.68;
    const L = (i === 1 ? 140 : 132) * moc;
    // thân cành hơi uốn
    const diem = (d) => doi(nx, ny, g + 0.045 * sin(d * 0.06 + i * 2), d);
    for (let d = 26; d < L - 4; d += 11) {
      const j = floor(d / 11);
      const con = em(0, 1, (L - d) / 60); // nhánh gần ngọn còn ngắn
      const dai = (24 + 9 * bam(j, i)) * con * min(1, 0.25 + d / 95);
      for (const s of [-1, 1]) {
        const p = diem(d + (s > 0 ? 4 : 0));
        const h = g + s * 0.95;
        if (abs(g + (s * dai) / max(40, d)) > nua - 0.06) continue;
        const q = doi(...p, h, dai);
        doan(p, q, 1.3, true);
        if (dai > 11)
          doan(doi(...p, h, dai * 0.5), doi(...doi(...p, h, dai * 0.5), g, dai * 0.4), 0.8);
      }
    }
    for (let d = 20; d < L - 2; d += 10) doan(diem(d), diem(min(L, d + 11)), 2.7 - d / 90, true);
    // nụ băng ba cánh ở ngọn
    if (k >= 1 && k <= 4)
      for (const s of [-0.7, 0.7, 0]) tinhThe(m, diem(L - 9), g + s, s ? 10 : 15, 3.2, 255 * mo);
  }
  if (k >= 3)
    for (let i = 0; i < 22; i++) {
      const g = -nua + 0.12 + bam(i, 3) * (2 * nua - 0.24);
      const [x, y] = doi(nx, ny, g, 50 + bam(i, 8) * 88);
      if (i % 3) manh(m, x, y - (k - 3) * 4, 3.2, g + k, [B.bot, B.vua, B.vien], 255 * mo);
      else m.sao(x, y, 2, B.sang, B.bot, 245 * mo);
    }
  return xenNon(m, [nx, ny], 149, nua);
}

/** CT-128 Hàn Triều Phúc Hải: mặt hồ băng nứt đôi dọc đường, khe nước đen toác rộng, tảng băng đa giác bị xô dạt hai bên rồi khe đông lại (nửa cỡ). */
function hoNut(k) {
  const m = new Man(256, 60);
  const [nx, ny] = [2, 30];
  const X = [42, 104, 170, 232, 253, 253, 253, 253][k];
  const moK = [1, 1, 1, 1, 1, 0.9, 0.55, 0.22][k];
  const dau = 42 + k * 62; // đầu nứt nếu đường dài vô tận: chỗ nứt đã lâu thì trong dần để thấy người đứng đó
  const khep = [0, 0, 0, 0, 0.1, 0.45, 0.8, 1][k]; // khe đông lại
  // khe gãy khúc như tia chớp: khúc dài khúc ngắn, biên độ lớn nhỏ khác nhau
  const GAY = [[0, 0], [22, -8], [47, 7], [61, -2], [92, 10], [118, -10], [134, -1], [163, 9], [186, -6], [204, 4], [232, -9], [256, 0]]; // prettier-ignore
  const giua = (x) => {
    const q = Math.max(
      1,
      GAY.findIndex(([u]) => u >= x),
    );
    const [[a, b], [c, d]] = [GAY[q - 1], GAY[q]];
    return ny + b + ((d - b) * (x - a)) / (c - a) + 2.5 * (nhieu(x * 0.2, 3, 21) - 0.5);
  };
  const ho = (x) => max(0, min(1, (X - x) / 46)) * (6.5 + 3 * nhieu(x * 0.08, 9, 5)) * (1 - khep);
  // tảng băng: ô Voronoi, mỗi ô nghiêng sáng tối khác nhau, bị đẩy ra theo khe
  const O = Array.from({ length: 34 }, (_, i) => [
    4 + (floor(i / 2) + 0.5) * 15.2 + (bam(i, 1) - 0.5) * 10,
    ny + ((i % 2) - 0.5) * 28 + (bam(i, 2) - 0.5) * 14,
  ]);
  m.to((x, y) => {
    if (x > X + 3 * sin(y) || x < nx || abs(y - ny) > 27) return null;
    const c = giua(x);
    const w = ho(x);
    const mo = moK * (1 - 0.44 * em(46, 84, dau - x));
    const e = abs(y - c);
    if (e < w) {
      // nước sâu trong khe, gợn sáng chạy dọc
      if (e > w - 1) return [B.vien, 255 * mo];
      const s = nhieu(x * 0.11 - k * 1.1, y * 0.5, 13);
      return [s > 0.68 ? CH.vua : s > 0.5 ? B.than : B.toi, 235 * mo];
    }
    if (e < w + 2.2) return [B.bot, 250 * mo]; // mép băng vỡ dày, trắng
    const yy = y - Math.sign(y - c) * w * 0.8;
    let [a, b, id] = [1e9, 1e9, 0];
    for (const [i, [u, v]] of O.entries()) {
      const d = hypot(x - u, (yy - v) * 1.15);
      if (d < a) [b, a, id] = [a, d, i];
      else if (d < b) b = d;
    }
    const ria = 24.5 + 2.4 * sin(x * 0.21 + (y > ny ? 2 : 0));
    if (abs(y - ny) > ria) return null;
    if (b - a < 1.5) return [B.toi, 215 * mo];
    if (b - a < 3 && yy < O[id][1]) return [B.bot, 225 * mo];
    const t = bam(id, 5);
    return [
      t > 0.66 ? B.sang : t > 0.3 ? B.vua : 0x5c9cdc,
      (114 - 44 * em(17, 26, abs(y - ny))) * mo,
    ];
  });
  // đầu nứt: bụi băng nổ thành chùm, tinh thể bắn chéo ra trước
  if (k <= 4) {
    const c = giua(X - 8);
    for (let i = 0; i < 7; i++) {
      const g = (i - 3) * 0.42;
      const L = 9 + 6 * bam(i, k);
      const p = doi(X - 17, c, g, 4);
      if (p[0] + L < 251) tinhThe(m, p, g, L, 2.3, 255);
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = 12 + bam(i, 6) * 236;
    const q = (X - x) / 62;
    if (q < 0.1 || q > 3) continue;
    const s = i % 2 ? 1 : -1;
    const y = giua(x) + s * (6 + 9 * min(1, q) + bam(i, 7) * 6);
    if (i % 3) manh(m, x, y, 2.4 + bam(i, 9), i + k * 0.7, [B.bot, B.vua, B.vien], 255 * moK);
    else m.sao(x, y, 1, B.sang, B.bot, 250 * moK);
  }
  for (let y = 0; y < 60; y++)
    for (let x = 0; x < 256; x++)
      if (abs(y + 0.5 - ny) > 27.4 || x > 253) m.data[(y * 256 + x) * 4 + 3] = 0;
  return m;
}

/** CT-129 Giao Long Ngâm: MỘT bông tuyết sáu cánh khổng lồ ngân lên quanh thân, cánh rung thành nhiều vệt, hình thoi băng ở kẽ cánh văng ra. */
function bongTuyet(k) {
  const m = new Man(204, 204);
  const n = 102;
  const R = [36, 68, 92, 97, 97, 97][k];
  const mo = [1, 1, 1, 0.86, 0.55, 0.24][k];
  const quay = [-0.2, -0.08, 0, 0.03, 0.05, 0.07][k];
  // tiếng ngân: vòng mảnh đứt quãng chạy ra
  for (const q of [0.55, 0.8, 1]) {
    const r = R * q;
    for (let i = 0; i < 6; i++) {
      const g = quay + PI / 6 + (i * PI) / 3;
      const v = cung(n, n, r, r, g - 0.34, g + 0.34, 26).map(([x, y], j) =>
        doi(x, y, atan2(y - n, x - n), 1.6 * sin(j * 1.25 + k * 2)),
      );
      net(m, v, (t) => 1.9 * sin(PI * t) + 0.3, [[0.4, B.bot, 230], [0, CH.vua, 190]], mo); // prettier-ignore
    }
  }
  const canh = (g, a, day) => {
    const D = (d) => doi(n, n, g, d);
    const nhanh = [
      [0.36, 0.2],
      [0.56, 0.3],
      [0.76, 0.2],
    ];
    const ve = (them, c, al) => {
      net(m, [D(17), D(R - 3)], (t) => 3 - t * 1.3 + them, [[0, c, al]], mo * a);
      for (const [d, l] of nhanh)
        for (const s of [-1, 1])
          net(m, [D(R * d), doi(...D(R * d), g + (s * PI) / 3, R * l)], (t) => 2.2 - t * 1.2 + them, [[0, c, al]], mo * a); // prettier-ignore
    };
    if (day) ve(1.2, B.vien, 240);
    ve(0, day ? B.sang : B.vua, 255);
    if (day) ve(-1.4, B.bot, 255);
  };
  for (let i = 0; i < 6; i++) {
    const g = quay + (i * PI) / 3 + PI / 2;
    // hai vệt rung hai bên, lệch nhiều nhất lúc ngân to
    const rung = [0.05, 0.09, 0.11, 0.08, 0.05, 0.03][k];
    for (const s of [-1, 1]) canh(g + s * rung, 0.34, false);
    canh(g, 1, true);
    if (k >= 1) tinhThe(m, doi(n, n, g + PI / 6, R * 0.46 + k * 3), g + PI / 6, 17, 5, 255 * mo);
  }
  if (k >= 2)
    for (let i = 0; i < 18; i++)
      m.sao(...doi(n, n, i * 2.4, 40 + bam(i, 5) * 54), i % 2 ? 1 : 2, B.sang, B.bot, 240 * mo);
  return xenTron(m, [n, n], 99);
}

/** CT-130 Nhất Vấn Thành Băng: vành dấu băng quay quanh trùm khép lại quanh sáu hàn châu, đủ vòng thì hai lớp gai băng dựng toả ra ngoài (nửa cỡ). */
function nhatVan(k) {
  const m = new Man(206, 206);
  const n = 103;
  const mo = [1, 1, 1, 1, 0.62, 0.42, 0.18][k];
  const khep = [0.4, 0.8, 1, 1, 1, 1, 1][k];
  const gaiR = [0, 0, 0.35, 1, 1, 1, 1][k];
  // mặt băng vành khuyên
  const ng = [58, 62, 80, 98, 99, 99, 99][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    const g = atan2(y - n, x - n);
    const b = ng - 2 + 1.6 * sin(g * 11 + 1);
    if (d < 31 || d > b) return null;
    if (d > b - 1.3) return [B.bot, 215 * mo];
    const s = nhieu(x * 0.11, y * 0.11, 17);
    return [s > 0.6 ? B.vua : s > 0.42 ? B.than : B.toi, 104 * mo];
  });
  // hai vành dấu quay ngược nhau: vạch ngắn dài và chấm, không phải chữ
  if (k <= 4)
    for (const [r, so, chieu] of [
      [38, 24, 1],
      [56, 36, -1],
    ]) {
      const q = chieu * k * 0.16;
      net(m, cung(n, n, r - 5, r - 5, q, q + TAU * khep, 90), () => 0.8, [[0, CH.vua, 235]], mo);
      net(m, cung(n, n, r + 5, r + 5, -q, -q + TAU * khep, 90), () => 0.8, [[0, CH.vua, 235]], mo);
      for (let i = 0; i < so * khep; i++) {
        const g = q + (i / so) * TAU;
        const L = [6, 3, 4.5][i % 3];
        if (i % 4 === 3) m.sao(...doi(n, n, g, r), 1, CH.vua, CH.loi, 255 * mo);
        else net(m, [doi(n, n, g, r - L / 2), doi(n, n, g, r + L / 2)], () => 0.9, [[0, CH.loi, 250]], mo); // prettier-ignore
      }
    }
  // gai băng hai lớp, lớp ngoài so le lớp trong
  if (gaiR)
    for (const [r, so, L, w] of [
      [66, 18, 31, 5],
      [44, 12, 25, 4.6],
    ])
      for (let i = 0; i < so; i++) {
        const g = ((i + (so === 12 ? 0.5 : 0)) / so) * TAU + 0.06;
        const l = L * gaiR * (0.82 + 0.18 * bam(i, so));
        if (k >= 5 && bam(i, 3) > 0.55) {
          manh(m, ...doi(n, n, g, r + 12 + k), 4, g + i, [B.bot, B.vua, B.vien], 255 * mo);
          continue;
        }
        tinhThe(m, doi(n, n, g, r), g, l, w * (0.6 + 0.4 * gaiR), 255 * mo);
      }
  // sáu hàn châu
  if (k <= 3)
    for (let i = 0; i < 6 * khep; i++) {
      const [x, y] = doi(n, n, (i / 6) * TAU - PI / 2 + 0.05 * k, 47);
      m.to((u, v) => {
        const d = hypot(u - x, v - y);
        if (d > 4.6) return null;
        if (d > 3.6) return [B.vien, 250];
        return [hypot(u - x + 1.2, v - y + 1.2) < 1.5 ? CH.loi : v < y + 1 ? CH.vua : CH.toi, 255];
      });
    }
  for (let y = 0; y < 206; y++)
    for (let x = 0; x < 206; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 30.5 || d > 99.5) m.data[(y * 206 + x) * 4 + 3] = 0;
    }
  return m;
}

const TU = "tran_uyen_giao";
export const CT_TRAN_UYEN = {
  "CT-127": the(
    TU,
    "tho_tuc",
    154,
    262,
    6,
    [3, 131],
    canhSuong,
    "Trấn Uyên Giao: Hàn Giao Thổ Tức (cone)",
    "hơi lạnh mọc thành ba cành sương muối như dương xỉ loang trên đất, đầu cành kết nụ băng rồi gãy vụn",
    { u: THO_TUC_139 },
  ),
  "CT-128": the(
    TU,
    "han_trieu",
    256,
    60,
    8,
    [2, 30],
    hoNut,
    "Trấn Uyên Giao: Hàn Triều Phúc Hải (line)",
    "mặt hồ băng nứt đôi, khe nước đen toác rộng, tảng băng xô dạt hai bên rồi khe đông lại (vẽ nửa cỡ)",
    { ti_le: 2, u: HAN_TRIEU_139 },
  ),
  "CT-129": the(
    TU,
    "long_ngam",
    204,
    204,
    6,
    [102, 102],
    bongTuyet,
    "Trấn Uyên Giao: Giao Long Ngâm (circleAt)",
    "một bông tuyết sáu cánh khổng lồ ngân rung quanh thân, hình thoi băng ở kẽ cánh văng ra",
    { u: LONG_NGAM_TUYET_139 },
  ),
  "CT-130": the(
    TU,
    "nhat_van",
    206,
    206,
    7,
    [103, 103],
    nhatVan,
    "Trấn Uyên Giao: Nhất Vấn Thành Băng (ring)",
    "hai vành dấu băng quay ngược nhau khép lại quanh sáu hàn châu, rồi hai lớp gai băng toả ra (vẽ nửa cỡ)",
    { ti_le: 2, u: NHAT_VAN_139 },
  ),
};
