// Thọ nguyên — phần HIỂN THỊ của lát 3 (client, #3350): biến tin nhắn riêng `{age, max, stage}` (`LifeInfo`, `shared/src/tho-nguyen`)
// thành chữ hiện ở bảng nhân vật. THUẦN (không DOM, không đồng hồ): ui.ts chỉ việc đổ kết quả vào bảng; test không cần trình duyệt.
// Đợt 1 CHỈ hiện + đo, KHÔNG hậu quả (mục 2.5, `docs/THIET_KE_THO_NGUYEN.md`). Cơ chế gửi tin (lát 2, server) chưa merge → module này
// ĐỘC LẬP với server: nhận `LifeInfo` đã dọn sẵn (test truyền dữ liệu mẫu), KHÔNG phụ thuộc server đang gửi. Cờ off / chưa có tin nhắn
// (`info` = null) thì KHÔNG hiện gì.

import { type LifeInfo } from "@tien-gioi/shared";

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/**
 * Ghi chú mechanic (mục 2.2, issue #3350): tuổi KHÔNG trôi trong trấn / thoát game / rớt mạng; đứng ngoài trấn (kể cả treo máy) thì vẫn già.
 * Hiện dưới bảng tuổi / thọ để người chơi hiểu vì sao tuổi có khi đứng yên.
 */
export const LIFE_NOTE = "Tuổi không trôi trong trấn, đứng ngoài trấn thì vẫn già.";

/**
 * Dọn tin nhắn riêng thô thành `LifeInfo` hợp lệ, hoặc `null` nếu không phải / cờ off (không hiện gì).
 * KHÔNG tin client: `age` phải số hữu hạn; `max` là số hữu hạn HOẶC `null` (Luyện Hư trở lên không chết già → không thọ tối đa);
 * `stage` là số nguyên 0..3. Máy chủ mới / cũ lệch phiên bản vẫn không làm sập giao diện (thiếu trường → `null`, không hiện).
 */
export function sanitizeLifeInfo(raw: unknown): LifeInfo | null {
  if (typeof raw !== "object" || raw === null) return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.age !== "number" || !Number.isFinite(o.age)) return null;
  if (!hasOwn(o, "max")) return null;
  if (!(o.max === null || (typeof o.max === "number" && Number.isFinite(o.max)))) return null;
  if (typeof o.stage !== "number" || !Number.isInteger(o.stage) || o.stage < 0 || o.stage > 3)
    return null;
  return { age: o.age, max: o.max as number | null, stage: o.stage as LifeInfo["stage"] };
}

/**
 * Chữ hiện ở bảng nhân vật từ `LifeInfo` (mục 2.5): dòng tuổi, dòng thọ tối đa (BỎ khi `max` = `null` — Luyện Hư trở lên chỉ hiện tuổi),
 * rồi ghi chú mechanic. `info` = `null` (cờ off / chưa có tin nhắn) → mảng rỗng (không hiện gì).
 */
export function lifeLines(info: LifeInfo | null): string[] {
  if (info === null) return [];
  const lines = [`Tuổi: ${Math.floor(info.age).toLocaleString("vi-VN")}`];
  if (info.max !== null)
    lines.push(`Thọ tối đa: ${Math.floor(info.max).toLocaleString("vi-VN")} tuổi`);
  lines.push(LIFE_NOTE);
  return lines;
}
