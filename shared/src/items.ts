// Vật phẩm, bảng rơi đồ, túi đồ: hợp đồng giữa client và server (Sprint 1).
// Server quyết định mọi thứ (rơi gì, nhặt được không, dùng được không); client chỉ hiển thị.

import { SKILL_BOOK_ITEMS, bookIdOf } from "./books";
import { STAT_CAPS } from "./stat-caps";
import type { Element, StatusId } from "./skills";
import { OWNER_GEAR_ITEMS } from "./owner-gear";

export type ItemType = "consumable" | "material" | "equip" | "book";
/** 0 phàm phẩm, 1 linh phẩm, 2 bảo phẩm, 3 tiên phẩm, 4 thần phẩm */
export type Rarity = 0 | 1 | 2 | 3 | 4;

export const RARITY_NAMES = [
  "Phàm phẩm",
  "Linh phẩm",
  "Bảo phẩm",
  "Tiên phẩm",
  "Thần phẩm",
] as const;
/** Màu gợi ý cho viền ô / hiệu ứng nhấp nháy đồ rơi */
export const RARITY_COLORS = [0xc9c4b8, 0x6fcf73, 0x4fa3ff, 0xc277ff, 0xffb23f] as const;

/**
 * Hiệu ứng khi dùng. pct tính theo giá trị tối đa (khí huyết, linh lực, thanh tu vi của bậc hiện tại).
 * `maxExp` (chỉ đan tu vi): trần tuyệt đối số tu vi mỗi viên. Thanh tu vi lớn dần theo cảnh giới (Kim Đan 48000 so với Trúc Cơ ~5000),
 * nên "5% thanh" tăng theo mà tu vi từ quái không tăng kịp: không có trần thì Tụ Khí Đan thành đường tắt ở Kim Đan
 * (docs/CAN_BANG.md mục "Kim Đan trước M6": một thanh Xích Mãng 60 -> 24 phút). Dùng `expPillGain` để tính, không tự nhân `pct`.
 */
export type ItemEffect =
  | { kind: "healHp"; pct: number }
  | { kind: "healMp"; pct: number }
  | { kind: "exp"; pct: number; maxExp?: number }
  /**
   * Nghề nhỏ (#514): dùng vật phẩm thì GẮN trạng thái CÓ LỢI `id` lên người dùng (đan hộ đạo `dao_ho`; sau này phù / đan tăng cường), thời gian
   * `ms`, cường độ `ratio`. Máy chủ KHÔNG tin số trong dữ liệu: kẹp bằng `clampStatusEffect` theo `STATUSES` (`maxMs`, `maxRatio`).
   * `forRealm` (chỉ đan hộ đạo): cảnh giới đang đứng ở đỉnh để đột phá lên `forRealm + 1`; đan sai bậc bị từ chối, KHÔNG trừ đan.
   */
  | { kind: "status"; id: StatusId; ratio: number; ms: number; forRealm?: number };

/**
 * Những chuỗi người chơi phải thấy trong `desc` của vật phẩm có `ItemEffect` kind `status`: phần trăm làm tròn ("12%" hoặc "12 %", chấp nhận cả hai
 * kiểu viết) và thời gian ("900 giây", thêm "15 phút" khi chẵn phút). `pct` rỗng khi `ratio` làm tròn về 0 (không có số để nêu).
 */
export function statusEffectFigures(e: { ratio: number; ms: number }): {
  pct: string[];
  time: string[];
} {
  const p = Math.round(e.ratio * 100);
  const secs = Math.round(e.ms / 1000);
  const time = [`${secs} giây`];
  if (secs > 0 && secs % 60 === 0) time.push(`${secs / 60} phút`);
  return { pct: p > 0 ? [`${p}%`, `${p} %`] : [], time };
}

/**
 * `desc` có chứa `figure` như MỘT SỐ NGUYÊN VẸN không: ký tự đứng ngay trước không được là chữ số / dấu thập phân (`.`, `,`), để "12%" không khớp
 * "112%" hay "0,12%" và "15 phút" không khớp "115 phút".
 */
function hasFigure(desc: string, figure: string): boolean {
  for (let i = desc.indexOf(figure); i >= 0; i = desc.indexOf(figure, i + 1)) {
    if (i === 0 || !/[\d.,]/.test(desc[i - 1])) return true;
  }
  return false;
}

/** `desc` có nêu ĐÚNG con số của hiệu ứng trạng thái không (xem `statusEffectFigures`): D viết tay, A chỉnh số thì lệch; test hợp đồng bắt. */
export function statusDescMatches(desc: string, e: { ratio: number; ms: number }): boolean {
  const f = statusEffectFigures(e);
  return (
    (f.pct.length === 0 || f.pct.some((s) => hasFigure(desc, s))) &&
    f.time.some((s) => hasFigure(desc, s))
  );
}

/** Tu vi một viên đan tu vi cho khi thanh tu vi tối đa là `expMax`: `round(expMax * pct)`, cắt ở `maxExp` nếu có; luôn số nguyên >= 0. */
export function expPillGain(effect: { pct: number; maxExp?: number }, expMax: number): number {
  const raw = Number.isFinite(expMax) && expMax > 0 ? Math.round(expMax * effect.pct) : 0;
  const cap =
    effect.maxExp !== undefined && Number.isFinite(effect.maxExp)
      ? Math.max(0, Math.floor(effect.maxExp))
      : Infinity;
  return Math.max(0, Math.min(raw, cap));
}

// ---------- Trang bị (Sprint 3) ----------

/**
 * Sáu ô trang bị (M7.4, #505; hợp đồng ở `docs/THIET_KE_NHAN_VAT_6_O.md` mục 8). Ba ô đầu CÔNG KHAI (ai cũng thấy để vẽ ngoại hình, trường `Player.weapon / robe /
 * talisman`); ba ô sau (hài, ngọc bội, pháp bảo) là RIÊNG của chủ (`Player.boots / jade / treasure` với `@view(TAG_OWNER)`: không đổi ngoại hình, người khác không nhận byte nào).
 */
export type PublicEquipSlot = "weapon" | "robe" | "talisman";
export type OwnerEquipSlot = "boots" | "jade" | "treasure";
export type EquipSlot = PublicEquipSlot | OwnerEquipSlot;
/** Thứ tự hiển thị trong bảng nhân vật (lưới 3 x 2: ba ô công khai trên, ba ô riêng dưới) */
export const EQUIP_SLOTS: EquipSlot[] = ["weapon", "robe", "talisman", "boots", "jade", "treasure"];
/** Ô CÔNG KHAI (có trong state cho mọi người) */
export const PUBLIC_EQUIP_SLOTS: readonly PublicEquipSlot[] = ["weapon", "robe", "talisman"];
/** Ô RIÊNG của chủ (chỉ chủ nhận, qua `StateView`) */
export const OWNER_EQUIP_SLOTS: readonly OwnerEquipSlot[] = ["boots", "jade", "treasure"];
export const EQUIP_SLOT_NAMES: Record<EquipSlot, string> = {
  weapon: "Vũ khí",
  // "Áo bào" (không phải "Pháp bào"): nhãn cũ chỉ khác "Pháp bảo" (ô 6) đúng một dấu, thẻ viết hoa "PHÁP BÀO" / "PHÁP BẢO" dễ đọc nhầm (nit của A ở #646)
  robe: "Áo bào",
  talisman: "Hộ phù",
  boots: "Hài",
  jade: "Ngọc bội",
  treasure: "Pháp bảo",
};

/**
 * Cảnh giới (`realm`) tối thiểu để dùng một ô; ô vắng khỏi bảng = mở từ đầu. Pháp bảo mở từ Kim Đan (`realm` 3). MỘT bảng cho server (từ chối mặc, bỏ qua chỉ số của ô
 * chưa mở trong `equipBonus` khi truyền `realm`) và client (ghi "Mở ở Kim Đan", khoá thẻ).
 */
export const EQUIP_SLOT_UNLOCK_REALM: Readonly<Partial<Record<EquipSlot, number>>> = {
  treasure: 3,
};

/** Ô `slot` đã mở ở cảnh giới `realm`? Ô lạ / `realm` không hữu hạn: chưa mở. */
export function equipSlotOpen(slot: unknown, realm: number): boolean {
  if (typeof slot !== "string" || !(EQUIP_SLOTS as string[]).includes(slot)) return false;
  if (!Number.isFinite(realm)) return false;
  const need = EQUIP_SLOT_UNLOCK_REALM[slot as EquipSlot];
  return need === undefined || realm >= need;
}

/** Chỉ số cộng thêm (cộng thẳng vào chỉ số gốc, không nhân) */
export interface EquipStats {
  atk?: number;
  hp?: number;
  mp?: number;
  /** px/giây */
  speed?: number;
  /** Điểm bạo kích (%, M7.4): tổng từ trang bị kẹp theo `STAT_CAPS.crit` */
  crit?: number;
  /** Giảm hồi chiêu (%, M7.4): tổng từ trang bị kẹp theo `STAT_CAPS.cdr` */
  cdr?: number;
  /** Giảm sát thương nhận (%, M7.4): tổng từ trang bị kẹp theo `STAT_CAPS.guard` */
  guard?: number;
}

// Trần ba chỉ số phần trăm của trang bị: định nghĩa ở `stat-caps.ts` (tệp lá, tránh vòng import với `skills.ts`), xuất lại ở đây.
export { STAT_CAPS };

export interface EquipDef {
  slot: EquipSlot;
  stats: EquipStats;
  /** Cảnh giới tối thiểu để mặc: realm + tier (so theo stepOf) */
  reqRealm: number;
  reqTier: number;
  /** Chỉ có ở món của ô `treasure` (pháp bảo, M7.4): nội tại đặc biệt, tra bằng `treasureOf`; server thực thi (`systems/treasure.ts`) */
  treasure?: TreasureId;
}

/**
 * Đồ đang mặc: itemId theo từng ô, "" = trống. Ba ô công khai (`weapon`, `robe`, `talisman`) server đặt thẳng trên Player trong state nên client đọc từ chính player;
 * ba ô riêng (`boots`, `jade`, `treasure`) cũng nằm trên Player nhưng CHỈ CHỦ nhận (`@view(TAG_OWNER)`): client chỉ đọc được của chính mình. Trong KIỂU, ba ô riêng
 * là TUỲ CHỌN trong kiểu và trong `emptyEquipment()` (vắng hoặc `""` = trống): mã dựng `Equipment` ba khoá, file lưu cũ và test cũ vẫn nguyên; mọi hàm đọc (`equipBonus`,
 * `sanitizeEquipment`...) coi ô vắng là trống, và duyệt cả sáu ô bằng `EQUIP_SLOTS`.
 */
export type Equipment = Record<PublicEquipSlot, string> & Partial<Record<OwnerEquipSlot, string>>;

export function emptyEquipment(): Equipment {
  return { weapon: "", robe: "", talisman: "" };
}

export interface ItemDef {
  id: string;
  name: string;
  type: ItemType;
  /** Số lượng tối đa trong một ô túi */
  stack: number;
  rarity: Rarity;
  desc: string;
  /** Chỉ có ở đan dược */
  effect?: ItemEffect;
  /** Hồi chiêu sau khi dùng (ms), tính riêng cho từng loại vật phẩm */
  cooldown?: number;
  /** Chỉ có ở trang bị (type "equip", stack 1) */
  equip?: EquipDef;
  /** Chỉ có ở kinh quyển (type "book", M7): id `SkillDef` mà dùng quyển sẽ học (hoặc +1 tầng nếu đã học). Tra bằng `skillOf`. */
  teaches?: string;
  /** Màu ảnh tạm (trước khi có asset thật) */
  color: number;
}

export const ITEMS: ItemDef[] = [
  // ---------- Đan dược ----------
  {
    id: "hoi_huyet_dan",
    name: "Hồi Huyết Đan",
    type: "consumable",
    stack: 20,
    rarity: 0,
    desc: "Hồi 40% khí huyết.",
    effect: { kind: "healHp", pct: 0.4 },
    cooldown: 8_000,
    color: 0xd9433b,
  },
  {
    id: "hoi_linh_dan",
    name: "Hồi Linh Đan",
    type: "consumable",
    stack: 20,
    rarity: 0,
    desc: "Hồi 50% linh lực.",
    effect: { kind: "healMp", pct: 0.5 },
    cooldown: 8_000,
    color: 0x3b7bd9,
  },
  {
    id: "tu_khi_dan",
    name: "Tụ Khí Đan",
    type: "consumable",
    stack: 10,
    rarity: 1,
    desc: "Tăng 5% thanh tu vi của bậc hiện tại (tối đa 300 tu vi mỗi viên).",
    // Hiếm: chỉ rơi từ Hắc Hổ / Xích Mãng và thưởng nhiệm vụ (xem docs/CAN_BANG.md). Trần 300: bằng ~mức lớn nhất 5% thanh cho tới
    // hết Trúc Cơ (5819 x 5% = 291) nên KHÔNG đổi gì ở Luyện Khí / Trúc Cơ; từ Kim Đan thanh lớn hơn nhiều, trần giữ đan không thành đường tắt
    effect: { kind: "exp", pct: 0.05, maxExp: 300 },
    cooldown: 60_000,
    color: 0xe8c547,
  },
  {
    id: "dai_hoi_huyet_dan",
    name: "Đại Hồi Huyết Đan",
    type: "consumable",
    stack: 20,
    rarity: 2,
    desc: "Hồi 70% khí huyết.",
    effect: { kind: "healHp", pct: 0.7 },
    cooldown: 10_000,
    color: 0xe0554d,
  },
  {
    id: "dai_hoi_linh_dan",
    name: "Đại Hồi Linh Đan",
    type: "consumable",
    stack: 20,
    rarity: 2,
    desc: "Hồi 70% linh lực.",
    effect: { kind: "healMp", pct: 0.7 },
    cooldown: 10_000,
    color: 0x4f8fe6,
  },
  // Đan lấp khe Trúc Cơ (đợt 1 Lò Đan, #2026): hồi máu / linh lực ở mức GIỮA đan cấp 1 (40/50%) và cấp 2 (70%),
  // để người Trúc Cơ có bước trung gian trước khi mở khóa đan cấp 2. Nguyên liệu là đồ quái rơi ĐÃ CÓ (vay_mang / da_ho,
  // vùng Trúc Cơ); công thức ở Lò đan (`DAO_HO_RECIPES` mở rộng). Giá bán neo giữa đan cấp 1 (sellPrice 6) và cấp 2 (30).
  // Nguồn: nhóm đan hồi `hoan_hon` / `tai_tao` / `tu_linh` / `ngung_nguyen` của Vạn Kiếp Tu Tiên, đổi số cho cân bằng
  // (docs/NGUON_NOI_DUNG.md mục 3). Đan hồi linh nguồn `ngung_nguyen_dan` (Ngưng Nguyên) đổi tên hiển thị thành
  // "Nạp Linh Đan" vì nhãn ô nhanh `quickLabel` ("Ngưng Nguyên" = 12 ký) tràn ô 48 px (giới hạn 9); "Tụ Linh" (7) giữ.
  {
    id: "hoan_hon_dan",
    name: "Hoàn Hồn Đan",
    type: "consumable",
    stack: 20,
    rarity: 1,
    desc: "Hồi 55% khí huyết.",
    effect: { kind: "healHp", pct: 0.55 },
    cooldown: 9_000,
    color: 0xdb6050,
  },
  {
    id: "tai_tao_dan",
    name: "Tái Tạo Đan",
    type: "consumable",
    stack: 20,
    rarity: 1,
    desc: "Hồi 60% khí huyết.",
    effect: { kind: "healHp", pct: 0.6 },
    cooldown: 9_000,
    color: 0xdf5848,
  },
  {
    id: "tu_linh_dan",
    name: "Tụ Linh Đan",
    type: "consumable",
    stack: 20,
    rarity: 1,
    desc: "Hồi 57% linh lực.",
    effect: { kind: "healMp", pct: 0.57 },
    cooldown: 9_000,
    color: 0x4f82dc,
  },
  {
    id: "nap_linh_dan",
    name: "Nạp Linh Đan",
    type: "consumable",
    stack: 20,
    rarity: 1,
    desc: "Hồi 63% linh lực.",
    effect: { kind: "healMp", pct: 0.63 },
    cooldown: 9_000,
    color: 0x5590e0,
  },
  // Đan bạo phát (đợt 2 Lò Đan, #2026 PR 2): uống giữa trận để GẮN `empower` — nhân sát thương GÂY RA của MỌI chiêu
  // (không áp đòn thường) trong 8 giây. Cơ chế empower là của game (mục 51, `statusEmpowerMult`, trần +50%); đan chỉ là
  // cách tiêu tốn cung cấp nó. Nguồn: nhóm đan `bao_phat` (bạo phát) của Vạn Kiếp Tu Tiên — `tran.bao_phat` N lượt đòn
  // nặng gấp rưỡi — ánh xạ sang `empower` theo thời gian; mô hình single-effect của game KHÔNG giữ được hiệu ứng phụ
  // (hồi máu / linh lực / tự hại) nên chỉ giữ phần bùng nổ sát thương. Nguyên liệu là đồ quái rơi ĐÃ CÓ đúng bậc (LK:
  // quái Lạc Hà; TC: quái Lạc Hà / Hắc Phong); phí `coin` là chỗ xả Linh thạch, luôn > NỬA giá bán thành phẩm.
  // `cooldown` 9000 nằm GIỮA đan cấp 1 (8000) và cấp 2 (10000) — test giữ (luyen-dan-pr2.test.ts). Bán được (khác đan hộ
  // đạo / phù sellPrice 0), nên `coin` phải >> sellPrice để luyện rồi bán KHÔNG lời.
  {
    id: "trang_dam_dan",
    name: "Tráng Đảm Đan",
    type: "consumable",
    stack: 20,
    rarity: 1,
    desc: "Cường lực: tăng 20% sát thương chiêu trong 8 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "empower", ratio: 0.2, ms: 8_000 },
    cooldown: 9_000,
    color: 0xe08a3a,
  },
  {
    id: "bao_huyet_dan",
    name: "Bạo Huyết Đan",
    type: "consumable",
    stack: 20,
    rarity: 1,
    desc: "Cường lực: tăng 25% sát thương chiêu trong 8 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "empower", ratio: 0.25, ms: 8_000 },
    cooldown: 9_000,
    color: 0xc9531f,
  },
  {
    id: "loi_am_dan",
    name: "Lôi Âm Đan",
    type: "consumable",
    stack: 20,
    rarity: 2,
    desc: "Cường lực: tăng 30% sát thương chiêu trong 8 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "empower", ratio: 0.3, ms: 8_000 },
    cooldown: 9_000,
    color: 0xd99a2a,
  },
  // ---------- Nguyên liệu ----------
  {
    id: "long_tho",
    name: "Lông thỏ",
    type: "material",
    stack: 99,
    rarity: 0,
    desc: "Lông mềm của Linh Thố.",
    color: 0xf4efe2,
  },
  {
    id: "nanh_soi",
    name: "Nanh sói",
    type: "material",
    stack: 99,
    rarity: 0,
    desc: "Nanh sắc của Hôi Lang.",
    color: 0xdcd6c8,
  },
  {
    id: "da_ho",
    name: "Da hổ",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Tấm da dày của Hắc Hổ.",
    color: 0x5a4a3a,
  },
  {
    id: "vay_mang",
    name: "Vảy mãng",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Vảy đỏ thẫm của Xích Mãng.",
    color: 0xb3262a,
  },
  // Nguyên liệu Kim Đan (M6, #403): mỗi loài một thứ, trùm Hắc Giao rơi Giao Lân
  {
    id: "suong_mao",
    name: "Sương mao",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Lông mảnh như sương của Sương Hồ, lạnh và nhẹ.",
    color: 0xcfe3ea,
  },
  {
    id: "quy_giap",
    name: "Quy giáp",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Mai cứng của Thạch Quy, phủ rêu xanh.",
    color: 0x6e8060,
  },
  {
    id: "doc_nang",
    name: "Độc nang",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Túi độc của Độc Thiềm, chớ làm vỡ.",
    color: 0x7a5fa0,
  },
  {
    id: "giao_lan",
    name: "Giao lân",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Vảy đen biếc của Hắc Giao, cứng hơn cả vảy mãng.",
    color: 0x1f3a52,
  },
  // Linh dược Động phủ (#3560, mục 121 B3 lát 2): bốn thảo dược TRỒNG được trong luống (thu từ `dong-phu`), KHÔNG rơi
  // từ quái, KHÔNG bán được cho NPC (không vào ITEM_VALUE -> sellPrice 0; miễn giá ở data-integrity.test.ts `khong_gia`).
  // Mỗi loại là nguyên liệu của một công thức luyện ở Lò đan (`DONG_PHU_HERB_RECIPES`). Thứ tự 0..3 khớp hình động phủ N vẽ
  // (nấm chi đỏ / sâm / lan băng / cúc vàng). Tên trung tính, không chữ Hán, không từ nước ngoài.
  {
    id: "nam_chi_do",
    name: "Nấm Chi Đỏ",
    type: "material",
    stack: 99,
    rarity: 0,
    desc: "Nấm chi mọc dưới tán ẩm, mũ đỏ thẫm. Thảo dược Luyện Khí dễ trồng nhất.",
    color: 0xd23f3f,
  },
  {
    id: "sam",
    name: "Sâm",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Rễ sâm lá xoè chứa linh khí. Bồi bổ khí huyết, thu hoạch chậm hơn nấm.",
    color: 0xd8b878,
  },
  {
    id: "lan_bang",
    name: "Lan Băng",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Loài lan nở trong sương lạnh, cánh trong như băng. Thảo dược Trúc Cơ giá trị.",
    color: 0xa8d8ea,
  },
  {
    id: "cuc_vang",
    name: "Cúc Vàng",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Cúc vàng nở muộn, hương thanh. Thảo dược Kim Đan hiếm, dùng luyện đan bậc cao.",
    color: 0xf0c530,
  },
  // Nguyên liệu Nguyên Anh (M7.5c, #506): mỗi loài ở Hàn Vân Lĩnh một thứ, trùm Thiên Hàn Vương rơi Châu (nguyên liệu vũ khí bộ IV)
  {
    id: "han_lang_mao",
    name: "Hàn Lang mao",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Lông sói lạnh buốt, kết sương ngay trong lòng bàn tay.",
    color: 0xbcd8f0,
  },
  {
    id: "phong_nha_vu",
    name: "Phong Nha vũ",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Lông chim săn nanh thép, cứng sắc như lưỡi dao mỏng.",
    color: 0xb8bcc8,
  },
  {
    id: "tuong_cot",
    name: "Tượng cốt",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Xương voi cổ phủ tuyết, nặng và bền hơn mai rùa đá.",
    color: 0xe0d4b8,
  },
  {
    id: "doc_tuoc_nang",
    name: "Độc tước nang",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Túi độc của Độc Tước, tím sẫm, đừng để vỡ trong túi.",
    color: 0x7ab060,
  },
  {
    id: "thien_han_chau",
    name: "Thiên Hàn châu",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Viên châu băng kết tinh từ hàn khí của Thiên Hàn Vương, lạnh tới tận linh hồn.",
    color: 0x4a9ed8,
  },
  // Nguyên liệu riêng của Hùng tộc ở U Hùng Lĩnh (#2526 lát Hùng-A3, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 9.5): nguồn `item.yeu_bi` / `item.hung_dam` / `item.hung_chuong` / `item.thai_nhac_hung_dom` (`NGUON_NOI_DUNG.md` mục 3).
  {
    id: "hung_bi",
    name: "Tuyết Hùng Bì",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Da gấu tuyết dày, lông trắng xám còn vương hơi lạnh. Thợ may pháp y thu mua.",
    color: 0xd8e4ec,
  },
  {
    id: "hung_dam",
    name: "Hùng Đảm",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Mật gấu phơi khô, đắng chát. Đan sư dùng làm dẫn thuốc trị thương.",
    color: 0x6a7a2a,
  },
  {
    id: "hung_chuong",
    name: "Hùng Chưởng",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Bàn tay gấu yêu, chai dày như đá. Đan sư lấy gân ở trong.",
    color: 0x7a5232,
  },
  {
    id: "thai_nhac_dam",
    name: "Thái Nhạc Hùng Đởm",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mật gấu núi đã sống nghìn năm, nặng như đá, vỏ ánh nâu vàng.",
    color: 0xb8902a,
  },
  // Nguyên liệu riêng của Hổ tộc ở Liệt Hổ Hoang (#2439 lát Hổ-A3, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 10.5): nguồn `item.yeu_bi` / `item.ho_cop_nha` / `item.ho_cot` (`NGUON_NOI_DUNG.md` mục 3).
  {
    id: "ho_bi",
    name: "Hổ Bì",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Da hổ yêu đã lột, vằn đen còn rõ, sờ vào vẫn thấy âm ấm yêu khí. Thợ may pháp y thu mua.",
    color: 0xd89048,
  },
  {
    id: "ho_nha",
    name: "Hổ Nha",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Răng nanh cọp yêu, dài bằng ngón tay. Người Liệt Hổ Hoang đeo làm bùa; ai đeo nanh hổ mà thua trận thì bị cười cả đời.",
    color: 0xf0e8d0,
  },
  {
    id: "ho_cot",
    name: "Hổ Cốt",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Xương hổ già, gõ lên còn ngân. Ngâm rượu bổ khí huyết.",
    color: 0xcfc4a0,
  },
  // Nguyên liệu riêng của Viên tộc ở Linh Viên Sơn (#2472 lát Viên-A3, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 11.5): nguồn `item.vien_mao` / `item.vien_tam_huyet` / `item.xuyen_bich_giac` (`NGUON_NOI_DUNG.md` mục 3).
  {
    id: "vien_mao",
    name: "Viên Mao",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Lông vượn xám dài, dai như sợi gai. Thợ làm bút bó làm bút vẽ phù, nét không bị xơ.",
    color: 0xa8a49c,
  },
  {
    id: "vien_tam_huyet",
    name: "Viên Tâm Huyết",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Huyết tim vượn đã nghe kinh trăm năm, trong mà ấm. Đan sư dùng ổn định tâm thần.",
    color: 0xc0303c,
  },
  {
    id: "xuyen_bich_giac",
    name: "Xuyên Bích Giác",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Mẩu sừng xoắn, đầu mòn nhẵn như từng húc thủng vách đá.",
    color: 0x7aa8a0,
  },
  // Nguyên liệu Hóa Thần của Lang Hoang (D1 #1466 lát A2, `docs/QUAI_HOA_THAN_DE_XUAT.md` mục 5.1): bốn món từ sáu loài sói; nguồn ý: Yêu Bì, Lang Nha, Lang Vương Cốt, Thiên Lang Hồn Tinh (`NGUON_NOI_DUNG.md` mục 3).
  // Độ hiếm 3 (Nguyên Anh 2): hồn tinh và cốt chỉ rơi từ sói già, hiếm hơn.
  {
    id: "bi_lang_hoang",
    name: "Da Lang Hoang",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Da sói thảo nguyên, dày và dai, vương mùi gió khô.",
    color: 0xb09a7a,
  },
  {
    id: "nanh_nguyet",
    name: "Nanh Trăng",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Nanh sói ánh bạc như vành trăng non, cứng hơn thép tôi.",
    color: 0xdfe6f0,
  },
  {
    id: "cot_lang_vuong",
    name: "Cốt Lang Vương",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Xương sống sói già, mỗi đốt khắc sẵn vân như chữ cổ; đêm trăng cả khúc xương tỏa ánh xanh.",
    color: 0x9fd8c8,
  },
  {
    id: "hon_tinh_thien_lang",
    name: "Hồn Tinh Thiên Lang",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Hồn sói già kết thành viên tinh thể xanh trắng như sao Thiên Lang; đêm không trăng nó tự phát sáng.",
    color: 0xcfeee8,
  },
  // Vật phẩm CỐT TRUYỆN chương 5 (#1465 giai đoạn 2 lát 2, `docs/KICH_BAN_CHUONG_5_6.md` mục 6.2): nhiệm vụ `lang_hoang_duong_mau` lấy đi lúc trả. KHÔNG vào ITEM_VALUE
  // (sellPrice = 0): mảnh áo này là bằng chứng, không phải hàng hoá. Rơi CHẮC từ Thiên Lang Vương, đủ mảnh cho cả đội 3-4 người (`DROP_TABLES`).
  {
    id: "manh_ao_liet_duong",
    name: "Mảnh áo Liệt Dương",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mảnh áo choàng đỏ sẫm cháy từ trong ra ngoài, nhặt bên một xác sói; vạt còn lại thêu nửa vầng mặt trời.",
    color: 0xa8483a,
  },
  // Vật phẩm CỐT TRUYỆN chương 6 (#1465 giai đoạn 2 lát 3, `docs/KICH_BAN_CHUONG_5_6.md` mục 6.2): hai nhiệm vụ `uy_van_vao_thanh` / `uy_van_so_tran` lấy đi lúc trả. KHÔNG vào ITEM_VALUE (sellPrice = 0).
  // Rơi từ Huyết Ảnh và Huyết Mị (`DROP_TABLES`), đủ nhiều để gom sáu mảnh mỗi nhiệm vụ.
  {
    id: "manh_so_tran",
    name: "Mảnh sổ huyết trận",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mảnh giấy sổ dính máu khô, còn một nét chữ và nửa dấu đóng; ghép đủ các mảnh mới đọc được con số ghi trên đó.",
    color: 0x8a2a2a,
  },
  // Vật phẩm CỐT TRUYỆN chương 7 (#1663 lát 7-C, `docs/KICH_BAN_CHUONG_7_8.md` mục 3.2): nhiệm vụ `trieu_khu_dem_trieu_rut` lấy đi lúc trả. KHÔNG vào ITEM_VALUE (sellPrice 0). Rơi từ Hải U Linh (hồn nước giữ bia)
  // và Trầm Uyên Lão Giao (`DROP_TABLES`), đủ nhiều để gom sáu mảnh sau khi hạ hai mươi Hải U Linh.
  {
    id: "manh_bia_vuc_sau",
    name: "Mảnh bia vực sâu",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mảnh bia đá vỡ nhặt dưới đáy bãi triều, mặt còn vài nét khắc đếm ngày; ghép đủ các mảnh mới đọc được con số cuối.",
    color: 0x7a8a96,
  },
  // Vật phẩm CỐT TRUYỆN chương 8 (#1663 lát 8-C, `docs/KICH_BAN_CHUONG_7_8.md` mục 4.2): nhiệm vụ `u_hon_dien_hoang_chan_cua` lấy đi lúc trả. KHÔNG vào ITEM_VALUE (sellPrice 0). Hạt Hoàng Thủ Lăng rơi CHẮC 3-4 mảnh
  // (`DROP_TABLES`): đội 3-4 người, mỗi người cần một mảnh.
  {
    id: "manh_bia_chan_cua",
    name: "Mảnh bia chắn cửa",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mảnh bia sa thạch vỡ ra từ lăng Hạt Hoàng, còn nửa dòng khắc dở; ghép lại mới đọc trọn câu Hạt tộc khắc lên bia ba nghìn năm trước.",
    color: 0xc8a860,
  },
  // Vật phẩm CỐT TRUYỆN chương 9 (#1703 lát 9-C, `docs/KICH_BAN_CHUONG_9_10.md` mục 3.2): nhiệm vụ `kiem_trach_tan_bia` lấy đi lúc trả. KHÔNG vào ITEM_VALUE (sellPrice 0). Vạn Kiếm Oán Hồn và Ngũ Tổ Tàn Trận rơi CHẮC 3-4 mảnh
  // (`DROP_TABLES`): đội 3-4 người, mỗi người cần một mảnh.
  {
    id: "manh_tan_bia_kiem_trach",
    name: "Mảnh tàn bia Đoạn Thiên",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mảnh bia xám vỡ ra từ trận nhãn Ngũ Tổ, khắc năm cái tên, dòng cuối bị đục đi rồi khắc lại hai lần; ghép các mảnh lại mới đọc được ai đã khóa cửa trời.",
    color: 0x9aa4ae,
  },
  // Vật phẩm CỐT TRUYỆN chương 10 (#1703 lát 10-C, `docs/KICH_BAN_CHUONG_9_10.md` mục 4.2 / 4.3): nhiệm vụ lấy đi lúc trả. KHÔNG vào ITEM_VALUE (sellPrice 0). Mảnh xích phong ấn rơi từ Xích Ảnh Thủ (cày được một mình)
  // và rơi CHẮC từ Hổ Hoàng Tàn Hồn; lá khô rơi từ Tàn Ảnh Lang. Không trùng Khoen Xích Phong Ấn (nguyên liệu rèn bộ IX, bán được).
  {
    id: "manh_xich_phong_an",
    name: "Mảnh xích phong ấn",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mảnh vỡ của dây xích phong ấn dưới cửa trời, mặt khắc một dòng chữ nhỏ đã mòn; cầm lên thì cả bàn tay lạnh buốt, nghe như có người đếm năm ở đầu bên kia dây.",
    color: 0x8a96a8,
  },
  {
    id: "la_kho_hinh_cua",
    name: "Lá khô vẽ hình cánh cửa",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Chiếc lá hòe khô vàng, mặt lá có một nét mực vẽ hình cánh cửa treo lơ lửng; ai nhặt được cũng nhớ mang máng đã từng sống một đời khác.",
    color: 0xc8b060,
  },
  // Vật phẩm KỶ NIỆM của ba lựa chọn cuối (#1703 lát 10-E, `docs/THIET_KE_LUA_CHON_CUOI.md` mục 3): cùng sức mạnh (KHÔNG có, chỉ để lưu niệm), khác hình. Máy chủ trao MỘT lần cho mỗi (linh hồn, lựa chọn)
  // qua `grantRewards`; không rơi từ quái, không bán / rèn / đổi (không vào `ITEM_VALUE` > 0, `DROP_TABLES`, `RECIPES`, cửa hàng, nhiệm vụ). `FinalChoiceDef.keepsakeId` trỏ vào đây.
  {
    id: "an_phong_tiep",
    name: "Ấn Phong Tiếp",
    type: "material",
    stack: 1,
    rarity: 3,
    desc: "Chiếc ấn đá xám lạnh, mặt khắc hình ổ khoá còn khép. Ai giữ nó là người đã chọn giữ cánh cửa trời đóng thêm một đời: hồn vẫn quay vòng, nhưng Nhân giới còn nguyên linh khí.",
    color: 0x8a96a8,
  },
  {
    id: "an_mo_ra",
    name: "Ấn Mở Ra",
    type: "material",
    stack: 1,
    rarity: 3,
    desc: "Chiếc ấn đồng ám vàng, mặt khắc hình cánh cửa hé một khe sáng. Ai giữ nó là người đã chọn đứng về phía mở cửa: nếu cửa mở thật thì hồn lên được, và linh khí Nhân giới chảy theo.",
    color: 0xe0b860,
  },
  {
    id: "an_dung_nhin",
    name: "Ấn Đứng Nhìn",
    type: "material",
    stack: 1,
    rarity: 3,
    desc: "Chiếc ấn đá xám dựng ba bậc như bậc đá dưới chân cửa trời, trên cùng đặt một ngọn đèn nhỏ chưa tắt. Ai giữ nó là người đã chọn không chọn thay ai: cánh cửa ra sao thì ra vậy, bến vẫn còn, người vẫn qua sông.",
    color: 0x9c9caa,
  },
  // Nguyên liệu Hóa Thần của Uy Vân Kinh (D1 #1466 lát D2, `docs/QUAI_HOA_THAN_DE_XUAT.md` mục 5.1): hai món từ ma vật trong bãi; nguồn: Huyết Ảnh Tinh, Phi Cương Tủy (`NGUON_NOI_DUNG.md` mục 3).
  // Dùng để rèn hài và ngọc bội bộ V ở thợ rèn Mặc Lão Thiết (`recipes.ts`), nên không phải "nguyên liệu chết". Độ hiếm 3 như nguyên liệu Lang Hoang.
  {
    id: "huyet_anh_tinh",
    name: "Huyết Ảnh Tinh",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Giọt máu đông thành tinh thể đỏ sẫm khi Huyết Ảnh tan, soi lên đèn thấy bóng người quằn quại bên trong.",
    color: 0xb03a4a,
  },
  {
    id: "tuy_phi_cuong",
    name: "Tủy Phi Cương",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Tủy xương Cương Thi, đen đặc như nhựa, để trong hũ vẫn tự bò lên miệng hũ.",
    color: 0x7a8a7a,
  },
  // Nguyên liệu Luyện Hư của Triều Khư (#1663 lát 7-B1, `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5.1): năm món từ Giao tộc và hồn nước đáy Vĩnh Triều Hải; nguồn: Gân Giao Hàn, Giao Long Lân, Giao Long Giác,
  // Long Huyết Giao Cốt, Trầm Hồ Thi (`NGUON_NOI_DUNG.md` mục 3, tên viết lại). Dùng để rèn bộ VI ở thợ rèn Hải Lão Thiết (`recipes.ts`), nên không phải "nguyên liệu chết". Độ hiếm 3 như nguyên liệu Hóa Thần (xương long huyết 4).
  {
    id: "gan_giao_han",
    name: "Gân Giao Hàn",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Gân giao đóng váng sương, kéo dãn mà không đứt, thấm nước mặn cả năm không mục.",
    color: 0x8fc0d8,
  },
  {
    id: "lan_giao_long",
    name: "Lân Giao Long",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Vảy giao xanh huyền to bằng bàn tay, mép sắc như vành băng, gõ vào nghe tiếng chuông.",
    color: 0x2f5f95,
  },
  {
    id: "giac_giao_long",
    name: "Sừng Giao Long",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Sừng mầm của giao già, trong như pha lê, cầm lên thấy hơi lạnh chạy dọc cánh tay.",
    color: 0xcfe6f2,
  },
  {
    id: "cot_long_huyet",
    name: "Cốt Long Huyết",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Đốt xương sống đỏ sẫm như ngâm máu, giữa nước lạnh vẫn ấm nóng trong lòng bàn tay.",
    color: 0xb04a5a,
  },
  {
    id: "xac_tram_ho",
    name: "Xác Trầm Hồ",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Vớt từ chỗ nước chết đáy bãi: mảnh xác úng nước, trương phềnh, qua lửa lò mới sạch.",
    color: 0x6f8f86,
  },
  // Nguyên liệu Hợp Thể của U Hồn Điện (#1663 lát 8-B1, `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5.1): năm món từ Hạt tộc; nguồn: Hạt Độc Nang, Hạt Vương Độc Thích, Cửu Tiết Hạt Vĩ, Tử Sa Độc Tủy
  // (`NGUON_NOI_DUNG.md` mục 3, tên viết lại); Kim Đuôi Cát là món GỐC Tiên Giới. Dùng để rèn bộ VII ở thợ rèn Sa Lão Thiết (`recipes.ts`), nên không phải "nguyên liệu chết". Độ hiếm 3 như nguyên liệu Giao, riêng tủy Tử Sa 4 (chỉ từ hai trùm).
  {
    id: "nang_doc_hat",
    name: "Nang Độc Hạt",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Túi độc cắt từ đuôi hạt, cắt ra rồi vẫn còn nhỏ giọt; thợ rèn phải hơ qua lửa mới dám cầm, sai tay là rộp da.",
    color: 0x9aa84a,
  },
  {
    id: "gai_doc_hat_vuong",
    name: "Gai Độc Hạt Vương",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Gai cuối đuôi hạt vương, đen bóng, đầu gai ứa một giọt độc xanh không bao giờ khô; đặt lên bàn gỗ, mặt gỗ mục ngay chỗ ấy.",
    color: 0x5a7a4a,
  },
  {
    id: "duoi_cuu_tiet",
    name: "Đuôi Cửu Tiết",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Cả khúc đuôi chín đốt của hạt yêu già, đốt nào cũng còn co duỗi; độc xanh lục chảy ngầm trong vỏ, đêm tối nhìn như dòng lân tinh.",
    color: 0x6aa86a,
  },
  {
    id: "tuy_tu_sa",
    name: "Tủy Tử Sa",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Tủy tím trong ống độc của Hạt Vương, sánh như mật, ngọt mùi hoa; một giọt rơi xuống cát, cát quanh đó tím đi một vòng bằng cái nia.",
    color: 0x9a5ad0,
  },
  {
    id: "kim_vi_cat",
    name: "Kim Đuôi Cát",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mũi kim vàng nhỏ rụng từ đuôi Thiên Độc Hạt, nằm lẫn trong cát như sợi tóc; thợ rèn dùng nó khâu bùa, đâm một mũi là tê cả tay.",
    color: 0xe0b84a,
  },
  // Nguyên liệu riêng của Hồ tộc ở Hồ Lâm Hải (#2103 lát Hồ-A3, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 5.1): bốn món rơi từ tám loài Hồ;
  // nguồn VKTT `toc.ho.roi` (`NGUON_NOI_DUNG.md` mục 3, tên viết lại theo Từ điển). Dùng làm nguyên liệu phù ở Bàn phù (`recipes.ts` PHU_RECIPES), nên không phải "nguyên liệu chết".
  // Tên chính thức đổi so placeholder `*_tg`: ho_bi_tg -> da_ho_lam_hai, ho_vi_tg -> mat_ho, mi_ho_chau_tg -> chau_mi_ho; van_tuong_ho_dien_tg -> van_tuong_ho_dien (giữ tên).
  {
    id: "da_ho_lam_hai",
    name: "Da Hồ Lâm Hải",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Làn da mỏng của Ngân Hồ và Nhị Vĩ, lột nguyên cả tấm còn ấm, lông bạc lẫn lông hồng chưa kịp rụng; phơi khô rồi mềm như lụa, thợ phù cuốn nó quanh lõi bùa cho ẩn khí.",
    color: 0xc2cdd8,
  },
  {
    id: "mat_ho",
    name: "Mật Hồ",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Bóng mật của Hồng Diệp và Huyễn Hồ, xanh vàng sẫm, đắng lạt nhưng lại khử được mị khí; nếm một chút đầu môi tê râm rẩm cả buổi.",
    color: 0x8a9a3e,
  },
  {
    id: "chau_mi_ho",
    name: "Châu Mị Hồ",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Hạt châu trong mắt Cửu Vĩ Thiên Hồ, hồng tía ánh lên rồi tối xuống như hơi thở; cầm gần thái dương thấy mơ mơ màng màng, phải quấn vải dày mới dám đựng.",
    color: 0xcf86b4,
  },
  {
    id: "van_tuong_ho_dien",
    name: "Vân Tương Hồ Điệp",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Lõi cốt của Vạn Tướng Hồ Vương, trắng như mây đọng, trong đó bóng hình xoay không ngừng — một con cáo lại hóa thành con cáo khác. Vật chứng cho lời thề phá trận, chỉ để nộp; KHÔNG bán được.",
    color: 0xe4e0d0,
  },
  // Nguyên liệu riêng của Xà tộc ở Ma Xà Hoang (#2104 lát Xà-A3, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 5.2): bốn món rơi từ sáu loài Xà + hai trùm;
  // nguồn VKTT `toc.xa.roi` (`NGUON_NOI_DUNG.md` mục 3, tên giữ nguyên văn nguồn, bỏ tên riêng quốc gia). Dùng làm nguyên liệu phù ở Bàn phù (`recipes.ts` PHU_RECIPES, bốn công thức `*_xa`), nên không phải "nguyên liệu chết".
  // Tên chính thức đổi so placeholder `*_tg`: xa_thue_tg -> xa_thue, xa_dam_tg -> xa_dam (đúng chữ nguồn là "Xà Đảm", placeholder gõ nhầm), linh_xa_chau_tg -> linh_xa_chau, bach_mieu_xa_dien_tg -> xa_quan_nghich_lan (theo `item.xa_quan_nghich_lan` của nguồn).
  {
    id: "xa_thue",
    name: "Xà Thuế",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Xác rắn lột còn nguyên hình, mỏng như giấy dầu, nằm dưới gốc cây quanh xà miếu hoang; thầy lang sắc uống trị kinh phong, thợ phù kẹp nó vào lõi bùa cho ẩn khí. Người thấy thì vái trước khi nhặt.",
    color: 0xc8c8a8,
  },
  {
    id: "xa_dam",
    name: "Xà Đảm",
    type: "material",
    stack: 99,
    rarity: 2,
    desc: "Mật rắn xanh biếc của Bích Lân Xà và Ma Xà Thủ, giải độc hạ hỏa; miếu thần cấm bán, chợ đen trả gấp đôi. Thợ phù nghiền nó trộn vào mực cho phù có hơi lạnh.",
    color: 0x3aaa7a,
  },
  {
    id: "linh_xa_chau",
    name: "Linh Xà Châu",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Viên châu xanh trong đầu rắn yêu được hương khói nuôi lâu năm, ngửi còn mùi trầm. Miếu làng nào mất nó thì thần làng cũng không còn.",
    color: 0x4ab88a,
  },
  {
    id: "xa_quan_nghich_lan",
    name: "Xà Quân Nghịch Lân",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Chiếc vảy mọc ngược dưới cổ Bách Miếu Xà Vương, chạm vào là nó liều mạng. Vảy đen ánh xanh rêu, mép sắc như dao cạo. Vật chứng cho lời thề phá miếu, chỉ để nộp hoặc chế phù cao; KHÔNG bán được.",
    color: 0x2a4a3a,
  },
  // Nguyên liệu Đại Thừa của Kiếm Trạch (#1703 lát 9-B1, `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 5.1): năm món từ kiếm gãy, khôi lỗi và âm binh của chiến trường Đoạn Thiên; nguồn: Tàn Kiếm Ý, Cổ Khôi Tàn Giáp, Cổ Khôi Hạch,
  // Hỗn Nguyên Kim Tủy, Âm Binh Lệnh (`NGUON_NOI_DUNG.md` mục 3, tên nguyên văn). Dùng để rèn bộ VIII ở thợ rèn Đoạn Lão Thiết (`recipes.ts`), nên không phải "nguyên liệu chết". Độ hiếm 3, riêng Hỗn Nguyên Kim Tủy 4.
  {
    id: "tan_kiem_y",
    name: "Tàn Kiếm Ý",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Một mảnh kiếm gãy còn vương kiếm ý của chủ cũ, cầm lâu thì ngón tay rớm máu; kiếm tu ngồi trước nó cả đêm vẫn không dám chạm vào lưỡi.",
    color: 0xcfd8e4,
  },
  {
    id: "co_khoi_tan_giap",
    name: "Cổ Khôi Tàn Giáp",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mảnh giáp ngực của khôi lỗi chiến trận thời Đoạn Thiên, kim loại không rõ tên, ba nghìn năm không gỉ, gõ vào nghe tiếng chuông trầm.",
    color: 0x8a919c,
  },
  {
    id: "co_khoi_hach",
    name: "Cổ Khôi Hạch",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Lõi khôi lỗi thượng cổ to bằng nắm tay, trong suốt như băng, giữa có một tia sét nhỏ bị nhốt, lắc nhẹ thì nghe tiếng tách.",
    color: 0x9ad0e8,
  },
  {
    id: "hon_nguyen_kim_tuy",
    name: "Hỗn Nguyên Kim Tủy",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Tủy kim lấy từ lòng mạch khoáng vạn năm, một giọt nặng như hòn sắt, đúc vào lõi thì khôi lỗi cử động như người sống.",
    color: 0xd8b84a,
  },
  {
    id: "am_binh_lenh",
    name: "Âm Binh Lệnh",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Thẻ đồng gỉ xanh của đạo quân chết trận, mặt khắc chữ 'lệnh' đã mòn; đêm đặt xuống đất còn nghe tiếng bước chân đều.",
    color: 0x5f8f9a,
  },
  // Nguyên liệu Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-B, `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 5.1): năm món từ tàn ảnh, xích phong ấn, hào quang và hai trùm cũ dưới cửa trời. Tàn Ảnh Phách, Khoen Xích Phong Ấn,
  // Mảnh Hào Quang là tên GỐC Tiên Giới (mảnh xích phong ấn của nhiệm vụ chương 10 là vật phẩm cốt truyện RIÊNG, thêm ở lát 10-C); Côn Bằng Tàn Vũ (Tàn Bằng Lão Tổ) và Bạch Hổ Sát Cốt (Hổ Hoàng Tàn Hồn) là vật rơi của nguồn
  // (`NGUON_NOI_DUNG.md` mục 3, tên + mô tả nguyên văn). Dùng để rèn bộ IX ở thợ rèn Băng Lão Thiết (`recipes.ts`), nên không phải "nguyên liệu chết". Độ hiếm 3, riêng hai món của trùm 4.
  {
    id: "tan_anh_phach",
    name: "Tàn Ảnh Phách",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Hạt sáng xám như tro băng rơi ra khi một tàn ảnh tan, cầm trên tay thì nhẹ như không, nhưng đặt xuống đất nó vẫn để lại một cái bóng.",
    color: 0xaab4c4,
  },
  {
    id: "khoen_xich_phong_an",
    name: "Khoen Xích Phong Ấn",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Một mắt xích tách ra từ dây xích phong ấn dưới cửa trời, lạnh như băng mà vẫn nặng như sắt, mặt khắc những vạch nhỏ đếm năm tháng.",
    color: 0x7f8a9c,
  },
  {
    id: "manh_hao_quang",
    name: "Mảnh Hào Quang",
    type: "material",
    stack: 99,
    rarity: 3,
    desc: "Mảnh sáng vàng nhạt cứng lại từ hào quang quanh cửa trời, nhìn lâu thì mắt hoa, nắm chặt thì ấm như vừa phơi nắng.",
    color: 0xf2e6b0,
  },
  {
    id: "con_bang_tan_vu",
    name: "Côn Bằng Tàn Vũ",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Lông cánh gãy từ trận Đoạn Thiên, Tàn Bằng Lão Tổ giữ bên mình mấy nghìn năm. Sương băng quanh nó không tan, gió quanh nó không lặng.",
    color: 0xb8d4ec,
  },
  {
    id: "bach_ho_sat_cot",
    name: "Bạch Hổ Sát Cốt",
    type: "material",
    stack: 99,
    rarity: 4,
    desc: "Xương vai hổ tôn, trắng như ngà, sát khí ngấm vào tới tủy. Cầm lên thì lông tay dựng đứng, quanh xương lóe ánh trắng sắc như lưỡi đao.",
    color: 0xf0ece0,
  },
  // Đan cấp 3 (M7.5c): cùng hiệu ứng với đan cấp 2, hồi nhiều hơn (hồi huyết 40 -> 70 -> 90 %); độ hiếm 3 (tiên phẩm, ◆◆◆) để phân biệt với đan cấp 2 (bảo phẩm, ◆◆) trong túi (nit B, M7.9)
  {
    id: "thuong_hoi_huyet_dan",
    name: "Thượng Hồi Huyết Đan",
    type: "consumable",
    stack: 20,
    rarity: 3,
    desc: "Hồi 90% khí huyết.",
    effect: { kind: "healHp", pct: 0.9 },
    cooldown: 12_000,
    color: 0xe8665e,
  },
  {
    id: "thuong_hoi_linh_dan",
    name: "Thượng Hồi Linh Đan",
    type: "consumable",
    stack: 20,
    rarity: 3,
    desc: "Hồi 90% linh lực.",
    effect: { kind: "healMp", pct: 0.9 },
    cooldown: 12_000,
    color: 0x5fa0f0,
  },
  // Đan hộ đạo (nghề nhỏ lát 1, #514/#763): gắn trạng thái `dao_ho` cộng xác suất đột phá, bị gỡ khi thử đột phá.
  // Nguồn nội dung: nhóm đan `dot_pha` (tăng % đột phá) của Vạn Kiếp Tu Tiên, viết lại tên Việt theo thế giới Tiên Giới
  // (docs/NGUON_NOI_DUNG.md mục 3 + CREDITS.md). KHÔNG vào ITEM_VALUE (sellPrice = 0): chốt chặn chống sinh Linh thạch.
  // `ratio` TĂNG theo bậc (0,08 / 0,10 / 0,12) — Dev A chốt (PR #815 comment, 16/11): chi phí một lần thất bại tăng mạnh theo
  // bậc (1,4 phút -> 14 phút -> 1,9 giờ) nên đan đắt nhất phải mạnh nhất; mỗi đan cắt ~41% số lần thất bại. EV: docs/NGHE_NHO_KINH_TE.md.
  {
    id: "dot_pha_dan",
    name: "Đột Phá Đan",
    type: "consumable",
    stack: 9,
    rarity: 2,
    desc: "Cộng 8% xác suất đột phá lần kế. Hiệu lực 15 phút; dùng khi đạt đỉnh Luyện Khí với đầy tu vi. Mất khi thoát, qua cổng hay gục.",
    effect: { kind: "status", id: "dao_ho", ratio: 0.08, ms: 900_000, forRealm: 1 },
    cooldown: 5_000,
    color: 0xd98a3a,
  },
  {
    id: "kinh_chi_dan",
    name: "Kinh Chỉ Đan",
    type: "consumable",
    stack: 9,
    rarity: 3,
    desc: "Cộng 10% xác suất đột phá lần kế. Hiệu lực 15 phút; dùng khi đạt đỉnh Trúc Cơ với đầy tu vi. Mất khi thoát, qua cổng hay gục.",
    effect: { kind: "status", id: "dao_ho", ratio: 0.1, ms: 900_000, forRealm: 2 },
    cooldown: 5_000,
    color: 0xc05a4a,
  },
  {
    id: "duong_anh_dan",
    name: "Dưỡng Anh Đan",
    type: "consumable",
    stack: 9,
    rarity: 3,
    desc: "Cộng 12% xác suất đột phá lần kế. Hiệu lực 15 phút; dùng khi đạt đỉnh Kim Đan với đầy tu vi. Mất khi thoát, qua cổng hay gục.",
    effect: { kind: "status", id: "dao_ho", ratio: 0.12, ms: 900_000, forRealm: 3 },
    cooldown: 5_000,
    color: 0x9a4a8c,
  },
  // ---------- Phù (nghề nhỏ lát 2, #514/#817): Bàn phù chế ----------
  // Dùng gắn trạng thái `amp_<hệ>` tăng sát thương chiêu cùng hệ trong 60 giây (chiêu hệ khác / đòn thường / đòn thách
  // đấu KHÔNG nhân), hoặc `cdr_phu` giảm hồi chiêu. Nguồn: bảng #764 (docs/NGHE_NHO_NGUON.md) — phù tấn công / buff sát
  // thương của Vạn Kiếp Tu Tiên dịch thành `amp_<hệ>`; `cdr_phu` không có phù nguồn nên viết GỐC (tên Tiên Giới).
  // `ratio` theo bậc trong khung (A chốt khi review): LK 0,08-0,10 / TC 0,12-0,15 / KD 0,18-0,22 / NA 0,25-0,30 / cdr <= 0,15.
  // KHÔNG vào ITEM_VALUE (sellPrice = 0): chốt chặn chống sinh Linh thạch. EV: docs/NGHE_NHO_KINH_TE.md mục Phù.
  // Luyện Khí (rarity 1):
  {
    id: "phu_hoa_dan",
    name: "Hỏa Đạn Phù",
    type: "consumable",
    stack: 9,
    rarity: 1,
    desc: "Tăng 8% sát thương chiêu hệ Hỏa trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_hoa", ratio: 0.08, ms: 60_000 },
    cooldown: 5_000,
    color: 0xd9532a,
  },
  {
    id: "phu_hoa_cuonghuyet",
    name: "Cuồng Huyết Phù",
    type: "consumable",
    stack: 9,
    rarity: 1,
    desc: "Tăng 10% sát thương chiêu hệ Hỏa trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_hoa", ratio: 0.1, ms: 60_000 },
    cooldown: 5_000,
    color: 0xc94030,
  },
  // Trúc Cơ (rarity 2):
  {
    id: "phu_kim_phicham",
    name: "Phi Châm Phù",
    type: "consumable",
    stack: 9,
    rarity: 2,
    desc: "Tăng 12% sát thương chiêu hệ Kim trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_kim", ratio: 0.12, ms: 60_000 },
    cooldown: 5_000,
    color: 0xb8b8c8,
  },
  {
    id: "phu_kim_toagia",
    name: "Toái Giáp Phù",
    type: "consumable",
    stack: 9,
    rarity: 2,
    desc: "Tăng 13% sát thương chiêu hệ Kim trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_kim", ratio: 0.13, ms: 60_000 },
    cooldown: 5_000,
    color: 0x9a9aa8,
  },
  {
    id: "phu_hoa_lieutiem",
    name: "Liệt Diễm Phù",
    type: "consumable",
    stack: 9,
    rarity: 2,
    desc: "Tăng 15% sát thương chiêu hệ Hỏa trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_hoa", ratio: 0.15, ms: 60_000 },
    cooldown: 5_000,
    color: 0xc0392b,
  },
  // Kim Đan (rarity 3):
  {
    id: "phu_loi_loino",
    name: "Lôi Nộ Phù",
    type: "consumable",
    stack: 9,
    rarity: 3,
    desc: "Tăng 20% sát thương chiêu hệ Lôi trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_loi", ratio: 0.2, ms: 60_000 },
    cooldown: 5_000,
    color: 0x8a6a2a,
  },
  // Nguyên Anh (rarity 3):
  {
    id: "phu_hoa_tammoi",
    name: "Tam Muội Hỏa Phù",
    type: "consumable",
    stack: 9,
    rarity: 3,
    desc: "Tăng 25% sát thương chiêu hệ Hỏa trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_hoa", ratio: 0.25, ms: 60_000 },
    cooldown: 5_000,
    color: 0xe05a1a,
  },
  {
    id: "phu_moc_kimlan",
    name: "Kim Lân Độc Phù",
    type: "consumable",
    stack: 9,
    rarity: 3,
    desc: "Tăng 28% sát thương chiêu hệ Mộc trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_moc", ratio: 0.28, ms: 60_000 },
    cooldown: 5_000,
    color: 0x3a8a4a,
  },
  // cdr_phu (giảm hồi chiêu): phù GỐC của Tiên Giới, giữa Trúc Cơ - Kim Đan
  {
    id: "phu_tho_tocphong",
    name: "Tốc Phong Phù",
    type: "consumable",
    stack: 9,
    rarity: 2,
    desc: "Giảm tối đa 15% hồi chiêu của các chiêu thức trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "cdr_phu", ratio: 0.15, ms: 60_000 },
    cooldown: 5_000,
    color: 0x5a8ab0,
  },
  // Phù đợt 2 (#2027): lấp năm hệ CHƯA có phù tăng sát thương ở bậc Luyện Khí -> Trúc Cơ (thủy / băng / thổ / phong / âm),
  // nguồn tên từ Vạn Kiếp Tu Tiên (`docs/NGUON_NOI_DUNG.md` mục 3, `dp.*_phu`), viết lại thành tên Tiên Giới. Hiệu ứng `amp_<hệ>`
  // có sẵn (STATUSES tự sinh từ AMP_ELEMENTS); icon dùng nét nền `drawItemIcon` (chưa có bản tự làm). Bậc + ratio theo khung:
  // LK 0,08-0,10 / TC 0,12-0,15. Nguyên liệu là đồ quái rơi ĐÃ CÓ theo vùng săn (LK: quái Lạc Hà; TC: quái Lạc Hà / Hắc Phong).
  {
    id: "phu_thuy_thanhuyen",
    name: "Thanh Tuyền Phù",
    type: "consumable",
    stack: 9,
    rarity: 1,
    desc: "Tăng 9% sát thương chiêu hệ Thủy trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_thuy", ratio: 0.09, ms: 60_000 },
    cooldown: 5_000,
    color: 0x3a7ab0,
  },
  {
    id: "phu_bang_huyenbang",
    name: "Huyền Băng Phù",
    type: "consumable",
    stack: 9,
    rarity: 1,
    desc: "Tăng 10% sát thương chiêu hệ Băng trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_bang", ratio: 0.1, ms: 60_000 },
    cooldown: 5_000,
    color: 0x8ad0e8,
  },
  {
    id: "phu_tho_nhambich",
    name: "Nham Bích Phù",
    type: "consumable",
    stack: 9,
    rarity: 2,
    desc: "Tăng 12% sát thương chiêu hệ Thổ trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_tho", ratio: 0.12, ms: 60_000 },
    cooldown: 5_000,
    color: 0xa08848,
  },
  {
    id: "phu_phong_thanhphong",
    name: "Thanh Phong Phù",
    type: "consumable",
    stack: 9,
    rarity: 2,
    desc: "Tăng 13% sát thương chiêu hệ Phong trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_phong", ratio: 0.13, ms: 60_000 },
    cooldown: 5_000,
    color: 0x7ab05a,
  },
  {
    id: "phu_am_uhon",
    name: "U Hồn Phù",
    type: "consumable",
    stack: 9,
    rarity: 2,
    desc: "Tăng 15% sát thương chiêu hệ Âm trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_am", ratio: 0.15, ms: 60_000 },
    cooldown: 5_000,
    color: 0x7a5aa0,
  },
  // Phù đợt 3 (#2027): ba phù hệ thủy / băng / âm ở bậc Kim Đan -> Nguyên Anh (rarity 3), lấp ba hệ chưa có phù bậc cao.
  // Nguồn tên từ Vạn Kiếp Tu Tiên (`docs/NGUON_NOI_DUNG.md` mục 3), viết lại thành tên Tiên Giới; hiệu ứng `amp_<hệ>` có sẵn.
  // ratio theo bậc trong khung AMP_MAX_RATIO (KĐ 0,20 / NA 0,25-0,28), ms 60000; KHÔNG vào ITEM_VALUE (sellPrice 0). Nguyên liệu
  // đồ quái rơi ĐÃ CÓ theo band bậc phù [3,4] (KĐ: quái Âm Sương; NA: quái Hàn Vân); phí Linh thạch là chỗ xả tiền, theo bậc.
  {
    id: "phu_thuy_thanhlien",
    name: "Thanh Liên Phù",
    type: "consumable",
    stack: 9,
    rarity: 3,
    desc: "Tăng 20% sát thương chiêu hệ Thủy trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_thuy", ratio: 0.2, ms: 60_000 },
    cooldown: 5_000,
    color: 0x3a7ab0,
  },
  {
    id: "phu_bang_tuyetvuc",
    name: "Tuyết Vực Phù",
    type: "consumable",
    stack: 9,
    rarity: 3,
    desc: "Tăng 26% sát thương chiêu hệ Băng trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_bang", ratio: 0.26, ms: 60_000 },
    cooldown: 5_000,
    color: 0x8ad0e8,
  },
  {
    id: "phu_am_doansinh",
    name: "Đoạn Sinh Phù",
    type: "consumable",
    stack: 9,
    rarity: 3,
    desc: "Tăng 27% sát thương chiêu hệ Âm trong 60 giây; không tác dụng khi thách đấu; mất khi thoát hay qua cổng.",
    effect: { kind: "status", id: "amp_am", ratio: 0.27, ms: 60_000 },
    cooldown: 5_000,
    color: 0x7a5aa0,
  },
  // ---------- Trận bàn (chế ở Bàn phù `lao_phu`, nghề trận pháp mục 121 B5) ----------
  // Ba trận bàn là vật phẩm TIÊU THỤ (server `systems/tran-phap.ts` `onTranPhap` gọi `exchangeItems` trừ 1 trong túi mỗi
  // lần đặt), KHÔNG phải trang bị và KHÔNG có effect nào (tác dụng là vùng đặt, do bảng `TRAN_PHAP` + máy chủ quyết qua tin
  // `tranPhap` RIÊNG — KHÔNG qua hệ thống dùng đan; server `useItem` trả về sớm với consumable KHÔNG effect, an toàn).
  // Nguồn vào DUY NHẤT là công thức ở Bàn phù (KHÔNG rơi / KHÔNG bán — số liệu chốt sau mô phỏng, issue #3611). Không có
  // giá (KHÔNG vào ITEM_VALUE, sellPrice 0) như đan hộ đạo / phù / thảo dược Động phủ. Tên / mô tả từ Vạn Kiếp Tu Tiên
  // (`items/tran_ban`, `docs/NGUON_NOI_DUNG.md` mục 3): tụ linh → `tu_linh`, phòng hộ → `ho_tran`, khốn → `khon_tran`.
  {
    id: "tran_ban_tu_linh",
    name: "Tụ Linh Trận Bàn",
    type: "consumable",
    stack: 9,
    rarity: 1,
    desc: "Bàn ngọc khảm Linh thạch vụn, bày ra thì linh khí quanh chỗ ngồi tụ lại. Thêm tu vi cho chủ trận, đồng đội và đồng môn trong vùng; hết hạn sau 10 phút.",
    color: 0x4fd9a0,
  },
  {
    id: "tran_ban_ho_tran",
    name: "Huyền Quy Hộ Trận",
    type: "consumable",
    stack: 9,
    rarity: 1,
    desc: "Bàn mai rùa vân giáp chia ô, bày ra thì một bóng rùa lớn phủ lên chỗ ngồi. Giảm sát thương từ quái cho những người trong vùng; mất khi qua cổng.",
    color: 0x3b7d9f,
  },
  {
    id: "tran_ban_khon_tran",
    name: "Thiên La Khốn Trận",
    type: "consumable",
    stack: 9,
    rarity: 1,
    desc: "Bàn bạc đan lưới tơ kim loại, bày ra thì trời đất như bị chụp trong lưới sáng. Làm chậm quái trong vùng (trùm không bị); không đặt khi thách đấu.",
    color: 0x9aa8c0,
  },
  // ---------- Trang bị (rèn ở Thợ rèn, xem recipes.ts) ----------
  {
    id: "lang_nha_kiem",
    name: "Lang Nha Kiếm",
    type: "equip",
    stack: 1,
    rarity: 0,
    desc: "Kiếm gỗ cứng khảm nanh sói, nhẹ tay mà sắc.",
    equip: { slot: "weapon", stats: { atk: 4 }, reqRealm: 1, reqTier: 0 },
    color: 0xb8b2a2,
  },
  {
    id: "tho_nhung_bao",
    name: "Thố Nhung Bào",
    type: "equip",
    stack: 1,
    rarity: 0,
    desc: "Áo dệt lông Linh Thố, mềm và ấm.",
    equip: { slot: "robe", stats: { hp: 40 }, reqRealm: 1, reqTier: 0 },
    color: 0xe9e1cf,
  },
  {
    id: "lang_nha_phu",
    name: "Lang Nha Phù",
    type: "equip",
    stack: 1,
    rarity: 0,
    desc: "Bùa xâu nanh sói, mang chút khí nhanh nhẹn của bầy sói.",
    equip: { slot: "talisman", stats: { mp: 20, speed: 6 }, reqRealm: 1, reqTier: 0 },
    color: 0x9c9585,
  },
  {
    id: "hac_ho_kiem",
    name: "Hắc Hổ Kiếm",
    type: "equip",
    stack: 1,
    rarity: 1,
    desc: "Chuôi bọc da Hắc Hổ, mỗi nhát chém mang theo sát khí.",
    equip: { slot: "weapon", stats: { atk: 10 }, reqRealm: 1, reqTier: 6 },
    color: 0x4a3d30,
  },
  {
    id: "hac_ho_bao",
    name: "Hắc Hổ Bào",
    type: "equip",
    stack: 1,
    rarity: 1,
    desc: "Áo da hổ dày, đỡ được móng vuốt yêu thú.",
    equip: { slot: "robe", stats: { hp: 110 }, reqRealm: 1, reqTier: 6 },
    color: 0x3e3328,
  },
  {
    id: "ho_hon_phu",
    name: "Hổ Hồn Phù",
    type: "equip",
    stack: 1,
    rarity: 1,
    desc: "Bùa phong ấn một tia hổ hồn.",
    equip: { slot: "talisman", stats: { mp: 40, speed: 10 }, reqRealm: 1, reqTier: 6 },
    color: 0x6b5a44,
  },
  {
    id: "xich_mang_kiem",
    name: "Xích Mãng Kiếm",
    type: "equip",
    stack: 1,
    rarity: 2,
    desc: "Lưỡi kiếm tôi bằng vảy Xích Mãng, đỏ như than hồng.",
    equip: { slot: "weapon", stats: { atk: 18 }, reqRealm: 2, reqTier: 0 },
    color: 0xc0392b,
  },
  {
    id: "xich_lan_bao",
    name: "Xích Lân Bào",
    type: "equip",
    stack: 1,
    rarity: 2,
    desc: "Áo kết vảy mãng, lửa thường khó xuyên.",
    equip: { slot: "robe", stats: { hp: 200 }, reqRealm: 2, reqTier: 0 },
    color: 0xa32a22,
  },
  {
    id: "mang_dam_phu",
    name: "Mãng Đảm Phù",
    type: "equip",
    stack: 1,
    rarity: 2,
    desc: "Bùa luyện từ vảy mãng, linh lực cuộn chảy không ngừng.",
    equip: { slot: "talisman", stats: { mp: 70, speed: 14 }, reqRealm: 2, reqTier: 0 },
    color: 0xd2553f,
  },
  // Ba bộ Kim Đan (M6, #403): mỗi bộ cộng ~29% chỉ số gốc ở bậc đầu mặc được (như ba bộ trước); rèn ở NPC thợ rèn Vọng Sương (#404)
  {
    id: "suong_vu_kiem",
    name: "Sương Vũ Kiếm",
    type: "equip",
    stack: 1,
    rarity: 3,
    desc: "Kiếm mỏng như làn sương, lạnh buốt nơi lưỡi.",
    equip: { slot: "weapon", stats: { atk: 32 }, reqRealm: 3, reqTier: 0 },
    color: 0xa9cfdc,
  },
  {
    id: "suong_ho_bao",
    name: "Sương Hồ Bào",
    type: "equip",
    stack: 1,
    rarity: 3,
    desc: "Áo dệt lông Sương Hồ, nhẹ như khói.",
    equip: { slot: "robe", stats: { hp: 360 }, reqRealm: 3, reqTier: 0 },
    color: 0xd9e7ec,
  },
  {
    id: "ho_tam_phu",
    name: "Hồ Tâm Phù",
    type: "equip",
    stack: 1,
    rarity: 3,
    desc: "Bùa kết từ sương, bước chân nhẹ như hồ ly.",
    equip: { slot: "talisman", stats: { mp: 110, speed: 18 }, reqRealm: 3, reqTier: 0 },
    color: 0x8fb4c4,
  },
  {
    id: "huyen_quy_kiem",
    name: "Huyền Quy Kiếm",
    type: "equip",
    stack: 1,
    rarity: 3,
    desc: "Kiếm nặng rèn từ mai rùa, chắc tay từng nhát chém.",
    equip: { slot: "weapon", stats: { atk: 38 }, reqRealm: 3, reqTier: 1 },
    color: 0x56674a,
  },
  {
    id: "quy_giap_bao",
    name: "Quy Giáp Bào",
    type: "equip",
    stack: 1,
    rarity: 3,
    desc: "Áo ghép mai Thạch Quy, đỡ đòn như vách đá.",
    equip: { slot: "robe", stats: { hp: 425 }, reqRealm: 3, reqTier: 1 },
    color: 0x49573f,
  },
  {
    id: "quy_tuc_phu",
    name: "Quy Tức Phù",
    type: "equip",
    stack: 1,
    rarity: 3,
    desc: "Bùa mang hơi thở chậm rãi của rùa già.",
    equip: { slot: "talisman", stats: { mp: 125, speed: 22 }, reqRealm: 3, reqTier: 1 },
    color: 0x6e8060,
  },
  {
    id: "hac_giao_kiem",
    name: "Hắc Giao Kiếm",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Kiếm rèn từ vảy Hắc Giao, khí lạnh như nước sâu.",
    equip: { slot: "weapon", stats: { atk: 44 }, reqRealm: 3, reqTier: 2 },
    color: 0x24465f,
  },
  {
    id: "giao_lan_bao",
    name: "Giao Lân Bào",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Áo kết vảy giao, thủy hỏa khó xâm.",
    equip: { slot: "robe", stats: { hp: 500 }, reqRealm: 3, reqTier: 2 },
    color: 0x1d3550,
  },
  {
    id: "giao_long_phu",
    name: "Giao Long Phù",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Bùa luyện tinh huyết giao long.",
    equip: { slot: "talisman", stats: { mp: 140, speed: 26 }, reqRealm: 3, reqTier: 2 },
    color: 0x2e5a7a,
  },
  // Bộ IV, Nguyên Anh sơ kỳ (M7.5c, #506; độ hiếm 4 = thần phẩm, bậc cao nhất, vì độ hiếm không giảm theo bậc cảnh giới): cộng ~29% chỉ số gốc ở bậc đầu mặc được (như các bộ trước: Sương Vũ Kiếm 32 / Sương Hồ Bào 360 / Hồ Tâm Phù 110 x tỉ lệ chỉ số
  // người chơi giữa hai bậc ~1,76 / 1,81 / 1,55); rèn ở thợ rèn Hàn Vân Trạm (`tho_ren_han`). Hài và ngọc bội cùng bộ ở `owner-gear.ts`. Số khởi đầu, M7.9 hiệu chỉnh.
  {
    id: "han_vu_kiem",
    name: "Hàn Vũ Kiếm",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Kiếm tôi bằng Thiên Hàn châu, mỗi nhát chém để lại một vệt sương.",
    equip: { slot: "weapon", stats: { atk: 56 }, reqRealm: 4, reqTier: 0 },
    color: 0x6ab4e8,
  },
  {
    id: "han_lang_bao",
    name: "Hàn Lang Bào",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Áo may bằng lông Hàn Lang và xương voi, gió tuyết khó xuyên.",
    equip: { slot: "robe", stats: { hp: 650 }, reqRealm: 4, reqTier: 0 },
    color: 0x7fa6cc,
  },
  {
    id: "phong_nha_phu",
    name: "Phong Nha Phù",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Bùa cài lông Phong Nha, bước chân nhẹ và sắc như cánh chim.",
    equip: { slot: "talisman", stats: { mp: 170, speed: 28 }, reqRealm: 4, reqTier: 0 },
    color: 0xa8aebd,
  },
  // Bộ V, Hóa Thần sơ kỳ (D1 #1466 lát A2; `docs/KHUNG_HOA_THAN.md` mục 4.2: kiếm công 98, bào máu 1.168, phù linh lực 262 + tốc độ 28 = ~29 % chỉ số gốc ở bậc đầu như bộ IV); độ hiếm 4; rèn ở thợ rèn
  // Tuyết Đao Quan (`tho_ren_tuyet_dao`). Tên gốc Tiên Giới. Hài / ngọc bội cùng bộ ở `owner-gear.ts` (lát sau).
  {
    id: "kiem_nanh_nguyet",
    name: "Kiếm Nanh Trăng",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Kiếm rèn từ nanh trăng và hồn tinh sói già, mỗi nhát chém vẽ một vành trăng bạc.",
    equip: { slot: "weapon", stats: { atk: 98 }, reqRealm: 5, reqTier: 0 },
    color: 0xcfd8e8,
  },
  {
    id: "bao_huyet_nguyet",
    name: "Bào Huyết Nguyệt",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Áo may bằng da Lang Hoang và cốt sói già, gió thảo nguyên và nanh vuốt đều khó xuyên.",
    equip: { slot: "robe", stats: { hp: 1168 }, reqRealm: 5, reqTier: 0 },
    color: 0xa85a4a,
  },
  {
    id: "phu_hon_thien_lang",
    name: "Phù Hồn Thiên Lang",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Bùa cài mảnh hồn tinh Thiên Lang, bước chân nhẹ như sói chạy ngược gió.",
    equip: { slot: "talisman", stats: { mp: 262, speed: 28 }, reqRealm: 5, reqTier: 0 },
    color: 0x9fd8c8,
  },
  // Bộ VI, Luyện Hư sơ kỳ (#1663 lát 7-B1; `docs/KHUNG_HOA_THAN.md` mục 4.2: kiếm công 171, bào máu 2.083, phù linh lực 399 + tốc độ 28 = ~28 % chỉ số gốc ở bậc đầu cảnh giới như bộ IV / V);
  // thợ rèn Hải Lão Thiết ở Bến Vong Xuyên (`tho_ren_ben_vong_xuyen`, bản đồ `trieu_khu`). Tên gốc Tiên Giới. Hài / ngọc bội cùng bộ ở `owner-gear.ts`.
  {
    id: "kiem_giac_giao",
    name: "Kiếm Sừng Giao",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Kiếm rèn từ sừng giao và đốt long huyết, lưỡi trong như băng, chém xuống nước không gợn một vòng.",
    equip: { slot: "weapon", stats: { atk: 171 }, reqRealm: 6, reqTier: 0 },
    color: 0xcfe6f2,
  },
  {
    id: "bao_lan_giao",
    name: "Bào Lân Giao",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Áo ghép bằng lân giao và gân giao hàn, nước mặn thấm không mục, đao thương khó xuyên.",
    equip: { slot: "robe", stats: { hp: 2083 }, reqRealm: 6, reqTier: 0 },
    color: 0x2f5f95,
  },
  {
    id: "phu_cot_long",
    name: "Phù Cốt Long",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Bùa khắc trên đốt long huyết, giữa nước lạnh vẫn ấm tay, bước chân nhẹ như bơi ngược dòng.",
    equip: { slot: "talisman", stats: { mp: 399, speed: 28 }, reqRealm: 6, reqTier: 0 },
    color: 0xb87a6a,
  },
  // Bộ VII, Hợp Thể sơ kỳ (#1663 lát 8-B1; `docs/KHUNG_HOA_THAN.md` mục 4.2: kiếm công 295, bào máu 3.693, phù linh lực 605 + tốc độ 28); thợ rèn Sa Lão Thiết ở Vọng Quan (`tho_ren_vong_quan`, bản đồ `u_hon_dien`).
  // Tên gốc Tiên Giới. Hài / ngọc bội cùng bộ ở `owner-gear.ts`.
  {
    id: "kiem_hat_vi",
    name: "Kiếm Hạt Vĩ",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Kiếm rèn từ gai độc Hạt Vương và khúc đuôi chín đốt, lưỡi đen, ánh lục chạy ngầm trong thép; vết chém để lại thì lâu lành.",
    equip: { slot: "weapon", stats: { atk: 295 }, reqRealm: 7, reqTier: 0 },
    color: 0x5a7a4a,
  },
  {
    id: "bao_sa_giap",
    name: "Bào Sa Giáp",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Áo ghép bằng nang độc và đốt đuôi hạt, cát bay đao chém không thủng, độc ngấm không thấu.",
    equip: { slot: "robe", stats: { hp: 3693 }, reqRealm: 7, reqTier: 0 },
    color: 0x9a7a4a,
  },
  {
    id: "kim_sa_phu",
    name: "Kim Sa Phù",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Bùa khâu bằng kim đuôi cát trên tủy Tử Sa, đeo vào thì chân lướt trên cát như không có sức nặng.",
    equip: { slot: "talisman", stats: { mp: 605, speed: 28 }, reqRealm: 7, reqTier: 0 },
    color: 0xd0b04a,
  },
  // Bộ VIII, Đại Thừa sơ kỳ (#1703 lát 9-B1; `docs/KHUNG_HOA_THAN.md` mục 4.2: kiếm công 507, bào máu 6.512, phù linh lực 911 + tốc độ 28); thợ rèn Đoạn Lão Thiết ở Tiểu Phong Quan (`tho_ren_tieu_phong_quan`, bản đồ `kiem_trach`).
  // Tên gốc Tiên Giới. Hài / ngọc bội cùng bộ ở `owner-gear.ts`.
  {
    id: "kiem_tan_y",
    name: "Kiếm Tàn Ý",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Kiếm rèn từ kiếm ý còn sót và tủy kim, lưỡi mỏng như tờ giấy, chém ra thì nghe tiếng rên của vạn thanh kiếm gãy.",
    equip: { slot: "weapon", stats: { atk: 507 }, reqRealm: 8, reqTier: 0 },
    color: 0xcfd8e4,
  },
  {
    id: "bao_khoi_giap",
    name: "Bào Khôi Giáp",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Áo ghép bằng mảnh giáp khôi lỗi cổ và lệnh bài âm binh, đao kiếm chém vào chỉ ngân lên tiếng chuông, không để lại vết.",
    equip: { slot: "robe", stats: { hp: 6512 }, reqRealm: 8, reqTier: 0 },
    color: 0x8a919c,
  },
  {
    id: "phu_khoi_hach",
    name: "Phù Khôi Hạch",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Bùa khắc trên lõi khôi lỗi, tia sét nhốt bên trong chạy theo nhịp thở, bước chân nhẹ như được ai đỡ gót.",
    equip: { slot: "talisman", stats: { mp: 911, speed: 28 }, reqRealm: 8, reqTier: 0 },
    color: 0x9ad0e8,
  },
  // Bộ IX, Độ Kiếp sơ kỳ (#1703 lát 10-B; `docs/KHUNG_HOA_THAN.md` mục 4.2: kiếm công 868, bào máu 11.429, phù linh lực 1.368 + tốc độ 28); thợ rèn Băng Lão Thiết ở Bến Cuối (`tho_ren_ben_cuoi`, bản đồ `thien_mon_ha`).
  // Tên gốc Tiên Giới. Hài / ngọc bội cùng bộ ở `owner-gear.ts`.
  {
    id: "kiem_pha_an",
    name: "Kiếm Phá Ấn",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Kiếm rèn từ xương vai hổ tôn và tàn ảnh đã nguội, lưỡi trắng như băng; chém vào dây xích phong ấn thì xích nứt chứ kiếm không mẻ.",
    equip: { slot: "weapon", stats: { atk: 868 }, reqRealm: 9, reqTier: 0 },
    color: 0xf0ece0,
  },
  {
    id: "bao_hao_quang",
    name: "Bào Hào Quang",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Áo bện bằng khoen xích phong ấn và tàn ảnh, nặng như mặc cả một cánh cửa; đứng dưới cửa trời gió băng thổi qua cũng không rách.",
    equip: { slot: "robe", stats: { hp: 11429 }, reqRealm: 9, reqTier: 0 },
    color: 0x7f8a9c,
  },
  {
    id: "phu_phong_an",
    name: "Phù Phong Ấn",
    type: "equip",
    stack: 1,
    rarity: 4,
    desc: "Bùa khắc trên mảnh hào quang, nắm trong tay thì hơi ấm chạy dọc cánh tay, bước chân nhẹ như đang đi trên bậc đá của trời.",
    equip: { slot: "talisman", stats: { mp: 1368, speed: 28 }, reqRealm: 9, reqTier: 0 },
    color: 0xf2e6b0,
  },
  // Đồ cho ba ô riêng của chủ (M7.4): hài, ngọc bội, pháp bảo (`owner-gear.ts`)
  ...OWNER_GEAR_ITEMS,
  // Kinh quyển của 12 chiêu (M7.4): dựng từ `SKILLS_M7` (`books.ts`)
  ...SKILL_BOOK_ITEMS,
  // Trứng linh thú (mục 121 B4, #3599 dữ liệu loài; #3624 nguồn rơi / bán): sáu loài LT-01..06 (hình I vẽ), ấp theo giờ thật rồi cho ăn lớn (`linh-thu.ts`).
  // NGUỒN (#3624, theo `docs/LINH_THU_MO_PHONG.md` mục 2): LT-01..05 bán được (ITEM_VALUE > 0 -> sellPrice > 0) + rơi hiếm từ quái hợp cảnh giới;
  // LT-06 (trung_bach_hac) KHÔNG bán, chỉ kỳ ngộ / sự kiện (chưa làm) -> giữ giá 0 + ở `NGOAI_LE` (item-sources.ts). Thức ăn là thảo dược ĐÃ CÓ; icon thật do Dev I vẽ.
  {
    id: "trung_bach_linh_ho",
    name: "Trứng Bạch Linh Hồ",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Trứng trắng nhỏ bọc một lớp lông tơ mịn, sờ vào ấm như má người. Đêm trăng, trong vỏ có tiếng gãi khe khẽ.",
    color: 0xfbe8ec,
  },
  {
    id: "trung_kim_mao_thu",
    name: "Trứng Kim Mao Thử",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Trứng bằng đầu ngón cái, vỏ lấm tấm vàng như rắc kim nhũ. Bỏ vào túi tiền, sáng ra nó đã lăn vào giữa đống bạc vụn.",
    color: 0xe8c547,
  },
  {
    id: "trung_ngan_nguyet_au_lang",
    name: "Trứng Ngân Nguyệt Lang",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Trứng xám bạc, một mặt có vệt trắng cong như trăng non. Đêm rằm đặt ngoài sân, vỏ trứng tự lạnh đi như phủ sương.",
    color: 0xd8d8e0,
  },
  {
    id: "trung_bach_van_au_ho",
    name: "Trứng Bạch Văn Hổ",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Trứng trắng vằn đen như da hổ, nặng tay hơn trông thấy. Chó mèo trong nhà đi ngang đều né thật xa.",
    color: 0xf0e8d8,
  },
  {
    id: "trung_thanh_ngoc_linh_xa",
    name: "Trứng Thanh Ngọc Linh Xà",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Trứng rắn dài, vỏ mềm xanh trong như ngọc. Soi đèn thấy bóng rắn con cuộn tròn, đầu có hai chấm nhô lên.",
    color: 0xa8d8b0,
  },
  {
    id: "trung_bach_hac",
    name: "Trứng Bạch Hạc",
    type: "material",
    stack: 99,
    rarity: 1,
    desc: "Trứng hạc trắng ngà, thon dài, nhẹ như cầm một nắm mây. Đạo quán Đại Ung coi được một quả là điềm lành cả năm.",
    color: 0xf5f0e0,
  },
];

export const ITEM_BY_ID: Record<string, ItemDef> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

/** Kẹp tổng một chỉ số phần trăm về [0, trần]; số không hữu hạn coi như 0. */
function capPct(sum: number, cap: number): number {
  return Number.isFinite(sum) ? Math.min(cap, Math.max(0, sum)) : 0;
}

/**
 * Tổng chỉ số cộng thêm từ đồ đang mặc. Bỏ qua id lạ hoặc món mặc sai ô. `crit` / `cdr` / `guard` trả ĐÃ KẸP theo `STAT_CAPS`. Truyền `realm` thì bỏ qua cả ô CHƯA MỞ
 * ở cảnh giới đó (`equipSlotOpen`: file lưu sửa tay đặt pháp bảo ở người chưa tới Kim Đan thì không có tác dụng); bỏ trống `realm` = không xét.
 */
export function equipBonus(
  eq: Partial<Equipment> | undefined,
  realm?: number,
): Required<EquipStats> {
  const out = { atk: 0, hp: 0, mp: 0, speed: 0, crit: 0, cdr: 0, guard: 0 };
  if (!eq) return out;
  for (const slot of EQUIP_SLOTS) {
    const e = ITEM_BY_ID[eq[slot] ?? ""]?.equip;
    if (!e || e.slot !== slot) continue;
    if (realm !== undefined && !equipSlotOpen(slot, realm)) continue;
    out.atk += e.stats.atk ?? 0;
    out.hp += e.stats.hp ?? 0;
    out.mp += e.stats.mp ?? 0;
    out.speed += e.stats.speed ?? 0;
    out.crit += e.stats.crit ?? 0;
    out.cdr += e.stats.cdr ?? 0;
    out.guard += e.stats.guard ?? 0;
  }
  out.crit = capPct(out.crit, STAT_CAPS.crit);
  out.cdr = capPct(out.cdr, STAT_CAPS.cdr);
  out.guard = capPct(out.guard, STAT_CAPS.guard);
  return out;
}

// ---------- Pháp bảo (M7.4, #505) ----------

/** Nội tại của pháp bảo (ô `treasure`, mở từ Kim Đan). Sáu loại khởi đầu; số cuối do M7.9. */
export type TreasureId =
  | "ho_than_an"
  | "hap_linh_chau"
  | "xich_diem_an"
  | "han_bang_an"
  | "dinh_tam_chung"
  | "phong_hanh_boi";

export interface TreasureDef {
  id: TreasureId;
  name: string;
  /** Câu tiếng Việt HOÀN CHỈNH nêu nội tại cùng các con số: client chỉ hiển thị, không tự diễn giải số */
  desc: string;
  /** Số liệu để server thi hành (`systems/treasure.ts`); `desc` nhắc đúng từng số ở đây (test) */
  params: Readonly<Record<string, number>>;
  /** Hệ được tăng sát thương (chỉ pháp bảo kiểu "tăng sát thương một hệ") */
  element?: Element;
}

const pct = (ratio: number) => `${Math.round(ratio * 100)}%`;

const HO_THAN = { intervalS: 10, shieldRatio: 0.15 } as const;
const HAP_LINH = { mpRatio: 0.03 } as const;
const XICH_DIEM = { dmgRatio: 0.15 } as const;
const HAN_BANG = { dmgRatio: 0.15 } as const;
const DINH_TAM = { hpRatioPerS: 0.01, stillS: 1 } as const;
const PHONG_HANH = { speedRatio: 0.1, ms: 4000 } as const;

export const TREASURES: readonly TreasureDef[] = [
  {
    id: "ho_than_an",
    name: "Hộ Thân Ấn",
    params: HO_THAN,
    desc: `Mỗi ${HO_THAN.intervalS} giây tự dựng một lớp khiên bằng ${pct(HO_THAN.shieldRatio)} khí huyết tối đa.`,
  },
  {
    id: "hap_linh_chau",
    name: "Hấp Linh Châu",
    params: HAP_LINH,
    desc: `Mỗi lần hạ một con quái, hồi ${pct(HAP_LINH.mpRatio)} linh lực tối đa.`,
  },
  {
    id: "xich_diem_an",
    name: "Xích Diễm Ấn",
    params: XICH_DIEM,
    element: "hoa",
    desc: `Chiêu hệ Hỏa gây thêm ${pct(XICH_DIEM.dmgRatio)} sát thương.`,
  },
  {
    id: "han_bang_an",
    name: "Hàn Băng Ấn",
    params: HAN_BANG,
    element: "bang",
    desc: `Chiêu hệ Băng gây thêm ${pct(HAN_BANG.dmgRatio)} sát thương.`,
  },
  {
    id: "dinh_tam_chung",
    name: "Định Tâm Chung",
    params: DINH_TAM,
    desc: `Đứng yên từ ${DINH_TAM.stillS} giây trở đi, mỗi giây hồi ${pct(DINH_TAM.hpRatioPerS)} khí huyết tối đa.`,
  },
  {
    id: "phong_hanh_boi",
    name: "Phong Hành Bội",
    params: PHONG_HANH,
    desc: `Sau khi hạ một con quái, tăng ${pct(PHONG_HANH.speedRatio)} tốc độ di chuyển trong ${PHONG_HANH.ms / 1000} giây.`,
  },
];

export const TREASURE_BY_ID: Readonly<Record<string, TreasureDef>> = Object.fromEntries(
  TREASURES.map((t) => [t.id, t]),
);

/** Tra pháp bảo theo id không tin được (tin nhắn client, file lưu): id lạ / độc (kể cả "constructor") -> `undefined`. */
export function treasureOf(id: unknown): TreasureDef | undefined {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(TREASURE_BY_ID, id)
    ? TREASURE_BY_ID[id]
    : undefined;
}

// ---------- Rơi đồ ----------

export interface DropEntry {
  itemId: string;
  /** Xác suất rơi mỗi lần quái chết (0..1), mỗi dòng tung độc lập */
  chance: number;
  min: number;
  max: number;
}

/** Bảng rơi đồ theo id quái (MONSTERS trong game.ts) */
export const DROP_TABLES: Record<string, DropEntry[]> = {
  tho: [
    { itemId: "long_tho", chance: 0.5, min: 1, max: 2 },
    { itemId: "hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    // Trứng LT-01 Bạch Linh Hồ (mục 121 B4, #3624): rơi RẤT HIẾM từ Linh Thố (quái bậc thấp nhất); chủ yếu mua ở quầy lái buôn. Tỉ lệ thấp để thu nhập bán trứng không lấn át thu nhập săn thường (can-bang / balance giữ).
    { itemId: "trung_bach_linh_ho", chance: 0.0015, min: 1, max: 1 },
  ],
  lang: [
    { itemId: "nanh_soi", chance: 0.45, min: 1, max: 2 },
    { itemId: "hoi_huyet_dan", chance: 0.12, min: 1, max: 1 },
    { itemId: "hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    // Trứng linh thú Luyện Khí (mục 121 B4, #3624) rơi RẤT HIẾM từ Hôi Lang: LT-02 Kim Mao Thử (chỉ rơi) + LT-03 Ngân Nguyệt Ấu Lang (cũng mua ở quầy lái buôn). Tỉ lệ thấp để không phá cân bằng thu nhập Luyện Khí.
    { itemId: "trung_kim_mao_thu", chance: 0.001, min: 1, max: 1 },
    { itemId: "trung_ngan_nguyet_au_lang", chance: 0.0008, min: 1, max: 1 },
  ],
  ho: [
    { itemId: "da_ho", chance: 0.5, min: 1, max: 1 },
    // Trứng LT-04 Bạch Văn Ấu Hổ (mục 121 B4, #3624): rơi HIẾM từ Hắc Hổ (quái Trúc Cơ), chỉ có từ săn quái bậc này. Tỉ lệ (A, #3648): ~0,1 % — trung bình 1.000 con; đủ hiếm nhưng không phải 5.000 lần như lô 2 cũ.
    { itemId: "trung_bach_van_au_ho", chance: 0.001, min: 1, max: 1 },
    { itemId: "hoi_huyet_dan", chance: 0.2, min: 1, max: 2 },
    { itemId: "hoi_linh_dan", chance: 0.15, min: 1, max: 2 },
    { itemId: "tu_khi_dan", chance: 0.01, min: 1, max: 1 },
    // Kinh quyển chiêu cơ bản (M7.4): rơi rất hiếm (ngoài việc mua ở cửa hàng)
    { itemId: bookIdOf("hoa_van_kiem"), chance: 0.012, min: 1, max: 1 },
    { itemId: bookIdOf("bon_thach_quyen"), chance: 0.012, min: 1, max: 1 },
    // Kinh quyển Kim / Thổ Trúc Cơ, Huyền phẩm (CT6 lát 1, A): rơi hiếm từ quái Trúc Cơ (không từ trùm: giữ nguyên số Linh thạch / giờ của mục 30)
    { itemId: bookIdOf("thanh_van_kiem_khi"), chance: 0.01, min: 1, max: 1 },
    { itemId: bookIdOf("ban_thach_ho_the"), chance: 0.01, min: 1, max: 1 },
    { itemId: bookIdOf("doc_dang_phuc"), chance: 0.008, min: 1, max: 1 }, // bẫy Mộc (CT9 lát 1)
    // Chiêu Thủy Trúc Cơ (CT7 #1052, E; A chuyển từ trùm Nguyên Anh Thiên Hàn Vương sang quái Trúc Cơ: chiêu rr 2 không thể chỉ rơi từ trùm cao hơn cấp chiêu)
    { itemId: bookIdOf("thi_doc_am_chuong"), chance: 0.005, min: 1, max: 1 },
    // Băng + Âm Trúc Cơ, Huyền phẩm (CT8 lát 1, A): rơi hiếm từ quái Trúc Cơ
    { itemId: bookIdOf("han_bang_nhat_chuong"), chance: 0.0035, min: 1, max: 1 },
    { itemId: bookIdOf("minh_anh_phuc_chuong"), chance: 0.0035, min: 1, max: 1 },
    // Âm Trúc Cơ, Huyền phẩm (lô 1 Âm #1186, E): rơi hiếm từ quái Trúc Cơ (Hắc Hổ `ho` — cổng 15-20 phút giữ bởi `balance/dungeon.test.ts`, sách KHÔNG tính vào mẫu số)
    { itemId: bookIdOf("tich_da_phan_anh"), chance: 0.0035, min: 1, max: 1 },
  ],
  mang: [
    { itemId: "vay_mang", chance: 1, min: 2, max: 4 },
    // Trứng LT-05 Thanh Ngọc Linh Xà (mục 121 B4, #3624): rơi HIẾM từ Xích Mãng (trùm Trúc Cơ); loài cao, mục tiêu dài hạn. Tỉ lệ (A, #3648): 0,5 % — trung bình 200 trùm; thu nhập bán trứng ~4 % tiền một con trùm, không lấn át số Linh thạch/giờ của mục 30.
    { itemId: "trung_thanh_ngoc_linh_xa", chance: 0.005, min: 1, max: 1 },
    // 0.6 x 1-2 -> 0.3 x 1 (M6, #403): đan là phần thưởng hiếm, không phải nguồn tu vi chính của người Kim Đan săn Xích Mãng
    { itemId: "tu_khi_dan", chance: 0.3, min: 1, max: 1 },
    { itemId: "hoi_huyet_dan", chance: 1, min: 2, max: 3 },
    // Trùm Trúc Cơ rơi kinh quyển chiêu cao cấp (M7.4): phần thưởng của việc hạ trùm
    { itemId: bookIdOf("thanh_tung_phi_cham"), chance: 0.25, min: 1, max: 1 },
    { itemId: bookIdOf("cuu_cung_khon_sat"), chance: 0.25, min: 1, max: 1 },
    // Kim Trúc Cơ, Huyền phẩm (CT17 lát 1, G): rơi hiếm từ Xích Mãng (trùm Trúc Cơ, giữ nguyên số Linh thạch / giờ mục 30)
    { itemId: bookIdOf("thuc_giap_phi_tan"), chance: 0.01, min: 1, max: 1 },
    // Vô sắc Trúc Cơ, Huyền phẩm (CT8 lát 3, A): rơi từ TRÙM Trúc Cơ (Xích Mãng), KHÔNG từ Hắc Hổ vì bí cảnh đòi thưởng >= 15 phút săn quái tốt nhất cùng bậc (`balance/dungeon.test.ts` đỏ ở 14,86 khi thêm 0,3 % x 2 vào Hắc Hổ)
    { itemId: bookIdOf("su_tu_hong"), chance: 0.006, min: 1, max: 1 },
    { itemId: bookIdOf("cam_long_khau"), chance: 0.006, min: 1, max: 1 },
    // Mộc Trúc Cơ, Huyền phẩm (CT17 lát 2, G): rơi hiếm từ Xích Mãng (trùm Trúc Cơ), KHÔNG từ Hắc Hổ (giữ `balance/dungeon.test.ts`)
    { itemId: bookIdOf("me_hon_huong_quyet"), chance: 0.006, min: 1, max: 1 },
    // Băng + Lôi Trúc Cơ, Huyền phẩm (CT15 đợt 3, D #1185): rơi từ TRÙM Trúc Cơ (Xích Mãng), KHÔNG từ Hắc Hổ (lý do tương tự: giữ `balance/dungeon.test.ts`). Hàn Giao Tiễn (bolt băng) + Lôi Âm (ấn gắn dấu cho cặp dấu+kích)
    { itemId: bookIdOf("giao_can_cung"), chance: 0.006, min: 1, max: 1 },
    { itemId: bookIdOf("loi_am_an"), chance: 0.006, min: 1, max: 1 },
    // Lôi Trúc Cơ, Huyền phẩm (CT15 đợt 2, D #1185): rơi từ TRÙM Trúc Cơ (Xích Mãng), KHÔNG từ Hắc Hổ — Hắc Hổ là con săn Linh thạch/phút cao nhất cùng bậc, thêm sách vào nó đẩy denominator của `balance/dungeon.test.ts` lên làm bí cảnh Linh Hư < 15 phút (đỏ ở 14,90)
    { itemId: bookIdOf("loi_hoa_pha_ta_chuong"), chance: 0.006, min: 1, max: 1 },
    // Thủy Trúc Cơ, Huyền phẩm (CT15 đợt 2 slice THỦY, D #1185): rơi từ TRÙM Trúc Cơ (Xích Mãng), KHÔNG từ Hắc Hổ (lý do tương tự Lôi ở trên)
    { itemId: bookIdOf("thai_hoa_bo_nguyen"), chance: 0.006, min: 1, max: 1 },
    // Độc Mộc Trúc Cơ, Huyền phẩm (A, #1187 / book-drop-realm): hai sách trước đây CHỈ rơi từ Độc Tước (Nguyên Anh, cao hơn cấp chiêu hai bậc); Xích Mãng là trùm Trúc Cơ, hợp chủ đề rắn / độc, và KHÔNG phải Hắc Hổ (giữ `balance/dungeon.test.ts`)
    { itemId: bookIdOf("hac_sa_doc_chuong"), chance: 0.006, min: 1, max: 1 },
    { itemId: bookIdOf("thiem_to_cong"), chance: 0.006, min: 1, max: 1 },
    // Hỏa Trúc Cơ, Huyền phẩm (lô 2 Hỏa #1186, E; A #1424: dời từ Yêu Vương — trùm bí cảnh 3-4 người, 0,5 % ≈ 200 lượt mới ra, thực tế không ai kiếm được — sang Xích Mãng trùm Trúc Cơ 0,6 % như các rr2 Trúc Cơ khác): rơi hiếm từ Xích Mãng (trùm Trúc Cơ, hợp chủ đề ma trảo máu), KHÔNG từ Hắc Hổ (giữ balance/dungeon.test.ts)
    { itemId: bookIdOf("ma_trao_phe_huyet"), chance: 0.006, min: 1, max: 1 },
    // Băng Trúc Cơ, Huyền phẩm (lát 4 tồn kho #2039, D): ba công pháp Băng cg1 (Băng Cơ Ngọc Cốt / Hàn Phách Chú / Câu Hồn Tỏa) rơi từ TRÙM Trúc Cơ (Xích Mãng), KHÔNG từ Hắc Hổ (giữ balance/dungeon.test.ts). Hộ thể + cone tê cóng
    { itemId: bookIdOf("bang_co_ngoc_cot"), chance: 0.006, min: 1, max: 1 },
    { itemId: bookIdOf("han_phach_chu"), chance: 0.006, min: 1, max: 1 },
    { itemId: bookIdOf("cau_hon_toa"), chance: 0.006, min: 1, max: 1 },
    // Băng + Phong Trúc Cơ, Huyền phẩm (CT9 lát 2 #1054, G): rơi hiếm từ Xích Mãng (trùm Trúc Cơ), KHÔNG từ Hắc Hổ (giữ balance/dungeon.test.ts). Hàn Tiêm Phục (bẫy băng) + Phong Lâm Phục (bẫy gió)
    { itemId: bookIdOf("han_tiem_phuc"), chance: 0.006, min: 1, max: 1 },
    { itemId: bookIdOf("phong_lam_phuc"), chance: 0.006, min: 1, max: 1 },
  ],
  // Thanh Xà: trùm CẦM ĐƯỜNG Lạc Hà bậc Luyện Khí (CD5 #1065). Ambush-only, thưởng chính là payRewards của cảnh chặn đường; rơi phụ đan thường khi hạ
  thanh_xa: [
    { itemId: "hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "tu_khi_dan", chance: 0.3, min: 1, max: 1 },
  ],
  // Quái Kim Đan (M6, #403; số đo ở docs/CAN_BANG.md): mỗi loài rơi nguyên liệu của mình + chút đan
  suong_ho: [
    { itemId: "suong_mao", chance: 0.5, min: 1, max: 2 },
    { itemId: "hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.04, min: 1, max: 1 },
    { itemId: bookIdOf("lac_tuyet_phan_phi"), chance: 0.02, min: 1, max: 1 }, // kinh quyển hiếm (M7.4)
    { itemId: bookIdOf("thu_thuy_kiem_anh"), chance: 0.012, min: 1, max: 1 }, // Kim + Thủy (CT6 lát 1)
    { itemId: bookIdOf("phi_kiem_tam_lien"), chance: 0.008, min: 1, max: 1 }, // đạn bay Kim (CT9 lát 1)
    { itemId: bookIdOf("hoi_phong_lien_chuong"), chance: 0.005, min: 1, max: 1 }, // Phong Kim Đan (CT8 lát 1)
    // Âm Kim Đan, Huyền phẩm (lô 1 Âm #1186, E): rơi hiếm từ quái Kim Đan
    { itemId: bookIdOf("thuc_phat_am_trao"), chance: 0.005, min: 1, max: 1 },
    // Thủy Kim Đan, Huyền phẩm (CT15 đợt 2 slice THỦY, D #1185): rơi hiếm từ Sương Hồ (quái Kim Đan hệ băng, hợp thủy)
    { itemId: bookIdOf("huyet_co_bi_kinh"), chance: 0.006, min: 1, max: 1 },
    { itemId: bookIdOf("toa_long_cam_na"), chance: 0.006, min: 1, max: 1 },
    // Băng + Lôi Kim Đan, Huyền phẩm (CT15 đợt 3, D #1185): rơi hiếm từ Sương Hồ (quái Kim Đan hệ băng/thủy). Hàn Sương Phong Mạch (trap xích băng) + Tử Điện Xuyên Vân (bolt kích dấu Lôi)
    { itemId: bookIdOf("han_suong_toa"), chance: 0.006, min: 1, max: 1 },
    { itemId: bookIdOf("tu_dien_thoa"), chance: 0.006, min: 1, max: 1 },
  ],
  thach_quy: [
    { itemId: "quy_giap", chance: 0.5, min: 1, max: 2 },
    { itemId: "hoi_linh_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.04, min: 1, max: 1 },
    { itemId: bookIdOf("cuu_cung_khon_sat"), chance: 0.02, min: 1, max: 1 }, // kinh quyển hiếm (M7.4)
    { itemId: bookIdOf("liet_dia_nhat_quyen"), chance: 0.012, min: 1, max: 1 }, // Thổ (CT6 lát 1)
    { itemId: bookIdOf("phan_nhac_tram"), chance: 0.012, min: 1, max: 1 },
    { itemId: bookIdOf("loi_lien_chau"), chance: 0.008, min: 1, max: 1 }, // sét lan Lôi (CT9 lát 1)
    { itemId: bookIdOf("loi_dinh_nhat_miet"), chance: 0.005, min: 1, max: 1 }, // Lôi Kim Đan (CT8 lát 1)
    // Hỏa + Phong Kim Đan, Huyền phẩm (lô 2 #1186, E): rơi hiếm từ Thạch Quy (quái Kim Đan); giữ số Linh thạch / giờ mục 30
    { itemId: bookIdOf("phat_hoa_hang_ma"), chance: 0.005, min: 1, max: 1 },
    { itemId: bookIdOf("am_phong_quyen_hon"), chance: 0.005, min: 1, max: 1 },
  ],
  doc_thiem: [
    { itemId: "doc_nang", chance: 0.45, min: 1, max: 2 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: bookIdOf("me_tung_bo"), chance: 0.02, min: 1, max: 1 }, // kinh quyển hiếm (M7.4)
    { itemId: bookIdOf("thanh_tung_phi_cham"), chance: 0.02, min: 1, max: 1 },
    { itemId: bookIdOf("liet_diem_tran"), chance: 0.008, min: 1, max: 1 }, // vùng cháy Hỏa (CT9 lát 1)
    { itemId: bookIdOf("xich_tuoc_phu"), chance: 0.005, min: 1, max: 1 }, // phù Hỏa Kim Đan (CT8 lát 1)
    { itemId: bookIdOf("hoa_huyet_phe_nguyen"), chance: 0.005, min: 1, max: 1 }, // vô sắc Kim Đan (CT8 lát 3)
    // Vô sắc Kim Đan (`reqRealm` 3), Huyền phẩm (CT17 lát 3, G; nguồn rơi chuyển từ Xích Mãng sang Độc Thiềm vì Xích Mãng là trùm TRÚC CƠ, `book-drop-realm.test.ts`): rơi hiếm
    { itemId: bookIdOf("huyet_trao_pha_mach"), chance: 0.006, min: 1, max: 1 },
  ],
  // Hồ tộc ở Hồ Lâm Hải (#2038 lát Hồ-A + #2103 lát Hồ-A3): đan hồi phục + nguyên liệu riêng của tộc (da_ho_lam_hai / mat_ho / chau_mi_ho). Nguyên liệu giữ Linh thạch / giờ trong 2x bãi cùng bậc (yeu-toc-kinh-te.test.ts).
  ngan_ho: [
    { itemId: "da_ho_lam_hai", chance: 0.4, min: 1, max: 2 }, // nguyên liệu Hồ tộc (#2103 lát Hồ-A3)
    { itemId: "hoi_huyet_dan", chance: 0.15, min: 1, max: 1 },
    { itemId: "hoi_linh_dan", chance: 0.1, min: 1, max: 1 },
  ],
  nhi_vi_linh_ho: [
    { itemId: "da_ho_lam_hai", chance: 0.4, min: 1, max: 2 }, // nguyên liệu Hồ tộc (#2103 lát Hồ-A3)
    { itemId: "hoi_huyet_dan", chance: 0.18, min: 1, max: 1 },
    { itemId: "hoi_linh_dan", chance: 0.12, min: 1, max: 1 },
  ],
  hong_diep_ho: [
    { itemId: "mat_ho", chance: 0.3, min: 1, max: 2 }, // nguyên liệu Hồ tộc (#2103 lát Hồ-A3)
    { itemId: "hoi_huyet_dan", chance: 0.2, min: 1, max: 2 },
    { itemId: "hoi_linh_dan", chance: 0.15, min: 1, max: 2 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.02, min: 1, max: 1 },
  ],
  huyen_ho: [
    { itemId: "mat_ho", chance: 0.3, min: 1, max: 2 }, // nguyên liệu Hồ tộc (#2103 lát Hồ-A3)
    { itemId: "dai_hoi_huyet_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.04, min: 1, max: 1 },
  ],
  ngu_vi_yeu_ho: [
    { itemId: "chau_mi_ho", chance: 0.2, min: 1, max: 2 }, // nguyên liệu Hồ tộc (#2103 lát Hồ-A3)
    { itemId: "dai_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  cuu_vi_thien_ho: [
    { itemId: "chau_mi_ho", chance: 0.2, min: 1, max: 2 }, // nguyên liệu Hồ tộc (#2103 lát Hồ-A3)
    { itemId: "dai_hoi_huyet_dan", chance: 0.12, min: 1, max: 2 },
    { itemId: "dai_hoi_linh_dan", chance: 0.1, min: 1, max: 2 },
  ],
  // Xà tộc ở Ma Xà Hoang (#2104 lát Xà-A + Xà-B sinh + lát Xà-A3): đan hồi phục (Kim Đan) + nguyên liệu riêng của tộc (xa_thue / xa_dam / linh_xa_chau). Nguyên liệu giữ Linh thạch / giờ trong 2x bãi cùng bậc (yeu-toc-kinh-te.test.ts).
  thanh_lan_mang: [
    { itemId: "xa_thue", chance: 0.4, min: 1, max: 2 }, // nguyên liệu Xà tộc (#2104 lát Xà-A3)
    { itemId: "dai_hoi_huyet_dan", chance: 0.04, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.03, min: 1, max: 1 },
  ],
  xa_tram: [
    { itemId: "xa_thue", chance: 0.4, min: 1, max: 2 }, // nguyên liệu Xà tộc (#2104 lát Xà-A3)
    { itemId: "dai_hoi_huyet_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.04, min: 1, max: 1 },
  ],
  thanh_lan_xa: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.04, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.03, min: 1, max: 1 },
  ],
  bich_lan_xa: [
    { itemId: "xa_dam", chance: 0.3, min: 1, max: 2 }, // nguyên liệu Xà tộc (#2104 lát Xà-A3)
    { itemId: "dai_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
  ],
  xa_ma_mang: [
    { itemId: "xa_dam", chance: 0.3, min: 1, max: 2 }, // nguyên liệu Xà tộc (#2104 lát Xà-A3)
    { itemId: "dai_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  kim_lan_mang: [
    { itemId: "linh_xa_chau", chance: 0.2, min: 1, max: 2 }, // nguyên liệu Xà tộc (#2104 lát Xà-A3)
    { itemId: "dai_hoi_huyet_dan", chance: 0.12, min: 1, max: 2 },
    { itemId: "dai_hoi_linh_dan", chance: 0.1, min: 1, max: 2 },
  ],
  // Hai trùm Hồ tộc (lát Hồ-A2 + #2103 lát Hồ-A3): đan Kim Đan + nguyên liệu riêng. Vân Tương Hồ Điệp rơi CHẮC từ Vạn Tướng Hồ Vương (vật chứng nhiệm vụ, KHÔNG giá); Ngọc Diện Hồ Cơ là trùm nhỏ, không rơi nguyên liệu trùm.
  ngoc_dien_ho_co: [
    { itemId: "dai_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "dai_hoi_linh_dan", chance: 0.6, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.3, min: 1, max: 1 },
  ],
  van_tuong_ho_vuong: [
    { itemId: "van_tuong_ho_dien", chance: 1, min: 2, max: 3 }, // vật chứng nhiệm vụ (#2103 lát Hồ-A3), giá 0 (KHÔNG bán được) — ITEM_VALUE vẫn khai khoá theo luật mọi vật phẩm rơi đều có khoá
    { itemId: "dai_hoi_huyet_dan", chance: 1, min: 2, max: 3 },
    { itemId: "dai_hoi_linh_dan", chance: 1, min: 1, max: 2 },
    { itemId: "tu_khi_dan", chance: 0.5, min: 1, max: 1 },
  ],
  // Hai trùm Xà tộc (lát Xà-A2 + #2104 lát Xà-A3): đan Kim Đan chắc chắn (mẫu Hồ-A2) + nguyên liệu riêng. Huyền Lân Xà Quân (trùm nhỏ) rơi Linh Xà Châu như Kim Lân Mãng; Xà Quân Nghịch Lân rơi CHẮC từ Bách Miếu Xà Vương (vật chứng nhiệm vụ, KHÔNG giá).
  huyen_lan_xa_quan: [
    { itemId: "linh_xa_chau", chance: 0.5, min: 1, max: 1 }, // nguyên liệu Xà tộc (#2104 lát Xà-A3)
    { itemId: "dai_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "dai_hoi_linh_dan", chance: 0.6, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.3, min: 1, max: 1 },
  ],
  bach_mieu_xa_vuong: [
    { itemId: "xa_quan_nghich_lan", chance: 1, min: 2, max: 3 }, // vật chứng nhiệm vụ (#2104 lát Xà-A3), giá 0 (KHÔNG bán được) — ITEM_VALUE vẫn khai khoá theo luật mọi vật phẩm rơi đều có khoá
    { itemId: "dai_hoi_huyet_dan", chance: 1, min: 2, max: 3 },
    { itemId: "dai_hoi_linh_dan", chance: 1, min: 1, max: 2 },
    { itemId: "tu_khi_dan", chance: 0.5, min: 1, max: 1 },
  ],
  // Hùng tộc ở U Hùng Lĩnh (#2290 lát Hùng-A1): CHƯA SINH, bậc Nguyên Anh (4), quái thường — tạm mượn đan hồi phục sẵn có (chance < 1, tăng theo bậc);
  // nguyên liệu riêng Hùng tộc rơi từ lát Hùng-A3 (#2526); KHÔNG rơi sách nên book-drop-realm KHÔNG đổi
  hung_au: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: "hung_bi", chance: 0.35, min: 1, max: 1 },
  ],
  hung_non: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "hung_bi", chance: 0.35, min: 1, max: 1 },
  ],
  hung_u_lanh: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.14, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.04, min: 1, max: 1 },
    { itemId: "hung_dam", chance: 0.35, min: 1, max: 1 },
  ],
  thiet_bi_hung: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.12, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "hung_dam", chance: 0.3, min: 1, max: 1 },
  ],
  ban_son_hung: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.13, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "hung_dam", chance: 0.3, min: 1, max: 1 },
  ],
  kim_boi_hung: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.15, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: "hung_chuong", chance: 0.3, min: 1, max: 1 },
  ],
  thai_nhac_hung: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.16, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "hung_chuong", chance: 0.25, min: 1, max: 1 },
    { itemId: "thai_nhac_dam", chance: 0.2, min: 1, max: 1 },
  ],
  // Hổ tộc ở Liệt Hổ Hoang (#2419 lát Hổ-A1): CHƯA SINH, bậc Hóa Thần — tạm chỉ đan hồi phục sẵn có; nguyên liệu riêng là lát Hổ-A3; KHÔNG rơi sách
  ho_au: [
    { itemId: "ho_bi", chance: 0.35, min: 1, max: 1 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
  ],
  bach_van_thieu_ho: [
    { itemId: "ho_bi", chance: 0.25, min: 1, max: 1 },
    { itemId: "ho_nha", chance: 0.25, min: 1, max: 1 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    // Oán Hồn Xuy Phong (vô sắc, chú gọi hồn oan oán khí ăn mòn; chiêu tồn kho ĐỢT 9 #2039): rơi hiếm từ hổ non Bạch Vân bậc Hóa Thần
    { itemId: bookIdOf("van_hon_chu"), chance: 0.008, min: 1, max: 1 },
  ],
  ho_van: [
    { itemId: "ho_nha", chance: 0.4, min: 1, max: 1 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  ho_kim_cuong: [
    { itemId: "ho_cot", chance: 0.2, min: 1, max: 1 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.12, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.04, min: 1, max: 1 },
  ],
  bach_van_manh_ho: [
    { itemId: "ho_cot", chance: 0.25, min: 1, max: 1 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.13, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.04, min: 1, max: 1 },
  ],
  ho_liet_vuong: [
    { itemId: "ho_cot", chance: 0.35, min: 1, max: 1 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.16, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.06, min: 1, max: 1 },
  ],
  bach_ngach_ho: [
    { itemId: "ho_cot", chance: 0.3, min: 1, max: 1 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.15, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.05, min: 1, max: 1 },
  ],
  // Viên tộc ở Linh Viên Sơn (#2420 lát Viên-A1): CHƯA SINH, bậc Hóa Thần — tạm chỉ đan hồi phục sẵn có; nguyên liệu riêng là lát sau; KHÔNG rơi sách
  da_vien: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: "vien_mao", chance: 0.35, min: 1, max: 1 },
  ],
  vien_con: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "vien_mao", chance: 0.3, min: 1, max: 1 },
  ],
  vien_linh: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "vien_tam_huyet", chance: 0.3, min: 1, max: 1 },
  ],
  thong_ty_vien: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.11, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.03, min: 1, max: 1 },
    { itemId: "vien_tam_huyet", chance: 0.25, min: 1, max: 1 },
    { itemId: "xuyen_bich_giac", chance: 0.2, min: 1, max: 1 },
  ],
  vien_tinh_anh: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.16, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: "xuyen_bich_giac", chance: 0.35, min: 1, max: 1 },
  ],
  thinh_kinh_bach_vien: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.13, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.05, min: 1, max: 1 },
  ],
  bach_mi_vien_ton: [
    { itemId: "dai_hoi_huyet_dan", chance: 0.15, min: 1, max: 1 },
    { itemId: "dai_hoi_linh_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "tu_khi_dan", chance: 0.05, min: 1, max: 1 },
  ],
  // Hai trùm Viên (#2443 lát Viên-A2, sinh từ #2486): tạm chỉ đan Hóa Thần sẵn có, nguyên liệu / sách là lát sau
  vien_lao_to: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.6, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.5, min: 1, max: 1 },
  ],
  thinh_phap_vien_vuong: [
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
  ],
  // Trùm Kim Đan: bãi của đội 3-4 người; Giao Lân là nguyên liệu bộ III
  hac_giao: [
    { itemId: "giao_lan", chance: 1, min: 2, max: 4 },
    { itemId: "doc_nang", chance: 0.8, min: 1, max: 2 },
    { itemId: "dai_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "tu_khi_dan", chance: 0.5, min: 1, max: 1 },
    // Băng + Phong Kim Đan, Huyền phẩm (CT9 lát 2 #1054, G): rơi hiếm từ Hắc Giao (trùm Kim Đan); hac_giao trước KHÔNG rơi sách → thêm ở đây (hợp bậc Kim Đan, giữ balance/dungeon.test.ts, KHÔNG đụng Hắc Hổ)
    { itemId: bookIdOf("bang_tien_vu"), chance: 0.006, min: 1, max: 1 }, // Băng Tiễn Vũ (đạn bay băng)
    { itemId: bookIdOf("cuong_phong_vu"), chance: 0.006, min: 1, max: 1 }, // Cuồng Phong Vũ (đạn bay gió)
  ],
  // Quái Nguyên Anh (M7.5b / M7.5c; số đo ở docs/CAN_BANG.md): mỗi loài rơi nguyên liệu của mình + chút đan cấp 3 và kinh quyển hiếm
  han_lang: [
    { itemId: "han_lang_mao", chance: 0.5, min: 1, max: 2 },
    { itemId: "dai_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.03, min: 1, max: 1 },
    { itemId: bookIdOf("lac_tuyet_phan_phi"), chance: 0.02, min: 1, max: 1 },
    // Kinh quyển 6 chiêu Nguyên Anh đợt 2 (M7.9, #654): rơi hiếm
    { itemId: bookIdOf("han_quang_tien"), chance: 0.02, min: 1, max: 1 },
    { itemId: bookIdOf("bach_kim_trao"), chance: 0.015, min: 1, max: 1 },
    { itemId: bookIdOf("hon_phien_tuong"), chance: 0.006, min: 1, max: 1 }, // tượng Âm (CT9 lát 1)
    { itemId: bookIdOf("minh_vu_lac_hon"), chance: 0.006, min: 1, max: 1 }, // quạt Âm Nguyên Anh (CT8 lát 2)
    // Âm Nguyên Anh, Địa phẩm (lô 1 Âm #1186, E): rơi hiếm từ quái Nguyên Anh
    { itemId: bookIdOf("kho_mach_dan_luu"), chance: 0.005, min: 1, max: 1 },
    // Thủy Nguyên Anh, Địa phẩm (CT15 đợt 2 slice THỦY, D #1185): rơi hiếm từ Hàn Lang (quái Nguyên Anh hệ thủy, hợp thủy)
    { itemId: bookIdOf("huyet_ti_phuoc_than"), chance: 0.006, min: 1, max: 1 },
    { itemId: bookIdOf("no_dao_bai_khong"), chance: 0.006, min: 1, max: 1 },
    // Băng Nguyên Anh, Địa phẩm (CT15 đợt 3, D #1185): rơi hiếm từ Hàn Lang (quái Nguyên Anh hệ băng, hợp băng). Băng Phách Xuyên Tâm (bolt kim băng)
    { itemId: bookIdOf("bang_phach_than_cham"), chance: 0.006, min: 1, max: 1 },
  ],
  phong_nha: [
    { itemId: "phong_nha_vu", chance: 0.5, min: 1, max: 2 },
    { itemId: "dai_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.03, min: 1, max: 1 },
    { itemId: bookIdOf("thanh_tung_phi_cham"), chance: 0.02, min: 1, max: 1 },
    { itemId: bookIdOf("bang_hoa_loan"), chance: 0.02, min: 1, max: 1 },
    { itemId: bookIdOf("han_quang_tien"), chance: 0.012, min: 1, max: 1 },
    { itemId: bookIdOf("van_kiem_quy_tong"), chance: 0.008, min: 1, max: 1 }, // Kim, Địa phẩm (CT6 lát 1)
    // Thổ Nguyên Anh, Địa phẩm (CT17 lát 1, G): rơi hiếm từ Phong Nha. Đặt ở bậc Trung/Hậu kỳ (nguồn tu vi của hai bậc này) để thu nhập
    // bán sách nâng hai bậc, giữ đường thu nhập Nguyên Anh không tụt quá 5% giữa các bậc; đặt ở Cốt Tượng (nguồn Sơ kỳ) sẽ đẩy tier[0] vượt ngưỡng.
    { itemId: bookIdOf("chuong_vu_phong_lam"), chance: 0.008, min: 1, max: 1 },
    { itemId: bookIdOf("thien_la_loi_cam"), chance: 0.006, min: 1, max: 1 }, // Lôi gắn dấu, Địa phẩm (CT8 lát 2)
    { itemId: bookIdOf("chuong_tam_loi_bao"), chance: 0.006, min: 1, max: 1 }, // Lôi kích dấu (CT8 lát 2)
    { itemId: bookIdOf("bach_thu_khieu_phong"), chance: 0.006, min: 1, max: 1 }, // Phong tăng tốc đồng đội (CT8 lát 2)
    // Mộc Nguyên Anh, Địa phẩm (CT17 lát 2, G): rơi hiếm từ Phong Nha (giữ thu nhập Nguyên Anh như CT17 lát 1)
    { itemId: bookIdOf("man_da_hoa_kinh"), chance: 0.008, min: 1, max: 1 },
    // Lôi Nguyên Anh gắn dấu (CT15 đợt 2, D #1185): rơi hiếm từ Phong Nha (quái Nguyên Anh), giữ số Linh thạch / giờ mục 30
    { itemId: bookIdOf("chan_hon_loi_phap"), chance: 0.006, min: 1, max: 1 },
    // Vô sắc Nguyên Anh, Địa phẩm (CT17 lát 3, G): rơi hiếm từ Phong Nha (quái Nguyên Anh), giữ thu nhập Nguyên Anh như các lát trước
    { itemId: bookIdOf("bach_cot_hong_nhan"), chance: 0.006, min: 1, max: 1 },
    // Hỏa Nguyên Anh, Địa phẩm (lô 2 Hỏa #1186, E): rơi hiếm từ Phong Nha (quái Nguyên Anh); giữ số Linh thạch / giờ mục 30
    { itemId: bookIdOf("huyet_mang_pha_giap"), chance: 0.005, min: 1, max: 1 },
  ],
  cot_tuong: [
    { itemId: "tuong_cot", chance: 0.5, min: 1, max: 2 },
    { itemId: "dai_hoi_linh_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.04, min: 1, max: 1 },
    { itemId: bookIdOf("cuu_cung_khon_sat"), chance: 0.02, min: 1, max: 1 },
    { itemId: bookIdOf("van_thach_tran"), chance: 0.02, min: 1, max: 1 },
    { itemId: bookIdOf("van_hanh_bo"), chance: 0.015, min: 1, max: 1 },
    { itemId: bookIdOf("pha_son_nhat_kich"), chance: 0.006, min: 1, max: 1 }, // chiêu vận Thổ (CT9 lát 1)
    { itemId: bookIdOf("long_tuong_ho_the"), chance: 0.006, min: 1, max: 1 }, // vô sắc hộ thể Nguyên Anh (CT8 lát 3)
  ],
  doc_tuoc: [
    { itemId: "doc_tuoc_nang", chance: 0.45, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: bookIdOf("me_tung_bo"), chance: 0.02, min: 1, max: 1 },
    { itemId: bookIdOf("liet_hoa_kiem"), chance: 0.018, min: 1, max: 1 },
    { itemId: bookIdOf("van_hanh_bo"), chance: 0.012, min: 1, max: 1 },
    // Kinh quyển 4 chiêu hệ Mộc cao cấp (CT7 #1052, Dev E; A hạ 2 % -> 1,2 % theo mức 0,6-1,2 % của AGENTS.md): rơi hiếm từ Độc Tước (quái Mộc)
    { itemId: bookIdOf("hac_sa_doc_chuong"), chance: 0.012, min: 1, max: 1 },
    { itemId: bookIdOf("thiem_to_cong"), chance: 0.012, min: 1, max: 1 },
    { itemId: bookIdOf("doan_truong_chi_phap"), chance: 0.012, min: 1, max: 1 },
    { itemId: bookIdOf("kho_moc_phung_xuan_quyet"), chance: 0.012, min: 1, max: 1 },
    { itemId: bookIdOf("phuong_minh_cau_hoang"), chance: 0.006, min: 1, max: 1 }, // Hỏa khống chế Nguyên Anh (CT8 lát 2)
    // Vô sắc Nguyên Anh, Địa phẩm (CT17 lát 3, G): rơi hiếm từ Độc Tước (quái Nguyên Anh), giữ thu nhập Nguyên Anh như các lát trước
    { itemId: bookIdOf("niep_hon_doat_phat"), chance: 0.006, min: 1, max: 1 },
  ],
  // Trùm Nguyên Anh: bãi của đội 3-4 người; Thiên Hàn châu là nguyên liệu vũ khí bộ IV
  thien_han_vuong: [
    { itemId: "thien_han_chau", chance: 1, min: 2, max: 4 },
    { itemId: "doc_tuoc_nang", chance: 0.8, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
    { itemId: "tu_khi_dan", chance: 0.6, min: 1, max: 2 },
    // Trùm rơi kinh quyển chiêu cao cấp nhất (M7.9, #654): Liệt Hỏa Kiếm, hiếm nhưng là phần thưởng hạ trùm
    { itemId: bookIdOf("liet_hoa_kiem"), chance: 0.25, min: 1, max: 1 },
    // Băng Nguyên Anh, Địa phẩm (CT9 lát 2 #1054, G): Hàn Thi Tỏa Mạch (vùng băng làm chậm) rơi hiếm từ Thiên Hàn Vương (trùm Nguyên Anh băng)
    { itemId: bookIdOf("han_thi_chuong"), chance: 0.006, min: 1, max: 1 },
  ],
  // Trùm Nguyên Anh U Hùng Lĩnh (Hùng-A2 #2290): rơi theo khuôn `thien_han_vuong` — Nguyên Anh châu (nguyên liệu vũ khí bộ IV) + đan hồi + sách chiêu hiếm
  u_hung_vuong: [
    { itemId: "thien_han_chau", chance: 1, min: 2, max: 4 },
    { itemId: "doc_tuoc_nang", chance: 0.8, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
    { itemId: "tu_khi_dan", chance: 0.6, min: 1, max: 2 },
    { itemId: bookIdOf("liet_hoa_kiem"), chance: 0.25, min: 1, max: 1 },
    // Phong Nguyên Anh, Địa phẩm (CT9 lát 2 #1054, G): Phong Huyền Hào (chiêu vận aura gió) rơi hiếm từ U Hùng Vương (trùm Nguyên Anh U Hùng Lĩnh)
    { itemId: bookIdOf("phong_huyen_hao"), chance: 0.006, min: 1, max: 1 },
  ],
  // Quái Hóa Thần của Lang Hoang (D1 #1466 lát A1): CHƯA sinh ngoài hoang. Lát A2: nguyên liệu Hóa Thần riêng (`docs/QUAI_HOA_THAN_DE_XUAT.md` mục 5.1) + đan cấp 3 có sẵn;
  // lát C thêm sách chiêu `reqRealm` 5, lát B thêm trùm (cốt Lang Vương / hồn tinh rơi chắc từ Thiên Lang Vương).
  da_lang: [
    { itemId: "bi_lang_hoang", chance: 0.5, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: bookIdOf("tu_truc_phi_diep"), chance: 0.008, min: 1, max: 1 }, // Tử Trúc Kiếm Kinh: mộc, phiệp lá độc (tồn kho đợt 8, #2039)
  ],
  hac_phong_lang: [
    { itemId: "nanh_nguyet", chance: 0.45, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    // Thanh Minh Phong Kinh (phong, quạt ba luồng; chiêu tồn kho ĐỢT 6 #2039): rơi hiếm từ sói Hắc Phong (gió) bậc Hóa Thần
    { itemId: bookIdOf("thanh_minh_phong_kinh"), chance: 0.008, min: 1, max: 1 },
  ],
  huyet_nguyet_lang: [
    { itemId: "nanh_nguyet", chance: 0.5, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: bookIdOf("xich_luyen_doan_hon"), chance: 0.006, min: 1, max: 1 },
    // Cửu U Hàn Ma Kinh (bang, vực băng hàn ma; chiêu tồn kho ĐỢT 6 #2039): rơi hiếm từ sói Huyết Nguyệt (trán vệt trăng lạnh) bậc Hóa Thần
    { itemId: bookIdOf("cuu_u_han_ma_kinh"), chance: 0.008, min: 1, max: 1 },
  ],
  xich_diem_lang: [
    { itemId: "bi_lang_hoang", chance: 0.45, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    // Sách chiêu Hóa Thần (D1 lát C): Xích Luyện Đoạn Hồn (hỏa, đao) rơi hiếm từ sói lửa
    { itemId: bookIdOf("xich_luyen_doan_hon"), chance: 0.01, min: 1, max: 1 },
    // Cửu Tiêu Ngự Lôi Quyết (lôi, sét gắn dấu; chiêu tồn kho ĐỢT 7 #2039): rơi hiếm từ sói Xích Điễm (sét) bậc Hóa Thần
    { itemId: bookIdOf("cuu_tieu_than_loi"), chance: 0.008, min: 1, max: 1 },
  ],
  thuong_nguyet_lang: [
    { itemId: "cot_lang_vuong", chance: 0.5, min: 1, max: 2 },
    { itemId: "hon_tinh_thien_lang", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    // Thái Sơn Áp Đỉnh (thổ, khống chế) rơi hiếm từ sói già dày nhất; Tâm Kiếm Vô Hình ít hơn
    { itemId: bookIdOf("thai_son_ap_dinh"), chance: 0.012, min: 1, max: 1 },
    { itemId: bookIdOf("tam_kiem_vo_hinh"), chance: 0.006, min: 1, max: 1 },
  ],
  ngan_nguyet_lang: [
    { itemId: "cot_lang_vuong", chance: 0.3, min: 1, max: 1 },
    { itemId: "nanh_nguyet", chance: 0.3, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    // Tâm Kiếm Vô Hình (kim, kiếm) rơi hiếm từ sói bạc
    { itemId: bookIdOf("tam_kiem_vo_hinh"), chance: 0.01, min: 1, max: 1 },
  ],
  // Trùm Lang Hoang (D1 #1466 lát B): bãi của đội 3-4 người; Cốt Lang Vương và Hồn Tinh Thiên Lang rơi CHẮC từ Thiên Lang Vương (nguyên liệu bộ V quý nhất), Lang Vương (trùm nhỏ) rơi ít hơn.
  // Sách chiêu Hóa Thần (lát C) sẽ rơi từ Thiên Lang Vương ở lát sau.
  lang_vuong: [
    { itemId: "cot_lang_vuong", chance: 0.8, min: 1, max: 2 },
    { itemId: "hon_tinh_thien_lang", chance: 0.3, min: 1, max: 1 },
    { itemId: "nanh_nguyet", chance: 0.6, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.6, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.5, min: 1, max: 1 },
    // Trùm nhỏ rơi sách chiêu Hóa Thần hiếm hơn trùm chương (D1 lát B sau lát C): một chiêu, 5 %
    { itemId: bookIdOf("xich_luyen_doan_hon"), chance: 0.05, min: 1, max: 1 },
  ],
  thien_lang_vuong: [
    { itemId: "cot_lang_vuong", chance: 1, min: 2, max: 4 },
    { itemId: "hon_tinh_thien_lang", chance: 1, min: 1, max: 2 },
    { itemId: "bi_lang_hoang", chance: 0.8, min: 1, max: 2 },
    { itemId: "nanh_nguyet", chance: 0.8, min: 1, max: 2 },
    // Vật phẩm cốt truyện (nhiệm vụ 5.3 đòi một mảnh mỗi người): rơi CHẮC 3-4 mảnh để cả đội 3-4 người nhặt đủ sau một lượt hạ trùm
    { itemId: "manh_ao_liet_duong", chance: 1, min: 3, max: 4 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
    // Trùm chương rơi CẢ BA kinh quyển Hóa Thần của lát C (như Thiên Hàn Vương rơi Liệt Hỏa Kiếm 25 %, đội 3-4 người chia nhau): 20 % mỗi quyển
    { itemId: bookIdOf("xich_luyen_doan_hon"), chance: 0.2, min: 1, max: 1 },
    { itemId: bookIdOf("tam_kiem_vo_hinh"), chance: 0.2, min: 1, max: 1 },
    { itemId: bookIdOf("thai_son_ap_dinh"), chance: 0.2, min: 1, max: 1 },
  ],
  // Quái Hóa Thần của Uy Vân Kinh (D1 #1466 lát A1 chương 6): đan cấp 3 có sẵn, nguyên liệu riêng (Huyết Ảnh Tinh, Tủy Phi Cương: lát D2), mảnh sổ huyết trận (cốt truyện chương 6) và sách chiêu `reqRealm` 5 (lát F).
  nga_quy: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
  ],
  luyen_huyet_de_tu: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  huyet_anh: [
    { itemId: "manh_so_tran", chance: 0.3, min: 1, max: 1 }, // vật phẩm cốt truyện (nhiệm vụ 6.1): 25 con ~ 7 mảnh
    { itemId: "huyet_anh_tinh", chance: 0.4, min: 1, max: 2 }, // nguyên liệu hài / ngọc bội bộ V (lát D2)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    // Khô Hồn Chưởng (âm, chưởng suy yếu; chiêu tồn kho ĐỢT 7 #2039): rơi hiếm từ Huyết Ảnh bậc Hóa Thần
    { itemId: bookIdOf("kho_hon_an_than"), chance: 0.008, min: 1, max: 1 },
  ],
  cuong_thi: [
    { itemId: "tuy_phi_cuong", chance: 0.45, min: 1, max: 2 }, // nguyên liệu hài / ngọc bội bộ V (lát D2)
    { itemId: bookIdOf("am_hoa_thieu_cot"), chance: 0.008, min: 1, max: 1 }, // Phần Thi Quyết (lát F): xác chết luyện lửa đen
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  huyet_mi: [
    { itemId: "manh_so_tran", chance: 0.3, min: 1, max: 1 }, // vật phẩm cốt truyện (nhiệm vụ 6.2): bám mùi máu, mảnh sổ dính trên người
    { itemId: "huyet_anh_tinh", chance: 0.35, min: 1, max: 2 }, // nguyên liệu hài / ngọc bội bộ V (lát D2)
    { itemId: bookIdOf("huyet_ma_thon_thien"), chance: 0.01, min: 1, max: 1 }, // Thôn Huyết Ma Chưởng (lát F)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  huyet_sat_chan_truyen: [
    { itemId: "tuy_phi_cuong", chance: 0.4, min: 1, max: 2 }, // nguyên liệu hài / ngọc bội bộ V (lát D2)
    { itemId: bookIdOf("huyet_ma_thon_thien"), chance: 0.006, min: 1, max: 1 }, // Thôn Huyết Ma Chưởng (lát F), hiếm hơn Huyết Mị
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
  ],
  // Quái Luyện Hư của Triều Khư (#1663 lát 7-A1): CHƯA sinh. Bảng rơi TẠM chỉ có đan cấp 3 có sẵn; nguyên liệu Giao / thủy quỷ, bộ VI và sách chiêu `reqRealm` 6 thêm ở các lát sau (`docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5).
  han_giao_au: [
    { itemId: "gan_giao_han", chance: 0.55, min: 1, max: 2 }, // nguyên liệu bộ VI (#1663 lát 7-B1)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
    // Phần Thiên Chân Hỏa (hỏa, AoE cháy; chiêu tồn kho ĐỢT 7 #2039): rơi hiếm từ Hàn Giao Ấu bậc Luyện Hư
    { itemId: bookIdOf("phan_thien_liet_diem"), chance: 0.008, min: 1, max: 1 },
  ],
  nich_hon: [
    { itemId: bookIdOf("cuu_minh_truy_hon"), chance: 0.008, min: 1, max: 1 },
    { itemId: "xac_tram_ho", chance: 0.5, min: 1, max: 2 }, // nguyên liệu bộ VI (#1663 lát 7-B1)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    // Cửu Thiên Cương Phong (phong, quạt + haste đồng đội; chiêu tồn kho ĐỢT 6 #2039): rơi hiếm từ Nịch Hồn bậc Luyện Hư
    { itemId: bookIdOf("cuu_thien_cuong_phong"), chance: 0.008, min: 1, max: 1 },
    // Huyết Sơn Ma Thân (thổ, hộ thể; chiêu tồn kho ĐỢT 7 #2039): rơi hiếm từ Nịch Hồn bậc Luyện Hư
    { itemId: bookIdOf("huyet_son_bat_dong"), chance: 0.008, min: 1, max: 1 },
  ],
  hai_u_linh: [
    { itemId: "manh_bia_vuc_sau", chance: 0.45, min: 1, max: 1 }, // vật phẩm cốt truyện (nhiệm vụ 7.2): 20 con ~ 9 mảnh (đủ 6 mảnh với xác suất ~94,5 %; 40 % chỉ 87,4 %)
    { itemId: bookIdOf("cuu_minh_truy_hon"), chance: 0.01, min: 1, max: 1 }, // Cửu Minh Chân Kinh: âm, hồn nước // kinh quyển Luyện Hư (#1663 lát 7-B2)
    { itemId: "xac_tram_ho", chance: 0.45, min: 1, max: 2 }, // nguyên liệu bộ VI (#1663 lát 7-B1)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: bookIdOf("thi_hong_chan_hon"), chance: 0.008, min: 1, max: 1 }, // Thi Hống Công: kim, tiếng gào suy yếu (tồn kho đợt 8, #2039)
  ],
  thuy_thi: [
    { itemId: bookIdOf("am_nguyet_phuoc_hon"), chance: 0.008, min: 1, max: 1 }, // Ám Nguyệt Quyết: âm, xác trầm hồ
    { itemId: "xac_tram_ho", chance: 0.55, min: 1, max: 2 }, // nguyên liệu bộ VI (#1663 lát 7-B1)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: bookIdOf("kho_vinh_nhat_niem"), chance: 0.008, min: 1, max: 1 }, // Khô Vinh Vạn Mộc Kinh: mộc, luồng rút sinh khí độc (tồn kho đợt 8, #2039)
  ],
  huyen_bang_giao: [
    { itemId: bookIdOf("thai_am_han_vuc"), chance: 0.008, min: 1, max: 1 }, // Thái Âm Hàn Kinh: băng nguyên, giao băng
    { itemId: "gan_giao_han", chance: 0.4, min: 1, max: 2 }, // nguyên liệu bộ VI (#1663 lát 7-B1)
    { itemId: "lan_giao_long", chance: 0.45, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: bookIdOf("thien_loi_cuu_giang"), chance: 0.008, min: 1, max: 1 }, // Thiên Lôi Chính Pháp: lôi, sét gắn dấu (tồn kho đợt 8, #2039)
  ],
  han_giao_ho_ve: [
    { itemId: "gan_giao_han", chance: 0.35, min: 1, max: 2 }, // nguyên liệu bộ VI (#1663 lát 7-B1)
    { itemId: "lan_giao_long", chance: 0.55, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    // Khai Thiên Nhất Quyền (vô sắc, quyền pháp hoang cổ một thức đấm thủng mây kiếp, khống chế; chiêu tồn kho ĐỢT 9 #2039): rơi hiếm từ Hà Giao hộ vệ bậc Luyện Hư
    { itemId: bookIdOf("khai_thien_quyen"), chance: 0.008, min: 1, max: 1 },
  ],
  // Năm quái thường Hàn Giao Lĩnh (#3478 PR 1): CHƯA sinh. Bảng rơi TẠM chỉ đan cấp 3 có sẵn (cùng mẫu Triều Khư); nguyên liệu đặc thù hệ băng/thủy/kim + sách chiêu `reqRealm` 6 thêm khi đăng ký bản đồ `han_giao_linh` (`docs/QUAI_HAN_GIAO_LINH_DE_XUAT.md` mục 5).
  boi_son_quy: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.05, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.04, min: 1, max: 1 },
  ],
  han_son_quy: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
  ],
  liet_khong_ung: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
  ],
  tran_mon_thach_tuong: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  co_an_linh: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  // Quái Đại Thừa của Kiếm Trạch (#1703 lát 9-A1): CHƯA sinh. Bảng rơi TẠM chỉ có đan cấp 3 có sẵn; nguyên liệu khôi lỗi / âm binh / kiếm, bộ VIII và sách chiêu `reqRealm` 8 thêm ở các lát sau (`docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 5).
  am_binh: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "am_binh_lenh", chance: 0.15, min: 1, max: 1 }, // nguyên liệu bộ VIII (#1703 lát 9-B1)
  ],
  co_chien_khoi_binh: [
    { itemId: bookIdOf("khoi_loi_ho_phap"), chance: 0.006, min: 1, max: 1 }, // Khôi Giáp Quyết: khiên khôi lỗi
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "co_khoi_tan_giap", chance: 0.5, min: 1, max: 2 }, // nguyên liệu bộ VIII (#1703 lát 9-B1)
  ],
  kiem_linh: [
    { itemId: bookIdOf("van_kiem_quy_phong"), chance: 0.01, min: 1, max: 1 }, // Quy Phong Kiếm Phổ: quạt kiếm, Kiếm Linh (#1703 lát 11-A)
    { itemId: bookIdOf("vong_xuyen_hu_mo"), chance: 0.008, min: 1, max: 1 }, // Hư Mộ Kinh: nấm mộ hư không, Kiếm Linh (Đợt 10 #2039, chiêu GỐC none r8)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "tan_kiem_y", chance: 0.6, min: 1, max: 2 }, // nguyên liệu bộ VIII (#1703 lát 9-B1)
  ],
  thiet_giap_am_binh: [
    { itemId: bookIdOf("am_binh_khoa_tran"), chance: 0.006, min: 1, max: 1 }, // Âm Khóa Trận Đồ: vùng khóa
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "co_khoi_tan_giap", chance: 0.4, min: 1, max: 2 }, // nguyên liệu bộ VIII (#1703 lát 9-B1)
    { itemId: "am_binh_lenh", chance: 0.25, min: 1, max: 1 },
  ],
  am_tuong: [
    { itemId: bookIdOf("am_binh_khoa_tran"), chance: 0.008, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "am_binh_lenh", chance: 0.9, min: 1, max: 2 }, // nguyên liệu bộ VIII (#1703 lát 9-B1): tinh anh nguồn rơi Âm Binh Lệnh gần như chắc
  ],
  co_chien_khoi_loi: [
    { itemId: bookIdOf("khoi_loi_ho_phap"), chance: 0.008, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.12, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "co_khoi_hach", chance: 0.45, min: 1, max: 1 }, // nguyên liệu bộ VIII (#1703 lát 9-B1)
    { itemId: "hon_nguyen_kim_tuy", chance: 0.3, min: 1, max: 1 },
  ],
  // Bốn trùm Kiếm Trạch (#1703 lát 9-A2): bảng rơi TẠM chỉ có đan cấp 3 (nguyên liệu, bộ VIII, sách chiêu Đại Thừa thêm ở lát 9-B); trùm chương rơi chắc, trùm nhỏ theo xác suất.
  co_chien_khoi_tuong: [
    { itemId: bookIdOf("khoi_loi_ho_phap"), chance: 0.2, min: 1, max: 1 }, // trùm nhỏ rơi 20 % mỗi quyển Đại Thừa (đội chia nhau; #1703 lát 11-A)
    { itemId: bookIdOf("van_kiem_quy_phong"), chance: 0.2, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.5, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.4, min: 1, max: 1 },
    { itemId: "co_khoi_tan_giap", chance: 0.8, min: 1, max: 2 }, // nguyên liệu bộ VIII (#1703 lát 9-B1): trùm nhỏ rơi ít hơn trùm chương
    { itemId: "hon_nguyen_kim_tuy", chance: 0.4, min: 1, max: 1 },
  ],
  doan_thien_chien_hon: [
    { itemId: bookIdOf("am_binh_khoa_tran"), chance: 0.2, min: 1, max: 1 }, // trùm nhỏ rơi 20 % mỗi quyển Đại Thừa (#1703 lát 11-A)
    { itemId: bookIdOf("khoi_loi_ho_phap"), chance: 0.2, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.6, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.5, min: 1, max: 1 },
    { itemId: "am_binh_lenh", chance: 0.6, min: 1, max: 2 }, // nguyên liệu bộ VIII (#1703 lát 9-B1): trùm nhỏ rơi ít hơn trùm chương
    { itemId: "co_khoi_hach", chance: 0.3, min: 1, max: 1 },
  ],
  van_kiem_oan_hon: [
    { itemId: bookIdOf("van_kiem_quy_phong"), chance: 0.2, min: 1, max: 1 }, // trùm nhỏ rơi 20 % mỗi quyển Đại Thừa (#1703 lát 11-A)
    { itemId: bookIdOf("am_binh_khoa_tran"), chance: 0.2, min: 1, max: 1 },
    { itemId: "manh_tan_bia_kiem_trach", chance: 1, min: 3, max: 4 }, // vật phẩm cốt truyện (nhiệm vụ 9.3): rơi CHẮC, đội 3-4 người mỗi người một mảnh (#1703 lát 9-C)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.6, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.5, min: 1, max: 1 },
    { itemId: "tan_kiem_y", chance: 0.9, min: 2, max: 4 }, // nguyên liệu bộ VIII (#1703 lát 9-B1): trùm nhỏ rơi ít hơn trùm chương
  ],
  ngu_to_tan_tran: [
    { itemId: bookIdOf("van_kiem_quy_phong"), chance: 0.25, min: 1, max: 1 }, // trùm chương rơi 25 % / 20 % mỗi quyển Đại Thừa (#1703 lát 11-A)
    { itemId: bookIdOf("am_binh_khoa_tran"), chance: 0.2, min: 1, max: 1 },
    { itemId: "manh_tan_bia_kiem_trach", chance: 1, min: 3, max: 4 }, // vật phẩm cốt truyện (nhiệm vụ 9.3): rơi CHẮC, đội 3-4 người mỗi người một mảnh (#1703 lát 9-C)
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
    { itemId: "co_khoi_hach", chance: 1, min: 1, max: 2 }, // nguyên liệu bộ VIII (#1703 lát 9-B1): trùm chương rơi CHẮC (đội chia nhau)
    { itemId: "co_khoi_tan_giap", chance: 1, min: 2, max: 3 },
    { itemId: "hon_nguyen_kim_tuy", chance: 0.6, min: 1, max: 1 },
  ],
  // Quái Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-A1): CHƯA sinh. Bảng rơi TẠM chỉ có đan cấp 3 có sẵn; nguyên liệu bộ IX, mảnh xích / hào quang và sách chiêu `reqRealm` 9 thêm ở các lát sau (`docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 5).
  tan_anh_am_binh: [
    { itemId: "thuong_hoi_huyet_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "tan_anh_phach", chance: 0.5, min: 1, max: 2 }, // nguyên liệu bộ IX (#1703 lát 10-B)
  ],
  tan_anh_giao: [
    { itemId: bookIdOf("xich_phong_an_toa"), chance: 0.006, min: 1, max: 1 }, // Xích Ấn Chú Thư: xích kéo, Tàn Ảnh Giao (#1703 lát 11-A)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "tan_anh_phach", chance: 0.5, min: 1, max: 2 }, // nguyên liệu bộ IX (#1703 lát 10-B)
  ],
  tan_anh_lang: [
    { itemId: bookIdOf("loi_kiep_giang_the"), chance: 0.006, min: 1, max: 1 }, // Kiếp Lôi Chân Kinh: sấm đánh đất
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "tan_anh_phach", chance: 0.55, min: 1, max: 2 }, // nguyên liệu bộ IX (#1703 lát 10-B)
    { itemId: "la_kho_hinh_cua", chance: 0.3, min: 1, max: 1 }, // vật phẩm cốt truyện (việc phụ Khách áo xám) (#1703 lát 10-C)
  ],
  hao_quang_linh: [
    { itemId: bookIdOf("hao_quang_chieu_the"), chance: 0.01, min: 1, max: 1 }, // Quang Chiếu Quyết: vầng hào quang
    { itemId: bookIdOf("minh_khong_miet_hon"), chance: 0.008, min: 1, max: 1 }, // Minh Không Quyết: hồn diệt, Hào Quang Linh (Đợt 10 #2039, chiêu GỐC none r9)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "manh_hao_quang", chance: 0.6, min: 1, max: 2 }, // nguyên liệu bộ IX (#1703 lát 10-B)
  ],
  xich_anh_thu: [
    { itemId: bookIdOf("xich_phong_an_toa"), chance: 0.01, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.12, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "khoen_xich_phong_an", chance: 0.7, min: 1, max: 2 }, // nguyên liệu bộ IX (#1703 lát 10-B)
    { itemId: "manh_xich_phong_an", chance: 0.4, min: 1, max: 1 }, // vật phẩm cốt truyện (nhiệm vụ 10.2 / việc phụ đài): cày được một mình (#1703 lát 10-C)
  ],
  tan_anh_hat: [
    { itemId: bookIdOf("loi_kiep_giang_the"), chance: 0.008, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.12, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "tan_anh_phach", chance: 0.5, min: 1, max: 2 }, // nguyên liệu bộ IX (#1703 lát 10-B)
  ],
  // Ba trùm Thiên Môn Hạ (#1703 lát 10-A2): bảng rơi TẠM chỉ có đan cấp 3 (nguyên liệu bộ IX, mảnh xích / hào quang, sách chiêu Độ Kiếp thêm ở lát 10-B); trùm chương rơi chắc, trùm nhỏ theo xác suất.
  tan_bang_lao_to: [
    { itemId: bookIdOf("loi_kiep_giang_the"), chance: 0.2, min: 1, max: 1 }, // trùm nhỏ rơi 20 % mỗi quyển Độ Kiếp (#1703 lát 11-A)
    { itemId: bookIdOf("hao_quang_chieu_the"), chance: 0.2, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.5, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.4, min: 1, max: 1 },
    { itemId: "con_bang_tan_vu", chance: 0.8, min: 1, max: 2 }, // nguyên liệu bộ IX (#1703 lát 10-B): trùm nhỏ rơi ít hơn trùm chương
    { itemId: "tan_anh_phach", chance: 0.6, min: 2, max: 3 },
  ],
  ho_hoang_tan_hon: [
    { itemId: bookIdOf("xich_phong_an_toa"), chance: 0.2, min: 1, max: 1 }, // trùm nhỏ rơi 20 % mỗi quyển Độ Kiếp (#1703 lát 11-A)
    { itemId: bookIdOf("loi_kiep_giang_the"), chance: 0.2, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.6, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.5, min: 1, max: 1 },
    { itemId: "bach_ho_sat_cot", chance: 0.9, min: 2, max: 4 }, // nguyên liệu bộ IX (#1703 lát 10-B): trùm nhỏ rơi ít hơn trùm chương
    { itemId: "tan_anh_phach", chance: 0.8, min: 2, max: 3 },
    { itemId: "manh_xich_phong_an", chance: 1, min: 2, max: 3 }, // vật phẩm cốt truyện (nhiệm vụ 10.2): rơi CHẮC, đội 3-4 người (#1703 lát 10-C)
  ],
  tan_hon_yeu_hoang: [
    { itemId: bookIdOf("xich_phong_an_toa"), chance: 0.25, min: 1, max: 1 }, // trùm chương rơi 25 % / 20 % mỗi quyển Độ Kiếp (#1703 lát 11-A)
    { itemId: bookIdOf("hao_quang_chieu_the"), chance: 0.2, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
    { itemId: "khoen_xich_phong_an", chance: 1, min: 2, max: 3 }, // nguyên liệu bộ IX (#1703 lát 10-B): trùm chương rơi CHẮC (đội chia nhau)
    { itemId: "manh_hao_quang", chance: 1, min: 2, max: 3 },
    { itemId: "bach_ho_sat_cot", chance: 0.6, min: 1, max: 1 },
    { itemId: "con_bang_tan_vu", chance: 0.6, min: 1, max: 1 },
  ],
  // Trùm Uy Vân Kinh (D1 #1466 lát E chương 6): đan cấp 3 rơi chắc (đội chia nhau), nguyên liệu hài / ngọc bội bộ V (lát D2) và sách chiêu Hóa Thần của Uy Vân (lát F).
  huyet_hai_lao_ma: [
    { itemId: "huyet_anh_tinh", chance: 0.8, min: 1, max: 2 }, // lát D2: trùm nhỏ rơi nguyên liệu hài / ngọc bội bộ V ít hơn trùm chương
    { itemId: "tuy_phi_cuong", chance: 0.6, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.6, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.5, min: 1, max: 1 },
    // Huyết Lao Ma Công là công pháp riêng của lão ma (nguồn: thả từ chính hắn): trùm nhỏ rơi 30 % (đội 2-4 người chia nhau)
    { itemId: bookIdOf("huyet_lao_khon_thien"), chance: 0.3, min: 1, max: 1 },
  ],
  huyet_ma_ho_phap: [
    { itemId: "huyet_anh_tinh", chance: 1, min: 2, max: 4 }, // lát D2: trùm chương rơi CHẮC nguyên liệu hài / ngọc bội bộ V (đội chia nhau)
    { itemId: "tuy_phi_cuong", chance: 1, min: 1, max: 3 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
    // Trùm chương rơi CẢ BA kinh quyển Hóa Thần của Uy Vân (như Thiên Lang Vương rơi ba quyển Lang Hoang): 20 % mỗi quyển
    { itemId: bookIdOf("huyet_ma_thon_thien"), chance: 0.2, min: 1, max: 1 },
    { itemId: bookIdOf("am_hoa_thieu_cot"), chance: 0.2, min: 1, max: 1 },
    { itemId: bookIdOf("huyet_lao_khon_thien"), chance: 0.2, min: 1, max: 1 },
  ],
  // Ba trùm Giao của Triều Khư (#1663 lát 7-A2): bảng rơi TẠM chỉ có đan cấp 3 (nguyên liệu riêng, bộ VI, sách chiêu Luyện Hư thêm ở lát 7-B); trùm chương rơi chắc, trùm nhỏ theo xác suất (đội chia nhau).
  tram_uyen_lao_giao: [
    { itemId: "manh_bia_vuc_sau", chance: 0.6, min: 1, max: 2 }, // vật phẩm cốt truyện (7.2): trùm nhỏ rơi thêm cho đội
    { itemId: bookIdOf("quy_xa_ho_the"), chance: 0.2, min: 1, max: 1 }, // Quy Xà Chân Kinh: trùm nhỏ rơi 20 %
    { itemId: "lan_giao_long", chance: 0.8, min: 1, max: 2 }, // nguyên liệu bộ VI (#1663 lát 7-B1): trùm nhỏ rơi ít hơn trùm chương
    { itemId: "giac_giao_long", chance: 0.6, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.5, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.4, min: 1, max: 1 },
  ],
  long_huyet_giao_vuong: [
    { itemId: bookIdOf("quy_xa_ho_the"), chance: 0.2, min: 1, max: 1 }, // Quy Xà Chân Kinh: trùm nhỏ rơi 20 % (đội chia nhau)
    { itemId: "lan_giao_long", chance: 0.8, min: 1, max: 2 }, // nguyên liệu bộ VI (#1663 lát 7-B1): trùm nhỏ rơi ít hơn trùm chương
    { itemId: "cot_long_huyet", chance: 1, min: 1, max: 1 }, // xương long huyết rơi CHẮC từ hai trùm Giao (đội chia nhau)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.6, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.5, min: 1, max: 1 },
  ],
  giao_hoang: [
    { itemId: bookIdOf("thai_am_han_vuc"), chance: 0.25, min: 1, max: 1 }, // trùm chương rơi 25 % / 20 % mỗi quyển Luyện Hư (như Thiên Lang Vương, Hộ Pháp)
    { itemId: bookIdOf("am_nguyet_phuoc_hon"), chance: 0.2, min: 1, max: 1 },
    { itemId: "lan_giao_long", chance: 1, min: 2, max: 3 }, // nguyên liệu bộ VI (#1663 lát 7-B1): trùm chương rơi CHẮC (đội chia nhau)
    { itemId: "giac_giao_long", chance: 1, min: 1, max: 2 },
    { itemId: "cot_long_huyet", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
  ],
  // Năm trùm Hàn Giao Lĩnh (#3478 PR 2): CHƯA SINH (MONSTER_CAP 0, bản đồ `han_giao_linh` chưa đăng ký). Bảng rơi TẠM = nguyên liệu bộ VI (chung với Triều Khư, kế thừa `QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5 — hai vùng bậc 6 chung bộ nguyên liệu) + đan cấp 3, tỷ lệ như trùm chương Giao Hoàng (rơi CHẮC, đội chia nhau). Đồ rơi riêng theo lore (mảnh bia mộ HG-05 `giao_thu_mo`, vảy tổ tiên rồng HG-04 `phuc_hai_giao`) + sách chiêu Luyện Hư khi viết BOSSES (PR 3). Số khởi đầu, hiệu chỉnh khi đăng ký bản đồ theo `docs/CAN_BANG.md`.
  ngu_nhan_thong_linh: [
    { itemId: "lan_giao_long", chance: 1, min: 2, max: 3 },
    { itemId: "giac_giao_long", chance: 1, min: 1, max: 2 },
    { itemId: "cot_long_huyet", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
  ],
  tran_uyen_giao: [
    { itemId: "lan_giao_long", chance: 1, min: 2, max: 3 },
    { itemId: "giac_giao_long", chance: 1, min: 1, max: 2 },
    { itemId: "cot_long_huyet", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
  ],
  hai_ca_ngu_co: [
    { itemId: "lan_giao_long", chance: 1, min: 2, max: 3 },
    { itemId: "giac_giao_long", chance: 1, min: 1, max: 2 },
    { itemId: "cot_long_huyet", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
  ],
  phuc_hai_giao: [
    { itemId: "lan_giao_long", chance: 1, min: 2, max: 3 },
    { itemId: "giac_giao_long", chance: 1, min: 1, max: 2 },
    { itemId: "cot_long_huyet", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
  ],
  giao_thu_mo: [
    { itemId: "lan_giao_long", chance: 1, min: 2, max: 3 },
    { itemId: "giac_giao_long", chance: 1, min: 1, max: 2 },
    { itemId: "cot_long_huyet", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
  ],
  // Quái + trùm Hạt tộc của U Hồn Điện (#1663 lát 8-A + 8-B1): đan cấp 3 + nguyên liệu bộ VII (nang độc, gai độc, đuôi Cửu Tiết, tủy Tử Sa, kim đuôi cát); sách chiêu Hợp Thể thêm ở lát 8-B2. Trùm chương rơi chắc, trùm nhỏ theo xác suất (đội chia nhau).
  sa_hat: [
    { itemId: "nang_doc_hat", chance: 0.55, min: 1, max: 2 }, // nguyên liệu bộ VII (#1663 lát 8-B1)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
  ],
  me_hat_ve: [
    { itemId: "gai_doc_hat_vuong", chance: 0.35, min: 1, max: 2 }, // nguyên liệu bộ VII (#1663 lát 8-B1)
    { itemId: bookIdOf("huyen_hon_tru_mo"), chance: 0.008, min: 1, max: 1 }, // Huyền Hồn Kinh: hồn ma trú mộ, Mê Hạt Vê (Đợt 10 #2039, chiêu GỐC none r7)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  thiet_giap_hat: [
    { itemId: "nang_doc_hat", chance: 0.5, min: 1, max: 2 }, // nguyên liệu bộ VII (#1663 lát 8-B1)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  huyet_vi_hat: [
    { itemId: "nang_doc_hat", chance: 0.45, min: 1, max: 2 }, // nguyên liệu bộ VII (#1663 lát 8-B1)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  cuu_tiet_hat: [
    { itemId: bookIdOf("bao_cat_phong_toa"), chance: 0.01, min: 1, max: 1 }, // Sa Phong Quyết: bão cát, Hạt Cửu Tiết (#1663 lát 8-B2)
    { itemId: bookIdOf("giap_cat_ho_the"), chance: 0.006, min: 1, max: 1 }, // Cát Giáp Quyết
    { itemId: "gai_doc_hat_vuong", chance: 0.3, min: 1, max: 2 }, // nguyên liệu bộ VII (#1663 lát 8-B1)
    { itemId: "duoi_cuu_tiet", chance: 0.2, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.09, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.07, min: 1, max: 1 },
  ],
  thien_doc_hat: [
    { itemId: bookIdOf("doc_hoa_khai_no"), chance: 0.008, min: 1, max: 1 }, // Hạt Độc Phổ: độc hoa, Thiên Độc Hạt (#1663 lát 8-B2)
    { itemId: "duoi_cuu_tiet", chance: 0.25, min: 1, max: 2 }, // nguyên liệu bộ VII (#1663 lát 8-B1)
    { itemId: "kim_vi_cat", chance: 0.4, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
  ],
  tu_sa_hat_vuong: [
    { itemId: bookIdOf("doc_hoa_khai_no"), chance: 0.2, min: 1, max: 1 }, // trùm nhỏ rơi 20 % mỗi quyển Hợp Thể (đội chia nhau; #1663 lát 8-B2)
    { itemId: bookIdOf("giap_cat_ho_the"), chance: 0.2, min: 1, max: 1 },
    { itemId: "gai_doc_hat_vuong", chance: 0.8, min: 1, max: 2 }, // nguyên liệu bộ VII (#1663 lát 8-B1): trùm nhỏ rơi ít hơn trùm chương
    { itemId: "duoi_cuu_tiet", chance: 0.6, min: 1, max: 1 },
    { itemId: "tuy_tu_sa", chance: 0.5, min: 1, max: 1 }, // tủy Tử Sa chỉ từ hai trùm Hạt (đội chia nhau)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.5, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.4, min: 1, max: 1 },
  ],
  hat_hoang_thu_lang: [
    { itemId: "manh_bia_chan_cua", chance: 1, min: 3, max: 4 }, // vật phẩm cốt truyện (nhiệm vụ 8.3): rơi CHẮC, đội 3-4 người mỗi người một mảnh (#1663 lát 8-C)
    { itemId: bookIdOf("doc_hoa_khai_no"), chance: 0.25, min: 1, max: 1 }, // trùm chương rơi 25 % / 20 % mỗi quyển Hợp Thể (như Giao Hoàng; #1663 lát 8-B2)
    { itemId: bookIdOf("bao_cat_phong_toa"), chance: 0.2, min: 1, max: 1 },
    { itemId: "duoi_cuu_tiet", chance: 1, min: 2, max: 3 }, // nguyên liệu bộ VII (#1663 lát 8-B1): trùm chương rơi CHẮC (đội chia nhau)
    { itemId: "tuy_tu_sa", chance: 1, min: 1, max: 1 },
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
  ],
  // Năm quái thường Mê Hạt Hoang (#3746 lát A): rơi CHUNG nguyên liệu bộ VII với U Hồn Điện (đáp A điểm 3: dùng nguyên liệu bộ VII sẵn có, KHÔNG thêm material chết — `tuy_tu_sa` chỉ từ hai trùm Hạt). Trùng nguồn nên player săn map nhánh cũng gom đủ bộ VII; cân bằng do `can-bang` đo.
  doc_giac_trung: [
    { itemId: "nang_doc_hat", chance: 0.5, min: 1, max: 2 }, // nguyên liệu bộ VII (#3746 lát A; chung với U Hồn Điện)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.06, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.05, min: 1, max: 1 },
  ],
  sa_giac_xa: [
    { itemId: "gai_doc_hat_vuong", chance: 0.4, min: 1, max: 2 }, // nguyên liệu bộ VII (#3746 lát A)
    { itemId: "kim_vi_cat", chance: 0.3, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  quy_dien_chu: [
    { itemId: "gai_doc_hat_vuong", chance: 0.35, min: 1, max: 2 }, // nguyên liệu bộ VII (#3746 lát A)
    { itemId: "thuong_hoi_huyet_dan", chance: 0.07, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.06, min: 1, max: 1 },
  ],
  xuong_rong_tinh: [
    { itemId: "duoi_cuu_tiet", chance: 0.3, min: 1, max: 2 }, // nguyên liệu bộ VII (#3746 lát A)
    { itemId: "nang_doc_hat", chance: 0.3, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.08, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.07, min: 1, max: 1 },
  ],
  hu_cot_thuu: [
    { itemId: "nang_doc_hat", chance: 0.45, min: 1, max: 2 }, // nguyên liệu bộ VII (#3746 lát A; mạnh nhất quái thường)
    { itemId: "kim_vi_cat", chance: 0.4, min: 1, max: 2 },
    { itemId: "thuong_hoi_huyet_dan", chance: 0.1, min: 1, max: 1 },
    { itemId: "thuong_hoi_linh_dan", chance: 0.08, min: 1, max: 1 },
  ],
  // Trùm bí cảnh (docs/THIET_KE_BI_CANH.md): đồ rơi như quái thường (chủ đồ theo đội); thưởng hoàn thành riêng ở `DUNGEONS`.
  // Đã tính vào cân bằng 4c-2 (`server/src/balance/dungeon.ts`).
  yeu_vuong: [
    { itemId: "vay_mang", chance: 1, min: 3, max: 5 },
    { itemId: "tu_khi_dan", chance: 0.8, min: 2, max: 3 },
    { itemId: "hoi_huyet_dan", chance: 1, min: 3, max: 4 },
    { itemId: bookIdOf("lac_tuyet_phan_phi"), chance: 0.3, min: 1, max: 1 }, // trùm bí cảnh rơi kinh quyển cao cấp (M7.4)
  ],
  // Trùm Hổ (lát Hổ-A2): CHƯA SINH; đan Hóa Thần như Thiên Lang Vương, nguyên liệu riêng Hổ (Sát Cốt / đao phổ) là lát Hổ-A3
  bach_sat_ho_vuong: [
    { itemId: "thuong_hoi_huyet_dan", chance: 1, min: 1, max: 2 },
    { itemId: "thuong_hoi_linh_dan", chance: 1, min: 1, max: 2 },
  ],
};

/**
 * Tung bảng rơi đồ. rng trả về số trong [0, 1) (truyền vào để test được).
 * `chanceMult` (M8, buff tông môn, `sectBuffOf(...).drop`) nhân cơ hội rơi của MỖI món (cơ hội >= 1 thì luôn rơi): mặc định 1 = không đổi gì; giá trị không hợp lệ
 * (không phải số hữu hạn, nhỏ hơn 1) coi là 1; kẹp tối đa 2 (buff thật không bao giờ vượt `SECT_BUFF_DROP_MAX`). Với `chanceMult` = 1 kết quả và số lần gọi `rng`
 * y hệt trước M8 (bench có seed không lệch quỹ đạo).
 */
export function rollDrops(
  monsterKind: string,
  rng: () => number = Math.random,
  chanceMult = 1,
): { itemId: string; qty: number }[] {
  const out: { itemId: string; qty: number }[] = [];
  const mult = Number.isFinite(chanceMult) && chanceMult > 1 ? Math.min(chanceMult, 2) : 1;
  for (const e of DROP_TABLES[monsterKind] ?? []) {
    if (rng() >= e.chance * mult) continue; // rng < 1 nên cơ hội >= 1 luôn rơi (không cần kẹp)
    const qty = e.min + Math.floor(rng() * (e.max - e.min + 1));
    out.push({ itemId: e.itemId, qty: Math.min(qty, e.max) });
  }
  return out;
}

// ---------- Túi đồ ----------

export const INVENTORY_SLOTS = 24;
/** Khoảng cách tối đa để nhặt đồ (px) */
export const PICKUP_RANGE = 48;
/** Trong khoảng này chỉ người được chia đồ nhặt được; sau đó server đặt owner = "" (ai cũng nhặt được) */
export const LOOT_OWNER_MS = 30_000;
/** Đồ rơi nằm trên đất bao lâu thì biến mất */
export const LOOT_DESPAWN_MS = 90_000;

export interface InvSlot {
  itemId: string;
  qty: number;
}
/** Túi đồ: mảng INVENTORY_SLOTS phần tử, ô trống là null */
export type Inventory = (InvSlot | null)[];

export function emptyInventory(): Inventory {
  return Array.from({ length: INVENTORY_SLOTS }, () => null);
}

/**
 * Cho qty vật phẩm vào túi (sửa trực tiếp slots): cộng dồn vào ô cùng loại trước, rồi tới ô trống.
 * Trả về số còn thừa không cho vào được (0 = vào hết).
 */
export function addToInventory(slots: Inventory, itemId: string, qty: number): number {
  const def = ITEM_BY_ID[itemId];
  if (!def || !(qty > 0)) return Math.max(0, qty || 0);
  let left = Math.floor(qty);
  for (const s of slots) {
    if (left === 0) break;
    if (s && s.itemId === itemId && s.qty < def.stack) {
      const n = Math.min(left, def.stack - s.qty);
      s.qty += n;
      left -= n;
    }
  }
  for (let i = 0; i < slots.length && left > 0; i++) {
    if (slots[i] === null) {
      const n = Math.min(left, def.stack);
      slots[i] = { itemId, qty: n };
      left -= n;
    }
  }
  return left;
}

// ---------- Đồ rơi trong state chung ----------

/**
 * Hình dạng một món đồ rơi trong state.loot (MapSchema, key = lootId).
 * Class schema thật nằm ở server/src/schema.ts; client đọc theo kiểu này.
 */
export interface LootView {
  itemId: string;
  qty: number;
  x: number;
  y: number;
  /** sessionId của người được nhặt trước; "" = ai cũng nhặt được */
  owner: string;
}

// ---------- Tin nhắn client -> server ----------
export interface UseItemMsg {
  slot: number;
}
export interface PickupMsg {
  lootId: string;
}
/** Vứt qty món ở ô slot xuống đất (qty bỏ trống = cả ô) */
export interface DropItemMsg {
  slot: number;
  qty?: number;
}

// ---------- Khoá món (mục 151.5, #3880) ----------
/**
 * Khoá theo LOẠI món (itemId), không theo ô: khoá đi cùng món khi mặc / tháo / tách chồng / cất rồi lấy lại.
 * Máy chủ từ chối làm MẤT món đã khoá (vứt, bán, đổi, nộp nhiệm vụ, làm nguyên liệu, cất kho tông môn).
 * Dùng (đan, kinh quyển) và mặc vẫn được: đó là người chơi cố ý dùng món đó.
 */
export const INV_LOCK_MSG = "invLock";
export interface InvLockMsg {
  itemId: string;
  locked: boolean;
}
/** Số loại món khoá tối đa của một nhân vật. */
export const MAX_LOCKED_ITEMS = 64;

/** Làm sạch danh sách khoá từ file lưu: chỉ id vật phẩm còn tồn tại, không trùng, không quá trần. */
export function sanitizeLocks(raw: unknown): string[] {
  const out = new Set<string>();
  if (Array.isArray(raw))
    for (const id of raw) {
      if (out.size >= MAX_LOCKED_ITEMS) break;
      if (typeof id === "string" && Object.prototype.hasOwnProperty.call(ITEM_BY_ID, id))
        out.add(id);
    }
  return [...out];
}

// ---------- Tin nhắn server -> client (chỉ gửi cho chủ túi) ----------
export interface InvMsg {
  slots: Inventory;
  /** Thời gian hồi chiêu còn lại (ms) theo itemId, chỉ có món đang hồi */
  cd: Record<string, number>;
  /** Vừa nhận thêm (để hiện "+1 Nanh sói"); không có khi chỉ đồng bộ lại */
  gained?: InvSlot[];
  /** Loại món đang khoá (luôn là cả danh sách). Máy chủ cũ không gửi: coi như không khoá gì */
  locked?: string[];
}
