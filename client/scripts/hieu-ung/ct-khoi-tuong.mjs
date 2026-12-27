// Hiệu ứng CHIÊU TRÙM lô 10 (#2894, mục 100.4): ba chiêu của Cổ Chiến Khôi Tướng (đồng cổ lên rỉ xanh, tua đỏ, lửa rèn). Không vẽ thân trùm.
import { Man, bam, cung, doi, mang, net } from "./but.mjs";
import { DO, bui, manh, the, xenLan, xenNon } from "./ct-but.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const C = { trang: 0xfff0c4, sang: 0xf0bc64, vua: 0xb87830, than: 0x7c4c20, vien: 0x2c1808 };
const X = { sang: 0x8cd8b8, vua: 0x4c9880, toi: 0x285c50 };
const L = { trang: 0xffffe0, sang: 0xffc048, vua: 0xf06820, toi: 0xa02c10 };
const TUA = { sang: 0xf05848, vua: 0xb81c28, toi: 0x5c0c18 };
const THEP = { trang: 0xffffff, sang: 0xdce8f0, vua: 0x98a8b8, toi: 0x506070 };

/** CT-64 Cổ Chiến Trảm: MỘT thanh đại đao đồng cán dài quét trọn nửa vòng từ trên xuống, vệt lửa rèn theo sau, đất bị xẻ một rãnh cong. */
function daiDao(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const G = [-47, -24, 10, 42, 47, 47][k] * DO;
  const mo = [1, 1, 1, 1, 0.7, 0.28][k];
  const G0 = -56 * DO;
  // vệt quét: ba lớp mỏng dần về sau
  if (k >= 1)
    m.to((x, y) => {
      const [dx, dy] = [x - nx, y - ny];
      const r = hypot(dx, dy);
      const g = atan2(dy, dx);
      if (g < G0 || g > G || r > 147) return null;
      const t = (g - G0) / (G - G0); // 0 đuôi vệt .. 1 sát lưỡi
      const trong = 147 - 12 - 40 * t;
      if (r < trong) return null;
      const q = (r - trong) / (147 - trong);
      if (q > 0.9 && t > 0.1) return [L.trang, 240 * mo * (0.4 + 0.6 * t)];
      const soi = (r * 0.21 + g * 1.4 + 20) % 1;
      if (soi < 0.2) return [L.sang, 215 * mo * t];
      return [q > 0.55 ? L.vua : L.toi, 128 * mo * (0.25 + 0.75 * t)];
    });
  // rãnh đất bị xẻ + tia lửa
  if (k >= 2) {
    net(m, cung(nx, ny, 84, 84, G0 + 0.12, G - 0.1, 60), (t) => 0.6 + 1.6 * sin(PI * t), [[0, C.vien, 235]], mo); // prettier-ignore
    for (let i = 0; i < 16; i++) {
      const g = G0 + 0.15 + (i / 15) * (G - G0 - 0.25);
      const r = 84 + (i % 2 ? 1 : -1) * (5 + (k - 2) * 5 + bam(i, 1) * 5);
      if (i % 3) m.sao(...doi(nx, ny, g, r), 1, L.sang, L.trang, 250 * mo);
      else manh(m, ...doi(nx, ny, g, r), 3.6, i, [C.sang, C.than, C.vien], 255 * mo);
    }
  }
  if (k <= 4) {
    const a = k === 4 ? 200 : 255;
    // u dọc cán ra mũi, v theo chiều chém
    const q = (u, v) => doi(...doi(nx, ny, G, u), G + PI / 2, v);
    net(m, [q(6, 0), q(98, 0)], () => 3.1, [[0, C.vien, a]]);
    net(m, [q(6, -0.6), q(98, -0.6)], () => 1.7, [[0, X.vua, a]]);
    for (const u of [22, 46, 70]) net(m, [q(u, -3.4), q(u, 3.4)], () => 1.5, [[0, C.sang, a]]);
    // tua đỏ bị gió kéo ngược chiều chém
    for (let i = 0; i < 4; i++)
      net(
        m,
        [q(90 - i * 2.4, -2), q(84 - i * 5, -10 - i), q(80 - i * 7, -20 - (i % 2) * 4)],
        (t) => 2.4 - t * 1.6,
        [
          [0.55, TUA.sang, a],
          [0, i % 2 ? TUA.vua : TUA.toi, a],
        ],
      );
    // lưỡi đại đao: bụng cong, sống có móc
    mang(
      m,
      [
        [...q(94, 5), 1],
        q(108, 17),
        q(127, 20),
        [...q(147, 3), 1],
        q(131, 4),
        q(120, -3),
        [...q(114, -12), 1],
        [...q(107, -4), 1],
        [...q(94, -6), 1],
      ],
      (x, y, e) => {
        const [dx, dy] = [x - nx, y - ny];
        const v = -dx * sin(G) + dy * cos(G);
        const u = dx * cos(G) + dy * sin(G);
        if (v > 5 && e < 3) return THEP.trang;
        if (v > 7) return THEP.sang;
        if (abs(hypot(u - 112, v - 3) - 3.4) < 1) return C.sang;
        return v > 0 ? THEP.vua : (u * 0.31) % 1 < 0.4 ? X.vua : C.vua;
      },
      C.vien,
      a,
      1.2,
    );
    net(m, [q(95, -7), q(95, 7)], () => 2.3, [[0.4, C.sang, a], [0, C.vien, a]]); // prettier-ignore
  }
  return xenNon(m, [nx, ny], 149, PI / 3);
}

/** CT-65 Phá Quân Kích: phương thiên kích đồng khổng lồ lao trước, hai dải lửa rèn kéo sau hai lưỡi nguyệt, sóng xung kích gấp thành mũi tên. */
function phaQuan(k) {
  const m = new Man(212, 92);
  const [nx, ny] = [165, 46];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.62, 0.26][k];
  const p = ((k - 2) / 4) * TAU;
  const lui = [22, 8, 0, 0, 0, 0, 0, 0][k];
  // sóng xung kích hình mũi tên, trôi về sau
  if (k >= 1)
    for (let i = 0; i < 4; i++) {
      const t = (i + ((((k - 2) / 4) % 1) + 1)) / 4 - 0.25; // 0..1 dọc đường lao
      const x0 = nx + 40 - t * 118;
      const mm = mo * (1 - t) ** 0.7 * min(1, t * 5 + 0.35);
      for (const s of [-1, 1])
        net(
          m,
          [
            [x0, ny + s * 5],
            [x0 - 26, ny + s * 24],
            [x0 - 62, ny + s * 40],
          ],
          (q) => 0.7 + 2.3 * sin(PI * min(1, q + 0.12)),
          [
            [0.6, L.trang, 235],
            [0.25, L.sang, 200],
            [0, L.vua, 140],
          ],
          mm,
        );
    }
  // khói bụi cuộn hai bên vệt
  for (let i = 0; i < 8; i++) {
    const x = 14 + ((i * 17 + 200 - (k % 4) * 17) % 136);
    bui(m, x, ny + (i % 2 ? 1 : -1) * (25 + bam(i, 2) * 7), 8, 105 * mo * (0.4 + x / 200), C.sang);
  }
  if (k <= 5) {
    const e = -lui;
    net(m, [[20 + e, ny], [nx + 8 + e, ny]], () => 3.6, [[0, C.vien, 255]], mo); // prettier-ignore
    net(m, [[21 + e, ny - 0.8], [nx + 8 + e, ny - 0.8]], () => 2.2, [[0.5, X.sang, 255], [0, X.vua, 255]], mo); // prettier-ignore
    for (const x of [34, 70, 106, 140])
      net(m, [[x + e, ny - 4.4], [x + e, ny + 4.4]], () => 1.8, [[0, C.sang, 255]], mo); // prettier-ignore
    const bx = nx + e;
    // hai dải lửa rèn kéo dài từ hai lưỡi nguyệt, lượn sóng về sau và nhỏ dần
    for (const s of [-1, 1]) {
      const D = Array.from({ length: 61 }, (_, i) => {
        const t = i / 60;
        return [bx - 14 - t * 128, ny + s * (22 - 7 * t + 5 * t * sin(t * 13 - p + s))];
      });
      net(
        m,
        D,
        (t) => 5.4 * (1 - t) ** 0.8 + 0.4,
        [
          [0.72, L.trang, 250],
          [0.42, L.sang, 245],
          [0, L.vua, 190],
        ],
        mo,
      );
      // lưỡi lửa tách khỏi dải
      for (let i = 0; i < 4; i++) {
        const [x, y] = D[((i * 14 + (k % 4) * 3.5) | 0) + 4];
        net(m, [[x, y], [x - 9, y + s * 4], [x - 17, y + s * 5]], (t) => 2.2 * (1 - t) + 0.3, [[0.5, L.sang, 245], [0, L.toi, 225]], mo); // prettier-ignore
      }
    }
    // hai lưỡi nguyệt hai bên
    for (const s of [-1, 1])
      mang(
        m,
        [
          [bx - 2, ny + s * 3, 1],
          [bx - 8, ny + s * 13],
          [bx - 20, ny + s * 26, 1],
          [bx + 2, ny + s * 27],
          [bx + 17, ny + s * 21],
          [bx + 27, ny + s * 9, 1],
          [bx + 12, ny + s * 12],
          [bx + 7, ny + s * 3, 1],
        ],
        (_x, y, d) =>
          d < 2.6 && abs(y - ny) > 11
            ? THEP.trang
            : abs(y - ny) > 15
              ? THEP.sang
              : s < 0
                ? C.sang
                : C.vua,
        C.vien,
        255 * mo,
        1.2,
      );
    // mũi giáo
    mang(
      m,
      [
        [bx + 43, ny, 1],
        [bx + 27, ny - 7],
        [bx + 14, ny - 8, 1],
        [bx + 7, ny - 3, 1],
        [bx + 7, ny + 3, 1],
        [bx + 14, ny + 8, 1],
        [bx + 27, ny + 7],
      ],
      (_x, y) => (abs(y - ny) < 1.2 ? C.sang : y < ny ? THEP.trang : THEP.vua),
      C.vien,
      255 * mo,
      1.2,
    );
    // tua đỏ sau cổ kích
    for (let i = 0; i < 5; i++) {
      const w = sin(p + i * 1.3) * 3;
      net(
        m,
        [
          [bx - 1, ny + (i - 2) * 1.6],
          [bx - 14, ny + (i - 2) * 4 + w],
          [bx - 27 - (i % 2) * 5, ny + (i - 2) * 5.4 - w],
        ],
        (t) => 2.5 - 1.8 * t,
        [
          [0.55, TUA.sang, 255],
          [0, i % 2 ? TUA.vua : TUA.toi, 250],
        ],
        mo,
      );
    }
  } else {
    // dừng: kích vỡ thành bánh răng và mảnh đồng bắn toả
    for (let i = 0; i < 18; i++) {
      const g = i * 0.349;
      const r = (k - 5) * 9 + bam(i, 6) * 22;
      const [x, y] = doi(nx - 6, ny, g, r);
      manh(m, x, y, i % 3 ? 3.6 : 5, i, i % 3 ? [C.sang, C.than, C.vien] : [THEP.trang, X.vua, X.toi], 255 * mo); // prettier-ignore
    }
    for (let i = 0; i < 7; i++)
      m.sao(20 + i * 20, ny + sin(i * 2) * 14, 2, L.sang, L.trang, 240 * mo);
  }
  return xenLan(m, [nx, ny], 90);
}

/** Tấm khiên đồng chữ nhật: khung sáng, đinh tròn giữa. */
function khien(m, x, day, w, h, a) {
  if (h < 2.5) return;
  mang(
    m,
    [
      [x - w, day, 1],
      [x - w, day - h, 1],
      [x + w, day - h, 1],
      [x + w, day, 1],
    ],
    (u, v, e) => {
      if (e < 2) return C.sang;
      const d = hypot(u - x, (v - day + h / 2) * 1.2);
      if (d < 2.2) return C.trang;
      if (d < 3.3) return C.vien;
      return u < x ? X.vua : X.toi;
    },
    C.vien,
    a,
    0.9,
  );
}
/** CT-66 Liên Quân Trận: hai hàng khiên đồng dựng dọc hai mép đường, từng đợt giáo từ khe khiên đâm chéo khép vào nhau rồi rút, chạy dần tới cuối. */
function lienQuan(k) {
  const m = new Man(232, 60);
  const [nx, ny] = [4, 30];
  const mo = [1, 1, 1, 1, 1, 0.92, 0.6, 0.25][k];
  const toi = [40, 88, 136, 184, 224, 224, 224, 224][k];
  // nền: hàng mũi tên hành quân, mỏng
  m.to((x, y) => {
    const dy = abs(y - ny);
    if (x < nx || x > toi || dy > 26) return null;
    const c = (((x + dy * 0.7) / 18 - k * 0.5) % 1) + 1;
    return c % 1 < 0.34 ? [L.vua, 122 * mo] : [C.than, 66 * mo];
  });
  const N = 10;
  const lenCua = (i) => {
    const q = (toi + max(0, k - 4) * 48 - (nx + 10 + i * 22)) / 48;
    return q < 0 ? 0 : q < 0.5 ? 0.6 : 1;
  };
  const vut = (i) => {
    const q = (toi + max(0, k - 4) * 48 - (nx + 10 + i * 22)) / 48;
    return q < 0.42 ? 0 : q < 0.95 ? 0.55 : q < 1.9 ? 1 : q < 2.9 ? 0.62 : 0.3; // đâm rồi rút: đợt giáo chạy dọc đường
  };
  for (let i = 0; i < N; i++) khien(m, nx + 11 + i * 22, ny - 11, 9.6, 15.5 * lenCua(i), 255 * mo);
  // giáo: chẵn từ trên xuống, lẻ từ dưới lên, ngả về trước
  for (let i = 0; i < N; i++)
    for (const s of [-1, 1]) {
      const t = vut(i);
      if (!t) continue;
      const goc = [nx + (s < 0 ? 0 : 11) + i * 22, ny + s * 20];
      const mui = [goc[0] + 16 * t, goc[1] - s * 26 * t];
      const g = atan2(mui[1] - goc[1], mui[0] - goc[0]);
      net(m, [goc, mui], () => 1.7, [[0, C.vien, 250]], mo);
      net(m, [goc, mui], () => 0.8, [[0, C.sang, 255]], mo);
      const q = (u, v) => doi(...doi(...mui, g, u), g + PI / 2, v);
      mang(
        m,
        [[...q(6, 0), 1], q(-1, 2.9), [...q(-5, 1), 1], [...q(-5, -1), 1], q(-1, -2.9)],
        (_x, _y, e) => (e > 1.6 ? THEP.sang : THEP.trang),
        C.vien,
        255 * mo,
        0.8,
      );
      if (t === 1 && k <= 5) m.sao(...q(5, 0), 2, L.sang, L.trang, 245 * mo);
      net(m, [q(-6, 0), q(-9, 3.4)], (z) => 1.5 - z, [[0, TUA.sang, 255]], mo);
    }
  for (let i = 0; i < N; i++)
    khien(m, nx + 11 + i * 22, ny + 26.6, 9.6, 10.5 * lenCua(i), 255 * mo);
  // tan: tia lửa rèn bay dọc
  if (k >= 5)
    for (let i = 0; i < 16; i++)
      m.sao(nx + 8 + i * 13.5, ny + (bam(i, k) - 0.5) * 36, 1, L.sang, L.trang, 250 * mo);
  for (let y = 0; y < 60; y++)
    for (let x = 0; x < 232; x++)
      if (abs(y + 0.5 - ny) > 27.4 || x > 226) m.data[(y * 232 + x) * 4 + 3] = 0;
  return m;
}

const KT = "co_chien_khoi_tuong";
export const CT_KHOI_TUONG = {
  "CT-64": the(
    KT,
    "co_chien_tram",
    154,
    262,
    6,
    [3, 131],
    daiDao,
    "Cổ Chiến Khôi Tướng: Cổ Chiến Trảm (cone)",
    "một thanh đại đao đồng cán dài quét từ trên xuống, vệt lửa rèn theo lưỡi, đất bị xẻ rãnh cong",
  ),
  "CT-65": the(
    KT,
    "pha_quan_kich",
    212,
    92,
    8,
    [165, 46],
    phaQuan,
    "Cổ Chiến Khôi Tướng: Phá Quân Kích (charge)",
    "phương thiên kích đồng khổng lồ lao trước, hai dải lửa rèn kéo sau hai lưỡi nguyệt, sóng xung kích gấp thành mũi tên",
    { bam: true, pha: { lap: [2, 5] } },
  ),
  "CT-66": the(
    KT,
    "lien_quan_tran",
    232,
    60,
    8,
    [4, 30],
    lienQuan,
    "Cổ Chiến Khôi Tướng: Liên Quân Trận (line)",
    "hai hàng khiên đồng dựng dọc hai mép đường, từng đợt giáo từ khe khiên đâm chéo rồi rút, chạy dần tới cuối (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
};
