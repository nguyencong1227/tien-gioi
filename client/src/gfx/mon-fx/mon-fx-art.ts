/**
 * Hình đòn của quái THƯỜNG (#2942; người dùng duyệt 25/12, mục 106): đạn theo hệ (DQ-01..08) và vệt đòn gần theo loài + hệ (VQ-01..07). Phần THUẦN: loài nào dùng tờ nào, khung nào.
 * Tờ ở `assets/mon-fx/` là bản sao byte-giống `docs/art/tu-lam/<mã>/T.png` (`npm run cong -w client`; test canh). Trùm, hệ chưa có hình, tờ chưa về, bậc Thấp: giữ hình vẽ bằng nét cũ.
 */
import { MONSTER_BY_ID, PLAYER_RADIUS, SKILLS } from "@tien-gioi/shared";

/** Đạn: ô 64x40, tâm đạn (40, 20), hướng sang phải; 8 khung bay (lặp) rồi 6 khung trúng. */
export const BOLT_ART = { w: 64, h: 40, ax: 40, ay: 20, fly: 8, flyMs: 60, hit: 6, hitMs: 50 };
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

export const MELEE_SHEETS: Readonly<
  Record<
    string,
    {
      elements: readonly string[];
      kinds: readonly string[];
      /** Bỏ trống = `MELEE_ART` */
      art?: MeleeArt;
    }
  >
> = {
  "vq-01": {
    elements: ["none", "kim", "moc", "hoa", "tho", "bang"],
    kinds: [
      "ho",
      "ngan_ho",
      "nhi_vi_linh_ho",
      "hong_diep_ho",
      "ngu_vi_yeu_ho",
      "cuu_vi_thien_ho",
      "hung_au",
      "hung_non",
      "thiet_bi_hung",
      "ban_son_hung",
      "kim_boi_hung",
      "thai_nhac_hung",
      "hung_u_lanh",
      "ho_au",
      "bach_van_thieu_ho",
      "ho_van",
      "ho_kim_cuong",
      "bach_van_manh_ho",
      "ho_liet_vuong",
      "bach_ngach_ho",
    ],
  },
  "vq-02": {
    elements: ["none", "thuy", "hoa", "phong", "bang"],
    kinds: [
      "tho",
      "lang",
      "da_lang",
      "han_lang",
      "huyet_nguyet_lang",
      "xich_diem_lang",
      "thuong_nguyet_lang",
      "ngan_nguyet_lang",
      "nga_quy",
      "han_giao_au",
      "huyen_bang_giao",
      "han_giao_ho_ve",
      "tan_anh_giao",
      "boi_son_quy",
    ],
  },
  "vq-03": {
    elements: ["none", "moc", "thuy"],
    kinds: ["ran_con", "thanh_lan_mang", "xa_tram", "bich_lan_xa", "xa_ma_mang", "kim_lan_mang"],
  },
  "vq-04": {
    elements: ["kim", "hoa", "am"],
    kinds: [
      "luyen_huyet_de_tu",
      "am_binh",
      "thiet_giap_am_binh",
      "am_tuong",
      "tan_anh_am_binh",
      "co_chien_khoi_binh",
    ],
  },
  "vq-05": {
    elements: ["tho", "am"],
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
  "vq-06": {
    elements: ["none", "kim", "moc", "tho"],
    kinds: [
      "thach_quy",
      "cot_tuong",
      "co_chien_khoi_loi",
      "da_vien",
      "vien_con",
      "vien_tinh_anh",
      "bach_mi_vien_ton",
      "tran_mon_thach_tuong",
      "co_an_linh",
    ],
  },
  "vq-07": {
    elements: ["none", "tho", "am"],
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
  sheet: string;
  w: number;
  h: number;
  from: number;
  count: number;
  total: number;
}

export function boltPart(element: unknown): MonFxPart | null {
  if (typeof element !== "string" || !Object.hasOwn(BOLT_SHEET, element)) return null;
  const sheet = BOLT_SHEET[element]!;
  const { w, h, fly, hit } = BOLT_ART;
  return { key: `mf:${sheet}`, sheet, w, h, from: 0, count: fly + hit, total: fly + hit };
}

/** Khuôn của tờ đòn gần mà loài này dùng. */
export const meleeArt = (kind: string | undefined): MeleeArt =>
  MELEE_SHEETS[(kind !== undefined && MELEE_OF.get(kind)) || ""]?.art ?? MELEE_ART;

export function meleePart(kind: string | undefined): MonFxPart | null {
  const sheet = kind === undefined ? undefined : MELEE_OF.get(kind);
  if (!sheet) return null;
  const { elements } = MELEE_SHEETS[sheet]!;
  const element = MONSTER_BY_ID[kind!]?.element ?? "none";
  const i = elements.indexOf(element);
  if (i < 0) return null;
  const { w, h, count } = meleeArt(kind);
  const total = elements.length * count;
  return { key: `mf:${sheet}:${element}`, sheet, w, h, from: i * count, count, total };
}

/** Tầm đánh gần của loài, tính tới TÂM người chơi (như `monsters.ts` của máy chủ); loài lạ: `undefined`. */
export function meleeReach(kind: string | undefined): number | undefined {
  if (kind === undefined || !Object.hasOwn(MONSTER_BY_ID, kind)) return undefined;
  return MONSTER_BY_ID[kind]!.attackRange + PLAYER_RADIUS;
}

/** Tờ vẽ vừa tầm NGẮN NHẤT của nhóm loài dùng nó (`don-gan.mjs`): loài tầm dài hơn thì đẩy vệt ra trước bấy nhiêu px (mục 128). */
const SHEET_REACH = new Map(
  Object.entries(MELEE_SHEETS).map(([sheet, s]) => [
    sheet,
    Math.min(...s.kinds.map((k) => meleeReach(k)!)),
  ]),
);
export function meleeShift(kind: string | undefined): number {
  const sheet = kind === undefined ? undefined : MELEE_OF.get(kind);
  return sheet ? meleeReach(kind)! - SHEET_REACH.get(sheet)! : 0;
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

/** Mọi phần hình một loài quái dùng tới. */
export function partsOfKind(kind: string): MonFxPart[] {
  return [meleePart(kind), boltPart(BOLT_OF.get(kind))].filter((p) => p !== null);
}

export const partBytes = (p: MonFxPart): number => p.w * p.h * p.count * 4;

/** Hình vẽ hướng sang phải; hướng sang trái thì lật dọc để mặt sáng vẫn ở trên. */
export const facesLeft = (angle: number): boolean => Math.cos(angle) < 0;
/** Tỉ lệ dọc của tờ vẽ hướng PHẢI khi xoay theo `rotation`: âm (soi gương qua neo) khi đánh sang trái, không thì đầu thú nằm ngửa. */
export const uprightScale = (rotation: number, scale: number): number =>
  facesLeft(rotation) ? -scale : scale;

/** Khung bay của đạn sau `elapsed` ms. */
export const flyFrame = (elapsed: number): number =>
  Math.floor(Math.max(0, elapsed) / BOLT_ART.flyMs) % BOLT_ART.fly;

/** Khung trúng sau `since` ms kể từ lúc trúng; `null` khi đã hết. */
export function hitFrame(since: number): number | null {
  const k = Math.floor(Math.max(0, since) / BOLT_ART.hitMs);
  return k < BOLT_ART.hit ? BOLT_ART.fly + k : null;
}

/** Khung đòn gần; giảm chuyển động thì đứng ở khung vung hết tầm. `null` khi đã hết. */
export function meleeFrame(
  since: number,
  still: boolean,
  art: MeleeArt = MELEE_ART,
): number | null {
  const k = Math.floor(Math.max(0, since) / art.ms);
  if (k >= art.count) return null;
  return still ? art.still : k;
}
