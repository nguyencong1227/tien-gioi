/**
 * Bố cục năm trạm yêu tộc (QUYET_DINH_M3 mục 114 điểm 4): cáo, rắn, gấu, hổ, vượn. Bản phác, game chưa đọc; `bo-cuc.ts` gom vào `BO_CUC`.
 * Mỗi trạm một dáng riêng: cáo bát giác quanh ao trăng, rắn uốn chữ S, gấu tựa hồ, hổ vuông quây võ đài, vượn hai bờ suối.
 */
import { T } from "@tien-gioi/shared";
import type { BoCuc, Cong, Hop } from "./bo-cuc";

const co = (ds: readonly Hop[], x: number, y: number) =>
  ds.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);

/** Rào quây kín mép trong của `vung`, chừa `ho` (cửa, cổng) và chỗ ngoài mép là `nuoc`: mép bắc nam rào ngang, mép đông tây rào dọc. */
export function rao(vung: readonly Hop[], ho: readonly Hop[], nuoc: readonly Hop[] = []): Cong[] {
  const kin = (x: number, y: number) => co(vung, x, y) || co(nuoc, x, y);
  const loai = (x: number, y: number) => {
    if (!co(vung, x, y) || co(ho, x, y) || co(nuoc, x, y)) return "";
    if (!kin(x, y - 1) || !kin(x, y + 1)) return "ngang";
    for (const a of [-1, 1]) for (const b of [0, -1, 1]) if (!kin(x + a, y + b)) return "doc"; // kể cả góc lõm, để hai đoạn rào nối nhau
    return "";
  };
  const xs = vung.flatMap(([x, , w]) => [x, x + w]);
  const ys = vung.flatMap(([, y, , h]) => [y, y + h]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const ra: Cong[] = [];
  const them = (v: string, o: Hop, n: number) =>
    ra.push({ ten: "tường", v, o, p: { n }, chan: [o] });
  /** Số ô liền nhau cùng loại rào, tính từ (x, y) theo hướng (dx, dy). */
  const dai = (k: string, x: number, y: number, dx: number, dy: number) => {
    let n = 0;
    while (loai(x + n * dx, y + n * dy) === k) n++;
    return n;
  };
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const n = loai(x - 1, y) === "ngang" ? 0 : dai("ngang", x, y, 1, 0);
      if (n) them("tuong_ngang", [x, y, n, 1], n);
      const m = loai(x, y - 1) === "doc" ? 0 : dai("doc", x, y, 0, 1);
      if (m) them("tuong_doc", [x, y, 1, m], m);
    }
  return ra;
}
/** Cổng lòng `rong` ô, `x` là ô của trụ trái. */
const cong = (ten: string, x: number, y: number, rong: number): Cong => ({
  ten,
  v: "cong",
  o: [x, y, rong + 2, 1],
  p: { rong },
  chan: [
    [x, y, 1, 1],
    [x + rong + 1, y, 1, 1],
  ],
});
/** Nhà, chân ở mép trên hàng `yChan`, chặn `sau` ô sâu (2 ô khi lưng nhà sát đường). */
const nha = (ten: string, x: number, yChan: number, rong: number, hat = 1, v = "nha_vung", sau = 3): Cong => ({
  ten,
  v,
  o: [x, yChan - sau, rong, sau],
  p: { rong, hat },
  chan: [[x, yChan - sau, rong, sau]],
}); // prettier-ignore

const VUNG_CAO: Hop[] = [
  [53, 87, 24, 2],
  [50, 89, 30, 12],
  [53, 101, 24, 3],
  [60, 104, 7, 3],
];
const CUA_CAO: Hop[] = [
  [61, 87, 5, 1],
  [60, 104, 7, 3],
  [50, 95, 1, 3],
  [79, 97, 1, 3],
];
/** Hồ Lâm Hải, trạm Mị Ảnh: rào đuôi cáo bát giác, Điện Cửu Vĩ nhìn xuống ao trăng, quán trà của Bà Diệp ở phố tây. */
export const HO_LAM_HAI: BoCuc = {
  map: "ho_lam_hai",
  kieu: "ho_lam_hai",
  vung: VUNG_CAO,
  nen: [
    ...VUNG_CAO.map((v) => [T.Grass, v] as const),
    [T.Dirt, [61, 84, 4, 3]],
    [T.Dirt, [46, 95, 4, 3]],
    [T.Dirt, [80, 97, 4, 3]],
    [T.Stone, [61, 87, 5, 8]],
    [T.Stone, [61, 100, 5, 7]],
    [T.Stone, [59, 94, 11, 7]],
    [T.Stone, [50, 95, 9, 3]],
    [T.Stone, [70, 97, 10, 3]],
    [T.Stone, [68, 94, 9, 3]],
    [T.Dirt, [52, 93, 9, 1]],
    [T.Water, [70, 101, 5, 2]],
    [T.Water, [71, 100, 4, 1]],
  ],
  duong: [
    [61, 87, 5, 20],
    [50, 95, 12, 3],
    [65, 97, 15, 3],
  ],
  cua: CUA_CAO,
  nha: [
    cong("Cổng bắc", 60, 87, 5),
    cong("Cổng nam", 60, 103, 5),
    ...rao(VUNG_CAO, [...CUA_CAO, [60, 87, 7, 1], [60, 103, 7, 1]]),
    nha("Điện Cửu Vĩ", 69, 94, 7, 1, "nha_chinh"),
    nha("Quán trà", 51, 93, 5, 2),
    nha("Nhà cáo", 56, 93, 4, 5),
    nha("Nhà cáo", 54, 101, 5, 8),
  ],
  do: [
    ["den_long", 67.6, 95.6],
    ["den_long", 78, 95.2, true],
    ["quan_tra", 52.4, 99.8],
    ["gia_mat_na", 75.5, 96.9],
    ["co_phuon", 60.4, 91.4],
    ["den_long", 69.4, 101.4],
  ],
  cay: [
    ["*", 67, 90],
    ["*", 75, 101],
    ["*", 76, 100],
    ["*", 59, 100],
  ],
  npc: {
    tram_truong_mi_anh: [70.4, 95.6],
    ba_tra_mi_anh: [56, 94.4],
    an_gia_tich_yen: [72.6, 99.3],
  },
};

const VUNG_RAN: Hop[] = [
  [50, 87, 22, 11],
  [57, 95, 23, 9],
  [60, 104, 7, 3],
];
const CUA_RAN: Hop[] = [
  [63, 87, 4, 1],
  [60, 104, 7, 3],
  [50, 94, 1, 3],
  [79, 100, 1, 3],
];
/** Ma Xà Hoang, trạm Hương Hỏa: tường đất rắn bò uốn chữ S, tháp rắn phía tây bắc, sân hương ở khúc giữa. */
export const MA_XA_HOANG: BoCuc = {
  map: "ma_xa_hoang",
  kieu: "ma_xa_hoang",
  vung: VUNG_RAN,
  nen: [
    ...VUNG_RAN.map((v) => [T.Grass, v] as const),
    [T.Dirt, [63, 84, 4, 3]],
    [T.Dirt, [46, 94, 4, 4]],
    [T.Dirt, [80, 100, 4, 3]],
    [T.Stone, [63, 87, 4, 8]],
    [T.Stone, [59, 93, 11, 8]],
    [T.Stone, [61, 100, 5, 7]],
    [T.Dirt, [50, 94, 10, 3]],
    [T.Dirt, [54, 93, 4, 1]], // chân bậc thang tháp rắn
    [T.Dirt, [66, 100, 14, 3]],
    [T.Grass, [68, 104, 12, 3]], // dọn rừng ngoài tường nam: tán cây che mất tường
  ],
  duong: [
    [63, 87, 4, 12],
    [61, 95, 5, 12],
    [50, 94, 12, 3],
    [65, 100, 15, 3],
  ],
  cua: CUA_RAN,
  nha: [
    cong("Cổng bắc", 62, 87, 4),
    cong("Cổng nam", 60, 103, 5),
    ...rao(VUNG_RAN, [...CUA_RAN, [62, 87, 6, 1], [60, 103, 7, 1]]),
    nha("Tháp rắn", 53, 93, 6, 1, "nha_chinh"),
    nha("Nhà rắn", 67, 92, 4, 3),
    nha("Nhà rắn", 71, 99, 4, 6),
    nha("Nhà rắn", 75, 99, 4, 2),
  ],
  do: [
    ["dinh_huong", 64.6, 95.6],
    ["den_long", 60.4, 94],
    ["vong_huong", 69, 98.2],
    ["mieu", 52.6, 96.7],
    ["co_phuon", 58.8, 99.8],
    ["den_long", 72.4, 102.8],
  ],
  cay: [
    ["*", 60, 90],
    ["*", 51, 90],
    ["*", 77, 102],
  ],
  npc: {
    huong_hoa_tram_truong: [57, 94.4],
    huong_hoa_mi_dien: [61.6, 97.2],
    hue_nghiem: [68.4, 99.8],
  },
};

const VUNG_GAU: Hop[] = [
  [50, 88, 20, 16],
  [70, 97, 7, 3],
  [60, 104, 7, 3],
];
const CUA_GAU: Hop[] = [
  [63, 88, 4, 1],
  [60, 104, 7, 3],
  [50, 96, 1, 3],
  [76, 97, 1, 3],
];
const HO_GAU: Hop[] = [
  [70, 91, 6, 6],
  [70, 100, 6, 5],
];
/** U Hùng Lĩnh, trạm Thệ Ấn: rào gỗ chẻ tựa hồ phía đông, sảnh gấu vùi dưới gò cỏ, cầu gỗ qua hồ ra đường đông. */
export const U_HUNG_LINH: BoCuc = {
  map: "u_hung_linh",
  kieu: "u_hung_linh",
  vung: VUNG_GAU,
  nen: [
    ...VUNG_GAU.map((v) => [T.Grass, v] as const),
    [T.Water, [70, 91, 6, 14]],
    [T.Dirt, [63, 85, 4, 3]],
    [T.Dirt, [46, 96, 4, 3]],
    [T.Dirt, [76, 97, 4, 3]],
    [T.Stone, [63, 88, 3, 7]],
    [T.Stone, [59, 95, 9, 7]],
    [T.Stone, [61, 101, 5, 6]],
    [T.Dirt, [50, 96, 9, 3]],
    [T.Dirt, [67, 97, 3, 3]],
    // thông che hai mép cổng dịch chuyển nam (như Triều Khư, #3366)
    [T.Grass, [60, 107, 2, 3]],
    [T.Grass, [64, 107, 1, 3]],
    [T.Grass, [65, 108, 2, 2]],
  ],
  duong: [
    [63, 88, 3, 9],
    [61, 96, 5, 11],
    [50, 96, 12, 3],
    [65, 97, 12, 3],
  ],
  cua: CUA_GAU,
  nha: [
    cong("Cổng bắc", 62, 88, 4),
    cong("Cổng nam", 60, 103, 5),
    ...rao(VUNG_GAU, [...CUA_GAU, [62, 88, 6, 1], [60, 103, 7, 1], [70, 97, 6, 3]], HO_GAU),
    { ten: "Cầu gỗ", v: "cau", o: [70, 97, 6, 3], p: { n: 6, sau: 3, go: true }, dat: true },
    nha("Sảnh gấu", 53, 95, 7, 1, "nha_chinh"),
    nha("Nhà gấu", 66, 94, 4, 3),
    nha("Nhà gấu", 51, 101, 5, 6, "nha_vung", 2),
    nha("Nhà gấu", 56, 101, 4, 2, "nha_vung", 2),
  ],
  do: [
    ["coc_the", 61.2, 92.4],
    ["ban_so", 61.7, 95.2],
    ["hoa_dan", 69.3, 96.9],
    ["hoa_dan", 51.8, 95.6],
    ["co_phuon", 67.4, 102.6],
  ],
  cay: [
    ["*", 52, 90],
    ["*", 60, 90],
  ],
  npc: {
    the_an_tram_truong: [57, 95.6],
    the_an_giu_so: [61.6, 96.6],
  },
};

const VUNG_HO: Hop[] = [
  [49, 86, 31, 18],
  [64, 104, 7, 3],
];
const CUA_HO: Hop[] = [
  [63, 86, 5, 1],
  [64, 104, 7, 3],
  [49, 96, 1, 3],
  [79, 94, 1, 3],
];
/** Liệt Hổ Hoang, trạm Tranh Cường: trại vuông rào cọc vằn, lầu trống trận kề võ đài cát, sân rèn góc đông nam. */
export const LIET_HO_HOANG: BoCuc = {
  map: "liet_ho_hoang",
  kieu: "liet_ho_hoang",
  vung: VUNG_HO,
  nen: [
    ...VUNG_HO.map((v) => [T.Grass, v] as const),
    [T.Dirt, [63, 83, 4, 3]],
    [T.Dirt, [45, 96, 4, 4]],
    [T.Dirt, [80, 94, 4, 3]],
    [T.Dirt, [63, 86, 5, 9]],
    [T.Stone, [61, 93, 11, 9]],
    [T.Dirt, [65, 101, 5, 6]],
    [T.Dirt, [49, 96, 13, 3]],
    [T.Dirt, [71, 94, 9, 3]],
    [T.Dirt, [51, 91, 10, 6]],
  ],
  duong: [
    [63, 86, 4, 14],
    [65, 96, 5, 11],
    [49, 96, 17, 3],
    [66, 94, 14, 3],
  ],
  cua: CUA_HO,
  nha: [
    cong("Cổng bắc", 62, 86, 5),
    cong("Cổng nam", 64, 103, 5),
    ...rao(VUNG_HO, [...CUA_HO, [62, 86, 7, 1], [64, 103, 7, 1]]),
    nha("Lầu trống", 53, 91, 6, 1, "nha_chinh"),
    { ten: "Võ đài", v: "san_dai", o: [52, 91, 8, 5], p: { n: 8, m: 5, vung: "lang_hoang" }, dat: true }, // prettier-ignore
    nha("Nhà hổ", 69, 93, 5, 4),
    nha("Nhà hổ", 74, 93, 5, 7),
    nha("Nhà hổ", 51, 101, 5, 2, "nha_vung", 2),
    nha("Nhà hổ", 57, 101, 5, 9, "nha_vung", 2),
  ],
  do: [
    ["moc_nhan", 50.9, 95.4],
    ["moc_nhan", 61, 92.4],
    ["hoa_dan", 60.8, 95.4],
    ["gia_khi", 73.4, 102],
    ["lo_ren", 77, 101.2],
    ["co_phuon", 61.8, 90.6],
    ["co_phuon", 68.6, 90.2, true],
  ],
  cay: [
    ["*", 51, 88],
    ["*", 77, 88],
    ["*", 50, 101],
  ],
  npc: {
    tram_truong_tranh_cuong: [56, 93.4],
    tho_san_tranh_cuong: [72.4, 97.8],
  },
};

const VUNG_VUON: Hop[] = [
  [52, 86, 26, 3],
  [49, 89, 31, 10],
  [52, 99, 26, 5],
  [59, 104, 7, 3],
];
const CUA_VUON: Hop[] = [
  [63, 86, 4, 1],
  [59, 104, 7, 3],
  [49, 95, 1, 3],
  [79, 93, 1, 3],
];
const SUOI_VUON: Hop[] = [
  [70, 88, 5, 2],
  [71, 90, 3, 14],
];
/** Linh Viên Sơn, trạm Thính Kinh: giậu hoa quả, hồ lô rượu ở bờ tây, nhà cây hai bờ suối, cầu gỗ nối phố đông. */
export const LINH_VIEN_SON: BoCuc = {
  map: "linh_vien_son",
  kieu: "linh_vien_son",
  vung: VUNG_VUON,
  nen: [
    ...VUNG_VUON.map((v) => [T.Grass, v] as const),
    [T.Dirt, [63, 83, 4, 3]],
    [T.Dirt, [45, 95, 4, 4]],
    [T.Dirt, [80, 93, 4, 3]],
    [T.Dirt, [63, 86, 4, 9]],
    [T.Stone, [60, 93, 9, 8]],
    [T.Dirt, [60, 100, 5, 7]],
    [T.Dirt, [49, 95, 12, 3]],
    [T.Dirt, [68, 93, 12, 3]],
    ...SUOI_VUON.map((v) => [T.Water, v] as const),
    [T.Water, [70, 104, 4, 1]],
  ],
  duong: [
    [63, 86, 4, 12],
    [60, 96, 5, 11],
    [49, 95, 13, 3],
    [66, 93, 14, 3],
  ],
  cua: CUA_VUON,
  nha: [
    cong("Cổng bắc", 62, 86, 4),
    cong("Cổng nam", 59, 103, 5),
    ...rao(
      VUNG_VUON,
      [...CUA_VUON, [62, 86, 6, 1], [59, 103, 7, 1]],
      [...SUOI_VUON, [71, 104, 3, 1]],
    ),
    { ten: "Cầu gỗ", v: "cau", o: [71, 93, 3, 3], p: { n: 3, sau: 3, go: true }, dat: true },
    nha("Nhà hồ lô", 53, 94, 6, 1, "nha_chinh"),
    nha("Nhà cây", 75, 92, 4, 4),
    nha("Nhà cây", 53, 101, 4, 2),
    nha("Nhà cây", 74, 101, 4, 7),
  ],
  do: [
    ["ban_chep", 61.8, 94.6],
    ["chuong", 67.8, 97],
    ["gia_tranh", 67.9, 102.7],
    ["den_long", 69.8, 92.8],
  ],
  cay: [
    ["*", 67, 90],
    ["*", 51, 92],
    ["*", 75, 98],
    ["*", 60, 90],
  ],
  npc: {
    thinh_kinh_tram_truong: [59, 95.4],
    thinh_kinh_chep_kinh: [62.2, 95.8],
  },
};

export const NAM_TRAM = [
  HO_LAM_HAI,
  MA_XA_HOANG,
  U_HUNG_LINH,
  LIET_HO_HOANG,
  LINH_VIEN_SON,
] as const;
