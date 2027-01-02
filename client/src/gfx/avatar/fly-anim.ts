// Pha động tác NGỰ KIẾM của một người (mục 138.6, NV-30..36): cất cánh -> bay tới / lơ lửng -> đáp. Thuần, không Phaser: cảnh giữ `FlyAnim` trên thực thể và gọi `stepFlyAnim` mỗi lần cập nhật hoạt ảnh.
// Máy chủ chỉ báo "đang vận cất cánh" cho CHỦ (`FlyNotice`); người khác chỉ thấy `Player.fly` bật, nên họ vào thẳng thế bay, không phát cất cánh muộn khi người đã lướt đi.
import { avatarAnimOf, type AvatarState } from "@tien-gioi/shared";

export interface FlyAnim {
  phase: "len" | "bay" | "xuong";
  /** Hết pha lúc nào (`len`, `xuong`). */
  until: number;
}
/** Hết hình cất cánh mà `Player.fly` chưa tới (mạng chậm): giữ khung cuối thêm chừng này rồi thôi. */
export const FLY_TAKEOFF_GRACE_MS = 800;
const lengthMs = (s: AvatarState): number => {
  const a = avatarAnimOf(s)!;
  return (a.frames * 1000) / a.fps;
};

/** Máy chủ vừa báo `takeoff` cho mình. */
export const newTakeoff = (now: number): FlyAnim => ({
  phase: "len",
  until: now + lengthMs("ngu_cat_canh"),
});

/**
 * Pha kế tiếp. `flying` = `Player.fly`; `moving` = đang đi; `still` = giảm chuyển động: bỏ cất cánh và đáp, chỉ còn thế bay.
 * Đáp xong máy chủ cho đi sau 0,4 giây, hình đáp dài hơn: bước đi là cắt ngay. Trả `undefined` = không bay.
 */
export function stepFlyAnim(
  cur: FlyAnim | undefined,
  flying: boolean,
  moving: boolean,
  still: boolean,
  now: number,
): FlyAnim | undefined {
  if (flying) {
    if (cur?.phase === "bay") return cur;
    return cur?.phase === "len" && now < cur.until && !still ? cur : { phase: "bay", until: 0 };
  }
  if (!cur || still) return undefined;
  if (cur.phase === "bay") return { phase: "xuong", until: now + lengthMs("ngu_dap") };
  const end = cur.until + (cur.phase === "len" ? FLY_TAKEOFF_GRACE_MS : 0);
  return now >= end || (cur.phase === "xuong" && moving) ? undefined : cur;
}

export function flyStateOf(a: FlyAnim, moving: boolean): AvatarState {
  if (a.phase === "len") return "ngu_cat_canh";
  if (a.phase === "xuong") return "ngu_dap";
  return moving ? "ngu_bay" : "ngu_lo_lung";
}
export const isFlyState = (s: string): boolean => s.startsWith("ngu_");
