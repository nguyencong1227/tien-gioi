/**
 * Hình đòn của quái THƯỜNG (#2942; người dùng duyệt 25/12, mục 106): đạn theo hệ (DQ-01..08) hoặc riêng loài (DQ-09, 10), đòn gần theo họ loài + hệ (VQ-08, 10..20). Phần THUẦN: loài nào dùng tờ nào, khung nào.
 * Tờ đạn theo hệ ở `assets/mon-fx/` là bản sao byte-giống `docs/art/tu-lam/<mã>/T.png` (`npm run cong -w client`; test canh). Trùm, hệ chưa có hình, tờ chưa về: giữ hình vẽ bằng nét cũ.
 * Bộ vẽ lại (mục 139, 144) xuất từ mã vẽ bằng `npm run don-quai -w client`, có bộ khung rút gọn cho bậc Thấp.
 */
import { MONSTER_BY_ID, PLAYER_RADIUS, SKILLS } from "@tien-gioi/shared";
import {
  BITE_ART,
  BITE_ART_LOW,
  CHARGE_PIECES,
  CHARGE_STYLES,
  chargeStyle,
  HIGH_ONLY,
  type PieceId,
} from "./charge-art";

/** Một pha của viên đạn (bay, hoặc vỡ): ô `w` x `h`, neo (`ax`, `ay`), `count` khung, mỗi khung `ms`. */
export interface BoltPhase {
  w: number;
  h: number;
  ax: number;
  ay: number;
  count: number;
  ms: number;
  /** Chỉ các khung này có trong texture (bậc Thấp) */
  pick?: readonly number[];
}
export interface BoltArt {
  fly: BoltPhase;
  hit: BoltPhase;
  /** Hình vỡ nằm trên MẶT ĐẤT: đặt ở chân người trúng, không quay, không lật */
  flat?: boolean;
  /** Chưa hiện khi mới bay được ít hơn bấy nhiêu px (còn trong miệng con thú) */
  hide?: number;
}
/** Các khung giữ lại ở bậc Thấp của mỗi pha. */
interface BoltLow {
  fly: readonly number[];
  hit: readonly number[];
}
/** Đạn theo hệ: bay ở 8 khung đầu của tờ `<sheet>` (ô 64x40, tâm đạn (40, 20)), vỡ ở tờ `<sheet>-trung` (mục 144), văng tới theo đà nên quay theo hướng bay. */
export const BOLT_ART: BoltArt = {
  fly: { w: 64, h: 40, ax: 40, ay: 20, count: 8, ms: 60 },
  hit: { w: 48, h: 58, ax: 12, ay: 29, count: 8, ms: 45 },
};
export const BOLT_LOW: BoltLow = { fly: [0, 4], hit: [0, 2, 4, 6] };
/** Số khung trong tệp tờ đạn theo hệ: 6 khung sau là cảnh vỡ cũ, không nạp. */
export const BOLT_FILE = 14;
/** Đạn riêng của loài (mục 139, 144): hai tờ `<sheet>-bay`, `<sheet>-trung`; `low` = các khung giữ lại ở bậc Thấp. */
export const BOLT_OWN: Readonly<Record<string, { sheet: string; art: BoltArt; low: BoltLow }>> = {
  // Rắn phun độc: nọc lục, đọng vũng sủi
  thanh_lan_xa: {
    sheet: "dq-09",
    art: {
      fly: { w: 56, h: 36, ax: 42, ay: 18, count: 8, ms: 55 },
      hit: { w: 54, h: 48, ax: 27, ay: 32, count: 9, ms: 70 },
      flat: true,
      hide: 14,
    },
    low: { fly: [0, 4], hit: [0, 2, 4, 7] },
  },
  // Hồ bắn hỏa: cầu lửa ba đuôi cáo
  huyen_ho: {
    sheet: "dq-10",
    art: {
      fly: { w: 64, h: 44, ax: 50, ay: 22, count: 8, ms: 55 },
      hit: { w: 60, h: 64, ax: 30, ay: 42, count: 8, ms: 60 },
      flat: true,
      hide: 14,
    },
    low: { fly: [0, 4], hit: [0, 2, 5, 6] },
  },
};
/** Khuôn của một tờ đòn gần: ô `w` x `h`, neo (`ax`, `ay`), `count` khung mỗi hệ, mỗi khung `ms`. */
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

const BOLT_SHEET: Readonly<Record<string, string>> = {
  kim: "dq-01",
  moc: "dq-02",
  thuy: "dq-03",
  hoa: "dq-04",
  tho: "dq-05",
  phong: "dq-06",
  bang: "dq-07",
  am: "dq-08",
};

/** Hệ đạn -> loài bắn nó. Ghi tay vì gói client không có `behavior` / `boltElement` (`build/strip-server-fields.ts`); test đối chiếu với luật bắn của máy chủ. */
export const BOLT_KINDS: Readonly<Record<string, readonly string[]>> = {
  kim: ["phong_nha", "kiem_linh", "hao_quang_linh", "thong_ty_vien", "liet_khong_ung"],
  moc: ["vien_linh"],
  thuy: ["thanh_lan_xa"],
  hoa: ["huyet_anh", "huyen_ho"],
  tho: ["thinh_kinh_bach_vien"],
  phong: ["hac_phong_lang"],
  bang: ["suong_ho", "han_son_quy"],
  am: ["doc_thiem", "doc_tuoc", "huyet_mi", "huyet_sat_chan_truyen", "hai_u_linh", "tan_anh_lang"],
};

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
    art: { w: 52, h: 58, ax: 1, ay: 29, count: 8, ms: 45, still: 2 },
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
    art: { w: 56, h: 54, ax: 3, ay: 41, count: 8, ms: 50, still: 2 },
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
    art: { w: 62, h: 68, ax: 31, ay: 48, count: 10, ms: 50, still: 3, ground: 29 },
    low: [1, 2, 4, 8],
    kinds: ["da_vien", "vien_con", "vien_tinh_anh", "bach_mi_vien_ton"],
  },
  // Gấu vả
  "vq-12": {
    reach: 51,
    elements: ["tho", "bang"],
    art: { w: 54, h: 88, ax: 1, ay: 48, count: 8, ms: 50, still: 2 },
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
    art: { w: 46, h: 60, ax: 1, ay: 31, count: 9, ms: 45, still: 3 },
    low: [1, 3, 5, 6],
    kinds: ["ngan_ho", "nhi_vi_linh_ho", "hong_diep_ho", "ngu_vi_yeu_ho", "cuu_vi_thien_ho"],
  },
  // Rắn đớp
  "vq-14": {
    reach: 39,
    elements: ["none", "moc", "thuy"],
    art: { w: 48, h: 46, ax: 7, ay: 22, count: 8, ms: 45, still: 2 },
    low: [1, 2, 4, 6],
    kinds: ["ran_con", "thanh_lan_mang", "xa_tram", "bich_lan_xa", "xa_ma_mang", "kim_lan_mang"],
  },
  // Sói cắn giật
  "vq-15": {
    reach: 43,
    elements: ["none", "thuy", "hoa", "phong"],
    art: { w: 46, h: 54, ax: 1, ay: 27, count: 8, ms: 50, still: 2 },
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
    art: { w: 64, h: 82, ax: 13, ay: 44, count: 8, ms: 50, still: 2 },
    low: [1, 2, 4, 6],
    kinds: ["han_giao_au", "huyen_bang_giao", "han_giao_ho_ve", "tan_anh_giao", "boi_son_quy"],
  },
  // Thỏ đá
  "vq-17": {
    reach: 37,
    elements: ["none"],
    art: { w: 46, h: 36, ax: 7, ay: 18, count: 6, ms: 55, still: 2 },
    low: [1, 2, 4],
    kinds: ["tho"],
  },
  // Đao trảm của binh khí
  "vq-18": {
    reach: 49,
    elements: ["kim", "hoa", "am"],
    art: { w: 56, h: 90, ax: 5, ay: 50, count: 8, ms: 45, still: 2 },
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
    art: { w: 48, h: 54, ax: 1, ay: 27, count: 8, ms: 50, still: 2 },
    low: [1, 2, 4, 6],
    kinds: ["thach_quy", "cot_tuong", "co_chien_khoi_loi", "tran_mon_thach_tuong", "co_an_linh"],
  },
  // Thi quỷ gọi tay ma
  "vq-20": {
    reach: 45,
    elements: ["none", "tho", "am"],
    art: { w: 60, h: 50, ax: 30, ay: 37, count: 9, ms: 50, still: 3, ground: 24 },
    low: [1, 2, 4, 6],
    kinds: ["cuong_thi", "thuy_thi", "nich_hon", "xich_anh_thu", "phan_than_yeu_vuong"],
  },
};

const BOLT_OF = new Map<string, string>();
for (const [element, kinds] of Object.entries(BOLT_KINDS))
  for (const kind of kinds) BOLT_OF.set(kind, element);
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
): BoltSet {
  const { fly, hit } = art;
  const to = (p: BoltPhase, sheet: string, total: number, pick?: readonly number[]): MonFxPart => {
    const part = { key: `mf:${sheet}`, sheet, w: p.w, h: p.h, from: 0, count: p.count, total };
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
  if (typeof element !== "string" || !Object.hasOwn(BOLT_SHEET, element)) return null;
  const sheet = BOLT_SHEET[element]!;
  return boltSet([sheet, `${sheet}-trung`], BOLT_ART, low ? BOLT_LOW : null, BOLT_FILE);
}

/** Đạn riêng của loài; `null` = loài dùng đạn theo hệ. */
export function ownBolt(kind: string | undefined, low = false): BoltSet | null {
  if (kind === undefined || !Object.hasOwn(BOLT_OWN, kind)) return null;
  const { sheet, art, low: rut } = BOLT_OWN[kind]!;
  return boltSet([`${sheet}-bay`, `${sheet}-trung`], art, low ? rut : null, art.fly.count);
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

/** Tầm đánh gần của loài, tính tới TÂM người chơi (như `monsters.ts` của máy chủ); loài lạ: `undefined`. */
export function meleeReach(kind: string | undefined): number | undefined {
  if (kind === undefined || !Object.hasOwn(MONSTER_BY_ID, kind)) return undefined;
  return MONSTER_BY_ID[kind]!.attackRange + PLAYER_RADIUS;
}

/** Dời hình ra trước (âm = lùi về) bấy nhiêu px theo hướng đánh để mép hình dừng đúng tầm của loài (mục 128). */
export function meleeShift(kind: string | undefined): number {
  const sheet = kind === undefined ? undefined : MELEE_OF.get(kind);
  return sheet ? meleeReach(kind)! - MELEE_SHEETS[sheet]!.reach : 0;
}

/** Cung vẽ bằng nét của trùm / quái chưa có tờ: nét dày 0,6 lần nhát chém của người. */
export const MON_SLASH_SCALE = 0.6;
/**
 * Cung dừng ở đúng tầm đánh của loài (trước đây luôn 38 px, với trùm là nằm gọn trong thân). Bề dài cung giữ nguyên nên tầm càng dài góc càng hẹp: đòn chỉ trúng MỘT người,
 * không vẽ thành vùng quét rộng. `range` chưa nhân `MON_SLASH_SCALE`, đúng cách `veVetChemGoc` nhận.
 */
export function monSlash(kind: string | undefined): { range: number; arc: number } {
  const { range, arc } = SKILLS.slash;
  const r = meleeReach(kind);
  if (r === undefined) return { range, arc };
  const goc = range * MON_SLASH_SCALE;
  return { range: r / MON_SLASH_SCALE, arc: Math.min(arc, (arc * goc) / r) };
}

const elementOf = (kind: string): string => MONSTER_BY_ID[kind]?.element ?? "none";
/** Một mảnh đường lao của loài: mảnh `tinted` theo hệ, mảnh khác dùng chung một màu; `null` khi kiểu lao của loài không có mảnh này hoặc bậc Thấp bỏ nó. */
export function chargePart(kind: string | undefined, id: PieceId, low = false): MonFxPart | null {
  const style = chargeStyle(kind);
  if (!style || (low && HIGH_ONLY.includes(id))) return null;
  const { sheets, tinted, elements } = CHARGE_STYLES[style];
  const sheet = sheets[id];
  if (!sheet) return null;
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
  const sheet = MELEE_OF.get(kind);
  return sheet ? HIT_EDGE - MELEE_SHEETS[sheet]!.reach : 0;
}

/** Mọi phần hình một loài quái dùng tới; bậc Thấp thì bản rút gọn. */
export function partsOfKind(kind: string, low = false): MonFxPart[] {
  const lao = (Object.keys(CHARGE_PIECES) as PieceId[]).map((id) => chargePart(kind, id, low));
  const o = ownBolt(kind, low) ?? elementBolt(BOLT_OF.get(kind), low);
  const dan = o ? [o.fly, o.hit] : [];
  return [meleePart(kind, low), ...dan, ...lao, bitePart(kind, low)].filter((p) => p !== null);
}

export const partBytes = (p: MonFxPart): number => p.w * p.h * p.count * 4;

/** Hình vẽ hướng sang phải; hướng sang trái thì lật dọc để mặt sáng vẫn ở trên. */
export const facesLeft = (angle: number): boolean => Math.cos(angle) < 0;
/** Tỉ lệ dọc của tờ vẽ hướng PHẢI khi xoay theo `rotation`: âm (soi gương qua neo) khi đánh sang trái, không thì đầu thú nằm ngửa. */
export const uprightScale = (rotation: number, scale: number): number =>
  facesLeft(rotation) ? -scale : scale;

/** Số thứ tự trong texture của khung `f`: bậc Thấp lấy khung giữ lại gần nhất không muộn hơn `f`. */
function picked(f: number, pick: readonly number[] | undefined): number {
  if (!pick) return f;
  let i = pick.length - 1;
  while (i > 0 && pick[i]! > f) i--;
  return i;
}

/** Khung bay của đạn sau `elapsed` ms (lặp). */
export const flyFrame = (elapsed: number, { fly }: BoltArt = BOLT_ART): number =>
  picked(Math.floor(Math.max(0, elapsed) / fly.ms) % fly.count, fly.pick);

/** Khung trúng sau `since` ms kể từ lúc trúng; `null` khi đã hết. */
export function hitFrame(since: number, { hit }: BoltArt = BOLT_ART): number | null {
  const k = Math.floor(Math.max(0, since) / hit.ms);
  return k < hit.count ? picked(k, hit.pick) : null;
}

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
