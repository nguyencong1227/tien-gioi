// ĐẠN CỦA QUÁI THƯỜNG theo hệ (#2942 lô 1): mỗi hệ một dáng đạn riêng + chớp trúng riêng, đọc được cả khi không phân biệt màu.
// Hình không nói dối: đầu đạn gói trong `BAN_KINH` = `BOLT_RADIUS` của máy chủ (thêm 1 px viền); đuôi chỉ kéo về PHÍA SAU. Đạn vẽ hướng sang phải, game xoay theo `angle`.
import { bam, cong, cung, doi, em, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { bac, moi, N, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, abs, max, min, hypot, atan2 } = Math;
export const [DW, DH] = [64, 40];
/** Tâm đạn / tâm chỗ trúng trong ô. */
export const DAN_NEO = [40, 20];
/** Bán kính máy chủ tính trúng (`BOLT_RADIUS`, `server/src/systems/bolt.ts`; test canh). */
export const BAN_KINH = 6;
/** Số khung chớp trúng. */
export const NT = 6;
const [X, Y] = DAN_NEO;
const VIEN = 0x1a1410;

/** Đuôi lượn sóng thon về sau: `L` dài, `r` nửa rộng ở đầu, `bien` biên độ, `lech` pha. */
function duoi(m, k, L, r, bien, lech, C, mo = 1, y0 = 0) {
  const ds = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    return [X - 2 - t * L, Y + y0 * (1 - t * 0.4) + sin(t * 7 - (k / N) * TAU + lech) * bien * t];
  });
  net(
    m,
    ds,
    (t) => r * (1 - t) ** 0.8,
    [
      [0.62, C[0], 235],
      [0.3, C[1], 205],
      [0, C[2], 150],
    ],
    mo,
    (t) => 1 - t * 0.75,
  );
}
/** Hạt rơi lại phía sau, mỗi hạt sống đúng N khung nên khép vòng. */
function hatSau(m, k, n, L, rong, hat, ve) {
  for (let i = 0; i < n; i++) {
    const t = (bam(i, hat) + k / N) % 1;
    ve(X - 5 - t * L, Y + (bam(i, hat, 1) - 0.5) * 2 * rong * (0.5 + t * 0.7), t, i);
  }
}
/** Dán một phần đạn (vẽ riêng) kèm viền: đầu đạn viền tối; đuôi hệ nhạt (phong, băng) viền sẫm cùng hệ để thấy được trên tuyết. */
function dau(m, ve, c = VIEN) {
  const n = moi(DW, DH);
  ve(n);
  vien(m, n, c);
}
/** Khối cầu có hướng sáng trên trái. */
const cau = (n, r, C, fn = () => 0) =>
  n.to((x, y) => {
    const [u, v] = [(x - X) / r, (y - Y) / r];
    const d = hypot(u, v);
    return d > 1 ? null : [bac(C, 0.62 - (u * 0.35 + v * 0.55) * 0.8 - d * 0.12 + fn(u, v)), 255];
  });

// ---- KIM: phi luân bốn lưỡi, xoay một phần tư vòng mỗi chu kỳ (bốn lưỡi giống nhau nên khép)
export const KIM = [0xfffbe0, 0xf4d874, 0xc89838, 0x6e4a18];
function danKim(m, k) {
  for (const [s, L] of [
    [-3.2, 24],
    [3.2, 19],
  ])
    net(
      m,
      [
        [X - 3, Y + s],
        [X - L - 3 * sin((k / N) * TAU + s), Y + s * 0.7],
      ],
      (t) => 1.2 * (1 - t),
      [
        [0.4, KIM[0], 220],
        [0, KIM[1], 150],
      ],
      1,
      (t) => 1 - t,
    );
  dau(m, (n) => {
    const g = ((k / N) * TAU) / 4;
    for (let i = 0; i < 4; i++) {
      const a = g + (i * TAU) / 4;
      mang(
        n,
        [[...doi(X, Y, a, 6.4), 1], doi(X, Y, a + 0.75, 3.2), [X, Y], doi(X, Y, a - 0.5, 2.6)],
        (x, y) => ((x - X) * -sin(a) + (y - Y) * cos(a) > 0 ? KIM[2] : KIM[0]),
      );
    }
    n.to((x, y) => {
      const d = hypot(x - X, y - Y);
      return d < 1.1 ? [KIM[3], 255] : d < 2.7 ? [KIM[1], 255] : null;
    });
  });
}
function trungKim(m, q) {
  const r = 4 + 13 * em(0, 0.6, q);
  if (q < 0.4) m.to((x, y) => (hypot(x - X, y - Y) < 6 * (1 - q) ? [KIM[1], 255] : null));
  for (let i = 0; i < 4; i++) {
    const g = PI / 4 + (i * TAU) / 4;
    net(
      m,
      [doi(X, Y, g, r * 0.35 + q * 5), doi(X, Y, g, r + 1)],
      (t) => 2.9 * sin(PI * min(1, t + 0.15)) * (1 - q * 0.75),
      [
        [0.5, KIM[0], 255],
        [0.22, KIM[1], 250],
        [0, KIM[3], 235],
      ],
    );
  }
  for (let i = 0; i < 7; i++) {
    const g = i * 0.9 + 0.3;
    const [x, y] = doi(X, Y, g, 5 + q * (8 + bam(i, 3) * 5));
    m.sao(x, y, q < 0.5 ? 1 : 0, KIM[1], KIM[0], 255 * (1 - q * 0.8));
  }
}

// ---- MỘC: hạt gai, hai lá cuốn phía sau
export const MOC = [0xdcffa8, 0x8cd858, 0x4c9038, 0x24501c];
export const la = (m, x, y, g, r, a = 255) =>
  mang(
    m,
    [
      [...doi(x, y, g, r), 1],
      doi(x, y, g + PI / 2, r * 0.45),
      [...doi(x, y, g + PI, r), 1],
      doi(x, y, g - PI / 2, r * 0.45),
    ],
    (u, v) => ((u - x) * -sin(g) + (v - y) * cos(g) > 0 ? MOC[2] : MOC[1]),
    r > 3 ? MOC[3] : null,
    a,
  );
function danMoc(m, k) {
  duoi(m, k, 24, 2.2, 5, 0, [MOC[1], MOC[2], MOC[3]]);
  duoi(m, k, 24, 2.2, 5, PI, [MOC[0], MOC[1], MOC[2]], 0.9);
  hatSau(m, k, 4, 25, 5, 11, (x, y, t, i) =>
    la(m, x, y, t * 7 + i, 3.6 - t * 1.2, 255 * min(1, (1 - t) * 2)),
  );
  dau(m, (n) => {
    const g = ((k / N) * TAU) / 5;
    for (let i = 0; i < 5; i++) {
      const a = g + (i * TAU) / 5;
      mang(
        n,
        [[...doi(X, Y, a, 6.6), 1], doi(X, Y, a + 0.6, 3.4), doi(X, Y, a - 0.6, 3.4)],
        MOC[0],
      );
    }
    cau(
      n,
      4.4,
      [MOC[0], MOC[1], MOC[1], MOC[2], MOC[2]],
      (u, v) => 0.14 * sin(atan2(v, u) * 5 - g * 5),
    );
  });
}
function trungMoc(m, q) {
  for (let i = 0; i < 7; i++) {
    const g = (i * TAU) / 7 + 0.2;
    const r = 3 + 12.5 * em(0, 0.9, q);
    la(m, ...doi(X, Y, g + q * 0.7, r), g + q * 3, 5 * (1 - q * 0.45), 255 * min(1, (1 - q) * 2.4));
  }
  if (q < 0.5) m.to((x, y) => (hypot(x - X, y - Y) < 5.5 * (1 - q * 1.6) ? [MOC[0], 245] : null));
}

// ---- THUỶ: giọt nước đầu tròn, đuôi chẻ hai dòng, bọt khí rơi lại
export const THUY = [0xf0fcff, 0x9cd8ff, 0x4a90e2, 0x1c4490];
export const bot = (m, x, y, r, a) =>
  m.to((u, v) => {
    const d = hypot(u - x, v - y);
    return d > r ? null : [d > r - 1 ? THUY[1] : THUY[2], d > r - 1 ? a : a * 0.45];
  });
function danThuy(m, k) {
  duoi(m, k, 22, 4.4, 2.4, 0, [THUY[1], THUY[2], THUY[3]]);
  duoi(m, k, 30, 1.6, 4.4, 1.2, [THUY[0], THUY[1], THUY[2]], 0.95);
  hatSau(m, k, 4, 26, 6, 23, (x, y, t, i) =>
    bot(m, x, y, 1.6 + (i % 2) * 0.9, 255 * min(1, (1 - t) * 2)),
  );
  dau(m, (n) => {
    cau(
      n,
      5.6,
      [THUY[0], THUY[1], THUY[2], THUY[2], THUY[3]],
      (u, v) => 0.12 * sin(u * 5 + v * 2 - (k / N) * TAU),
    );
    n.phu(X - 2, Y - 3, 0xffffff);
    n.phu(X - 1, Y - 3, 0xffffff);
  });
}
function trungThuy(m, q) {
  const r = 4 + 12 * em(0, 0.8, q);
  m.to((x, y) => {
    const d = hypot(x - X, (y - Y) / 0.8);
    const w = 2.6 * (1 - q) + 0.5;
    return abs(d - r) < w + 0.4
      ? [d < r - 0.3 ? THUY[1] : d < r + w - 0.8 ? THUY[2] : THUY[3], 250 * (1 - q * 0.6)]
      : null;
  });
  for (let i = 0; i < 8; i++) {
    const g = (i * TAU) / 8 + 0.2;
    const [x, y] = doi(X, Y, g, r + 1 + (i % 2) * 2);
    net(m, [doi(x, y, g + PI, 4.5 * (1 - q)), [x, y]], (t) => 0.4 + t * 1.7 * (1 - q * 0.6), [
      [0.5, THUY[0], 255],
      [0, THUY[3], 245],
    ]);
  }
  if (q < 0.4) m.to((x, y) => (hypot(x - X, y - Y) < 5 * (1 - q) ? [THUY[0], 235] : null));
}

// ---- HOẢ: cầu lửa, ba lưỡi lửa liếm ngược, tàn đỏ
export const HOA = [0xfffbd0, 0xffd048, 0xf87828, 0xb42818];
function danHoa(m, k) {
  duoi(m, k, 30, 5, 3.4, 0, [HOA[2], HOA[2], HOA[3]], 0.95);
  duoi(m, k, 20, 2.8, 3.2, 2.1, [HOA[1], HOA[1], HOA[2]], 1, -2.4);
  duoi(m, k, 21, 2.8, 3.2, 4.2, [HOA[1], HOA[1], HOA[2]], 1, 2.4);
  hatSau(m, k, 5, 28, 7, 31, (x, y, t) =>
    m.sao(x, y, t < 0.35 ? 1 : 0, HOA[2], HOA[1], 255 * min(1, (1 - t) * 2)),
  );
  dau(m, (n) =>
    n.to((x, y) => {
      const [u, v] = [x - X, y - Y];
      const d = hypot(u - 0.6, v) / (5.5 + 0.5 * sin(atan2(v, u) * 3 + (k / N) * TAU));
      return d > 1 ? null : [d < 0.46 ? HOA[0] : d < 0.76 ? HOA[1] : HOA[2], 255];
    }),
  );
}
function trungHoa(m, q) {
  const R = 6 + 10 * em(0, 0.7, q);
  m.to((x, y) => {
    const [u, v] = [x - X, y - Y];
    const g = atan2(v, u);
    const d = hypot(u, v) / (R * (0.78 + 0.22 * sin(g * 6 + 0.6) + 0.12 * sin(g * 3 + q * 4)));
    if (d > 1 || d < q * 1.25 - 0.25) return null; // rỗng dần từ giữa
    const s = d + q * 0.55;
    return [
      s < 0.42 ? HOA[0] : s < 0.78 ? HOA[1] : s < 1.12 ? HOA[2] : HOA[3],
      250 * min(1, (1 - q) * 3),
    ];
  });
  for (let i = 0; i < 6; i++) {
    const [x, y] = doi(X, Y, i * 1.05 + 0.4, 6 + q * 11);
    m.sao(x, y - q * 2, q < 0.4 ? 1 : 0, HOA[2], HOA[1], 255 * (1 - q));
  }
}

// ---- THỔ: tảng đá nhiều mặt lăn tròn, bụi và sỏi
export const THO = [0xf4dcaa, 0xd0a468, 0x966c3c, 0x553a1e];
export const cuc = (m, x, y, r, g, a = 255) =>
  mang(
    m,
    [0, 1, 2, 3, 4].map((i) => [...doi(x, y, g + (i * TAU) / 5, r * (0.8 + 0.3 * bam(i, 5))), 1]),
    (u, v) => (v - y + (u - x) * 0.5 < 0 ? THO[1] : THO[2]),
    r > 2.2 ? THO[3] : null,
    a,
  );
function danTho(m, k) {
  hatSau(m, k, 7, 25, 4, 41, (x, y, t) => {
    const r = 3.6 - t * 1.4;
    m.to((u, v) => (hypot(u - x, v - y) < r ? [t < 0.45 ? THO[0] : THO[1], 165 * (1 - t)] : null));
  });
  hatSau(m, k, 4, 26, 6, 47, (x, y, t, i) =>
    cuc(m, x, y, 2.3 - (i % 2) * 0.5, t * 6, 255 * min(1, (1 - t) * 2.5)),
  );
  dau(m, (n) => {
    const g = (k / N) * TAU;
    // góc đá nhô ra tối đa 6 px; hoa văn mặt đá quay cùng khối, hướng sáng đứng yên
    n.to((x, y) => {
      const [u, v] = [x - X, y - Y];
      const a = atan2(v, u) - g;
      const [r, d] = [5.6 + 0.6 * cos(a * 3) + 0.3 * cos(a * 5 + 1), hypot(u, v)];
      if (d > r) return null;
      const mat = [0.16, -0.12, 0.05, -0.2, 0.1, -0.05][
        Math.floor((((a % TAU) + TAU) % TAU) / (TAU / 6))
      ];
      const ao = hypot(u - cos(g + 1) * 2.4, v - sin(g + 1) * 2.4) < 1.3;
      return [
        ao ? THO[3] : bac(THO, 0.62 - (u * 0.4 + v * 0.7) * 0.075 + mat * (d > 1.6 ? 1 : 0)),
        255,
      ];
    });
  });
}
function trungTho(m, q) {
  m.to((x, y) => {
    const [u, v] = [x - X, y - Y];
    const d = hypot(u, v) / (6 + 11 * em(0, 0.8, q));
    const h = nhieu(x / 3.4, y / 3.4, 7);
    return d < 0.72 + h * 0.3 && d > q * 0.9 - h * 0.3
      ? [h > 0.5 ? THO[0] : THO[1], 175 * (1 - q)]
      : null;
  });
  for (let i = 0; i < 7; i++) {
    const g = (i * TAU) / 7 + 0.5;
    const [x, y] = doi(X, Y, g, 3 + 12 * em(0, 0.8, q));
    cuc(m, x, y + q * q * 3, 3.6 - q * 1.6 - (i % 3) * 0.4, g + q * 4, 255 * min(1, (1 - q) * 2.6));
  }
}

// ---- PHONG: lưỡi gió trăng khuyết, bụng lưỡi phía trước, vệt xé kéo từ hai mũi
export const PHONG = [0xffffff, 0xc4f8e0, 0x78cca8, 0x2c7460];
function danPhong(m, k) {
  const nhip = sin((k / N) * TAU);
  dau(
    m,
    (n) => {
      for (const s of [-1, 1])
        net(
          n,
          cong(
            [X - 4, Y + s * 4.6],
            [X - 10, Y + s * (5 + nhip * s * 1.5)],
            [X - 25 - nhip * s * 3, Y + s * 1.5],
          ),
          (t) => 1.7 * (1 - t),
          [
            [0.45, PHONG[0], 245],
            [0, PHONG[1], 225],
          ],
          1,
          (t) => 1 - t * 0.8,
        );
      hatSau(n, k, 3, 22, 3, 53, (x, y, t) =>
        net(
          n,
          [
            [x, y],
            [x - 6, y],
          ],
          () => 0.8,
          [[0, PHONG[1], 210 * min(1, (1 - t) * 2)]],
        ),
      );
    },
    PHONG[3],
  );
  dau(m, (n) =>
    n.to((x, y) => {
      const [u, v] = [x - X, y - Y];
      if (hypot(u, v) > 6.2 || hypot(u + 5.2, v) < 6) return null;
      const e = 6.2 - hypot(u, v);
      const vet = abs(((v + (k / N) * 6 + 24) % 6) - 3) < 0.8;
      return [
        e < 0.9 ? PHONG[3] : e < 2.3 ? PHONG[0] : vet ? PHONG[0] : e < 3.4 ? PHONG[1] : PHONG[2],
        255,
      ];
    }),
  );
  // hạt nhân mờ giữa lưỡi: vùng trúng là hình tròn, không phải chỉ lưỡi
  m.to((x, y) =>
    hypot(x - X, y - Y) < 5 && hypot(x - X + 5.2, y - Y) < 5 ? [PHONG[2], 150] : null,
  );
}
function trungPhong(m, q) {
  const mo = 1 - em(0.55, 1, q) * 0.85;
  for (let i = 0; i < 3; i++) {
    const g = (i * TAU) / 3 + q * 3.4;
    const r = 5 + 11 * em(0, 0.8, q);
    net(
      m,
      cung(X, Y, r, r, g, g + 1.75),
      (t) => 3 * sin(PI * t) * (1 - q * 0.5),
      [
        [0.5, PHONG[0], 255],
        [0.24, PHONG[2], 250],
        [0, PHONG[3], 225],
      ],
      mo,
    );
    net(
      m,
      cung(X, Y, r * 0.55, r * 0.55, g + 1, g + 2.4),
      (t) => 1.6 * sin(PI * t) * (1 - q * 0.6),
      [
        [0.5, PHONG[1], 240],
        [0, PHONG[3], 200],
      ],
      mo,
    );
  }
}

// ---- BĂNG: mũi tinh thể hai mảnh, vụn băng hình thoi lấp lánh phía sau
export const BANG = [0xffffff, 0xc8f4ff, 0x68bce8, 0x2a5c9c];
export const thoi = (m, x, y, g, L, r, a = 255, v0 = null) =>
  mang(
    m,
    [
      [...doi(x, y, g, L), 1],
      [...doi(x, y, g + PI / 2, r), 1],
      [...doi(x, y, g + PI, L * 0.8), 1],
      [...doi(x, y, g - PI / 2, r), 1],
    ],
    (u, v) => ((u - x) * -sin(g) + (v - y) * cos(g) > 0 ? BANG[2] : BANG[1]),
    v0,
    a,
  );
function danBang(m, k) {
  dau(
    m,
    (n) => {
      duoi(n, k, 25, 3, 0.8, 0, [BANG[1], BANG[2], BANG[2]]);
      hatSau(n, k, 6, 27, 6, 61, (x, y, t, i) => {
        thoi(n, x, y, t * 3 + i, 2.9 - t, 1.5, 255 * min(1, (1 - t) * 2.2));
        if ((k + i) % 4 === 0) n.sao(x, y, 1, BANG[1], BANG[0], 255 * (1 - t));
      });
    },
    BANG[3],
  );
  dau(m, (n) => {
    mang(
      n,
      [
        [X + 7, Y, 1],
        [X, Y + 5.6, 1],
        [X - 5, Y + 2.4, 1],
        [X - 12, Y, 1],
        [X - 5, Y - 2.4, 1],
        [X, Y - 5.6, 1],
      ],
      (x, y) => {
        const loe = abs(x - y * 0.6 - (X - 20 + (((k + 0.5) / N) % 1) * 26)) < 1.2;
        return loe || abs(y - Y) < 0.8
          ? BANG[0]
          : y < Y
            ? x > X
              ? BANG[0]
              : BANG[1]
            : x > X
              ? BANG[2]
              : BANG[3];
      },
      BANG[3],
    );
  });
}
function trungBang(m, q) {
  const r = 5 + 11.5 * em(0, 0.5, q);
  const vo = em(0.5, 1, q); // nửa sau: cánh vỡ rời ra
  for (let i = 0; i < 6; i++) {
    const g = (i * TAU) / 6 + PI / 6;
    const [x, y] = doi(X, Y, g, r * 0.55 + vo * 4);
    thoi(
      m,
      x,
      y,
      g + vo * 0.8,
      r * 0.5 * (1 - vo * 0.55),
      2.7 * (1 - vo * 0.4),
      255 * (1 - vo * 0.7),
      vo < 0.7 ? BANG[3] : null,
    );
  }
  if (q < 0.5) m.sao(X, Y, 4, BANG[1], BANG[0]);
}

// ---- ÂM: khối khí tím có hốc mắt, hai dải khí quấn, bong bóng độc vỡ
export const AM = [0xf4d8ff, 0xb884ec, 0x74489c, 0x34184c];
function danAm(m, k) {
  duoi(m, k, 28, 3.8, 4.4, 0, [AM[1], AM[2], AM[3]]);
  duoi(m, k, 25, 2.6, 4.4, PI, [AM[0], AM[1], AM[2]], 0.9);
  hatSau(m, k, 4, 26, 6, 71, (x, y, t, i) =>
    m.to((u, v) => {
      const d = hypot(u - x, v - y);
      const r = 1.4 + (i % 2) + t;
      return d > r || (t > 0.7 && d < r - 0.9)
        ? null
        : [d > r - 1 ? AM[1] : AM[2], 240 * min(1, (1 - t) * 2)];
    }),
  );
  dau(m, (n) => {
    cau(
      n,
      5.7,
      [AM[0], AM[1], AM[1], AM[2], AM[2]],
      (u, v) => 0.1 * sin(v * 6 + u * 3 - (k / N) * TAU),
    );
    for (const s of [-1, 1])
      n.to((x, y) => (hypot((x - X - 2) / 1.7, (y - Y - s * 2.3) / 1.4) < 1 ? [AM[3], 255] : null));
    if (k % N < 6) for (const s of [-1, 1]) n.phu(X + 2, Y + s * 2.3, 0xffb0f0);
  });
}
function trungAm(m, q) {
  const r = 5 + 11 * em(0, 0.7, q);
  m.to((x, y) => {
    const [u, v] = [x - X, y - Y];
    const d = hypot(u, v) / r;
    const s = sin(2 * atan2(v, u) + d * 5 - q * 5);
    if (d > 1 || d < q * 1.1 - 0.35) return null;
    return s > 0.1
      ? [d < 0.4 ? AM[0] : AM[1], 240 * (1 - q * 0.8)]
      : s > -0.45
        ? [AM[2], 215 * (1 - q * 0.8)]
        : null;
  });
  for (let i = 0; i < 6; i++) {
    const [x, y] = doi(X, Y, i * 1.05, 6 + q * 9);
    const b = 2.6 - (i % 3) * 0.5;
    m.to((a, c) => {
      const d = hypot(a - x, c - y);
      return d > b || (q > 0.45 && d < b - 1)
        ? null
        : [d > b - 1 ? AM[0] : AM[2], 250 * (1 - q * 0.85)];
    });
  }
}

/** Hình ĐANG CÓ trong game, dựng lại đúng thứ tự lớp của `telegraph-layer.ts` `drawBolt` (bậc Cao): bốn chấm đuôi, quầng, viền, lõi, đốm trắng. */
export function danHienTai(tint) {
  const m = moi(DW, DH);
  const tron = (x, r, c, a) => m.to((u, v) => (hypot(u - x, v - Y) <= r ? [c, a * 255] : null));
  for (let i = 4; i >= 1; i--) tron(X - i * 8, max(1.5, 4 - i * 0.7), tint, 0.45 - i * 0.08);
  tron(X, 9, tint, 0.3);
  tron(X, 5.5, VIEN, 0.85);
  tron(X, 4, tint, 1);
  tron(X, 1.8, 0xffffff, 0.9);
  return m;
}

/** `tint` = màu đạn hiện nay (`castTint`); `dung` = quái thường bắn đạn hệ này (test canh với bảng quái). */
export const DAN = {
  "DQ-01": {
    he: "kim",
    ten: "Kim: phi luân bốn lưỡi",
    tint: 0xe0c25a,
    bay: danKim,
    trung: trungKim,
    dung: ["Phong Nha", "Kiếm Linh", "Hào Quang Linh", "Thông Tý Viên", "Liệt Không Ưng"],
  },
  "DQ-02": {
    he: "moc",
    ten: "Mộc: hạt gai cuốn lá",
    tint: 0x5fbf6a,
    bay: danMoc,
    trung: trungMoc,
    dung: ["Linh Viên"],
  },
  "DQ-03": {
    he: "thuy",
    ten: "Thuỷ: giọt nước chẻ dòng",
    tint: 0x4a90e2,
    bay: danThuy,
    trung: trungThuy,
    dung: ["Thanh Lân Xà"],
  },
  "DQ-04": {
    he: "hoa",
    ten: "Hoả: cầu lửa ba lưỡi",
    tint: 0xe8573a,
    bay: danHoa,
    trung: trungHoa,
    dung: ["Huyết Ảnh", "Huyễn Hồ"],
  },
  "DQ-05": {
    he: "tho",
    ten: "Thổ: tảng đá lăn",
    tint: 0xb8885a,
    bay: danTho,
    trung: trungTho,
    dung: ["Thính Kinh Bạch Viên"],
  },
  "DQ-06": {
    he: "phong",
    ten: "Phong: lưỡi gió khuyết",
    tint: 0x9fe3c2,
    bay: danPhong,
    trung: trungPhong,
    dung: ["Hắc Phong Lang"],
  },
  "DQ-07": {
    he: "bang",
    ten: "Băng: mũi tinh thể",
    tint: 0x8fd8f0,
    bay: danBang,
    trung: trungBang,
    dung: ["Sương Hồ", "Hàn Sơn Quỷ"],
  },
  "DQ-08": {
    he: "am",
    ten: "Âm / độc: khối khí có hốc mắt",
    tint: 0x8a6fb0,
    bay: danAm,
    trung: trungAm,
    dung: [
      "Độc Thiềm",
      "Độc Tước",
      "Huyết Mị",
      "Huyết Sát Chân Truyền",
      "Hải U Linh",
      "Tàn Ảnh Lang",
      "Hủ Cốt Thứu",
    ],
  },
};

/** Khung `k`: 0..N-1 đang bay (khép vòng), N.. chớp trúng. */
export function veDan(ma, k) {
  const m = moi(DW, DH);
  const d = DAN[ma];
  if (k < N) d.bay(m, k);
  else d.trung(m, 0.14 + (k - N) * 0.14);
  return m;
}

export const DAN_QUAI = Object.fromEntries(
  Object.entries(DAN).map(([ma, d]) => [
    ma,
    {
      ten: `Đạn quái thường, hệ ${d.ten}`,
      chu_thich: `Thân đạn đúng cỡ máy chủ tính trúng (6 px), đuôi chỉ kéo về sau. Quái dùng: ${d.dung.join(", ")}.`,
      w: DW,
      h: DH,
      neo: DAN_NEO,
      ve: (k) => veDan(ma, k),
      dong_tac: [
        { ten: "bay", khung: N, ms: 60, lap: true },
        { ten: "trúng", khung: NT, ms: 50, lap: false },
      ],
      hien_tai: {
        ve: () => danHienTai(d.tint),
        w: DW,
        h: DH,
        chu_thich: "Chấm tròn đổi màu theo hệ; không có hình lúc trúng.",
      },
    },
  ]),
);
