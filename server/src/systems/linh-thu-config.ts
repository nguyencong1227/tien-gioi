import type { LinhThuDef } from "@tien-gioi/shared";
import type { LinhThuRuntime } from "./linh-thu";

// Cờ linh thú (mục 121 B4): `LINH_THU=on` để bật, mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function linhThuOn(env: NodeJS.ProcessEnv): boolean {
  return ["on", "1", "true", "yes"].includes((env.LINH_THU ?? "").trim().toLowerCase());
}

/** Bảng loài rỗng thì coi như tắt. */
export function linhThuRuntimeOf(
  env: NodeJS.ProcessEnv,
  kinds: readonly LinhThuDef[],
): LinhThuRuntime | undefined {
  if (!linhThuOn(env) || kinds.length === 0) return undefined;
  return { kinds, now: Date.now, pickupAt: 0 };
}
