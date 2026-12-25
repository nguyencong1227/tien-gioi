// SINH VẬT NỀN (#2901, QUYET_DINH_M3 mục 100.4): con vật nhỏ làm cảnh sống hơn, thuần hình (không va chạm, không phải quái). CHỜ DUYỆT: chỉ ra trang duyệt.
// Mỗi loài một dải 8 khung 28x24 nhìn sang PHẢI: 4 khung NGHỈ + 4 khung ĐI (chạy, nhảy hoặc bay). Neo chân (14, 21); khung bay thì neo là bóng trên đất.
// Vẽ bằng bản đồ điểm: mỗi chữ một màu của loài, `viền` tự thêm quanh hình. Tất định.
// Màu ghi `[rgb, độ đục]` là phần trong suốt (cánh chuồn chuồn, bóng cá, bọt nước): không có viền.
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
  const dat = (i, c, a = 255) => s.data.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, a], i * 4);
  const dac = (i) => typeof f[i] === "number"; // điểm đặc: có viền
  f.forEach((c, i) => {
    if (c !== null) return Array.isArray(c) ? dat(i, ...c) : dat(i, c);
    const x = i % RONG;
    if ((x > 0 && dac(i - 1)) || (x < RONG - 1 && dac(i + 1)) || dac(i - RONG) || dac(i + RONG))
      dat(i, dac(i + RONG) && !dac(i - RONG) ? lung : vien);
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

// ── Chuồn chuồn ──
const CC_THAN = ["..........hh.", "rrrrrrrrbbhkh", "........bb.h."];
const CC_CHAN = [".l.l"];
const CC_CANH = [
  ["www.....", ".wwww.ww", "..wwwwww", "....wwww"],
  ["wwwwww..", ".wwwwwww", "....wwww"],
  ["wwwwwwww", "..wwwwww"],
];
const chuonChuon = (k) => {
  const y = k < 4 ? 17 : [11, 10, 9, 10][k - 4];
  const c = k < 4 ? [0, 1, 0, 2][k] : [0, 1, 2, 1][k - 4];
  const lop = [
    [CC_THAN, 7, y],
    [CC_CANH[c], 9, y + 1 - CC_CANH[c].length],
  ];
  if (k < 4) lop.unshift([CC_CHAN, 14, 20]);
  return lop;
};

// ── Cá quẫy ──
const CA_BONG = [
  ["....SSSSS...", "SS.SSSSSSSS.", ".SSSSSSSSSSS", "SS.SSSSSSSS.", "....SSSSS..."],
  ["S...SSSSS...", "SSSSSSSSSSS.", ".SSSSSSSSSSS", "...SSSSSSSS.", "....SSSSS..."],
  ["....SSSSS...", "...SSSSSSSS.", ".SSSSSSSSSSS", "SSSSSSSSSSS.", "S...SSSSS..."],
];
const CA_VOT = [
  ".......bb..",
  ".....bbbkb.",
  "....bBBww..",
  "...bBBww...",
  "..s.bw.s...",
  ".s.s..s.s..",
  "sssssssss..",
];
const CA_CONG = ["....bbbbb...", "..bbBBBBbbb.", "bbBBwwwwwbkb", "bb.ww...wwb.", "b..........."];
const CA_LAO = [
  "bb.........",
  "bbb........",
  ".bBBb......",
  "..bBBbb....",
  "...wwBbb...",
  "....wwbkb..",
  "......wwb..",
];
const CA_BOT = ["..s..s..s..", "s..s.s.s..s", ".s.......s.", "sss.....sss", "..sssssss.."];
const ca = (k) =>
  [
    [[CA_BONG[0], 8, 17]],
    [[CA_BONG[1], 8, 17]],
    [[CA_BONG[0], 8, 17]],
    [[CA_BONG[2], 8, 17]],
    [[CA_VOT, 7, 14]],
    [[CA_CONG, 8, 6]],
    [[CA_LAO, 10, 11]],
    [[CA_BOT, 9, 16]],
  ][k];

// ── Hạc ──
const HAC_THAN = [
  "...........kk....",
  "...........kk....",
  "..........kk.....",
  "....wwwwwwkk.....",
  "..wwwwwwwwwk.....",
  ".wwwwsswwwww.....",
  "kkwwwssswwww.....",
  "kkkkwwwwwww......",
  ".kkk..www........",
  "......l.l........",
  "......l.l........",
  "......l.l........",
  ".....ll.ll.......",
];
const HAC_DAU = ["...........rr....", "..........wwKyyy.", "...........ww...."];
const HAC_NGOANH = ["...........rr....", ".......yyyKww....", "...........ww...."];
const HAC_CUI = [
  "....wwwwww.......",
  "..wwwwwwwwwk.....",
  ".wwwwsswwwwkk....",
  "kkwwwssswww.kk...",
  "kkkkwwwwwww..kk..",
  ".kkk..www....wwr.",
  "......l.l....wKr.",
  "......l.l.....yy.",
  "......l.l......y.",
  ".....ll.ll.......",
];
const HAC_BAY = [
  "................rr...",
  "...wwwwwwwwkkkkkwKyyy",
  "llkkwwwwwwwww..kww...",
  "....wwwwwww..........",
];
const HC_LEN = ["kk......", "kwk.....", "wwwk....", ".wwww...", "..wwwww."];
const HC_NGANG = ["kkssssss", ".kkwwwww"];
const HC_XUONG = ["...sssss", "..wwwww.", ".wwww...", "kkw.....", "k......."];
const hac = (k) => {
  if (k === 3) return [[HAC_CUI, 5, 11]];
  if (k < 4)
    return [
      [HAC_THAN, 5, 8],
      [k === 1 ? HAC_NGOANH : HAC_DAU, 5, 5],
    ].map(([R, x, y], i) => [R, x, k === 2 && i === 1 ? y + 1 : y]);
  const y = [11, 10, 9, 10][k - 4];
  const c = [HC_LEN, HC_NGANG, HC_XUONG, HC_NGANG][k - 4];
  return [
    [HAC_BAY, 3, y],
    [c, 7, y + [-4, 0, 2, 0][k - 4]],
  ];
};

// ── Sóc ──
const SOC_NGOI = [
  ".ttt....e.e.",
  "tTTTt...bbb.",
  "tTTTt..bbkbb",
  "tTTt...bbbbn",
  "tTTt..bbwwb.",
  "ttTt.bbbwo..",
  ".tTtbbbwwo..",
  ".ttTbbbbww..",
  "..ttbbbbww..",
  "...tbbbbbb..",
  "....bb..bb..",
];
const SOC_GAM = [
  "..ttt...e.e.",
  ".tTTTt..bbb.",
  "tTTTTt.bbkbb",
  "tTTtt..bbbbo",
  "tTTt..bbwboo",
  "ttTt.bbbwbb.",
  ".tTtbbbwww..",
  ".ttTbbbbww..",
  "..ttbbbbww..",
  "...tbbbbbb..",
  "....bb..bb..",
];
const SOC_NGHE = [
  "ttt....e.e..",
  "tTTt...bbb..",
  "tTTTt.bbkbb.",
  "tTTTt.bbbbn.",
  ".tTt..bwwb..",
  ".tTt.bbwwb..",
  ".tTtbbbwwo..",
  ".ttTbbbbww..",
  "..ttbbbbww..",
  "...tbbbbbb..",
  "....bb..bb..",
];
const SOC_CO = [
  ".tttt......",
  "tTTTTt.e.e.",
  "tTTtTtbbbb.",
  ".tt.bbbbkbn",
  "...bbbbbbb.",
  "...bbwwbb..",
  "....bb.bb..",
];
const SOC_DUOI = [
  "tttt.......e.e.",
  "tTTTtt....bbbb.",
  ".tTTTTtbbbbbkbn",
  "..ttttbbbbbbbb.",
  ".....bbbwwwbb..",
  "....bb......bb.",
];
const soc = (k) =>
  [
    [[SOC_NGOI, 8, 10]],
    [[SOC_GAM, 8, 10]],
    [[SOC_NGOI, 8, 10]],
    [[SOC_NGHE, 8, 10]],
    [[SOC_CO, 8, 14]],
    [[SOC_DUOI, 6, 11]],
    [[SOC_DUOI, 6, 9]],
    [[SOC_CO, 8, 12]],
  ][k];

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
  "SV-07": loai(
    "Sinh vật nền: chuồn chuồn",
    ["trieu_khu", "kiem_trach", "ho_lam_hai"],
    chuonChuon,
    { r: 0xe04838, b: 0xa82c28, h: 0x6c2020, k: 0xf8e070, l: 0x3c1818, w: [0xe4f6ff, 190] },
    0x481414,
    [300, 60],
    "bay",
    "Chuồn chuồn ớt cánh trong, đậu rồi bay là là ven nước. Dự kiến ở Triều Khư, Kiếm Trạch, Hồ Lâm Hải.",
  ),
  "SV-08": loai(
    "Sinh vật nền: cá quẫy",
    ["lac_ha", "trieu_khu", "kiem_trach"],
    ca,
    {
      b: 0x6c98b0,
      B: 0x40687c,
      w: 0xe8f4f4,
      k: 0x101820,
      s: [0xf0fcff, 225],
      S: [0x0c2434, 105],
    },
    0x1c3444,
    [240, 120],
    "quẫy",
    "Bóng cá lượn dưới mặt nước, thỉnh thoảng vọt lên rồi lặn, để lại vòng bọt. Dự kiến ở hồ của Lạc Hà, Triều Khư, Kiếm Trạch.",
  ),
  "SV-09": loai(
    "Sinh vật nền: hạc",
    ["linh_vien_son", "ho_lam_hai", "uy_van"],
    hac,
    {
      w: 0xf4f6f8,
      s: 0xccd6e4,
      k: 0x343848,
      K: 0x14161c,
      r: 0xe04040,
      y: 0xc8b478,
      l: 0x5c5458,
    },
    0x3c4458,
    [420, 130],
    "bay",
    "Hạc trắng đầu đỏ đứng ven nước, ngoảnh đầu, cúi mò; giật mình thì dang cánh bay. Dự kiến ở Linh Viên Sơn, Hồ Lâm Hải, Uy Vân.",
  ),
  "SV-10": loai(
    "Sinh vật nền: sóc",
    ["linh_vien_son", "lang_hoang", "ho_lam_hai"],
    soc,
    {
      b: 0xc07038,
      t: 0xa85428,
      T: 0xe09850,
      w: 0xfce8c8,
      e: 0x8c4420,
      k: 0x1c1008,
      n: 0x3c1c10,
      o: 0x7c5028,
    },
    0x4c2410,
    [300, 80],
    "chạy",
    "Sóc đuôi xù ngồi ôm hạt dẻ, gặm, nghe ngóng; giật mình thì phóng đi. Dự kiến ở Linh Viên Sơn, Lang Hoang, Hồ Lâm Hải.",
  ),
};
