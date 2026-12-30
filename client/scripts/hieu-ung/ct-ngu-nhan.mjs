// Hiệu ứng CHIÊU TRÙM lô 18 (#3552): ba chiêu của Ngư Nhân Thống Lĩnh (thép gỉ, xích neo, nước lục lam, răng cá mập).
import { Man, bam, cong, cung, doi, mang, net, nhieu } from "./but.mjs";
import { manh, the, xenLan, xenNon, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin, sqrt } = Math;
const TAU = PI * 2;
const N = {
  bot: 0xffffff,
  sang: 0xa8f0e4,
  vua: 0x3cb0b4,
  than: 0x1c7088,
  toi: 0x124458,
  vien: 0x08202c,
};
const S = { sang: 0xc8d0d4, vua: 0x7c8890, toi: 0x444e58, vien: 0x181e26, gi: 0xb8602c };
const R = { sang: 0xfffdf0, vua: 0xe4dcc0, toi: 0xa89878, vien: 0x3c3428 };

/** Vây lưng cá mập dựng trên mặt nước: gốc giữa (x, y), cao `h`, mũi ngả về sau (trái). */
function vay(m, x, y, h, a) {
  const truoc = cong(
    [x + h * 0.62, y],
    [x + h * 0.1, y - h * 0.62],
    [x - h * 0.42, y - h],
    undefined,
    10,
  );
  const sau = cong(
    [x - h * 0.42, y - h],
    [x - h * 0.2, y - h * 0.42],
    [x - h * 0.5, y],
    undefined,
    8,
  );
  mang(
    m,
    [...truoc, ...sau.slice(1)],
    (u, v) => (v < y - h * 0.62 ? N.toi : u > x - (y - v) * 0.3 ? 0x5c8c9c : 0x34606f),
    N.vien,
    a,
    1.2,
  );
}

/** CT-124 Mãnh Phác: mũi sóng hình lưỡi rìu trước mặt, hai vệt nước xé dài, đàn vây cá mập rượt theo hai bên; hết đà sóng vỡ. */
function manhPhac(k) {
  const m = new Man(170, 92);
  const [nx, ny] = [122, 46];
  const mo = [0.85, 1, 1, 1, 1, 0.95, 0.65, 0.28][k];
  const dai = [34, 62, 92, 114, 114, 110, 96, 84][k];
  // hai dải nước rẽ, loe dần về sau, giữa để trống cho thân trùm
  m.to((x, y) => {
    const u = nx + 20 - x;
    const e = abs(y - ny);
    if (u < 0 || u > dai + 20) return null;
    const ngoai = min(41, 16 + sqrt(u) * 2.5) + 2.6 * nhieu(u * 0.12 + k * 1.3, y > ny ? 3 : 9, 7);
    const trong = ngoai - 11 + 5 * nhieu(u * 0.09 + k, y > ny ? 5 : 2, 4);
    if (e > ngoai || e < trong) return null;
    const a = mo * (1 - max(0, (u - dai * 0.55) / (dai * 0.45 + 20)) * 0.85);
    if (e > ngoai - 1.2) return [N.vien, 220 * a];
    if (e > ngoai - 3.4) return [N.bot, 250 * a];
    const s = nhieu(u * 0.16 + k * 1.7, e * 0.42, 11);
    return [s > 0.62 ? N.sang : s > 0.36 ? N.vua : N.than, 215 * a];
  });
  // mũi sóng: bảy ngọn nước nhọn chụm về trước, ngọn giữa dài nhất, chân sóng cuộn trắng
  if (k < 6)
    for (const i of [-3, 3, -2, 2, -1, 1, 0]) {
      const g = i * 0.36;
      const r = 43.5 - (k < 1 ? 7 : 0) - 2 * sin(k * 2.1 + i);
      const [x0, y0] = doi(nx, ny, g - 0.24, 27);
      const [x1, y1] = doi(nx, ny, g + 0.24, 27);
      const mui = doi(nx, ny, g * 0.86, r);
      const P = [
        ...cong([x0, y0], doi(nx, ny, g - 0.2, 36), mui, undefined, 10),
        ...cong(mui, doi(nx, ny, g + 0.2, 36), [x1, y1], undefined, 10).slice(1),
      ];
      mang(
        m,
        P,
        (u, v) => {
          const d = hypot(u - nx, v - ny);
          return d < 30 ? N.bot : v < (y0 + y1) / 2 - 1 ? N.sang : d > 38 ? N.bot : N.vua;
        },
        N.vien,
        250 * mo,
        1.1,
      );
    }
  // vây cá mập hai bên, nhấp nhô lệch nhịp
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? 1 : -1;
    const u = 40 + i * 20 + ((k * 5) % 9);
    if (u > dai || k > 6) continue;
    const h = (23 - i * 2) * (0.72 + 0.28 * sin(k * 1.9 + i * 1.7));
    const y = ny + (s < 0 ? -19 : 36);
    vay(m, nx - u, y, h, 255 * mo);
    net(m, cung(nx - u, y, h * 0.8, 2.4, 0, PI, 16), () => 0.9, [[0, N.bot, 240]], mo);
  }
  // giọt văng; hết đà thì mũi sóng vỡ thành chùm
  for (let i = 0; i < (k < 5 ? 12 : 20); i++) {
    const g = k < 5 ? PI + (bam(i, 2) - 0.5) * 1.7 : bam(i, 5) * TAU;
    const d =
      k < 5 ? 40 + ((bam(i, 1) * 80 + k * 13) % 76) : 14 + (k - 4) * 8 * (0.5 + bam(i, 8) * 0.7);
    const [x, y] = doi(nx, ny, g, d);
    m.sao(x, ny + (y - ny) * 0.8, i % 3 ? 1 : 2, N.sang, N.bot, 235 * mo);
  }
  return xenLan(m, [nx, ny], 90);
}

/** CT-125 Yêu Hống: tiếng gầm thành một đôi hàm cá mập lao tới, răng hai hàm chĩa vào nhau, cắn khít rồi bật ra. */
function yeuHong(k) {
  const [W, H] = [154, 262];
  const m = new Man(W, H);
  const [nx, ny] = [3, 131];
  const nua = PI / 3;
  const mo = [1, 1, 1, 1, 0.6, 0.28][k];
  // luồng nước mỏng trong nón, có vân dọc theo hướng gầm
  const xa = [58, 98, 134, 146, 148, 148][k];
  m.to((x, y) => {
    const [dx, dy] = [x - nx, y - ny];
    const d = hypot(dx, dy);
    const g = atan2(dy, dx);
    if (abs(g) > nua - 0.03 || d > xa || d < 22) return null;
    const s = nhieu(g * 13, d * 0.05 - k * 0.9, 3);
    return s > 0.55 ? [s > 0.72 ? N.sang : N.vua, 92 * mo * (1 - (d / 150) * 0.45)] : null;
  });
  // dư âm: hai nét cong đứt quãng phía sau hàm răng
  const r1 = [24, 46, 82, 114, 111, 109][k];
  for (const q of [0.4, 0.68])
    if (r1 * q > 24)
      for (const s of [-1, 0, 1])
        net(m, cung(nx, ny, r1 * q, r1 * q, s * 0.62 - 0.22, s * 0.62 + 0.22, 20), (t) => 2 * sin(PI * t) + 0.4, [[0, N.sang, 200]], mo); // prettier-ignore
  // một đôi hàm cong: hàm trong răng chĩa ra, hàm ngoài răng chĩa vào, cắn khít nhất ở khung 3 rồi bật ra
  const khe = [24, 34, 42, 27, 32, 35][k];
  const r2 = min(144, r1 + khe);
  const g0 = nua - 0.08;
  const ham = (r, huong) => {
    const so = Math.round((2 * g0 * r) / 17);
    for (let i = 0; i < so; i++) {
      const g = -g0 + ((i + 0.5) / so) * 2 * g0;
      const b0 = (g0 / so) * 1.02;
      const c = min(khe * 0.72, 23) * (i % 2 ? 0.76 : 1);
      // răng cá mập: tam giác bè, mũi hơi lệch về giữa hàm
      const mui = doi(nx, ny, g * 0.985, r + huong * c);
      mang(
        m,
        [
          [...doi(nx, ny, g - b0, r), 1],
          [...mui, 1],
          [...doi(nx, ny, g + b0, r), 1],
        ],
        (u, v) => {
          const d = abs(hypot(u - nx, v - ny) - r);
          if (d < 5) return R.toi;
          return atan2(v - ny, u - nx) < g - b0 * 0.15 ? R.sang : R.vua;
        },
        R.vien,
        255 * mo,
        1,
      );
    }
    m.to((x, y) => {
      const d = (hypot(x - nx, y - ny) - r) * huong;
      const g = atan2(y - ny, x - nx);
      const day = 7.5 * (1 - 0.45 * (g / g0) ** 2);
      if (abs(g) > g0 || d > 2.4 || d < 2.4 - day) return null;
      if (d < 3.6 - day || d > 1.4 || abs(g) > g0 - 1.3 / r) return [0x3a1020, 255 * mo];
      return [d > -1 ? 0xe08088 : 0xa83c50, 255 * mo];
    });
  };
  ham(r2, -1);
  ham(r1, 1);
  if (k >= 3)
    for (let i = 0; i < 16; i++) {
      const g = -nua + 0.1 + (i / 15) * (2 * nua - 0.2);
      const [x, y] = doi(nx, ny, g, 96 + bam(i, 3) * 40 + (k - 3) * 4);
      if (i % 2) manh(m, x, y, 3.6, g, [R.sang, R.vua, R.vien], 255 * mo);
      else m.sao(x, y, 2, N.sang, N.bot, 240 * mo);
    }
  return xenNon(m, [nx, ny], 149, nua);
}

/** CT-126 Cắm Neo Dậy Sóng: sáu dây xích từ chỗ cắm neo văng căng ra, đất ngập nứt, vòng cột nước dựng lên quanh rồi đổ sập. */
function camNeo(k) {
  const m = new Man(222, 222);
  const n = 111;
  const mo = [1, 1, 1, 0.9, 0.36][k];
  const rs = [34, 66, 90, 104, 107][k];
  // mặt nước loang, tâm thưa để thấy trùm
  m.to((x, y) => {
    const [dx, dy] = [x - n, y - n];
    const d = hypot(dx, dy);
    const g = atan2(dy, dx);
    const b = rs - 2 + 2 * sin(g * 8 + k * 2) + 1.2 * sin(g * 13 - k);
    if (d > b || d < 16) return null;
    if (d > b - 1.2) return [N.vien, 220 * mo];
    if (d > b - 5) return [d > b - 3 ? N.bot : N.sang, 240 * mo];
    const s = nhieu(g * 5 + 20, d * 0.13 - k * 0.8, 6);
    const tham = min(1, d / 60);
    return s > 0.6 ? [N.vua, 150 * mo * tham] : [s > 0.36 ? N.than : N.toi, 118 * mo * tham];
  });
  // xích: mắt xích xen kẽ nằm ngang / dựng cạnh, đầu xích là móc neo
  const L = [30, 74, 98, 98, 98][k];
  if (k <= 3)
    for (let i = 0; i < 6; i++) {
      const g = (i / 6) * TAU + PI / 6;
      const chung = k === 3 ? 5 : 0; // xích chùng lại khi nước đổ
      for (let d = 20, j = 0; d < L - 8; d += 7, j++) {
        const [x, y] = doi(...doi(n, n, g, d), g + PI / 2, chung * sin(d * 0.12 + i));
        const [a, b] = j % 2 ? [4.6, 1.3] : [4.6, 3];
        m.to((u, v) => {
          const p = (u - x) * cos(g) + (v - y) * sin(g);
          const q = -(u - x) * sin(g) + (v - y) * cos(g);
          const e = hypot(p / a, q / b);
          if (e > 1.22) return null;
          if (e > 0.98) return [S.vien, 250 * mo];
          if (!(j % 2) && e < 0.42) return null;
          return [bam(i, j) > 0.72 ? S.gi : q < 0 ? S.sang : S.vua, 255 * mo];
        });
      }
      const [x, y] = doi(n, n, g, L - 8);
      for (const [day, c] of [
        [3.6, S.vien],
        [2.4, i % 2 ? S.gi : S.sang],
      ]) {
        net(m, [doi(x, y, g + PI, 5), doi(x, y, g, 6)], () => day, [[0, c, 255]], mo);
        for (const s of [-1, 1])
          net(
            m,
            cong(
              doi(x, y, g, 6),
              doi(x, y, g + s * 0.95, 13),
              doi(x, y, g + s * 2.1, 11),
              undefined,
              14,
            ),
            (t) => day * (1 - t * 0.55),
            [[0, c, 255]],
            mo,
          );
      }
    }
  // mười hai cột nước, cột xa vẽ trước; chiều cao kẹp để đỉnh không vượt vòng đòn
  const caoK = [0, 0.45, 1, 0.55, 0][k];
  const cot = Array.from({ length: 12 }, (_, i) => doi(n, n, (i / 12) * TAU, i % 2 ? 86 : 74));
  cot.sort((a, b) => a[1] - b[1]);
  if (caoK)
    for (const [i, [x, y]] of cot.entries()) {
      const tran = y - n + sqrt(max(0, 105 ** 2 - (abs(x - n) + 7) ** 2));
      const h = min(tran, 46) * caoK * (0.85 + 0.15 * bam(i, 9));
      const w = 6.5 + bam(i, 4) * 1.5;
      if (h < 6) continue;
      const P = [
        [x - w, y],
        [x - w * 0.62, y - h * 0.5],
        [x - w * 1.05, y - h * 0.86],
        [x - w * 0.3, y - h, 1],
        [x + w * 0.35, y - h * 0.9],
        [x + w * 1.05, y - h * 0.94],
        [x + w * 0.62, y - h * 0.45],
        [x + w, y],
      ];
      mang(
        m,
        P,
        (u, v) => {
          const t = (y - v) / h;
          if (t > 0.78) return N.bot;
          const s = ((u - x) / w + nhieu(v * 0.2 + k * 2, i, 2) * 0.7 + 3) % 0.8;
          return s < 0.2 ? N.sang : u > x + w * 0.3 ? N.than : N.vua;
        },
        N.vien,
        250 * mo,
        1.1,
      );
      net(m, cung(x, y, w + 3, 3.4, 0, TAU, 24), () => 1.1, [[0, N.bot, 245]], mo);
      if (k >= 2)
        for (const s of [-1, 1]) m.sao(x + s * (w + 3), y - h * 0.8, 1, N.sang, N.bot, 240 * mo);
    }
  if (k >= 3)
    for (let i = 0; i < 26; i++) {
      const [x, y] = doi(n, n, i * 2.4, 48 + bam(i, 6) * 54);
      m.sao(x, y, i % 3 ? 1 : 2, N.sang, N.bot, 245 * mo);
    }
  return xenTron(m, [n, n], 109);
}

const NN = "ngu_nhan_thong_linh";
export const CT_NGU_NHAN = {
  "CT-124": the(
    NN,
    "manh_phac",
    170,
    92,
    8,
    [122, 46],
    manhPhac,
    "Ngư Nhân Thống Lĩnh: Mãnh Phác (charge)",
    "mũi sóng lưỡi rìu xé hai vệt nước dài, đàn vây cá mập rượt theo hai bên, hết đà sóng vỡ tung",
    { bam: true },
  ),
  "CT-125": the(
    NN,
    "yeu_hong",
    154,
    262,
    6,
    [3, 131],
    yeuHong,
    "Ngư Nhân Thống Lĩnh: Yêu Hống (cone)",
    "tiếng gầm thành đôi hàm cá mập khổng lồ lao tới, há ra rồi cắn khít, bật ra răng rụng và bọt nước",
  ),
  "CT-126": the(
    NN,
    "cam_neo",
    222,
    222,
    5,
    [111, 111],
    camNeo,
    "Ngư Nhân Thống Lĩnh: Cắm Neo Dậy Sóng (circleAt)",
    "sáu dây xích gỉ văng căng ra từ chỗ cắm neo, mười hai cột nước dựng quanh trùm rồi đổ sập",
  ),
};
