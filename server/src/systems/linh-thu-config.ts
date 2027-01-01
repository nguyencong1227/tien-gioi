import type { LinhThuDef } from "@tien-gioi/shared";
import { flagMode } from "./flag-mode";
import type { LinhThuRuntime } from "./linh-thu";

// Cờ linh thú (mục 121 B4): `LINH_THU=on` để bật (`gm` = chỉ GM), mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function linhThuOn(env: NodeJS.ProcessEnv): boolean {
  return flagMode(env.LINH_THU) === "on";
}

/** Bảng loài rỗng thì coi như tắt. */
export function linhThuRuntimeOf(
  env: NodeJS.ProcessEnv,
  kinds: readonly LinhThuDef[],
): LinhThuRuntime | undefined {
  const mode = flagMode(env.LINH_THU);
  if (mode === "off" || kinds.length === 0) return undefined;
  return { kinds, now: Date.now, pickupAt: 0, ...(mode === "gm" ? { gmOnly: true } : {}) };
}
