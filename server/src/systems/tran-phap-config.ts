import type { TranPhapDef } from "@tien-gioi/shared";
import type { TranPhapRuntime } from "./tran-phap";

// Cờ trận pháp (mục 121 B5): `TRAN_PHAP=on` để bật, mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function tranPhapOn(env: NodeJS.ProcessEnv): boolean {
  return ["on", "1", "true", "yes"].includes((env.TRAN_PHAP ?? "").trim().toLowerCase());
}

/** Bảng trận rỗng thì coi như tắt. */
export function tranPhapRuntimeOf(
  env: NodeJS.ProcessEnv,
  table: readonly TranPhapDef[],
): TranPhapRuntime | undefined {
  if (!tranPhapOn(env) || table.length === 0) return undefined;
  return { table, zones: new Map() };
}
