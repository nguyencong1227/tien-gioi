// Vô Nhai Uyên (tháp 40 tầng, QUYET_DINH_M3 mục 83, `docs/THIET_KE_VO_NHAI_UYEN.md`): bảng tầng, hàm dựng tầng THUẦN, tiến độ theo chân linh.
//
// Tệp này CHỈ giữ hằng, kiểu, bảng và hàm thuần; KHÔNG import `game` / `quests` / `items` / `realms`: `reincarnation` import tệp này để làm sạch
// `Soul.tower`, mà `realms` lại import `reincarnation` (nhập chéo sẽ thành vòng, cùng lý do như `cosmetics.ts`). Phần cần tra quái / vật phẩm / ngày
// (`towerViolations`, `towerRewardsLeft`, `towerRecordWin`) ở `tower-rules.ts`; tin nhắn ở `tower-msg.ts`.
//
// Mô hình (mục 3 của thiết kế): 40 tầng = 8 đoạn x 5 tầng. Hệ của đoạn đi vòng kim, mộc, thuỷ, hoả, thổ. Năm tầng của đoạn: 2 lâu la, 2 tinh anh, 1 trùm.
// Tầng KHÔNG khai báo tay 40 dòng: `towerFloorOf(n)` dựng từ `TOWER_PLAN` (số lượng) + `TOWER_POOLS` (quái, DỮ LIỆU của Dev D) + `TOWER_FLOOR_NAMES`.
// Thêm tầng (vd 41-80) sau này là thêm bảng, không đổi mã.

/** Số tầng của tháp. */
export const TOWER_FLOORS = 40;
/** Số tầng một đoạn (hệ đổi theo đoạn). */
export const TOWER_SEGMENT_FLOORS = 5;
/** Mỗi nhân vật được tính thưởng (Linh thạch + đồ) tối đa chừng này tầng mỗi ngày (`dayKey` giờ Việt Nam); tầng thứ 11 trở đi vẫn chơi được, không thưởng. */
export const TOWER_DAILY_FLOORS = 10;
/** Một lần mở tối đa chừng này tầng liên tiếp (chống phiên vô tận). */
export const TOWER_FLOORS_PER_RUN = 10;
/** Sau khi thắng tầng, mở chừng này (ms) để nhặt đồ rồi đội chọn lên tầng kế hoặc rời. */
export const TOWER_LOOT_MS = 30_000;
/** Vừa thua một tầng thì chờ chừng này (ms) mới vào lại được. */
export const TOWER_RETRY_MS = 60_000;
/** Số quái đồng thời tối đa của MỘT tầng (giữ ngân sách tick < 10 ms, `perf.test.ts`). */
export const TOWER_MAX_MONSTERS = 30;
/** Cỡ đội: tháp mở cho cả người đi một mình (khác Linh Hư Bí Cảnh 2-4). */
export const TOWER_PARTY_MIN = 1;
export const TOWER_PARTY_MAX = 4;
/** Cảnh giới tối thiểu để vào (chỉ số `REALMS`, 4 = Nguyên Anh); máy chủ đổi sang bậc tu bằng `stepOf(TOWER_MIN_REALM, 0)`. */
export const TOWER_MIN_REALM = 4;
/** Tầng có danh hiệu mốc CHÍNH (E thêm vào `TITLES` ở lát T4); mốc phụ 4 / 16 / 32 (danh hiệu `vn4/16/32`) ở `ACHIEVEMENTS` (`social.ts`). */
export const TOWER_MILESTONES: readonly number[] = [10, 20, 30, 40];
/**
 * Số mục tối thiểu mỗi ô **KHÔNG-phải-trùm** của `TOWER_POOLS` (`towerViolations`, áp cho `lau_la` / `tinh_anh`): đủ để vòng xoay `(n + k) % độ dài ô`
 * cho các tầng cùng vai trong một đoạn không lặp y hệt. Ô `trum` KHÔNG bị áp (miễn): trùm đoạn chỉ xuất hiện ĐÚNG MỘT tầng (tầng 5, 10, ..., 40; xoay
 * `(n + 0) % độ dài` luôn ra cùng một con) nên MỘT trùm là đủ — bắt `trum` >= 3 sẽ buộc mỗi ô trùm có 3 boss cùng bậc, mà Nguyên Anh (dải `thap`) HIỆN CHỈ
 * CÓ 1 boss (`thien_han_vuong`), KHÔNG thể (xem thân PR #2054 + `docs/QUAI_YEU_TOC_DE_XUAT.md`: A thêm quái Nguyên Anh — đặc biệt hệ hoả và trùm — đợt sau).
 * Bảng MẪU của A (T1) chỉ cần 1; D (lát T3) điền >= 3 cho ô không-trùm rồi nâng từ 1 lên 3.
 */
export const TOWER_POOL_MIN = 3;

/**
 * NPC Thủ Môn Vô Nhai: id trong `NPCS` mà người chơi đứng gần (`NPC_RANGE`) mới được `towerEnter` (như Thủ Môn Bí Cảnh). DỮ LIỆU của E (lát T4, #2055):
 * NPC `vo_nhai` (Diêu Không) ở Lạc Hà Trấn, giới thiệu tháp 40 tầng; bộ kiểm `towerNpcProblems` canh id có thật và không trùng.
 */
export const TOWER_NPCS: readonly string[] = ["vo_nhai"];

/** Hệ của đoạn, theo thứ tự vòng. */
export const TOWER_ELEMENTS = ["kim", "moc", "thuy", "hoa", "tho"] as const;
export type TowerElement = (typeof TOWER_ELEMENTS)[number];

/** Dải: nửa dưới (tầng 1-20) quái Nguyên Anh, nửa trên (tầng 21-40) quái Hóa Thần. */
export const TOWER_BANDS = ["thap", "cao"] as const;
export type TowerBand = (typeof TOWER_BANDS)[number];
/** Cảnh giới (`MONSTER_REALM`) của quái trong từng dải: 4 Nguyên Anh, 5 Hóa Thần. */
export const TOWER_BAND_REALM: Readonly<Record<TowerBand, number>> = { thap: 4, cao: 5 };
/** Tầng cuối của mỗi dải (dải `cao` chạy tới `TOWER_FLOORS`). */
export const TOWER_BAND_LAST_FLOOR: Readonly<Record<TowerBand, number>> = {
  thap: 20,
  cao: TOWER_FLOORS,
};

/** Vai của quái trong một tầng; cũng là LOẠI tầng (tầng lâu la đòi dọn bầy, tầng tinh anh đòi hạ tinh anh, tầng trùm đòi hạ trùm). */
export const TOWER_ROLES = ["lau_la", "tinh_anh", "trum"] as const;
export type TowerRole = (typeof TOWER_ROLES)[number];
export type TowerKind = TowerRole;

export const TOWER_ROLE_NAMES: Readonly<Record<TowerRole, string>> = {
  lau_la: "Lâu la",
  tinh_anh: "Tinh anh",
  trum: "Trùm đoạn",
};

/** Một mục của kế hoạch tầng: `role` quái, `count` con. */
export interface TowerPlanEntry {
  readonly role: TowerRole;
  readonly count: number;
}

/**
 * Kế hoạch năm tầng của một đoạn (chỉ số 0 = tầng 1 của đoạn). Mục ĐẦU của mỗi tầng là loại tầng (`kind`) và cũng là mục tiêu phải hạ hết
 * (`goalCount` = số con của mục đó). Tổng quái mỗi tầng <= `TOWER_MAX_MONSTERS` (`towerViolations` kiểm).
 */
export const TOWER_PLAN: readonly (readonly TowerPlanEntry[])[] = [
  [{ role: "lau_la", count: 8 }],
  [{ role: "lau_la", count: 12 }],
  [
    { role: "tinh_anh", count: 3 },
    { role: "lau_la", count: 6 },
  ],
  [
    { role: "tinh_anh", count: 4 },
    { role: "lau_la", count: 6 },
  ],
  [
    { role: "trum", count: 1 },
    { role: "tinh_anh", count: 4 },
  ],
];

/** Hạn của một tầng (ms) theo loại: lâu la / tinh anh 5 phút, trùm 8 phút. */
export const TOWER_FLOOR_TIME_MS: Readonly<Record<TowerKind, number>> = {
  lau_la: 5 * 60_000,
  tinh_anh: 5 * 60_000,
  trum: 8 * 60_000,
};

/**
 * Tên 40 tầng, nguyên văn từ nguồn Vạn Kiếp Tu Tiên (`/content/world/vo_nhai_uyen.yaml`, `ten_tang`, bản Việt; `docs/NGUON_NOI_DUNG.md` mục 3).
 * Chỉ số 0 = tầng 1.
 */
export const TOWER_FLOOR_NAMES: readonly string[] = [
  "Trung Châu Di Hồn",
  "Phế Đô Thủ Tướng",
  "Trầm Hải Cô Hồn",
  "Thiên Cung Thủ Môn",
  "Cửu Tiêu Bại Tướng",
  "Vạn Cổ Tù Hồn",
  "Lạc Khư Cựu Chủ",
  "Đoạn Kiếp Tàn Hồn",
  "Chấp Niệm Bất Diệt",
  "Tử Hải Vương Giả",
  "U Uyên Thủ Lộ",
  "Vô Chủ Trấn Linh",
  "Cố Quốc Hộ Linh",
  "Lôi Kiếp Dư Hồn",
  "Huyết Chiến Tàn Phách",
  "Thiên Trụ Thủ Vệ",
  "Thất Ức Cổ Hồn",
  "Thiên Niên Oán Niệm",
  "Đại Uyên Thủ Mộ",
  "Hắc Triều Cự Phách",
  "Tiên Khư Di Thần",
  "Cửu U Tù Giả",
  "Bích Hải Trầm Vương",
  "Cổ Chiến Tàn Hồn",
  "Vô Danh Cường Giả",
  "Thất Hồn Lạc Phách",
  "Trấn Uyên Thủ Tướng",
  "Tứ Hải Bá Chủ",
  "Diệt Môn Dư Hận",
  "Nghịch Thiên Bại Giả",
  "Thượng Cổ Cuồng Hồn",
  "Băng Phong Cổ Hồn",
  "Thọ Tận Cô Hồn",
  "Phi Thăng Bại Hồn",
  "Đọa Tiên Tàn Niệm",
  "Thiên Phạt Dư Hồn",
  "Hoàng Tuyền Quá Khách",
  "Thần Triều Cựu Thần",
  "Vong Quốc Hộ Pháp",
  "Thâm Uyên Lãnh Chủ",
];

// ---------- Bảng quái (DỮ LIỆU của Dev D, lát T3) ----------

/** Quái theo dải x hệ x vai: id `MonsterKind` CÓ SẴN (không bịa quái mới). */
export type TowerPools = Readonly<
  Record<TowerBand, Readonly<Record<TowerElement, Readonly<Record<TowerRole, readonly string[]>>>>>
>;

/** `TowerPools` nhìn như dữ liệu chưa tin (thiếu khoá được): để `towerFloorOf` đọc mà không ném. */
type LoosePools = Partial<
  Record<string, Partial<Record<string, Partial<Record<string, readonly string[]>>>>>
>;

/**
 * Bảng quái THẬT (lát T3, #2054). Quy tắc: đúng bậc của dải (`TOWER_BAND_REALM`, `MONSTER_REALM`), `trum` là quái `boss`, không dùng quái chỉ-triệu-hồi
 * (`SUMMON_ONLY_KINDS`); ưu tiên cùng hệ với đoạn (quái thật của hệ đứng đầu ô để vòng xoay `(n + k)` ra nó trước). **Hệ THIẾU quái ở bậc đó thì mượn hệ
 * gần nhất** (ô ghi `// mượn`); mọi ô KHÔNG-trùm đủ >= `TOWER_POOL_MIN` (3). Mỗi ô `trum` chỉ được dùng ĐÚNG MỘT tầng (trùm đoạn ở tầng 5, 10, ..., 40; xoay
 * `(n + 0) % độ dài` luôn ra cùng một con) nên ô trum KHÔNG bị bắt >= 3 (xem chú thích `TOWER_POOL_MIN`).
 *
 * THIẾU HỤT (báo A thêm quái đợt sau, `docs/QUAI_YEU_TOC_DE_XUAT.md`):
 * - **Nguyên Anh (dải `thap`) chỉ có 5 quái**: phong_nha(kim) · doc_tuoc(moc) · cot_tuong(tho) · han_lang(thuy) + 1 trùm thien_han_vuong(thuy). KHÔNG có hệ hoả;
 *   chỉ 1 trùm → mọi ô lâu-la/tinh-anh mượn cả 4, ô trum chỉ có thien_han_vuong (1 boss — miễn `TOWER_POOL_MIN`).
 * - **Hóa Thần (dải `cao`) thiếu hệ kim / mộc / thuỷ** (chỉ có hoa = huyết tộc 7, phong 3, tho = cuong_thi 1) → mượn hệ hoa (huyết tộc, hợp không khí tháp).
 */
export const TOWER_POOLS: TowerPools = {
  // --- Dải `thap` (tầng 1-20): quái Nguyên Anh (bậc 4). Chỉ 4 quái không-trùm + 1 trùm → mọi ô mượn. ---
  thap: {
    kim: {
      lau_la: ["phong_nha", "doc_tuoc", "cot_tuong", "han_lang"], // mượn moc/tho/thuy
      tinh_anh: ["phong_nha", "doc_tuoc", "cot_tuong", "han_lang"], // mượn moc/tho/thuy
      trum: ["thien_han_vuong"], // mượn thuy (Nguyên Anh chỉ 1 trùm)
    },
    moc: {
      lau_la: ["doc_tuoc", "cot_tuong", "han_lang", "phong_nha"], // mượn tho/thuy/kim
      tinh_anh: ["doc_tuoc", "cot_tuong", "han_lang", "phong_nha"], // mượn tho/thuy/kim
      trum: ["thien_han_vuong"], // mượn thuy
    },
    thuy: {
      lau_la: ["han_lang", "phong_nha", "doc_tuoc", "cot_tuong"], // mượn kim/moc/tho
      tinh_anh: ["han_lang", "phong_nha", "doc_tuoc", "cot_tuong"], // mượn kim/moc/tho
      trum: ["thien_han_vuong"], // thật (thuy)
    },
    hoa: {
      lau_la: ["doc_tuoc", "han_lang", "cot_tuong", "phong_nha"], // mượn hết (không có quái hoả; mượn mộc trước — mộc sinh hoả)
      tinh_anh: ["doc_tuoc", "han_lang", "cot_tuong", "phong_nha"], // mượn hết
      trum: ["thien_han_vuong"], // mượn thuy
    },
    tho: {
      lau_la: ["cot_tuong", "han_lang", "phong_nha", "doc_tuoc"], // mượn thuy/kim/moc
      tinh_anh: ["cot_tuong", "han_lang", "phong_nha", "doc_tuoc"], // mượn thuy/kim/moc
      trum: ["thien_han_vuong"], // mượn thuy
    },
  },
  // --- Dải `cao` (tầng 21-40): quái Hóa Thần (bậc 5). Dư quái hoa/phong/tho; thiếu kim/moc/thuy → mượn hoa. ---
  cao: {
    kim: {
      lau_la: ["huyet_anh", "huyet_mi", "nga_quy"], // mượn hoa (huyết tộc)
      tinh_anh: ["huyet_nguyet_lang", "xich_diem_lang", "luyen_huyet_de_tu"], // mượn hoa
      trum: ["lang_vuong", "huyet_ma_ho_phap", "thien_lang_vuong", "huyet_hai_lao_ma"], // đủ 4 trùm Hóa Thần: tầng trùm 25 / 30 / 35 / 40 (n % 4 = 1 / 2 / 3 / 0) ra bốn trùm KHÁC NHAU
    },
    moc: {
      lau_la: ["luyen_huyet_de_tu", "huyet_anh", "huyet_sat_chan_truyen"], // mượn hoa
      tinh_anh: ["nga_quy", "huyet_mi", "xich_diem_lang"], // mượn hoa
      trum: ["lang_vuong", "huyet_ma_ho_phap", "thien_lang_vuong", "huyet_hai_lao_ma"], // đủ 4 trùm Hóa Thần: tầng trùm 25 / 30 / 35 / 40 (n % 4 = 1 / 2 / 3 / 0) ra bốn trùm KHÁC NHAU
    },
    thuy: {
      lau_la: ["huyet_sat_chan_truyen", "nga_quy", "huyet_mi"], // mượn hoa
      tinh_anh: ["huyet_anh", "luyen_huyet_de_tu", "huyet_nguyet_lang"], // mượn hoa
      trum: ["lang_vuong", "huyet_ma_ho_phap", "thien_lang_vuong", "huyet_hai_lao_ma"], // đủ 4 trùm Hóa Thần: tầng trùm 25 / 30 / 35 / 40 (n % 4 = 1 / 2 / 3 / 0) ra bốn trùm KHÁC NHAU
    },
    hoa: {
      lau_la: ["huyet_anh", "huyet_mi", "huyet_nguyet_lang", "huyet_sat_chan_truyen"], // thật (hoa)
      tinh_anh: ["luyen_huyet_de_tu", "nga_quy", "xich_diem_lang"], // thật (hoa)
      trum: ["lang_vuong", "huyet_ma_ho_phap", "thien_lang_vuong", "huyet_hai_lao_ma"], // đủ 4 trùm Hóa Thần: tầng trùm 25 / 30 / 35 / 40 (n % 4 = 1 / 2 / 3 / 0) ra bốn trùm KHÁC NHAU
    },
    tho: {
      lau_la: ["cuong_thi", "huyet_anh", "huyet_mi"], // mượn hoa (cuong_thi thật-tho)
      tinh_anh: ["cuong_thi", "nga_quy", "xich_diem_lang"], // mượn hoa
      trum: ["lang_vuong", "huyet_ma_ho_phap", "thien_lang_vuong", "huyet_hai_lao_ma"], // đủ 4 trùm Hóa Thần: tầng trùm 25 / 30 / 35 / 40 (n % 4 = 1 / 2 / 3 / 0) ra bốn trùm KHÁC NHAU
    },
  },
};

/**
 * Phần thưởng hoàn thành một tầng (cùng dạng `DungeonReward`): Linh thạch cố định + đồ rơi (từng thành viên tung riêng). **Số KHỞI ĐIỂM của T3** (chưa cân
 * thật — `npm run can-bang -w server` mục Vô Nhai Uyên là việc T2 máy chủ, sau): neo khung bí cảnh (Linh Hư cho 700 Linh thạch / lượt ~ 12-17 phút, 3 lượt
 * ngày), một tầng ~ 5 phút nên mỗi tầng ~ 1/4-1/3 giá trị đó; 10 tầng thưởng / ngày → tổng ~ ngang một ngày bí cảnh. Đồ = đan hồi máu / linh lực DÙNG ĐƯỢC ở bậc người vào tháp (Nguyên Anh trở lên, `TOWER_MIN_REALM`) và bán được: Đại Hồi (dải `thap`), Thượng Hồi (dải `cao`). KHÔNG dùng
 * đan hộ đạo (`forRealm` 1-3, chỉ đột phá bậc thấp, không bán) hay Tụ Khí Đan (`maxExp` 300, vô nghĩa với thanh tu vi Nguyên Anh): `towerRewardProblems` kiểm lỗi này.
 */
export interface TowerReward {
  readonly coin: number;
  readonly items: readonly {
    readonly itemId: string;
    readonly qty: number;
    readonly chance: number;
  }[];
}

export const TOWER_REWARD: Readonly<Record<TowerBand, Readonly<Record<TowerKind, TowerReward>>>> = {
  thap: {
    lau_la: { coin: 150, items: [{ itemId: "dai_hoi_huyet_dan", qty: 1, chance: 0.5 }] },
    tinh_anh: {
      coin: 220,
      items: [
        { itemId: "dai_hoi_huyet_dan", qty: 1, chance: 0.5 },
        { itemId: "dai_hoi_linh_dan", qty: 1, chance: 0.3 },
      ],
    },
    trum: {
      coin: 380,
      items: [
        { itemId: "dai_hoi_huyet_dan", qty: 2, chance: 0.6 },
        { itemId: "dai_hoi_linh_dan", qty: 1, chance: 0.5 },
      ],
    },
  },
  cao: {
    lau_la: { coin: 260, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 1, chance: 0.5 }] },
    tinh_anh: {
      coin: 400,
      items: [
        { itemId: "dai_hoi_linh_dan", qty: 1, chance: 0.5 },
        { itemId: "thuong_hoi_linh_dan", qty: 1, chance: 0.25 },
      ],
    },
    trum: {
      coin: 680,
      items: [
        { itemId: "dai_hoi_linh_dan", qty: 2, chance: 0.7 },
        { itemId: "thuong_hoi_huyet_dan", qty: 1, chance: 0.4 },
      ],
    },
  },
};

// ---------- Dựng tầng (hàm thuần) ----------

/** Một nhóm quái phải sinh ở một tầng. */
export interface TowerSpawn {
  readonly id: string;
  readonly role: TowerRole;
  readonly count: number;
}

export interface TowerFloor {
  /** Số tầng, 1..`TOWER_FLOORS` */
  readonly n: number;
  readonly name: string;
  /** Đoạn, 1..8 */
  readonly segment: number;
  /** Thứ tự trong đoạn, 1..`TOWER_SEGMENT_FLOORS` */
  readonly pos: number;
  readonly element: TowerElement;
  readonly band: TowerBand;
  /** Cảnh giới của quái ở tầng này (`TOWER_BAND_REALM`) */
  readonly realm: number;
  readonly kind: TowerKind;
  readonly spawns: readonly TowerSpawn[];
  /** Tổng số quái sinh ở tầng */
  readonly total: number;
  /** Số quái vai `kind` phải hạ để thắng tầng */
  readonly goalCount: number;
  /** Hạn của tầng (ms) */
  readonly timeMs: number;
}

/** `n` có là số tầng hợp lệ (số nguyên 1..`TOWER_FLOORS`) không. Nhận mọi kiểu (đến từ client / file). */
export function isTowerFloorNo(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= TOWER_FLOORS;
}

/**
 * Dựng tầng `n`. THUẦN, tất định: cùng `n` và `pools` cho cùng kết quả. `n` sai (không nguyên, ngoài 1..`TOWER_FLOORS`, sai kiểu) hoặc một ô quái cần dùng
 * rỗng thì `undefined` (không ném, không sinh `id` rỗng). Mỗi vai của tầng lấy MỘT loại quái trong ô, xoay theo số tầng `(n + thứ tự mục) % độ dài ô`
 * để các tầng cùng vai không giống hệt nhau khi ô có nhiều quái.
 */
export function towerFloorOf(n: unknown, pools: TowerPools = TOWER_POOLS): TowerFloor | undefined {
  if (!isTowerFloorNo(n)) return undefined;
  const segment = Math.ceil(n / TOWER_SEGMENT_FLOORS);
  const pos = ((n - 1) % TOWER_SEGMENT_FLOORS) + 1;
  const element = TOWER_ELEMENTS[(segment - 1) % TOWER_ELEMENTS.length];
  const band: TowerBand = n <= TOWER_BAND_LAST_FLOOR.thap ? "thap" : "cao";
  const plan = TOWER_PLAN[pos - 1];
  const spawns: TowerSpawn[] = [];
  let total = 0;
  for (let k = 0; k < plan.length; k++) {
    // `?.`: bảng truyền vào thiếu dải / hệ thì `undefined` chứ không ném (`towerViolations` báo ô thiếu).
    const pool = (pools as LoosePools)?.[band]?.[element]?.[plan[k].role];
    // Ô rỗng: `% 0` là NaN, `pool[NaN]` là undefined, bị kiểm `id` ngay dưới chặn.
    if (!Array.isArray(pool)) return undefined;
    const id = pool[(n + k) % pool.length];
    if (typeof id !== "string" || id === "") return undefined;
    spawns.push({ id, role: plan[k].role, count: plan[k].count });
    total += plan[k].count;
  }
  const kind = plan[0].role;
  return {
    n,
    name: TOWER_FLOOR_NAMES[n - 1],
    segment,
    pos,
    element,
    band,
    realm: TOWER_BAND_REALM[band],
    kind,
    spawns,
    total,
    goalCount: plan[0].count,
    timeMs: TOWER_FLOOR_TIME_MS[kind],
  };
}

// ---------- Tiến độ theo chân linh ----------

/** Bộ đếm thưởng theo ngày: `day` là `dayKey` (giờ Việt Nam) của ngày đang đếm, `floors` là số tầng đã tính thưởng hôm đó. */
export interface TowerDaily {
  day: string;
  floors: number;
}

/**
 * `Soul.tower`: tiến độ tháp theo CHÂN LINH (giữ qua kiếp, như `social`). `best` = tầng cao nhất đã thắng. Không có bitset "tầng đã nhận thưởng lần đầu":
 * không nhảy tầng (chỉ vào được tầng <= `best + 1`) nên thắng tầng > `best` luôn là lần đầu của tầng đó, `best` đã đủ. TUỲ CHỌN khi đọc (file cũ không có);
 * `newSoul` không tạo sẵn. Ghi bởi máy chủ trong `SoulStore.update` (nguyên tử), đọc qua `sanitizeTower`.
 */
export interface SoulTower {
  best: number;
  daily?: TowerDaily;
}

const DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Đọc `Soul.tower` từ file lưu: KHÔNG TIN file. Không phải object -> `undefined`; `best` nguyên kẹp [0, `TOWER_FLOORS`] (sai kiểu = 0); `daily` chỉ giữ khi
 * `day` đúng dạng `YYYY-MM-DD` và `floors` nguyên kẹp [0, `TOWER_DAILY_FLOORS`] > 0. Không còn gì đáng giữ (best 0, không daily) -> `undefined` để tệp
 * chân linh chưa chơi tháp giữ nguyên.
 */
export function sanitizeTower(raw: unknown): SoulTower | undefined {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  const best =
    typeof r.best === "number" && Number.isFinite(r.best)
      ? Math.min(TOWER_FLOORS, Math.max(0, Math.floor(r.best)))
      : 0;
  const out: SoulTower = { best };
  const d = r.daily;
  if (d !== null && typeof d === "object" && !Array.isArray(d)) {
    const { day, floors } = d as Record<string, unknown>;
    if (typeof day === "string" && DAY_KEY_RE.test(day) && typeof floors === "number") {
      const f = Number.isFinite(floors)
        ? Math.min(TOWER_DAILY_FLOORS, Math.max(0, Math.floor(floors)))
        : 0;
      if (f > 0) out.daily = { day, floors: f };
    }
  }
  return best > 0 || out.daily ? out : undefined;
}

/** Tầng cao nhất được vào lúc này: `best + 1`, không quá `TOWER_FLOORS`. */
export function towerOpenFloor(t: SoulTower | undefined): number {
  return Math.min(TOWER_FLOORS, (t?.best ?? 0) + 1);
}

/** Vào được tầng `floor` không: số tầng hợp lệ và <= `towerOpenFloor`. Máy chủ kiểm lại ở `towerEnter`; client dùng để ẩn nút. */
export function towerCanEnter(t: SoulTower | undefined, floor: unknown): boolean {
  return isTowerFloorNo(floor) && floor <= towerOpenFloor(t);
}
