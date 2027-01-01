// ĐƯỜNG LAO RIÊNG CỦA TỪNG HỌ QUÁI THƯỜNG (QUYET_DINH_M3 mục 139.3, #3779), nối tiếp mẫu sói VQ-09. Mỗi họ một kiểu tới: hổ VỒ (bật lên rồi bổ xuống), hồ LƯỚT chữ chi kéo lửa hồn, mãng TRƯỜN uốn sóng, gấu DẬM từng bước nứt đất, hạt CHUI cát rồi trồi lên.
// Như sói: chỉ vẽ vài MẢNH nhỏ, lúc chạy `xepLaoHo` đặt dọc đường nên nhẹ và co theo quãng lao thật. Bụi dùng lại hai mảnh của sói. Mảnh vẽ hướng sang phải.
import { bam, cong, doi, em, gay, kep, mang, net, nhieu } from "../hieu-ung/but.mjs";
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
/** Đá (hoặc băng) hất lên quanh hố rồi rơi xuống. */
function gauDa(m, k, { X, Y, P }) {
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
function gauU(m, _k, { X, Y, P }) {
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

/** Mỗi họ: mảnh (ô, neo, số khung, `mau` = tô theo hệ), các hệ của loài trong họ. */
export const LAO_HO = {
  ho: {
    ten: "Hổ vồ", loai: "ho", cac_he: ["none", "kim"],
    manh: {
      vet: { w: 88, h: 48, neo: [83, 34], khung: 1, mau: true, ve: hoVet },
      dap: { w: 43, h: 28, neo: [22, 16], khung: 4, ve: hoDap },
    },
  },
  cao: {
    ten: "Hồ lướt", loai: "ngan_ho", cac_he: ["moc", "hoa"],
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
    ten: "Gấu dậm", loai: "hung_au", cac_he: ["tho", "bang"],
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
/** Độ lệch của THÂN quái khỏi đường thẳng ở chỗ `q` (0..1): `cao` lên trên màn hình, `ngang` vuông góc đường lao, `hien` độ rõ (hạt chìm dưới cát). Bóng mờ đi theo đây. */
export function thanLao(kieu, q, dai) {
  if (kieu === "ho") return { cao: 0.17 * dai * sin(PI * kep(q)) ** 0.9, ngang: 0 };
  if (kieu === "cao") return { cao: 0, ngang: chi(q) };
  if (kieu === "gau") return { cao: 12 * abs(sin(PI * soBuoc(dai) * q)), ngang: 0 };
  if (kieu === "hat") {
    const chim = sin(PI * kep(q));
    return { cao: -5 * chim, ngang: 0, hien: 1 - 0.85 * kep(chim * 2) };
  }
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
      if (k < 12) them("nen", 0, x - 4, y, kep((12 - k) / 5));
      if (t < 8) for (const s of [-1, 1]) them(s < 0 ? "bui_to" : "bui_nho", floor(t), x - 6 + s * 9, y + 5, 1, 0, true); // prettier-ignore
      if (t < 6) them("da", floor(t), x - 4, y, 1, 0, true);
    }
    if (k < 5) them("u", 0, min(dai, max(42, dau)), 0, [0.8, 1, 1, 0.7, 0.35][floor(k)]);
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
