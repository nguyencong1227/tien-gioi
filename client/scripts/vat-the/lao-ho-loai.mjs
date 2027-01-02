// ĐƯỜNG LAO RIÊNG CỦA TỪNG HỌ QUÁI THƯỜNG (QUYET_DINH_M3 mục 139.3, #3779), nối tiếp mẫu sói VQ-09. Mỗi họ một kiểu tới: hổ VỒ (bật lên rồi bổ xuống), hồ LƯỚT chữ chi kéo lửa hồn, mãng TRƯỜN uốn sóng, gấu DẬM từng bước nứt đất, hạt CHUI cát rồi trồi lên, giao CƯỠI sóng băng, quy XOAY mai, binh tướng KÉO đao xung trận, vượn NHẢY từng chặng.
// Như sói: chỉ vẽ vài MẢNH nhỏ, lúc chạy `xepLaoHo` đặt dọc đường nên nhẹ và co theo quãng lao thật. Bụi dùng lại hai mảnh của sói. Mảnh vẽ hướng sang phải.
import { bam, cong, cung, doi, em, gay, kep, khuc, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { bui, chop, giotDoc, hon, luc, manh, MAU, quang } from "./don-quai-2.mjs";

const { PI, sin, abs, min, max, floor, round, hypot, atan2, asin } = Math;
const BUI = [0xffffff, 0xfff0d8, 0xe0c498, 0x9c7850, 0x443020];
const RANH = [0x443020, 0x5c4028, 0xc8a878]; // rãnh đất: đáy, thành, mép sáng

// ---- HỔ VỒ
/** Ba vệt vuốt rách dài theo đà bổ xuống, chụm ở đầu. */
function hoVet(m, _k, { X, Y, P }) {
  for (let i = -1; i <= 1; i++) {
    const ds = cong(
      [X - 78 + abs(i) * 14, Y - 20 + i * 9],
      [X - 34, Y - 17 + i * 11],
      [X, Y + i * 8],
      null,
      50,
    );
    const r = (t) => (i ? 2.6 : 3.4) * sin(PI * (0.04 + t * 0.9)) ** 0.8;
    quang(m, ds, (t) => r(t) + 3.5, P[2], 70);
    luc(m, ds, r, P);
  }
}
/** Chỗ đáp: ba rãnh vuốt cày sâu, đất hất tung về phía trước. */
function hoDap(m, k, { X, Y }) {
  const q = k / 4;
  const a = 255 * kep((1 - q) * 2.4);
  for (let i = -1; i <= 1; i++) {
    const ds = cong(
      [X - 20, Y + i * 6],
      [X - 6, Y + i * 7.5],
      [X + 12 - abs(i) * 4, Y + i * 8],
      null,
      30,
    );
    net(m, ds, (t) => 2.6 * sin(PI * (0.1 + t * 0.8)), [[0.5, RANH[0], a], [0, RANH[1], a * 0.9]]); // prettier-ignore
    net(m, ds.map(([u, v]) => [u, v + 2.2]), (t) => 0.8 * sin(PI * t), [[0, RANH[2], a * 0.8]]); // prettier-ignore
  }
  if (k === 0) chop(m, X + 6, Y - 2, 14, 9, BUI, 0.2);
  for (let i = 0; i < 9; i++) {
    const g = -0.25 - (i / 8) * 2.1;
    const L = (9 + bam(i, 31) * 13) * em(0, 0.8, q + 0.18);
    const [u, v] = doi(X + 4, Y, g, L);
    hon(m, u, v + q * q * 16, 1.3 + bam(i, 32) * 1.6, g + q * 4, a);
  }
}

// ---- HỒ LƯỚT
/** Lửa hồn của hồ hệ mộc ngả ngọc trắng: màu lục của hệ chìm vào cỏ. */
const HON_LAM = [0xffffff, 0xd0ffe0, 0x60e0b0, 0x1c8068, 0x0c3430];
const mauHon = (P) => (P === MAU.moc ? HON_LAM : P);
/** Dải sáng mảnh của một đoạn chữ chi, sáng dần về đầu. */
function hoLuot(m, _k, { X, Y, P: he }) {
  const P = mauHon(he);
  const ds = cong([X - 84, Y], [X - 40, Y - 5], [X, Y], null, 50);
  quang(m, ds, (t) => 1 + 5 * t, P[2], 90);
  net(m, ds, (t) => 0.3 + 2.3 * t ** 1.4, [[0.78, P[0], 255], [0.35, P[1], 240], [0, P[2], 190]]); // prettier-ignore
}
/** Lửa hồn bùng lên ở chỗ vừa lướt qua: đầu tròn, ngọn vểnh ngược hướng chạy. */
function hoLua(m, k, { X, Y, P: he }) {
  const P = mauHon(he);
  const q = k / 6;
  const co = [0.55, 1, 1.05, 0.85, 0.6, 0.35][k];
  const y = Y - q * 5;
  const lay = sin(k * 1.9) * 2;
  const ds = cong([X - 5 + lay, y - 17 * co], [X + 3 + lay, y - 9 * co], [X, y], null, 24);
  const a = k > 3 ? 190 : 255;
  // lưỡi phụ thấp hơn, liếm ngược phía: thiếu nó thì giống giọt nước
  const phu = cong([X + 6 - lay, y - 11 * co], [X + 1 - lay, y - 7 * co], [X + 2, y - 1], null, 24);
  const r = (t) => (0.5 + 4.4 * t ** 1.2) * co;
  const r2 = (t) => (0.4 + 3 * t) * co;
  quang(m, ds, (t) => r(t) + 1.6, P[2], 95);
  net(m, phu, (t) => r2(t) + 1, [[0, P[4], a]]); // viền sẫm cho nổi trên cỏ
  net(m, ds, (t) => r(t) + 1, [[0, P[4], a]]);
  net(m, phu, r2, [[0.5, P[1], a], [0, P[2], a]]); // prettier-ignore
  net(m, ds, r, [[0.8, P[0], a], [0.5, P[1], a], [0.18, P[2], a], [0, P[3], a]]); // prettier-ignore
}

// ---- MÃNG TRƯỜN
/** Một nhịp rãnh trườn: nửa chu kỳ sóng, hằn sâu ở khúc uốn, mảnh dần rồi đứt ở chỗ đổi bên. */
function manRanh(m, _k, { X, Y }) {
  const ds = Array.from({ length: 37 }, (_, i) => [X + i + 2, Y - 9 * sin(((i + 2) / 40) * PI)]);
  const day = (t) => 0.5 + 3.5 * sin(PI * t) ** 0.8 + (nhieu(t * 9, 1, 96) - 0.5) * 1.2;
  net(m, ds, day, [[0.5, RANH[0], 200], [0, RANH[1], 155]]); // prettier-ignore
  net(m, ds.slice(8, 30).map(([u, v]) => [u, v - 3.6]), (t) => 0.9 * sin(PI * t), [[0, RANH[2], 190]]); // prettier-ignore
}
/** Nước bắn thành vương miện ở mỗi khúc uốn: bốn lưỡi nước cao thấp so le, ngọn cong ra rồi rơi thành giọt. */
function manNuoc(m, k, { X, Y, P }) {
  const q = k / 6;
  const a = 255 * kep((1 - q) * 2.2);
  const cao = [0.5, 0.9, 1, 0.8, 0.45, 0.2][k];
  m.to((u, v) => {
    const d = ((u - X) / (7 + q * 7)) ** 2 + ((v - Y) / (2.6 + q * 2)) ** 2;
    return d > 1 ? null : [d > 0.55 ? P[1] : P[2], a * (d > 0.55 ? 0.9 : 0.5)];
  });
  [-1.5, -0.5, 0.5, 1.5].forEach((s, i) => {
    const L = [13, 18, 16, 11][i] * cao;
    const x = X + s * (3.6 + q * 2.4);
    const ds = cong([x, Y], [x + s * 1.5, Y - L * 0.7], [x + s * (3 + q * 4), Y - L], null, 20);
    if (k < 5) net(m, ds, (t) => 2.9 * (1 - t * 0.75) * (1 - q * 0.45), [[0.86, P[0], a], [0.52, P[1], a], [0.16, P[2], a], [0, P[3], a]]); // prettier-ignore
    const [u, v] = [x + s * (4 + q * 5), Y - L - 2 + q * q * 9];
    if (k > 0) net(m, [[u, v - 2.5], [u, v]], (t) => 0.5 + 1.1 * t, [[0.5, P[0], a], [0, P[2], a]]); // prettier-ignore
  });
}
/** Đầu sóng: mũi nước rẽ đôi trước đầu rắn. */
function manMui(m, _k, { X, Y, P }) {
  for (const s of [-1, 1]) {
    const ds = cong([X - 44, Y + s * 17], [X - 12, Y + s * 13], [X, Y], null, 40);
    quang(m, ds, (t) => 2 + 3 * t, P[2], 70);
    luc(m, ds, (t) => 0.5 + 2.7 * sin(PI * (0.1 + t * 0.75)), P);
  }
  mang(m, [[X + 3, Y, 1], [X - 9, Y - 5], [X - 5, Y, 1], [X - 9, Y + 5]], (_u, v) => (v < Y ? P[0] : P[1]), P[4], 255, 0.8); // prettier-ignore
}

// ---- GẤU DẬM
/** Hố chân: lòng đất lún, vành đất vỡ nhô quanh, vết nứt mảnh gãy khúc toả ra. */
function gauNen(m, _k, { X, Y }) {
  for (let i = 0; i < 11; i++) {
    const g = (i / 11) * 2 * PI + (bam(i, 51) - 0.5) * 0.4;
    const L = 15 + bam(i, 52) * 8;
    const ds = gay([X + Math.cos(g) * 8, Y + sin(g) * 5], [X + Math.cos(g) * L, Y + sin(g) * L * 0.6], 3, 1.6, i + 53); // prettier-ignore
    net(m, ds, (t) => 1 - t * 0.55, [[0, RANH[0], 210]]);
  }
  m.to((u, v) => {
    const d = hypot((u - X) / 10, (v - Y) / 6) + (nhieu(u / 2.5, v / 2.5, 5) - 0.5) * 0.35;
    return d > 1 ? null : [v < Y - 2 ? RANH[0] : RANH[1], 200];
  });
  for (let i = 0; i < 12; i++) {
    const g = (i / 12) * 2 * PI + 0.2;
    hon(m, X + Math.cos(g) * 10.5, Y + sin(g) * 6.5, 1.5 + bam(i, 54) * 1.3, i, 255, [RANH[2], 0xa08058, 0x745434, RANH[0]]); // prettier-ignore
  }
}
/** Hệ kim của tượng ấn: đá xám ánh vàng, màu vàng ròng trông như hạt ngô. */
const DA_KIM = [0xffffff, 0xffe8a8, 0xb4a48c, 0x746860, 0x2c2624];
const mauDa = (P) => (P === MAU.kim ? DA_KIM : P);
/** Đá (hoặc băng) hất lên quanh hố rồi rơi xuống. */
function gauDa(m, k, { X, Y, P: he }) {
  const P = mauDa(he);
  const q = (k + 0.7) / 6;
  const a = 255 * kep((1 - q) * 2.6);
  if (k === 0) chop(m, X, Y - 3, 13, 9, P, 0.2);
  for (let i = 0; i < 8; i++) {
    const g = (i / 7 - 0.5) * 2;
    const x = X + g * (5 + 15 * em(0, 1, q + 0.15));
    const y = Y - (15 + bam(i, 61) * 12) * 4 * q * (1 - q) * (1 - abs(g) * 0.35) - 1;
    const r = (1.9 + bam(i, 62) * 1.8) * (1 - q * 0.3);
    if (i % 3 === 1) manh(m, x, y, -PI / 2 + g, 4.5, 1.7, P, a);
    else hon(m, x, y, r, g + q * 5, a, [P[1], P[2], P[3], P[4]]);
  }
}
/** Tường đất (hoặc băng) bị đầu con gấu ủi dồn lên: đá tảng chồng thành hình cung, bụi lùa phía sau. */
function gauU(m, _k, { X, Y, P: he }) {
  const P = mauDa(he);
  const C = [P[1], P[2], P[3], P[4]];
  for (let i = 0; i < 6; i++) bui(m, X - 27 - bam(i, 72) * 7, Y - 15 + i * 6, 5.5, 120, i, [P[0], P[1], P[2]]); // prettier-ignore
  for (const [vong, n, r] of [
    [24, 9, 3.4],
    [30, 11, 4.6],
  ])
    for (let i = 0; i < n; i++) {
      const g = -1.25 + (i / (n - 1)) * 2.5;
      const co = 0.55 + 0.45 * Math.cos(g) + (bam(i, vong) - 0.5) * 0.35;
      hon(m, X - 36 + Math.cos(g) * vong, Y + sin(g) * (vong - 9), r * co, i * 1.7 + vong, 255, C);
    }
  for (let i = 0; i < 5; i++) {
    const g = -0.9 + i * 0.45;
    manh(m, X - 36 + Math.cos(g) * 35, Y + sin(g) * 25, g, 3.4, 1.2, P);
  }
}

// ---- HẠT CHUI CÁT
const CAT = [0xfff0cc, 0xf0cc90, 0xcc9c5c, 0x8c6034, 0x4c3018];
/** Một mô cát: phụt lên, đội thành gò rồi xẹp dần. Chuỗi mô nối nhau thành đường hầm. */
function hatMo(m, k, { X, Y }) {
  const cao = [6, 9.5, 8.5, 6.5, 4, 2][k];
  const rong = [9, 13.5, 14.5, 15, 15.5, 15.5][k];
  const a = [255, 255, 255, 245, 200, 110][k];
  m.to((u, v) => {
    const d = (u - X) / rong;
    if (abs(d) >= 1) return null;
    const n = nhieu(u / 2.4, 3, 81) - 0.5;
    const tren = Y - (cao + n * 5) * (1 - d * d) ** 0.8;
    const duoi = Y + 4 * Math.sqrt(1 - d * d);
    if (v < tren || v > duoi) return null;
    if (k < 5 && (v - tren < 0.9 || duoi - v < 1)) return [CAT[4], a * 0.85];
    const t = (v - tren) / (duoi - tren) + d * 0.3 + (nhieu(u / 2, v / 2, 84) - 0.5) * 0.5;
    return [t < 0.22 ? CAT[0] : t < 0.52 ? CAT[1] : t < 0.82 ? CAT[2] : CAT[3], a];
  });
  const q = (k + 0.6) / 5;
  if (k < 4)
    for (let i = 0; i < 4; i++) {
      const x = X + (bam(i, 92) - 0.5) * (12 + 22 * q);
      const y = Y - cao * 0.6 - (7 + bam(i, 93) * 15) * 4 * q * (1 - q);
      hon(m, x, y, (1.2 + bam(i, 94)) * (1 - q * 0.4), i + q * 4, 255, CAT);
    }
}
/** Ngòi đuôi thò khỏi cát, rẽ cát như vây cá: ba đốt cong về trước, mũi nọc tím. */
function hatDuoi(m, _k, { X, Y }) {
  const N = MAU.tim;
  const ds = cong([X - 5, Y], [X - 11, Y - 14], [X - 5, Y - 27], [X + 6, Y - 23], 40);
  for (let i = 0; i < 4; i++) {
    const [u, v] = ds[floor([0.06, 0.34, 0.62, 0.88][i] * (ds.length - 1))];
    const r = [5, 4.5, 4, 4.4][i];
    const C = i === 3 ? [N[1], N[2]] : [CAT[1], CAT[2]]; // đốt đuôi màu cát, chỉ bầu nọc tím
    m.to((x, y) => {
      const d = hypot(x - u, y - v) / r;
      if (d > 1) return null;
      return [d > 0.78 ? (i === 3 ? N[4] : CAT[4]) : x + y < u + v - 1.5 ? C[0] : C[1], 255];
    });
  }
  const [u, v] = ds.at(-1);
  mang(m, [[u + 8, v + 9, 1], [u - 1, v + 3], [u + 3, v - 3]], (x, y) => (x - u > y - v ? N[0] : N[1]), N[4], 255, 0.9); // prettier-ignore
  for (let i = 0; i < 6; i++) hon(m, X - 11 + i * 3.4, Y + 1 - sin((i / 5) * PI) * 1.5, 2.2 + bam(i, 87), i, 255, CAT); // prettier-ignore
}
/** Trồi lên: miệng hố vỡ, cát đá văng thành vòm, bụi cát phồng, nọc tím bắn theo. */
function hatTroi(m, k, { X, Y }) {
  const q = (k + 0.5) / 5;
  const a = 255 * kep((1 - q) * 2.2);
  m.to((u, v) => {
    const d = hypot((u - X) / (11 + q * 5), (v - Y) / (5.5 + q * 2)) + (nhieu(u / 2.4, v / 2.4, 85) - 0.5) * 0.4; // prettier-ignore
    return d > 1 ? null : [d < 0.6 ? CAT[4] : d < 0.85 ? CAT[3] : CAT[2], a * 0.9];
  });
  for (let i = 0; i < 7; i++) {
    const s = (i - 3) / 3;
    bui(m, X + s * (9 + q * 9), Y - 2 - (1 - s * s) * (5 + q * 13), (4.5 + bam(i, 88) * 2) * (0.8 + q * 0.5), 210 * (1 - q), i, [CAT[0], CAT[1], CAT[2]]); // prettier-ignore
  }
  for (let i = 0; i < 15; i++) {
    const s = (i - 7) / 7;
    const [x, y] = [
      X + s * (6 + 19 * em(0, 0.9, q + 0.1)),
      Y - (20 + bam(i, 86) * 16) * (1 - abs(s) * 0.45) * 4 * (q * 0.85 + 0.08) * (0.92 - q * 0.85),
    ];
    if (i % 4 === 1) giotDoc(m, x, y, -PI / 2 + s * (1 + q * 2), 2.5, MAU.tim, a);
    else hon(m, x, y, (1.6 + bam(i, 89) * 1.7) * (1 - q * 0.3), i + q * 5, a, CAT);
  }
}

// ---- GIAO CƯỠI SÓNG BĂNG
/** Ngọn sóng lớn cuộn về trước: lưng dốc thoải, lòng sóng sẫm, mép đổ bọt trắng vuốt như móng. */
function giaoSong(m, _k, { X, Y, P }) {
  const lung = cong([X - 46, Y + 1], [X - 26, Y - 4], [X - 24, Y - 33], [X - 4, Y - 33], 40);
  const mui = cong([X - 4, Y - 33], [X + 6, Y - 33], [X + 11, Y - 26], [X + 9, Y - 18], 20);
  const long = cong([X + 9, Y - 18], [X + 3, Y - 27], [X - 10, Y - 20], [X + 5, Y + 1], 30);
  quang(m, [...lung, ...mui], (t) => 5 * em(0, 0.4, t), P[2], 50);
  // dải nước chạy dọc lưng sóng, càng vào lòng càng sẫm
  mang(
    m,
    [...lung, ...mui, ...long].map(([u, v]) => [u, v, 1]),
    (u, v) => {
      const d = (u - X) * 0.55 - (v - Y) * 0.2 + sin((v - Y) / 7) * 2.5;
      const s = (((d / 5.5) % 1) + 1) % 1;
      if (v > Y - 3) return P[1];
      return u > X - 9 && v > Y - 22 ? (s < 0.3 ? P[2] : P[3]) : s < 0.24 ? P[0] : s < 0.62 ? P[1] : P[2]; // prettier-ignore
    },
    P[4],
    255,
    1,
  );
  net(m, [...khuc(lung, 0.45, 1), ...mui], (t) => 0.9 + 2.2 * t, [[0, P[0], 255]]);
  for (let i = 0; i < 4; i++) giotDoc(m, X + 10 - i * 5, Y - 17 - i * 3 + (i % 2) * 2, 1.9, 2.4, P);
  for (let i = 0; i < 10; i++)
    hon(m, X - 40 + i * 5.2, Y + 1 - bam(i, 111) * 3, 1.8 + bam(i, 112) * 2, i, 255, [P[0], P[0], P[1], P[3]]); // prettier-ignore
}
/** Chùm gai băng đâm chéo lên theo đà lao, rồi vỡ vụn. */
function giaoGai(m, k, { X, Y, P }) {
  const cao = [0.5, 1, 1, 1, 0.55, 0][k];
  const q = kep((k - 3) / 3);
  for (const [dx, L, g] of [
    [-7, 15, -1.95],
    [7, 17, -0.95],
    [0, 25, -1.3],
  ]) {
    // prettier-ignore
    if (!cao) break;
    const [x, l] = [X + dx, L * cao];
    const n = [-Math.sin(g), Math.cos(g)];
    const r = 3.9 * (0.6 + 0.4 * cao);
    const u0 = doi(x, Y, g, l);
    const giua = doi(x, Y, g, l * 0.55);
    mang(
      m,
      [[...u0, 1], [giua[0] + n[0] * r, giua[1] + n[1] * r, 1], [x + n[0] * r * 0.7, Y + 1, 1], [x - n[0] * r * 0.7, Y + 1, 1], [giua[0] - n[0] * r, giua[1] - n[1] * r, 1]],
      (u, v) => {
        const d = (u - x) * n[0] + (v - Y) * n[1];
        return d < -1 ? P[0] : d < 0.8 ? P[1] : P[2];
      },
      P[4],
      255,
      0.9,
    ); // prettier-ignore
  }
  if (k === 1) chop(m, X + 5, Y - 20, 6, 6, P, 0.3);
  if (k > 2)
    for (let i = 0; i < 7; i++) {
      const s = (i - 3) / 3;
      const t = q * 0.9 + 0.1;
      const y = Y - 8 - bam(i, 121) * 14 - 14 * t * (1 - t) + t * t * 12;
      manh(m, X + s * (6 + 13 * t), min(Y, y), s * 2 + t * 4, 3.8 * (1 - t * 0.4), 1.6, P, 255 * kep((1 - q) * 2.5 + 0.25)); // prettier-ignore
    }
}
/** Vạt đất đóng băng: mép rạn, vài vệt sáng. */
function giaoBang(m, _k, { X, Y, P }) {
  m.to((u, v) => {
    const d = hypot((u - X) / 21, (v - Y) / 8) + (nhieu(u / 3, v / 2.4, 131) - 0.5) * 0.5;
    if (d > 1) return null;
    if (d > 0.86) return [P[0], 210];
    return [nhieu(u / 5 + v / 3, v / 1.6, 132) > 0.66 ? P[0] : d < 0.5 ? P[1] : P[2], 165];
  });
  for (let i = 0; i < 4; i++) {
    const g = i * 1.7 + 0.4;
    net(m, gay([X, Y], [X + Math.cos(g) * 15, Y + sin(g) * 5.5], 3, 1.5, i + 133), () => 0.55, [[0, P[3], 200]]); // prettier-ignore
  }
}

// ---- QUY XOAY MAI
/** Hai dải nước quấn quanh mai đang xoay: nửa trước sáng và dày, nửa sau mảnh. */
function quyXoay(m, k, { X, Y, P }) {
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 2; i++) {
      const g0 = (k / 3) * PI + i * PI + j * 0.9;
      const [rx, ry, y] = [45 - j * 7, 14 - j * 2, Y - j * 8];
      const c = cung(X, y, rx, ry, g0, g0 + 2.3, 70);
      const r = (t) => {
        const truoc = 0.5 + 0.5 * sin(g0 + 2.3 * t);
        return (0.6 + (4.6 - j * 1.4) * truoc) * sin(PI * (0.08 + t * 0.9)) ** 0.6;
      };
      quang(m, c, (t) => r(t) + 2.5, P[2], 60);
      luc(m, c, r, P, j ? 0.8 : 1);
      const [u, v] = c.at(-1);
      giotDoc(m, u, v - 2, g0 + 2.3 + PI / 2, 2.2, P);
    }
}

// ---- BINH TƯỚNG XUNG TRẬN
/** Rãnh đao kéo lê trên đất: khe sẫm dày đều để các đoạn nối liền, một bên đất bị hất thành gờ sáng, đáy thưa vài chỗ còn hồng. */
function binhRanh(m, _k, { X, Y, P }) {
  const ds = Array.from({ length: 47 }, (_, i) => [X + i - 1, Y + (nhieu(i / 6, 2, 141) - 0.5) * 2.6 * sin((PI * i) / 46)]); // prettier-ignore
  const r = (t) => 2.1 + (nhieu(t * 12, 1, 142) - 0.5) * 1.3 * sin(PI * t);
  net(m, ds.map(([u, v]) => [u, v - 2.6]), (t) => 1.2 + (nhieu(t * 15, 3, 145) - 0.5) * 1.5, [[0.35, RANH[2], 215], [0, 0xa08058, 190]]); // prettier-ignore
  net(m, ds, r, [[0.35, RANH[0], 235], [0, RANH[1], 205]]); // prettier-ignore
  for (const [a, b] of [[0.1, 0.34], [0.72, 0.84]]) // prettier-ignore
    net(m, khuc(ds, a, b), (t) => 1.1 * sin(PI * (0.15 + t * 0.7)), [[0.6, P[1], 240], [0, P[2], 215]]); // prettier-ignore
  for (const [x, y, c] of [[9, 4, 1.4], [27, 4.6, 1], [31, -5, 1.6]]) hon(m, X + x, Y + y, c, x, 235, [RANH[2], 0xa08058, 0x745434, RANH[0]]); // prettier-ignore
}
/** Tia lửa văng ngược từ lưỡi đao cày đất: vài hạt rời, xa gần khác nhau, mỗi hạt một đuôi ngắn rồi rơi. */
function binhTia(m, k, { X, Y, P }) {
  const q = (k + 0.5) / 5;
  const a = 255 * kep((1 - q) * 2.6);
  if (k === 0) chop(m, X, Y - 2, 8, 7, P, 0.2);
  for (const [g, L, r, d] of [
    [3.35, 23, 1.5, 6],
    [3.75, 17, 1.9, 4],
    [4.2, 20, 1.3, 7],
    [3.55, 11, 1.2, 2],
    [4.5, 12, 1.1, 3],
  ]) {
    const xa = L * em(0, 0.9, q + 0.3);
    const roi = (l) => 12 * q * q * (l / L);
    const [u, v] = doi(X, Y, g, xa);
    const [x, y] = doi(X, Y, g, max(0, xa - d * (1.2 - q)));
    const ds = [[x, min(Y, y + roi(xa - d))], [u, min(Y, v + roi(xa))]]; // prettier-ignore
    const day = (t) => (0.35 + r * t * t) * (1 - q * 0.4);
    net(m, ds, (t) => day(t) + 0.8, [[0, P[3], a * 0.8]]);
    net(m, ds, day, [[0.5, P[0], a], [0, P[1], a]]); // prettier-ignore
  }
}
/** Mũi xung trận: hai lớp khí đao cong như mũi thuyền rẽ trước thân, ở giữa một mũi thương thuôn. */
function binhMui(m, _k, { X, Y, P }) {
  for (const [lui, mo, day] of [
    [17, 0.75, 2.2],
    [0, 1, 4.6],
  ]) {
    // prettier-ignore
    const ds = [
      ...cong([X - 50 - lui, Y - 14], [X - 8 - lui, Y - 14], [X + 15 - lui, Y], null, 50),
      ...cong([X + 15 - lui, Y], [X - 8 - lui, Y + 14], [X - 50 - lui, Y + 14], null, 50).slice(1),
    ];
    const r = (t) => 0.3 + day * sin(PI * t) ** 2.2;
    quang(m, ds, (t) => r(t) + 2.5, P[2], 60);
    luc(m, ds, r, P, mo);
  }
  const giao = cong([X - 72, Y], [X - 30, Y], [X + 12, Y], null, 60);
  luc(m, giao, (t) => 0.3 + 2.9 * sin(PI * (0.03 + t * 0.94)) ** 1.6 * (0.4 + t * 0.6), P);
}

// ---- VƯỢN NHẢY CHẶNG
/** Vành chấn động chỗ vượn nện xuống: sóng bụi đất sát mặt đất, mép ngoài sắc, trong tan dần; nhịp sau nở rộng và đứt khúc. */
function vuonVong(m, k, { X, Y }) {
  const [rx, ry, day] = k ? [22, 8.4, 0.26] : [17, 6.8, 0.42];
  m.to((u, v) => {
    const [i, j] = [(u - X) / rx, (v - Y) / ry];
    const g = atan2(j, i);
    const d = hypot(i, j) + (nhieu(Math.cos(g) * 3 + 9, sin(g) * 3 + 9, 163) - 0.5) * 0.16;
    if (d > 1 || d < 1 - day) return null;
    if (k && nhieu(Math.cos(g) * 2.4 + 5, sin(g) * 2.4 + 5, 164) < 0.42) return null;
    const t = (d - 1 + day) / day; // 0 mép trong, 1 mép ngoài
    return [t > 0.72 ? BUI[1] : t > 0.38 ? BUI[2] : BUI[3], (k ? 200 : 240) * kep(t * 1.6 + 0.15)];
  });
}

/** Mỗi họ: mảnh (ô, neo, số khung, `mau` = tô theo hệ), `muon` mảnh tô theo hệ mượn của họ khác, các hệ của loài trong họ. */
export const LAO_HO = {
  ho: {
    ten: "Hổ vồ", loai: "ho", cac_he: ["none", "kim"],
    manh: {
      vet: { w: 88, h: 48, neo: [83, 34], khung: 1, mau: true, ve: hoVet },
      dap: { w: 43, h: 28, neo: [22, 16], khung: 4, ve: hoDap },
    },
  },
  cao: {
    ten: "Hồ lướt", loai: "ngan_ho", cac_he: ["moc", "hoa", "am"],
    manh: {
      luot: { w: 93, h: 15, neo: [86, 8], khung: 1, mau: true, ve: hoLuot },
      lua: { w: 19, h: 29, neo: [9, 23], khung: 6, mau: true, ve: hoLua },
    },
  },
  man: {
    ten: "Mãng trườn", loai: "thanh_lan_mang", cac_he: ["thuy"],
    manh: {
      ranh: { w: 40, h: 21, neo: [0, 14], khung: 1, ve: manRanh },
      nuoc: { w: 46, h: 28, neo: [23, 23], khung: 6, mau: true, ve: manNuoc },
      mui: { w: 53, h: 40, neo: [47, 20], khung: 1, mau: true, ve: manMui },
    },
  },
  gau: {
    ten: "Gấu dậm", loai: "hung_au", cac_he: ["tho", "bang", "kim"],
    manh: {
      nen: { w: 45, h: 28, neo: [25, 14], khung: 1, ve: gauNen },
      da: { w: 48, h: 38, neo: [23, 31], khung: 6, mau: true, ve: gauDa },
      u: { w: 41, h: 47, neo: [39, 24], khung: 1, mau: true, ve: gauU },
    },
  },
  hat: {
    ten: "Hạt chui cát", loai: "sa_hat", cac_he: ["tho", "am"],
    manh: {
      mo: { w: 32, h: 34, neo: [16, 29], khung: 6, ve: hatMo },
      duoi: { w: 29, h: 34, neo: [14, 29], khung: 1, ve: hatDuoi },
      troi: { w: 55, h: 44, neo: [28, 35], khung: 5, ve: hatTroi },
    },
  },
  giao: {
    ten: "Giao cưỡi sóng băng", loai: "han_giao_au", cac_he: ["bang"],
    manh: {
      song: { w: 61, h: 43, neo: [46, 39], khung: 1, mau: true, ve: giaoSong },
      gai: { w: 35, h: 27, neo: [17, 25], khung: 6, mau: true, ve: giaoGai },
      bang: { w: 50, h: 22, neo: [25, 11], khung: 1, mau: true, ve: giaoBang },
    },
  },
  quy: {
    ten: "Quy xoay mai", loai: "boi_son_quy", cac_he: ["thuy"], muon: ["nuoc"],
    manh: { xoay: { w: 103, h: 47, neo: [52, 25], khung: 3, mau: true, ve: quyXoay } },
  },
  binh: {
    ten: "Binh tướng xung trận", loai: "am_binh", cac_he: ["kim", "hoa", "am"],
    manh: {
      cay: { w: 54, h: 15, neo: [4, 7], khung: 1, mau: true, ve: binhRanh },
      tia: { w: 34, h: 30, neo: [26, 25], khung: 5, mau: true, ve: binhTia },
      giao: { w: 100, h: 36, neo: [76, 18], khung: 1, mau: true, ve: binhMui },
    },
  },
  vuon: {
    ten: "Vượn nhảy chặng", loai: "da_vien", cac_he: ["tho", "moc"],
    manh: { vong: { w: 48, h: 21, neo: [24, 10], khung: 2, ve: vuonVong } },
  },
}; // prettier-ignore

const TOI = 3.2; // đầu sóng tới cuối đường sau bấy nhiêu nhịp 50 ms, như sói
const dauSong = (k) => em(0, TOI, k + 0.6);
/** Số đoạn chữ chi và độ lệch ngang của hồ. */
const CHI = { doan: 4, lech: 15 };
const chi = (q) => {
  const t = kep(q) * CHI.doan;
  const i = min(CHI.doan - 1, floor(t));
  const dinh = (j) => (j === 0 || j === CHI.doan ? 0 : j % 2 ? -CHI.lech : CHI.lech);
  return dinh(i) + (dinh(i + 1) - dinh(i)) * (t - i);
};
/** Bề dài một khúc uốn của mãng: quanh 40 px, chia vừa khít quãng lao. */
const nhipTruon = (dai) => dai / max(1, round(dai / 40));
/** Số bước dậm của gấu: mỗi bước quanh 70 px, bước cuối rơi đúng chỗ dừng. */
const soBuoc = (dai) => max(1, round(dai / 70));
/** Số chặng nhảy của vượn: mỗi chặng quanh 95 px, chặng cuối đáp đúng chỗ dừng. */
const soNhay = (dai) => max(1, round(dai / 95));
/** Độ lệch của THÂN quái khỏi đường thẳng ở chỗ `q` (0..1): `cao` lên trên màn hình, `ngang` vuông góc đường lao, `hien` độ rõ (hạt chìm dưới cát). Bóng mờ đi theo đây. */
export function thanLao(kieu, q, dai) {
  if (kieu === "ho") return { cao: 0.17 * dai * sin(PI * kep(q)) ** 0.9, ngang: 0 };
  if (kieu === "cao") return { cao: 0, ngang: chi(q) };
  if (kieu === "gau") return { cao: 12 * abs(sin(PI * soBuoc(dai) * q)), ngang: 0 };
  if (kieu === "vuon") return { cao: 28 * abs(sin(PI * soNhay(dai) * q)), ngang: 0 };
  if (kieu === "hat") {
    const chim = sin(PI * kep(q));
    return { cao: -5 * chim, ngang: 0, hien: 1 - 0.85 * kep(chim * 2) };
  }
  if (kieu === "giao") return { cao: 0.09 * dai * abs(sin(2 * PI * q)), ngang: 0 };
  if (kieu === "quy" || kieu === "binh") return { cao: 0, ngang: 0 };
  return { cao: 0, ngang: -9 * sin((q * dai * PI) / nhipTruon(dai)) };
}
/** Chỗ đặt từng mảnh sau `ms`, trục x dọc đường lao dài `dai`, trục y vuông góc: `[{ manh, k, x, y, mo, goc, dung, co, lat }]`; `dung` = luôn đứng thẳng trên màn hình, `co` = co theo chiều dài, `lat` = lật dọc (mảnh `dung`: soi gương khi lao sang trái). Mảnh `bui_*` là của sói. */
export function xepLaoHo(kieu, ms, dai) {
  const k = ms / 50;
  const dau = dauSong(k) * dai;
  const ra = [];
  const them = (manh, kh, x, y, mo = 1, goc = 0, dung = false, co = 1, lat = false) =>
    ra.push({ manh, k: kh, x, y, mo, goc, dung, co, lat });
  const luc0 = (x) => k + 0.6 - TOI * nguoc(x / dai); // tuổi của mảnh tại x
  if (kieu === "ho") {
    for (let i = 0; i < 5; i++) if (k < 8) them(i % 2 ? "bui_to" : "bui_nho", floor(k), -6 + i * 7, 6 + bam(i, 3) * 8 - 4, 1, 0, true); // prettier-ignore
    const t = k - TOI + 0.9;
    if (t >= 0) {
      for (let i = 0; i < 6; i++) if (t < 8) them(i % 2 ? "bui_nho" : "bui_to", floor(t), dai - 26 + i * 7, 7 + bam(i, 4) * 10 - 5, 1, 0, true); // prettier-ignore
      if (t < 6) them("dap", min(3, floor(t / 1.5)), dai - 8, 4, t < 5 ? 1 : 0.5);
    }
    // vệt vuốt đi cùng thân hổ lúc bổ xuống, không chạy trước
    if (k >= 2 && k < 7)
      them(
        "vet",
        0,
        dai - 4 - 26 * (1 - em(2, 3.8, k)),
        -4 - 10 * (1 - em(2, 3.8, k)),
        [0.75, 1, 0.9, 0.6, 0.3][floor(k) - 2],
      );
  } else if (kieu === "cao") {
    for (let i = 0; i < CHI.doan; i++) {
      const q1 = (i + 1) / CHI.doan;
      const t = luc0(q1 * dai);
      const [dx, dy] = [dai / CHI.doan, chi(q1) - chi(i / CHI.doan)];
      // nét co đúng bằng đoạn chữ chi, đường ngắn cũng không thò ra
      if (t >= 0 && t < 4) them("luot", 0, q1 * dai, chi(q1), [1, 0.85, 0.55, 0.3][floor(t)], atan2(dy, dx), false, hypot(dx, dy) / 84); // prettier-ignore
    }
    const n = max(3, floor(dai / 25));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * dai;
      const t = (luc0(x) - 0.3) * 0.75;
      if (t >= 0 && t < 6)
        them("lua", floor(t), x, chi(x / dai) + (bam(i, 8) - 0.5) * 6, 1, 0, true);
    }
  } else if (kieu === "gau") {
    const n = soBuoc(dai);
    for (let i = 1; i <= n; i++) {
      const x = (i / n) * dai;
      const y = i === n ? 0 : i % 2 ? 7 : -7; // chân trái, chân phải
      const t = luc0(x);
      if (t < 0) continue;
      if (k < 12) them("nen", 0, x - 4, y, kep((12 - k) / 5), 0, true);
      if (t < 8) for (const s of [-1, 1]) them(s < 0 ? "bui_to" : "bui_nho", floor(t), x - 6 + s * 9, y + 5, 1, 0, true); // prettier-ignore
      if (t < 6) them("da", floor(t), x - 4, y, 1, 0, true);
    }
    if (k < 5) them("u", 0, min(dai, max(42, dau)), 0, [0.8, 1, 1, 0.7, 0.35][floor(k)]);
  } else if (kieu === "giao") {
    const n = max(2, round(dai / 36));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * dai;
      const t = luc0(x);
      if (t >= 0 && k < 12) them("bang", 0, x + (bam(i, 134) - 0.5) * 12, 1, kep((12 - k) / 5), 0, true, 0.75 + bam(i, 135) * 0.45, i % 2 === 1); // prettier-ignore
    }
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * dai;
      const t = (luc0(x) - 0.4) * 0.8;
      if (t >= 0 && t < 6) them("gai", floor(t), x, i % 2 ? 12 : -10, 1, 0, true, 1, true);
    }
    if (k < 5) them("song", 0, max(30, min(dai, dau)), 6, [0.85, 1, 1, 0.7, 0.35][floor(k)], 0, true, 1, true); // prettier-ignore
  } else if (kieu === "quy") {
    const n = max(2, round(dai / 40));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * dai;
      const t = (luc0(x) - 0.2) * 0.8;
      if (t >= 0 && t < 6) them("nuoc", floor(t), x, i % 2 ? 13 : -9, 1, 0, true);
    }
    if (k < 8) them("xoay", floor(k * 1.6) % 3, dau, 3, kep((8 - k) / 3), 0, true);
  } else if (kieu === "binh") {
    const n = max(2, round(dai / 45));
    const nhip = dai / n;
    for (let i = 0; i < n; i++) {
      const mo = kep((8 + (4 * i) / n - k) / 4); // tan dần từ đầu đường
      if (mo && luc0((i + 1) * nhip) >= 0) them("cay", 0, i * nhip, i % 2 ? 1 : -1, mo, 0, false, nhip / 45); // prettier-ignore
      const t = luc0((i + 0.6) * nhip);
      if (t >= 0 && t < 5) them("tia", floor(t), (i + 0.6) * nhip, 1, 1, 0, true, 1, true);
    }
    if (k < 5) them("giao", 0, min(dai, max(50, dau)), 0, [0.85, 1, 1, 0.7, 0.35][floor(k)]);
  } else if (kieu === "vuon") {
    const n = soNhay(dai);
    for (let i = 1; i <= n; i++) {
      const x = (i / n) * dai;
      const t = luc0(x) - 1; // thân tới sau đầu sóng chừng một nhịp: đáp rồi đất mới nứt
      if (t < 0) continue;
      them("nen", 0, x, 0, kep((12 - k) / 5), 0, true);
      if (t < 4) them("vong", floor(t / 2), x, 1, t < 3 ? 1 : 0.5, 0, true);
      if (t < 8) for (const s of [-1, 1]) them("bui_nho", floor(t), x - 3 + s * (7 + t * 0.85), 5, 1, 0, true); // prettier-ignore
    }
  } else if (kieu === "hat") {
    const n = max(3, round(dai / 17));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * (dai - 6);
      if (bam(i, 95) < 0.2 && i < n - 2) continue; // vài quãng trống
      // phụt nhanh, xẹp chậm; càng xa con quái càng xẹp sớm nên ụn to dần về phía nó
      const t = luc0(x) * (2 - (1.2 * x) / dai);
      if (t >= 0 && k < 12) them("mo", t < 2 ? floor(t) : min(5, 2 + floor((t - 2) / 2)), x, (i % 2 ? 2.5 : -2.5) + 2, kep((12 - k) / 3), 0, true); // prettier-ignore
    }
    const t = k - TOI + 0.9;
    if (t < 0.4) them("duoi", 0, max(8, dau), 2, 1, 0, true, 1, true);
    if (t >= 0 && t < 7.5) them("troi", floor(t / 1.5), dai - 4, 3, 1, 0, true);
  } else {
    const nhip = nhipTruon(dai);
    for (let i = 0; i * nhip < dai - 1; i++) {
      const t = luc0((i + 1) * nhip);
      if (t >= 0 && k < 12) them("ranh", 0, i * nhip, 0, kep((12 - k) / 5), 0, false, nhip / 40, i % 2 === 1); // prettier-ignore
      const t2 = (luc0((i + 0.5) * nhip) - 0.2) * 0.8;
      if (t2 >= 0 && t2 < 6) them("nuoc", floor(t2), (i + 0.5) * nhip, i % 2 ? 9 : -9, 1, 0, true);
    }
    if (k < 5) them("mui", 0, min(dai, max(44, dau)), 0, [0.8, 1, 1, 0.7, 0.35][floor(k)]);
  }
  return ra;
}
/** Nghịch đảo của `em(0, 1, t)` (trơn bậc ba): mảnh tại `x` sinh ra đúng lúc đầu sóng đi qua. */
function nguoc(v) {
  return 0.5 - sin(asin(1 - 2 * kep(v)) / 3);
}
