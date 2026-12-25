// HẠT THỜI TIẾT tự làm (#2901, QUYET_DINH_M3 mục 100.4): hình riêng cho tuyết, gió tuyết, lá cỏ, cỏ khô, cánh hoa, và MƯA (vệt mưa + vòng gợn). CHỜ DUYỆT.
// Hiện nay các loại này dùng chung chấm tròn. Mỗi hạt là bản đồ điểm: mỗi chữ một màu `[rgb, độ đục]`. Tất định.

/** Hạt: tên -> { mau, hinh: [bản đồ, ...] }. Mỗi bản đồ là một dáng, hạt bốc ngẫu nhiên một dáng. */
/** `d` = nửa dưới bông tuyết: lam đậm hơn, làm bóng để bông nổi trên nền gần trắng. */
const TUYET = { w: [0xffffff, 255], b: [0x7ca4d8, 255], c: [0x8cb4e0, 225], d: [0x3c68b0, 255] };
const LA = { a: [0xf0b048, 255], b: [0xc87828, 255], c: [0x7c4818, 255] };
const RA = { a: [0xfff0b0, 255], b: [0x906428, 255], c: [0x543810, 255] };
const HOA = { a: [0xffd8e4, 255], b: [0xf49cb8, 255], c: [0xc86488, 235] };
const MUA = { a: [0xf0f8ff, 255], b: [0xd0e4f4, 215], c: [0xb4d0e8, 170] };

export const HAT = {
  tuyet: {
    mau: TUYET,
    hinh: [
      [".b.", "bwd", ".d."],
      ["..b..", ".bwb.", "bwwwd", ".dwd.", "..d.."],
      ["b..b..b", ".b.w.b.", "..www..", "bwwwwwd", "..www..", ".d.w.d.", "d..d..d"],
      [".bb.", "bwwd", "bwwd", ".dd."],
    ],
  },
  gio_tuyet: {
    mau: TUYET,
    hinh: [
      ["bc.......", ".dbbb....", "..ddbwwb.", "....dwwwd", ".....ddd."],
      ["bc....", ".dbww.", "..dwwd", "...dd."],
      [".b.", "bwd", ".d."],
    ],
  },
  la: {
    mau: LA,
    hinh: [
      ["c.........", "bcaaa.....", ".bbaaaaa..", "..cbbbbaac", "....cccc.."],
      [".cc....", "cbac...", "cbaac..", ".cbaac.", "..cbbac", "...ccc."],
      ["cbbaaaabc", ".cccccc.."],
    ],
  },
  co_kho: {
    mau: RA,
    hinh: [
      ["aa......", "caab....", ".ccaaa..", "...ccaab", ".....ccc"],
      ["aaab...", "cccaaab", "...cccc"],
      ["...aa", "..aac", ".aac.", "aac..", "cc..."],
      [".aab.", "aacba", "acabc", "bbacc", ".ccc."],
    ],
  },
  hoa: {
    mau: HOA,
    hinh: [
      [".bb..", "baab.", "baaab", ".baac", "..cc."],
      ["bbbb..", "caaabb", ".cccbc"],
      [".bb", "bab", "bac", "cc."],
    ],
  },
  mua: {
    mau: MUA,
    hinh: [
      [
        "...c",
        "...c",
        "...c",
        "...b",
        "...b",
        "..b.",
        "..b.",
        "..b.",
        "..b.",
        ".ba.",
        ".ba.",
        ".a..",
        ".a..",
        "ba..",
        "ba..",
        "a...",
        "a...",
      ],
      ["..c", "..c", "..c", "..b", ".b.", ".b.", ".b.", ".a.", "ba.", "a..", "a.."],
    ],
  },
  gon: {
    mau: MUA,
    hinh: [["....aaaaa....", "..aa.....aa..", "ab.........ba", "..bb.....bb..", "....bbbbb...."]],
  },
};

/** Ô trong tờ hình: hạt lớn nhất 17 px, chừa 1 px trống mỗi phía. */
export const O = 19;

/** Vẽ dáng `R` của bảng màu `mau` lên `s` (có w, data RGBA), tâm (x, y), chồng theo độ đục, `mo` nhân thêm. */
export function veHat(s, R, mau, x, y, mo = 1, vong = false) {
  const x0 = Math.round(x) - (R[0].length >> 1);
  const y0 = Math.round(y) - (R.length >> 1);
  const h = s.data.length / 4 / s.w;
  R.forEach((dong, j) =>
    [...dong].forEach((c, i) => {
      if (c === ".") return;
      if (!mau[c]) throw new Error(`màu lạ "${c}"`);
      let [u, v] = [x0 + i, y0 + j];
      if (vong) [u, v] = [((u % s.w) + s.w) % s.w, ((v % h) + h) % h];
      else if (u < 0 || v < 0 || u >= s.w || v >= h) throw new Error("tràn ô");
      const [rgb, a0] = mau[c];
      const a = (a0 / 255) * mo;
      const k = (v * s.w + u) * 4;
      const b = s.data[k + 3] / 255;
      const ra = a + b * (1 - a);
      if (ra === 0) return;
      [16, 8, 0].forEach((sh, n) => {
        s.data[k + n] = Math.round((((rgb >> sh) & 255) * a + s.data[k + n] * b * (1 - a)) / ra);
      });
      s.data[k + 3] = Math.round(ra * 255);
    }),
  );
}

const the = (ten, dat, cay, hat, di, chu_thich, them = {}) => ({
  ten,
  w: 120,
  h: 84,
  so_khung: 16,
  ms: 90,
  ngay: "2026-12-25",
  chu_thich,
  dat,
  cay,
  hat,
  di,
  ...them,
});

/** Thẻ trang duyệt: hạt rơi trên màu đất của vùng, lặp khép kín. `di` = [dx, dy] mỗi vòng, `lap` = số vòng để hạt về chỗ cũ, `so` = số hạt mỗi vòng. */
export const THOI_TIET = {
  "TT-01": the(
    "Thời tiết: tuyết",
    0xb8c8dc,
    0x9cb0cc,
    "tuyet",
    [-20, 42],
    "Bông tuyết có hình (chấm, sao, sáu cánh) và viền lam nhạt để thấy được trên nền tuyết. Dùng ở Hàn Vân Lĩnh. Hiện nay là chấm tròn trắng.",
    { lap: 6, so: 5 },
  ),
  "TT-02": the(
    "Thời tiết: gió tuyết",
    0xacbcd0,
    0x90a4c0,
    "gio_tuyet",
    [120, 84],
    "Tuyết bay xéo có vệt kéo sau. Dùng ở U Hùng Lĩnh. Hiện nay là chấm tròn trắng.",
    { lap: 1, so: 16 },
  ),
  "TT-03": the(
    "Thời tiết: lá cỏ sắc",
    0x8c9048,
    0x747838,
    "la",
    [-120, 0],
    "Lá cỏ vàng cam cong lưỡi liềm bay ngang. Dùng ở Liệt Hổ Hoang. Hiện nay là chấm tròn.",
    { lap: 1, so: 9 },
  ),
  "TT-04": the(
    "Thời tiết: cỏ khô",
    0x8c8c54,
    0x7c7c48,
    "co_kho",
    [-120, 0],
    "Cọng cỏ gãy và búi cỏ nhỏ cuốn theo gió. Dùng ở Lang Hoang. Hiện nay là chấm tròn và khói.",
    { lap: 1, so: 10 },
  ),
  "TT-05": the(
    "Thời tiết: cánh hoa đào",
    0x90b070,
    0x7c9c60,
    "hoa",
    [20, 42],
    "Cánh hoa hai tông hồng, ba dáng. Dùng ở Lạc Hà. Hiện nay là hình bầu dục một màu.",
    { lap: 6, so: 4 },
  ),
  "TT-06": the(
    "Thời tiết: mưa",
    0x5c7460,
    0x4c6450,
    "mua",
    [-60, 336],
    "MỚI, chưa vùng nào có mưa: vệt mưa chếch và vòng gợn trên đất. Muốn vùng nào có mưa thì ghi vào ô nhận xét (đề xuất: Âm Sương Trạch).",
    { lap: 2, so: 9, gon: 7 },
  ),
};

/** Số giả ngẫu nhiên 0..1 tất định. */
const ngau = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Khung `k` của thẻ `v` lên `s` (rộng v.w, cao v.h): đất, chấm đất, rồi hạt. */
export function veThe(s, v, k) {
  for (let i = 0; i < v.w * v.h; i++) {
    const dam = ngau(i % v.w, Math.floor(i / v.w)) < 0.035;
    const c = dam ? v.cay : v.dat;
    s.data.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], i * 4);
  }
  const p = k / v.so_khung;
  if (v.gon)
    for (let i = 0; i < v.gon; i++) {
      const q = (p + i / v.gon) % 1;
      if (q > 0.5) continue; // nửa vòng nghỉ
      const R = HAT.gon.hinh[0];
      const nho = q < 0.18 ? [".aaa.", "a...a", ".bbb."] : R;
      veHat(s, nho, HAT.gon.mau, ngau(i, 5) * v.w, ngau(i, 6) * v.h, 1 - q * 2, true);
    }
  const { mau, hinh } = HAT[v.hat];
  for (let i = 0; i < v.so; i++)
    for (let n = 0; n < v.lap; n++) {
      const x = ngau(i, 1) * v.w + v.di[0] * (n + p);
      const y = ngau(i, 2) * v.h + v.di[1] * (n + p);
      veHat(s, hinh[i % hinh.length], mau, x, y, 1, true);
    }
}
