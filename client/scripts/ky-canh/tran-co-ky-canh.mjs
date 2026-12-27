// Đồ trong trấn của sáu vùng đã có kỳ cảnh (#2943): tờ riêng `<vùng>-tran`, bật tắt riêng. Vật chọn theo lời thoại NPC từng nơi. Bộ vẽ chung ở `do-tran.mjs`, bố cục ở `bo-cuc-tran.ts`.
import { bam } from "../canh-quan/net.mjs";
import { giaCa } from "./am-suong.mjs";
import {
  banViet,
  biaDa,
  coPhuon,
  DA,
  dayDen,
  denLong,
  DO,
  DONG,
  GO,
  hoaDan,
  khoi,
  khung,
  LAM,
  loRen,
  LUA,
  MUC,
  N,
  sap,
  TAU,
  thuyen,
  to,
  tru,
  tuyetPhu,
} from "./do-tran.mjs";
import { daThu } from "./han-van.mjs";
import { trongTran } from "./liet-ho-hoang.mjs";
import { hop, vien } from "./net-chung.mjs";

/** Màu lửa riêng của lò từng nơi. */
const LUA_MA = [0x0c5a58, 0x1ea08c, 0x64e0b8, 0xe0fff0];
const LUA_KIEM = [0x5c6c88, 0x9cb4d0, 0xdcecfa, 0xffffff];
const LUA_BANG = [0x1c4c9c, 0x3c8ce0, 0x90d4ff, 0xf0fcff];

// ---------------------------------------------------------------- Lang Hoang: Tuyết Đao Quan
const DA_SOI = [0x3c4450, 0x5c6878, 0x8898a8, 0xc8d4dc];
/** Răng cưa: ba hàng nanh. */
const nanh = (x, y) =>
  [12, 21, 30].some((o) => y >= o && y < o + 5 - Math.abs(((x + 1) % 5) - 2) * 1.8);

/** Bàn cờ của người xem cờ: bàn đá thấp, quân đen trắng, hai chén rượu bốc hơi; một quân nhấc lên hạ xuống. */
function banCo(k) {
  const t = to(56, 44);
  for (const x of [2, 45]) {
    tru(t, x + 4.5, 28, 40, (y) => 4.4 + Math.sin(((y - 28) / 12) * 3) * 0.8, DA);
  }
  for (const x of [17, 36]) hop(t, x, 26, x + 3, 40, (a) => DA[a === x ? 3 : 1]);
  hop(t, 11, 23, 45, 26, (x, y) => DA[y === 23 ? 3 : 1]);
  // mặt bàn nhìn chếch
  for (let y = 8; y < 23; y++)
    for (let x = 13 - (y - 8) * 0.15; x < 43 + (y - 8) * 0.15; x++) {
      const o = Math.round(x) % 4 === 1 || y % 3 === 1;
      t.px(x, y, o ? 0xa8783c : x + y < 34 ? 0xf0cc84 : 0xdcb068);
    }
  const quan = (x, y, den) => {
    for (let a = -1; a <= 1; a++)
      for (let b = 0; b <= 1; b++)
        t.px(x + a, y + b, den ? (b ? 0x141018 : 0x4c4858) : b ? 0xc8c4bc : 0xffffff);
  };
  for (let i = 0; i < 11; i++)
    quan(17 + Math.floor(bam(i, 3) * 6) * 4, 10 + Math.floor(bam(i, 9) * 4) * 3, i % 2);
  quan(29, 13 - Math.round(Math.max(0, Math.sin((k / N) * TAU)) * 6), false);
  for (const x of [15, 40]) hop(t, x, 19, x + 2, 21, (a, y) => (y === 19 ? LUA[2] : LAM[2]));
  vien(t, MUC);
  khoi(t, 41, 17, 9, k, 0xffffff, 0.8);
  return t;
}

/** Bia tập bắn: vòng rơm trên giá gỗ, ba mũi tên còn rung, tua đỏ. */
function biaBan(k) {
  // cao bằng người: vành rơm, hai vòng, hồng tâm
  const t = to(30, 38);
  for (const s of [-1, 1])
    for (const d of [0, 1])
      t.net(
        [
          [14 + s * 4 + d, 18],
          [14 + s * 9 + d, 35],
        ],
        GO[d ? 1 : 3],
      );
  hop(t, 6, 30, 23, 31, (x, y) => GO[y === 30 ? 3 : 1]);
  for (let y = 2; y < 27; y++)
    for (let x = 2; x < 28; x++) {
      const r = Math.hypot(x - 14.5, y - 14);
      if (r > 11.4) continue;
      const rom = bam(Math.round((Math.atan2(y - 14, x - 14.5) / TAU) * 28), Math.floor(r / 2), 4);
      const c =
        r < 2
          ? DO[2]
          : r < 4.5
            ? 0xfaf0d8
            : r < 6.8
              ? LAM[2]
              : r < 8.8
                ? 0xfaf0d8
                : [0xa07c34, 0xc8a04c, 0xe4c478][Math.floor(rom * 3)];
      t.px(x, y, x + y > 34 && r >= 2 && r < 8.8 ? (c === LAM[2] ? LAM[1] : 0xdccdaa) : c);
    }
  for (const [x, y, p] of [
    [15, 13, 0],
    [10, 18, 3],
  ]) {
    const g = Math.sin((k / N) * TAU * 2 + p) * 0.8;
    for (let i = 0; i < 9; i++) t.px(x + i * 0.9, y - i * 0.35 + (g * i) / 9, GO[0]);
    for (let i = 7; i < 10; i++)
      for (const d of [-1, 1]) t.px(x + i * 0.9, y - i * 0.35 + d + (g * i) / 9, DO[d < 0 ? 3 : 2]);
  }
  return vien(t, MUC);
}

// ---------------------------------------------------------------- Uy Vân Kinh
const HUYET = [0x3a0c18, 0x701c2c, 0xa8323c, 0xe07060];
/** Vân mây cuộn thành sóng ngang. */
const vanCuon = (x, y) => y > 7 && y < 33 && Math.abs(((y + Math.sin(x * 0.75) * 2) % 8) - 4) < 0.6;

/** Đá mài: bánh đá quay trên máng nước, thanh đao tì lên, tàn lửa bắn. */
function daMai(k) {
  const t = to(58, 50);
  for (const x of [10, 38])
    for (const d of [0, 1, 2]) hop(t, x + d, 20, x + d, 46, GO[d === 0 ? 3 : d === 1 ? 2 : 1]);
  hop(t, 6, 38, 45, 45, (x, y) =>
    y === 38 ? LAM[(x + k) % 6 < 3 ? 3 : 2] : GO[y === 39 ? 4 : x % 8 === 0 ? 1 : 2],
  );
  for (let y = 6; y < 40; y++)
    for (let x = 8; x < 44; x++) {
      const r = Math.hypot(x - 25.5, y - 23);
      if (r > 15) continue;
      const a = Math.atan2(y - 23, x - 25.5) - (k / N) * (TAU / 4);
      const vet = Math.abs(((((a / TAU) * 4) % 1) + 1) % 1) < 0.09 && r > 5;
      t.px(
        x,
        y,
        r < 2.6
          ? GO[3]
          : r < 4
            ? GO[1]
            : vet
              ? DA[1]
              : r > 13
                ? DA[x + y < 46 ? 4 : 1]
                : DA[x + y < 48 ? 3 : 2],
      );
    }
  // đao tì vào mép phải bánh đá
  for (let i = 0; i < 24; i++) {
    const x = 32 + i;
    const y = 13 - i * 0.12;
    const w = i < 18 ? 3.2 - Math.max(0, 5 - i) * 0.5 : 1;
    for (let b = 0; b < w; b++)
      t.px(x, y + b, i < 17 ? DA[b < 1 ? 4 : 3] : i < 18 ? DONG[3] : DO[1]);
  }
  vien(t, MUC);
  for (let i = 0; i < 6; i++) {
    const v = (k / N + bam(i, 5)) % 1;
    t.px(
      34 + v * (6 + bam(i, 2) * 9),
      14 + v * v * 16 - bam(i, 8) * 8 * v,
      LUA[v < 0.4 ? 3 : v < 0.7 ? 2 : 1],
    );
  }
  return t;
}

// ---------------------------------------------------------------- Triều Khư: Bến Vong Xuyên
const SAN = [0x16343c, 0x28606a, 0x4c9c9c, 0xa8e4d8];
/** Đèn cuối bến: trụ đá ba tầng, lồng đèn lớn lửa xanh, quầng sáng thở. */
function denBien(k) {
  const t = to(48, 84);
  const n = 0.5 + 0.5 * Math.sin((k / N) * TAU);
  for (let y = 0; y < 40; y++)
    for (let x = 0; x < 48; x++) {
      const r = Math.hypot(x - 23.5, y - 21);
      if (r < 19) t.px(x, y, LUA_MA[2], Math.round(255 * (1 - r / 19) * (0.22 + n * 0.16)));
    }
  const s = to(48, 84);
  hop(s, 10, 74, 37, 80, (x, y) => DA[y === 74 ? 4 : x < 18 ? 3 : x < 30 ? 2 : 1]);
  tru(s, 23.5, 34, 74, (y) => 6 + (y - 34) * 0.09, DA);
  for (const y of [46, 60]) hop(s, 15, y, 32, y + 2, (x, b) => DA[b === y ? 4 : x < 20 ? 3 : 1]);
  hop(s, 12, 31, 35, 34, (x, y) => DA[y === 31 ? 4 : x < 20 ? 3 : 1]);
  hop(s, 15, 14, 32, 31, (x, y) => {
    if (x === 15 || x === 32 || x === 23 || x === 24) return DONG[x < 24 ? 3 : 1];
    const r = Math.hypot((x - 23.5) / 7, (y - 24) / 8);
    return LUA_MA[r < 0.45 + n * 0.15 ? 3 : r < 0.9 ? 2 : 1];
  });
  for (let i = 0; i < 7; i++)
    hop(s, 21 - i * 1.7, 7 + i, 26 + i * 1.7, 7 + i, SAN[i === 6 ? 0 : i < 2 ? 3 : 1]);
  s.khoi([[23.5, 5, 2.6]], (x, y, v) => DONG[Math.min(4, Math.floor(1 + v * 4))], { day: 2 });
  vien(s, MUC);
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) if (s.dac(x, y)) t.px(x, y, s.mau(x, y));
  return t;
}

// ---------------------------------------------------------------- U Hồn Điện: Vọng Quan
const CAT = [0x5c3c20, 0x946034, 0xcc9454, 0xf4d49c];
const CHAM = [0x20244c, 0x343c7c, 0x5c68b4, 0xb0b8ec];
/** Cồn cát: ba nếp lượn. */
const conCat = (x, y) =>
  [14, 21, 28].some((o) => Math.abs(y - o + Math.sin(x * 0.55 + o) * 2.2) < 0.6);

/** Lều vải của lái buôn: hai cọc trước, tấm bạt sọc phồng theo gió, thảm và bình nước. */
function leuVai(k) {
  const t = to(70, 60);
  hop(t, 10, 26, 59, 52, (x, y) => (y < 44 ? 0x2c1c1c : 0x3c2824));
  hop(t, 8, 50, 61, 55, (x, y) =>
    y === 50 || y === 55 ? DONG[3] : HUYET[(x >> 2) % 3 === 0 ? 3 : (x >> 2) % 3 === 1 ? 1 : 2],
  );
  for (const [x, R] of [
    [20, CHAM],
    [33, CAT],
    [46, CHAM],
  ]) {
    t.khoi([[x, 44, 5.4]], (a, b, s) => R[Math.min(3, Math.floor(s * 4))], { day: 5 });
    hop(t, x - 2, 37, x + 2, 39, R[2]);
    hop(t, x - 3, 36, x + 3, 36, R[3]);
  }
  for (const x of [5, 62]) hop(t, x, 14, x + 2, 55, (a) => GO[a === x ? 4 : 2]);
  for (let x = 0; x < 70; x++) {
    const u = (x - 34.5) / 35;
    const g = Math.sin((k / N) * TAU + x * 0.16) * 1.4;
    const dinh = 6 + u * u * 9;
    const day = 27 - (1 - u * u) * 3 + g;
    for (let y = Math.round(dinh); y < day; y++) {
      const v = (y - dinh) / (day - dinh);
      const R = Math.floor((x + 3) / 8) % 2 ? CAT : CHAM;
      t.px(
        x,
        y,
        y > day - 2
          ? DONG[3]
          : R[v < 0.12 ? 3 : (x + 3) % 8 === 0 ? 0 : v < 0.6 + g * 0.08 ? 2 : 1],
      );
    }
    if (x % 5 === 2) for (let y = 0; y < 4; y++) t.px(x, day + y, DO[y < 2 ? 3 : 2]);
  }
  return vien(t, MUC);
}

/** Ba chum nước trữ, gáo treo nhỏ giọt, nước lăn tăn. */
function chumNuoc(k) {
  const t = to(54, 46);
  for (const [x, y, r, R] of [
    [16, 10, 10.5, CAT],
    [38, 12, 9.5, GO],
  ]) {
    tru(t, x, y + 3, y + 28, (b) => r * (0.72 + 0.34 * Math.sin(((b - y - 3) / 25) * 2.7)), R);
    hop(t, x - 8, y, x + 7, y + 3, (a, b) =>
      b === y + 1 || b === y + 2
        ? Math.abs(a - x + 0.5) < 6.5
          ? LAM[(a + k + b) % 5 < 2 ? 3 : 2]
          : R[1]
        : R[3],
    );
  }
  tru(t, 27, 27, 42, (b) => 7.5 * (0.75 + 0.3 * Math.sin(((b - 27) / 15) * 2.8)), CHAM);
  hop(t, 21, 25, 32, 27, (a, b) =>
    b === 26 && a > 21 && a < 32 ? LAM[(a + k) % 4 < 2 ? 3 : 1] : CHAM[3],
  );
  // cành gác treo gáo
  hop(t, 27, 3, 45, 4, (x, y) => GO[y === 3 ? 4 : 2]);
  hop(t, 44, 3, 45, 14, (x) => GO[x === 44 ? 3 : 1]);
  hop(t, 28, 5, 28, 9, GO[3]);
  t.khoi([[28, 11, 3.4]], (a, b, s) => GO[Math.min(4, Math.floor(1 + s * 3))], { day: 3 });
  const v = k / N;
  if (k < 6) hop(t, 28, Math.round(15 + v * 11), 28, Math.round(16 + v * 11), LAM[3]);
  return vien(t, MUC);
}
/** Bọ cạp khắc nét: thân, hai càng, đuôi cong. */
const boCap = (x, y) => {
  if (Math.hypot(x / 4, (y - 4) / 6) < 1) return Math.round(y) % 3 !== 0;
  const cang = Math.abs(Math.hypot(Math.abs(x) - 5, y + 4) - 3.6) < 0.75 && y < -1.5;
  const duoi = y > 9 && Math.abs(Math.hypot(x - 4, y - 11) - 4) < 0.8;
  const chan =
    Math.abs(x) >= 4 &&
    Math.abs(x) < 8.5 &&
    [1, 4, 7].some((o) => Math.abs(y - o - (Math.abs(x) - 4) * 0.5) < 0.6);
  return cang || duoi || chan;
};

// ---------------------------------------------------------------- Kiếm Trạch: Tiểu Phong Quan
const THEP = [0x2c3440, 0x4c5868, 0x7c8c9c, 0xc8d4dc];
/** Hai vết chém chéo song song, dài ngắn khác nhau. */
const vetChem = (x, y) =>
  Math.abs(y - 26 + (x - 6) * 1.9) < 1.1 || (y > 16 && Math.abs(y - 33 + (x - 6) * 1.9) < 0.8);

/** Giá kiếm gãy: năm thanh gãy mũi cắm trên giá, ánh loé chạy lần lượt. */
function giaKiem(k) {
  const t = to(56, 52);
  for (const x of [3, 50]) hop(t, x, 20, x + 2, 47, (a) => GO[a === x ? 3 : 1]);
  for (let i = 0; i < 5; i++) {
    const x = 10 + i * 9;
    const cao = 7 + Math.floor(bam(i, 4) * 9);
    for (let y = cao; y < 34; y++)
      for (let a = 0; a < 4; a++) {
        if (y < cao + ((a + i) % 4)) continue; // vết gãy xiên
        const loe = Math.abs(y - (cao + (((k + N - i) % N) / N) * 34)) < 1.8;
        t.px(x + a, y, loe ? 0xffffff : THEP[a === 0 ? 3 : a < 3 ? 2 : 1]);
      }
    hop(t, x - 2, 34, x + 5, 35, (a, y) => DONG[y === 34 ? 4 : 2]);
    hop(t, x + 1, 36, x + 2, 42, (a) => DO[a === x + 1 ? 2 : 1]);
    t.px(x + 1, 43, DONG[3]);
    t.px(x + 2, 43, DONG[2]);
  }
  for (const y of [26, 38])
    hop(t, 1, y, 54, y + 2, (x, b) => GO[b === y ? 4 : bam(x >> 2, y) > 0.7 ? 1 : 2]);
  for (const x of [0, 47]) hop(t, x, 46, x + 8, 48, (a, y) => GO[y === 46 ? 3 : 1]);
  return vien(t, MUC);
}
/** Bốn vết chém chéo chồng lên nhau, sâu nông khác nhau. */
const vetBia = (x, y) =>
  [
    [-13, 0.9, 1],
    [-7, 0.7, 1.4],
    [-1, 1.1, 0.8],
    [4, 0.6, 1.2],
  ].some(([o, d, r]) => Math.abs(x) < 9 && Math.abs(y - o - x * d) < r);

// ---------------------------------------------------------------- Thiên Môn Hạ: Bến Cuối
const TRANG = [0x4c6488, 0x8ca8cc, 0xd0e0f0, 0xffffff];
const KIM = [0x6e5420, 0xa88434, 0xdcbc5c, 0xfff0b4];
/** Ba hình thoi đặc nhỏ dần xuống đuôi cờ, như băng nhọn treo. */
const bangThoi = (x, y) =>
  [
    [13, 4.6],
    [24, 3.6],
    [33, 2.6],
  ].some(([o, r]) => Math.abs(x - 6) * 1.3 + Math.abs(y - o) < r);

/** Hai trụ băng căng một đoạn xích phong ấn, khoen xích lắc, ánh băng chạy dọc xích. */
function xichBang(k) {
  const t = to(72, 66);
  for (const x of [8, 63]) {
    for (let y = 6; y < 58; y++) {
      const w = 4.5 + (y - 6) * 0.055 - Math.max(0, 14 - y) * 0.45;
      for (let a = -Math.round(w); a <= Math.round(w); a++) {
        const v = a / w;
        t.px(
          x + a,
          y,
          v < -0.45 ? LUA_BANG[3] : v < 0.1 ? 0xc0e4fc : v < 0.55 ? 0x84b8e8 : 0x4c80c0,
        );
      }
    }
    hop(t, x - 8, 57, x + 8, 61, (a, y) => DA[y === 57 ? 4 : a < x - 2 ? 3 : 1]);
    for (const y of [22, 42])
      hop(t, x - 6, y, x + 6, y + 2, (a, b) => KIM[b === y ? 3 : a < x ? 2 : 1]);
  }
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    const cx = 13 + u * 45;
    const cy = 23 + Math.sin(u * Math.PI) * (15 + Math.sin((k / N) * TAU) * 1.6);
    const sang = ((k / N) * 9 - i + 9) % 9 < 1.6;
    const nam = i % 2 === 0;
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        const r = Math.hypot(x / (nam ? 4.2 : 3), y / (nam ? 2.8 : 3.8));
        if (r > 1 || r < 0.5) continue;
        t.px(cx + x, cy + y, sang ? LUA_BANG[3] : THEP[y < 0 ? 3 : x < 1 ? 2 : 1]);
      }
  }
  return vien(t, MUC);
}

const den = (o) => ({ khung: khung((k) => denLong(k, o)), neo: [10, 59] });
const co = (o) => ({ khung: khung((k) => coPhuon(k, o)), neo: [6, 71] });
const lo = (o) => ({ khung: khung((k) => loRen(k, o)), neo: [30, 67] });
const dan = (o) => ({ khung: khung((k) => hoaDan(k, o)), neo: [17, 55] });
const sapHang = (R, hang) => ({ khung: khung((k) => sap(k, R, hang)), neo: [29, 54] });

export const VAT_TRAN = {
  lang_hoang: {
    den_long: den({ MAI: DA_SOI, VO: LUA }),
    co_phuon: co({ R: DA_SOI, van: nanh, VAN: 0xfff6e0, gio: 1.4 }),
    ban_co: { khung: khung(banCo), neo: [28, 40] },
    bia_ban: { khung: khung(biaBan), neo: [14, 35] },
    lo_ren: lo(),
    sap_da: sapHang(DA_SOI, daThu),
    hoa_dan: dan({ gio: 0.7 }),
  },
  uy_van: {
    den_long: den({ MAI: HUYET }),
    day_den: {
      khung: khung((k) => dayDen(k, { VO: DO, SANG: [DO[1], DO[2], LUA[1], LUA[3]] })),
      neo: [40, 58],
    },
    co_phuon: co({ R: HUYET, van: vanCuon, VAN: DONG[3] }),
    ban_so: { khung: khung((k) => banViet(k, { R: HUYET })), neo: [26, 44] },
    da_mai: { khung: khung(daMai), neo: [25, 46] },
    lo_ren: lo(),
  },
  trieu_khu: {
    den_bien: { khung: khung(denBien), neo: [23, 80] },
    gia_ca: { khung: khung(giaCa), neo: [30, 54] },
    thuyen: { khung: khung((k) => thuyen(k, { SANG: LUA_MA })), neo: [38, 44] },
    lo_ren: lo({ SANG: LUA_MA }),
    den_chai: den({ MAI: SAN, VO: SAN, SANG: LUA_MA }),
  },
  u_hon_dien: {
    bia: {
      khung: khung((k) =>
        biaDa(k, {
          R: [0x4c3824, 0x745638, 0xa07c50, 0xc8a474, 0xe8cc9c],
          SANG: [0x5c3090, 0x8c50cc, 0xc08cf4, 0xf0dcff],
          khac: boCap,
        }),
      ),
      neo: [20, 61],
    },
    leu_vai: { khung: khung(leuVai), neo: [35, 55] },
    chum_nuoc: { khung: khung(chumNuoc), neo: [27, 42] },
    lo_ren: lo(),
    hoa_dan: dan({ gio: 0.9 }),
    co_phuon: co({ R: CHAM, van: conCat, VAN: CAT[3], gio: 1.5 }),
  },
  kiem_trach: {
    den_long: den({ MAI: THEP, VO: THEP, SANG: LUA_KIEM }),
    bia: { khung: khung((k) => biaDa(k, { SANG: LUA_KIEM, khac: vetBia })), neo: [20, 61] },
    gia_kiem: { khung: khung(giaKiem), neo: [28, 48] },
    trong_tran: { khung: khung(trongTran), neo: [30, 62] },
    lo_ren: lo({ SANG: LUA_KIEM }),
    co_phuon: co({ R: THEP, van: vetChem, VAN: 0xf4f8fc }),
  },
  thien_mon_ha: {
    xich_bang: { khung: khung(xichBang), neo: [36, 61] },
    thuyen: {
      khung: khung((k) => thuyen(k, { R: TRANG.concat(0xffffff), SANG: LUA_BANG, phu: tuyetPhu })),
      neo: [38, 44],
    },
    lo_ren: lo({ SANG: LUA_BANG, phu: tuyetPhu }),
    hoa_dan: dan({ gio: 0.2, SANG: LUA_BANG, phu: tuyetPhu }),
    den_long: den({ MAI: KIM, VO: TRANG, SANG: LUA_BANG }),
    co_phuon: co({ R: TRANG, van: bangThoi, VAN: KIM[1] }),
  },
};
