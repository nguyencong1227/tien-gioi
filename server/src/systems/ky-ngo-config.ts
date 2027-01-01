import { DOAT_XA_EVENTS, KY_NGO_EVENTS } from "@tien-gioi/shared";
import { flagMode } from "./flag-mode";
import type { KyNgoRuntime } from "./ky-ngo";

// Cờ kỳ ngộ dọc đường (mục 121 B1): `KY_NGO=on` để bật, mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function kyNgoOn(env: NodeJS.ProcessEnv): boolean {
  return ["on", "1", "true", "yes"].includes((env.KY_NGO ?? "").trim().toLowerCase());
}

/**
 * Khung kỳ ngộ của một phòng: bảng dọc đường chỉ khi `KY_NGO` bật; bảng đoạt xá chỉ khi `DOAT_XA` bật (chung khung). Cả hai tắt thì `undefined`.
 * `DOAT_XA=gm` (mục 145): khung riêng cho GM ở `gm`; người thường giữ khung của `KY_NGO`, không có thì không có gì (`gmOnly`).
 */
export function kyNgoRuntimeOf(env: NodeJS.ProcessEnv): KyNgoRuntime | undefined {
  const road = kyNgoOn(env);
  const doatXa = flagMode(env.DOAT_XA);
  if (!road && doatXa === "off") return undefined;
  const stats = doatXa === "on";
  const events = [...(road ? KY_NGO_EVENTS : []), ...(stats ? DOAT_XA_EVENTS : [])];
  const base: KyNgoRuntime = { events, random: Math.random, stats };
  if (doatXa !== "gm") return base;
  const gm = { events: [...events, ...DOAT_XA_EVENTS], random: Math.random, stats: true };
  return { ...base, gm, ...(road ? {} : { gmOnly: true }) };
}
