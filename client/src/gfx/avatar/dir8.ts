/**
 * Chọn hướng nhìn TÁM PHÍA theo véc-tơ đi (QUYET_DINH_M3 mục 108 điểm 4; mẫu NV-23..26, #2995): phần THUẦN (không Phaser, không DOM), CHƯA nối vào cảnh.
 * Máy chủ không đổi luật: hướng nhìn vẫn chỉ là chuyện hiển thị, client suy từ góc `angle` (radian, 0 = sang phải, +π/2 = xuống: trục y hướng xuống như Phaser).
 *
 *  - Tám hướng cách nhau 45°; mỗi hướng chiếm ±22,5° quanh tâm. Gần ranh giới thì có TRỄ (`DIR8_HYSTERESIS_DEG`): đang nhìn hướng cũ thì chỉ đổi khi góc lệch khỏi tâm hướng cũ quá
 *    22,5° + trễ, để nhân vật đi chéo không nháy qua lại giữa hai hướng mỗi khung.
 *  - Hình ghép chỉ có năm hàng vẽ (`down`, `up`, `right`, `down_right`, `up_right`); ba hướng trái là LẬT NGANG của hướng phải tương ứng (`bakedRowOf8`).
 *  - Chỉ bật khi ĐỦ LỚP: ngoại hình thiếu tờ góc chéo (món chưa có hình chéo) thì `chooseDir` trả đúng hướng bốn phía cũ (`dirFromAngle`), không có trễ, KHÔNG đổi một chút nào so với trước
 *    (người chơi không bao giờ mất hình nhân vật vì thiếu góc chéo).
 */

/** Bốn hướng cũ (khớp `Dir4` ở `textures.ts`, `PlayerDir`). */
export type Dir4 = "down" | "up" | "left" | "right";

/** Tám hướng, theo thứ tự góc tăng dần từ "sang phải" (chiều kim đồng hồ khi y hướng xuống). */
export const DIR8 = [
  "right",
  "down_right",
  "down",
  "down_left",
  "left",
  "up_left",
  "up",
  "up_right",
] as const;
export type Dir8 = (typeof DIR8)[number];

/** Nửa bề rộng một hướng (độ). */
export const DIR8_HALF_DEG = 22.5;
/** Độ trễ ở ranh giới (độ): đổi hướng khi góc lệch khỏi tâm hướng đang nhìn quá `DIR8_HALF_DEG + DIR8_HYSTERESIS_DEG`. */
export const DIR8_HYSTERESIS_DEG = 6;

export const isDir8 = (v: unknown): v is Dir8 =>
  typeof v === "string" && (DIR8 as readonly string[]).includes(v);

/** Góc (độ) của tâm hướng `d`, trong [0, 360). */
export const dir8CenterDeg = (d: Dir8): number => DIR8.indexOf(d) * 45;

/** Chuẩn hoá góc radian về độ trong [0, 360); NaN / vô hạn -> 0 (sang phải), không ném. */
function degOf(angle: number): number {
  if (!Number.isFinite(angle)) return 0;
  const d = ((angle * 180) / Math.PI) % 360;
  return d < 0 ? d + 360 : d;
}

/** Độ lệch tuyệt đối nhỏ nhất giữa hai góc độ, trong [0, 180]. */
const gapDeg = (a: number, b: number): number => {
  const g = Math.abs(a - b) % 360;
  return g > 180 ? 360 - g : g;
};

/**
 * Hướng tám phía của `angle`. Có `prev` (hướng đang nhìn) thì GIỮ `prev` chừng nào góc còn trong `22,5° + margin` quanh tâm của nó; không có `prev` thì chia đều
 * (ranh giới đúng 22,5° thuộc hướng có góc tâm LỚN hơn: quy ước ổn định, test canh).
 */
export function dir8FromAngle(angle: number, prev?: Dir8, margin = DIR8_HYSTERESIS_DEG): Dir8 {
  const deg = degOf(angle);
  if (
    prev !== undefined &&
    isDir8(prev) &&
    gapDeg(deg, dir8CenterDeg(prev)) <= DIR8_HALF_DEG + Math.max(0, margin)
  )
    return prev;
  return DIR8[Math.floor((deg + DIR8_HALF_DEG) / 45) % 8]!;
}

/**
 * Cách cũ (bốn phía), chép NGUYÊN công thức của `dirFromAngle` ở `textures.ts` (không import Phaser): `Angle.Wrap` vào [-π, π) rồi `RadToDeg` (= nhân `180 / π`, CÙNG thứ tự phép tính để đường chéo
 * đúng 45° rơi cùng phía); đường chéo thuộc hướng NGANG. `dir8.test.ts` canh khớp công thức Phaser trên lưới góc dày + chuỗi ngưỡng của `textures.ts`.
 */
export function dir4FromAngle(angle: number): Dir4 {
  const a = Number.isFinite(angle) ? angle : 0;
  const range = Math.PI * 2;
  const wrapped = -Math.PI + ((((a + Math.PI) % range) + range) % range);
  const deg = wrapped * (180 / Math.PI);
  if (deg >= -45 && deg <= 45) return "right";
  if (deg > 45 && deg < 135) return "down";
  if (deg >= 135 || deg <= -135) return "left";
  return "up";
}

/** Hướng sẽ dùng: đủ lớp góc chéo (`diagonals`) thì tám phía có trễ, thiếu thì bốn phía CŨ y nguyên. `prev` chỉ để tính trễ ở chế độ tám phía. */
export function chooseDir(angle: number, diagonals: boolean, prev?: Dir8): Dir8 | Dir4 {
  return diagonals ? dir8FromAngle(angle, prev) : dir4FromAngle(angle);
}

/** Năm hàng thật sự có hình trong tờ lớp ở chế độ tám phía. */
export type BakedRow8 = "down" | "up" | "right" | "down_right" | "up_right";

/** Hàng hình dùng cho hướng `d` và có lật ngang không (hướng trái = lật phải). Hướng bốn phía cũ cũng nhận (`Dir4` là tập con của `Dir8`). */
export function bakedRowOf8(d: Dir8 | Dir4): { row: BakedRow8; flip: boolean } {
  switch (d) {
    case "down":
    case "up":
    case "right":
    case "down_right":
    case "up_right":
      return { row: d, flip: false };
    case "left":
      return { row: "right", flip: true };
    case "down_left":
      return { row: "down_right", flip: true };
    case "up_left":
      return { row: "up_right", flip: true };
    default:
      // giá trị lạ (dữ liệu từ ngoài): giữ nguyên làm tên hàng, không lật; bảng neo không có hàng này nên người gọi nhận "không có hình" (không ném)
      return { row: d as BakedRow8, flip: false };
  }
}

/** Hướng chéo (cần hàng `down_right` / `up_right` của gói tám phía)? Bốn hướng cũ và giá trị lạ: không. */
export const isDiagonal8 = (d: unknown): d is "down_right" | "down_left" | "up_right" | "up_left" =>
  d === "down_right" || d === "down_left" || d === "up_right" || d === "up_left";

/**
 * Lùi hướng chéo về bốn phía KHI gói không có hàng chéo (chỉ là chốt chặn phòng thủ của `AvatarSystem.frame`; đường chính của cảnh dùng thẳng `dir4` qua `avatarDirFor`): chéo -> hướng NGANG cùng phía,
 * hướng khác giữ nguyên. Không đảm bảo trùng `dir4FromAngle` của góc gốc (nửa vùng chéo của nó thuộc hướng dọc).
 */
export function dir4Of8(d: Dir8 | Dir4): Dir4 {
  switch (d) {
    case "down_right":
    case "up_right":
      return "right";
    case "down_left":
    case "up_left":
      return "left";
    default:
      return d as Dir4; // down / up / left / right (và giá trị lạ: giữ nguyên, bảng neo không có hàng này thì không có hình)
  }
}

/**
 * Hướng đưa cho hình ghép theo lớp (`AvatarSystem.frame`) ở MỘT khung. Gói có hàng chéo (`diagonals`) thì chọn tám phía có trễ (`dir8FromAngle`, `prev` = hướng tám phía lần trước)
 * cho mọi trạng thái KHÔNG phải đòn; đòn (`slash` / `cast_*`) giữ bốn phía `dir4` của cảnh vì vệt chiêu chéo (`vet`) chưa nối. Không có hàng chéo thì trả đúng `dir4` như trước
 * (`dir8` không đổi, `undefined`). Luôn trả `dir8` mới khi có hàng chéo (kể cả lúc đang đánh) để độ trễ không mất.
 */
export function avatarDirFor(
  angle: number,
  dir4: Dir4,
  attacking: boolean,
  diagonals: boolean,
  prev?: Dir8,
): { dir: Dir8 | Dir4; dir8: Dir8 | undefined } {
  if (!diagonals) return { dir: dir4, dir8: undefined };
  const d8 = dir8FromAngle(angle, prev);
  return { dir: attacking ? dir4 : d8, dir8: d8 };
}
