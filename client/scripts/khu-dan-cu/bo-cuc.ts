/**
 * Bố cục khu dân cư (QUYET_DINH_M3 mục 114): BẢN PHÁC, game chưa đọc. Mọi toạ độ tính bằng Ô của bản đồ; chữ nhật là [x, y, rộng, cao].
 * `docs/THIET_KE_KHU_DAN_CU.md` nói cách đưa vào game; `kiem.ts` kiểm bố cục trên địa hình thật (đường đi, chỗ NPC, tên không chồng nhau).
 */
import { T, getMap, type GameMap } from "@tien-gioi/shared";
import { NAM_TRAM } from "./bo-cuc-tram";

export type Hop = readonly [x: number, y: number, w: number, h: number];
/** Một hình đứng: `ve` = tên trong bộ mảnh, `chan` = phần chặn đường (bỏ trống là đi qua được), chân hình ở giữa cạnh dưới của `o`. */
export interface Cong {
  readonly ten: string;
  readonly v: string;
  readonly o: Hop;
  /** Tham số cho hàm vẽ. */
  readonly p?: Readonly<Record<string, unknown>>;
  readonly chan?: readonly Hop[];
  /** Nằm sát đất: vẽ dưới mọi thứ. */
  readonly dat?: boolean;
}
export interface BoCuc {
  readonly map: string;
  readonly kieu: string;
  /** Vùng an toàn mới: hợp của các chữ nhật (thay cho vòng tròn `town.r`). */
  readonly vung: readonly Hop[];
  /** Đổi nền theo thứ tự. */
  readonly nen: readonly (readonly [T, Hop])[];
  readonly nha: readonly Cong[];
  /** Đồ KC cũ dùng lại: [tên vật, x, y chân, lật?]. */
  readonly do: readonly (readonly [string, number, number, boolean?])[];
  /** Cây trồng trong khu: [loài, x, y ô gốc]. */
  readonly cay: readonly (readonly [string, number, number])[];
  /** Chỗ đứng mới của NPC (ô, có lẻ). */
  readonly npc: Readonly<Record<string, readonly [number, number]>>;
  /** Đường chính và ngõ, mỗi đường rộng ít nhất 3 ô. */
  readonly duong: readonly Hop[];
  /** Lối ra vào của vùng: ô ở mép trong của cổng. Ngoài các ô này ranh giới phải kín (tường, nhà, nước, vách đá). */
  readonly cua: readonly Hop[];
  /** Chỗ hiện ra mới ở cổng, nếu phải dời (ô). */
  readonly hienRa?: Readonly<Record<string, readonly [number, number]>>;
}

/** Nhà `rong` ô, chân ở hàng `y` (mép dưới), chặn 3 ô sâu. */
const nha = (
  ten: string,
  x: number,
  yChan: number,
  rong: number,
  p: Record<string, unknown> = {},
): Cong => ({
  ten,
  v: "nha",
  o: [x, yChan - 3, rong, 3],
  p: { rong, ...p },
  chan: [[x, yChan - 3, rong, 3]],
});
const tuong = (x: number, y: number, n: number, thanh = false): Cong => ({
  ten: "tường",
  v: "tuong_ngang",
  o: [x, y, n, 1],
  p: { n, thanh },
  chan: [[x, y, n, 1]],
});
const tuongDoc = (x: number, y: number, n: number, thanh = false): Cong => ({
  ten: "tường",
  v: "tuong_doc",
  o: [x, y, 1, n],
  p: { n, thanh },
  chan: [[x, y, 1, n]],
});
const vat = (
  ten: string,
  v: string,
  o: Hop,
  p: Record<string, unknown> = {},
  chan: readonly Hop[] = [o],
): Cong => ({ ten, v, o, p, chan });

export const LAC_HA: BoCuc = {
  map: "lac_ha",
  kieu: "lac_ha",
  vung: [
    [40, 31, 27, 29],
    [28, 46, 12, 14],
  ],
  nen: [
    [T.Grass, [40, 31, 27, 19]],
    [T.Grass, [28, 46, 26, 14]],
    [T.Grass, [62, 24, 1, 1]],
    // suối từ rừng bắc chảy qua trấn xuống hồ
    [T.Water, [57, 25, 3, 26]],
    [T.Water, [56, 51, 6, 9]],
    // chân núi đá kéo ra khép góc tây bắc
    [T.Rock, [33, 44, 7, 2]],
    [T.Rock, [39, 42, 1, 2]],
    // phố chính bắc nam, phố ngang đông tây
    [T.Stone, [46, 30, 4, 30]],
    [T.Stone, [28, 46, 39, 4]],
    [T.Water, [57, 25, 3, 26]],
    // quảng trường
    [T.Stone, [42, 43, 12, 10]],
    // ngõ bắc, ngõ bờ đông, phố chợ
    [T.Dirt, [40, 37, 6, 3]],
    [T.Dirt, [50, 37, 7, 3]],
    [T.Dirt, [60, 37, 3, 9]],
    [T.Stone, [29, 54, 17, 3]],
    [T.Dirt, [54, 40, 3, 6]],
    [T.Dirt, [28, 50, 1, 4]],
    [T.Dirt, [50, 55, 2, 3]],
  ],
  duong: [
    [46, 31, 4, 29],
    [28, 46, 39, 4],
    [40, 37, 23, 3],
    [60, 37, 3, 12],
    [29, 54, 17, 3],
  ],
  cua: [
    [46, 31, 4, 1],
    [46, 59, 4, 1],
    [28, 46, 1, 4],
    [66, 46, 1, 4],
  ],
  nha: [
    // cổng và tường
    vat("Cổng bắc", "cong_phuong", [45, 31, 6, 1], { rong: 4 }, [
      [45, 31, 1, 1],
      [50, 31, 1, 1],
    ]),
    tuong(40, 31, 5),
    tuong(51, 31, 6),
    tuong(60, 31, 6),
    tuongDoc(39, 31, 7),
    tuongDoc(66, 31, 15),
    vat("Cổng nam", "cong_phuong", [45, 59, 6, 1], { rong: 4 }, [
      [45, 59, 1, 1],
      [50, 59, 1, 1],
    ]),
    tuong(28, 59, 17),
    tuong(51, 59, 3),
    tuongDoc(27, 50, 3), // từ đây xuống là hồ tây, không cần tường
    vat("Trụ cổng tây", "tru_cong", [27, 45, 1, 1]),
    vat("Trụ cổng tây", "tru_cong", [27, 50, 1, 1]),
    vat("Trụ cổng đông", "tru_cong", [66, 45, 1, 1]),
    vat("Trụ cổng đông", "tru_cong", [66, 50, 1, 1]),
    tuongDoc(66, 51, 2),
    // bắc trấn
    nha("Phủ trưởng trấn", 40, 36, 5, { lon: true, den: true, hat: 2 }),
    nha("Nhà dân", 52, 36, 4, { bep: 1, hat: 5 }),
    nha("Nhà dân bờ đông", 61, 36, 4, { bep: 1, hat: 8, sang: false }),
    // quanh quảng trường
    nha("Đan phòng", 40, 43, 5, { bep: -1, dau: "dan", hat: 3 }),
    nha("Phù lâu", 50, 43, 4, { dau: "phu", hat: 6, tang: 2 }),
    vat("Đài thử linh căn", "dai", [50, 50, 3, 2]),
    vat("Giếng", "gieng", [54, 44, 2, 1]),
    // bờ đông: dược đường, vườn linh thảo
    nha("Dược đường", 63, 42, 3, { bep: 1, dau: "thuoc", hat: 4 }),
    vat("Vườn linh thảo", "vuon", [63, 43, 3, 2], { n: 3, m: 2 }),
    // phố chợ
    nha("Tửu lâu", 29, 54, 5, { bep: 1, tang: 2, dau: "ruou", den: true, hat: 7 }),
    nha("Tiệm phục sức", 35, 54, 4, { dau: "vai", den: true, hat: 1 }),
    nha("Lò rèn", 40, 54, 4, { dau: "bua", hat: 9 }),
    // bến hồ
    vat("Đình nghe đàn", "dinh", [53, 54, 4, 3], {}, [
      [53, 54, 1, 1],
      [56, 54, 1, 1],
    ]),
    { ten: "Cầu đá", v: "cau", o: [57, 46, 3, 4], p: { n: 3, sau: 4 }, dat: true },
    { ten: "Cầu gỗ", v: "cau", o: [57, 37, 3, 3], p: { n: 3, sau: 3, go: true }, dat: true },
  ],
  do: [
    ["co_phuon", 45.4, 41.6],
    ["dinh_huong", 44.2, 46],
    ["lo_dan", 41.4, 44.6],
    ["lo_ren", 44.9, 53.6],
    ["sap_vai", 33.6, 58.7],
    ["sap_qua", 37.6, 58.7],
    ["sap_vai", 41.4, 58.7],
    ["den_long", 56.4, 45.9],
    ["den_long", 60.6, 45.9, true],
  ],
  cay: [
    ["dao_hoa", 44, 40],
    ["dao_hoa", 56, 42],
    ["lieu_ha_thuy", 56, 34],
    ["lieu_ha_thuy", 60, 35],
    ["lieu_ha_thuy", 60, 51],
    ["dao_hoa", 64, 38],
    ["dao_hoa", 30, 51],
    ["hoe_xanh", 39, 53],
    ["hoe_xanh", 34, 52],
    ["dao_non", 55, 51],
    ["truc_ven_song", 64, 33],
    ["dao_non", 51, 38],
    ["hoe_xanh", 29, 58],
  ],
  npc: {
    truong_tran: [43, 37.2],
    an_gia_van_mong: [54.5, 37.6],
    // cửa đá bí cảnh vẽ chếch sau lưng Thủ môn (`gatePlace`): tựa vào chân núi đá phía bắc phố tây
    thu_mon: [34.4, 48.1],
    vo_nhai: [46.3, 32.9],
    lao_dan: [43, 44.6],
    lao_phu: [52, 44.4],
    cao_thi: [51, 46.6],
    duoc_su: [62, 43.4],
    tho_ren: [42, 54.8],
    tong_cam_nhi: [38.2, 54.8],
    cam_tu_guong: [35, 54.8],
    an_gia_ho_dan: [52.2, 57.6],
  },
};

export const UY_VAN: BoCuc = {
  map: "uy_van",
  kieu: "uy_van",
  vung: [
    [44, 77, 41, 29],
    [58, 106, 12, 2],
  ],
  nen: [
    [T.Grass, [44, 76, 41, 32]],
    [T.Water, [75, 79, 8, 7]],
    [T.Water, [76, 79, 6, 8]],
    // đường nối ra ngoài
    [T.Dirt, [66, 72, 7, 3]],
    [T.Stone, [70, 74, 4, 4]],
    [T.Stone, [70, 77, 4, 11]],
    [T.Stone, [42, 94, 45, 4]],
    // đại lộ, phố điện, quảng trường, phố nam
    [T.Stone, [61, 84, 6, 25]],
    [T.Stone, [47, 84, 27, 4]],
    [T.Stone, [56, 93, 16, 9]],
    [T.Stone, [47, 101, 35, 3]],
    [T.Stone, [58, 103, 12, 3]],
    [T.Stone, [58, 78, 12, 6]],
  ],
  duong: [
    [61, 84, 6, 24],
    [42, 94, 45, 4],
    [47, 85, 27, 3],
    [70, 77, 3, 10],
    [47, 101, 35, 3],
    [56, 95, 16, 5],
  ],
  cua: [
    [58, 106, 12, 2], // sân trước cổng nam: để trống, nối thẳng ra cổng dịch chuyển
    [70, 77, 4, 1],
    [44, 94, 1, 4],
    [84, 94, 1, 4],
  ],
  nha: [
    vat("Cổng thành nam", "cong", [58, 105, 12, 1], { rong: 6, lau: true, be: 3 }, [
      [58, 105, 3, 1],
      [67, 105, 3, 1],
    ]),
    tuong(45, 105, 13, true),
    tuong(70, 105, 13, true),
    tuong(45, 77, 23, true),
    tuong(76, 77, 8, true),
    tuongDoc(44, 77, 17, true),
    tuongDoc(44, 98, 8, true),
    tuongDoc(84, 77, 17, true),
    tuongDoc(84, 98, 8, true),
    vat("Vọng lâu", "vong_lau", [43, 105, 3, 1]),
    vat("Vọng lâu", "vong_lau", [83, 105, 3, 1]),
    vat("Vọng lâu", "vong_lau", [43, 78, 3, 1]),
    vat("Vọng lâu", "vong_lau", [83, 78, 3, 1]),
    vat("Bắc môn", "cong", [68, 77, 8, 1], { rong: 4, lau: true }, [
      [68, 77, 2, 1],
      [74, 77, 2, 1],
    ]),
    vat("Trụ cổng tây", "tru_cong", [44, 93, 1, 1]),
    vat("Trụ cổng tây", "tru_cong", [44, 98, 1, 1]),
    vat("Trụ cổng đông", "tru_cong", [84, 93, 1, 1]),
    vat("Trụ cổng đông", "tru_cong", [84, 98, 1, 1]),
    { ten: "Trận hộ thành", v: "tran", o: [59.875, 90.6, 8.25, 8.25], dat: true },
    { ten: "Sàn thuỷ tạ", v: "san", o: [74, 82, 7, 2], p: { n: 7, m: 2, bac: true }, dat: true },
    {
      ten: "Trấn thủ điện",
      v: "nha",
      o: [58, 80, 9, 4],
      p: { rong: 9, tang: 2, lon: true, den: true, hat: 2 },
      chan: [[58, 80, 9, 4]],
    },
    vat("Linh thú", "linh_thu", [59, 84, 1, 1]),
    vat("Linh thú", "linh_thu", [68, 84, 1, 1], { lat: true }),
    // phố điện
    nha("Nhà quan", 46, 84, 5, { bep: -1, dan: true, hat: 5 }),
    nha("Đạo quán", 52, 84, 5, { dau: "dan", hat: 8 }),
    nha("Thuỷ tạ", 77, 82, 4, { tang: 2, hat: 4, den: true }),
    // phố chính
    nha("Lò rèn hoàng gia", 46, 94, 4, { bep: -1, dan: true, dau: "bua", hat: 9 }),
    nha("Binh khí các", 52, 94, 4, { dan: true, dau: "kiem", hat: 6, tang: 2 }),
    nha("Lầu đấu giá", 74, 94, 7, { dau: "bao", tang: 3, lon: true, den: true, hat: 3 }),
    // phố nam
    nha("Nhà dân", 46, 101, 4, { bep: 1, dan: true, hat: 7 }),
    nha("Tiệm đèn đỏ", 51, 101, 4, { dan: true, dau: "den", den: true, hat: 1 }),
    nha("Văn các", 73, 101, 4, { dau: "so", hat: 4 }),
    nha("Nhà dân", 78, 101, 5, { bep: 1, dan: true, hat: 2 }),
    vat("Giếng", "gieng", [70, 91, 2, 1]),
  ],
  do: [
    ["den_long", 60.4, 88.4],
    ["den_long", 67.6, 88.4, true],
    ["den_long", 60.4, 91.8],
    ["den_long", 67.6, 91.8, true],
    ["day_den", 51.5, 89],
    ["da_mai", 58.2, 94.4],
    ["ban_so", 78.4, 102.9],
    ["lo_ren", 51, 94.2],
    ["co_phuon", 69.6, 88.6, true],
    ["co_phuon", 73.4, 94.2],
  ],
  cay: [
    ["*", 47, 88],
    ["*", 50, 89],
    ["*", 55, 89],
    ["*", 73, 90],
    ["*", 82, 91],
    ["*", 82, 88],
    ["*", 46, 80],
    ["*", 56, 80],
    ["*", 48, 79],
    ["*", 72, 100],
    ["*", 56, 101],
  ],
  npc: {
    do_uy_uy_van: [60.4, 106.6],
    dam_ba: [53, 102],
    co_tan: [58.6, 95.4],
    dao_co_do_tin: [54.5, 85],
    phong_chu: [76, 102],
    tho_ren_uy_van: [48, 95],
  },
};

/** Nhà của vùng `rong` x 3 ô, chân ở hàng `yChan`: nhà đá, lều lính (3 hoặc 4 ô) hay soái phủ. */
const trai = (
  ten: string,
  x: number,
  yChan: number,
  rong: number,
  p = {},
  v: string = "nha_vung",
): Cong => ({ ...nha(ten, x, yChan, rong, p), v });

/** Tuyết Đao Quan: ải quan tựa vách đá phía tây, giữ nguyên ao băng và khối đá có tượng sói (kỳ cảnh KC-06). */
export const LANG_HOANG: BoCuc = {
  map: "lang_hoang",
  kieu: "lang_hoang",
  vung: [
    [44, 72, 37, 22],
    [48, 94, 33, 4],
    [57, 98, 24, 6],
    [61, 104, 7, 3], // sân trước cổng nam, nối ra cổng dịch chuyển
  ],
  nen: [
    // dọn cây trong ải, chừa ao (cột 53-59) và khối đá tượng sói (cột 67-72)
    [T.Grass, [44, 72, 37, 7]],
    [T.Grass, [44, 79, 9, 15]],
    [T.Grass, [60, 79, 8, 10]],
    [T.Grass, [65, 79, 16, 3]],
    [T.Grass, [73, 82, 8, 12]],
    [T.Grass, [53, 89, 14, 5]],
    [T.Grass, [67, 92, 6, 2]],
    [T.Grass, [70, 89, 3, 3]],
    [T.Grass, [48, 94, 33, 4]],
    [T.Grass, [57, 98, 24, 6]],
    [T.Grass, [60, 104, 9, 3]],
    [T.Rock, [67, 85, 1, 2]], // chân tượng sói: vẫn phải chặn
    // đường nối ra ngoài: bắc, tây, đông
    [T.Dirt, [62, 69, 8, 3]],
    [T.Dirt, [38, 97, 10, 3]],
    [T.Dirt, [44, 95, 4, 5]],
    [T.Dirt, [81, 94, 5, 3]],
    // đại lộ, phố ngang, sân ải
    [T.Stone, [62, 72, 5, 35]],
    [T.Stone, [48, 95, 15, 3]],
    [T.Stone, [66, 94, 15, 3]],
    [T.Stone, [58, 93, 14, 10]],
    // lối trong trại
    [T.Dirt, [45, 77, 35, 3]],
    [T.Dirt, [51, 80, 1, 1]],
    [T.Dirt, [72, 100, 8, 2]],
  ],
  duong: [
    [62, 72, 5, 35],
    [48, 95, 15, 3],
    [66, 94, 15, 3],
    [58, 95, 14, 6],
    [45, 77, 35, 3],
  ],
  cua: [
    [62, 72, 5, 1],
    [61, 104, 7, 3],
    [48, 95, 1, 3],
    [80, 94, 1, 3],
  ],
  nha: [
    // lầu chỉ ở cổng bắc: cổng nam mà cao thì che điểm hồi sinh giữa sân ải
    vat("Bắc quan", "cong", [61, 72, 7, 1], { rong: 5, lau: true }, [
      [61, 72, 1, 1],
      [67, 72, 1, 1],
    ]),
    vat("Nam quan", "cong", [61, 103, 7, 1], { rong: 5 }, [
      [61, 103, 1, 1],
      [67, 103, 1, 1],
    ]),
    tuong(44, 72, 17),
    tuong(68, 72, 13),
    tuong(57, 103, 4),
    tuong(68, 103, 13),
    tuong(44, 93, 4),
    tuongDoc(44, 73, 20),
    tuongDoc(80, 73, 21),
    tuongDoc(80, 97, 6),
    tuongDoc(57, 102, 1),
    tuongDoc(48, 93, 2),
    trai("Vọng lâu tây", 45, 76, 3, { chuong: true, hat: 2 }, "vong_lau_ai"),
    trai("Vọng lâu đông", 77, 76, 3, { chuong: false, hat: 5 }, "vong_lau_ai"),
    // trại lính phía bắc
    trai("Lều lính", 50, 76, 4, { hat: 3, mau: "lam" }, "leu"),
    trai("Lều lính", 56, 76, 4, { hat: 6, mo: false }, "leu"),
    trai("Kho lương", 69, 76, 5, { hat: 8 }),
    { ten: "Võ trường", v: "san_dai", o: [45, 81, 8, 6], p: { n: 8, m: 6 }, dat: true },
    // trại nhỏ ở góc đông
    trai("Lều lính", 73, 84, 3, { hat: 1, mau: "xam" }, "leu"),
    trai("Lều lính", 77, 84, 3, { hat: 2 }, "leu"),
    trai("Nhà quân y", 46, 91, 4, { hat: 7 }),
    // quanh sân ải
    trai("Quán trọ Gió Bấc", 52, 94, 5, { hat: 4 }),
    trai("Soái phủ", 72, 93, 7, {}, "phu"),
    trai("Lò rèn", 74, 100, 5, { hat: 9 }),
  ],
  do: [
    ["den_long", 61.4, 92.8],
    ["den_long", 67.6, 92.8, true],
    ["ban_co", 69.9, 94.8],
    ["bia_ban", 46.9, 82.4],
    ["bia_ban", 49, 82.4],
    ["bia_ban", 51.1, 82.4],
    ["hoa_dan", 49.6, 94.7],
    ["hoa_dan", 79.2, 97.7],
    ["sap_da", 59.6, 99.6],
    ["lo_ren", 72.8, 100],
    ["co_phuon", 60.6, 94.2],
    ["co_phuon", 71.6, 93.4, true],
  ],
  cay: [
    ["*", 60, 82],
    ["*", 60, 90],
    ["*", 52, 80],
    ["*", 51, 88],
    ["*", 66, 82],
    ["*", 79, 88],
    ["*", 58, 91],
  ],
  npc: {
    quan_uy_tuyet_dao: [75.5, 94.2],
    do_thap_tam_nuong: [54.5, 94.8],
    lai_buon_tuyet_dao: [59.8, 100.4],
    tho_ren_tuyet_dao: [74.6, 100.6],
    doan_moc_thu: [69.4, 96.3],
    lac_thanh_son: [69.6, 99.4],
    an_gia_suong_canh: [59.5, 85.6],
  },
};

/** Cầu ván bắc trên nước, đi được. */
const cauVan = (x: number, y: number, n: number, m: number, doc = false): Cong => ({
  ten: "Cầu ván",
  v: "cau_van",
  o: [x, y, n, m],
  p: { n, m, doc },
  dat: true,
});
const thuyen = (ten: string, x: number, y: number, rong: number): Cong => ({
  ten,
  v: "thuyen_quan",
  o: [x, y, rong, 1],
  p: { rong },
  chan: [[x, y, rong, 1]],
});

/** Triều Khư, bến Vong Xuyên: vịnh nước mở về phía tây, cầu ván nối đường tây vào bến, nhà sàn hai bên, thuyền neo làm quán. */
export const TRIEU_KHU: BoCuc = {
  map: "trieu_khu",
  kieu: "trieu_khu",
  vung: [
    [46, 88, 12, 16],
    [58, 86, 20, 18],
    [60, 104, 7, 3], // sân trước cổng nam, nối ra cổng dịch chuyển
  ],
  nen: [
    [T.Grass, [58, 87, 20, 17]],
    [T.Grass, [58, 86, 11, 1]],
    [T.Grass, [60, 104, 7, 3]],
    // vịnh, thông xuống hồ tây nam
    [T.Water, [46, 88, 12, 16]],
    [T.Water, [42, 100, 4, 4]],
    [T.Water, [44, 90, 2, 5]],
    [T.Water, [45, 104, 8, 2]],
    [T.Sand, [58, 88, 2, 15]],
    // đường nối ra ngoài
    [T.Dirt, [42, 96, 4, 3]],
    [T.Dirt, [62, 82, 6, 4]],
    [T.Dirt, [78, 94, 2, 5]],
    // đường bắc nam, phố đông, sân bến
    [T.Stone, [62, 86, 5, 7]],
    [T.Stone, [61, 100, 5, 7]],
    [T.Stone, [66, 94, 12, 3]],
    [T.Stone, [60, 92, 10, 10]],
    [T.Dirt, [67, 90, 10, 1]],
    [T.Dirt, [70, 100, 7, 2]],
  ],
  duong: [
    [62, 86, 5, 7],
    [61, 98, 5, 9],
    [66, 94, 12, 3],
    [60, 92, 10, 10],
    [46, 96, 12, 3],
    [52, 99, 3, 4],
  ],
  cua: [
    [62, 86, 5, 1],
    [60, 104, 7, 3],
    [46, 96, 1, 3],
    [77, 94, 1, 3],
  ],
  nha: [
    vat("Cổng bắc", "cong", [61, 86, 7, 1], { rong: 5 }, [
      [61, 86, 1, 1],
      [67, 86, 1, 1],
    ]),
    vat("Cổng nam", "cong", [60, 103, 7, 1], { rong: 5 }, [
      [60, 103, 1, 1],
      [66, 103, 1, 1],
    ]),
    tuong(58, 86, 3),
    tuong(68, 86, 1),
    tuong(58, 103, 2),
    tuong(67, 103, 11),
    tuongDoc(58, 87, 1),
    tuongDoc(77, 87, 7),
    tuongDoc(77, 97, 6),
    // trên vịnh: cầu ván, nhà sàn, thuyền
    cauVan(46, 96, 12, 3),
    cauVan(52, 99, 3, 4, true),
    trai("Nhà chài", 47, 96, 4, { do: "luoi", hat: 2 }),
    trai("Nhà chài", 52, 96, 5, { hat: 4 }),
    thuyen("Thuyền rượu", 47, 101, 5),
    thuyen("Thuyền chài", 49, 90, 4),
    // trên bờ
    trai("Nhà Lão Đò", 58, 91, 3, { hat: 3 }),
    trai("Nhà kho bến", 69, 90, 4, { do: "luoi", hat: 6 }),
    trai("Lò rèn bến", 72, 94, 4, { hat: 8 }),
    trai("Quán trọ Triều Lên", 71, 100, 5, { hat: 5 }),
  ],
  do: [
    ["den_bien", 60.4, 94.2],
    ["den_bien", 68.6, 93.4],
    ["gia_ca", 58.6, 101.2],
    ["lo_ren", 71, 94],
    ["den_chai", 57.4, 96.5],
    ["den_chai", 52.4, 102.6, true],
    ["den_chai", 69.4, 100.6, true],
  ],
  cay: [
    ["*", 60, 88],
    ["*", 68, 88],
    ["*", 75, 88],
    ["*", 68, 101],
    ["*", 76, 98],
  ],
  npc: {
    lao_do: [53.8, 101.6],
    ong_chai_trieu_khu: [49.4, 97],
    minh_do: [62, 92.6],
    nguoi_giu_den_ben: [61.8, 95.4],
    quy_tram: [67.8, 97.8],
    tho_ren_ben_vong_xuyen: [73.6, 94.8],
    an_gia_binh_tro: [75.6, 101.4],
  },
};
/** U Hồn Điện, Vọng Quan: quỷ thị họp đêm dưới chân hai hồ có tháp hồn. Rào cọc xương quây hình thoi khuyết góc, lều quầy chụm quanh sân bia. */
export const U_HON_DIEN: BoCuc = {
  map: "u_hon_dien",
  kieu: "u_hon_dien",
  vung: [
    [56, 89, 20, 3],
    [50, 92, 31, 9],
    [56, 101, 20, 3],
    [60, 104, 7, 3], // sân trước cổng nam, nối ra cổng dịch chuyển
  ],
  nen: [
    [T.Grass, [56, 89, 20, 3]],
    [T.Grass, [50, 92, 31, 9]],
    [T.Grass, [56, 101, 20, 3]],
    [T.Grass, [60, 104, 7, 3]],
    // đường nối ra ngoài
    [T.Dirt, [63, 88, 4, 1]],
    [T.Dirt, [46, 96, 4, 4]],
    [T.Dirt, [81, 96, 4, 3]],
    // đường bắc nam, phố ngang, sân bia
    [T.Stone, [63, 89, 5, 5]],
    [T.Stone, [61, 100, 5, 7]],
    [T.Stone, [59, 93, 12, 8]],
    [T.Dirt, [50, 96, 9, 3]],
    [T.Dirt, [71, 96, 10, 3]],
    // lối trước quầy
    [T.Dirt, [57, 102, 3, 1]],
    [T.Dirt, [66, 102, 9, 1]],
    [T.Dirt, [69, 93, 6, 1]],
  ],
  duong: [
    [63, 89, 5, 5],
    [61, 98, 5, 9],
    [50, 96, 31, 3],
  ],
  cua: [
    [63, 89, 5, 1],
    [60, 104, 7, 3],
    [50, 96, 1, 3],
    [80, 96, 1, 3],
  ],
  nha: [
    vat("Cổng bắc", "cong", [62, 89, 7, 1], { rong: 5 }, [
      [62, 89, 1, 1],
      [68, 89, 1, 1],
    ]),
    vat("Cổng nam", "cong", [60, 103, 7, 1], { rong: 5 }, [
      [60, 103, 1, 1],
      [66, 103, 1, 1],
    ]),
    tuong(56, 89, 6),
    tuong(69, 89, 7),
    tuongDoc(56, 90, 2),
    tuongDoc(75, 90, 2),
    tuong(50, 92, 6),
    tuong(76, 92, 5),
    tuongDoc(50, 93, 3),
    tuongDoc(80, 93, 3),
    tuongDoc(50, 99, 1),
    tuongDoc(80, 99, 1),
    tuong(50, 100, 6),
    tuong(76, 100, 5),
    tuongDoc(56, 101, 2),
    tuongDoc(75, 101, 2),
    tuong(56, 103, 4),
    tuong(67, 103, 9),
    // quầy quỷ thị
    trai("Quầy mặt nạ", 57, 93, 4, { mau: "tim", hang: "mat_na", hat: 2 }),
    trai("Lều rèn Vọng Quan", 69, 93, 4, { mau: "huyet", hang: "lo", hat: 5 }),
    trai("Quầy tin đêm", 51, 96, 4, { mau: "cham", hang: "sach", hat: 3 }),
    trai("Quầy Mạc Thanh", 76, 96, 4, { mau: "tim", hang: "lo", hat: 7 }),
    trai("Lều thợ mộ", 57, 102, 3, { mau: "cham", hang: "lo", hat: 4 }),
    trai("Quầy bùa", 68, 102, 4, { mau: "huyet", hang: "sach", hat: 6 }),
    trai("Lều ngủ trọ", 72, 102, 3, { mau: "tim", hang: "mat_na", hat: 8 }),
  ],
  do: [
    ["bia", 61.4, 96.4],
    ["lo_ren", 74, 94.2],
    ["co_phuon", 61.9, 92.8],
    ["co_phuon", 68.6, 92.8, true],
    ["chum_nuoc", 55.8, 96],
    ["hoa_dan", 51.7, 99.4],
    ["hoa_dan", 79.3, 99.4],
  ],
  cay: [
    ["*", 55, 99],
    ["*", 76, 99],
  ],
  npc: {
    quan_uy_vong_quan: [66.8, 91.8],
    tho_ren_vong_quan: [71.4, 94.5],
    thu_bia_hat: [63.2, 96.2],
    lai_buon_vong_quan: [76.6, 96.8],
    bang_that: [53, 97],
    tho_mo_ho_tam_chi: [54.6, 98.6],
    an_gia_thanh_xa: [78.3, 98.7],
    an_gia_tam_thuy: [67.4, 97.4],
  },
};
/** Kiếm Trạch, Tiểu Phong Quan: tường kiếm gãy quây ba mặt, hồ tây nam chặn góc; kiếm đường và sân luyện phía tây, lư xá và kiếm lư phía đông. */
export const KIEM_TRACH: BoCuc = {
  map: "kiem_trach",
  kieu: "kiem_trach",
  vung: [
    [49, 83, 32, 18],
    [60, 101, 21, 3],
    [61, 104, 7, 3], // sân trước cổng nam, nối ra cổng dịch chuyển
  ],
  nen: [
    [T.Grass, [49, 83, 32, 18]],
    [T.Grass, [60, 101, 21, 3]],
    [T.Grass, [61, 104, 7, 3]],
    // đường nối ra ngoài
    [T.Dirt, [61, 80, 5, 3]],
    [T.Dirt, [45, 95, 4, 3]],
    [T.Dirt, [81, 96, 4, 3]],
    [T.Grass, [81, 95, 2, 1]], // cây sát mép đường ở cửa đông
    // đường bắc nam, phố ngang, quảng trường
    [T.Stone, [61, 83, 5, 11]],
    [T.Stone, [62, 100, 5, 7]],
    [T.Stone, [59, 93, 12, 9]],
    [T.Stone, [49, 95, 11, 3]],
    [T.Stone, [70, 96, 11, 3]],
    // lối trước nhà
    [T.Dirt, [67, 88, 13, 1]],
    [T.Dirt, [65, 102, 15, 1]],
  ],
  duong: [
    [61, 83, 5, 11],
    [62, 98, 5, 9],
    [49, 95, 12, 3],
    [66, 96, 15, 3],
  ],
  cua: [
    [61, 83, 5, 1],
    [61, 104, 7, 3],
    [49, 95, 1, 3],
    [80, 96, 1, 3],
  ],
  nha: [
    vat("Cổng bắc", "cong", [60, 83, 7, 1], { rong: 5 }, [
      [60, 83, 1, 1],
      [66, 83, 1, 1],
    ]),
    vat("Cổng nam", "cong", [61, 103, 7, 1], { rong: 5 }, [
      [61, 103, 1, 1],
      [67, 103, 1, 1],
    ]),
    tuong(49, 83, 11),
    tuong(67, 83, 14),
    tuongDoc(49, 84, 11),
    tuongDoc(80, 84, 12),
    tuongDoc(49, 98, 2),
    tuongDoc(80, 99, 4),
    tuong(49, 100, 11),
    tuongDoc(60, 100, 3),
    tuong(60, 103, 1),
    tuong(68, 103, 13),
    // tây: kiếm đường, sân luyện
    trai("Kiếm đường", 51, 91, 7, {}, "kiem_duong"),
    { ten: "Sân luyện kiếm", v: "san_dai", o: [51, 91, 7, 3], p: { n: 7, m: 3 }, dat: true },
    // đông: lư xá, đình bia, kiếm lư
    trai("Lư xá", 68, 88, 5, { hat: 2 }),
    trai("Lư xá", 74, 88, 5, { hat: 5 }),
    trai("Đình bia", 68, 94, 3, {}, "dinh_bia"),
    trai("Kiếm lư", 73, 95, 5, {}, "kiem_lu"),
    trai("Khách xá", 69, 102, 5, { hat: 8 }),
    trai("Kho kiếm", 75, 102, 4, { hat: 3 }),
  ],
  do: [
    ["den_long", 60.3, 93.4],
    ["den_long", 66.8, 90, true],
    ["co_phuon", 50.4, 94.6],
    ["co_phuon", 58.8, 94.4, true],
    ["trong_tran", 52.8, 99],
    ["gia_kiem", 76.5, 90.7],
  ],
  cay: [
    ["*", 50, 86],
    ["*", 59, 86],
    ["*", 73, 91],
    ["*", 59, 90],
    ["*", 55, 99],
    ["*", 79, 100],
  ],
  npc: {
    quan_thu_tieu_phong: [54.5, 92.6],
    kiem_nhan_gia: [57.8, 98.2],
    sa_di_giu_bia: [67.2, 94.4],
    doi_truong_tuan_tieu_phong: [61, 95.4],
    tho_ren_tieu_phong_quan: [75.6, 96.2],
  },
};
/** Thiên Môn Hạ: bến dưới chân cổng trời; hồ băng phía đông làm ranh, một trục bắc nam từ cổng trời xuống cổng dịch chuyển. */
export const THIEN_MON_HA: BoCuc = {
  map: "thien_mon_ha",
  kieu: "thien_mon_ha",
  vung: [
    [49, 83, 30, 11],
    [49, 94, 22, 10],
    [61, 104, 7, 3], // sân trước cổng nam, nối ra cổng dịch chuyển
  ],
  nen: [
    [T.Grass, [49, 83, 30, 11]],
    [T.Grass, [49, 94, 19, 10]],
    [T.Grass, [68, 95, 2, 7]],
    [T.Grass, [61, 104, 7, 3]],
    // hồ ăn sát chân nhà đò
    [T.Water, [70, 94, 9, 1]],
    // đường nối ra ngoài; đường đông là dải đất giữa hồ
    [T.Dirt, [62, 80, 5, 3]],
    [T.Dirt, [45, 95, 4, 3]],
    [T.Dirt, [70, 97, 10, 3]],
    // trục bắc nam, phố tây, quảng trường
    [T.Stone, [62, 83, 5, 11]],
    [T.Stone, [58, 93, 12, 9]],
    [T.Stone, [62, 100, 5, 7]],
    [T.Stone, [49, 95, 10, 3]],
    // lối trước nhà
    [T.Dirt, [67, 88, 11, 1]],
    [T.Dirt, [67, 93, 11, 1]],
    [T.Dirt, [50, 101, 12, 2]],
  ],
  duong: [
    [62, 83, 5, 11],
    [62, 98, 5, 9],
    [49, 95, 13, 3],
    [66, 97, 5, 3],
  ],
  cua: [
    [62, 83, 5, 1],
    [61, 104, 7, 3],
    [49, 95, 1, 3],
    [70, 97, 1, 3],
  ],
  nha: [
    vat("Cổng trời", "cong_troi", [61, 83, 7, 1], { rong: 5 }, [
      [61, 83, 1, 1],
      [67, 83, 1, 1],
    ]),
    vat("Cổng nam", "cong", [61, 103, 7, 1], { rong: 5 }, [
      [61, 103, 1, 1],
      [67, 103, 1, 1],
    ]),
    tuong(49, 83, 12),
    tuong(68, 83, 11),
    tuongDoc(49, 84, 11),
    tuongDoc(78, 84, 10),
    tuongDoc(49, 98, 5),
    tuong(49, 103, 12),
    // tây: vân các và sân trước
    trai("Vân các", 51, 91, 7, {}, "van_cac"),
    { ten: "Sân vân các", v: "san_dai", o: [51, 91, 7, 3], p: { n: 7, m: 3 }, dat: true },
    // đông: hai nhà băng, nhà đò sát hồ
    trai("Khách điếm", 68, 88, 5, { hat: 2 }),
    trai("Nhà dân", 74, 88, 4, { hat: 5 }),
    trai("Nhà đò", 73, 93, 4, {}, "nha_do"),
    // nam: đình băng, cạnh lò rèn ngoài trời
    trai("Đình băng", 57, 101, 3, {}, "dinh_bang"),
  ],
  do: [
    ["den_long", 61.4, 92.6],
    ["den_long", 67.6, 92.6, true],
    ["co_phuon", 50.6, 94.6],
    ["co_phuon", 58.6, 94.4, true],
    ["lo_ren", 52.4, 100.8],
    ["thuyen", 70.4, 92.8],
    ["hoa_dan", 68.8, 96],
  ],
  cay: [
    ["*", 50, 86],
    ["*", 59, 86],
    ["*", 59, 90],
    ["*", 50, 101],
  ],
  npc: {
    phong_chu_tam_thien: [54.5, 92.6],
    ninh_tam_sinh: [60, 95],
    lao_do_ben_cuoi: [75, 93.5],
    tho_ren_ben_cuoi: [54.8, 101],
    nguoi_dem_nam: [68.6, 100.4],
  },
};
export const BO_CUC = [
  LAC_HA,
  UY_VAN,
  LANG_HOANG,
  TRIEU_KHU,
  U_HON_DIEN,
  KIEM_TRACH,
  THIEN_MON_HA,
  ...NAM_TRAM,
] as const;

/** Mảnh bắc trên nước mà người đi được. */
export const BAC_NUOC: readonly string[] = ["cau", "san", "cau_van"];
export const trong = ([x, y, w, h]: Hop, a: number, b: number) =>
  a >= x && a < x + w && b >= y && b < y + h;

/** Ô nền sau khi đổi bố cục (bản sao, không đụng bản đồ thật). */
export function nenMoi(bc: BoCuc, map: GameMap = getMap(bc.map)!): Uint8Array {
  const o = Uint8Array.from(map.tiles);
  for (const [t, [x, y, w, h]] of bc.nen)
    for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) o[b * map.def.w + a] = t;
  return o;
}
