// SINH VẬT NỀN (#2901, QUYET_DINH_M3 mục 100.4): con vật nhỏ làm cảnh sống hơn, thuần hình (không va chạm, không phải quái). CHỜ DUYỆT: chỉ ra trang duyệt.
// Mỗi loài một dải 8 khung 28x24 nhìn sang PHẢI: 4 khung NGHỈ + 4 khung ĐI (chạy, nhảy hoặc bay). Neo chân (14, 21); khung bay thì neo là bóng trên đất.
// Vẽ bằng bản đồ điểm: mỗi chữ một màu của loài, `viền` tự thêm quanh hình. Tất định.
import { Surface } from "../avatar/surface.mjs";

export const RONG = 28;
export const CAO = 24;
export const NEO = [14, 21];

/** Dán bản đồ điểm `R` (mảng dòng) vào khung `f` với góc trên trái (x, y); `.` là trống. */
function dan(f, R, x, y, mau) {
  R.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (c === ".") return;
      if (mau[c] === undefined) throw new Error(`màu lạ "${c}"`);
      const [u, v] = [x + i, y + j];
      if (u < 1 || v < 1 || u >= RONG - 1 || v >= CAO - 1)
        throw new Error(`tràn khung (${u}, ${v})`);
      f[v * RONG + u] = mau[c];
    }),
  );
}
/** Một khung: dán các lớp `[bản đồ, x, y]` rồi viền ngoài 1 px màu `vien`; `lung`: màu viền phía trên (thân tối cần tách khỏi đất tối). */
function khung(lop, mau, vien, lung = vien) {
  const f = new Array(RONG * CAO).fill(null);
  for (const [R, x, y] of lop) dan(f, R, x, y, mau);
  const s = new Surface(RONG, CAO);
  const dat = (i, c) => s.data.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], i * 4);
  f.forEach((c, i) => {
    if (c !== null) return dat(i, c);
    const x = i % RONG;
    if (
      (x > 0 && f[i - 1] !== null) ||
      (x < RONG - 1 && f[i + 1] !== null) ||
      (f[i - RONG] ?? null) !== null ||
      (f[i + RONG] ?? null) !== null
    )
      dat(i, (f[i + RONG] ?? null) !== null && (f[i - RONG] ?? null) === null ? lung : vien);
  });
  return s;
}

// ── Bướm ──
const BUOM_MO = [
  "aa.......aa",
  "aaba...abaa",
  "aabba.abbaa",
  ".aabbkbbaa.",
  "..aaakaaa..",
  "..cc.k.cc..",
  ".ccc.k.ccc.",
  "..c.....c..",
];
const BUOM_NUA = [".aa...aa.", ".aba.aba.", ".abbkbba.", "..aakaa..", "..cckcc..", "..c.k.c.."];
const BUOM_KHEP = [".aa.", ".aba", ".aba", "kab.", ".cc.", ".c.."];
const buom = (k) => {
  const R = [BUOM_KHEP, BUOM_NUA, BUOM_MO, BUOM_NUA][k % 4];
  const x = 14 - Math.floor(R[0].length / 2);
  return k < 4 ? [[R, x, 20 - R.length]] : [[R, x, [10, 8, 6, 8][k - 4]]];
};

// ── Chim sẻ ──
const SE_DUNG = [
  ".......bbb..",
  "......bbkbo.",
  ".....bbwwb..",
  "..bbbbwwww..",
  "bbbBBBwww...",
  "bbBBBBww....",
  "...wwww.....",
  ".....l.l....",
];
const SE_NGO = [
  "......bbb...",
  ".....obkbb..",
  "......bwwb..",
  "..bbbbwwww..",
  "bbbBBBwww...",
  "bbBBBBww....",
  "...wwww.....",
  ".....l.l....",
];
const SE_MO = [
  "...bbbb.....",
  ".bbBBBbbb...",
  "bbBBBBbbbb..",
  "b..wwwwbkb..",
  "....ww..bbo.",
  ".....l.l..o.",
];
const SE_BAY = ["..........bbb..", "bb..bbbbbbbkbo.", ".bbbbbwwwwwwb..", "...wwwwwww....."];
const CANH_LEN = ["BB....", "BBB...", ".BBBB.", "..BBBB", "...BBB"];
const CANH_NGANG = ["BBBBBB.", ".BBBBBB"];
const CANH_XUONG = ["...BBB", "..BBBB", ".BBBB.", ".BB..."];
const se = (k) => {
  if (k < 4) return [[[SE_DUNG, SE_MO, SE_DUNG, SE_NGO][k], 8, k === 1 ? 15 : 13]];
  const y = [10, 9, 8, 9][k - 4];
  const c = [CANH_LEN, CANH_NGANG, CANH_XUONG, CANH_NGANG][k - 4];
  return [
    [SE_BAY, 6, y],
    [c, 9, y + [-4, 0, 2, 0][k - 4]],
  ];
};

// ── Quạ ──
const QUA_DUNG = [
  "...........bbb...",
  "..........bbkbb..",
  "..........bBbbyy.",
  ".......bbbbbbb...",
  "....bbbBBBbbb....",
  "..bbBBBBBBbbb....",
  ".bbBBBBBbbbb.....",
  "bbbbbbbbbbb......",
  "bb...bbbb........",
  "......l.l........",
  "......l.l........",
  ".....ll.ll.......",
];
const QUA_KEU = [
  "............bbbyy",
  "...........bbkbb.",
  "..........bBbbbyy",
  ".......bbbbbbb...",
  "....bbbBBBbbb....",
  "..bbBBBBBBbbb....",
  ".bbBBBBBbbbb.....",
  "bbbbbbbbbbb......",
  "bb...bbbb........",
  "......l.l........",
  "......l.l........",
  ".....ll.ll.......",
];
const QUA_MO = [
  "....bbbbbb.......",
  "..bbBBBBBbbb.....",
  ".bbBBBBBBbbbbb...",
  "bbbbbbbbbbbbkbb..",
  "bb...bbbb..bbbb..",
  "......l.l....yy..",
  "......l.l.....y..",
  ".....ll.ll.......",
];
const QUA_BAY = [
  "..............bbb..",
  "bbb...bbbbbbbbbkbb.",
  ".bbbbbbbBBBBBbbbbyy",
  "...bbbbbbbbbbb.....",
];
const QC_LEN = ["b.b......", "bbbb.....", ".bBBBb...", "..bBBBBb.", "...bBBBBb", "....bBBBb"];
const QC_NGANG = ["bbbbbbbb..", "..bBBBBBBb"];
const QC_XUONG = ["....bBBBb", "...bBBBBb", ".bBBBBb..", "bbbbb....", "b.b......"];
const qua = (k) => {
  if (k < 4) return [[[QUA_DUNG, QUA_KEU, QUA_DUNG, QUA_MO][k], 5, k === 3 ? 13 : 9]];
  const y = [10, 9, 8, 9][k - 4];
  const c = [QC_LEN, QC_NGANG, QC_XUONG, QC_NGANG][k - 4];
  return [
    [QUA_BAY, 4, y],
    [c, 7, y + [-5, 0, 2, 0][k - 4]],
  ];
};

// ── Thỏ tuyết ──
const THO_NGOI = [
  "......e..e...",
  "......ep.ep..",
  "......ep.ep..",
  "......ee.ee..",
  "......wwwww..",
  ".....wwwwkww.",
  "..wwwwwwwwwwn",
  ".wwwwwwwwwww.",
  "twwsswwwwww..",
  "twsssswwww...",
  ".wsssswwww...",
  "..wwwww.www..",
];
const THO_VENH = [
  ".........e...",
  "....ee...ep..",
  ".....eep.ep..",
  "......ee.ee..",
  "......wwwww..",
  ".....wwwwkww.",
  "..wwwwwwwwwwn",
  ".wwwwwwwwwww.",
  "twwsswwwwww..",
  "twsssswwww...",
  ".wsssswwww...",
  "..wwwww.www..",
];
const THO_GAM = [
  "....eee......",
  ".....pee.ee..",
  "......ee.ep..",
  ".....wwwwwp..",
  "..wwwwwwwww..",
  ".wwwwwwwwkww.",
  "twwsswwwwwwwn",
  "twsssswwwwww.",
  ".wsssswwwww..",
  "..wwwww.www..",
];
const THO_DUOI = [
  "........eee......",
  ".........pee.....",
  "...wwwwwwwwwww...",
  ".wwwwwwwwwwwkww..",
  "twwsswwwwwwwwwwn.",
  ".wsssww..wwwwww..",
  "wwww........www..",
  "ww............ww.",
];
const THO_CO = [
  ".....eee.....",
  "......ppeww..",
  "..wwwwwwwwww.",
  ".wwwwwwwwkwwn",
  "twwsswwwwwww.",
  "twssssswwww..",
  ".wsssssww....",
  "...wwwwww....",
  ".....ww.w....",
];
const tho = (k) =>
  [
    [[THO_NGOI, 7, 9]],
    [[THO_VENH, 7, 9]],
    [[THO_NGOI, 7, 9]],
    [[THO_GAM, 7, 11]],
    [[THO_CO, 7, 12]],
    [[THO_DUOI, 5, 8]],
    [[THO_DUOI, 5, 6]],
    [[THO_CO, 7, 10]],
  ][k];

// ── Cua ──
const CUA_THAN = [
  "....k...k....",
  "....c...c....",
  "...ccCCCcc...",
  "..cCCCCCCCc..",
  "..ccCCCCCcc..",
  "...ccccccc...",
];
const CANG_T = [
  ["cc.", "ccc", "c.c", ".cc", "..c"],
  [".cc", "ccc", "cc.", ".cc", "..c"],
];
const lat = (R) => R.map((h) => [...h].reverse().join(""));
const CHAN_A = ["l.l......l.l.", "l..l....l..l."];
const CHAN_B = [".l.l......l.l", ".l..l....l..l"];
const cua = (k) => {
  const di = k >= 4;
  const [t, p] = di ? [k % 2, (k + 1) % 2] : [[0, 1, 0, 0][k], [0, 0, 0, 1][k]];
  const nhun = di ? [0, -1, 0, -1][k - 4] : 0;
  const cao = (i) => (di ? 11 : [11, 9, 11, 11][(k + i * 2) % 4]);
  return [
    [k % 2 && di ? CHAN_B : CHAN_A, 7, 19],
    [CUA_THAN, 7, 13 + nhun],
    [CANG_T[t], 5, cao(0) + nhun],
    [lat(CANG_T[p]), 19, cao(1) + nhun],
  ];
};

// ── Thằn lằn cát ──
const TL_THAN = ["...gggggg....", "gggGgGgGggggg", ".ggggggggggyy", "...yyyyyyy..."];
const TL_DAU = [".ggg..", "ggkggg", "ggggg.", "yyyy.."];
const TL_DUOI = [
  ["......", "g.....", "ggg...", ".ggggg"],
  ["....", "....", "gggg", ".ggg"].map((h) => `..${h}`),
  ["......", "......", ".ggggg", "gggg.."],
  ["....gg", "..gggg", ".ggg..", "gg...."],
];
const TL_LUOI = ["rr.", "..r"];
const TL_CHAN = [
  ["l......l..", "ll.....ll."],
  [".l....l...", "ll...ll..."],
  ["..l.....l.", "..ll....ll"],
  [".l.....l..", ".ll....ll."],
];
const thanLan = (k) => {
  const di = k >= 4;
  const ngong = di ? 0 : [0, 2, 2, 0][k];
  const lop = [
    [TL_CHAN[di ? k - 4 : 3], 8, 19],
    [TL_DUOI[di ? [0, 2, 3, 2][k - 4] : [2, 2, 3, 0][k]], 2, 15],
    [TL_THAN, 7, 15],
    [TL_DAU, 18, 14 - ngong],
  ];
  if (k === 2) lop.push([TL_LUOI, 24, 14 - ngong + 1].map((v, i) => (i === 0 ? ["r", "r"] : v)));
  return lop;
};

const NGAY = "2026-12-25";
const loai = (ten, vung, ve, mau, vien, ms, di, chu_thich, lung) => ({
  ten,
  vung,
  w: RONG,
  h: CAO,
  so_khung: 8,
  neo: NEO,
  ngay: NGAY,
  chu_thich,
  dong_tac: [
    { ten: "nghỉ", khung: 4, ms: ms[0], lap: true },
    { ten: di, khung: 4, ms: ms[1], lap: true },
  ],
  ve: (k) => khung(ve(k), mau, vien, lung),
});

/** Mã -> loài. `vung`: id bản đồ dự kiến có loài này. */
export const SINH_VAT = {
  "SV-01": loai(
    "Sinh vật nền: bướm",
    ["lac_ha", "ho_lam_hai"],
    buom,
    { a: 0xf8a8c8, b: 0xfff0f4, c: 0xd86898, k: 0x4c2838 },
    0x6c2c4c,
    [260, 90],
    "bay",
    "Bướm hồng đậu khép mở cánh, bay chập chờn. Dự kiến ở Lạc Hà và Hồ Lâm Hải. Hiện nay game chưa có sinh vật nền.",
  ),
  "SV-02": loai(
    "Sinh vật nền: chim sẻ",
    ["lac_ha", "lang_hoang", "linh_vien_son"],
    se,
    { b: 0xa87044, B: 0x6c4428, w: 0xf0dcc0, k: 0x1c1410, o: 0xe8a030, l: 0xb07838 },
    0x3c2418,
    [320, 80],
    "bay",
    "Chim sẻ đứng, cúi mổ, ngoảnh đầu; giật mình thì bay lên. Dự kiến ở Lạc Hà, Lang Hoang, Linh Viên Sơn.",
  ),
  "SV-03": loai(
    "Sinh vật nền: quạ",
    ["hac_phong", "kiem_trach", "uy_van"],
    qua,
    { b: 0x383c54, B: 0x5c6888, k: 0xf0d060, y: 0x8c90a0, l: 0x5c5450 },
    0x10121c,
    [340, 100],
    "bay",
    "Quạ đen đứng, kêu, cúi mổ; giật mình thì vỗ cánh bay. Dự kiến ở Hắc Phong, Kiếm Trạch, Uy Vân.",
    0x8c9cc4,
  ),
  "SV-04": loai(
    "Sinh vật nền: thỏ tuyết",
    ["han_van", "u_hung_linh", "thien_mon_ha"],
    tho,
    { w: 0xf4f8ff, s: 0xc8d8ec, e: 0xe4ecf8, p: 0xf0a8b4, k: 0x301c28, n: 0xe07888, t: 0xffffff },
    0x5c7090,
    [360, 90],
    "nhảy",
    "Thỏ tuyết ngồi vểnh tai, cúi gặm; giật mình thì nhảy đi. Dự kiến ở Hàn Vân, U Hùng Lĩnh, Thiên Môn Hạ.",
  ),
  "SV-05": loai(
    "Sinh vật nền: cua",
    ["trieu_khu", "am_suong"],
    cua,
    { c: 0xe06840, C: 0xf89868, k: 0x201418, l: 0xb04828 },
    0x5c2018,
    [300, 90],
    "bò ngang",
    "Cua nhỏ giơ càng thay phiên, bò ngang. Dự kiến ở bãi Triều Khư và Âm Sương.",
  ),
  "SV-06": loai(
    "Sinh vật nền: thằn lằn cát",
    ["u_hon_dien", "ma_xa_hoang", "liet_ho_hoang"],
    thanLan,
    { g: 0xc89c50, G: 0x8c6430, y: 0xf0dca0, k: 0x201810, l: 0xa87c3c, r: 0xe04858 },
    0x4c3418,
    [320, 70],
    "chạy",
    "Thằn lằn cát ngóc đầu, thè lưỡi; giật mình thì chạy vụt. Dự kiến ở U Hồn Điện, Ma Xà Hoang, Liệt Hổ Hoang.",
  ),
};
