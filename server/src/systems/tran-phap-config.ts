import type { TranPhapDef } from "@tien-gioi/shared";
import { flagMode } from "./flag-mode";
import type { TranPhapRuntime } from "./tran-phap";

// Cờ trận pháp (mục 121 B5): `TRAN_PHAP=on` để bật, `gm` chỉ mở cho tài khoản GM (mục 145), mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function tranPhapOn(env: NodeJS.ProcessEnv): boolean {
  return flagMode(env.TRAN_PHAP) === "on";
}

/** Bảng trận rỗng thì coi như tắt. */
export function tranPhapRuntimeOf(
  env: NodeJS.ProcessEnv,
  table: readonly TranPhapDef[],
): TranPhapRuntime | undefined {
  const mode = flagMode(env.TRAN_PHAP);
  if (mode === "off" || table.length === 0) return undefined;
  return { table, zones: new Map(), ...(mode === "gm" ? { gmOnly: true } : {}) };
}
