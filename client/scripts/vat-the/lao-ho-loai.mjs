// ĐƯỜNG LAO RIÊNG CỦA TỪNG HỌ QUÁI THƯỜNG (QUYET_DINH_M3 mục 139.3, #3779), nối tiếp mẫu sói VQ-09. Mỗi họ một kiểu tới: hổ VỒ (bật lên rồi bổ xuống), hồ LƯỚT chữ chi kéo lửa hồn, mãng TRƯỜN uốn sóng.
// Như sói: chỉ vẽ vài MẢNH nhỏ, lúc chạy `xepLaoHo` đặt dọc đường nên nhẹ và co theo quãng lao thật. Bụi dùng lại hai mảnh của sói. Mảnh vẽ hướng sang phải.
import { bam, cong, doi, em, kep, mang, net } from "../hieu-ung/but.mjs";
import { chop, hon, luc, quang } from "./don-quai-2.mjs";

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
/** Dải sáng mảnh của một đoạn chữ chi, sáng dần về đầu. */
function hoLuot(m, _k, { X, Y, P }) {
  const ds = cong([X - 84, Y], [X - 40, Y - 5], [X, Y], null, 50);
  quang(m, ds, (t) => 1 + 5 * t, P[2], 90);
  net(m, ds, (t) => 0.3 + 2.3 * t ** 1.4, [[0.78, P[0], 255], [0.35, P[1], 240], [0, P[2], 190]]); // prettier-ignore
}
/** Lửa hồn bùng lên ở chỗ vừa lướt qua: đầu tròn, ngọn vểnh ngược hướng chạy. */
function hoLua(m, k, { X, Y, P }) {
  const q = k / 6;
  const co = [0.55, 1, 1.05, 0.85, 0.6, 0.35][k];
  const y = Y - q * 5;
  const lay = sin(k * 1.9) * 2;
  const ds = cong([X - 5 + lay, y - 17 * co], [X + 3 + lay, y - 9 * co], [X, y], null, 24);
  const a = k > 3 ? 190 : 255;
  quang(m, ds, (t) => (2 + 6 * t) * co, P[2], 95);
  net(m, ds, (t) => (0.5 + 4.6 * t ** 1.2) * co, [[0.86, P[0], a], [0.62, P[1], a], [0.24, P[2], a], [0, P[3], a]]); // prettier-ignore
}

// ---- MÃNG TRƯỜN
/** Một nhịp rãnh trườn: nửa chu kỳ sóng, hai đầu nằm trên trục nên nối được với nhau. */
function manRanh(m, _k, { X, Y }) {
  const ds = Array.from({ length: 49 }, (_, i) => [X + i - 4, Y - 9 * sin(((i - 4) / 40) * PI)]);
  net(m, ds, () => 3.1, [[0.55, RANH[0], 190], [0, RANH[1], 150]]); // prettier-ignore
  net(m, ds.map(([u, v]) => [u, v - 3.2]), () => 0.7, [[0, RANH[2], 170]]); // prettier-ignore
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

/** Mỗi họ: mảnh (ô, neo, số khung, `mau` = tô theo hệ), các hệ của loài trong họ. */
export const LAO_HO = {
  ho: {
    ten: "Hổ vồ", loai: "ho", cac_he: ["none", "kim"],
    manh: {
      vet: { w: 88, h: 48, neo: [82, 33], khung: 1, mau: true, ve: hoVet },
      dap: { w: 52, h: 42, neo: [24, 27], khung: 4, ve: hoDap },
    },
  },
  cao: {
    ten: "Hồ lướt", loai: "ngan_ho", cac_he: ["moc", "hoa"],
    manh: {
      luot: { w: 90, h: 18, neo: [86, 10], khung: 1, mau: true, ve: hoLuot },
      lua: { w: 20, h: 30, neo: [11, 24], khung: 6, mau: true, ve: hoLua },
    },
  },
  man: {
    ten: "Mãng trườn", loai: "thanh_lan_mang", cac_he: ["thuy"],
    manh: {
      ranh: { w: 40, h: 20, neo: [0, 14], khung: 1, ve: manRanh },
      nuoc: { w: 36, h: 30, neo: [18, 24], khung: 6, mau: true, ve: manNuoc },
      mui: { w: 54, h: 42, neo: [48, 21], khung: 1, mau: true, ve: manMui },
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
/** Độ lệch của THÂN quái khỏi đường thẳng ở chỗ `q` (0..1): `cao` lên trên màn hình, `ngang` vuông góc đường lao. Bóng mờ đi theo đây. */
export function thanLao(kieu, q, dai) {
  if (kieu === "ho") return { cao: 0.17 * dai * sin(PI * kep(q)) ** 0.9, ngang: 0 };
  if (kieu === "cao") return { cao: 0, ngang: chi(q) };
  return { cao: 0, ngang: -9 * sin((q * dai * PI) / nhipTruon(dai)) };
}
/** Chỗ đặt từng mảnh sau `ms`, trục x dọc đường lao dài `dai`, trục y vuông góc: `[{ manh, k, x, y, mo, goc, dung, co, lat }]`; `dung` = luôn đứng thẳng trên màn hình, `co` = co theo chiều dài, `lat` = lật dọc. Mảnh `bui_*` là của sói. */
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
