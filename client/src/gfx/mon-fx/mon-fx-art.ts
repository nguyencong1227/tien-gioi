/**
 * Hình đòn của quái THƯỜNG (#2942; người dùng duyệt 25/12, mục 106): đạn riêng theo họ loài (DQ-09, 10, 14..22) hoặc theo hệ (DQ-01..08, cho loài chưa có hình riêng), đòn gần theo họ loài + hệ (VQ-08, 10..20). Phần THUẦN: loài nào dùng tờ nào, khung nào.
 * Tờ đạn theo hệ ở `assets/mon-fx/` là bản sao byte-giống `docs/art/tu-lam/<mã>/T.png` (`npm run cong -w client`; test canh). Trùm, hệ chưa có hình, tờ chưa về: giữ hình vẽ bằng nét cũ.
 * Bộ vẽ lại (mục 139, 144) xuất từ mã vẽ bằng `npm run don-quai -w client`, có bộ khung rút gọn cho bậc Thấp.
 */
import { MONSTER_BY_ID } from "@tien-gioi/shared";
import {
  BITE_ART,
  BITE_ART_LOW,
  CHARGE_PIECES,
  CHARGE_STYLES,
  chargeStyle,
  HIGH_ONLY,
  type PieceId,
} from "./charge-art";
import { BOLT_ART, meleeReach, picked, type BoltArt, type BoltPhase } from "./frames";
export * from "./frames";

/** Các khung giữ lại ở bậc Thấp của mỗi pha. */
interface BoltLow {
  fly: readonly number[];
  hit: readonly number[];
}
export const BOLT_LOW: BoltLow = { fly: [0, 4], hit: [0, 2, 4, 6] };
/** Số khung trong tệp tờ đạn theo hệ: 6 khung sau là cảnh vỡ cũ, không nạp. */
export const BOLT_FILE = 14;
/** Đạn riêng của loài (mục 139, 144): hai tờ `<sheet>-bay`, `<sheet>-trung`; `low` = các khung giữ lại ở bậc Thấp. */
export interface OwnBolt {
  sheet: string;
  art: BoltArt;
  low: BoltLow;
  /** Hàng khung theo hệ màu của loài, trên tổng số hàng trong tờ */
  row: readonly [number, number];
}
/** Một pha: ô rộng, cao, neo ngang, neo dọc, ms mỗi khung, số khung. */
type Pha = readonly [number, number, number, number, number, number];
const pha = ([w, h, ax, ay, ms, count]: Pha): BoltPhase => ({ w, h, ax, ay, count, ms });
/** Ô đã cắt lề trong suốt, chừa 1 px (`catLe`, test canh). Mỗi họ: tờ, loài của từng hàng màu (mỗi chuỗi một hàng khung, các loài cách nhau dấu cách), pha bay, pha trúng (nằm ở chân người trúng), khung trúng giữ lại ở bậc Thấp. */
const HO_DAN: readonly (readonly [string, readonly string[], Pha, Pha, number[]?])[] = [
  // Rắn phun độc: nọc lục, đọng vũng sủi
  ["09", ["thanh_lan_xa"], [52, 22, 41, 11, 55, 8], [52, 34, 26, 21, 70, 9]],
  // Hồ bắn hỏa: cầu lửa ba đuôi cáo
  ["10", ["huyen_ho"], [58, 34, 44, 17, 55, 8], [52, 57, 25, 36, 60, 8], [0, 2, 5, 6]],
  // Từ đây là chín họ #3807. Phun độc: bong bóng nọc
  ["14", ["doc_thiem doc_tuoc"], [50, 24, 38, 12, 55, 8], [51, 44, 26, 30, 65, 9]],
  // Phi vũ: chùm lông dao
  ["15", ["phong_nha liet_khong_ung"], [49, 32, 40, 17, 50, 8], [58, 47, 30, 33, 65, 9]],
  // Huyết pháp: bàn tay máu (hỏa, âm)
  [
    "16",
    ["huyet_anh", "huyet_mi huyet_sat_chan_truyen"],
    [53, 26, 44, 13, 55, 8],
    [52, 46, 26, 32, 65, 9],
  ],
  // Sói hú: đầu sói bằng gió (phong, âm)
  ["17", ["hac_phong_lang", "tan_anh_lang"], [56, 22, 46, 12, 50, 8], [56, 49, 28, 36, 60, 9]],
  // U hồn: lửa ma có mặt (âm, băng)
  ["18", ["hai_u_linh", "han_son_quy"], [53, 26, 40, 13, 55, 8], [47, 54, 24, 38, 65, 9]],
  // Vượn ném linh thạch (mộc, kim, thổ)
  [
    "19",
    ["vien_linh", "thong_ty_vien", "thinh_kinh_bach_vien"],
    [54, 24, 42, 12, 55, 8],
    [56, 49, 28, 33, 60, 9],
  ],
  // Kiếm khí
  ["20", ["kiem_linh"], [52, 32, 39, 16, 50, 8], [48, 60, 24, 43, 60, 9]],
  // Nhật luân: bánh xe nắng
  ["21", ["hao_quang_linh"], [55, 28, 41, 14, 55, 8], [46, 55, 23, 40, 60, 9], [0, 1, 4, 7]],
  // Hồ băng: hoa tuyết ba đuôi
  ["22", ["suong_ho"], [58, 30, 45, 14, 55, 8], [52, 39, 26, 24, 60, 9]],
];
export const BOLT_OWN: Readonly<Record<string, OwnBolt>> = Object.fromEntries(
  HO_DAN.flatMap(([so, hang, bay, trung, hit = [0, 2, 4, 7]]) => {
    const art = { fly: pha(bay), hit: pha(trung), flat: true, hide: 14 };
    const low = { fly: BOLT_LOW.fly, hit };
    return hang.flatMap(
      (loai, i) =>
      loai.split(" ").map((k) => [k, { sheet: `dq-${so}`, art, low, row: [i, hang.length] }] as const), // prettier-ignore
    );
  }),
);
/** Khuôn của một tờ đòn gần: ô `w` x `h` đã cắt lề, neo (`ax`, `ay`) có thể nằm ngoài ô (âm), `count` khung mỗi hệ, mỗi khung `ms`. */
export interface MeleeArt {
  w: number;
  h: number;
  ax: number;
  ay: number;
  count: number;
  ms: number;
  /** Khung đứng yên khi giảm chuyển động: lúc đòn rõ nhất */
  still: number;
  /** Hình nằm trên MẶT ĐẤT (giáng, nứt đất): neo là chỗ đòn rơi, cách tâm quái bấy nhiêu px; không quay, không lật theo hướng đánh */
  ground?: number;
  /** Chỉ các khung này có trong texture (bậc Thấp); mỗi khung đứng tới khung kế nên nhịp không đổi */
  pick?: readonly number[];
}
/** Khuôn mặc định: ô 60x60, tâm quái (6, 30), hướng sang phải; 5 khung mỗi hệ, các hệ nối nhau trong một tờ. */
export const MELEE_ART: MeleeArt = { w: 60, h: 60, ax: 6, ay: 30, count: 5, ms: 45, still: 1 };

/** Hệ có đạn chung, theo thứ tự tờ `dq-01` .. `dq-08`. */
const BOLT_ELEMENTS = ["kim", "moc", "thuy", "hoa", "tho", "phong", "bang", "am"];

/** Loài bắn xa CHƯA có hình riêng ở `BOLT_OWN` -> hệ đạn của nó (quái mới chưa vẽ đạn riêng thì thêm vào đây, nối hình là việc của I/M/N). Ghi tay vì gói client không có `behavior` / `boltElement` (`build/strip-server-fields.ts`); test đối chiếu với luật bắn của máy chủ. */
// Năm quái thường Mê Hạt Hoang (#3746 lát A): đạn độc tím chung hệ `am` (boltElement "am"), hình riêng DQ-11..13 chưa vẽ -> tạm theo hệ `am` (như Độc Tước/Độc Thiềm). Sa Giác Xà là charger, KHÔNG bắn đạn -> KHÔNG vào đây.
export const BOLT_KINDS: ReadonlyMap<string, string> = new Map<string, string>([
  ["doc_giac_trung", "am"],
  ["quy_dien_chu", "am"],
  ["xuong_rong_tinh", "am"],
  ["hu_cot_thuu", "am"],
]);

export interface MeleeSheet {
  /** Mỗi hệ một hàng khung trong tệp, theo thứ tự này; rỗng = một hàng dùng cho mọi hệ. */
  elements: readonly string[];
  kinds: readonly string[];
  /** Tầm mà tờ được vẽ vừa (px tính tới tâm người): loài tầm khác thì dời hình cho khớp */
  reach: number;
  /** Bỏ trống = `MELEE_ART` */
  art?: MeleeArt;
  /** Các khung giữ lại ở bậc Thấp; bỏ trống = bậc Thấp không dùng tờ này */
  low?: readonly number[];
}
export const MELEE_SHEETS: Readonly<Record<string, MeleeSheet>> = {
  // Hổ cào
  "vq-08": {
    reach: 49,
    elements: ["none", "kim"],
    art: { w: 50, h: 55, ax: 0, ay: 27, count: 8, ms: 45, still: 2 },
    low: [1, 2, 4, 6],
    kinds: [
      "ho",
      "ho_au",
      "bach_van_thieu_ho",
      "ho_van",
      "ho_kim_cuong",
      "bach_van_manh_ho",
      "ho_liet_vuong",
      "bach_ngach_ho",
    ],
  },
  // Hạt chích: nọc tím cho mọi loài
  "vq-10": {
    reach: 49,
    elements: [],
    art: { w: 52, h: 44, ax: 2, ay: 32, count: 8, ms: 50, still: 2 },
    low: [1, 2, 4, 6],
    kinds: [
      "sa_hat",
      "me_hat_ve",
      "thiet_giap_hat",
      "huyet_vi_hat",
      "cuu_tiet_hat",
      "thien_doc_hat",
      "tan_anh_hat",
    ],
  },
  // Vượn giáng
  "vq-11": {
    reach: 53,
    elements: ["kim", "moc", "tho"],
    art: { w: 59, h: 61, ax: 30, ay: 44, count: 10, ms: 50, still: 3, ground: 29 },
    low: [1, 2, 4, 8],
    kinds: ["da_vien", "vien_con", "vien_tinh_anh", "bach_mi_vien_ton"],
  },
  // Gấu vả
  "vq-12": {
    reach: 51,
    elements: ["tho", "bang"],
    art: { w: 50, h: 86, ax: -1, ay: 46, count: 8, ms: 50, still: 2 },
    low: [1, 2, 4, 6],
    kinds: [
      "hung_au",
      "hung_non",
      "thiet_bi_hung",
      "ban_son_hung",
      "kim_boi_hung",
      "thai_nhac_hung",
      "hung_u_lanh",
    ],
  },
  // Cáo cào chéo
  "vq-13": {
    reach: 45,
    elements: ["moc", "hoa"],
    art: { w: 42, h: 54, ax: -3, ay: 27, count: 9, ms: 45, still: 3 },
    low: [1, 3, 5, 6],
    kinds: ["ngan_ho", "nhi_vi_linh_ho", "hong_diep_ho", "ngu_vi_yeu_ho", "cuu_vi_thien_ho"],
  },
  // Rắn đớp
  "vq-14": {
    reach: 39,
    elements: ["none", "moc", "thuy", "tho"],
    art: { w: 44, h: 44, ax: 4, ay: 22, count: 8, ms: 45, still: 2 },
    low: [1, 2, 4, 6],
    kinds: [
      "ran_con",
      "thanh_lan_mang",
      "xa_tram",
      "bich_lan_xa",
      "xa_ma_mang",
      "kim_lan_mang",
      "sa_giac_xa",
    ],
  },
  // Sói cắn giật
  "vq-15": {
    reach: 43,
    elements: ["none", "thuy", "hoa", "phong"],
    art: { w: 38, h: 47, ax: -6, ay: 20, count: 8, ms: 50, still: 2 },
    low: [1, 2, 4, 6],
    kinds: [
      "lang",
      "da_lang",
      "han_lang",
      "huyet_nguyet_lang",
      "xich_diem_lang",
      "thuong_nguyet_lang",
      "ngan_nguyet_lang",
      "nga_quy",
    ],
  },
  // Giao long quật đuôi
  "vq-16": {
    reach: 49,
    elements: ["thuy", "bang"],
    art: { w: 58, h: 80, ax: 9, ay: 44, count: 8, ms: 50, still: 2 },
    low: [1, 2, 4, 6],
    kinds: ["han_giao_au", "huyen_bang_giao", "han_giao_ho_ve", "tan_anh_giao", "boi_son_quy"],
  },
  // Thỏ đá
  "vq-17": {
    reach: 37,
    elements: ["none"],
    art: { w: 40, h: 32, ax: 3, ay: 17, count: 6, ms: 55, still: 2 },
    low: [1, 2, 4],
    kinds: ["tho"],
  },
  // Đao trảm của binh khí
  "vq-18": {
    reach: 49,
    elements: ["kim", "hoa", "am"],
    art: { w: 53, h: 79, ax: 3, ay: 48, count: 8, ms: 45, still: 2 },
    low: [1, 2, 4, 6],
    kinds: [
      "luyen_huyet_de_tu",
      "am_binh",
      "thiet_giap_am_binh",
      "am_tuong",
      "tan_anh_am_binh",
      "co_chien_khoi_binh",
    ],
  },
  // Tượng đá đấm
  "vq-19": {
    reach: 45,
    elements: ["none", "kim", "moc", "tho"],
    art: { w: 46, h: 49, ax: 0, ay: 25, count: 8, ms: 50, still: 2 },
    low: [1, 2, 4, 6],
    kinds: ["thach_quy", "cot_tuong", "co_chien_khoi_loi", "tran_mon_thach_tuong", "co_an_linh"],
  },
  // Thi quỷ gọi tay ma
  "vq-20": {
    reach: 45,
    elements: ["none", "tho", "am"],
    art: { w: 59, h: 40, ax: 29, ay: 29, count: 9, ms: 50, still: 3, ground: 24 },
    low: [1, 2, 4, 6],
    kinds: ["cuong_thi", "thuy_thi", "nich_hon", "xich_anh_thu", "phan_than_yeu_vuong"],
  },
};

const MELEE_OF = new Map<string, string>();
for (const [sheet, s] of Object.entries(MELEE_SHEETS))
  for (const kind of s.kinds) MELEE_OF.set(kind, sheet);

/** Phần của một tờ cần nạp: `from` là khung đầu, `count` số khung giữ lại, `total` số khung trong tệp. */
export interface MonFxPart {
  key: string;
  /** Chỉ nạp các khung này, tính từ `from` (bậc Thấp); `count` là số khung giữ lại */
  pick?: readonly number[];
  sheet: string;
  w: number;
  h: number;
  from: number;
  count: number;
  total: number;
}

/** Hình một viên đạn: hai tờ (bay, vỡ) và khuôn của chúng. */
export interface BoltSet {
  fly: MonFxPart;
  hit: MonFxPart;
  art: BoltArt;
}
function boltSet(
  files: [string, string],
  art: BoltArt,
  low: BoltLow | null,
  flyFile: number,
  [row, rows]: readonly [number, number] = [0, 1],
): BoltSet {
  const { fly, hit } = art;
  const to = (p: BoltPhase, sheet: string, total: number, pick?: readonly number[]): MonFxPart => {
    const key = `mf:${sheet}${rows > 1 ? `:${row}` : ""}`;
    const part = { key, sheet, w: p.w, h: p.h, from: row * p.count, count: p.count, total: total * rows }; // prettier-ignore
    return pick ? { ...part, key: `${part.key}:thap`, count: pick.length, pick } : part;
  };
  return {
    fly: to(fly, files[0], flyFile, low?.fly),
    hit: to(hit, files[1], hit.count, low?.hit),
    art: low ? { ...art, fly: { ...fly, pick: low.fly }, hit: { ...hit, pick: low.hit } } : art,
  };
}

/** Đạn theo hệ; `null` = hệ lạ hoặc không có hệ. */
export function elementBolt(element: unknown, low = false): BoltSet | null {
  const i = BOLT_ELEMENTS.indexOf(element as string);
  if (i < 0) return null;
  const sheet = `dq-0${i + 1}`;
  return boltSet([sheet, `${sheet}-trung`], BOLT_ART, low ? BOLT_LOW : null, BOLT_FILE);
}

/** Đạn riêng của loài; `null` = loài dùng đạn theo hệ. */
export function ownBolt(kind: string | undefined, low = false): BoltSet | null {
  if (kind === undefined || !Object.hasOwn(BOLT_OWN, kind)) return null;
  const { sheet, art, low: rut, row } = BOLT_OWN[kind]!;
  return boltSet([`${sheet}-bay`, `${sheet}-trung`], art, low ? rut : null, art.fly.count, row);
}

/** Khuôn ở bậc Thấp của các tờ có bản rút gọn. */
const LOW_ART = new Map(
  Object.entries(MELEE_SHEETS).flatMap(([sheet, { art, low }]) =>
    art && low ? [[sheet, { ...art, pick: low }] as const] : [],
  ),
);

/** Khuôn của tờ đòn gần mà loài này dùng. */
export function meleeArt(kind: string | undefined, low = false): MeleeArt {
  const sheet = (kind !== undefined && MELEE_OF.get(kind)) || "";
  return (low && LOW_ART.get(sheet)) || (MELEE_SHEETS[sheet]?.art ?? MELEE_ART);
}

/** Phần tờ đòn gần của loài; `low` = bậc Thấp: chỉ có khi tờ có bản rút gọn. */
export function meleePart(kind: string | undefined, low = false): MonFxPart | null {
  const sheet = kind === undefined ? undefined : MELEE_OF.get(kind);
  if (!sheet) return null;
  const { elements, low: pick } = MELEE_SHEETS[sheet]!;
  if (low && !pick) return null;
  const chung = elements.length === 0;
  const element = MONSTER_BY_ID[kind!]?.element ?? "none";
  const i = chung ? 0 : elements.indexOf(element);
  if (i < 0) return null;
  const { w, h, count } = meleeArt(kind);
  const key = `mf:${sheet}${chung ? "" : `:${element}`}`;
  const part = { sheet, w, h, from: i * count, total: Math.max(1, elements.length) * count };
  return low ? { ...part, key: `${key}:thap`, count: pick!.length, pick } : { ...part, key, count };
}

/** Dời hình ra trước (âm = lùi về) bấy nhiêu px theo hướng đánh để mép hình dừng đúng tầm của loài (mục 128). */
export function meleeShift(kind: string | undefined): number {
  const sheet = kind === undefined ? undefined : MELEE_OF.get(kind);
  return sheet ? meleeReach(kind)! - MELEE_SHEETS[sheet]!.reach : 0;
}

const elementOf = (kind: string): string => MONSTER_BY_ID[kind]?.element ?? "none";
/** Một mảnh đường lao của loài: mảnh `tinted` theo hệ, mảnh khác dùng chung một màu; `null` khi kiểu lao của loài không có mảnh này hoặc bậc Thấp bỏ nó. */
export function chargePart(kind: string | undefined, id: PieceId, low = false): MonFxPart | null {
  const style = chargeStyle(kind);
  if (!style || (low && HIGH_ONLY.includes(id))) return null;
  const { sheets, tinted, elements, bo } = CHARGE_STYLES[style];
  const sheet = sheets[id];
  if (!sheet || bo?.[kind!] === id) return null;
  const { w, h, count } = CHARGE_PIECES[id];
  const part = { key: `mf:${sheet}`, sheet, w, h, from: 0, count, total: count };
  if (!tinted.includes(id)) return part;
  const element = elementOf(kind!);
  const row = elements.indexOf(element);
  if (row < 0) return null;
  const key = `${part.key}:${element}`;
  return { ...part, key, from: row * count, total: elements.length * count };
}
/** Mảnh chính của đường lao: chưa nạp xong thì quái đánh bằng hình đòn gần như thường. */
export function chargeMain(kind: string | undefined): MonFxPart | null {
  const style = chargeStyle(kind);
  if (!style) return null;
  const { tinted, sheets } = CHARGE_STYLES[style];
  const id = [...tinted, ...(Object.keys(sheets) as PieceId[])].find((t) => !HIGH_ONLY.includes(t));
  return id ? chargePart(kind, id) : null;
}
/** Hàm sói táp vào người trúng cú lao; họ khác dùng lại tờ đòn gần (`chargeHitShift`). */
export function bitePart(kind: string | undefined, low = false): MonFxPart | null {
  if (chargeStyle(kind) !== "soi") return null;
  const { elements } = CHARGE_STYLES.soi;
  const element = elementOf(kind!);
  const row = elements.indexOf(element);
  if (row < 0) return null;
  const { w, h, count } = BITE_ART;
  const key = `mf:vq-09:${element}`;
  const total = elements.length * count;
  const part = { key, sheet: "vq-09", w, h, from: row * count, count, total };
  const pick = BITE_ART_LOW.pick!;
  return low ? { ...part, key: `${key}:thap`, count: pick.length, pick } : part;
}
/** Mép tờ đòn gần vượt tâm người trúng cú lao bấy nhiêu px: nét chính của tờ nằm đúng giữa người. */
const HIT_EDGE = 20;
/** Dời tờ đòn gần của loài khi vẽ ngay trên người TRÚNG cú lao (neo ở tâm người). */
export function chargeHitShift(kind: string): number {
  const sheet = MELEE_SHEETS[MELEE_OF.get(kind) ?? ""];
  // tờ nằm trên mặt đất: đặt ngay dưới người trúng
  return sheet ? -(sheet.art?.ground ?? sheet.reach - HIT_EDGE) : 0;
}

/** Mọi phần hình một loài quái dùng tới; bậc Thấp thì bản rút gọn. */
export function partsOfKind(kind: string, low = false): MonFxPart[] {
  const lao = (Object.keys(CHARGE_PIECES) as PieceId[]).map((id) => chargePart(kind, id, low));
  const o = ownBolt(kind, low) ?? elementBolt(BOLT_KINDS.get(kind), low);
  const dan = o ? [o.fly, o.hit] : [];
  return [meleePart(kind, low), ...dan, ...lao, bitePart(kind, low)].filter((p) => p !== null);
}

export const partBytes = (p: MonFxPart): number => p.w * p.h * p.count * 4;

/** Khung đòn gần; giảm chuyển động thì đứng ở khung vung hết tầm. `null` khi đã hết. */
export function meleeFrame(
  since: number,
  still: boolean,
  art: MeleeArt = MELEE_ART,
): number | null {
  const k = Math.floor(Math.max(0, since) / art.ms);
  if (k >= art.count) return null;
  return picked(still ? art.still : k, art.pick);
}
