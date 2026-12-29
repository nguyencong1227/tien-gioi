import { KY_NGO_EVENTS } from "@tien-gioi/shared";
import { doatXaOn } from "./doat-xa-config";
import type { KyNgoRuntime } from "./ky-ngo";

// Cờ kỳ ngộ dọc đường (mục 121 B1): `KY_NGO=on` để bật, mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function kyNgoOn(env: NodeJS.ProcessEnv): boolean {
  return ["on", "1", "true", "yes"].includes((env.KY_NGO ?? "").trim().toLowerCase());
}

/** Khung kỳ ngộ của một phòng: bảng dọc đường chỉ khi `KY_NGO` bật; `DOAT_XA` dùng chung khung, cờ riêng. Cả hai tắt thì `undefined`. */
export function kyNgoRuntimeOf(env: NodeJS.ProcessEnv): KyNgoRuntime | undefined {
  const road = kyNgoOn(env);
  const stats = doatXaOn(env);
  if (!road && !stats) return undefined;
  return { events: road ? KY_NGO_EVENTS : [], random: Math.random, stats };
}
