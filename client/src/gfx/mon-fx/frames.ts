/**
 * Phần hình đòn quái mà gói cảnh dùng THƯỜNG TRỰC (lớp đạn, lớp chiêu, vệt vẽ bằng nét): khuôn đạn, chọn khung, lật, tầm đánh. Phải nhẹ và KHÔNG nhập `mon-fx-art.ts` / `charge-art.ts`:
 * hai tệp đó cùng kho tờ và lớp vẽ nằm ở chunk tải lười `mon-fx-pack.ts` (#3779), nhập chúng từ đây là kéo cả bảng loài về gói cảnh.
 */
import { MONSTER_BY_ID, PLAYER_RADIUS, SKILLS } from "@tien-gioi/shared";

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
/** Hình một viên đạn: texture của hai pha và khuôn. */
export interface BoltSkin {
  fly: string;
  hit: string;
  art: BoltArt;
}

/** Đạn theo hệ: bay ở 8 khung đầu của tờ `<sheet>` (ô 64x40, tâm đạn (40, 20)), vỡ ở tờ `<sheet>-trung` (mục 144), văng tới theo đà nên quay theo hướng bay. */
export const BOLT_ART: BoltArt = {
  fly: { w: 64, h: 40, ax: 40, ay: 20, count: 8, ms: 60 },
  hit: { w: 48, h: 58, ax: 12, ay: 29, count: 8, ms: 45 },
};
/** Tầm đánh gần của loài, tính tới TÂM người chơi (như `monsters.ts` của máy chủ); loài lạ: `undefined`. */
export function meleeReach(kind: string | undefined): number | undefined {
  if (kind === undefined || !Object.hasOwn(MONSTER_BY_ID, kind)) return undefined;
  return MONSTER_BY_ID[kind]!.attackRange + PLAYER_RADIUS;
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

/** Hình vẽ hướng sang phải; hướng sang trái thì lật dọc để mặt sáng vẫn ở trên. */
export const facesLeft = (angle: number): boolean => Math.cos(angle) < 0;
/** Tỉ lệ dọc của tờ vẽ hướng PHẢI khi xoay theo `rotation`: âm (soi gương qua neo) khi đánh sang trái, không thì đầu thú nằm ngửa. */
export const uprightScale = (rotation: number, scale: number): number =>
  facesLeft(rotation) ? -scale : scale;

/** Số thứ tự trong texture của khung `f`: bậc Thấp lấy khung giữ lại gần nhất không muộn hơn `f`. */
export function picked(f: number, pick: readonly number[] | undefined): number {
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
