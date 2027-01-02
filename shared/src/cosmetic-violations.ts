// Bộ kiểm cấu trúc bảng ngoại trang `COSMETICS` (mục 81, L1a): nối vào `npm run check:content` (`server/scripts/check-content.ts`).
// Tách khỏi `cosmetics.ts` vì cần tra thành tựu / nhiệm vụ / trùm / cấp tông (các tệp đó import `reincarnation`, mà `reincarnation` import `cosmetics.ts`).
//
// Trả danh sách chuỗi lỗi (rỗng = sạch), KHÔNG ném. Nhận bảng làm tham số (mặc định bảng thật) để test thay bảng hỏng.
import { GENDERS } from "./appearance";
import { bossDefOf } from "./bosses";
import {
  COSMETICS,
  COSMETIC_CODE_MAX,
  COSMETIC_NPCS,
  COSMETIC_DESC_MAX,
  COSMETIC_DUYEN_COST_MAX,
  COSMETIC_DUYEN_COST_MIN,
  COSMETIC_EVENT_TAG_RE,
  COSMETIC_ID_RE,
  COSMETIC_NAME_MAX,
  COSMETIC_SHOP_PRICE_MAX,
  COSMETIC_SHOP_PRICE_MIN,
  COSMETIC_SLOTS,
  RIDE_POSES,
  cosmeticFitsGender,
  type CosmeticDef,
  type CosmeticNpcDef,
} from "./cosmetics";
import { NPC_BY_ID } from "./npcs";
import { FLY_MIN_REALM } from "./flight";
import { QUEST_BY_ID } from "./quests";
import { SECT_LEVEL_MAX } from "./sect-depth";
import { REALMS } from "./realms";
import { achievementOf } from "./social";

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/** Chữ Hán / CJK (đủ rộng cho tên và mô tả; quy tắc "không chữ Hán" của mục 78 / Từ điển). */
const CJK_RE = /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]|[\u{20000}-\u{2fa1f}]/u;

const intIn = (v: unknown, lo: number, hi: number): boolean =>
  typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;

/** Hai ô GỐC mà ai cũng phải có (không có "trống"): mỗi giới cần >= 1 mục khởi đầu chưa gỡ ở đây. */
const REQUIRED_START_SLOTS = ["face", "hair"] as const;

export function cosmeticViolations(
  table: readonly CosmeticDef[] = COSMETICS,
  npcs: readonly CosmeticNpcDef[] = COSMETIC_NPCS,
): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  const codes = new Set<string>();
  for (const d of table) {
    const where = `ngoại trang ${typeof d?.id === "string" ? d.id : "?"}`;
    if (d === null || typeof d !== "object") {
      errs.push("ngoại trang: mục không phải đối tượng");
      continue;
    }
    if (typeof d.id !== "string" || !COSMETIC_ID_RE.test(d.id)) {
      errs.push(`${where}: id sai khuôn (${COSMETIC_ID_RE})`);
    } else if (ids.has(d.id)) {
      errs.push(`${where}: id trùng`);
    } else {
      ids.add(d.id);
    }
    if (!(COSMETIC_SLOTS as readonly string[]).includes(d.slot)) {
      errs.push(`${where}: ô lạ "${String(d.slot)}"`);
    }
    if (!intIn(d.code, 1, COSMETIC_CODE_MAX)) {
      errs.push(`${where}: code phải là số nguyên 1..${COSMETIC_CODE_MAX}`);
    } else {
      const k = `${d.slot}:${d.code}`;
      if (codes.has(k))
        errs.push(`${where}: code ${d.code} trùng trong ô ${d.slot} (không được dùng lại)`);
      codes.add(k);
    }
    for (const [field, max] of [
      ["name", COSMETIC_NAME_MAX],
      ["desc", COSMETIC_DESC_MAX],
    ] as const) {
      const v = d[field];
      if (typeof v !== "string" || v.trim().length === 0) errs.push(`${where}: ${field} rỗng`);
      else {
        if (v.length > max) errs.push(`${where}: ${field} dài quá ${max} ký tự`);
        if (v !== v.trim() || /\s{2,}/.test(v)) errs.push(`${where}: ${field} thừa khoảng trắng`);
        if (CJK_RE.test(v)) errs.push(`${where}: ${field} có chữ Hán`);
      }
    }
    if (d.for !== "chung" && !(GENDERS as readonly string[]).includes(d.for)) {
      errs.push(`${where}: for lạ "${String(d.for)}"`);
    }
    if (d.retired !== undefined && typeof d.retired !== "boolean") {
      errs.push(`${where}: retired phải là boolean`);
    }
    errs.push(...rideViolations(d, where));
    errs.push(...sourceViolations(d, where));
  }
  // Mỗi giới phải có mặt và tóc khởi đầu (nếu không `defaultLook` không dựng được bộ ngoại hình hợp lệ).
  for (const g of GENDERS) {
    for (const slot of REQUIRED_START_SLOTS) {
      const ok = table.some(
        (d) =>
          d?.slot === slot &&
          d.retired !== true &&
          d.source?.kind === "start" &&
          cosmeticFitsGender(d, g),
      );
      if (!ok) errs.push(`ngoại trang: giới ${g} không có mục khởi đầu nào cho ô ${slot}`);
    }
  }
  // NPC phục sức: id có thật, vai hợp lệ, không trùng; có mục `shop` (chưa gỡ) thì phải có ít nhất một NPC bán.
  const seenNpc = new Set<string>();
  for (const n of npcs) {
    const key = `${String(n?.npcId)}:${String(n?.role)}`;
    if (n === null || typeof n !== "object") errs.push("ngoại trang NPC: mục không phải đối tượng");
    else if (typeof n.npcId !== "string" || !hasOwn(NPC_BY_ID, n.npcId))
      errs.push(`ngoại trang NPC ${String(n.npcId)}: không có trong NPCS`);
    else if (n.role !== "salon" && n.role !== "shop")
      errs.push(`ngoại trang NPC ${n.npcId}: vai lạ "${String(n.role)}"`);
    else if (seenNpc.has(key)) errs.push(`ngoại trang NPC ${n.npcId}: trùng vai ${n.role}`);
    else seenNpc.add(key);
  }
  const sells = table.some((d) => d?.source?.kind === "shop" && d.retired !== true);
  if (sells && !npcs.some((n) => n?.role === "shop"))
    errs.push("ngoại trang: có mục shop mà không có NPC nào bán (COSMETIC_NPCS)");
  return errs;
}

function rideViolations(d: CosmeticDef, where: string): string[] {
  const r = d.ride as unknown;
  if (d.slot !== "mount") return r === undefined ? [] : [`${where}: ride chỉ dùng cho ô mount`];
  if (r === null || typeof r !== "object") return [`${where}: ô mount thiếu ride`];
  const { pose, minRealm } = r as Record<string, unknown>;
  const errs: string[] = [];
  if (!(RIDE_POSES as readonly unknown[]).includes(pose))
    errs.push(`${where}: ride.pose lạ "${String(pose)}"`);
  // Dưới FLY_MIN_REALM đã không bay được: đặt ngưỡng ở đó là vô nghĩa (viết nhầm).
  if (minRealm !== undefined && !intIn(minRealm, FLY_MIN_REALM + 1, REALMS.length - 1))
    errs.push(
      `${where}: ride.minRealm phải là số nguyên ${FLY_MIN_REALM + 1}..${REALMS.length - 1}`,
    );
  return errs;
}

function sourceViolations(d: CosmeticDef, where: string): string[] {
  const s = d.source as unknown;
  if (s === null || typeof s !== "object") return [`${where}: thiếu source`];
  const src = s as Record<string, unknown>;
  switch (src.kind) {
    case "start":
      return [];
    case "shop":
      return intIn(src.price, COSMETIC_SHOP_PRICE_MIN, COSMETIC_SHOP_PRICE_MAX)
        ? []
        : [
            `${where}: shop.price phải là số nguyên ${COSMETIC_SHOP_PRICE_MIN}..${COSMETIC_SHOP_PRICE_MAX}`,
          ];
    case "duyen":
      return intIn(src.cost, COSMETIC_DUYEN_COST_MIN, COSMETIC_DUYEN_COST_MAX)
        ? []
        : [
            `${where}: duyen.cost phải là số nguyên ${COSMETIC_DUYEN_COST_MIN}..${COSMETIC_DUYEN_COST_MAX}`,
          ];
    case "achievement":
      return achievementOf(src.id) ? [] : [`${where}: thành tựu "${String(src.id)}" không có`];
    case "quest":
      return typeof src.id === "string" && hasOwn(QUEST_BY_ID, src.id)
        ? []
        : [`${where}: nhiệm vụ "${String(src.id)}" không có`];
    case "boss":
      return bossDefOf(src.id) ? [] : [`${where}: trùm "${String(src.id)}" không có`];
    case "sect_level":
      return intIn(src.level, 2, SECT_LEVEL_MAX)
        ? []
        : [`${where}: sect_level.level phải là số nguyên 2..${SECT_LEVEL_MAX}`];
    case "event":
      return typeof src.tag === "string" && COSMETIC_EVENT_TAG_RE.test(src.tag)
        ? []
        : [`${where}: event.tag sai khuôn (${COSMETIC_EVENT_TAG_RE})`];
    default:
      return [`${where}: nguồn lạ "${String(src.kind)}"`];
  }
}
