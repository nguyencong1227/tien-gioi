// DẤU NHIỆM VỤ trên đầu NPC và QUẦNG DƯỚI ĐỒ RƠI (#2941 lô 2). Quầng vẽ SAU icon vật phẩm; mỗi bậc hiếm khác cả HÌNH lẫn màu để người khó phân biệt màu vẫn nhận ra.
import { cong, cung, mang, net } from "../hieu-ung/but.mjs";
import { moi, N, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, abs, max, min, hypot, atan2, floor } = Math;
/** Màu bậc hiếm: khớp `RARITY_COLORS` của `shared/` (test canh). */
export const MAU_BAC = [0xc9c4b8, 0x6fcf73, 0x4fa3ff, 0xc277ff, 0xffb23f];
const TEN_BAC = ["Phàm phẩm", "Linh phẩm", "Bảo phẩm", "Tiên phẩm", "Thần phẩm"];

const VANG = [0xfffce0, 0xffe060, 0xf0a828, 0xa86018];
const VIEN = 0x2c1808;

/** Đổ khối vàng cho hình `n` (đã tô kín một màu): sáng trên trái, tối dưới phải, vệt bóng quét chéo ở khung `k`. */
function kimLoai(n, k, quet) {
  const dac = (x, y) =>
    x >= 0 && y >= 0 && x < n.w && y < n.h && n.data[(y * n.w + x) * 4 + 3] > 127;
  const out = moi(n.w, n.h);
  for (let y = 0; y < n.h; y++)
    for (let x = 0; x < n.w; x++) {
      if (!dac(x, y)) continue;
      const tren = !dac(x - 1, y) || !dac(x, y - 1);
      const duoi = !dac(x + 1, y) || !dac(x, y + 1);
      const v = x + y * 0.6 - (k - 1) * quet;
      const c =
        v > 0 && v < 3
          ? VANG[0]
          : tren
            ? VANG[0]
            : duoi
              ? VANG[2]
              : y > n.h * 0.58
                ? 0xffc83c
                : VANG[1];
      out.phu(x, y, c, 255);
    }
  return out;
}
const nay = (k, a) => Math.round(sin((k / N) * TAU) * a);

/** VT-08: nhiệm vụ MỚI. Dấu chấm than vàng dáng ngọn thương, chấm là hạt ngọc; nảy nhẹ. */
function dauNhan(k) {
  const m = moi(28, 38);
  const y = 5 + nay(k, 2);
  const n = moi(28, 38);
  mang(
    n,
    [
      [9.6, y + 2],
      [14, y - 0.6],
      [18.4, y + 2],
      [17, y + 11],
      [15.2, y + 18.4],
      [12.8, y + 18.4],
      [11, y + 11],
    ],
    VANG[1],
  );
  n.to((u, v) => (abs(u - 14) + abs(v - (y + 24)) <= 3.9 ? [VANG[1], 255] : null));
  vien(m, kimLoai(n, k, 7), VIEN);
  return m;
}

/** VT-09: nhiệm vụ ĐÃ XONG, về trả. Dấu hỏi vàng tươi to hơn, có vành sáng và tám tia quay phía sau. */
function dauTra(k) {
  const m = moi(40, 44);
  const [cx, cy] = [20, 20];
  m.to((u, v) => {
    const d = hypot(u - cx, v - cy);
    const g = atan2(v - cy, u - cx) + ((k / N) * TAU) / 8;
    const tia = d > 14 && d < 18.7 && cos(g * 8) > 0.1 + ((d - 14) / 4.7) * 0.85;
    if (tia) return [VANG[1], 225];
    if (d > 13 && d < 14.6) return [VANG[0], 235];
    return d <= 13 ? [0xc87818, 120] : null;
  });
  const y = 5 + nay(k, 1);
  const n = moi(40, 44);
  const moc = [
    ...cung(20, y + 8, 6.2, 6, -PI * 1.04, PI * 0.28, 40),
    ...cong([24, y + 12.2], [20.2, y + 14.6], [20, y + 18.4], undefined, 12),
  ];
  net(n, moc, (t) => 2.5 + 0.5 * sin(t * PI), [[0, VANG[1], 255]]);
  n.to((u, v) => (abs(u - 20) + abs(v - (y + 24.6)) <= 3.9 ? [VANG[1], 255] : null));
  vien(m, kimLoai(n, k, 8), VIEN);
  return m;
}

const [QW, QH] = [48, 68];
const [QX, QY] = [24, 54];
const tron = (c, d, t) => {
  const f = (s) => Math.round(((c >> s) & 255) * (1 - t) + ((d >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};

/** Quầng dưới đồ rơi bậc `b`: vành dẹt trên đất + hoa văn riêng; từ bậc 2 có cột sáng, càng hiếm càng cao. */
function quang(b, k) {
  const m = moi(QW, QH);
  const C = MAU_BAC[b];
  const [S, D] = [tron(C, 0xffffff, 0.62), tron(C, 0x10101c, 0.5)];
  const pha = (k / N) * TAU;
  const tho = 0.5 + 0.5 * sin(pha);
  const R = [12, 13, 14, 16, 18][b];
  const elip = (x, y) => hypot(x - QX, (y - QY) / 0.46);
  // cột sáng sau lưng món đồ
  const cao = [0, 0, 28, 38, 50][b];
  if (cao)
    m.to((x, y) => {
      const t = (QY - y) / cao;
      if (t < 0 || t > 1) return null;
      const r = (8 + b * 0.8) * (1 - t * 0.35);
      const e = abs(x - QX) / r;
      if (e > 1) return null;
      const soc = sin(x * 1.1 + pha) * 0.16;
      const a = (1 - t) ** 1.2 * (e < 0.45 ? 0.72 : 0.42) + soc * (1 - t);
      return [e < 0.45 ? S : C, 255 * max(0, min(1, a))];
    });
  // nền và vành
  m.to((x, y) => {
    const d = elip(x, y);
    if (d < R - 1.3) return [C, 46 + 26 * tho];
    if (d < R) return [S, 245];
    return d < R + 1.4 ? [D, 215] : null;
  });
  const tren = (g, r) => [QX + cos(g) * r, QY + sin(g) * r * 0.46];
  if (b === 0)
    // bốn khấc nhỏ
    for (let i = 0; i < 4; i++) {
      const [x, y] = tren((i / 4) * TAU + PI / 4 + pha / 4, R - 4);
      m.to((u, v) => (hypot(u - x, v - y) < 1.2 ? [S, 210] : null));
    }
  if (b === 1)
    // ba chiếc lá lượn theo vành
    for (let i = 0; i < 3; i++) {
      const g = ((i + k / N) / 3) * TAU;
      mang(
        m,
        [[...tren(g - 0.44, R), 1], tren(g, R + 5), [...tren(g + 0.44, R), 1], tren(g, R - 3.4)],
        (x, y) => (elip(x, y) > R ? S : C),
        D,
      );
    }
  if (b === 2)
    // bốn thoi pha lê đứng trên vành
    for (let i = 0; i < 4; i++) {
      const g = ((i + k / N) / 4) * TAU;
      const [x, y] = tren(g, R);
      mang(
        m,
        [
          [x, y - 6.4, 1],
          [x + 2.6, y - 2, 1],
          [x, y + 2, 1],
          [x - 2.6, y - 2, 1],
        ],
        (u) => (u < x ? S : C),
        D,
      );
    }
  if (b === 3) {
    // sao sáu cánh quay + sáu chấm
    for (const o of [0, PI]) {
      const P = [0, 1, 2, 0].map((i) => tren(o + pha / 6 + (i / 3) * TAU, R - 1.6));
      net(m, P, () => 0.8, [[0, S, 225]]);
    }
    for (let i = 0; i < 6; i++) m.sao(...tren(pha / 6 + (i / 6) * TAU, R + 1), 1, C, 0xffffff);
  }
  if (b === 4) {
    // đài sen tám cánh toả ngoài vành, cánh sau vẽ trước
    const G = Array.from({ length: 8 }, (_, i) => ((i + 0.5) / 8) * TAU).sort(
      (p, q) => sin(p) - sin(q),
    );
    for (const g of G) {
      const L = R + 5 + tho * 1.2;
      const [x, y] = tren(g, L);
      mang(
        m,
        [
          [...tren(g - 0.36, R - 5), 1],
          tren(g - 0.3, R + 0.6),
          [x, y - 1.8, 1],
          tren(g + 0.3, R + 0.6),
          [...tren(g + 0.36, R - 5), 1],
        ],
        (u, v, e) => (e < 1.9 ? S : C),
        0x8c4c10,
      );
    }
    for (let i = 0; i < 5; i++) {
      const t = (i / 5 + k / N) % 1;
      m.sao(
        QX + sin(i * 2.4 + t * 2) * 10,
        QY - 6 - t * 42,
        floor(i % 2) + 1,
        C,
        0xffffff,
        255 * min(1, (1 - t) * 2),
      );
    }
  }
  return m;
}
/** Quầng ĐANG có trong game: vòng tròn mờ bán kính 11 (`WorldScene`, chỗ dựng `ring` của đồ rơi). */
const quangCu = (b) =>
  moi(28, 28).to((x, y) => {
    const d = hypot(x - 14, y - 14);
    return d < 10.1 ? [MAU_BAC[b], 46] : d < 11.9 ? [MAU_BAC[b], 230] : null;
  });

const TA = [
  "Vành xám, bốn khấc nhỏ quay chậm.",
  "Vành lục, ba chiếc lá lượn quanh.",
  "Vành lam, bốn thoi pha lê, cột sáng thấp.",
  "Vành tím, sao sáu cánh quay, cột sáng cao vừa.",
  "Đài sen vàng tám cánh, cột sáng cao, đốm bay lên.",
];
export const VAT_NHO = {
  "VT-08": {
    ten: "Dấu nhiệm vụ: có việc mới",
    chu_thich:
      "Dấu chấm than vàng, vệt bóng quét qua, nảy nhẹ trên đầu NPC. Cỡ thật trong game: cao 27 px.",
    w: 28,
    h: 38,
    neo: [14, 34],
    ve: dauNhan,
    dong_tac: [{ ten: "chờ", khung: N, ms: 110, lap: true }],
    hien_tai: { tep: true, w: 40, h: 40, chu_thich: "Chữ in đậm trên vòng tròn vàng mờ." },
  },
  "VT-09": {
    ten: "Dấu nhiệm vụ: đã xong, về trả",
    chu_thich:
      "Dấu hỏi vàng tươi, to hơn dấu nhận, có vành sáng và tám tia quay: về trả là việc quan trọng nhất.",
    w: 40,
    h: 44,
    neo: [20, 40],
    ve: dauTra,
    dong_tac: [{ ten: "chờ", khung: N, ms: 110, lap: true }],
    hien_tai: {
      tep: true,
      w: 40,
      h: 40,
      chu_thich: "Chữ in đậm trên vòng tròn vàng mờ, phóng 1,3 lần.",
    },
  },
  ...Object.fromEntries(
    TEN_BAC.map((ten, b) => [
      `VT-${10 + b}`,
      {
        ten: `Quầng đồ rơi: ${ten}`,
        chu_thich: `${TA[b]} Vẽ sau icon vật phẩm nằm trên đất.`,
        w: QW,
        h: QH,
        neo: [QX, QY],
        bac: b,
        ve: (k) => quang(b, k),
        dong_tac: [{ ten: "chờ", khung: N, ms: 120, lap: true }],
        hien_tai: {
          ve: () => quangCu(b),
          w: 28,
          h: 28,
          chu_thich: "Vòng tròn mờ, chỉ khác màu giữa các bậc.",
        },
      },
    ]),
  ),
};
