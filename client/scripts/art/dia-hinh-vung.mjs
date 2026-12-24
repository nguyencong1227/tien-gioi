// Địa hình TỰ LÀM của 14 bản đồ còn lại (DH-02..15, QUYET_DINH_M3 mục 95: thay nền còn dẫn xuất từ gói ngoài). Chỉ có dữ liệu + hàm THUẦN trả màu; ghép ô ở `gen-assets.mjs`.
// Bảng màu lấy theo `PALETTES` của `dung-tileset-world.py` (giữ sắc từng vùng người chơi đã quen); cái mới là KIỂU VÂN theo vùng, để tuyết ra tuyết, cát ra cát, không phải một ô cỏ đổi màu.

/** Mã trang duyệt theo bản đồ: CỐ ĐỊNH, chỉ thêm vào cuối. */
export const MA_DIA_HINH = [
  ["DH-02", "hac_phong", "Hắc Phong Cốc"],
  ["DH-03", "am_suong", "Âm Sương Trạch"],
  ["DH-04", "han_van", "Hàn Vân Lĩnh"],
  ["DH-05", "lang_hoang", "Lang Hoang"],
  ["DH-06", "uy_van", "Uy Vân Kinh"],
  ["DH-07", "trieu_khu", "Triều Khư"],
  ["DH-08", "u_hon_dien", "U Hồn Điện"],
  ["DH-09", "kiem_trach", "Kiếm Trạch"],
  ["DH-10", "thien_mon_ha", "Thiên Môn Hạ"],
  ["DH-11", "ho_lam_hai", "Hồ Lâm Hải"],
  ["DH-12", "ma_xa_hoang", "Ma Xà Hoang"],
  ["DH-13", "u_hung_linh", "U Hùng Lĩnh"],
  ["DH-14", "liet_ho_hoang", "Liệt Hổ Hoang"],
  ["DH-15", "linh_vien_son", "Linh Viên Sơn"],
];

/** Mô tả nền từng kiểu (chú thích ở trang duyệt). */
export const TEN_KIEU_NEN = {
  la: "cỏ rừng thấp lẫn lá rụng",
  reu: "đệm rêu tròn",
  tuyet: "tuyết lượn gờ gió",
  co_tuyet: "cỏ lạnh lấm tuyết",
  kho: "cỏ khô ngả theo gió",
  nut: "đất nứt",
  cat: "cồn cát gợn sóng",
  tro: "tro xám lẫn mảnh thép",
};

export const BANG_VUNG = {
  hac_phong: {
    grass: { kieu: "la", base: 0x7d8f63, dark: 0x6a7c52, light: 0xa1ae8f },
    dat: { kieu: "soi", base: 0x8a8077, dark: 0x766d65, light: 0xa39a90 },
    cat: { base: 0xb3a68a, dark: 0x9d9076, light: 0xc8bca3 },
    dalat: { kieu: "phien", base: 0x6b655e, dark: 0x524d47, light: 0x8a837a, hl: 0xa59e94 },
    nuoc: { kieu: "song", base: 0x5f8795, dark: 0x50717d, light: 0xb7ced4, gon: 0x87a7b1 },
  },
  am_suong: {
    grass: { kieu: "reu", base: 0x7f9a88, dark: 0x6b8776, light: 0xa3b6a9 },
    dat: { kieu: "bun", base: 0x7d7058, dark: 0x6a5e49, light: 0x968a72 },
    cat: { base: 0xa9a58a, dark: 0x928f76, light: 0xbebba2 },
    dalat: { kieu: "vo", base: 0x5c6a62, dark: 0x46524b, light: 0x7c8a82, hl: 0x98a8a0 },
    nuoc: { kieu: "song", base: 0x6a929a, dark: 0x597b81, light: 0xc4d8da, gon: 0x92b2b7 },
  },
  han_van: {
    grass: { kieu: "tuyet", base: 0xe3ecf1, dark: 0xd0dde5, light: 0xebf1f5 },
    dat: { kieu: "soi", base: 0x8b97a3, dark: 0x77838f, light: 0xa7b1bb },
    cat: { base: 0xcfd6dc, dark: 0xbac3cb, light: 0xe4e9ed },
    dalat: { kieu: "phien", base: 0x8d9aa7, dark: 0x6e7b88, light: 0xaebbc7, hl: 0xcfd9e2 },
    nuoc: { kieu: "bang", base: 0x9fcfe3, dark: 0x86aebf, light: 0xeaf5fa, gon: 0xc1e0ed },
  },
  lang_hoang: {
    grass: { kieu: "kho", base: 0xb4a66f, dark: 0x9f9260, light: 0xc9bf97 },
    dat: { kieu: "song", base: 0xa08a6c, dark: 0x8a7358, light: 0xb9a68a },
    cat: { base: 0xdadedb, dark: 0xc3c9c7, light: 0xeceeeb },
    dalat: { kieu: "vo", base: 0x7f7c76, dark: 0x615e59, light: 0xa5a29a, hl: 0xc7c4bb },
    nuoc: { kieu: "song", base: 0x7f9fae, dark: 0x6b8692, light: 0xd5e2e8, gon: 0xa6bdc8 },
  },
  uy_van: {
    grass: { kieu: "nut", base: 0x8e8068, dark: 0x786b57, light: 0xaea492 },
    dat: { kieu: "nut", base: 0xa4564b, dark: 0x8b463d, light: 0xbc6e60 },
    cat: { base: 0xb9a08c, dark: 0xa48b78, light: 0xcdb8a6 },
    dalat: { kieu: "vo", base: 0x6f3b36, dark: 0x4f2623, light: 0xa8564b, hl: 0xc97d6f },
    nuoc: { kieu: "song", base: 0x8c7068, dark: 0x765e57, light: 0xcdb9b1, gon: 0xa99189 },
  },
  trieu_khu: {
    grass: { kieu: "reu", base: 0x7d968a, dark: 0x66817a, light: 0xa1b3ab },
    dat: { kieu: "bun", base: 0x8c8168, dark: 0x776c56, light: 0xa39882 },
    cat: { base: 0xcdc7ad, dark: 0xb8b298, light: 0xded9c3 },
    dalat: { kieu: "vo", base: 0x4d5d52, dark: 0x35432f, light: 0x7f9080, hl: 0xa9bba6 },
    nuoc: { kieu: "song", base: 0x5f8f96, dark: 0x50787e, light: 0xbfd9d9, gon: 0x8ab0b4 },
  },
  u_hon_dien: {
    grass: { kieu: "cat", base: 0xd4b97c, dark: 0xc3a76a, light: 0xe0cda1 },
    dat: { kieu: "song", base: 0xa98557, dark: 0x92703f, light: 0xc09c6b },
    cat: { base: 0xecdcab, dark: 0xdac68f, light: 0xf4e9c6 },
    dalat: { kieu: "vo", base: 0x7a6247, dark: 0x59432d, light: 0xbb9d6c, hl: 0xd8bf90 },
    nuoc: { kieu: "song", base: 0x4f8087, dark: 0x426c71, light: 0xa9cbca, gon: 0x78a2a5 },
  },
  kiem_trach: {
    grass: { kieu: "tro", base: 0x8a8b8e, dark: 0x74767b, light: 0xababae },
    dat: { kieu: "soi", base: 0x76706b, dark: 0x635d58, light: 0x8e8883 },
    cat: { base: 0xc9c6c1, dark: 0xb3b0ab, light: 0xdddad5 },
    dalat: { kieu: "phien", base: 0x54565b, dark: 0x3a3c41, light: 0x8d9096, hl: 0xb5b8be },
    nuoc: { kieu: "song", base: 0x5a6a75, dark: 0x4c5962, light: 0xa8b4ba, gon: 0x7d8b94 },
  },
  thien_mon_ha: {
    grass: { kieu: "tuyet", base: 0xf1efe7, dark: 0xe1dfdc, light: 0xf5f3ee },
    dat: { kieu: "soi", base: 0x7e8895, dark: 0x6a7380, light: 0x98a1ac },
    cat: { base: 0xf3e6bf, dark: 0xe3d4a5, light: 0xfaf1d3 },
    dalat: { kieu: "phien", base: 0x8e98a7, dark: 0x6c7686, light: 0xc8d0dc, hl: 0xe9eef5 },
    nuoc: { kieu: "bang", base: 0xa3d5e9, dark: 0x89b3c4, light: 0xf2fbff, gon: 0xc7e6f3 },
  },
  ho_lam_hai: {
    grass: { kieu: "la", base: 0x6f9a58, dark: 0x5e8749, light: 0x97b687 },
    dat: { kieu: "song", base: 0x917c5c, dark: 0x7d6a4b, light: 0xaa9670 },
    cat: { base: 0xb8aa84, dark: 0xa29470, light: 0xcdc09b },
    dalat: { kieu: "vo", base: 0x686756, dark: 0x504f3e, light: 0x88876f, hl: 0xa5a48d },
    nuoc: { kieu: "song", base: 0x5f9488, dark: 0x507c72, light: 0xb9d8cd, gon: 0x88b3a7 },
  },
  ma_xa_hoang: {
    grass: { kieu: "kho", base: 0xa3a560, dark: 0x8e9150, light: 0xbdbe8d },
    dat: { kieu: "bun", base: 0x9c8a62, dark: 0x887752, light: 0xb4a27a },
    cat: { base: 0xc4b88a, dark: 0xada276, light: 0xd6cca5 },
    dalat: { kieu: "vo", base: 0x6e6c55, dark: 0x54523f, light: 0x8e8c72, hl: 0xaaa88e },
    nuoc: { kieu: "song", base: 0x6f9a7a, dark: 0x5d8166, light: 0xc3dccb, gon: 0x95b89e },
  },
  u_hung_linh: {
    grass: { kieu: "co_tuyet", base: 0x9aa89a, dark: 0x869789, light: 0xb6c0b6 },
    dat: { kieu: "soi", base: 0x8a8176, dark: 0x756c62, light: 0xa09689 },
    cat: { base: 0xcfd2cf, dark: 0xb9bdbb, light: 0xe1e3e0 },
    dalat: { kieu: "phien", base: 0x7a828b, dark: 0x5d656f, light: 0x9aa3ad, hl: 0xb9c2cb },
    nuoc: { kieu: "bang", base: 0x9cc3d6, dark: 0x83a4b4, light: 0xe4f0f6, gon: 0xbcd7e4 },
  },
  liet_ho_hoang: {
    grass: { kieu: "kho", base: 0xb9964f, dark: 0xa2823f, light: 0xcdb380 },
    dat: { kieu: "nut", base: 0x8d6c45, dark: 0x775a39, light: 0xa68560 },
    cat: { base: 0xd3bc8a, dark: 0xbda676, light: 0xe4d2a8 },
    dalat: { kieu: "vo", base: 0x6f6048, dark: 0x54472f, light: 0x917f62, hl: 0xad9c7e },
    nuoc: { kieu: "song", base: 0x8fae9a, dark: 0x789281, light: 0xd6e6d6, gon: 0xafc7b5 },
  },
  linh_vien_son: {
    grass: { kieu: "reu", base: 0x6fae8f, dark: 0x5c9a7c, light: 0x97c5ae },
    dat: { kieu: "song", base: 0x8b8068, dark: 0x766c56, light: 0xa29683 },
    cat: { base: 0xcbd2c0, dark: 0xb5bda8, light: 0xdde3d2 },
    dalat: { kieu: "phien", base: 0x6f7d73, dark: 0x52605a, light: 0x93a398, hl: 0xb1c0b5 },
    nuoc: { kieu: "song", base: 0x8fcfc0, dark: 0x78aea1, light: 0xdff5ee, gon: 0xb3e0d5 },
  },
};

/**
 * Nét của ô nền 16 x 16 theo kiểu: danh sách [x, y, "dark" | "light"]. Mọi nét nằm gọn trong ô hoặc quấn vòng mép (x, y lấy dư 16) nên lặp liền mạch.
 * Nét thưa và chỉ lệch nền một bậc: một ô lặp khắp bản đồ, nét gắt sẽ thành lưới.
 */
export function netNen(kieu) {
  const n = [];
  const d = (...ps) => ps.forEach(([x, y]) => n.push([(x + 16) % 16, (y + 16) % 16, "dark"]));
  const l = (...ps) => ps.forEach(([x, y]) => n.push([(x + 16) % 16, (y + 16) % 16, "light"]));
  switch (kieu) {
    case "la": // ba khóm cỏ thấp + hai chiếc lá rụng
      for (const [x, y] of [
        [3, 5],
        [11, 9],
        [5, 14],
      ])
        d([x, y], [x, y - 1], [x - 1, y - 2], [x + 1, y - 1], [x + 2, y - 2]);
      l([12, 3], [13, 3], [13, 2], [1, 10], [2, 10], [2, 11]);
      d([11, 4], [3, 11]);
      break;
    case "reu": // cụm rêu: đám lấm tấm so le, chỗ dày chỗ thưa, đốm sáng ở phía trên trái mỗi cụm (không vẽ viền kín: viền kín lặp lại trông như bong bóng)
      d([3, 4], [5, 4], [2, 5], [4, 5], [6, 5], [3, 6], [5, 6], [4, 7]);
      l([3, 3], [2, 4], [4, 4], [5, 3]);
      d([11, 10], [13, 10], [10, 11], [12, 11], [14, 11], [11, 12], [13, 12], [12, 13]);
      l([11, 9], [10, 10], [12, 10]);
      d([12, 2], [13, 3], [1, 12], [3, 13], [7, 15]);
      l([13, 2], [2, 12], [8, 7]);
      break;
    case "tuyet": // hai gờ tuyết: bóng cong bên dưới, sống sáng bên trên + hạt lấp lánh
      for (const [x, y, w] of [
        [1, 5, 7],
        [8, 12, 7],
      ])
        for (let i = 0; i < w; i++) {
          const c = i === 0 || i === w - 1 ? 1 : 0;
          d([x + i, y - c]);
          if (i > 0 && i < w - 1) l([x + i, y - 1]);
        }
      l([12, 3], [3, 11]);
      d([13, 7], [5, 14]);
      break;
    case "co_tuyet": // ngọn cỏ lạnh + mảng tuyết nhỏ
      for (const [x, y] of [
        [4, 6],
        [12, 13],
      ])
        d(
          [x, y],
          [x, y - 1],
          [x, y - 2],
          [x - 1, y - 1],
          [x - 2, y - 2],
          [x + 1, y - 1],
          [x + 2, y - 3],
          [x + 2, y - 2],
        );
      l([10, 3], [11, 3], [12, 3], [9, 4], [10, 4], [11, 4], [12, 4], [13, 4], [10, 5], [11, 5]);
      l([3, 11], [4, 11], [5, 11], [2, 12], [3, 12], [4, 12], [5, 12]);
      d([11, 6], [4, 13], [5, 13]);
      break;
    case "kho": // ngọn dài ngả phải theo gió
      for (const [x, y, h] of [
        [2, 7, 4],
        [5, 7, 5],
        [10, 14, 5],
        [13, 14, 4],
        [11, 5, 3],
      ])
        for (let i = 0; i < h; i++) d([x + Math.floor((i * i) / 6), y - i]);
      l([4, 6], [7, 4], [12, 12], [14, 11], [2, 12], [3, 12]);
      break;
    case "nut": // vết nứt chân chim RỜI nhau (không nối qua mép ô: nối thì cả bản đồ thành lưới vảy) + sỏi
      d([3, 3], [4, 4], [5, 4], [6, 5], [7, 5], [6, 6], [6, 7], [5, 3], [6, 2]);
      l([4, 5], [5, 5], [7, 6]);
      d([10, 11], [11, 11], [12, 12], [13, 12], [12, 13], [11, 10]);
      l([11, 12], [13, 13]);
      d([1, 11], [2, 11], [13, 4], [7, 14]);
      l([1, 10], [2, 10], [13, 3]);
      break;
    case "cat": // gợn cát song song, quấn qua mép
      for (const [y0, x0, w] of [
        [2, 1, 9],
        [6, 7, 10],
        [10, 0, 8],
        [14, 6, 9],
      ])
        for (let i = 0; i < w; i++) {
          const y = y0 + Math.round(Math.sin((i / (w - 1)) * Math.PI));
          d([x0 + i, y]);
          if (i > 1 && i < w - 2) l([x0 + i, y + 1]);
        }
      break;
    case "tro": // lấm tro + hai mảnh thép xiên
      d(
        [2, 2],
        [3, 2],
        [9, 1],
        [14, 5],
        [6, 7],
        [7, 7],
        [1, 9],
        [12, 9],
        [4, 13],
        [9, 14],
        [10, 14],
        [15, 12],
      );
      d([4, 6], [5, 5], [6, 4], [12, 13], [13, 12]);
      l([3, 6], [4, 5], [5, 4], [6, 3], [11, 13], [12, 12], [13, 11], [10, 5], [2, 11]);
      break;
    default:
      throw new Error(`kiểu nền lạ: ${kieu}`);
  }
  return n;
}

/** Màu một điểm trong ô địa hình ở các kiểu RIÊNG của vùng; `null` = dùng vân chung (`vanDiaHinh`). Viền (sát mép) đã được xử trước đó. */
export function vanVung(kind, t, x, y, bam) {
  if (kind === "dat" && t.kieu === "soi") {
    // đất sỏi: viên sỏi 2 x 1 có bóng
    if (bam((x + 1) >> 1, y, 31) < 0.07) return t.light;
    if (bam((x + 1) >> 1, y - 1, 31) < 0.07) return t.dark;
    return bam(x, y, 33) < 0.06 ? t.dark : t.base;
  }
  if (kind === "dat" && t.kieu === "bun") {
    // bùn: vệt dài nằm ngang bóng nước
    const o = (y >> 2) * 5;
    if (y % 4 === 1 && (x + o) % 16 < 6) return t.dark;
    if (y % 4 === 2 && (x + o) % 16 > 0 && (x + o) % 16 < 4) return t.light;
    return t.base;
  }
  if (kind === "dat" && t.kieu === "nut") {
    const v = Math.abs(((x * 3 + ((y >> 2) % 2) * 5) % 16) - 8) >> 1;
    if (y % 8 === 2 + (v >> 1) || (x === 5 + (y & 1) && y % 8 > 3) || (x === 12 && y % 8 < 3))
      return t.dark;
    return bam(x, y, 35) < 0.06 ? t.light : t.base;
  }
  if (kind === "dalat" && t.kieu === "phien") {
    // phiến lớn 8 x 8 so le, mép trên sáng
    const off = ((y >> 3) % 2) * 4;
    const u = (x + off) % 8;
    const w = y % 8;
    if (w === 7 || u === 7) return t.dark;
    if (w === 0 || u === 0) return t.hl;
    return bam((x + off) >> 3, y >> 3, 41) < 0.5
      ? t.light
      : bam(x, y, 42) < 0.12
        ? t.base
        : t.light;
  }
  if (kind === "dalat" && t.kieu === "vo") {
    // gạch cũ: gạch so le, có viên sứt lộ nền và vết nứt
    const by = y >> 2;
    const off = (by % 2) * 4;
    const bx = (x + off) >> 3;
    if (y % 4 === 3 || (x + off) % 8 === 7) return t.dark;
    const r = bam(bx % 2, by, 43);
    if (r < 0.22) return bam(x, y, 44) < 0.35 ? t.dark : t.base;
    if (r > 0.8 && (x + off) % 8 === 3 + (y % 2)) return t.dark;
    return y % 4 === 0 && r > 0.5 ? t.hl : t.light;
  }
  if (kind === "nuoc" && t.kieu === "bang") {
    // mặt băng: vệt phản sáng xiên + đường nứt mảnh
    if ((x + y) % 16 === 4 && x % 16 > 1 && x % 16 < 8) return t.gon;
    if ((x + y) % 16 === 6 && x % 16 > 2 && x % 16 < 6) return t.gon;
    if (
      (y === 11 && x > 7 && x < 13) ||
      (x === 12 && y > 11 && y < 15) ||
      (y === 10 && x > 12) ||
      (y === 10 && x === 0)
    )
      return t.dark;
    return t.base;
  }
  if (kind === "nuoc" && t.kieu === "song") {
    // gợn thưa, sáng vừa (bọt trắng chỉ ở bờ): hồ lớn lặp nhiều ô nên gợn trắng thành lưới
    if (y === 3 && x > 1 && x < 6) return t.gon;
    if (y === 11 && x > 9 && x < 14) return t.gon;
    if (y === 4 && x > 2 && x < 5) return t.dark;
    if (y === 12 && x > 10 && x < 13) return t.dark;
    return t.base;
  }
  return null;
}
