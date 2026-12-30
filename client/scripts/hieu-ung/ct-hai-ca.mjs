// Hiệu ứng CHIÊU TRÙM lô 20 (#3552): ba chiêu của Hải Ca Ngư Cơ (hồng sen, chàm áo, vàng viền, nước đầm lạnh).
import { Man, bam, cong, cung, doi, em, mang, net, nhieu } from "./but.mjs";
import { the, xenNon, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const H = { sang: 0xffe4ee, vua: 0xf49cc0, than: 0xd45c90, toi: 0x8c2c60, vien: 0x3c1234 };
const N = { bot: 0xffffff, sang: 0xc0ecf8, vua: 0x5cb4d4, than: 0x2c74a4, toi: 0x1c4478, vien: 0x0c1c40 }; // prettier-ignore
const L = { sang: 0x9cdc9c, vua: 0x4ca470, toi: 0x246048, vien: 0x0c2c28 };
const V = { sang: 0xffec9c, vua: 0xe8b040 };

/** Cá chép hồng bơi về hướng `g`, dài `d`, đuôi quẫy theo `q`. */
function ca(m, x, y, g, d, q, a) {
  const R = (u, v) => [x + u * cos(g) - v * sin(g), y + u * sin(g) + v * cos(g)];
  const e = d * 0.16 * sin(q);
  mang(
    m,
    [
      [...R(-d * 0.3, e * 0.4), 1],
      [...R(-d * 0.62, e - d * 0.2), 1],
      R(-d * 0.5, e),
      [...R(-d * 0.62, e + d * 0.2), 1],
    ],
    H.vua,
    H.vien,
    a,
    0.8,
  );
  mang(
    m,
    [[...R(d * 0.42, 0), 1], R(d * 0.16, d * 0.17), R(-d * 0.14, d * 0.12 + e * 0.3), R(-d * 0.36, e * 0.5), R(-d * 0.14, -d * 0.12 + e * 0.3), R(d * 0.16, -d * 0.17)], // prettier-ignore
    (u, v) => {
      const p = (u - x) * cos(g) + (v - y) * sin(g);
      return p > d * 0.2 ? 0xffffff : p > d * 0.02 ? H.than : p > -d * 0.16 ? 0xffffff : H.vua;
    },
    H.vien,
    a,
    0.9,
  );
}

/** CT-131 Hải Ca Mê Hồn: tiếng hát chảy thành năm dòng nhạc lượn sóng, đàn cá chép hồng nương dòng bơi ra rồi tan thành bong bóng (nửa cỡ). */
function dongCa(k) {
  const m = new Man(94, 134);
  const [nx, ny] = [2, 67];
  const nua = PI / 4;
  const X = [26, 48, 68, 86, 88, 88, 88, 88][k];
  const mo = [1, 1, 1, 1, 1, 0.8, 0.5, 0.2][k];
  const dong = (i, d) => {
    const g = (i - 2) * 0.33;
    const s = min(1, d / 40) * 3.4 * sin(d * 0.15 - k * 1.25 + i * 0.9);
    return doi(...doi(nx, ny, g, d), g + PI / 2, i === 0 || i === 4 ? s * 0.5 : s);
  };
  // nền nước hồng nhạt giữa các dòng
  m.to((x, y) => {
    const d = hypot(x - nx, y - ny);
    const g = atan2(y - ny, x - nx);
    if (abs(g) > nua - 0.04 || d < 11 || d > X) return null;
    const s = nhieu(g * 9, d * 0.09 - k * 0.7, 5);
    return s > 0.5 ? [s > 0.66 ? H.vua : 0x8c7cd0, 78 * mo] : null;
  });
  for (let i = 0; i < 5; i++) {
    const ds = [];
    for (let d = 11; d <= X; d += 2) ds.push(dong(i, d));
    net(m, ds, (t) => 2 - t * 0.5, [[0, i % 2 ? 0x4c3c98 : H.toi, 215]], mo);
    net(m, ds, (t) => 1.05 - t * 0.2, [[0, i % 2 ? 0xc8c0ff : H.sang, 250]], mo);
  }
  // nốt nhạc là chuỗi hạt ngọc mắc trên dòng, trôi ra
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      const d = 16 + ((j * 28 + i * 11 + k * 9) % 74);
      if (d > X - 2) continue;
      const [x, y] = dong(i, d);
      m.to((u, v) => {
        const r = hypot(u - x, v - y);
        return r > 2.2 ? null : [r > 1.4 ? V.vua : 0xffffff, 255 * mo];
      });
    }
  // đàn cá: năm con lệch nhịp, vào khung dần
  if (k <= 5)
    for (let i = 0; i < 5; i++) {
      const d = 18 + k * 13 - [0, 8, -5, 11, 3][i];
      if (d < 16 || d > 78) continue;
      const [a, b] = [dong(i, d - 3), dong(i, d + 3)];
      ca(m, ...dong(i, d), atan2(b[1] - a[1], b[0] - a[0]), 22, k * 1.9 + i, 255 * mo);
    }
  if (k >= 4)
    for (let i = 0; i < 16; i++) {
      const p = doi(nx, ny, -nua + 0.12 + (i / 15) * (2 * nua - 0.24), 58 + bam(i, 3) * 26);
      const r = 1.6 + bam(i, 4) * 1.6 + (k - 4) * 0.4;
      net(m, cung(...p, r, r, 0, TAU, 16), () => 0.6, [[0, i % 3 ? H.sang : V.sang, 240]], mo);
    }
  return xenNon(m, [nx, ny], 89.4, nua);
}

/** CT-132 Hàn Giao Thổ Tức: chĩa ba bằng nước phóng thẳng, xoáy nước quấn theo cán, cánh sen rơi lại dọc đường, cuối đường chĩa vỡ (nửa cỡ). */
function chiaNuoc(k) {
  const m = new Man(210, 40);
  const [nx, ny] = [2, 20];
  const X = [58, 104, 150, 192, 204, 204, 204, 204][k]; // mũi chĩa
  const mo = [1, 1, 1, 1, 0.9, 0.7, 0.42, 0.18][k];
  // vệt nước sau chĩa: hai sợi xoắn quấn nhau, thưa dần về phía trùm
  const cuoi = max(nx, X - 190 + max(0, k - 3) * 30);
  for (const s of [0, PI]) {
    const ds = [];
    for (let x = cuoi; x <= X - 34; x += 2)
      ds.push([x, ny + min(12, 3 + (X - x) * 0.09) * sin(x * 0.13 + s + k * 0.4)]);
    net(m, ds, (t) => 0.8 + 2.4 * t, [[0, s ? N.than : N.vua, 150]], mo);
    net(m, ds, (t) => 0.3 + 1.1 * t, [[0, N.bot, 235]], mo);
  }
  if (k <= 3) {
    // cán: hai sợi nước bện, chỗ bện sáng
    m.to((x, y) => {
      const u = X - x;
      if (u < 24 || u > 64 || x < nx) return null;
      const e = y - ny;
      if (abs(e) > 2.9) return null;
      if (abs(e) > 1.9) return [N.vien, 250];
      return [(u * 0.28 + e * 0.5 + 40) % 2 < 1 ? N.sang : N.vua, 250];
    });
    // ba mũi: giữa dài, hai bên cong ra rồi chĩa thẳng, có ngạnh
    const mui = (P, day) => {
      net(m, P, (t) => day + 1 - t * day * 0.7, [[0, N.vien, 250]]);
      net(m, P, (t) => day * (1 - t * 0.75), [[0, N.sang, 255]]);
      net(m, P, (t) => day * 0.45 * (1 - t), [[0, N.bot, 255]]);
    };
    for (const s of [-1, 1]) {
      mui(cong([X - 26, ny], [X - 25, ny + s * 11], [X - 7, ny + s * 10.5], undefined, 18), 2.4);
      mui([[X - 11, ny + s * 10.5], [X - 15, ny + s * 14.5]], 1.4); // prettier-ignore
    }
    mui([[X - 28, ny], [X - 1, ny]], 2.8); // prettier-ignore
    for (const s of [-1, 1]) mui([[X - 7, ny], [X - 12, ny + s * 4.5]], 1.4); // prettier-ignore
    // khâu vàng ở cổ chĩa
    m.to((x, y) =>
      abs(x - (X - 27)) < 2.4 && abs(y - ny) < 4.4
        ? [abs(y - ny) > 3.4 ? N.vien : y < ny ? V.sang : V.vua, 255]
        : null,
    );
  } else {
    // vỡ: mảnh nước toả tia ngược lại
    for (let i = 0; i < 9; i++) {
      const g = PI + (i - 4) * 0.36;
      const a = 5 + (k - 4) * 6;
      const p = [doi(X - 6, ny, g, a), doi(X - 6, ny, g, a + 12 - (k - 4) * 2)];
      net(m, p, (t) => 2.6 * (1 - t) + 0.4, [[0.4, N.bot, 255], [0, N.vua, 235]], mo); // prettier-ignore
    }
    net(m, cung(X - 6, ny, 7 + (k - 4) * 3, 14, PI / 2, PI * 1.5, 30), () => 1.3, [[0, N.sang, 235]], mo); // prettier-ignore
  }
  // cánh sen rơi lại
  for (let i = 0; i < 13; i++) {
    const x = 12 + i * 14.6;
    const q = (X - 40 - x) / 45;
    if (q < 0) continue;
    const y = ny + (i % 2 ? 1 : -1) * min(12.5, 5 + q * 4 + bam(i, 2) * 5);
    const g = bam(i, 6) * TAU + q;
    mang(
      m,
      [[...doi(x, y, g, 4.6), 1], doi(x, y, g + 1.6, 2.3), [...doi(x, y, g + PI, 3.4), 1], doi(x, y, g - 1.6, 2.3)], // prettier-ignore
      (_u, v) => (v < y ? H.sang : H.vua),
      H.toi,
      255 * mo,
      0.8,
    );
  }
  for (let y = 0; y < 40; y++)
    for (let x = 0; x < 210; x++)
      if (abs(y + 0.5 - ny) > 17.4 || x > 206) m.data[(y * 210 + x) * 4 + 3] = 0;
  return m;
}

/** Hoa sen nhìn chếch, nở `no` 0..1, bề ngang `r`. */
function sen(m, x, y, r, no, a) {
  const canh = (g, dai, rong, c) => {
    const [u, v] = [cos(g), sin(g) * 0.72];
    const mui = [x + u * dai, y + v * dai - r * 0.18];
    mang(
      m,
      [[x, y + r * 0.1], [x + u * dai * 0.55 - v * rong, y + v * dai * 0.55 + u * rong * 0.8], [...mui, 1], [x + u * dai * 0.55 + v * rong, y + v * dai * 0.55 - u * rong * 0.8]], // prettier-ignore
      (p, q) => (hypot(p - x, q - y) > dai * 0.66 ? H.than : c),
      H.vien,
      a,
      0.8,
    );
  };
  const n = 8;
  for (let i = 0; i < n; i++) canh(-PI / 2 + (i / n) * TAU, r * (0.45 + 0.55 * no), r * 0.3, H.vua);
  if (no > 0.4)
    for (let i = 0; i < 6; i++)
      canh(-PI / 2 + ((i + 0.5) / 6) * TAU, r * 0.62 * no, r * 0.22, H.sang);
  m.to((u, v) => {
    const d = hypot(u - x, (v - y + r * 0.1) * 1.3);
    return d < r * 0.24 ? [d < r * 0.13 ? V.sang : V.vua, a] : null;
  });
}

/** CT-133 Đầm Sen Lạnh: vũng đầm lạnh loang, vành lá súng và sáu đoá sen nở quanh mép, gợn nước lan đều từ tâm. */
function damSen(k) {
  const m = new Man(166, 166);
  const n = 83;
  const R = [38, 66, 79, 79, 79, 79, 76, 70][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.62, 0.24][k];
  const t = (((k - 2) % 4) + 4) % 4; // khung 2-5 là một vòng lặp
  const p = (t / 4) * TAU;
  m.to((x, y) => {
    const [dx, dy] = [x - n, y - n];
    const d = hypot(dx, dy);
    const g = atan2(dy, dx);
    const mep = R - 3 + 1.4 * sin(g * 7 + p) + 1.2 * sin(g * 11 - p);
    if (d > mep) return null;
    if (d > mep - 1.3) return [N.vien, 220 * mo];
    if (d > mep - 3.6) return [N.sang, 225 * mo];
    // gợn tròn lan ra, đứt quãng theo góc
    const v = (((d + 2 * sin(g * 5)) / 17 - t / 4) % 1 + 1) % 1; // prettier-ignore
    if (v < 0.13 && nhieu(g * 3 + 9, floor(d / 17), 3) > 0.34) return [N.sang, 150 * mo];
    const s = nhieu(x * 0.07 + 1.1 * cos(p), y * 0.07 + 1.1 * sin(p), 8);
    return [s > 0.6 ? N.vua : s > 0.4 ? N.than : N.toi, 112 * mo];
  });
  const moc = [0, 0.55, 1, 1, 1, 1, 1, 0.9][k];
  if (moc) {
    // lá súng tròn khuyết một góc, xen kẽ sen
    for (let i = 0; i < 6; i++) {
      const g = ((i + 0.5) / 6) * TAU + 0.1;
      const [x, y] = doi(n, n, g, min(R - 14, 61) + 0.9 * sin(p + i * 2));
      const r = (9 + 2.5 * bam(i, 5)) * moc;
      const kh = g + PI + 0.5 * sin(p + i);
      m.to((u, v) => {
        const [a, b] = [u - x, (v - y) * 1.2];
        const d = hypot(a, b);
        if (d > r) return null;
        const h = abs(atan2(sin(atan2(b, a) - kh), cos(atan2(b, a) - kh)));
        if (h < 0.3) return null;
        if (d > r - 1.1 || h < 0.3 + 1 / max(2, d)) return [L.vien, 250 * mo];
        const gan = abs(((h * 8) / PI) % 1) < 0.18;
        return [gan ? L.sang : b < -r * 0.2 ? L.vua : L.toi, 250 * mo];
      });
    }
    const ds = Array.from({ length: 6 }, (_, i) => [i, (i / 6) * TAU + 0.1]).sort((a, b) => sin(a[1]) - sin(b[1])); // prettier-ignore
    for (const [i, g] of ds) {
      const [x, y] = doi(n, n, g, min(R - 15, 60));
      sen(
        m,
        x,
        y + 1.1 * sin(p + i),
        (i % 2 ? 11.5 : 14) * moc,
        em(0.6, 2, k + bam(i, 7) * 0.5),
        255 * mo,
      );
    }
  }
  // sương lạnh: chấm sáng nổi quanh, lặp cùng nhịp
  for (let i = 0; i < 12; i++) {
    const q = (bam(i, 1) + t / 4) % 1;
    const [x, y] = doi(n, n, i * 2.4, 14 + bam(i, 2) * 30);
    if (R > 60) m.sao(x, y - q * 9, q < 0.5 ? 1 : 0, N.sang, N.bot, 235 * mo * sin(PI * q));
  }
  return xenTron(m, [n, n], 79.4);
}

const HC = "hai_ca_ngu_co";
export const CT_HAI_CA = {
  "CT-131": the(
    HC,
    "me_hon",
    94,
    134,
    8,
    [2, 67],
    dongCa,
    "Hải Ca Ngư Cơ: Hải Ca Mê Hồn (cone)",
    "tiếng hát chảy thành năm dòng lượn sóng mắc hạt ngọc, đàn cá chép hồng nương dòng bơi ra rồi tan bọt (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
  "CT-132": the(
    HC,
    "tho_tuc",
    210,
    40,
    8,
    [2, 20],
    chiaNuoc,
    "Hải Ca Ngư Cơ: Hàn Giao Thổ Tức (line)",
    "chĩa ba bằng nước phóng thẳng, hai sợi nước xoắn theo sau, cánh sen rơi dọc đường (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
  "CT-133": the(
    HC,
    "dam_sen",
    166,
    166,
    8,
    [83, 83],
    damSen,
    "Hải Ca Ngư Cơ: Đầm Sen Lạnh (pool)",
    "vũng đầm lạnh loang ra, lá súng và sáu đoá sen nở quanh mép, gợn nước lan đều từ tâm",
    { pha: { lap: [2, 5] } },
  ),
};
