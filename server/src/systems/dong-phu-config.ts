import type { LinhDuocDef } from "@tien-gioi/shared";
import type { DongPhuRuntime } from "./dong-phu";
import { flagMode } from "./flag-mode";

// Cờ động phủ (mục 121 B3): `DONG_PHU=on` để bật (`gm` = chỉ GM), mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function dongPhuOn(env: NodeJS.ProcessEnv): boolean {
  return flagMode(env.DONG_PHU) === "on";
}

/** Bảng linh dược rỗng thì coi như tắt: không để ai trả tiền mở một động phủ không trồng được gì. */
export function dongPhuRuntimeOf(
  env: NodeJS.ProcessEnv,
  herbs: readonly LinhDuocDef[],
): DongPhuRuntime | undefined {
  const mode = flagMode(env.DONG_PHU);
  if (mode === "off" || herbs.length === 0) return undefined;
  return { herbs, now: Date.now, ...(mode === "gm" ? { gmOnly: true } : {}) };
}
