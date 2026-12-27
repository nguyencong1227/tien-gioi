// Hiệu ứng CHIÊU TRÙM lô 11 (#2894, mục 100.4): bốn chiêu của Đoạn Thiên Chiến Hồn (hồn hoả tím, sắt cũ, cờ trận rách, sét lam). Không vẽ thân trùm.
import { Man, bam, cung, doi, gay, mang, net, nhieu } from "./but.mjs";
import { DO, bui, manh, the, xenLan, xenNon, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const U = {
  trang: 0xf4ecff,
  sang: 0xc0a4ff,
  vua: 0x7c58d8,
  than: 0x44308c,
  toi: 0x241a50,
  vien: 0x0c0822,
};
const T = { trang: 0xffffff, sang: 0xa4ecff, vua: 0x3c9cf0, toi: 0x1c4c98 };
const K = { trang: 0xf0f4fc, sang: 0xb8c4d8, vua: 0x7484a0, toi: 0x3c4860, vien: 0x10141f };
const CO = { sang: 0xd85048, vua: 0x9c2834, toi: 0x581424 };
const V = { sang: 0xf0cc70, toi: 0x7c5420 };

/** Lưỡi lửa hồn: chân (x, y), bốc theo hướng `g`, dài `L`. */
const hon = (m, x, y, g, L, r, mo, lac = 0) =>
  net(
    m,
    [[x, y], doi(...doi(x, y, g, L * 0.5), g + PI / 2, lac), doi(x, y, g + lac * 0.03, L)],
    (t) => r * (1 - t) ** 0.8 + 0.3,
    [
      [0.66, U.trang, 245],
      [0.32, U.sang, 225],
      [0, U.vua, 180],
    ],
    mo,
  );

/** CT-67 Âm Sát Trảm: ba lưỡi trăng khuyết đen viền tím phóng nối nhau, càng xa càng rộng, hồn hoả cháy ngược sau lưng lưỡi. */
function baTrang(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const mo = [1, 1, 1, 1, 0.75, 0.34][k];
  for (let i = 2; i >= 0; i--) {
    const r = 40 + (k - i) * 38;
    if (k < i) continue;
    const tan = max(0, k - i - 3); // lưỡi tới mép tầm thì đứng lại rồi tan
    const R = min(145, r);
    const nua = (18 + (R - 40) * 0.34) * DO;
    const a = mo * [1, 0.55, 0.3][min(2, tan)];
    // hồn hoả nằm SAU lưỡi
    for (let j = 0; j < 9; j++) {
      const g = ((j - 4 + (bam(i, j + 20) - 0.5) * 0.7) / 4.4) * nua;
      const L = 11 + bam(i, j + k * 3) * 17;
      const chan = doi(nx, ny, g, R - 8 * (1 - (g / nua) ** 2));
      const cuoi = g + PI + (bam(i, j + 7) - 0.5) * 0.5;
      net(
        m,
        [
          chan,
          doi(...doi(...chan, cuoi, L * 0.5), cuoi + PI / 2, ((j + k) % 3) * 4 - 4),
          doi(...chan, cuoi, L),
        ],
        (t) => 3.6 * (1 - t) ** 0.8 + 0.3,
        [
          [0.62, U.sang, 158],
          [0.3, U.vua, 156],
          [0, U.than, 140],
        ],
        a,
      );
    }
    // thân lưỡi: dày giữa, hai đầu nhọn; bụng lõm về phía trùm
    m.to((x, y) => {
      const [dx, dy] = [x - nx, y - ny];
      const g = abs(atan2(dy, dx)) / nua;
      const d = hypot(dx, dy);
      if (g > 1) return null;
      const day = 9 * (1 - g * g) ** 0.7 + 0.6;
      const e = R - d;
      if (e < 0 || e > day) return null;
      return [e < 1.6 ? U.trang : e < 3 ? U.sang : e > day - 1.2 ? U.vua : U.vien, 255 * a];
    });
  }
  // vết cứa trên đất
  if (k >= 2)
    for (const g of [-34, -12, 12, 34])
      net(m, [doi(nx, ny, g * DO, 44), doi(nx, ny, g * DO, 72 + min(2, k - 2) * 26)], (t) => 0.5 + 1.1 * sin(PI * t), [[0, U.vien, 200]], mo); // prettier-ignore
  return xenNon(m, [nx, ny], 149, PI / 3);
}

/** Cờ trận rách cắm đứng: chân (x, y), cán cao `h`, vải phất theo pha `p`. */
function co(m, x, y, h, p, a) {
  if (h < 5) return;
  const mo = a / 255;
  net(m, [[x, y], [x, y - h]], () => 1.5, [[0, K.vien, 255]], mo); // prettier-ignore
  net(m, [[x - 0.4, y], [x - 0.4, y - h]], () => 0.6, [[0, V.sang, 255]], mo); // prettier-ignore
  const w = 17;
  const H = min(14, h * 0.6);
  m.to((u, v) => {
    const t = (u - x - 1) / w;
    if (t < 0 || t > 1) return null;
    const s = sin(t * 5 - p) * 2 * t;
    const q = (v - (y - h + 1) - s) / H;
    // đuôi nheo xẻ, mép rách
    if (q < 0 || q > 1 - 0.18 * t || t > 1 - 0.34 * (1 - abs(q - 0.45) * 2.2)) return null;
    if (q < 0.1 || q > 0.88 - 0.18 * t) return [K.vien, a];
    if (abs(q - 0.45) < 0.13 && t < 0.6) return [V.sang, a];
    return [cos(t * 5 - p) > 0.3 ? CO.sang : cos(t * 5 - p) > -0.5 ? CO.vua : CO.toi, a];
  });
  m.sao(x, y - h - 1, 1, V.sang, K.trang, a);
}
/** CT-68 Chiến Kỳ Quyển Vân: sáu lá cờ trận rách cắm thành vòng, sét chạy từ ngọn cờ này sang ngọn cờ kia, mây giông cuộn dưới chân. */
function chienKy(k) {
  const m = new Man(232, 232);
  const n = 116;
  const mo = [0.9, 1, 1, 1, 0.7, 0.3][k];
  const ng = [70, 98, 113, 113, 113, 113][k];
  // mây giông: vành mỏng, mép cuộn
  m.to((x, y) => {
    const [dx, dy] = [x - n, y - n];
    const d = hypot(dx, dy);
    const g = atan2(dy, dx);
    const c = abs(sin(g * 7 + k * 0.5)) * 6;
    if (d < 37 + abs(sin(g * 5 - k * 0.6)) * 4 || d > ng - 7 + c) return null;
    const s = nhieu(
      cos(g - d * 0.018 - k * 0.22) * 5 + 9,
      sin(g - d * 0.018 - k * 0.22) * 5 + d * 0.05 + 9,
      6,
    );
    if (d > ng - 9 + c) return [U.sang, 150 * mo];
    return [s > 0.62 ? U.sang : s > 0.42 ? U.than : U.toi, (s > 0.62 ? 95 : 118) * mo];
  });
  // cuộn mây xoắn ốc nhỏ
  for (let i = 0; i < 6; i++) {
    const [x, y] = doi(n, n, (i / 6) * TAU + 0.1 + k * 0.1, 62);
    if (ng < 75) continue;
    const L = Array.from({ length: 41 }, (_, j) =>
      doi(x, y, i + j * 0.21 + k * 0.5, 1.5 + j * 0.3),
    );
    net(m, L, (t) => 0.5 + 1.2 * t, [[0, U.trang, 200]], mo);
  }
  const ds = Array.from({ length: 6 }, (_, i) => doi(n, n, (i / 6) * TAU + PI / 6, 95));
  const h = [12, 30, 30, 30, 30, 30][k];
  // sét nối ngọn cờ: đợt đầu một nửa, sau đủ vòng
  const set = [0, 0, 3, 6, 6, 0][k];
  for (let i = 0; i < set; i++) {
    const [a, b] = [ds[i], ds[(i + 1) % 6]].map(([x, y]) => [x, y + 13 - h]);
    // cong ra ngoài rìa để không đè người đứng giữa hai cờ
    const giua = doi(n, n, atan2((a[1] + b[1]) / 2 - n, (a[0] + b[0]) / 2 - n), 103);
    for (const [p, q, s] of [
      [a, giua, 1],
      [giua, b, 2],
    ])
      // prettier-ignore
      net(
        m,
        gay(p, q, 6, 6, i * 7 + k * 3 + s),
        () => 1.7,
        [
          [0.6, T.trang, 255],
          [0.2, T.sang, 245],
          [0, T.vua, 190],
        ],
        k === 4 ? 0.8 : 1,
      );
  }
  for (const [i, [x, y]] of ds.map((d, j) => [j, d]).sort((a, b) => a[1][1] - b[1][1])) {
    if (k <= 1) bui(m, x, y + 13, 6, 120, U.sang);
    co(m, x, y + 13, h, k * 1.5 + i, 255 * mo);
  }
  for (let y = 0; y < 232; y++)
    for (let x = 0; x < 232; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 35.5 || d > 114.5) m.data[(y * 232 + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-69 Đoạn Thiên Nhất Kích: thanh cự kiếm GÃY nằm ngang đường lao, ủi thẳng tới trước; sau lưng là năm rãnh đất và màn hồn hoả. */
function kiemGay(k) {
  const m = new Man(206, 92);
  const [nx, ny] = [158, 46];
  const mo = [0.85, 1, 1, 1, 1, 1, 0.6, 0.25][k];
  const tr = (k % 4) / 4;
  const dai = [50, 100, 140, 140, 140, 140, 140, 140][k];
  // năm rãnh đất: đá vụn trôi về sau
  for (let i = 0; i < 5; i++) {
    const y = ny + (i - 2) * 16.5;
    const L = dai * (1 - abs(i - 2) * 0.13);
    net(m, [[nx + 4, y], [nx - L, y]], (t) => 3.1 * (1 - t) + 0.4, [[0.5, U.vien, 215], [0, U.than, 150]], mo); // prettier-ignore
    for (let j = 0; j < 4; j++) {
      const t = (j / 4 + tr / 4 + bam(i, 3) * 0.25) % 1;
      const x = nx - 6 - t * (L - 10);
      hon(
        m,
        x,
        y,
        PI + (i - 2) * 0.06,
        17 * (1 - t * 0.6),
        3.2 * (1 - t * 0.7),
        mo * (1 - t * 0.5),
        j % 2 ? 2 : -2,
      );
    }
  }
  if (k <= 5) {
    const x0 = nx + 6 - [16, 5, 0, 0, 0, 0][k];
    // lưỡi: chuôi ở mép dưới, đầu gãy răng cưa ở mép trên
    mang(
      m,
      [
        [x0 - 8, ny + 22, 1],
        [x0 - 9, ny - 20, 1],
        [x0 - 4, ny - 29, 1],
        [x0 - 2, ny - 23, 1],
        [x0 + 3, ny - 35, 1],
        [x0 + 5, ny - 27, 1],
        [x0 + 10, ny - 30, 1],
        [x0 + 12, ny - 18, 1],
        [x0 + 12, ny + 22, 1],
      ],
      (x, y) => {
        const u = x - x0;
        if (u > 8.6) return K.trang;
        if (abs(u - 1.5) < 1.3) return (y + 40 - tr * 12) % 12 < 5 ? U.trang : U.vua;
        // vết mẻ, gỉ
        if (bam(Math.floor(x / 2), Math.floor(y / 3), 7) > 0.93) return K.toi;
        return u > 3 ? K.sang : K.vua;
      },
      K.vien,
      255 * mo,
      1.2,
    );
    mang(
      m,
      [
        [x0 - 14, ny + 22, 1],
        [x0 + 18, ny + 22, 1],
        [x0 + 14, ny + 28, 1],
        [x0 - 10, ny + 28, 1],
      ],
      (_x, y) => (y < ny + 25 ? V.sang : V.toi),
      K.vien,
      255 * mo,
    );
    net(m, [[x0 + 2, ny + 28], [x0 + 2, ny + 40]], () => 3, [[0.4, CO.vua, 255], [0, K.vien, 255]], mo); // prettier-ignore
    // sóng ép trước lưỡi
    for (const q of [0, 1])
      net(
        m,
        cung(nx - 24, ny, 58 + q * 7 - tr * 4, 46 + q * 3, -0.62, 0.62, 40),
        (t) => 0.3 + (2.2 - q) * sin(PI * t),
        [
          [0.55, U.trang, 235],
          [0, U.sang, 170],
        ],
        mo,
      );
  } else
    for (let i = 0; i < 16; i++) {
      const [x, y] = doi(nx + 4, ny + (i - 8) * 4.6, i * 1.7, 4 + (k - 5) * 5);
      manh(m, x, y, i % 3 ? 4 : 6, i * 1.3, i % 4 ? [K.sang, K.toi, K.vien] : [U.sang, U.than, U.vien], 255 * mo); // prettier-ignore
    }
  return xenLan(m, [nx, ny], 90);
}

/** CT-70 U Minh Trấn Hồn: chuông âm khổng lồ mờ bóng úp xuống quanh trùm rồi ngân; mỗi tiếng ngân một vành sóng gợn nhấc hồn hoả lên. */
function chuong(k) {
  const m = new Man(204, 204);
  const n = 102;
  const mo = [0.8, 1, 1, 1, 0.75, 0.32][k];
  // nền tối mỏng
  const R = [44, 58, 78, 97, 97, 97][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n) / R;
    return d < 1 ? [d > 0.6 ? U.toi : U.than, 72 * mo] : null;
  });
  // vành sóng âm: gợn răng đều
  for (const [i, b] of [2, 3, 4].entries()) {
    const r = [0, 0, 1, 2, 3, 3.3][k] * 26 - (b - 2) * 26 + 44;
    if (k < b || r > 99) continue;
    const L = Array.from({ length: 181 }, (_, j) => {
      const g = (j / 180) * TAU;
      return doi(n, n, g, min(97, r) + 2.6 * sin(g * 18 + i * 2));
    });
    net(m, L, () => 2.4, [[0.5, U.trang, 250], [0, U.vua, 215]], mo); // prettier-ignore
  }
  // hồn hoả nhấc khỏi đất ở vành ngoài
  if (k >= 2)
    for (let i = 0; i < 12; i++) {
      const [x, y] = doi(n, n, (i / 12) * TAU + 0.13, 78);
      hon(
        m,
        x,
        y + 4 - k,
        -PI / 2,
        17 + (k - 2) * 2 + (i % 2) * 5,
        3.4,
        mo,
        (((i + k) % 3) - 1) * 6,
      );
    }
  // chuông: rơi từ trên xuống, chạm đất ở khung 2 rồi lắc
  const lac = [0, 0, 0, 0.09, -0.07, 0.03][k];
  const roi = [-30, -14, 0, 0, 0, 0][k];
  const a = [0.7, 0.95, 1, 1, 0.8, 0.34][k];
  const [cx, cy] = [n, n + roi - 4];
  m.to((x, y) => {
    const [u, v] = [
      (x - cx) * cos(lac) + (y - cy) * sin(lac),
      -(x - cx) * sin(lac) + (y - cy) * cos(lac),
    ];
    if (v < -44 || v > 40) return null;
    // vai tròn, thân thon, miệng loe
    const t = (v + 36) / 76;
    const w = t < 0 ? 0 : 27 * min(1, t * 3.4) ** 0.45 + 9 * max(0, t - 0.55) ** 1.5 * 2.6;
    // quai chuông
    const q = hypot(u, (v + 37) * 1.1);
    if (q < 8 && q > 4.4 && v < -34) return [q > 6.9 || q < 5.3 ? K.vien : V.sang, 255 * a];
    if (abs(u) > w) return null;
    const e = w - abs(u);
    if (e < 1.5 || v > 38.4) return [K.vien, 250 * a];
    if (e < 2.8 || v > 35.6) return [U.trang, 235 * a];
    // ba đai và hàng núm chuông
    for (const b of [-20, 4, 26]) if (abs(v - b) < 1.3) return [V.sang, 235 * a];
    if (v > -16 && v < 0) {
      const g = (((u + 40) % 11) + 11) % 11;
      if (hypot(g - 5.5, ((v + 16) % 8) - 4) < 2) return [U.trang, 230 * a];
    }
    return [u < -w * 0.45 ? U.sang : u < w * 0.35 ? U.vua : U.than, 140 * a]; // thân trong: thấy được trùm bên trong
  });
  // chạm đất: bụi hồn toé hai bên miệng
  if (k === 2)
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1;
      bui(m, n + s * (30 + i * 2), n + 36 - (i % 3) * 3, 6, 130, U.sang);
    }
  return xenTron(m, [n, n], 99);
}

const DT = "doan_thien_chien_hon";
const TEN = "Đoạn Thiên Chiến Hồn";
export const CT_DOAN_THIEN = {
  "CT-67": the(DT, "am_sat_tram", 154, 262, 6, [3, 131], baTrang, `${TEN}: Âm Sát Trảm (cone)`, "ba lưỡi trăng khuyết đen viền tím phóng nối nhau, càng xa càng rộng, hồn hoả cháy ngược sau lưỡi"), // prettier-ignore
  "CT-68": the(DT, "chien_ky_quyen_van", 232, 232, 6, [116, 116], chienKy, `${TEN}: Chiến Kỳ Quyển Vân (ring)`, "sáu cờ trận rách cắm thành vòng, sét chạy từ ngọn cờ này sang ngọn kia, mây giông cuộn (vẽ nửa cỡ)", { ti_le: 2 }), // prettier-ignore
  "CT-69": the(DT, "doan_thien_nhat_kich", 206, 92, 8, [158, 46], kiemGay, `${TEN}: Đoạn Thiên Nhất Kích (charge)`, "cự kiếm gãy nằm ngang ủi thẳng tới trước, sau lưng là năm rãnh đất và hồn hoả", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-70": the(DT, "u_minh_tran_hon", 204, 204, 6, [102, 102], chuong, `${TEN}: U Minh Trấn Hồn (circleAt)`, "chuông âm mờ bóng úp xuống quanh trùm rồi ngân, mỗi tiếng một vành sóng nhấc hồn hoả lên"), // prettier-ignore
};
