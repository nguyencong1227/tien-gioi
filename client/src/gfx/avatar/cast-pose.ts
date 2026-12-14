/**
 * Tư thế niệm chiêu theo hệ chiêu (mục 81, L4 / #2002, `docs/THIET_KE_NGOAI_HINH.md` mục 4.5).
 *
 * Năm tư thế (`thrust` kiếm chỉ / đâm, `sweep` vung ngang, `raise` giơ tay phóng, `slam` dậm đập, `channel` kết ấn / thủ thế) được chọn Ở CLIENT
 * từ `SkillDef.shape` + `element`: KHÔNG đổi `SkillDef` hay `shared/`, nên chiêu mới của D / E tự có tư thế. Chiêu nào cần khác thì thêm
 * một dòng vào `SKILL_POSE_OVERRIDE` (khoá = id chiêu). Hàm THUẦN, test không cần Phaser; tên hoạt ảnh `cast_<tư thế>` do bảng hoạt ảnh
 * (`shared/src/avatar-anim.ts`, L1a) và bộ ghép lớp (L2) lo.
 */
import type { Element, SkillShape } from "@tien-gioi/shared";

export const CAST_POSES = ["thrust", "sweep", "raise", "slam", "channel"] as const;
export type CastPose = (typeof CAST_POSES)[number];

/**
 * Tư thế theo HÌNH chiêu. `Record<SkillShape, ...>` buộc trình biên dịch báo lỗi khi `shared/` thêm hình mới mà bảng này chưa có dòng.
 * (`bolt` là trường hợp riêng, xem `BOLT_RAISE_ELEMENTS`.)
 */
const SHAPE_POSE: Readonly<Record<SkillShape, CastPose>> = {
  cone: "thrust",
  line: "thrust",
  bolt: "thrust",
  fan: "sweep",
  chain: "sweep",
  nova: "raise",
  ground: "slam",
  zone: "slam",
  trap: "slam",
  self: "channel",
  aura: "channel",
  totem: "channel",
  dash: "channel",
};

/** Đạn (`bolt`) của các hệ này được phóng bằng cách GIƠ TAY thay vì đâm tới. */
const BOLT_RAISE_ELEMENTS: ReadonlySet<Element> = new Set<Element>(["hoa", "loi", "thuy", "bang"]);

/** Hình lạ (máy chủ mới hơn client, mục 5.1 "client cũ vẫn chạy"): tư thế mặc định. */
export const DEFAULT_CAST_POSE: CastPose = "thrust";

/** Ghi đè theo id chiêu khi tư thế suy ra không hợp (chưa chiêu nào cần). Giá trị phải thuộc `CAST_POSES` (test canh). */
export const SKILL_POSE_OVERRIDE: Readonly<Record<string, CastPose>> = {};

function own<T>(table: Readonly<Record<string, T>>, key: string): T | undefined {
  // `table["constructor"]` không phải `undefined`: chỉ nhận khoá riêng của bảng
  return Object.prototype.hasOwnProperty.call(table, key) ? table[key] : undefined;
}

/** Tư thế niệm của một chiêu: ghi đè theo id > bolt theo hệ > bảng theo hình > mặc định. `overrides` chỉ để test thay bảng. */
export function castPoseOf(
  skill: { id: string; shape: SkillShape; element: Element },
  overrides: Readonly<Record<string, CastPose>> = SKILL_POSE_OVERRIDE,
): CastPose {
  const forced = own(overrides, skill.id);
  if (forced) return forced;
  if (skill.shape === "bolt" && BOLT_RAISE_ELEMENTS.has(skill.element)) return "raise";
  return own(SHAPE_POSE, skill.shape) ?? DEFAULT_CAST_POSE;
}
