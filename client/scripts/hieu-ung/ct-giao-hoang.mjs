// Hiệu ứng CHIÊU TRÙM lô 9 (#2894, mục 100.4): bốn chiêu của Giao Hoàng (nước chàm sâu, vây và lân viền vàng, ngọc trai).
// Ba chiêu trùng tên với Trầm Uyên Lão Giao / Long Huyết Giao Vương nên cố ý khác hẳn dáng. KHÔNG vẽ đầu rồng (Dev I làm mẫu đầu, mục 106.5).
import { Man, bam, cong, cung, doi, mang, net, nhieu } from "./but.mjs";
import { khungHuong, manh, the, xenTron } from "./ct-but.mjs";
import { LONG_NGAM_139, LONG_TUC_139 } from "./ct-chuan-139-lo1.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const C = {
  bot: 0xffffff,
  sang: 0xa8d8ff,
  vua: 0x4a84e0,
  than: 0x2c4cb0,
  toi: 0x1c2c78,
  vien: 0x0c1238,
};
const V = { trang: 0xfffbd8, sang: 0xffdc6c, vua: 0xe0a028, toi: 0x8c5414 };

/** CT-53 Hàn Triều Phúc Hải: chín vây lưng khổng lồ lần lượt xé nước dựng lên rồi lặn xuống dọc đường, hai mép rẽ sóng. */
function vayRe(k, huong = "phai") {
  const K = khungHuong(huong, 250, 60, [2, 30]); // đánh lên / xuống: nước theo hướng đòn, vây vẫn dựng thẳng
  const m = new Man(K.w, K.h);
  const [nx, ny] = [2, 30];
  const X = [30, 72, 116, 160, 204, 238, 246, 246][k];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.6, 0.26][k];
  // mặt nước chàm phía sau vây: trong, có gợn dài
  m.to((X0, Y0) => {
    const [x, y] = K.vao(X0, Y0);
    const dy = abs(y - ny);
    const mep = min(26, 6 + (X - x) * 0.5) - 3 * nhieu(x * 0.12, y > ny ? 3 : 8, 5);
    if (x < nx || x > X || dy > mep) return null;
    const dam = mo * max(0.5, 1 - (X - x) / 420);
    if (dy > mep - 1) return [C.vien, 200 * dam];
    if (dy > mep - 3) return [C.bot, 235 * dam];
    const s = nhieu(x * 0.05 - k * 0.4, y * 0.3, 2);
    return s > 0.56 ? [0x5a68f0, 118 * dam] : [s > 0.42 ? 0x3c34c8 : 0x241c88, 158 * dam]; // vệt nước loang sáng, trong hơn
  });
  for (let n = 0; n < 9; n++) {
    const i = huong === "len" ? 8 - n : n; // vây xa vẽ trước
    const doc = 16 + i * 26.5; // chỗ của vây dọc đường
    const q = ([30, 72, 116, 160, 204, 246, 289, 330][k] - doc) / 43; // số khung đã qua kể từ lúc trồi
    if (q < -0.1) continue;
    const len = q < 0.5 ? 0.7 : q < 1.3 ? 1 : max(0, 1 - (q - 1.3) * 0.8);
    // gốc vây: tờ hướng phải ở gần mép dưới; đánh lên / xuống ở giữa đường, lùi / tiến để thân vây nằm giữa chỗ của nó, không vượt hai đầu đường
    const [x, day] =
      huong === "phai"
        ? [doc, ny + 17]
        : K.ra(huong === "len" ? min(doc - 17, 247 - 43 * len) : doc + 8, ny);
    if (len > 0.12) {
      // vây quạt: năm tia xương vàng xoè ngả về sau, màng giữa hai tia lõm vào
      const h = 43 * len * (0.88 + 0.12 * sin(i * 2.1));
      const goc = [x + 5, day];
      const tia = [0, 1, 2, 3, 4].map((j) =>
        doi(...goc, -PI / 2 + 0.16 - j * 0.33, h * [0.74, 1, 0.92, 0.72, 0.5][j]),
      );
      const P = [[x + 10, day, 1]];
      for (const [j, t] of tia.entries()) {
        P.push([...t, 1]);
        const s = tia[j + 1];
        if (s)
          P.push([
            goc[0] + ((t[0] + s[0]) / 2 - goc[0]) * 0.74,
            day + ((t[1] + s[1]) / 2 - day) * 0.74,
          ]);
      }
      P.push([x - 9, day, 1]);
      mang(
        m,
        P,
        (u, v) => {
          const d = hypot(u - goc[0], v - goc[1]) / h;
          return d > 0.72 ? C.sang : d > 0.42 ? C.vua : C.than;
        },
        C.vien,
        255 * mo,
        1.2,
      );
      for (const t of tia) net(m, [goc, t], (q) => 1.2 - q * 0.6, [[0, V.sang, 255]], mo);
    }
    // nước toé hai bên gốc vây
    if (q < 3.2)
      for (const s of [-1, 1])
        net(
          m,
          cong(
            [x + 10, day - 1],
            [x + s * 9, day - 9 * len - 2],
            [x + s * 16, day + 2],
            undefined,
            16,
          ),
          (t) => 2.1 * sin(PI * t) + 0.5,
          [
            [0.5, C.bot, 250],
            [0, C.sang, 235],
          ],
          mo * max(0.35, 1 - q * 0.22),
        );
  }
  if (k >= 4)
    for (let i = 0; i < 14; i++) {
      const [x, y] = doi(...K.ra(X - 14, ny), i * 0.449, 8 + (k - 3) * 4 + bam(i, 4) * 6);
      m.sao(x, y, 1, C.sang, C.bot, 245 * mo);
    }
  for (let y = 0; y < K.h; y++)
    for (let x = 0; x < K.w; x++) {
      const [u, v] = K.vao(x + 0.5, y + 0.5);
      if (abs(v - ny) > 27.4 || u > 248) m.data[(y * K.w + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-54 Long Tức Phúc Hải: mười bốn xoáy nước hai hàng mở ra quanh trùm, mắt xoáy đen, cánh xoáy bọt trắng; lạnh dần thành hoa băng. */
function vanXoay(k) {
  const m = new Man(258, 258);
  const n = 129;
  const mo = [1, 1, 1, 0.8, 0.32][k];
  // mặt biển chàm hình vành khuyên, hai mép sóng gợn
  const tr = 37 + 3 * (k % 2);
  const ng = [66, 108, 124, 125, 125][k];
  m.to((x, y) => {
    const [dx, dy] = [x - n, y - n];
    const d = hypot(dx, dy);
    const g = atan2(dy, dx);
    const a = tr + 2.5 * sin(g * 7 + k);
    const b = ng - 3 + 2.6 * sin(g * 9 - k) + 1.2 * sin(g * 17 + k * 2);
    if (d < a || d > b) return null;
    if (d > b - 1.2) return [C.vien, 210 * mo];
    if (d > b - 4 || d < a + 1.6) return [C.bot, 230 * mo];
    const s = nhieu(g * 6 + d * 0.03 + 40, d * 0.16 - k * 0.5, 4);
    return [s > 0.66 ? C.vua : s > 0.4 ? C.than : C.toi, 112 * mo];
  });
  const xoay = (cx, cy, R, hat, chieu) => {
    if (R < 4) return;
    m.to((x, y) => {
      const [dx, dy] = [x - cx, y - cy];
      const d = hypot(dx, dy) / R;
      if (d > 1) return null;
      const g = atan2(dy, dx) * chieu;
      const c = (((g * 3) / TAU + d * 1.25 - k * 0.42 + hat) % 1) + 2;
      const v = c % 1;
      if (d < 0.17) return [C.vien, 235 * mo];
      if (v < 0.2 * (1.05 - d) + 0.05) return [C.bot, 250 * mo];
      if (v < 0.36 - 0.2 * d) return [C.sang, 150 * mo];
      return d > 0.86 ? null : [v < 0.6 ? C.than : C.toi, 40 * mo];
    });
    // hoa băng sáu cánh kết ở mắt xoáy
    if (k >= 2)
      for (let j = 0; j < 6; j++) {
        const g = (j * PI) / 3 + hat;
        const L = R * [0, 0, 0.36, 0.56, 0.6][k];
        net(m, [[cx, cy], doi(cx, cy, g, L)], (t) => 1.5 * (1 - t) + 0.5, [[0, C.bot, 255]], mo);
        for (const s of [-1, 1]) {
          const p = doi(cx, cy, g, L * 0.6);
          net(m, [p, doi(...p, g + s * 0.9, L * 0.32)], () => 0.6, [[0, C.sang, 250]], mo);
        }
      }
  };
  const mR = [0.45, 0.8, 1, 1, 1][k];
  const nR = [0, 0.46, 1, 1, 1][k];
  for (let i = 0; i < 5; i++)
    xoay(...doi(n, n, (i / 5) * TAU - 0.3 + k * 0.05, 57), 19.5 * mR, i * 0.37, 1);
  for (let i = 0; i < 9; i++)
    xoay(...doi(n, n, (i / 9) * TAU + 0.1 - k * 0.04, 96), 24 * nR, i * 0.29, -1);
  // lân vàng bị nước hất lên giữa các xoáy
  if (k >= 1 && k <= 3)
    for (let i = 0; i < 9; i++)
      manh(
        m,
        ...doi(n, n, ((i + 0.5) / 9) * TAU + 0.1, 72 + k * 9),
        4.2,
        i + k,
        [V.sang, V.vua, V.toi],
        255 * mo,
      );
  for (let y = 0; y < 258; y++)
    for (let x = 0; x < 258; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 35.5 || d > 127.5) m.data[(y * 258 + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-55 Giao Long Ngâm: viên long châu rung lên, mặt nước bắn thành MỘT vương miện mười sáu chóp nở rộng, đầu chóp đậu hạt vàng. */
function vuongMien(k) {
  const m = new Man(204, 204);
  const n = 102;
  const R = [20, 42, 62, 76, 80, 81][k];
  const mo = [1, 1, 1, 1, 0.62, 0.26][k];
  // gợn đã qua
  for (const q of [0.42, 0.7])
    if (R * q > 16) net(m, cung(n, n, R * q, R * q, 0, TAU), () => 1.2, [[0, C.sang, 118]], mo);
  // vành nước: mỗi chóp một lưỡi cong loe ra
  const SO = 16;
  const buoc = TAU / SO;
  const mep = (g) => {
    const t = abs(((g / buoc) % 1) - 0.5) * 2; // 0 giữa chóp .. 1 kẽ
    const i = Math.floor(g / buoc) % SO;
    const cao = (i % 2 ? 11 : 17.5) * min(1, 0.55 + k * 0.2);
    return R + cao * (1 - t) ** 1.7;
  };
  m.to((x, y) => {
    const [dx, dy] = [x - n, y - n];
    const d = hypot(dx, dy);
    const ng = mep((atan2(dy, dx) + TAU) % TAU);
    const tr = R - 6.5;
    if (d > ng + 1.2 || d < tr - 1.2) return null;
    if (d > ng || d < tr) return [C.vien, 245 * mo];
    const t = (d - tr) / (ng - tr);
    return [d < tr + 2 ? V.sang : t > 0.72 ? C.bot : t > 0.4 ? C.sang : C.vua, 250 * mo];
  });
  for (let i = 0; i < SO; i++) {
    const g = (i + 0.5) * buoc;
    const [x, y] = doi(n, n, g, min(95, mep(g) + 3 + (k >= 4 ? 2 : 0)));
    const z = i % 2 ? 2.3 : 3.3;
    m.to((u, v) => {
      const d = hypot(u - x, v - y);
      if (d > z) return null;
      return [d > z - 1 ? V.toi : u < x && v < y ? V.trang : V.sang, 255 * mo];
    });
  }
  // long châu ở giữa, sáng nhất lúc đầu
  if (k <= 4) {
    const z = [11, 10, 9, 8, 7][k];
    m.to((u, v) => {
      const d = hypot(u - n, v - n);
      if (d > z) return null;
      if (d > z - 1.3) return [V.toi, 250 * mo];
      const s = hypot(u - n + 3, v - n + 3) / z;
      return [s < 0.35 ? 0xffffff : s < 0.75 ? V.trang : C.sang, 250 * mo];
    });
    if (k <= 2)
      for (let i = 0; i < 8; i++)
        net(
          m,
          [doi(n, n, i * (TAU / 8), z + 3), doi(n, n, i * (TAU / 8), min(R - 9, z + 9))],
          (t) => 1.4 * (1 - t) + 0.3,
          R - 9 > z + 3 ? [[0, V.sang, 245]] : [],
        );
  }
  return xenTron(m, [n, n], 99);
}

/** CT-56 Cổ Lân Hộ Thể: sáu phiến cổ lân lớn viền vàng xoay quanh thân như bình phong, phiến sau khuất thân, phiến trước nằm thấp. */
function coLan(k) {
  const m = new Man(116, 116);
  const [nx, ny] = [58, 60];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.75, 0.3][k];
  const len = [0.4, 0.8, 1, 1, 1, 1, 1, 1][k];
  const quay = (k - 2) * (PI / 12);
  const xa = k <= 5 ? 0 : (k - 5) * 5;
  const ds = Array.from({ length: 6 }, (_, i) => {
    const g = quay + (i * PI) / 3 + 0.2;
    return { i, c: cos(g), s: sin(g) };
  }).sort((a, b) => a.s - b.s);
  // vầng nước mảnh dưới chân
  net(m, cung(nx, ny + 33, 42 * len, 11, 0, TAU), () => 1.1, [[0, C.sang, 200]], mo);
  for (const { i, c, s } of ds) {
    const [x, y] = [nx + c * (39 * len + xa), ny + 4 + s * 21];
    const w = 4 + 7.5 * abs(s) ** 0.7 + 2;
    const h = 17 * (0.9 + 0.12 * s) * (0.6 + 0.4 * len);
    const P = [
      [x - w, y - h * 0.7],
      [x, y - h, 1],
      [x + w, y - h * 0.7],
      [x + w * 0.96, y + h * 0.25],
      [x, y + h, 1],
      [x - w * 0.96, y + h * 0.25],
    ];
    mang(
      m,
      P,
      (u, v, e) => {
        if (e < 2.6) return e < 1.8 ? V.vua : V.sang;
        // vân mọc đồng tâm từ gốc lân (đỉnh trên) xuống mép
        const d = hypot((u - x) / w, (v - y + h) / (h * 2));
        if (d < 0.2) return V.sang;
        if ((d * 4.6) % 1 < 0.2) return C.sang;
        return u < x ? C.vua : s < 0 ? C.toi : C.than;
      },
      C.vien,
      (s < 0 ? 235 : 255) * mo,
    );
    // ánh sáng lướt qua từng phiến
    if (k >= 2 && k <= 5 && (i + k) % 3 === 0) m.sao(x, y - h * 0.45, 3, V.trang, 0xffffff, 255);
  }
  if (k >= 6)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU;
      manh(
        m,
        nx + cos(g) * (30 + xa),
        ny + 2 + sin(g) * (24 + xa),
        2.6,
        i,
        [V.sang, V.vua, V.toi],
        255 * mo,
      );
    }
  return m;
}

const GH = "giao_hoang";
export const CT_GIAO_HOANG = {
  "CT-53": the(
    GH,
    "han_trieu",
    250,
    60,
    8,
    [2, 30],
    vayRe,
    "Giao Hoàng: Hàn Triều Phúc Hải (line)",
    "chín vây lưng khổng lồ gân vàng lần lượt xé nước dựng lên rồi lặn dọc đường, hai mép rẽ sóng (vẽ nửa cỡ)",
    { ti_le: 2, doc: true },
  ),
  "CT-54": the(
    GH,
    "long_tuc",
    258,
    258,
    5,
    [129, 129],
    vanXoay,
    "Giao Hoàng: Long Tức Phúc Hải (ring)",
    "vành biển chàm dâng quanh trùm, mười bốn xoáy nước hai hàng quay ngược nhau, mắt xoáy kết hoa băng sáu cánh, sát thân trùm để trống",
    { ti_le: 2, u: LONG_TUC_139 },
  ),
  "CT-55": the(
    GH,
    "long_ngam",
    204,
    204,
    6,
    [102, 102],
    vuongMien,
    "Giao Hoàng: Giao Long Ngâm (circleAt)",
    "long châu rung, mặt nước bắn thành một vương miện mười sáu chóp nở rộng, đầu chóp đậu hạt vàng",
    { u: LONG_NGAM_139 },
  ),
  "CT-56": the(
    GH,
    "co_lan_ho_the",
    116,
    116,
    8,
    [58, 60],
    coLan,
    "Giao Hoàng: Cổ Lân Hộ Thể (buff)",
    "sáu phiến cổ lân lớn viền vàng xoay quanh thân như bình phong, ánh sáng lướt qua từng phiến",
    { bam: true, pha: { lap: [2, 5] } },
  ),
};
