// Hiệu ứng CHIÊU TRÙM lô 9 (#2894, mục 100.4): ba chiêu của Tử Sa Hạt Vương (giáp tím, nọc lục, cát vàng). Không vẽ thân trùm.
import { Man, bam, cong, cung, doi, giot, mang, net, nhieu } from "./but.mjs";
import { DO, bui, manh, the, xenNon, xenTron } from "./ct-but.mjs";

const { PI, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const G = { sang: 0xd8a0f0, vua: 0x9048b8, than: 0x682c90, toi: 0x401860, vien: 0x1c0830 };
const N = { trang: 0xf4ffc8, sang: 0xc4f048, vua: 0x78b81c, toi: 0x345c10, vien: 0x142808 };
const S = { trang: 0xfff4d0, sang: 0xf4d488, vua: 0xd0a050, toi: 0x906030, vien: 0x4c2c14 };
const NGA = [0xfff4dc, 0xd8b890, 0x3c1c28];

/** Đuôi bọ cạp theo đường `ds`: `so` đốt giáp thuôn dần, bầu nọc rồi kim cong ở đầu. */
function duoi(m, tho, so, r0, a) {
  // chia lại đường theo ĐỘ DÀI để các đốt đều nhau (điểm Bezier thưa ở đoạn cong gắt)
  const dai = [0];
  for (let i = 1; i < tho.length; i++)
    dai.push(dai[i - 1] + hypot(tho[i][0] - tho[i - 1][0], tho[i][1] - tho[i - 1][1]));
  const ds = Array.from({ length: 61 }, (_, i) => {
    const d = (i / 60) * dai.at(-1);
    return tho[
      max(
        0,
        dai.findIndex((q) => q >= d - 1e-6),
      )
    ];
  });
  const L = ds.length - 1;
  const het = 1 - 5 / dai.at(-1); // đốt cuối chạm bầu nọc
  for (let i = 0; i < so; i++) {
    const t = i / so;
    const [x, y] = ds[floor(t * L * het)];
    const [u, v] = ds[min(L, floor((t + 1 / so) * L * het))];
    const g = atan2(v - y, u - x);
    const [cx, cy] = [(x + u) / 2, (y + v) / 2];
    const d = hypot(u - x, v - y) * 0.62 + 1;
    const r = r0 * (1 - t * 0.42);
    const P = [
      doi(...doi(cx, cy, g, -d), g + PI / 2, r * 0.62),
      doi(...doi(cx, cy, g, d * 0.7), g + PI / 2, r),
      doi(cx, cy, g, d),
      doi(...doi(cx, cy, g, d * 0.7), g - PI / 2, r),
      doi(...doi(cx, cy, g, -d), g - PI / 2, r * 0.62),
    ];
    mang(
      m,
      P,
      (p, q) => {
        const n = (-(p - cx) * sin(g) + (q - cy) * cos(g)) / r;
        return n < -0.45 ? G.sang : n < 0.15 ? G.vua : n < 0.6 ? G.than : G.toi;
      },
      G.vien,
      a,
      1.3,
    );
  }
  const [p, q] = [ds[L], ds[L - 3]];
  const g = atan2(p[1] - q[1], p[0] - q[0]);
  const b = doi(...p, g, -3);
  m.to((x, y) => {
    const d = hypot(x - b[0], y - b[1]);
    if (d > r0 * 0.82) return null;
    return [d > r0 * 0.82 - 1.3 ? G.vien : d < 3 ? N.sang : N.vua, a];
  });
  const kim = cong(
    doi(...p, g, 2),
    doi(...doi(...p, g, 10), g - PI / 2, 5),
    doi(...p, g + 0.12, 21),
    undefined,
    18,
  );
  net(m, kim, (t) => 4.4 * (1 - t) + 1.3, [[0, G.vien, 255]], a / 255);
  net(
    m,
    kim,
    (t) => 3.2 * (1 - t) + 0.4,
    [
      [0.5, NGA[0], 255],
      [0, NGA[1], 255],
    ],
    a / 255,
  );
}
/** Nọc toé ở chỗ kim cắm: vũng gai nhỏ + giọt bắn. */
function noc(m, x, y, r, mo, hat) {
  m.to((u, v) => {
    const g = atan2(v - y, u - x);
    const d =
      hypot(u - x, v - y) /
      (r * (0.5 + 0.62 * nhieu(g * 2.2 + 20, hat * 3, 8) + 0.16 * sin(g * 9 + hat)));
    if (d > 1) return null;
    return [
      d > 0.86 ? N.vien : d > 0.6 ? N.vua : d > 0.25 ? N.toi : N.vien,
      (d > 0.6 ? 235 : 150) * mo,
    ];
  });
  for (let i = 0; i < 7; i++) {
    const g = i * 0.9 + hat;
    giot(m, ...doi(x, y, g, r + 4 + bam(i, hat) * 5), 2, g, mo, [N.trang, N.sang, N.toi]);
  }
}

/** CT-57 Độc Vĩ Châm: đuôi giáp tím quật ra ba nhát liền (trên, dưới, giữa), mỗi nhát kim cắm để lại một vết nọc toé gai. */
function docViCham(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const mo = [1, 1, 1, 1, 0.75, 0.3][k];
  const nhat = [-38, 38, 0].map((g) => g * DO);
  // vết nọc của các nhát đã đâm
  for (const [i, g] of nhat.entries()) {
    const tuoi = k - 1 - i;
    if (tuoi < 0) continue;
    const [x, y] = doi(nx, ny, g, 122);
    net(
      m,
      [doi(nx, ny, g, 34), doi(nx, ny, g, 108)],
      (t) => 0.4 + 2.2 * t,
      [[0, N.vua, 150]],
      mo * max(0.3, 1 - tuoi * 0.3),
    );
    noc(m, x, y, 13 + min(3, tuoi) * 3, mo * (1 - tuoi * 0.12), i * 2 + 1);
  }
  if (k === 0) {
    // lấy đà: đuôi cuộn cong ngược như dấu hỏi
    duoi(
      m,
      cong([nx + 4, ny + 4], [nx + 120, ny + 92], [nx + 128, ny - 74], [nx + 52, ny - 34], 240),
      9,
      10,
      255,
    );
  } else if (k <= 3) {
    const g = nhat[k - 1];
    const s = g > 0 ? 1 : -1;
    const dich = doi(nx, ny, g, 106);
    // vệt quật: lưỡi liềm mỏng theo sau đầu kim
    net(m, cung(nx, ny, 132, 132, g - s * 0.62, g - s * 0.06, 40), (t) => 0.4 + 3.4 * t, [
      [0.55, N.trang, 245],
      [0, N.sang, 190],
    ]);
    duoi(
      m,
      cong(
        [nx + 4, ny],
        [...doi(nx, ny, g - s * 0.5, 46)],
        [...doi(nx, ny, g - s * 0.42, 88)],
        dich,
        240,
      ),
      10,
      9.5,
      255,
    );
  } else
    for (let i = 0; i < 9; i++) {
      const g = (-46 + i * 11.5) * DO;
      manh(
        m,
        ...doi(nx, ny, g, 46 + bam(i, 2) * 50 + (k - 4) * 10),
        4,
        i,
        [G.sang, G.than, G.vien],
        250 * mo,
      );
    }
  return xenNon(m, [nx, ny], 149, PI / 3);
}

/** CT-58 Vạn Độc Phệ Tâm (MỘT giọt mưa): vũng nọc loang, sáu nanh độc mọc từ vành cong chụm vào tâm cắn lại, rồi nọc vọt ra. */
function pheTam(k) {
  const m = new Man(114, 114);
  const n = 57;
  const mo = [1, 1, 1, 1, 1, 0.62, 0.42, 0.18][k];
  const R = [15, 32, 43, 52, 52, 52, 51, 50][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n) / (R * (0.95 + 0.05 * sin(atan2(y - n, x - n) * 9 + k * 0.5)));
    if (d > 1) return null;
    if (d > 0.96) return [N.vien, 230 * mo];
    if (d > 0.9) return [N.sang, 235 * mo];
    const s = nhieu(x * 0.09, y * 0.09 - k * 0.25, 6);
    return [s > 0.6 ? N.vua : s > 0.42 ? N.toi : G.than, 112 * mo];
  });
  if (k === 0) giot(m, n, n - 6, 6, PI / 2, 1, [N.trang, N.sang, N.toi]);
  // bọt nọc phồng lên rồi vỡ
  if (k >= 1 && k <= 6)
    for (let i = 0; i < 9; i++) {
      const [x, y] = doi(n, n, i * 2.4, R * (0.3 + bam(i, 1) * 0.5));
      const r = 1.6 + ((i + k) % 4) * 0.9;
      net(m, cung(x, y, r, r, 0, TAU, 20), () => 0.6, [[0, N.sang, 235]], mo);
      m.phu(x - r * 0.4, y - r * 0.4, N.trang, 250 * mo);
    }
  // sáu nanh chụm dần vào tâm
  const cham = [0, 0.16, 0.28, 0.74, 1, 0.9, 0.55, 0.3][k];
  if (k >= 1)
    for (let i = 0; i < 6; i++) {
      const g = (i / 6) * TAU + 0.2;
      const goc = doi(n, n, g, R - 3);
      const mui = doi(n, n, g + 0.55 * cham, R - 3 - (R - 10) * cham);
      const c = cong(goc, doi(n, n, g + 0.62, R * 0.86), mui, undefined, 26);
      const r = i % 2 ? 4.4 : 5.4;
      net(m, c, (t) => r * (1 - t) ** 1.1 + 1.2, [[0, NGA[2], 250]], mo);
      net(
        m,
        c,
        (t) => (r - 1.2) * (1 - t) ** 1.1 + 0.3,
        [
          [0.5, NGA[0], 255],
          [0, i % 2 ? G.vua : NGA[1], 255],
        ],
        mo,
      );
    }
  // lợi tím ôm chân nanh
  if (k >= 1)
    for (let i = 0; i < 6; i++) {
      const [x, y] = doi(n, n, (i / 6) * TAU + 0.2, R - 4);
      const r = i % 2 ? 4.8 : 5.8;
      m.to((u, v) => {
        const d = hypot(u - x, v - y) / r;
        if (d > 1 || hypot(u - n, v - n) < R - 7) return null;
        return [d > 0.82 ? G.vien : v < y - 1 ? G.vua : G.than, 250 * mo];
      });
    }
  // cắn khép: nọc vọt từ tâm
  if (k >= 4)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU + 0.1;
      const r = [6, 17, 30, 40][k - 4] + bam(i, 5) * 7;
      giot(m, ...doi(n, n, g, r), i % 3 ? 2 : 3, g, mo, [N.trang, N.sang, N.toi]);
    }
  return xenTron(m, [n, n], 54.5);
}

/** Một chiếc càng cát nhìn từ trên: bàn càng bầu, hai ngón cong nhọn chĩa vào tâm. `s` = -1 trái, 1 phải; `xa` = mũi ngón cách tâm; `ho` = góc há. */
function cang(m, n, s, xa, ho, a) {
  const mau = (x, y, e) => {
    const q = nhieu(x * 0.2, y * 0.2, 3);
    return e < 3 && y < n ? S.trang : q > 0.6 ? S.sang : q > 0.34 ? S.vua : S.toi;
  };
  const kh = n + s * (xa + 27); // khớp ngón
  for (const d of [-1, 1]) {
    const q = (u, v) => {
      // toạ độ ngón: u dọc về tâm, v ra ngoài; xoay quanh khớp theo góc há
      const [c, t] = [cos(ho), sin(ho)];
      return [kh - s * (u * c - v * t * 0.6), n + d * (u * t + v * c)];
    };
    mang(
      m,
      [
        [...q(-3, 3), 1],
        q(6, 15),
        q(19, 12),
        [...q(29, 1), 1],
        [...q(20, 5), 1],
        q(17, 3.5),
        [...q(13, 5.5), 1],
        q(9, 3),
      ],
      mau,
      S.vien,
      a,
      1.4,
    );
  }
  const bx = kh + s * 9;
  mang(
    m,
    [
      [bx - s * 15, n - 9],
      [bx - s * 2, n - 15],
      [bx + s * 13, n - 8],
      [bx + s * 15, n + 5],
      [bx - s * 2, n + 15],
      [bx - s * 15, n + 9],
    ],
    mau,
    S.vien,
    a,
    1.4,
  );
}
/** CT-59 Hoàng Sa Phong Bạo: hố cát lún, gợn cát trôi vào tâm; đôi càng bọ cạp bằng cát từ hai bên khép lại, chụm vào thì cát nổ tung. */
function hoCat(k) {
  const m = new Man(204, 204);
  const n = 102;
  const mo = [0.8, 1, 1, 1, 1, 0.9, 0.55, 0.24][k];
  // lòng hố: cát mỏng, càng gần tâm càng sẫm
  m.to((x, y) => {
    const d = hypot(x - n, y - n) / (92 + 4 * sin(atan2(y - n, x - n) * 5));
    return d < 1 ? [d < 0.3 ? S.toi : d < 0.62 ? S.vua : S.sang, 50 * mo] : null;
  });
  // gợn cát trôi dần vào tâm: sườn sáng, sườn tối
  for (let j = 0; j < 7; j++) {
    const t = ((((j - k * 0.42) / 7) % 1) + 1) % 1;
    const r = 10 + t * 87;
    const L = Array.from({ length: 121 }, (_, i) => {
      const g = (i / 120) * TAU;
      return doi(n, n, g, r + 2.4 * sin(g * 5 + j * 2 + r * 0.04) + 1.3 * sin(g * 11 - j));
    });
    const gan = min(1, (1 - t) * 6) * min(1, t * 8 + 0.3);
    net(m, L, () => 2.7, [[0, S.toi, 84]], mo * gan);
    net(
      m,
      L.map(([x, y]) => [x - 0.8, y - 1.4]),
      () => 1.2,
      [[0, S.sang, 235]],
      mo * gan,
    );
  }
  // cát bay xiên vào tâm và đá bị kéo theo
  if (k <= 4)
    for (let i = 0; i < 16; i++) {
      const t = (bam(i, 1) + k * 0.19) % 1;
      const r = 94 - t * 74;
      const p = doi(n, n, i * 0.393 + t * 0.9, r);
      if (i % 3)
        net(
          m,
          [doi(n, n, i * 0.393 + t * 0.9 - 0.16, min(97, r + 9)), p],
          (q) => 0.3 + 1.2 * q,
          [[0, S.trang, 235]],
          mo,
        );
      else manh(m, ...p, 4.4, i + k, [S.sang, S.toi, S.vien], 255 * mo);
    }
  // miệng hố
  if (k <= 4)
    m.to((x, y) => {
      const d = hypot(x - n, (y - n) * 1.15) / (9 + k * 2);
      return d < 1 ? [d > 0.8 ? S.toi : S.vien, 235 * mo] : null;
    });
  if (k <= 5)
    for (const s of [-1, 1])
      cang(
        m,
        n,
        s,
        [46, 37, 13, 7, 1, 1][k],
        [0.75, 0.75, 0.62, 0.4, 0.05, 0.05][k],
        [225, 255, 255, 255, 255, 120][k],
      );
  // nổ: cột cát hoa thị trong bán kính nổ
  if (k >= 5) {
    const r = [30, 33, 34][k - 5];
    for (let i = 0; i < 11; i++) {
      const g = (i / 11) * TAU + 0.2;
      const L = r * (0.75 + bam(i, 7) * 0.25);
      net(
        m,
        [doi(n, n, g, 6 + (k - 5) * 7), doi(n, n, g, L)],
        (t) => 4.6 * (1 - t) + 0.8,
        [
          [0.55, S.trang, 255],
          [0.2, S.sang, 250],
          [0, S.toi, 240],
        ],
        mo,
      );
      manh(
        m,
        ...doi(n, n, g + 0.28, r * 0.9 + (k - 5) * 8),
        3,
        i,
        [S.sang, S.toi, S.vien],
        255 * mo,
      );
    }
    for (let i = 0; i < 5; i++)
      bui(m, ...doi(n, n, i * 1.26, 17 + (k - 5) * 6), 9, 130 * mo, S.vua);
  }
  return xenTron(m, [n, n], 99);
}

const HV = "tu_sa_hat_vuong";
export const CT_HAT = {
  "CT-57": the(
    HV,
    "doc_vi_cham",
    154,
    262,
    6,
    [3, 131],
    docViCham,
    "Tử Sa Hạt Vương: Độc Vĩ Châm (cone)",
    "đuôi giáp tím quật ba nhát liền (trên, dưới, giữa), kim cắm tới đâu nọc toé gai tới đó",
  ),
  "CT-58": the(
    HV,
    "van_doc",
    114,
    114,
    8,
    [57, 57],
    pheTam,
    "Tử Sa Hạt Vương: Vạn Độc Phệ Tâm (rain)",
    "vũng nọc loang, sáu nanh độc từ vành cong chụm vào tâm cắn lại rồi nọc vọt ra (hình của một giọt mưa)",
  ),
  "CT-59": the(
    HV,
    "phong_bao",
    204,
    204,
    8,
    [102, 102],
    hoCat,
    "Tử Sa Hạt Vương: Hoàng Sa Phong Bạo (pull)",
    "hố cát lún, gợn cát trôi vào tâm, đôi càng bọ cạp bằng cát khép lại rồi cát nổ tung (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
};
