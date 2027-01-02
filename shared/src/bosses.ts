// Khung trùm nhiều chiêu (QUYET_DINH_M3 mục 42, docs/THIET_KE_TRUM.md, issue T1 #870): HỢP ĐỒNG `shared/` giữa client và server.
//
// Mọi chiêu của trùm là DỮ LIỆU (bảng `BOSSES`), không viết mã riêng từng con: bộ thực thi chung ở `server/src/systems/boss.ts` (T2) chọn chiêu, báo trước, đáp đòn,
// chuyển giai đoạn, triệu hồi, cuồng nộ. File này chỉ có kiểu, hằng số, hàm thuần và kiểm dữ liệu; server vẫn quyết định mọi kết quả.
// Công bằng (vì chết = mất kiếp): mọi đòn GÂY SÁT THƯƠNG có báo trước >= `BOSS_MIN_TELEGRAPH_MS` (kể cả khi cuồng nộ), né được bằng di chuyển.
// Giai đoạn là hàm THUẦN của khí huyết (`bossPhaseOf`): client suy ra mốc trên thanh máu từ bảng này, KHÔNG thêm trường vào state.
import { MONSTER_BY_ID, PLAYER_RADIUS } from "./game";
import { STATUS_BY_ID, type Element, type SkillEffect } from "./skills";

// ---------- Hằng số ----------

/** Báo trước tối thiểu (ms) của MỌI đòn gây sát thương: người chơi phải kịp thấy và bước ra khỏi vùng. Cuồng nộ KHÔNG được rút ngắn xuống dưới mức này. */
export const BOSS_MIN_TELEGRAPH_MS = 800;
/** Trúng chỉ khi tâm người chơi cách mép vùng <= `PLAYER_RADIUS` - mức này (px): nghiêng về phía người chơi vì hình vẽ trễ ~100 ms so với máy chủ. */
export const BOSS_HIT_GRACE_PX = 8;
/** Nghỉ tối thiểu (ms) giữa hai lần vận chiêu: không bao giờ hai đòn nặng chồng báo trước, và người chơi có nhịp để uống đan / hồi. */
export const BOSS_MIN_CAST_GAP_MS = 600;
/** Lần vận chiêu đầu sau khi gây hấn phải cách >= mức này (ms). */
export const BOSS_FIRST_CAST_DELAY_MS = 1200;
/** Tiếng gầm khi chuyển giai đoạn (ms): KHÔNG sát thương, trùm đứng yên. */
export const BOSS_PHASE_ROAR_MS = 1500;
/** Trần cứng số quái con đồng thời của MỘT trùm (`BossDef.maxAdds` không vượt mức này). */
export const BOSS_ADDS_CAP = 6;
/**
 * Thời gian giáp tối đa (ms) của MỘT lần dựng (`buff.ms`): trùm không được "bất khả xâm phạm" quá lâu (chết = mất kiếp nên người chơi cần hạ được trùm), và client chỉ vẽ giáp
 * trong khung này (`client/src/boss-bar.ts` bỏ `fx` `bossArmor` có `ms` lớn hơn). `bossViolations` bắt dữ liệu vượt mức.
 */
export const BOSS_ARMOR_MAX_MS = 60_000;
/**
 * Chiêu HỒI MÁU của trùm (`heal`, #1606; mức "cắt được": đội phải dồn sát thương trong lúc trùm vận công thì chiêu hỏng, không thì trùm lấy lại một phần khí huyết).
 * Mọi mức nghiêng về người chơi (chết = mất kiếp, trùm không được "hồi vô hạn"); `bossViolations` bắt dữ liệu vượt mức, máy chủ thực thi theo đúng các hằng này.
 *  - `BOSS_HEAL_MAX_PCT`: một lần hồi tối đa chừng này khí huyết TỐI ĐA của trùm;
 *  - `BOSS_HEAL_MIN_CHANNEL_MS`: vận công (= `telegraphMs`) tối thiểu: đủ dài để cả đội kịp dồn sát thương cắt (người chơi chậm nhất cũng thấy báo trước);
 *  - `BOSS_HEAL_MIN_COOLDOWN_MS`: nghỉ tối thiểu giữa hai lần hồi (`cooldownMs`);
 *  - `BOSS_HEAL_INTERRUPT_MIN_PCT`: sát thương dồn cần để cắt (`interruptPct`, phân số khí huyết tối đa) không được thấp hơn mức này (quá thấp thì một đòn chém lẻ cũng cắt, chiêu vô nghĩa);
 *    và không được CAO hơn `pct` (cắt phải rẻ hơn lượng trùm sắp hồi, nếu không thì cứ để trùm hồi còn hơn);
 *  - `BOSS_HEAL_TOTAL_CAP_PCT`: tổng hồi tối đa trong MỘT trận (máy chủ chặn, tính theo khí huyết tối đa), kể cả khi đội không cắt lần nào.
 */
export const BOSS_HEAL_MAX_PCT = 0.1;
export const BOSS_HEAL_MIN_CHANNEL_MS = 3000;
export const BOSS_HEAL_MIN_COOLDOWN_MS = 20_000;
export const BOSS_HEAL_INTERRUPT_MIN_PCT = 0.01;
export const BOSS_HEAL_TOTAL_CAP_PCT = 0.3;
/**
 * Tốc độ (px/giây) của người chơi CHẬM nhất dùng để kiểm "né được": cảnh giới 0, chưa trang bị (`statsFor`: 150 + 8 x cảnh giới + đồ). Chưa tính hiệu ứng làm chậm.
 * Đổi `statsFor` làm tốc độ cơ bản thấp hơn thì sửa cả hằng này (và chạy lại `bossViolations`).
 */
export const BOSS_ESCAPE_SPEED = 150;
/**
 * Phản xạ + độ trễ vẽ / mạng (ms) người chơi cần trước khi bắt đầu bước, tính từ lúc `warn` hiện. 400 = ~200 phản xạ + ~200 trễ: người chơi THẤY ring lúc ~RTT / 2 sau
 * khi máy chủ phát `warn` mà input cuối còn tác dụng phải tới máy chủ ~RTT / 2 trước khi đòn đáp, nên thời gian thực có chỉ còn `telegraphMs - RTT - ~10` (phân tích của B ở
 * #873: 300 chỉ đủ tới RTT ~90 ms, 400 đủ tới ~190 ms, tức 4G thường). Chết = mất kiếp nên nghiêng về người chơi. ĐỀ XUẤT của A (người dùng / D đổi được; mục 8 `THIET_KE_TRUM.md`).
 */
export const BOSS_REACT_MS = 400;

// ---------- Hình chiêu ----------

/**
 * Hình / kiểu của một chiêu. Hình có SÁT THƯƠNG (mọi hình trừ `summon`, `buff`) bắt buộc có báo trước >= `BOSS_MIN_TELEGRAPH_MS`:
 *  - `circleAt`: vòng tròn bán kính `r` rơi tại mục tiêu / người XA nhất / chỗ trùm đứng;
 *  - `ring`: vành khuyên quanh thân, trong `[r0, r]` (giữa `r0` là chỗ an toàn);
 *  - `cone`: nón trước mặt bán kính `r`, góc mở `arc` (radian);  `line`: đường thẳng dài `len` rộng `w`;
 *  - `charge`: lao thẳng dài `len` rộng `w` (đường báo trước là đường lao);
 *  - `rain`: `count` vòng tròn bán kính `r` rơi lần lượt cách nhau `gapMs`, rải trong `spreadPx` quanh mục tiêu; MỖI vòng có báo trước riêng;
 *  - `pull`: kéo người trong vòng `r` vào giữa tối đa `pullPx` rồi nổ bán kính `blastR` (báo trước cả hai vùng);
 *  - `pool`: vũng bán kính `r` để lại `ttlMs`, gây sát thương mỗi `tickMs` (vị trí vũng được báo trước);
 *  - `blink`: trùm dịch chuyển tới điểm đáp rồi nổ bán kính `landR` (báo trước ở điểm đáp);
 *  - `summon` (triệu hồi `count` quái `kind`), `buff` (giáp: nhận `dmgTakenMult` lần sát thương trong `ms`) và `heal` (hồi `pct` khí huyết tối đa sau khi vận công `telegraphMs`,
 *    BỊ CẮT nếu trong lúc vận công trùm mất >= `interruptPct` khí huyết tối đa; xem `BOSS_HEAL_*`): không sát thương.
 */
export type BossShape =
  | { t: "circleAt"; at: "target" | "farthest" | "self"; r: number }
  | { t: "ring"; r0: number; r: number }
  | { t: "cone"; r: number; arc: number }
  | { t: "line"; len: number; w: number }
  | { t: "charge"; len: number; w: number }
  | { t: "rain"; r: number; count: number; spreadPx: number; gapMs: number }
  | { t: "pull"; r: number; pullPx: number; blastR: number }
  | { t: "pool"; r: number; ttlMs: number; tickMs: number }
  | { t: "blink"; landR: number }
  | { t: "summon"; kind: string; count: number }
  | { t: "buff"; dmgTakenMult: number; ms: number }
  | { t: "heal"; pct: number; interruptPct: number };

/** Hình có gây sát thương (cần báo trước >= `BOSS_MIN_TELEGRAPH_MS`)? */
export function bossShapeDamages(shape: BossShape): boolean {
  return shape.t !== "summon" && shape.t !== "buff" && shape.t !== "heal";
}

/** Điều kiện chọn chiêu (đều tuỳ chọn; thiếu = không hạn). */
export interface BossCond {
  /** Khoảng cách tới mục tiêu chính (px) */
  minDist?: number;
  maxDist?: number;
  /** Số người chơi (đang bị nhắm được) trong `BOSS_COND_RADIUS` quanh trùm */
  minTargets?: number;
  maxTargets?: number;
}
/** Bán kính (px) đếm số người quanh trùm cho `BossCond.minTargets` / `maxTargets`. */
export const BOSS_COND_RADIUS = 320;

export interface BossAbility {
  /** Id duy nhất trong một `BossDef` (chữ thường, số, gạch dưới) */
  id: string;
  /** Tên chiêu hiện trên thanh máu trùm (tiếng Việt) */
  name: string;
  shape: BossShape;
  /** Báo trước (ms): từ lúc hiện vùng cảnh báo tới lúc đáp đòn. Chiêu có sát thương >= `BOSS_MIN_TELEGRAPH_MS`. */
  telegraphMs: number;
  /** Thở sau khi đáp đòn (ms): trùm đứng yên, người cận chiến đánh trả */
  recoverMs: number;
  /** Chờ tối thiểu giữa hai lần dùng CHIÊU NÀY (ms), tính từ lúc bắt đầu vận; >= `telegraphMs` + `recoverMs` */
  cooldownMs: number;
  /** Trọng số khi chọn ngẫu nhiên (> 0) */
  weight: number;
  /** Sát thương = `round(atk x giai đoạn.atkMult x dmgMult)`; 0 cho chiêu không sát thương */
  dmgMult: number;
  /** Hệ của vùng cảnh báo (màu); bỏ trống = hệ của trùm */
  element?: Element;
  /** Trạng thái gắn kèm khi trúng (độc, bỏng, tê cóng...: dùng lại hệ trạng thái M7) */
  effect?: SkillEffect;
  cond?: BossCond;
}

/** Hành động chạy MỘT lần khi vào giai đoạn: gọi quái con hoặc dựng giáp (không sát thương). */
export type BossAction = Extract<BossShape, { t: "summon" } | { t: "buff" }>;

export interface BossPhase {
  /** Id giai đoạn (chữ thường, gạch dưới) */
  id: string;
  /**
   * Vào giai đoạn này khi khí huyết < `fromHp` (phân số 0..1 của khí huyết tối đa). Giai đoạn ĐẦU có `fromHp` = 1 (luôn áp dụng); các giai đoạn sau GIẢM DẦN.
   */
  fromHp: number;
  /** Hệ số tốc độ di chuyển, sát thương và hồi chiêu (< 1 = nhanh hơn) của giai đoạn */
  speedMult: number;
  atkMult: number;
  cdMult: number;
  /** Nghỉ giữa hai lần vận chiêu ở giai đoạn này (ms, >= `BOSS_MIN_CAST_GAP_MS`) */
  castGapMs: number;
  /** Id các chiêu dùng được ở giai đoạn này (lấy từ `BossDef.abilities`); chiêu mở ở giai đoạn trước vẫn nằm trong danh sách nếu muốn giữ */
  abilities: string[];
  onEnter?: BossAction[];
}

/** Cuồng nộ (CHỈ trùm bí cảnh): sau `afterMs` có người trong vùng, nhân các hệ số; KHÔNG rút ngắn báo trước dưới `BOSS_MIN_TELEGRAPH_MS`. */
export interface BossEnrage {
  afterMs: number;
  atkMult: number;
  speedMult: number;
  cdMult: number;
}

export interface BossDef {
  /** Id `MonsterKind` có thật và `boss: true` */
  kind: string;
  abilities: BossAbility[];
  phases: BossPhase[];
  enrage?: BossEnrage;
  /** Số quái con đồng thời tối đa (0..`BOSS_ADDS_CAP`) */
  maxAdds: number;
}

// ---------- Hàm thuần dùng chung server / client ----------

/**
 * Chỉ số giai đoạn ứng với phân số khí huyết `hpFrac` (0..1): giai đoạn cuối cùng có `fromHp` > `hpFrac`. Chỉ TĂNG khi khí huyết giảm (hàm đơn điệu); số không hợp lệ
 * (NaN, không phải số) coi là đầy máu = giai đoạn 0; <= 0 là giai đoạn cuối. Client vẽ mốc giai đoạn trên thanh máu từ `bossPhaseMarks`.
 */
export function bossPhaseOf(def: BossDef, hpFrac: unknown): number {
  if (typeof hpFrac !== "number" || Number.isNaN(hpFrac)) return 0;
  let p = 0;
  for (let i = 1; i < def.phases.length; i++) if (hpFrac < def.phases[i]!.fromHp) p = i;
  return p;
}

/** Các mốc phân số khí huyết (giảm dần) mà tại đó đổi giai đoạn: để vẽ vạch trên thanh máu trùm. */
export function bossPhaseMarks(def: BossDef): number[] {
  return def.phases.slice(1).map((ph) => ph.fromHp);
}

// ---------- Dữ liệu ----------

/**
 * DỮ LIỆU TRÙM (T3 #872, `docs/THIET_KE_TRUM.md` mục 6; A viết khi Ornith / GX10 ngừng): bộ chiêu THẬT của bốn trùm Tiên Giới: Xích Mãng (Trúc Cơ), Hắc Giao (Kim Đan, 8 con
 * nên giữ ba chiêu), Thiên Hàn Vương (Nguyên Anh) và Linh Hư Yêu Vương (bí cảnh). TÊN chiêu và con số là của Tiên Giới (viết mới theo ý tưởng của thiết kế, không chép chữ của game
 * nào khác nên không có dòng ở `docs/NGUON_NOI_DUNG.md`). Số là ĐỀ XUẤT: `docs/CAN_BANG.md` mục "Trùm nhiều chiêu" (`server/src/balance/trum.ts`, T5 #874) đo thời gian hạ trùm,
 * sát thương mỗi đòn / khí huyết tối đa (<= 55%) và bot né hoàn hảo; `boss-data-dodge.test.ts` bắt bất kỳ đòn nào làm bot né (phản xạ 400 ms) bị trúng.
 *
 * Quy ước số: `dmgMult` nhân với `atk` của LOÀI (đòn thường), nên trùm đội có `atk` thấp so với bậc người chơi cần `dmgMult` lớn (đòn nặng ~20-30% khí huyết người đúng bậc,
 * Linh Hư Yêu Vương `atk` 16 là "bao máu" nên `dmgMult` 3,5-4,5: đòn nhẹ ~10% khí huyết người bậc 9, trận dài; mô phỏng #874: đội 4 người đứng yên vẫn hạ được, nặng hơn thì người bậc 9 chết hết). Báo trước luôn dư so với giới hạn nhanh của `bossViolations` (r <= 0,15 T - 63; w <= 0,3 T - 126) để bot
 * phản xạ 400 ms luôn thoát. `BOSS_MOVES=on` mới bật bộ chiêu ở bản chạy thật (`World.bossMoves`); không bật thì mọi trùm chạy như cũ.
 */
export const BOSSES: readonly BossDef[] = [
  {
    // XÍCH MÃNG (Trúc Cơ): rắn lớn đỏ, cận chiến + phun độc. Nửa sau gọi hai rắn con (`ran_con`, tối đa 2) và nhanh hơn 15%.
    kind: "mang",
    maxAdds: 2,
    abilities: [
      {
        id: "quat_duoi",
        name: "Quất đuôi",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 700,
        cooldownMs: 7000,
        weight: 3,
        dmgMult: 2,
        cond: { maxDist: 170 },
      },
      {
        id: "phun_doc",
        name: "Phun độc bủa vũng",
        shape: { t: "pool", r: 68, ttlMs: 5000, tickMs: 1000 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 11000,
        weight: 2,
        dmgMult: 0.5,
        effect: { status: "poison", ms: 4000, ratio: 0.08, chance: 1 },
      },
      {
        id: "cuon_minh",
        name: "Cuộn mình lao tới",
        shape: { t: "charge", len: 320, w: 80 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 9000,
        weight: 2,
        dmgMult: 2.4,
        cond: { minDist: 120 },
      },
      {
        id: "goi_ran_con",
        name: "Gọi rắn con",
        shape: { t: "summon", kind: "ran_con", count: 2 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 20000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["quat_duoi", "phun_doc", "cuon_minh"],
      },
      {
        id: "nua_sau",
        fromHp: 0.5,
        speedMult: 1.15,
        atkMult: 1,
        cdMult: 0.85,
        castGapMs: 1200,
        abilities: ["quat_duoi", "phun_doc", "cuon_minh", "goi_ran_con"],
        onEnter: [{ t: "summon", kind: "ran_con", count: 2 }],
      },
    ],
  },
  {
    // HẮC GIAO (Kim Đan; tám con ở Âm Sương nên GỌN, ba chiêu): sóng nước theo đường thẳng, vực xoáy kéo vào rồi nổ, vảy giáp thấy được (giảm 40% sát thương nhận 4 giây).
    // Dưới 40% khí huyết: cuồng nộ nhẹ (hồi chiêu x0,7, công +20%).
    kind: "hac_giao",
    maxAdds: 0,
    abilities: [
      {
        id: "song_nuoc",
        name: "Sóng nước xé đường",
        shape: { t: "line", len: 440, w: 110 },
        telegraphMs: 900,
        recoverMs: 700,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 3,
        element: "thuy",
      },
      {
        id: "vuc_xoay",
        name: "Vực xoáy nuốt người",
        shape: { t: "pull", r: 200, pullPx: 30, blastR: 70 },
        telegraphMs: 1300,
        recoverMs: 900,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 4,
        element: "thuy",
      },
      {
        id: "vay_giap",
        name: "Vảy giáp hộ thân",
        shape: { t: "buff", dmgTakenMult: 0.6, ms: 4000 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 20000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["song_nuoc", "vuc_xoay", "vay_giap"],
      },
      {
        id: "cuong_no",
        fromHp: 0.4,
        speedMult: 1.1,
        atkMult: 1.2,
        cdMult: 0.7,
        castGapMs: 1300,
        abilities: ["song_nuoc", "vuc_xoay", "vay_giap"],
      },
    ],
  },
  {
    // THIÊN HÀN VƯƠNG (Nguyên Anh): giữ lao tới + đập đất; mưa băng (năm vòng rơi lần lượt cách nhau bằng đúng thời gian báo trước, mỗi vòng có báo trước riêng; gap < báo trước thì hai vòng chồng thời gian và cổng bot né bị trúng); vùng băng làm chậm (tê cóng, KHÔNG tường chặn đường).
    // Dưới 50%: hàn khí quanh thân gây tê cóng; dưới 25%: gọi hai Hàn Lang (`han_lang` có sẵn) và nhanh hơn.
    kind: "thien_han_vuong",
    maxAdds: 2,
    abilities: [
      {
        id: "dap_dat",
        name: "Đập đất băng giá",
        shape: { t: "circleAt", at: "self", r: 100 },
        telegraphMs: 1200,
        recoverMs: 900,
        cooldownMs: 8000,
        weight: 2,
        dmgMult: 3.4,
        element: "thuy",
        cond: { maxDist: 170 },
      },
      {
        id: "doi_lao",
        name: "Hàn long lao tới",
        shape: { t: "charge", len: 380, w: 90 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 10000,
        weight: 2,
        dmgMult: 3.6,
        element: "thuy",
        cond: { minDist: 140 },
      },
      {
        id: "mua_bang",
        name: "Mưa băng",
        shape: { t: "rain", r: 55, count: 5, spreadPx: 240, gapMs: 900 },
        telegraphMs: 900,
        recoverMs: 800,
        cooldownMs: 13000,
        weight: 3,
        dmgMult: 3,
        element: "bang",
      },
      {
        id: "vung_bang",
        name: "Vùng băng giá",
        shape: { t: "pool", r: 70, ttlMs: 6000, tickMs: 1000 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 12000,
        weight: 2,
        dmgMult: 0.8,
        element: "bang",
        effect: { status: "chill", ms: 3000, ratio: 0.35, chance: 1 },
      },
      {
        id: "han_khi",
        name: "Hàn khí bủa thân",
        shape: { t: "ring", r0: 80, r: 230 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 15000,
        weight: 2,
        dmgMult: 3.5,
        element: "bang",
        effect: { status: "chill", ms: 4000, ratio: 0.4, chance: 1 },
      },
      {
        id: "goi_han_lang",
        name: "Triệu Hàn Lang",
        shape: { t: "summon", kind: "han_lang", count: 2 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 25000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["dap_dat", "doi_lao", "mua_bang", "vung_bang"],
      },
      {
        id: "han_khi",
        fromHp: 0.5,
        speedMult: 1,
        atkMult: 1.1,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: ["dap_dat", "doi_lao", "mua_bang", "vung_bang", "han_khi"],
      },
      {
        id: "bay_soi",
        fromHp: 0.25,
        speedMult: 1.1,
        atkMult: 1.2,
        cdMult: 0.8,
        castGapMs: 1200,
        abilities: ["dap_dat", "doi_lao", "mua_bang", "vung_bang", "han_khi", "goi_han_lang"],
        onEnter: [{ t: "summon", kind: "han_lang", count: 2 }],
      },
    ],
  },
  {
    // U HÙNG VƯƠNG (Nguyên Anh, U Hùng Lĩnh; mục 83 lát Hùng-A2, #2290): mượn khung `ho` + tint nâu (A chốt mục 9.7). Năm cơ chế ĐỦ (A: KHÔNG cắt):
    // Hám Sơn Trọng Chưởng = charge + đập đất (đất); Thiết Bì Hộ Thể = buff giáp; Yêu Huyết Tái Sinh = heal cắt được (#1606); Gọi con = summon `hung_non` (từ 50%); Cuồng nộ từ 25% (công x1,2).
    // Ràng buộc bộ kiểm (bossViolations / boss-heal): đập đất + charge báo trước >= 800 ms; heal pct 0,06 <= 0,10, telegraph 3000 >= 3000, cooldown 30000 >= 20000, interruptPct 0,04 trong [0,01; 0,06]; maxAdds 2 <= BOSS_ADDS_CAP 6 (đo `trum.ts` ở bước 18: trần 5 con làm đội 3 người chết cả trận).
    kind: "u_hung_vuong",
    maxAdds: 2,
    abilities: [
      {
        id: "ham_son_trong_chuong",
        name: "Hám Sơn Trọng Chưởng",
        shape: { t: "charge", len: 400, w: 95 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 10000,
        weight: 2,
        dmgMult: 3.6,
        element: "tho",
        cond: { minDist: 140 },
      },
      {
        id: "dap_dat_trung",
        name: "Đập đất trọng",
        shape: { t: "circleAt", at: "self", r: 110 },
        telegraphMs: 1300,
        recoverMs: 900,
        cooldownMs: 8000,
        weight: 2,
        dmgMult: 3.4,
        element: "tho",
        cond: { maxDist: 170 },
      },
      {
        id: "thiet_bi_ho_the",
        name: "Thiết Bì Hộ Thể",
        shape: { t: "buff", dmgTakenMult: 0.6, ms: 5000 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 20000,
        weight: 1,
        dmgMult: 0,
      },
      {
        id: "yeu_huyet_tai_sinh",
        name: "Yêu huyết tái sinh",
        shape: { t: "heal", pct: 0.06, interruptPct: 0.04 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 30000,
        weight: 2,
        dmgMult: 0,
      },
      {
        id: "goi_hung",
        name: "Triệu Hắc Hùng",
        shape: { t: "summon", kind: "hung_non", count: 2 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 25000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: [
          "ham_son_trong_chuong",
          "dap_dat_trung",
          "thiet_bi_ho_the",
          "yeu_huyet_tai_sinh",
        ],
      },
      {
        id: "goi_con",
        fromHp: 0.5,
        speedMult: 1,
        atkMult: 1.1,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: [
          "ham_son_trong_chuong",
          "dap_dat_trung",
          "thiet_bi_ho_the",
          "yeu_huyet_tai_sinh",
          "goi_hung",
        ],
        onEnter: [{ t: "summon", kind: "hung_non", count: 2 }],
      },
      {
        id: "cuong_no",
        fromHp: 0.25,
        speedMult: 1,
        atkMult: 1.2,
        cdMult: 1,
        castGapMs: 1200,
        abilities: [
          "ham_son_trong_chuong",
          "dap_dat_trung",
          "thiet_bi_ho_the",
          "yeu_huyet_tai_sinh",
          "goi_hung",
        ],
      },
    ],
  },
  {
    // LINH HƯ YÊU VƯƠNG (bí cảnh, đội): bao máu (`atk` 16) nên `dmgMult` lớn. Ba giai đoạn (100 - 70 - 35): vòng nổ yêu khí buộc tản ra (vành khuyên, giữa an toàn), đòn nhắm người XA nhất;
    // từ 70%: dịch chuyển chớp (báo trước ở điểm đáp); từ 35%: phân thân (`phan_than_yeu_vuong`, tối đa 3; hành vi NỔ của phân thân là việc của server T2, chưa có), công +15%.
    // Cuồng nộ sau 5 phút (công x1,5, nhanh x1,2, hồi chiêu x0,7): báo trước VẪN >= 800 ms.
    kind: "yeu_vuong",
    maxAdds: 3,
    abilities: [
      {
        id: "vong_no",
        name: "Vòng nổ yêu khí",
        shape: { t: "ring", r0: 70, r: 230 },
        telegraphMs: 1100,
        recoverMs: 800,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 3.5,
        element: "am",
      },
      {
        id: "truy_kich",
        name: "Truy kích kẻ đứng xa",
        shape: { t: "circleAt", at: "farthest", r: 70 },
        telegraphMs: 1000,
        recoverMs: 700,
        cooldownMs: 9000,
        weight: 2,
        dmgMult: 4.5,
        element: "am",
      },
      {
        id: "chop_den",
        name: "Dịch chuyển chớp",
        shape: { t: "blink", landR: 95 },
        telegraphMs: 1200,
        recoverMs: 900,
        cooldownMs: 12000,
        weight: 2,
        dmgMult: 4,
        element: "am",
      },
      {
        id: "phan_than",
        name: "Phân thân huyễn ảnh",
        shape: { t: "summon", kind: "phan_than_yeu_vuong", count: 2 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 20000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "mo_man",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1800,
        abilities: ["vong_no", "truy_kich"],
      },
      {
        id: "chop_den",
        fromHp: 0.7,
        speedMult: 1,
        atkMult: 1,
        cdMult: 0.9,
        castGapMs: 1500,
        abilities: ["vong_no", "truy_kich", "chop_den"],
      },
      {
        id: "phan_than",
        fromHp: 0.35,
        speedMult: 1.05,
        atkMult: 1.15,
        cdMult: 0.8,
        castGapMs: 1300,
        abilities: ["vong_no", "truy_kich", "chop_den", "phan_than"],
        onEnter: [{ t: "summon", kind: "phan_than_yeu_vuong", count: 2 }],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // THANH XÀ (Lạc Hà, trùm CẦM ĐƯỜNG Luyện Khí; CD5 #1065): rắn xanh, trùm NHỎ một giai đoạn, hai chiêu báo trước đầy đủ (né được), KHÔNG triệu hồi con.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/chan-duong.ts` (docs/CAN_BANG.md mục "Chặn đường") — người bậc 7 mặc đồ tốt nhất chỉ đánh thường, thắng >= 60%
    // và chết <= 5% ở giả định thận trọng (2 đan + đồ đúng bậc). Nếu lệch thì chỉnh `atk` / `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "thanh_xa",
    maxAdds: 0,
    abilities: [
      {
        id: "quat_duoi",
        name: "Quật đuôi",
        shape: { t: "cone", r: 140, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 700,
        cooldownMs: 7000,
        weight: 3,
        dmgMult: 1.7,
        cond: { maxDist: 170 },
      },
      {
        id: "xau_xa",
        name: "Xà xung lao tới",
        shape: { t: "charge", len: 300, w: 76 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 9000,
        weight: 2,
        dmgMult: 2,
        cond: { minDist: 120 },
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["quat_duoi", "xau_xa"],
      },
    ],
  },
  {
    // LANG VƯƠNG (Lang Hoang, trùm NHỎ, D1 #1466 lát B): thủ lĩnh Lang Lĩnh, một giai đoạn, ba chiêu báo trước đầy đủ (né được), KHÔNG triệu hồi. Bãi của đội 2-4 người; đứng trước Thiên Lang Vương.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts` (docs/CAN_BANG.md mục "Trùm nhiều chiêu"); lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "lang_vuong",
    maxAdds: 0,
    abilities: [
      {
        id: "xe_nat",
        name: "Xé nát",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 7500,
        weight: 3,
        dmgMult: 3.4,
        element: "hoa",
        cond: { maxDist: 180 },
      },
      {
        id: "lao_toi",
        name: "Lang Vương lao tới",
        shape: { t: "charge", len: 360, w: 85 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 9500,
        weight: 2,
        dmgMult: 3.6,
        element: "hoa",
        cond: { minDist: 130 },
      },
      {
        id: "tieng_hu",
        name: "Tiếng hú Lang Lĩnh",
        shape: { t: "ring", r0: 60, r: 220 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 3,
        element: "phong",
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["xe_nat", "lao_toi", "tieng_hu"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // THIÊN LANG VƯƠNG (Lang Hoang, trùm chương 5, D1 #1466 lát B): chúa Lang Hoang lẫn Lang Lĩnh. Xé nát (nón) + Phệ nguyệt (lao, chảy máu) + Thiên Lang Khiếu (vành khuyên, choáng ngắn) + Vũng huyết nguyệt;
    // từ 60 %: Mưa vuốt trăng (năm vòng rơi lần lượt cách nhau đúng thời gian báo trước); từ 35 %: gọi hai Ngân Nguyệt Lang (quái con không rơi đồ / tu vi), nhanh và mạnh hơn. Cuồng nộ sau 5 phút. Bãi của đội 3-4 người (KHUNG mục 4.1: máu 221.030).
    // Chiêu "Yêu huyết tái sinh" (hồi máu) của nguồn: hình `heal` "cắt được" (#1606; từ 60 %, vận công 3 giây, hồi 6 %, đội dồn >= 4 % khí huyết tối đa trong lúc vận thì CẮT).
    kind: "thien_lang_vuong",
    maxAdds: 2,
    abilities: [
      {
        id: "xe_nat",
        name: "Xé nát",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 7000,
        weight: 3,
        dmgMult: 3.5,
        element: "phong",
        cond: { maxDist: 190 },
      },
      {
        id: "phe_nguyet",
        name: "Phệ nguyệt",
        shape: { t: "charge", len: 420, w: 90 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 9500,
        weight: 2,
        dmgMult: 3.8,
        element: "phong",
        effect: { status: "bleed", ms: 4000, ratio: 0.06, chance: 0.6 },
        cond: { minDist: 140 },
      },
      {
        id: "lang_khieu",
        name: "Thiên Lang Khiếu",
        shape: { t: "ring", r0: 70, r: 250 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 3.2,
        element: "phong",
        effect: { status: "stun", ms: 600, ratio: 0, chance: 1 },
      },
      {
        id: "vung_huyet",
        name: "Vũng huyết nguyệt",
        shape: { t: "pool", r: 70, ttlMs: 6000, tickMs: 1000 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 12000,
        weight: 2,
        dmgMult: 0.8,
        element: "hoa",
        effect: { status: "bleed", ms: 3000, ratio: 0.05, chance: 1 },
      },
      {
        id: "mua_vuot",
        name: "Mưa vuốt trăng",
        shape: { t: "rain", r: 55, count: 5, spreadPx: 240, gapMs: 900 },
        telegraphMs: 900,
        recoverMs: 800,
        cooldownMs: 13000,
        weight: 3,
        dmgMult: 2.8,
        element: "phong",
      },
      {
        id: "goi_ngan_nguyet",
        name: "Triệu Ngân Nguyệt Lang",
        shape: { t: "summon", kind: "ngan_nguyet_lang", count: 2 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 25000,
        weight: 1,
        dmgMult: 0,
      },
      {
        id: "yeu_huyet_tai_sinh",
        name: "Yêu huyết tái sinh",
        shape: { t: "heal", pct: 0.06, interruptPct: 0.04 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 30000,
        weight: 2,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["xe_nat", "phe_nguyet", "lang_khieu", "vung_huyet"],
      },
      {
        id: "mua_vuot",
        fromHp: 0.6,
        speedMult: 1,
        atkMult: 1.1,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: [
          "xe_nat",
          "phe_nguyet",
          "lang_khieu",
          "vung_huyet",
          "mua_vuot",
          "yeu_huyet_tai_sinh",
        ],
      },
      {
        id: "bay_lang",
        fromHp: 0.35,
        speedMult: 1.1,
        atkMult: 1.2,
        cdMult: 0.8,
        castGapMs: 1200,
        abilities: [
          "xe_nat",
          "phe_nguyet",
          "lang_khieu",
          "vung_huyet",
          "mua_vuot",
          "goi_ngan_nguyet",
          "yeu_huyet_tai_sinh",
        ],
        onEnter: [{ t: "summon", kind: "ngan_nguyet_lang", count: 2 }],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // HUYẾT HẢI LÃO MA (Uy Vân Kinh, trùm NHỎ, D1 #1466 lát E chương 6): ma tu đổi ba thân xác, một giai đoạn, ba chiêu sát thương báo trước đầy đủ (né được) + một chiêu hồi máu cắt được (#1606), KHÔNG triệu hồi. Bãi của đội 2-4 người; đứng trước Huyết Ma Hộ Pháp.
    // Chiêu của nguồn: huyết ảnh đoạt mệnh (đòn nặng, báo trước) -> lao tới; thần thức trấn áp (khống chế ngắn) -> vành khuyên choáng; huyết tế -> vũng huyết gây chảy máu (chiêu HỒI của nguồn chưa có hình trong khung chiêu trùm: để dành).
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    // "Huyết tế" (hồi máu) của nguồn: hình `heal` "cắt được" (#1606: vận công 3 giây, hồi 5 %, dồn >= 3 % khí huyết tối đa thì CẮT); vũng độc cũ giữ tên "Vũng huyết tế".
    kind: "huyet_hai_lao_ma",
    maxAdds: 0,
    abilities: [
      {
        id: "doat_menh",
        name: "Huyết ảnh đoạt mệnh",
        shape: { t: "charge", len: 360, w: 85 },
        telegraphMs: 1000,
        recoverMs: 900,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 3.7,
        element: "am",
        cond: { minDist: 120 },
      },
      {
        id: "than_thuc",
        name: "Thần thức trấn áp",
        shape: { t: "ring", r0: 60, r: 230 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 2.8,
        element: "am",
        effect: { status: "stun", ms: 500, ratio: 0, chance: 1 },
      },
      {
        id: "huyet_te",
        name: "Vũng huyết tế",
        shape: { t: "pool", r: 70, ttlMs: 6000, tickMs: 1000 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 12000,
        weight: 2,
        dmgMult: 0.8,
        element: "am",
        effect: { status: "bleed", ms: 3000, ratio: 0.05, chance: 1 },
      },
      {
        id: "huyet_te_hoi",
        name: "Huyết tế",
        shape: { t: "heal", pct: 0.05, interruptPct: 0.03 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 30000,
        weight: 2,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["doat_menh", "than_thuc", "huyet_te", "huyet_te_hoi"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // HUYẾT MA HỘ PHÁP (Uy Vân Kinh, trùm chương 6, D1 #1466 lát E chương 6): Hóa Thần ngồi sau tông chủ, giữ điện huyết trận. Phế huyết trảo (nón, chảy máu) + Hộ Pháp lao tới + Huyết ảnh đoạt mệnh (vành khuyên nặng) + Huyết trì (vũng chảy máu);
    // từ 60 %: Huyết vũ phiêu linh (năm vòng rơi lần lượt cách nhau đúng thời gian báo trước); từ 35 %: gọi hai Ngạ Quỷ (quái con không rơi đồ / tu vi), nhanh và mạnh hơn. Cuồng nộ sau 5 phút như mọi trùm.
    // Chiêu "huyết tế" (hồi bằng thứ hút được) của nguồn CHƯA có hình trong khung chiêu trùm: để dành, không làm thay bằng chiêu khác.
    kind: "huyet_ma_ho_phap",
    maxAdds: 2,
    abilities: [
      {
        id: "phe_huyet_trao",
        name: "Phế huyết trảo",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 7000,
        weight: 3,
        dmgMult: 3.5,
        element: "hoa",
        effect: { status: "bleed", ms: 3000, ratio: 0.05, chance: 0.5 },
        cond: { maxDist: 190 },
      },
      {
        id: "lao_toi",
        name: "Hộ Pháp lao tới",
        shape: { t: "charge", len: 420, w: 90 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 9500,
        weight: 2,
        dmgMult: 3.8,
        element: "hoa",
        cond: { minDist: 140 },
      },
      {
        id: "doat_menh",
        name: "Huyết ảnh đoạt mệnh",
        shape: { t: "ring", r0: 70, r: 250 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 3.4,
        element: "hoa",
      },
      {
        id: "huyet_tri",
        name: "Huyết trì",
        shape: { t: "pool", r: 70, ttlMs: 6000, tickMs: 1000 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 12000,
        weight: 2,
        dmgMult: 0.8,
        element: "hoa",
        effect: { status: "bleed", ms: 3000, ratio: 0.05, chance: 1 },
      },
      {
        id: "huyet_vu",
        name: "Huyết vũ phiêu linh",
        shape: { t: "rain", r: 55, count: 5, spreadPx: 240, gapMs: 900 },
        telegraphMs: 900,
        recoverMs: 800,
        cooldownMs: 13000,
        weight: 3,
        dmgMult: 2.8,
        element: "hoa",
      },
      {
        id: "goi_nga_quy",
        name: "Triệu Ngạ Quỷ",
        shape: { t: "summon", kind: "nga_quy", count: 2 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 25000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["phe_huyet_trao", "lao_toi", "doat_menh", "huyet_tri"],
      },
      {
        id: "huyet_vu",
        fromHp: 0.6,
        speedMult: 1,
        atkMult: 1.1,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: ["phe_huyet_trao", "lao_toi", "doat_menh", "huyet_tri", "huyet_vu"],
      },
      {
        id: "bay_quy",
        fromHp: 0.35,
        speedMult: 1.1,
        atkMult: 1.2,
        cdMult: 0.8,
        castGapMs: 1200,
        abilities: [
          "phe_huyet_trao",
          "lao_toi",
          "doat_menh",
          "huyet_tri",
          "huyet_vu",
          "goi_nga_quy",
        ],
        onEnter: [{ t: "summon", kind: "nga_quy", count: 2 }],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // TRẦM UYÊN LÃO GIAO (Triều Khư, trùm NHỎ ~40 %, #1663 lát 7-A2 chương 7): giao già canh cửa đá khắc chữ cổ dưới vực, mỗi trăm năm trồi lên xem trời. MỘT giai đoạn, bốn chiêu báo trước đầy đủ (né được), KHÔNG triệu hồi, KHÔNG hồi máu.
    // Chiêu của nguồn: Mãnh Phác (đòn nặng) -> lao thẳng; Hàn Giao Thổ Tức (băng, làm chậm) -> nón lạnh; Hàn Triều Phúc Hải (đòn nặng nhất của tộc) -> sóng dài theo đường thẳng; Giao Long Ngâm (khống chế) -> vòng quanh thân, choáng NGẮN.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "tram_uyen_lao_giao",
    maxAdds: 0,
    abilities: [
      {
        id: "manh_phac",
        name: "Mãnh Phác",
        shape: { t: "charge", len: 380, w: 90 },
        telegraphMs: 1000,
        recoverMs: 900,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 3.6,
        element: "bang",
        cond: { minDist: 120 },
      },
      {
        id: "tho_tuc",
        name: "Hàn Giao Thổ Tức",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 3.2,
        element: "bang",
        effect: { status: "chill", ms: 3000, ratio: 0.3, chance: 0.5 },
        cond: { maxDist: 190 },
      },
      {
        id: "han_trieu",
        name: "Hàn Triều Phúc Hải",
        shape: { t: "line", len: 440, w: 110 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 10000,
        weight: 2,
        dmgMult: 3.4,
        element: "thuy",
      },
      {
        id: "long_ngam",
        name: "Giao Long Ngâm",
        shape: { t: "circleAt", at: "self", r: 100 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 15000,
        weight: 2,
        dmgMult: 1.2,
        element: "thuy",
        effect: { status: "stun", ms: 500, ratio: 0, chance: 1 },
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["manh_phac", "tho_tuc", "han_trieu", "long_ngam"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // LONG HUYẾT GIAO VƯƠNG (Triều Khư, trùm NHỎ ~60 %, #1663 lát 7-A2 chương 7): trong mạch còn một dòng long huyết, trên đầu nhú hai mầm sừng; giữ luật cổ của Giao tộc dưới đáy Vĩnh Triều Hải. MỘT giai đoạn, bốn chiêu sát thương
    // báo trước đầy đủ (né được) + một chiêu hồi máu cắt được (#1606, khung hồi máu đã vào `main` ở #1629), KHÔNG triệu hồi. Đội 3-4 người; đứng trước Giao Hoàng.
    // Chiêu của nguồn: Hàn Triều Phúc Hải (đòn nặng) -> sóng dài; Long Tức Phúc Hải (cả bãi, làm chậm) -> vành khuyên lớn (đứng sát trùm hoặc ra xa thì thoát); Giao Long Ngâm (khống chế) -> choáng NGẮN;
    // Yêu Huyết Tái Sinh (hồi phục) -> hình `heal` (vận công 3 giây, hồi 5 %, đội dồn >= 3 % khí huyết tối đa trong lúc vận thì CẮT).
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "long_huyet_giao_vuong",
    maxAdds: 0,
    abilities: [
      {
        id: "han_trieu",
        name: "Hàn Triều Phúc Hải",
        shape: { t: "line", len: 460, w: 110 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 3.6,
        element: "thuy",
      },
      {
        id: "long_tuc",
        name: "Long Tức Phúc Hải",
        shape: { t: "ring", r0: 70, r: 240 },
        telegraphMs: 1300,
        recoverMs: 800,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 2.8,
        element: "thuy",
        effect: { status: "chill", ms: 3000, ratio: 0.3, chance: 0.5 },
      },
      {
        id: "long_ngam",
        name: "Giao Long Ngâm",
        shape: { t: "circleAt", at: "self", r: 100 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 15000,
        weight: 2,
        dmgMult: 1.2,
        element: "thuy",
        effect: { status: "stun", ms: 500, ratio: 0, chance: 1 },
      },
      {
        id: "yeu_huyet_tai_sinh",
        name: "Yêu Huyết Tái Sinh",
        shape: { t: "heal", pct: 0.05, interruptPct: 0.03 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 30000,
        weight: 2,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["han_trieu", "long_tuc", "long_ngam", "yeu_huyet_tai_sinh"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // GIAO HOÀNG (Triều Khư, trùm chương 7, #1663 lát 7-A2): vua Giao tộc nằm dưới hồ băng sâu nhất, giữa ngực có mảng vảy cổ xám đá "vảy của tổ tiên rồng" (móc truyện: phong ấn "thở" ở chương 7).
    // Giai đoạn 1: Hàn Triều Phúc Hải (sóng dài, đòn nặng nhất) + Long Tức Phúc Hải (vành khuyên lớn, làm chậm) + Giao Long Ngâm (vòng quanh thân, choáng NGẮN); dưới 50 % khí huyết ("cuồng bạo"):
    // nhanh và mạnh hơn, thêm Cổ Lân Hộ Thể (giáp thấy được: nhận 0,6 lần sát thương trong 4 giây, như Hắc Giao; "khiên 2 nhịp" của nguồn). Không triệu hồi, không hồi máu (hồi máu là của Long Huyết Giao Vương). Cuồng nộ sau 5 phút.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "giao_hoang",
    maxAdds: 0,
    abilities: [
      {
        id: "han_trieu",
        name: "Hàn Triều Phúc Hải",
        shape: { t: "line", len: 500, w: 120 },
        telegraphMs: 1100,
        recoverMs: 800,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 3.8,
        element: "thuy",
      },
      {
        id: "long_tuc",
        name: "Long Tức Phúc Hải",
        shape: { t: "ring", r0: 70, r: 260 },
        telegraphMs: 1400,
        recoverMs: 800,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 3.0,
        element: "thuy",
        effect: { status: "chill", ms: 3000, ratio: 0.35, chance: 1 },
      },
      {
        id: "long_ngam",
        name: "Giao Long Ngâm",
        shape: { t: "circleAt", at: "self", r: 100 },
        telegraphMs: 1300,
        recoverMs: 800,
        cooldownMs: 15000,
        weight: 2,
        dmgMult: 1.2,
        element: "thuy",
        effect: { status: "stun", ms: 600, ratio: 0, chance: 1 },
      },
      {
        id: "co_lan_ho_the",
        name: "Cổ Lân Hộ Thể",
        shape: { t: "buff", dmgTakenMult: 0.6, ms: 4000 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 20000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["han_trieu", "long_tuc", "long_ngam"],
      },
      {
        id: "cuong_bao",
        fromHp: 0.5,
        speedMult: 1.1,
        atkMult: 1.15,
        cdMult: 0.85,
        castGapMs: 1300,
        abilities: ["han_trieu", "long_tuc", "long_ngam", "co_lan_ho_the"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // TỬ SA HẠT VƯƠNG (U Hồn Điện, trùm NHỎ ~45 %, #1663 lát 8-A chương 8): nằm ngay dưới cổng điện, tám chân bám tám cột đá, cát quanh đó tím sẫm, gió thổi qua mùi tanh ngọt lan cả dặm. MỘT giai đoạn, ba chiêu báo trước
    // đầy đủ (né được), KHÔNG triệu hồi, KHÔNG hồi máu. Đội 3-4 người; đứng trước Hạt Hoàng Thủ Lăng.
    // Chiêu của nguồn: Độc Vĩ Châm (đòn nặng + độc) -> nón độc; Vạn Độc Phệ Tâm (đạn toả, độc) -> mưa vòng độc rơi lần lượt cách nhau đúng thời gian báo trước; Hoàng Sa Phong Bạo (khống chế cả vùng) -> bão cát kéo vào rồi nổ.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "tu_sa_hat_vuong",
    maxAdds: 0,
    abilities: [
      {
        id: "doc_vi_cham",
        name: "Độc Vĩ Châm",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 7000,
        weight: 3,
        dmgMult: 3.6,
        element: "moc",
        effect: { status: "poison", ms: 4000, ratio: 0.08, chance: 1 },
        cond: { maxDist: 190 },
      },
      {
        id: "van_doc",
        name: "Vạn Độc Phệ Tâm",
        shape: { t: "rain", r: 55, count: 5, spreadPx: 240, gapMs: 900 },
        telegraphMs: 900,
        recoverMs: 800,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 2.6,
        element: "moc",
        effect: { status: "poison", ms: 4000, ratio: 0.08, chance: 0.5 },
      },
      {
        id: "phong_bao",
        name: "Hoàng Sa Phong Bạo",
        shape: { t: "pull", r: 200, pullPx: 30, blastR: 70 },
        telegraphMs: 1300,
        recoverMs: 900,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 3.8,
        element: "tho",
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["doc_vi_cham", "van_doc", "phong_bao"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // HẠT HOÀNG THỦ LĂNG (U Hồn Điện, trùm chương 8, #1663 lát 8-A): mẹ của cả Hạt tộc, nằm trong điện sâu nhất, thân cuộn quanh một cỗ quan tài đá, vỏ hóa đá đen, "ba nghìn năm chưa rời chỗ một bước" (móc truyện: bia
    // 'Hoàng không cướp cửa, Hoàng chặn cửa'). Giai đoạn 1: Độc Vĩ Châm (nón độc) + Phong Lăng Độc Vực (vành khuyên lớn, độc) + Hoàng Sa Phong Bạo (kéo rồi nổ); dưới 50 % khí huyết ("cuồng bạo"): nhanh và mạnh hơn, thêm
    // Sa Giáp Hộ Thân (giáp thấy được: nhận 0,6 lần sát thương trong 4 giây, như Hắc Giao / Giao Hoàng). Không triệu hồi, không hồi máu. Cuồng nộ sau 5 phút.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "hat_hoang_thu_lang",
    maxAdds: 0,
    abilities: [
      {
        id: "doc_vi_cham",
        name: "Độc Vĩ Châm",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 7000,
        weight: 3,
        dmgMult: 3.8,
        element: "moc",
        effect: { status: "poison", ms: 4000, ratio: 0.08, chance: 1 },
        cond: { maxDist: 190 },
      },
      {
        id: "phong_lang",
        name: "Phong Lăng Độc Vực",
        shape: { t: "ring", r0: 70, r: 270 },
        telegraphMs: 1500,
        recoverMs: 800,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 2.8,
        element: "moc",
        effect: { status: "poison", ms: 5000, ratio: 0.1, chance: 1 },
      },
      {
        id: "phong_bao",
        name: "Hoàng Sa Phong Bạo",
        shape: { t: "pull", r: 220, pullPx: 30, blastR: 70 },
        telegraphMs: 1400,
        recoverMs: 900,
        cooldownMs: 15000,
        weight: 2,
        dmgMult: 4.0,
        element: "tho",
      },
      {
        id: "sa_giap",
        name: "Sa Giáp Hộ Thân",
        shape: { t: "buff", dmgTakenMult: 0.6, ms: 4000 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 20000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["doc_vi_cham", "phong_lang", "phong_bao"],
      },
      {
        id: "cuong_bao",
        fromHp: 0.5,
        speedMult: 1.1,
        atkMult: 1.15,
        cdMult: 0.85,
        castGapMs: 1300,
        abilities: ["doc_vi_cham", "phong_lang", "phong_bao", "sa_giap"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // CỔ CHIẾN KHÔI TƯỚNG (Kiếm Trạch, trùm NHỎ ~35 %, #1703 lát 9-A2 chương 9): khôi lỗi đội trưởng thời Đoạn Thiên, mũ trụ cắm lông đỏ đã bạc, đếm quân dưới trướng mỗi sáng. MỘT giai đoạn, ba chiêu báo trước đầy đủ (né được), KHÔNG triệu hồi, KHÔNG hồi máu.
    // Chiêu của nguồn: Cổ Chiến Trảm -> nón chém; Phá Quân Kích -> lao thẳng; Liên Quân Trận -> sóng quân theo đường thẳng (nguồn gọi quân: Tiên Giới KHÔNG làm quái đi kèm riêng, mục 8 câu 4 của tài liệu đề xuất).
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "co_chien_khoi_tuong",
    maxAdds: 0,
    abilities: [
      {
        id: "co_chien_tram",
        name: "Cổ Chiến Trảm",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 3.4,
        element: "kim",
        cond: { maxDist: 190 },
      },
      {
        id: "pha_quan_kich",
        name: "Phá Quân Kích",
        shape: { t: "charge", len: 380, w: 90 },
        telegraphMs: 1000,
        recoverMs: 900,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 3.6,
        element: "kim",
        cond: { minDist: 120 },
      },
      {
        id: "lien_quan_tran",
        name: "Liên Quân Trận",
        shape: { t: "line", len: 440, w: 110 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 10000,
        weight: 2,
        dmgMult: 3.2,
        element: "kim",
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["co_chien_tram", "pha_quan_kich", "lien_quan_tran"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // ĐOẠN THIÊN CHIẾN HỒN (Kiếm Trạch, trùm VỪA ~50 %, #1703 lát 9-A2 chương 9): hồn vị tướng cầm cờ của liên quân, chết đứng trên Kiếm Đài mà tay chưa buông cán cờ. HAI giai đoạn: từ 50 % khí huyết CUỒNG BẠO (nhanh, mạnh, hồi chiêu ngắn), KHÔNG triệu hồi, KHÔNG hồi máu.
    // Chiêu của nguồn: Âm Sát Trảm -> nón chém; Chiến Kỳ Quyển Vân -> vành khuyên quét (đứng sát trùm hoặc ra xa thì thoát); Đoạn Thiên Nhất Kích -> lao thẳng; U Minh Trấn Hồn -> vòng khống chế NGẮN.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "doan_thien_chien_hon",
    maxAdds: 0,
    abilities: [
      {
        id: "am_sat_tram",
        name: "Âm Sát Trảm",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 3.6,
        element: "am",
        cond: { maxDist: 190 },
      },
      {
        id: "chien_ky_quyen_van",
        name: "Chiến Kỳ Quyển Vân",
        shape: { t: "ring", r0: 70, r: 230 },
        telegraphMs: 1300,
        recoverMs: 900,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 2.6,
        element: "loi",
      },
      {
        id: "doan_thien_nhat_kich",
        name: "Đoạn Thiên Nhất Kích",
        shape: { t: "charge", len: 420, w: 90 },
        telegraphMs: 1000,
        recoverMs: 900,
        cooldownMs: 10000,
        weight: 2,
        dmgMult: 3.8,
        element: "kim",
        cond: { minDist: 120 },
      },
      {
        id: "u_minh_tran_hon",
        name: "U Minh Trấn Hồn",
        shape: { t: "circleAt", at: "self", r: 100 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 15000,
        weight: 2,
        dmgMult: 1.2,
        element: "am",
        effect: { status: "stun", ms: 500, ratio: 0, chance: 1 },
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["am_sat_tram", "chien_ky_quyen_van", "doan_thien_nhat_kich"],
      },
      {
        id: "cuong_bao",
        fromHp: 0.5,
        speedMult: 1.15,
        atkMult: 1.15,
        cdMult: 0.85,
        castGapMs: 1200,
        abilities: ["am_sat_tram", "chien_ky_quyen_van", "doan_thien_nhat_kich", "u_minh_tran_hon"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // VẠN KIẾM OÁN HỒN (Kiếm Trạch, trùm LỚN ~60 %, #1703 lát 9-A2 chương 9): oán khí của vạn kiếm tu chết ngày Đoạn Thiên ngấm vào bùn Kiếm Trạch thành một bóng người cao ba trượng, thân cắm kín kiếm gãy, đi tới đâu mặt đầm đóng băng tới đó.
    // HAI giai đoạn: từ 50 % khí huyết thêm Vạn Kiếm Tàng Hồn (khiên: nhận ít sát thương trong thời gian ngắn, hình `buff`); KHÔNG triệu hồi, KHÔNG hồi máu. Đội 3-4 người.
    // Chiêu của nguồn: Kiếm Khí Tung Hoành -> sóng kiếm theo đường thẳng; Vạn Kiếm Quy Tông -> vành khuyên kiếm (đứng sát trùm hoặc ra xa thì thoát); Oán Niệm Triền Thân -> vũng băng làm chậm để lại.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "van_kiem_oan_hon",
    maxAdds: 0,
    abilities: [
      {
        id: "kiem_khi_tung_hoanh",
        name: "Kiếm Khí Tung Hoành",
        shape: { t: "line", len: 480, w: 100 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 3.4,
        element: "kim",
      },
      {
        id: "van_kiem_quy_tong",
        name: "Vạn Kiếm Quy Tông",
        shape: { t: "ring", r0: 60, r: 230 },
        telegraphMs: 1300,
        recoverMs: 900,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 2.8,
        element: "kim",
      },
      {
        id: "oan_niem_trien_than",
        name: "Oán Niệm Triền Thân",
        shape: { t: "pool", r: 68, ttlMs: 5000, tickMs: 1000 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 1.0,
        element: "bang",
        effect: { status: "chill", ms: 3000, ratio: 0.3, chance: 1 },
      },
      {
        id: "van_kiem_tang_hon",
        name: "Vạn Kiếm Tàng Hồn",
        shape: { t: "buff", dmgTakenMult: 0.6, ms: 4000 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 22000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["kiem_khi_tung_hoanh", "van_kiem_quy_tong", "oan_niem_trien_than"],
      },
      {
        id: "nua_sau",
        fromHp: 0.5,
        speedMult: 1.1,
        atkMult: 1,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: [
          "kiem_khi_tung_hoanh",
          "van_kiem_quy_tong",
          "oan_niem_trien_than",
          "van_kiem_tang_hon",
        ],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // NGŨ TỔ TÀN TRẬN (Kiếm Trạch, trùm CHƯƠNG 9, #1703 lát 9-A2): trận nhãn còn sót của đại trận Ngũ Tổ, năm pho tượng đồng năm sắc áo tổ sư cử động cùng một nhịp như một người. BA giai đoạn (trận nhiều pha, mục 42): từ 60 % thêm Ngũ Hành Phong Ấn (vành khuyên rộng, choáng ngắn),
    // từ 30 % thêm giáp Thần Giáp Ngũ Tổ (nhận ít sát thương trong thời gian ngắn) và CUỒNG NỘ (nhanh, mạnh, hồi chiêu ngắn). KHÔNG triệu hồi (nguồn gọi khôi binh qua Liên Quân Trận: Tiên Giới KHÔNG làm quái đi kèm riêng, mục 8 câu 4 của tài liệu đề xuất; Liên Quân Trận ở đây là sóng quân theo đường thẳng), KHÔNG hồi máu. Đội 3-4 người.
    // Chiêu của nguồn: Cổ Chiến Trảm -> nón chém; Liên Quân Trận -> sóng quân đường thẳng; Ngũ Lôi -> năm vòng sét rơi lần lượt; Ngũ Hành Phong Ấn -> vành khuyên phong.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "ngu_to_tan_tran",
    maxAdds: 0,
    abilities: [
      {
        id: "co_chien_tram",
        name: "Cổ Chiến Trảm",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 3.4,
        element: "kim",
        cond: { maxDist: 200 },
      },
      {
        id: "lien_quan_tran",
        name: "Liên Quân Trận",
        shape: { t: "line", len: 480, w: 120 },
        telegraphMs: 1100,
        recoverMs: 900,
        cooldownMs: 10000,
        weight: 2,
        dmgMult: 3.6,
        element: "kim",
      },
      {
        id: "ngu_loi",
        name: "Ngũ Lôi",
        shape: { t: "rain", r: 55, count: 5, spreadPx: 240, gapMs: 900 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 2.4,
        element: "loi",
      },
      {
        id: "ngu_hanh_phong_an",
        name: "Ngũ Hành Phong Ấn",
        shape: { t: "ring", r0: 80, r: 260 },
        telegraphMs: 1400,
        recoverMs: 900,
        cooldownMs: 16000,
        weight: 2,
        dmgMult: 3.0,
        element: "kim",
        effect: { status: "stun", ms: 600, ratio: 0, chance: 1 },
      },
      {
        id: "than_giap_ngu_to",
        name: "Thần Giáp Ngũ Tổ",
        shape: { t: "buff", dmgTakenMult: 0.6, ms: 4000 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 22000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["co_chien_tram", "lien_quan_tran", "ngu_loi"],
      },
      {
        id: "giua",
        fromHp: 0.6,
        speedMult: 1.1,
        atkMult: 1,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: ["co_chien_tram", "lien_quan_tran", "ngu_loi", "ngu_hanh_phong_an"],
      },
      {
        id: "cuong_no",
        fromHp: 0.3,
        speedMult: 1.2,
        atkMult: 1.2,
        cdMult: 0.8,
        castGapMs: 1000,
        abilities: [
          "co_chien_tram",
          "lien_quan_tran",
          "ngu_loi",
          "ngu_hanh_phong_an",
          "than_giap_ngu_to",
        ],
      },
    ],
    enrage: { afterMs: 360_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // TÀN BẰNG LÃO TỔ (Thiên Môn Hạ, trùm VỪA ~45 %, #1703 lát 10-A2 chương 10): đời cuối của Bằng tộc còn sống từng thấy Yêu Hoàng, một cánh gãy từ trận Đoạn Thiên chưa liền nên bay nghiêng, lao xuống thay vì lượn. HAI giai đoạn: từ 60 % khí huyết
    // thêm Hàn Vũ Tiễn và Yêu Huyết Tái Sinh (HỒI MÁU "cắt được": đội dồn sát thương trong lúc nó vận công thì chiêu hỏng, #1606). KHÔNG triệu hồi. Chiêu của nguồn: Phủ Điểu -> lao thẳng; Băng Tuyết Vũ -> năm vòng băng rơi lần lượt;
    // Băng Phong Nhận -> sóng gió băng theo đường thẳng; Hàn Vũ Tiễn -> mũi tên băng đường hẹp làm chậm; Yêu Huyết Tái Sinh -> hồi máu.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "tan_bang_lao_to",
    maxAdds: 0,
    abilities: [
      {
        id: "phu_dieu",
        name: "Phủ Điểu",
        shape: { t: "charge", len: 440, w: 100 },
        telegraphMs: 1000,
        recoverMs: 900,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 3.8,
        element: "phong",
        cond: { minDist: 120 },
      },
      {
        id: "bang_tuyet_vu",
        name: "Băng Tuyết Vũ",
        shape: { t: "rain", r: 55, count: 5, spreadPx: 240, gapMs: 900 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 2.2,
        element: "bang",
      },
      {
        id: "bang_phong_nhan",
        name: "Băng Phong Nhận",
        shape: { t: "line", len: 480, w: 100 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 3.2,
        element: "bang",
      },
      {
        id: "han_vu_tien",
        name: "Hàn Vũ Tiễn",
        shape: { t: "line", len: 540, w: 70 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 11000,
        weight: 2,
        dmgMult: 3.0,
        element: "bang",
        effect: { status: "chill", ms: 3000, ratio: 0.3, chance: 1 },
      },
      {
        id: "yeu_huyet_tai_sinh",
        name: "Yêu Huyết Tái Sinh",
        shape: { t: "heal", pct: 0.05, interruptPct: 0.03 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 22000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["phu_dieu", "bang_tuyet_vu", "bang_phong_nhan"],
      },
      {
        id: "nua_sau",
        fromHp: 0.6,
        speedMult: 1.1,
        atkMult: 1.1,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: [
          "phu_dieu",
          "bang_tuyet_vu",
          "bang_phong_nhan",
          "han_vu_tien",
          "yeu_huyet_tai_sinh",
        ],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // HỔ HOÀNG TÀN HỒN (Thiên Môn Hạ, trùm LỚN ~60 %, #1703 lát 10-A2 chương 10): hồn Hổ Hoàng từng theo Yêu Hoàng, chết dưới cửa trời mà lửa trong mình chưa tắt. BA giai đoạn: từ 50 % khí huyết thêm Thôn Hồn Bổ Thân (HỒI MÁU "cắt được", #1606);
    // từ 20 % là CUỒNG BẠO (nhanh, mạnh, hồi chiêu ngắn): thay cho đặc tính "Niết Bàn" của nguồn (sống lại một lần ở 20 %), vì khung trùm chưa có hồi sinh; muốn làm Niết Bàn thật thì cần thêm vào khung ở một PR `shared/` riêng. KHÔNG triệu hồi. Đội 3-4 người.
    // Chiêu của nguồn: Bạch Hổ Liệt Sát -> nón chém nặng; Minh Hỏa Phần Hồn -> vũng lửa để lại (bỏng); Hổ Uy Áp -> vòng khống chế NGẮN quanh thân; Thôn Hồn Bổ Thân -> hồi máu.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "ho_hoang_tan_hon",
    maxAdds: 0,
    abilities: [
      {
        id: "bach_ho_liet_sat",
        name: "Bạch Hổ Liệt Sát",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 4.0,
        element: "kim",
        cond: { maxDist: 200 },
      },
      {
        id: "minh_hoa_phan_hon",
        name: "Minh Hỏa Phần Hồn",
        shape: { t: "pool", r: 70, ttlMs: 5000, tickMs: 1000 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 1.1,
        element: "hoa",
        effect: { status: "burn", ms: 3000, ratio: 0.1, chance: 1 },
      },
      {
        id: "ho_uy_ap",
        name: "Hổ Uy Áp",
        shape: { t: "circleAt", at: "self", r: 100 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 15000,
        weight: 2,
        dmgMult: 1.2,
        element: "hoa",
        effect: { status: "stun", ms: 500, ratio: 0, chance: 1 },
      },
      {
        id: "thon_hon_bo_than",
        name: "Thôn Hồn Bổ Thân",
        shape: { t: "heal", pct: 0.05, interruptPct: 0.03 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 22000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["bach_ho_liet_sat", "minh_hoa_phan_hon", "ho_uy_ap"],
      },
      {
        id: "nua_sau",
        fromHp: 0.5,
        speedMult: 1.1,
        atkMult: 1.1,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: ["bach_ho_liet_sat", "minh_hoa_phan_hon", "ho_uy_ap", "thon_hon_bo_than"],
      },
      {
        id: "cuong_bao",
        fromHp: 0.2,
        speedMult: 1.25,
        atkMult: 1.25,
        cdMult: 0.8,
        castGapMs: 1000,
        abilities: ["bach_ho_liet_sat", "minh_hoa_phan_hon", "ho_uy_ap", "thon_hon_bo_than"],
      },
    ],
    enrage: { afterMs: 330_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // TÀN HỒN YÊU HOÀNG (Thiên Môn Hạ, trùm CHƯƠNG 10, #1703 lát 10-A2): tàn hồn của Yêu Hoàng bị Ngũ Tổ chém ngày Đoạn Thiên rồi phong dưới cửa trời; NHÂN VẬT GỐC (nguồn chỉ nhắc, không có quái; chỉ lấy tên chiêu pháp khí `Yêu Hoàng Phiên`).
    // BA giai đoạn (trận chọn ba lựa chọn cuối ở chương 10, `docs/COT_TRUYEN.md` mục 6.6 và 8): giai đoạn 1 Yêu Hoàng Lâm Thế + Thiên Môn Áp Đỉnh; từ 65 % "gọi hồn hai trùm cũ" (HÌNH ẢNH: hai đòn mang dáng Hổ Hoàng và Bằng Lão Tổ, KHÔNG thêm quái,
    // `maxAdds` 0); từ 30 % cuồng nộ + Yêu Hoàng Tụ Hồn (HỒI MÁU "cắt được" bằng đánh thường: đội dồn >= 3 % khí huyết tối đa trong lúc nó vận công, #1606). KHÔNG giáp. Đội 3-4 người.
    // Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "tan_hon_yeu_hoang",
    maxAdds: 0,
    abilities: [
      {
        id: "yeu_hoang_lam_the",
        name: "Yêu Hoàng Lâm Thế",
        shape: { t: "cone", r: 170, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1100,
        recoverMs: 900,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 3.6,
        element: "hoa",
        cond: { maxDist: 210 },
      },
      {
        id: "thien_mon_ap_dinh",
        name: "Thiên Môn Áp Đỉnh",
        shape: { t: "ring", r0: 90, r: 290 },
        telegraphMs: 1500,
        recoverMs: 900,
        cooldownMs: 16000,
        weight: 2,
        dmgMult: 3.0,
        element: "kim",
      },
      {
        id: "hon_ho_hoang",
        name: "Hồn Hổ Hoàng",
        shape: { t: "charge", len: 460, w: 100 },
        telegraphMs: 1000,
        recoverMs: 900,
        cooldownMs: 10000,
        weight: 2,
        dmgMult: 3.8,
        element: "hoa",
        cond: { minDist: 120 },
      },
      {
        id: "hon_bang_lao_to",
        name: "Hồn Bằng Lão Tổ",
        shape: { t: "rain", r: 55, count: 5, spreadPx: 240, gapMs: 900 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 2.4,
        element: "bang",
      },
      {
        id: "yeu_hoang_tu_hon",
        name: "Yêu Hoàng Tụ Hồn",
        shape: { t: "heal", pct: 0.05, interruptPct: 0.03 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 22000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["yeu_hoang_lam_the", "thien_mon_ap_dinh"],
      },
      {
        id: "goi_hon",
        fromHp: 0.65,
        speedMult: 1.1,
        atkMult: 1.1,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: ["yeu_hoang_lam_the", "thien_mon_ap_dinh", "hon_ho_hoang", "hon_bang_lao_to"],
      },
      {
        id: "cuong_no",
        fromHp: 0.3,
        speedMult: 1.2,
        atkMult: 1.2,
        cdMult: 0.8,
        castGapMs: 1000,
        abilities: [
          "yeu_hoang_lam_the",
          "thien_mon_ap_dinh",
          "hon_ho_hoang",
          "hon_bang_lao_to",
          "yeu_hoang_tu_hon",
        ],
      },
    ],
    enrage: { afterMs: 420_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // NGỌC DIỆN HỒ CƠ (Hồ Lâm Hải, trùm NHỎ, lát Hồ-A2 của #2038): hóa hình ba trăm năm, từng làm chủ mẫu một thế gia. Một giai đoạn, ba chiêu báo trước đầy đủ (né được), KHÔNG triệu hồi.
    // Chiêu của nguồn: huyễn hóa (huyễn ảnh) -> vành khuyên buộc tản; mị thuật (khống chế ngắn) -> nón + choáng; hóa hình (dịch chớp) -> `blink`. Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`
    // (lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước). CHƯA SINH: bản đồ `ho_lam_hai` còn `monsterCap {}` (lát B cho sinh).
    kind: "ngoc_dien_ho_co",
    maxAdds: 0,
    abilities: [
      {
        id: "huyen_anh",
        name: "Huyễn ảnh",
        shape: { t: "ring", r0: 60, r: 210 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 2.6,
        element: "hoa",
      },
      {
        id: "mi_thuat",
        name: "Mị thuật",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8500,
        weight: 3,
        dmgMult: 3,
        element: "moc",
        effect: { status: "stun", ms: 500, ratio: 0, chance: 1 },
        cond: { maxDist: 180 },
      },
      {
        id: "hoa_hinh",
        name: "Hóa hình",
        shape: { t: "blink", landR: 90 },
        telegraphMs: 1200,
        recoverMs: 900,
        cooldownMs: 12000,
        weight: 2,
        dmgMult: 3.3,
        element: "hoa",
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["huyen_anh", "mi_thuat", "hoa_hinh"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // VẠN TƯỚNG HỒ VƯƠNG (Hồ Lâm Hải, trùm CHƯƠNG, lát Hồ-A2 của #2038): không ai biết mặt thật, có người thề đã thấy nó uống trà trong phủ Hạ Hầu gia. Giai đoạn đầu: Huyễn ảnh vạn tướng (vành khuyên) + Mị thuật (nón, choáng)
    // + Hóa hình (dịch chớp); từ 55 %: Vạn Tướng Chân Thân (lộ chín đuôi, công +20 %, gọi hai Ngân Hồ: quái con không rơi đồ / tu vi); từ 30 %: Yêu huyết tái sinh (hồi máu "cắt được", #1606: vận công 3 giây, hồi 5 %, dồn
    // >= 3 % khí huyết tối đa thì CẮT). Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`. CHƯA SINH (lát B).
    kind: "van_tuong_ho_vuong",
    maxAdds: 2,
    abilities: [
      {
        id: "huyen_anh",
        name: "Huyễn ảnh vạn tướng",
        shape: { t: "ring", r0: 60, r: 220 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 12000,
        weight: 2,
        dmgMult: 2.8,
        element: "hoa",
      },
      {
        id: "mi_thuat",
        name: "Mị thuật",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8500,
        weight: 3,
        dmgMult: 3.1,
        element: "moc",
        effect: { status: "stun", ms: 500, ratio: 0, chance: 1 },
        cond: { maxDist: 190 },
      },
      {
        id: "hoa_hinh",
        name: "Hóa hình",
        shape: { t: "blink", landR: 95 },
        telegraphMs: 1200,
        recoverMs: 900,
        cooldownMs: 12000,
        weight: 2,
        dmgMult: 3.5,
        element: "hoa",
      },
      {
        id: "chan_than_goi",
        name: "Gọi Ngân Hồ",
        shape: { t: "summon", kind: "ngan_ho", count: 2 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 25000,
        weight: 1,
        dmgMult: 0,
      },
      {
        id: "yeu_huyet",
        name: "Yêu huyết tái sinh",
        shape: { t: "heal", pct: 0.05, interruptPct: 0.03 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 30000,
        weight: 2,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["huyen_anh", "mi_thuat", "hoa_hinh"],
      },
      {
        id: "chan_than",
        fromHp: 0.55,
        speedMult: 1.05,
        atkMult: 1.2,
        cdMult: 0.9,
        castGapMs: 1400,
        abilities: ["huyen_anh", "mi_thuat", "hoa_hinh", "chan_than_goi"],
        onEnter: [{ t: "summon", kind: "ngan_ho", count: 2 }],
      },
      {
        id: "tai_sinh",
        fromHp: 0.3,
        speedMult: 1.05,
        atkMult: 1.2,
        cdMult: 0.85,
        castGapMs: 1300,
        abilities: ["huyen_anh", "mi_thuat", "hoa_hinh", "chan_than_goi", "yeu_huyet"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // HUYỀN LÂN XÀ QUÂN (Ma Xà Hoang, trùm NHỎ, lát Xà-A2 của #2104; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 4): từng được chín huyện lập miếu thờ, miếu bị đốt cả chín, vảy đen còn bám tro hương, đi tìm kẻ châm lửa. Một giai đoạn, ba chiêu báo trước đầy đủ (né được), KHÔNG triệu hồi, KHÔNG hồi máu.
    // Chiêu MƯỢN hình có sẵn (`charge` quấn siết / `pool` vũng độc / `buff` kim thân): KHÔNG thêm chiêu / logic mới. Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts` (lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước). CHƯA SINH (lát B).
    kind: "huyen_lan_xa_quan",
    maxAdds: 0,
    abilities: [
      {
        id: "xa_siet",
        name: "Quấn siết",
        shape: { t: "charge", len: 170, w: 42 },
        telegraphMs: 900,
        recoverMs: 700,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 2.2,
        element: "thuy",
        // Quấn = bắt giữ: trúng bị choáng ngắn (cầm chân, tương tự `mi_thuat` của trùm Hồ — đòn CC khiến đội nhỏ không đứng vững)
        effect: { status: "stun", ms: 600, ratio: 0, chance: 1 },
        cond: { maxDist: 130 },
      },
      {
        id: "xa_doc_vu",
        name: "Phun độc bủa vũng",
        shape: { t: "pool", r: 88, ttlMs: 6000, tickMs: 1000 },
        telegraphMs: 1150,
        recoverMs: 800,
        cooldownMs: 11000,
        weight: 2,
        dmgMult: 0.55,
        element: "thuy",
      },
      {
        id: "xa_kim_than",
        name: "Hương hỏa kim thân",
        shape: { t: "buff", dmgTakenMult: 0.6, ms: 8000 },
        telegraphMs: 0,
        recoverMs: 600,
        cooldownMs: 16000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["xa_siet", "xa_doc_vu", "xa_kim_than"],
      },
    ],
  },
  {
    // BÁCH MIẾU XÀ VƯƠNG (Ma Xà Hoang, trùm CHƯƠNG, lát Xà-A2 của #2104; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 4): cả trăm miếu Đông Viêm thờ chung một pho tượng rắn, hương khói đều chảy về nó. Giai đoạn 1: Quấn siết + Phun độc bủa vũng + Hương hỏa kim thân; từ 50 %: Lột xác (gọi hai Thanh Lân Mãng — xác cũ đứng dậy đánh tiếp); từ 25 %: cuồng nộ (nhanh + nặng hơn — biểu diễn bằng GIAI ĐOẠN chứ KHÔNG phải `enrage`, vì đây là trùm hoang, không phải trùm bí cảnh).
    // Chiêu MƯỢN hình có sẵn (`charge` / `pool` / `buff` / `summon` gọi loài Xà thường `thanh_lan_mang` — theo tiền lệ Hồ-A2 gọi `ngan_ho`): KHÔNG thêm chiêu / logic mới. Số là ĐỀ XUẤT khởi đầu: đo bằng `server/src/balance/trum.ts`. CHƯA SINH (lát B).
    kind: "bach_mieu_xa_vuong",
    maxAdds: 2,
    abilities: [
      {
        id: "xa_siet",
        name: "Quấn siết",
        shape: { t: "charge", len: 190, w: 44 },
        telegraphMs: 900,
        recoverMs: 700,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 2.4,
        element: "thuy",
        // Quấn = bắt giữ: trúng bị choáng ngắn (cầm chân, tương tự `mi_thuat` của trùm Hồ — đòn CC khiến đội nhỏ không đứng vững)
        effect: { status: "stun", ms: 600, ratio: 0, chance: 1 },
        cond: { maxDist: 130 },
      },
      {
        id: "xa_doc_vu",
        name: "Phun độc bủa vũng",
        shape: { t: "pool", r: 92, ttlMs: 6000, tickMs: 1000 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 11000,
        weight: 2,
        // Xà-A2: giảm 0,15 -> 0,1 — vũng độc là sát thương chủ lực trong ca đứng yên đánh (Hồ không có pool); đội 4 thua ở 0,15 (giới hạn dao động)
        dmgMult: 0.1,
        element: "thuy",
      },
      {
        id: "xa_kim_than",
        name: "Hương hỏa kim thân",
        shape: { t: "buff", dmgTakenMult: 0.8, ms: 9000 },
        telegraphMs: 0,
        recoverMs: 600,
        cooldownMs: 16000,
        weight: 1,
        dmgMult: 0,
      },
      {
        id: "xa_loi_xac",
        name: "Lột xác",
        shape: { t: "summon", kind: "thanh_lan_mang", count: 2 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 25000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["xa_siet", "xa_doc_vu", "xa_kim_than"],
      },
      {
        // Từ 50 %: Lột xác — gọi hai Thanh Lân Mãng (quái thường Xà, `MONSTER_REALM` 3), nhanh + nặng hơn chút.
        id: "loi_xac",
        fromHp: 0.5,
        speedMult: 1.05,
        atkMult: 1.15,
        cdMult: 0.9,
        castGapMs: 1400,
        abilities: ["xa_siet", "xa_doc_vu", "xa_kim_than", "xa_loi_xac"],
        onEnter: [{ t: "summon", kind: "thanh_lan_mang", count: 2 }],
      },
      {
        // Từ 25 %: cuồng nộ — nhanh + nặng hơn nữa (biểu diễn bằng giai đoạn, KHÔNG phải `enrage` thời gian vì trùm hoang).
        id: "cuong_no",
        fromHp: 0.25,
        speedMult: 1.1,
        atkMult: 1.3,
        cdMult: 0.8,
        castGapMs: 1300,
        abilities: ["xa_siet", "xa_doc_vu", "xa_kim_than", "xa_loi_xac"],
      },
    ],
  },
  {
    // ĐẠI THÁNH VIÊN (Linh Viên Sơn, trùm NHỎ, lát Viên-A2 #2443): vượn già ngồi thiền rêu bám vai. Mãnh Phác (lao), Sơn Hà (vành khuyên nặng), Yêu Hống (nón choáng ngắn); từ 55 % cuồng nộ. KHÔNG triệu hồi, không hồi máu.
    // Số khởi đầu, đo bằng `server/src/balance/trum.ts`; lệch thì chỉnh `dmgMult` / `cooldownMs`, KHÔNG nới khung báo trước.
    kind: "vien_lao_to",
    maxAdds: 0,
    abilities: [
      {
        id: "manh_phac",
        name: "Mãnh Phác",
        shape: { t: "charge", len: 360, w: 85 },
        telegraphMs: 1000,
        recoverMs: 900,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 3.7,
        element: "moc",
        cond: { minDist: 120 },
      },
      {
        id: "son_ha",
        name: "Sơn Hà chấn địa",
        shape: { t: "ring", r0: 60, r: 230 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 2.8,
        element: "moc",
      },
      {
        id: "yeu_hong",
        name: "Yêu Hống",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 2.8,
        element: "moc",
        effect: { status: "stun", ms: 500, ratio: 0, chance: 1 },
        cond: { maxDist: 190 },
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["manh_phac", "son_ha", "yeu_hong"],
      },
      {
        id: "cuong_no",
        fromHp: 0.55,
        speedMult: 1.1,
        atkMult: 1.2,
        cdMult: 0.85,
        castGapMs: 1300,
        abilities: ["manh_phac", "son_ha", "yeu_hong"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // THÍNH PHÁP VIÊN VƯƠNG (Linh Viên Sơn, trùm chương, lát Viên-A2 #2443): Kim Cương Phục Ma (lao + kim thân giảm sát thương nhận), Tâm Viên Ý Mã (khống chế; phần "nhại" chỉ ở lore, KHÔNG sao chép đòn), Yêu Huyết Tái Sinh (hồi máu cắt được, #1606);
    // từ 50 % gọi một Thính Kinh Bạch Viên, từ 25 % cuồng nộ.
    kind: "thinh_phap_vien_vuong",
    maxAdds: 1,
    abilities: [
      {
        id: "phuc_ma",
        name: "Kim Cương Phục Ma",
        shape: { t: "charge", len: 420, w: 90 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 9500,
        weight: 3,
        dmgMult: 3.8,
        element: "kim",
        cond: { minDist: 140 },
      },
      {
        id: "kim_than",
        name: "Kim Cương hộ thể",
        shape: { t: "buff", dmgTakenMult: 0.8, ms: 9000 },
        telegraphMs: 0,
        recoverMs: 600,
        cooldownMs: 18000,
        weight: 1,
        dmgMult: 0,
      },
      {
        id: "tam_vien",
        name: "Tâm Viên Ý Mã",
        shape: { t: "ring", r0: 70, r: 250 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 14000,
        weight: 2,
        dmgMult: 2.8,
        element: "kim",
        effect: { status: "stun", ms: 600, ratio: 0, chance: 1 },
      },
      {
        id: "phach_chuong",
        name: "Vượn chưởng",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1000,
        recoverMs: 800,
        cooldownMs: 7000,
        weight: 3,
        dmgMult: 3.5,
        element: "kim",
        cond: { maxDist: 190 },
      },
      {
        id: "tai_sinh",
        name: "Yêu Huyết Tái Sinh",
        shape: { t: "heal", pct: 0.05, interruptPct: 0.03 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 30000,
        weight: 2,
        dmgMult: 0,
      },
      {
        id: "goi_con",
        name: "Gọi con",
        shape: { t: "summon", kind: "thinh_kinh_bach_vien", count: 1 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 25000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1.2,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["phuc_ma", "kim_than", "tam_vien", "phach_chuong", "tai_sinh"],
      },
      {
        id: "goi_con",
        fromHp: 0.5,
        speedMult: 1.05,
        atkMult: 1.32,
        cdMult: 0.9,
        castGapMs: 1400,
        abilities: ["phuc_ma", "kim_than", "tam_vien", "phach_chuong", "tai_sinh", "goi_con"],
        onEnter: [{ t: "summon", kind: "thinh_kinh_bach_vien", count: 1 }],
      },
      {
        id: "cuong_no",
        fromHp: 0.25,
        speedMult: 1.1,
        atkMult: 1.5,
        cdMult: 0.8,
        castGapMs: 1300,
        abilities: ["phuc_ma", "kim_than", "tam_vien", "phach_chuong", "tai_sinh", "goi_con"],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    // BẠCH SÁT HỔ VƯƠNG (Liệt Hổ Hoang, trùm chương, lát Hổ-A2; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 10.3). Chiêu MƯỢN hình có sẵn; số khởi đầu neo Thiên Lang Vương, đo bằng `server/src/balance/trum.ts`. CHƯA SINH.
    kind: "bach_sat_ho_vuong",
    maxAdds: 2,
    abilities: [
      {
        id: "phac_sat",
        name: "Mãnh Hổ Phác Sát",
        shape: { t: "charge", len: 400, w: 90 },
        telegraphMs: 900,
        recoverMs: 900,
        cooldownMs: 9500,
        weight: 2,
        dmgMult: 3.6,
        element: "kim",
        cond: { minDist: 130 },
      },
      {
        id: "liet_sat",
        name: "Bạch Hổ Liệt Sát",
        shape: { t: "ring", r0: 70, r: 240 },
        telegraphMs: 1200,
        recoverMs: 900,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 3.2,
        element: "kim",
        effect: { status: "bleed", ms: 4000, ratio: 0.06, chance: 0.6 },
      },
      {
        id: "ho_khieu",
        name: "Hổ Khiếu Sơn Lâm",
        shape: { t: "cone", r: 160, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1100,
        recoverMs: 800,
        cooldownMs: 7500,
        weight: 3,
        dmgMult: 3.4,
        element: "phong",
        effect: { status: "stun", ms: 600, ratio: 0, chance: 1 },
        cond: { maxDist: 190 },
      },
      {
        id: "ho_uy",
        name: "Hổ uy trấn sơn",
        shape: { t: "buff", dmgTakenMult: 0.7, ms: 5000 },
        telegraphMs: 0,
        recoverMs: 600,
        cooldownMs: 20000,
        weight: 1,
        dmgMult: 0,
      },
      {
        id: "yeu_huyet_tai_sinh",
        name: "Yêu huyết tái sinh",
        shape: { t: "heal", pct: 0.06, interruptPct: 0.04 },
        telegraphMs: 3000,
        recoverMs: 800,
        cooldownMs: 30000,
        weight: 2,
        dmgMult: 0,
      },
      {
        id: "goi_bay_ho",
        name: "Gọi bầy Bạch Ngạch",
        shape: { t: "summon", kind: "bach_ngach_ho", count: 2 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 25000,
        weight: 1,
        dmgMult: 0,
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1500,
        abilities: ["phac_sat", "liet_sat", "ho_khieu", "ho_uy", "yeu_huyet_tai_sinh"],
      },
      // Từ 50 %: Bạch Hổ Huyết Phách, công +25 % (giai đoạn chứ không phải `enrage`)
      {
        id: "huyet_phach",
        fromHp: 0.5,
        speedMult: 1.05,
        atkMult: 1.25,
        cdMult: 0.9,
        castGapMs: 1300,
        abilities: ["phac_sat", "liet_sat", "ho_khieu", "ho_uy", "yeu_huyet_tai_sinh"],
      },
      {
        id: "goi_bay",
        fromHp: 0.25,
        speedMult: 1.1,
        atkMult: 1.25,
        cdMult: 0.85,
        castGapMs: 1200,
        abilities: [
          "phac_sat",
          "liet_sat",
          "ho_khieu",
          "ho_uy",
          "yeu_huyet_tai_sinh",
          "goi_bay_ho",
        ],
        onEnter: [{ t: "summon", kind: "bach_ngach_ho", count: 2 }],
      },
    ],
    enrage: { afterMs: 300_000, atkMult: 1.5, speedMult: 1.2, cdMult: 0.7 },
  },
  {
    kind: "ngu_nhan_thong_linh",
    maxAdds: 0,
    abilities: [
      {
        id: "manh_phac",
        name: "Mãnh Phác",
        shape: { t: "charge", len: 360, w: 90 },
        telegraphMs: 1000,
        recoverMs: 900,
        cooldownMs: 9000,
        weight: 2,
        dmgMult: 4.5,
        element: "thuy",
        cond: { minDist: 120 },
      },
      {
        id: "yeu_hong",
        name: "Yêu Hống",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1300,
        recoverMs: 800,
        cooldownMs: 11000,
        weight: 2,
        dmgMult: 3.6,
        element: "thuy",
        cond: { maxDist: 170 },
      },
      {
        id: "cam_neo",
        name: "Cắm Neo Dậy Sóng",
        shape: { t: "circleAt", at: "self", r: 110 },
        telegraphMs: 1400,
        recoverMs: 900,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 4.2,
        element: "kim",
        cond: { maxDist: 170 },
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["manh_phac", "yeu_hong", "cam_neo"],
      },
      {
        id: "nua_sau",
        fromHp: 0.5,
        speedMult: 1.1,
        atkMult: 1,
        cdMult: 0.85,
        castGapMs: 1300,
        abilities: ["manh_phac", "yeu_hong", "cam_neo"],
      },
    ],
  },
  {
    kind: "tran_uyen_giao",
    maxAdds: 0,
    abilities: [
      {
        id: "tho_tuc",
        name: "Hàn Giao Thổ Tức",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 4,
        element: "thuy",
        cond: { maxDist: 170 },
      },
      {
        id: "han_trieu",
        name: "Hàn Triều Phúc Hải",
        shape: { t: "line", len: 460, w: 110 },
        telegraphMs: 1100,
        recoverMs: 800,
        cooldownMs: 11000,
        weight: 2,
        dmgMult: 4.5,
        element: "thuy",
      },
      {
        id: "long_ngam",
        name: "Giao Long Ngâm",
        shape: { t: "circleAt", at: "self", r: 100 },
        telegraphMs: 1300,
        recoverMs: 900,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 1.2,
        element: "thuy",
        cond: { maxDist: 170 },
      },
      {
        id: "nhat_van",
        name: "Nhất Vấn Thành Băng",
        shape: { t: "ring", r0: 60, r: 200 },
        telegraphMs: 1800,
        recoverMs: 900,
        cooldownMs: 16000,
        weight: 1,
        dmgMult: 4.2,
        element: "thuy",
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["tho_tuc", "han_trieu", "long_ngam", "nhat_van"],
      },
      {
        id: "nua_sau",
        fromHp: 0.5,
        speedMult: 1.1,
        atkMult: 1,
        cdMult: 0.85,
        castGapMs: 1300,
        abilities: ["tho_tuc", "han_trieu", "long_ngam", "nhat_van"],
      },
    ],
  },
  {
    kind: "hai_ca_ngu_co",
    maxAdds: 0,
    abilities: [
      {
        id: "me_hon",
        name: "Hải Ca Mê Hồn",
        shape: { t: "cone", r: 180, arc: Math.PI / 2 },
        telegraphMs: 1400,
        recoverMs: 900,
        cooldownMs: 12000,
        weight: 2,
        dmgMult: 4.5,
        element: "thuy",
      },
      {
        id: "tho_tuc",
        name: "Hàn Giao Thổ Tức",
        shape: { t: "line", len: 380, w: 70 },
        telegraphMs: 1000,
        recoverMs: 700,
        cooldownMs: 8000,
        weight: 3,
        dmgMult: 2.2,
        element: "thuy",
      },
      {
        id: "dam_sen",
        name: "Đầm Sen Lạnh",
        shape: { t: "pool", r: 80, ttlMs: 6000, tickMs: 1000 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 0.6,
        element: "thuy",
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["me_hon", "tho_tuc", "dam_sen"],
      },
      {
        id: "nua_sau",
        fromHp: 0.5,
        speedMult: 1.1,
        atkMult: 1,
        cdMult: 0.85,
        castGapMs: 1300,
        abilities: ["me_hon", "tho_tuc", "dam_sen"],
      },
    ],
  },
  {
    kind: "phuc_hai_giao",
    maxAdds: 0,
    abilities: [
      {
        id: "han_trieu",
        name: "Hàn Triều Phúc Hải",
        shape: { t: "line", len: 500, w: 120 },
        telegraphMs: 1100,
        recoverMs: 800,
        cooldownMs: 10000,
        weight: 3,
        dmgMult: 4.5,
        element: "thuy",
      },
      {
        id: "long_tuc",
        name: "Long Tức Phúc Hải",
        shape: { t: "ring", r0: 70, r: 240 },
        telegraphMs: 2000,
        recoverMs: 900,
        cooldownMs: 15000,
        weight: 2,
        dmgMult: 3.8,
        element: "thuy",
      },
      {
        id: "long_ngam",
        name: "Giao Long Ngâm",
        shape: { t: "circleAt", at: "self", r: 100 },
        telegraphMs: 1300,
        recoverMs: 900,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 1.2,
        element: "thuy",
        cond: { maxDist: 170 },
      },
      {
        id: "co_lan",
        name: "Cổ Lân Hộ Thể",
        shape: { t: "buff", dmgTakenMult: 0.6, ms: 4000 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 22000,
        weight: 1,
        dmgMult: 0,
        element: "thuy",
      },
      {
        id: "bang_lan",
        name: "Băng Lân Phong Hải",
        shape: { t: "circleAt", at: "self", r: 180 },
        telegraphMs: 1800,
        recoverMs: 1000,
        cooldownMs: 18000,
        weight: 1,
        dmgMult: 4.2,
        element: "thuy",
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["han_trieu", "long_tuc", "long_ngam", "co_lan", "bang_lan"],
      },
      {
        id: "nua_sau",
        fromHp: 0.5,
        speedMult: 1.1,
        atkMult: 1,
        cdMult: 0.85,
        castGapMs: 1300,
        abilities: ["han_trieu", "long_tuc", "long_ngam", "co_lan", "bang_lan"],
      },
    ],
  },
  {
    kind: "giao_thu_mo",
    maxAdds: 0,
    abilities: [
      {
        id: "huc_mo",
        name: "Húc Mộ",
        shape: { t: "charge", len: 340, w: 100 },
        telegraphMs: 1100,
        recoverMs: 900,
        cooldownMs: 9000,
        weight: 2,
        dmgMult: 4.5,
        element: "thuy",
        cond: { minDist: 120 },
      },
      {
        id: "tho_tuc",
        name: "Hàn Giao Thổ Tức",
        shape: { t: "cone", r: 150, arc: (2 * Math.PI) / 3 },
        telegraphMs: 1200,
        recoverMs: 800,
        cooldownMs: 9000,
        weight: 3,
        dmgMult: 4,
        element: "thuy",
        cond: { maxDist: 170 },
      },
      {
        id: "long_ngam",
        name: "Giao Long Ngâm",
        shape: { t: "circleAt", at: "self", r: 100 },
        telegraphMs: 1300,
        recoverMs: 900,
        cooldownMs: 13000,
        weight: 2,
        dmgMult: 1.2,
        element: "thuy",
        cond: { maxDist: 170 },
      },
      {
        id: "long_cot",
        name: "Long Cốt Hộ Mộ",
        shape: { t: "buff", dmgTakenMult: 0.6, ms: 4000 },
        telegraphMs: 800,
        recoverMs: 600,
        cooldownMs: 22000,
        weight: 1,
        dmgMult: 0,
        element: "thuy",
      },
    ],
    phases: [
      {
        id: "dau",
        fromHp: 1,
        speedMult: 1,
        atkMult: 1,
        cdMult: 1,
        castGapMs: 1600,
        abilities: ["huc_mo", "tho_tuc", "long_ngam", "long_cot"],
      },
      {
        id: "nua_sau",
        fromHp: 0.5,
        speedMult: 1.1,
        atkMult: 1,
        cdMult: 0.85,
        castGapMs: 1300,
        abilities: ["huc_mo", "tho_tuc", "long_ngam", "long_cot"],
      },
    ],
  },
];

export const BOSS_BY_KIND: Readonly<Record<string, BossDef>> = Object.fromEntries(
  BOSSES.map((b) => [b.kind, b]),
);

/** Định nghĩa trùm của `kind` (tra bằng `hasOwnProperty`, không bằng `[]`); `undefined` nếu không có. */
export function bossDefOf(kind: unknown): BossDef | undefined {
  return typeof kind === "string" && Object.prototype.hasOwnProperty.call(BOSS_BY_KIND, kind)
    ? BOSS_BY_KIND[kind]
    : undefined;
}

// ---------- Kiểm dữ liệu (D / E / F dùng; test của `shared/` gọi với `BOSSES`) ----------

const ID_RE = /^[a-z0-9_]+$/;
const pos = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;

function shapeProblems(s: BossShape): string[] {
  const bad: string[] = [];
  switch (s.t) {
    case "circleAt":
      if (!pos(s.r)) bad.push("bán kính r");
      break;
    case "ring":
      if (!pos(s.r) || !(typeof s.r0 === "number" && s.r0 >= 0 && s.r0 < s.r))
        bad.push("vành khuyên r0 < r");
      break;
    case "cone":
      if (!pos(s.r) || !pos(s.arc) || s.arc > 2 * Math.PI) bad.push("nón r / arc");
      break;
    case "line":
    case "charge":
      if (!pos(s.len) || !pos(s.w)) bad.push("len / w");
      break;
    case "rain":
      if (
        !pos(s.r) ||
        !Number.isInteger(s.count) ||
        s.count < 1 ||
        s.count > 12 ||
        !pos(s.spreadPx) ||
        !pos(s.gapMs)
      )
        bad.push("mưa r / count (1-12) / spreadPx / gapMs");
      break;
    case "pull":
      if (!pos(s.r) || !pos(s.pullPx) || !pos(s.blastR)) bad.push("kéo r / pullPx / blastR");
      break;
    case "pool":
      if (!pos(s.r) || !pos(s.ttlMs) || !pos(s.tickMs)) bad.push("vũng r / ttlMs / tickMs");
      break;
    case "blink":
      if (!pos(s.landR)) bad.push("landR");
      break;
    case "summon":
      if (
        !Number.isInteger(s.count) ||
        s.count < 1 ||
        s.count > BOSS_ADDS_CAP ||
        !Object.prototype.hasOwnProperty.call(MONSTER_BY_ID, s.kind)
      )
        bad.push(
          `triệu hồi quái ${String(s.kind)} không có thật hoặc số lượng ngoài 1-${BOSS_ADDS_CAP}`,
        );
      break;
    case "buff":
      if (
        !(typeof s.dmgTakenMult === "number" && s.dmgTakenMult > 0 && s.dmgTakenMult <= 1) ||
        !pos(s.ms) ||
        s.ms > BOSS_ARMOR_MAX_MS
      )
        bad.push("giáp dmgTakenMult (0,1] / ms (<= BOSS_ARMOR_MAX_MS)");
      break;
    case "heal":
      if (!pos(s.pct) || s.pct > BOSS_HEAL_MAX_PCT)
        bad.push(`hồi máu pct (0, ${BOSS_HEAL_MAX_PCT}] khí huyết tối đa`);
      else if (
        !pos(s.interruptPct) ||
        s.interruptPct < BOSS_HEAL_INTERRUPT_MIN_PCT ||
        s.interruptPct > s.pct
      )
        bad.push(`hồi máu interruptPct [${BOSS_HEAL_INTERRUPT_MIN_PCT}, pct]`);
      break;
  }
  return bad;
}

// ---------- Né được bằng di chuyển ----------

/**
 * Quãng đường (px) XẤU NHẤT một người đứng yên phải đi để ra khỏi vùng trúng của `shape`: từ điểm "sâu nhất" trong vùng (tâm vòng tròn, giữa bề rộng vành khuyên / đường
 * lao, trục nón ở chỗ cách đều mép) tới chỗ an toàn gần nhất. `reach` là mức nới của bộ thực thi (`PLAYER_RADIUS` - `BOSS_HIT_GRACE_PX`: tâm người chơi cách mép vùng <= `reach`
 * vẫn trúng) nên người đó phải ra xa thêm chừng ấy. `null` cho hình KHÔNG sát thương (`summon`, `buff`, `heal`) hoặc số liệu hình không hợp lệ.
 *  - `circleAt`, `pool`, `rain` (mỗi vòng), `blink` (`landR`): `r` + `reach`;
 *  - `ring`: nếu lỗ giữa đủ chứa thân người (`r0` - `reach` >= `PLAYER_RADIUS`) thì chui vào lỗ hoặc ra ngoài, gần hơn: nửa bề rộng vành + `reach`; lỗ nhỏ hơn coi như vòng đặc;
 *  - `cone`: bán kính đường tròn lớn nhất nằm trong hình quạt (nửa góc mở <= 90 độ: `r` sin / (1 + sin); tới 270 độ: `r` / 2; QUÁ 270 độ coi như cả vòng: `r`) + `reach`. Quá 270 độ khoảng khuyết phía sau bị mức nới `reach` bít dần nên thoát thật xa hơn `r` / 2 (đo trên `bossInZone`, r 150: 300 độ 80 px, 340 độ 85, 350 độ 93, 355 độ 110, 359 độ 153; #935);
 *  - `line`, `charge`: bước ngang ra khỏi đường: nửa bề rộng `w` + `reach`;
 *  - `pull`: phải đứng ngoài tầm nổ SAU khi bị kéo: `max(blastR, min(r, blastR + pullPx))` + `reach`.
 */
export function bossEscapePx(
  shape: BossShape,
  reach: number = PLAYER_RADIUS - BOSS_HIT_GRACE_PX,
): number | null {
  if (shapeProblems(shape).length > 0) return null;
  switch (shape.t) {
    case "circleAt":
    case "pool":
    case "rain":
      return shape.r + reach;
    case "blink":
      return shape.landR + reach;
    case "ring":
      return shape.r0 - reach >= PLAYER_RADIUS ? (shape.r - shape.r0) / 2 + reach : shape.r + reach;
    case "cone": {
      if (shape.arc > 1.5 * Math.PI) return shape.r + reach; // quá 270 độ: coi như cả vòng (cận trên an toàn, xem chú thích trên)
      const half = shape.arc / 2;
      if (half >= Math.PI / 2) return shape.r / 2 + reach;
      const s = Math.sin(half);
      return (shape.r * s) / (1 + s) + reach;
    }
    case "line":
    case "charge":
      return shape.w / 2 + reach;
    case "pull":
      return Math.max(shape.blastR, Math.min(shape.r, shape.blastR + shape.pullPx)) + reach;
    case "summon":
    case "buff":
    case "heal":
      return null;
  }
}

/** Thời gian (ms) tối thiểu một người đi xa `px` ở tốc độ chậm nhất mà vẫn kịp ra khỏi vùng: phản xạ `BOSS_REACT_MS` + `px` / `BOSS_ESCAPE_SPEED`. */
export function bossEscapeMs(px: number): number {
  return BOSS_REACT_MS + (1000 * px) / BOSS_ESCAPE_SPEED;
}

/**
 * Kiểm bảng trùm: trả danh sách lỗi (rỗng = sạch). Luật công bằng (mục 2 `THIET_KE_TRUM.md`): mọi chiêu có sát thương báo trước >= `BOSS_MIN_TELEGRAPH_MS` VÀ đủ để người đứng yên ở chỗ xấu nhất ra khỏi vùng (`bossEscapePx`, `bossEscapeMs`); nghỉ giữa các lần vận
 * >= `BOSS_MIN_CAST_GAP_MS`; `cooldownMs` >= `telegraphMs` + `recoverMs`. Còn: `kind` có thật và là trùm; id đúng dạng và không trùng; giai đoạn đầu `fromHp` = 1, các giai đoạn sau giảm
 * nghiêm ngặt trong (0, 1); chiêu của giai đoạn có thật; trọng số > 0; hệ số > 0; tổng triệu hồi một lần <= `maxAdds` <= `BOSS_ADDS_CAP`; cuồng nộ hợp lệ.
 */
export function bossViolations(defs: readonly BossDef[] = BOSSES): string[] {
  const bad: string[] = [];
  const kinds = new Set<string>();
  for (const d of defs) {
    const k = String(d.kind);
    if (kinds.has(k)) bad.push(`${k}: trùm trùng`);
    kinds.add(k);
    const mk = Object.prototype.hasOwnProperty.call(MONSTER_BY_ID, k)
      ? MONSTER_BY_ID[k]
      : undefined;
    if (!mk) bad.push(`${k}: không có loài quái này`);
    else if (!mk.boss) bad.push(`${k}: loài quái không phải trùm (boss: true)`);
    if (!Number.isInteger(d.maxAdds) || d.maxAdds < 0 || d.maxAdds > BOSS_ADDS_CAP)
      bad.push(`${k}: maxAdds ngoài 0-${BOSS_ADDS_CAP}`);
    const ids = new Set<string>();
    for (const a of d.abilities) {
      const w = `${k}.${a.id}`;
      if (!ID_RE.test(a.id)) bad.push(`${w}: id chiêu sai dạng`);
      if (ids.has(a.id)) bad.push(`${w}: trùng id chiêu`);
      ids.add(a.id);
      if (!a.name.trim()) bad.push(`${w}: thiếu tên`);
      for (const p of shapeProblems(a.shape)) bad.push(`${w}: ${p}`);
      if (!(typeof a.telegraphMs === "number" && a.telegraphMs >= 0))
        bad.push(`${w}: telegraphMs không hợp lệ`);
      else if (bossShapeDamages(a.shape) && a.telegraphMs < BOSS_MIN_TELEGRAPH_MS)
        bad.push(
          `${w}: báo trước ${a.telegraphMs} ms < ${BOSS_MIN_TELEGRAPH_MS} ms (đòn có sát thương phải báo trước)`,
        );
      else if (bossShapeDamages(a.shape)) {
        // Né được bằng di chuyển (mục 2 `THIET_KE_TRUM.md`): người đứng yên ở chỗ xấu nhất trong vùng vẫn ra kịp trước khi đáp đòn
        const px = bossEscapePx(a.shape);
        if (px !== null && bossEscapeMs(px) > a.telegraphMs)
          bad.push(
            `${w}: không né kịp: cần ${Math.ceil(bossEscapeMs(px))} ms (phản xạ ${BOSS_REACT_MS} + đi ${Math.ceil(px)} px ở ${BOSS_ESCAPE_SPEED} px/giây) > báo trước ${a.telegraphMs} ms; giảm vùng hoặc tăng báo trước`,
          );
      }
      if (!(typeof a.recoverMs === "number" && a.recoverMs >= 0))
        bad.push(`${w}: recoverMs không hợp lệ`);
      if (!(typeof a.cooldownMs === "number") || a.cooldownMs < a.telegraphMs + a.recoverMs)
        bad.push(`${w}: cooldownMs < telegraphMs + recoverMs`);
      if (!pos(a.weight)) bad.push(`${w}: weight phải > 0`);
      if (!(typeof a.dmgMult === "number" && a.dmgMult >= 0))
        bad.push(`${w}: dmgMult không hợp lệ`);
      else if (bossShapeDamages(a.shape) && a.dmgMult <= 0)
        bad.push(`${w}: chiêu sát thương cần dmgMult > 0`);
      if (a.effect && !Object.prototype.hasOwnProperty.call(STATUS_BY_ID, a.effect.status))
        bad.push(`${w}: trạng thái ${a.effect.status} không có thật`);
      if (a.shape.t === "heal") {
        // Chiêu hồi máu (#1606): vận công đủ dài để đội kịp cắt, nghỉ đủ lâu giữa hai lần hồi, và không sát thương
        if (!(a.telegraphMs >= BOSS_HEAL_MIN_CHANNEL_MS))
          bad.push(
            `${w}: hồi máu vận công ${a.telegraphMs} ms < ${BOSS_HEAL_MIN_CHANNEL_MS} ms (đội phải kịp cắt)`,
          );
        if (!(a.cooldownMs >= BOSS_HEAL_MIN_COOLDOWN_MS))
          bad.push(`${w}: hồi máu nghỉ ${a.cooldownMs} ms < ${BOSS_HEAL_MIN_COOLDOWN_MS} ms`);
        if (a.dmgMult !== 0) bad.push(`${w}: hồi máu không sát thương, dmgMult phải = 0`);
        if (a.effect) bad.push(`${w}: hồi máu không gắn trạng thái`);
      }
    }
    if (d.abilities.filter((a) => a.shape.t === "heal").length > 1)
      bad.push(`${k}: tối đa MỘT chiêu hồi máu`);
    if (d.phases.length < 1) bad.push(`${k}: thiếu giai đoạn`);
    let prev = 2;
    d.phases.forEach((ph, i) => {
      const w = `${k}.${ph.id}`;
      if (!ID_RE.test(ph.id)) bad.push(`${w}: id giai đoạn sai dạng`);
      if (i === 0 && ph.fromHp !== 1) bad.push(`${w}: giai đoạn đầu phải có fromHp = 1`);
      if (i > 0 && !(ph.fromHp > 0 && ph.fromHp < 1 && ph.fromHp < prev))
        bad.push(`${w}: fromHp phải giảm nghiêm ngặt trong (0, 1)`);
      prev = ph.fromHp;
      for (const x of [ph.speedMult, ph.atkMult, ph.cdMult])
        if (!pos(x)) bad.push(`${w}: hệ số tốc độ / sát thương / hồi chiêu phải > 0`);
      if (!(typeof ph.castGapMs === "number" && ph.castGapMs >= BOSS_MIN_CAST_GAP_MS))
        bad.push(`${w}: castGapMs < ${BOSS_MIN_CAST_GAP_MS}`);
      if (ph.abilities.length < 1) bad.push(`${w}: không có chiêu nào`);
      for (const id of ph.abilities)
        if (!ids.has(id)) bad.push(`${w}: chiêu ${id} không có trong bảng chiêu`);
      let adds = 0;
      for (const act of ph.onEnter ?? []) {
        for (const p of shapeProblems(act)) bad.push(`${w}.onEnter: ${p}`);
        if (act.t !== "summon" && act.t !== "buff")
          bad.push(
            `${w}.onEnter: chỉ triệu hồi / giáp, không phải ${String((act as { t?: unknown }).t)}`,
          );
        if (act.t === "summon") adds += act.count;
      }
      // Giai đoạn có chiêu hồi máu phải còn ít nhất một chiêu SÁT THƯƠNG (không để trùm chỉ đứng hồi)
      const inPhase = d.abilities.filter((a) => ph.abilities.includes(a.id));
      if (
        inPhase.some((a) => a.shape.t === "heal") &&
        !inPhase.some((a) => bossShapeDamages(a.shape))
      )
        bad.push(`${w}: có chiêu hồi máu mà không có chiêu sát thương nào`);
      if (adds > d.maxAdds) bad.push(`${w}: onEnter triệu hồi ${adds} > maxAdds ${d.maxAdds}`);
    });
    for (const a of d.abilities)
      if (a.shape.t === "summon" && a.shape.count > d.maxAdds)
        bad.push(`${k}.${a.id}: triệu hồi ${a.shape.count} > maxAdds ${d.maxAdds}`);
    if (d.enrage) {
      const e = d.enrage;
      if (!pos(e.afterMs)) bad.push(`${k}: enrage.afterMs phải > 0`);
      for (const x of [e.atkMult, e.speedMult, e.cdMult])
        if (!pos(x)) bad.push(`${k}: hệ số cuồng nộ phải > 0`);
    }
  }
  return bad;
}
