/**
 * Kế hoạch hiệu ứng chiến đấu (M5.2, #329): từ tin `dmg` đã có (KHÔNG thêm tin / trường đồng bộ) suy ra công thức nào,
 * ưu tiên nào, chữ bay màu gì. Hàm THUẦN (không Phaser) nên test được; `WorldScene` chỉ gọi và phát bằng `fx.play`.
 *
 * "Của mình": `DmgMsg` không có người đánh (đổi giao thức là ngoài phạm vi), nên suy từ đòn ĐÁNH GẦN ĐÂY của chính mình:
 * mình vừa ra đòn trong `MY_HIT_WINDOW_MS` và chỗ trúng nằm trong tầm đòn đó. Suy sai (người khác đánh cùng con quái, cùng
 * lúc) chỉ khiến hiệu ứng được ưu tiên 2 / rung nhẹ, không ảnh hưởng kết quả (server vẫn quyết định mọi thứ).
 */
import { MONSTER_BY_ID } from "@tien-gioi/shared";
import type { FxPriority } from "./budget";
import { FX_COLOR } from "./recipes-combat";

/** Đòn "nặng": từ tỉ lệ này của khí huyết tối đa của mục tiêu (hoặc chí mạng). */
export const HEAVY_HIT_FRAC = 0.15;
/** Một lần tăng khí huyết từ tỉ lệ này của tối đa mới tính là "hồi máu" (đan dược...), không phải hồi tự nhiên. */
export const HEAL_JUMP_FRAC = 0.1;
/** Sau khi ra đòn, các `dmg` tới trong khoảng này coi là của mình (độ trễ mạng + một nhịp tick). */
export const MY_HIT_WINDOW_MS = 450;
/** Dung sai ngoài tầm đòn (px) khi đối chiếu chỗ trúng (quái có bán kính, đòn tới trễ một nhịp). */
export const MY_HIT_RANGE_SLACK = 80;

export interface HitInput {
  amount: number;
  crit: boolean;
  /** Mục tiêu là người chơi (không phải quái). */
  toPlayer: boolean;
  /** Mục tiêu là chính mình. */
  targetIsMe: boolean;
  /** Khí huyết tối đa của mục tiêu (0 / không rõ thì chỉ xét chí mạng). */
  targetMaxHp: number;
  /** Mình là người ra đòn (suy từ `isMyHit`). */
  mine: boolean;
  /** Loại quái bị đánh (`MonsterDef.id`, từ state: KHÔNG tin, có thể lạ); không có khi mục tiêu là người chơi. */
  kind?: string;
  /** Mục tiêu là TRÙM đang có giáp (`bossArmor`): số bay nhỏ hơn, màu xanh nhạt để người đánh biết sát thương đang bị giảm (thanh trùm có chữ "Có giáp" là kênh chính). */
  armored?: boolean;
}

export interface HitPlan {
  recipe: string;
  /** Ưu tiên ngân sách của hạt (và của rung: chỉ ưu tiên 2 mới rung). */
  priority: FxPriority;
  heavy: boolean;
  /** Ghi đè màu hạt (chỉ đòn thường lên quái có màu riêng); thiếu = màu của công thức. */
  tint?: number;
}

/**
 * Màu hạt riêng của quái Kim Đan, Nguyên Anh (Hàn Vân Lĩnh) và trùm (M6 #409, M7.5b #506): đòn thường và lúc gục. Quái cũ KHÔNG có mục ở đây (giữ nguyên màu chung).
 * Đòn nặng / chí mạng luôn vàng (đọc ra ngay là đòn mạnh), không đổi theo loài.
 */
export const MONSTER_FX_TINT: Readonly<Record<string, number>> = {
  suong_ho: 0xdff3ff, // trắng băng
  thach_quy: 0xd5cba8, // bụi đá
  doc_thiem: 0xc4f24a, // độc vàng lục (khác xanh mint của hồi máu 0x7dffa0)
  hac_giao: 0x8fd0ff, // xanh nước sâu
  yeu_vuong: 0xd6a8ff, // tím linh khí
  // Quái Nguyên Anh của Hàn Vân Lĩnh (M7.5b #506): mỗi loài một màu, khác màu chung và khác loài Kim Đan cùng vai
  han_lang: 0xa8dcf5, // băng xanh lam (khác trắng băng của Sương Hồ)
  phong_nha: 0xe8d58a, // vàng thép (hệ kim, cùng màu đạn kim)
  cot_tuong: 0xe8dfc8, // bụi xương ngà
  doc_tuoc: 0x9be05a, // độc lục sáng (khác vàng lục của Độc Thiềm)
  thien_han_vuong: 0xbff4ff, // băng sâu phát sáng (trùm)
  u_hung_vuong: 0xb8925e, // nâu đất sáng (trùm U Hùng Vương, gấu mượn khung `ho`)
  thanh_xa: 0x4fd06a, // xanh rắn (trùm CẦM ĐƯỜNG Lạc Hà, CD5 #1065; khác xanh vàng của Độc Thiềm 0xc4f24a)
  // Quái Hóa Thần của Lang Hoang (D1 #1466 lát A1): mỗi loài một màu, khác nhau và khác Hàn Lang xanh lam
  da_lang: 0xc8b48a, // bụi đất nâu xám
  hac_phong_lang: 0x9fb0c8, // gió xám xanh
  huyet_nguyet_lang: 0xff4a4a, // đỏ máu
  xich_diem_lang: 0xff7a3d, // cam lửa
  thuong_nguyet_lang: 0x9fd8c8, // xanh ngọc nhạt (lông sói già)
  ngan_nguyet_lang: 0xe8eef8, // bạc trăng
  // Quái Hóa Thần của Uy Vân Kinh (D1 #1466 lát A1 chương 6): mỗi loài một màu, khác nhau và khác sáu sói Lang Hoang
  luyen_huyet_de_tu: 0xd04848, // đỏ máu tươi (móng nhuộm đỏ)
  nga_quy: 0x4fe0c0, // lửa xanh ngọc
  cuong_thi: 0x8a9a6a, // xanh xám xác chết
  huyet_mi: 0xe85a9a, // hồng máu (bóng thiếu nữ)
  huyet_anh: 0xb03a52, // đỏ sẫm (bóng đỏ)
  huyet_sat_chan_truyen: 0xff6a3a, // đỏ cam (huyết sát)
  // Quái Luyện Hư của Triều Khư (#1663 lát 7-A1): mỗi loài một màu, khác nhau và khác quái Hóa Thần / Giao cũ
  han_giao_au: 0x48b0d8, // xanh giao (vảy phủ sương)
  nich_hon: 0xe6e0f0, // trắng bệch tím (bàn tay xác)
  hai_u_linh: 0xb8a8ff, // tím nhạt (đèn ma trên biển)
  thuy_thi: 0x6f8f86, // xanh xám úng nước
  huyen_bang_giao: 0x9fd2ff, // băng giá sáng
  han_giao_ho_ve: 0x4a78b0, // xanh thẫm vảy mòn
  // Quái thường Hàn Giao Lĩnh (#3478, #3547): sáng hơn màu thân để hạt đọc được trên tuyết và băng
  han_son_quy: 0xb4ccf0, // xanh sương lạnh
  liet_khong_ung: 0xe0cc7c, // vàng lông ưng
  tran_mon_thach_tuong: 0xa89a84, // bụi đá xám nâu
  co_an_linh: 0xe8b838, // vàng ấn cổ
  boi_son_quy: 0x7fa86a, // rêu mai rùa
  // Ba trùm Giao của Triều Khư (#1663 lát 7-A2)
  giao_hoang: 0x2b5fd9, // xanh biển sâu rực (trùm chương 7)
  long_huyet_giao_vuong: 0xc04a6a, // đỏ thẫm long huyết (trùm nhỏ)
  tram_uyen_lao_giao: 0x5f7f8f, // xám xanh vực sâu (trùm nhỏ)
  // Năm trùm Hàn Giao Lĩnh (#3478, #3434)
  ngu_nhan_thong_linh: 0x5fb0a8, // lục lam vảy cá
  tran_uyen_giao: 0x8fc4f4, // lam băng đàn tế
  hai_ca_ngu_co: 0xf08cb4, // hồng sen
  phuc_hai_giao: 0xe8a63c, // hổ phách vây buồm
  giao_thu_mo: 0xd8d2b4, // ngà cốt rồng
  // Hạt tộc U Hồn Điện (#1663 lát 8-A): mỗi loài một màu, khác nhau và khác quái Luyện Hư / Hóa Thần
  sa_hat: 0xd9b86a, // vàng cát
  me_hat_ve: 0x8a7a50, // nâu xám bia đá
  thiet_giap_hat: 0xa08040, // đồng đúc
  huyet_vi_hat: 0xb03a3a, // đỏ sậm đuôi máu
  cuu_tiet_hat: 0xc08a3a, // cam cát chín đốt
  thien_doc_hat: 0x9a5ad0, // tím cát độc
  tu_sa_hat_vuong: 0x7a3aa0, // tím sẫm (trùm nhỏ)
  hat_hoang_thu_lang: 0x3a3a40, // đen đá (trùm chương 8)
  // Quái Đại Thừa của Kiếm Trạch (#1703 lát 9-A1): mỗi loài một màu, khác nhau và khác quái cũ
  am_binh: 0x6f93b8, // xanh lạnh (lửa ma)
  co_chien_khoi_binh: 0x9aa0aa, // xám thép khôi lỗi
  kiem_linh: 0xe8f0fa, // trắng thép kiếm
  thiet_giap_am_binh: 0x4f5d73, // xanh sắt thẫm
  am_tuong: 0x8a6bc0, // tím lệnh bài
  co_chien_khoi_loi: 0xc8a050, // đồng cổ (lõi sáng)
  // Quái Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-A1): xám băng nhạt, mỗi loài một sắc khác nhau và khác quái cũ
  tan_anh_am_binh: 0x8fa3b5, // xám khói
  tan_anh_giao: 0x86aecb, // xanh băng
  tan_anh_lang: 0x6c7280, // xám đá đen
  hao_quang_linh: 0xf2e6b0, // vàng nắng nhạt
  xich_anh_thu: 0x5b6575, // xích sắt xám xanh
  tan_anh_hat: 0x7a6a98, // tím khói
  // Ba trùm Thiên Môn Hạ (#1703 lát 10-A2)
  tan_bang_lao_to: 0xb8d4ec, // xanh băng phong (cánh gãy)
  ho_hoang_tan_hon: 0xe8a04a, // cam lửa ma
  tan_hon_yeu_hoang: 0xf0d078, // vàng hào quang (sáng hơn đồng của Ngũ Tổ)
  // Bốn trùm Kiếm Trạch (#1703 lát 9-A2)
  co_chien_khoi_tuong: 0xa8b0bc, // thép bạc (mũ lông đỏ đã bạc)
  doan_thien_chien_hon: 0x6a5fa0, // tím chàm (cờ rách)
  van_kiem_oan_hon: 0xaac8e8, // xanh băng thép
  ngu_to_tan_tran: 0xe6c070, // đồng năm sắc (sáng hơn đồng cổ của Khôi Lỗi)
  huyet_hai_lao_ma: 0xb86ae0, // tím huyết hải (trùm nhỏ hệ âm)
  huyet_ma_ho_phap: 0xe04a5a, // đỏ máu thẫm (trùm chương 6)
  lang_vuong: 0xff9a5a, // cam lửa sáng (trùm nhỏ Lang Hoang, D1 lát B)
  thien_lang_vuong: 0xf0f6ff, // bạc trắng phát sáng (trùm Lang Hoang)
  // Hồ tộc ở Hồ Lâm Hải (#2038 lát Hồ-A): tím hồng mị (Huyễn Hồ), hồng đỏ (Ngũ Vĩ), hồng đào (Cửu Vĩ; tránh vàng: đòn nặng / chí mạng luôn vàng)
  huyen_ho: 0xe9b8f0,
  ngu_vi_yeu_ho: 0xd07a8c,
  cuu_vi_thien_ho: 0xff9ec4,
  ngoc_dien_ho_co: 0xf0b0d8, // hồng phấn (trùm nhỏ Hồ)
  van_tuong_ho_vuong: 0xffb060, // cam hổ phách (trùm chương Hồ; không vàng thuần: đòn nặng / chí mạng luôn vàng)
  // Xà tộc ở Ma Xà Hoang (#2104 lát Xà-A): thủy hệ, mỗi loài một màu khác nhau và khác Hồ tộc hồng; tránh vàng thuần cho trùm (đòn nặng / chí mạng luôn vàng)
  xa_tram: 0x8a9a5a, // xanh rêu miếu (Miếu Xà)
  bich_lan_xa: 0x4ad0a0, // ngọc bích (Bích Lân Xà)
  xa_ma_mang: 0x6a6a80, // đen bóng ma (Ma Xà Thủ)
  kim_lan_mang: 0xe0b84a, // vàng vảy kim (Kim Lân Mãng)
  // Hai trùm Xà (#2104 lát Xà-A2): khác thường Xà & Hồ hồng; trùm chương xám tro nét "xác cũ" cháy miếu
  huyen_lan_xa_quan: 0x4ab89a, // xanh ngọc (trùm nhỏ Xà)
  bach_mieu_xa_vuong: 0x8a857a, // xám tro (trùm chương Xà; xác cũ cháy miếu)
  // Hùng tộc ở U Hùng Lĩnh (#2290 lát Hùng-A1): thú hệ đất (tho), đòn nặng; mỗi loài một sắc đất / sắt / ô liu, tránh vàng thuần (đòn nặng / chí mạng luôn vàng)
  hung_au: 0xe8e8e0, // kem nhạt (Hùng Ấu)
  hung_non: 0x3a3a3a, // đen bóng (Hắc Hùng)
  thiet_bi_hung: 0x9a9a96, // sắt xám (Thiết Bì)
  ban_son_hung: 0x8a8070, // nâu đá (Bàn Sơn)
  kim_boi_hung: 0xc89a4a, // vàng đồng (Kim Bối)
  thai_nhac_hung: 0x6a7a52, // ô liu (Thái Nhạc; hệ băng)
  hung_u_lanh: 0x7a6850, // nâu thẫm (U Lĩnh; hệ băng)
  // Hổ tộc ở Liệt Hổ Hoang (#2419 lát Hổ-A1)
  ho_au: 0xd8b060, // vàng nhạt
  bach_van_thieu_ho: 0xe8e4da, // trắng ngà
  ho_van: 0xc98a2a, // cam vằn
  ho_kim_cuong: 0xe0a020, // vàng móng
  bach_van_manh_ho: 0xf4f0e8, // trắng
  ho_liet_vuong: 0xb0401a, // đỏ sẫm
  bach_ngach_ho: 0xcfc7b0, // xám trắng
  // Viên tộc ở Linh Viên Sơn (#2420 lát Viên-A1)
  da_vien: 0x8a6a4a,
  vien_con: 0xe6e2d4,
  vien_linh: 0x6a8a5a,
  thong_ty_vien: 0xb08a3a,
  vien_tinh_anh: 0xb87333,
  thinh_kinh_bach_vien: 0xf2efe4,
  bach_mi_vien_ton: 0xbfc4cc,
  vien_lao_to: 0x6a5038, // nâu cụ (trùm nhỏ Viên)
  thinh_phap_vien_vuong: 0xc8c4bc, // xám trắng (trùm chương Viên)
  bach_sat_ho_vuong: 0xfff1c2, // trắng ánh kim (trùm Hổ)
};

/** Quái `kind` trong sổ game; id lạ / độc ("constructor", "__proto__") là `undefined` (state do server gửi, không tin). */
function monsterDef(kind: string | undefined) {
  return typeof kind === "string" && Object.prototype.hasOwnProperty.call(MONSTER_BY_ID, kind)
    ? MONSTER_BY_ID[kind]
    : undefined;
}

function tintOf(kind: string | undefined): number | undefined {
  return typeof kind === "string" && Object.prototype.hasOwnProperty.call(MONSTER_FX_TINT, kind)
    ? MONSTER_FX_TINT[kind]
    : undefined;
}

export interface NumberPlan {
  text: string;
  color: number;
  size: number;
  priority: FxPriority;
}

export function isHeavyHit(amount: number, crit: boolean, maxHp: number): boolean {
  if (crit) return true;
  return maxHp > 0 && amount >= maxHp * HEAVY_HIT_FRAC;
}

/** Công thức hạt cho một lần trúng đòn. */
export function planHitFx(i: HitInput): HitPlan {
  const heavy = isHeavyHit(i.amount, i.crit, i.targetMaxHp);
  if (i.targetIsMe) {
    return { recipe: heavy ? "hurt-heavy" : "hurt-self", priority: 2, heavy };
  }
  // Mình đánh: ưu tiên 2 (không bị bỏ khi đông; đòn nặng được rung). Người khác: ưu tiên 1, KHÔNG rung màn hình của mình.
  const priority: FxPriority = i.mine ? 2 : 1;
  if (heavy) return { recipe: "hit-heavy", priority, heavy };
  if (i.crit) return { recipe: "hit-crit", priority, heavy };
  // Đòn thường: trùm có công thức riêng (nổi hơn), quái Kim Đan đổi màu hạt; quái cũ y như trước
  const tint = i.toPlayer ? undefined : tintOf(i.kind);
  const recipe = !i.toPlayer && monsterDef(i.kind)?.boss ? "boss-hit" : "hit-spark";
  return tint === undefined ? { recipe, priority, heavy } : { recipe, priority, heavy, tint };
}

export interface DeathPlan {
  recipe: string;
  /** Ưu tiên ghi đè (thiếu = ưu tiên mặc định của công thức). */
  priority?: FxPriority;
  tint?: number;
}

/** Hiệu ứng quái GỤC: trùm nổ lớn (`boss-vanish`, ưu tiên 2), quái còn lại tan như cũ, quái Kim Đan đổi màu. */
export function planMonsterDeath(kind: string | undefined): DeathPlan {
  const tint = tintOf(kind);
  if (monsterDef(kind)?.boss) {
    return tint === undefined
      ? { recipe: "boss-vanish", priority: 2 }
      : { recipe: "boss-vanish", priority: 2, tint };
  }
  return tint === undefined ? { recipe: "mon-vanish" } : { recipe: "mon-vanish", tint };
}

/** Màu số sát thương bay lên TRÙM đang có giáp (xanh nhạt, khác trắng thường / vàng chí mạng). */
export const ARMORED_NUMBER_COLOR = 0x9fd3ff;

/** Chữ sát thương bay (màu / cỡ / ưu tiên). Giữ đúng kiểu cũ: mình bị đánh đỏ, chí mạng vàng lớn hơn. */
export function planHitNumber(i: HitInput): NumberPlan {
  return {
    text: `${i.crit ? "Bạo! " : ""}${i.amount}`,
    color: i.toPlayer
      ? FX_COLOR.hurt
      : i.armored
        ? ARMORED_NUMBER_COLOR
        : i.crit
          ? FX_COLOR.crit
          : 0xffffff,
    size: i.armored && !i.toPlayer ? 13 : i.crit ? 20 : 15,
    // Mình bị đánh hoặc mình đánh = ưu tiên 2 (không bao giờ bị bỏ khi đông); còn lại 1.
    priority: i.targetIsMe || i.mine ? 2 : 1,
  };
}

export interface MyAttack {
  /** Thời điểm ra đòn (ms, đồng hồ cảnh). */
  at: number;
  /** Tầm đòn (px). */
  range: number;
}

/** Đòn trúng tại (hx, hy) có phải của mình không (xem đầu tệp). */
export function isMyHit(
  last: MyAttack | null,
  now: number,
  me: { x: number; y: number },
  hit: { x: number; y: number },
): boolean {
  if (!last) return false;
  if (now - last.at > MY_HIT_WINDOW_MS || now < last.at) return false;
  return Math.hypot(hit.x - me.x, hit.y - me.y) <= last.range + MY_HIT_RANGE_SLACK;
}

/**
 * Hồi máu của CHÍNH MÌNH: khí huyết tăng một bước lớn (đan dược...) khi còn sống. Hồi tự nhiên (đả tọa 6 % / giây, theo
 * từng số nguyên) và hồi sinh (từ 0) không tính. Trả số máu hồi, hoặc 0.
 */
export function healAmount(
  prevHp: number,
  hp: number,
  maxHp: number,
  dead: boolean,
  frameMs: number,
): number {
  if (dead || prevHp <= 0 || maxHp <= 0 || frameMs > 500) return 0; // khung dài (tab nền) -> hồi tự nhiên dồn lại, bỏ
  const gain = hp - prevHp;
  return gain >= maxHp * HEAL_JUMP_FRAC ? gain : 0;
}

export function healNumber(amount: number): NumberPlan {
  return { text: `+${amount}`, color: FX_COLOR.heal, size: 16, priority: 2 };
}

/**
 * Quái biến khỏi state chỉ coi là GỤC khi còn gần mình hơn mức này (px). Server cũng xoá quái khỏi state khi nó rời vùng nhìn
 * (xa hơn `VIEW_EXIT` = 1300 px), mà màn hình rất rộng / thu phóng thấp vẫn thấy tới đó: quái còn sống rời vùng nhìn không được
 * "tan thành điểm sáng". Khớp `VIEW_ENTER` của `server/src/systems/interest.ts` (test giữ cho hai số bằng nhau; client không
 * import được từ server).
 */
export const MON_DEATH_MAX_DIST = 1100;

export function isMonsterDeath(distToMe: number): boolean {
  return Number.isFinite(distToMe) && distToMe < MON_DEATH_MAX_DIST;
}

/** Hai chữ bay trên CÙNG một mục tiêu cách nhau không quá khoảng này (ms) thì xếp lệch lên để khỏi đè nhau. */
export const LANE_WINDOW_MS = 450;
/** Số hàng chữ lệch lên tối đa trước khi quay về hàng 0, và độ lệch mỗi hàng (px thế giới). */
export const LANE_COUNT = 4;
export const LANE_STEP_PX = 12;

/**
 * Xếp hàng chữ bay theo mục tiêu (nit của A ở #349: "Bạo!" chồng số khác khi dồn đòn): lần đầu (hoặc sau `LANE_WINDOW_MS` yên
 * ắng) ở hàng 0, mỗi chữ kế tiếp trong cửa sổ lên một hàng (0..LANE_COUNT-1 rồi quay lại). Trả độ lệch dọc (px, âm = lên).
 * Bộ nhớ nhỏ: mục đã quá hạn bị dọn khi số mục vượt `LANE_PRUNE_AT`. Thuần (đồng hồ truyền vào) nên test tất định.
 */
export const LANE_PRUNE_AT = 32;
export class FloatLanes {
  private readonly m = new Map<string, { lane: number; at: number }>();

  offset(key: string, now: number): number {
    if (this.m.size > LANE_PRUNE_AT) {
      for (const [k, v] of this.m) if (!(now - v.at <= LANE_WINDOW_MS)) this.m.delete(k);
    }
    const prev = this.m.get(key);
    const lane =
      prev && now >= prev.at && now - prev.at <= LANE_WINDOW_MS ? (prev.lane + 1) % LANE_COUNT : 0;
    this.m.set(key, { lane, at: now });
    return lane === 0 ? 0 : -lane * LANE_STEP_PX; // tránh -0
  }

  /** Số mục đang nhớ (để test dọn bộ nhớ). */
  size(): number {
    return this.m.size;
  }

  clear(): void {
    this.m.clear();
  }
}
