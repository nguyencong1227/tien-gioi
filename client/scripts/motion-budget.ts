// Dự báo bộ nhớ texture của quái / trùm NHIỀU KHUNG theo bậc đồ hoạ (#2744, tiếp #2659; QUYET_DINH_M3 mục 97), TRƯỚC khi người dùng tick hàng loạt tờ
// nhiều khung. Mỗi loài đã vẽ (`QUAI_KHUNG` của `quai-khung/gen-quai.mjs`) có `TONG_KHUNG` khung cỡ w x h; khi đóng gói vào gói `atlas:<tên>` (ca xấu nhất của `check:budget`) texture
// của nó nằm trên GPU: w x h x 4 byte mỗi khung, nhân HỆ SỐ ĐÓNG GÓI (`MOTION_PACK_OVERHEAD`: lề / hàng thừa của tờ ghép).
//
// HAI cách tính (A chốt cách nào là việc của A; KHÔNG tự hạ chất lượng hình):
//  - cộng dồn: client KHÔNG gỡ texture khi rời bản đồ (Phaser giữ texture cho cả phiên; chỉ gói hỏng mới `textures.remove`), nên ca xấu nhất là người chơi đã đi qua MỌI bản đồ và
//    mọi loài đã nạp: cộng TẤT CẢ loài (không trùng). Đây cũng là cách `checkWorstCaseTextureMemoryByTier` đang tính mọi gói `atlas`.
//  - theo bản đồ: nếu client gỡ gói của bản đồ cũ khi sang bản đồ mới thì chỉ cần cộng các loài CÙNG MỘT bản đồ (loài có `monsterCapOf > 0`), lấy bản đồ nặng nhất.
// Bậc Thấp giữ đường cũ HOÀN TOÀN (`motionTierAllowed`): 0 byte nhiều khung.
//
// Chạy: `npm run quai-khung:bo-nho -w server` (in bảng; `--md` in bản Markdown cho `docs/BAO_CAO_BO_NHO_QUAI_NHIEU_KHUNG.md`).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AMBUSH_FOES,
  ARENA_MAPS,
  CLOSED_MAPS,
  BOSSES,
  DUNGEON_MAPS,
  HIDDEN_MAPS,
  MAPS,
  MONSTERS,
  WORLD_BOSS_SCHEDULE,
  arenaMapIdOf,
  getMap,
} from "@tien-gioi/shared";
import { MOTION_PACKS } from "../src/gfx/anim/mon-motion-pack";
import { QUAI_KHUNG } from "./quai-khung/gen-quai.mjs";
import { TONG_KHUNG } from "./quai-khung/dong-tac.mjs";
import {
  DEFAULT_AVATAR_LIMITS,
  calculateStaticTextureMemory,
  checkAvatarMemory,
  checkPacksBudget,
  checkWorstCaseTextureMemoryByTier,
  readMotionPackList,
} from "./check-perf-budget.mjs";

/**
 * Hệ số ĐÓNG GÓI (>= 1): diện tích tờ ghép so với tổng w x h x khung. Đo 25/12/2026 bằng `quai-khung:dong-goi -- --do` trên 103 loài: 0,698 (24 gói) vì khung được
 * cắt lề trong suốt; nguyên khung là 1,110. Giữ 1,15 làm cận TRÊN: ngân sách của gói thật do `check:budget` đo trên tệp.
 */
export const MOTION_PACK_OVERHEAD = 1.15;

/** Các bậc dùng đường nhiều khung (Thấp giữ đường cũ). */
export const MOTION_TIERS = ["mid", "high", "ultra"] as const;
export type MotionTier = (typeof MOTION_TIERS)[number];

const MB = 1024 * 1024;

export interface MotionSpecies {
  id: string;
  w: number;
  h: number;
  frames: number;
}

/** Byte GPU của MỘT loài (đã nhân hệ số đóng gói). */
export function speciesBytes(s: MotionSpecies, overhead = MOTION_PACK_OVERHEAD): number {
  return Math.ceil(s.frames * s.w * s.h * 4 * overhead);
}

export interface MapKinds {
  id: string;
  /** Loài có mặt ở bản đồ (`monsterCapOf > 0`). */
  kinds: readonly string[];
}

export interface MotionTierResult {
  tier: MotionTier;
  limitMb: number;
  /** Ca xấu nhất HIỆN CÓ của `check:budget` (tĩnh + gói + trang ghép ngoại hình), CHƯA gồm loài trong dự báo. */
  baseMb: number;
  /** Cộng dồn mọi loài đã vẽ (client không gỡ texture). */
  cumulativeMb: number;
  cumulativeTotalMb: number;
  cumulativeOk: boolean;
  /** Theo bản đồ nặng nhất (client gỡ gói bản đồ cũ khi sang bản đồ mới). */
  perMapMb: number;
  perMapTotalMb: number;
  perMapOk: boolean;
}

export interface MotionProjection {
  speciesCount: number;
  rawMb: number;
  overhead: number;
  worstMap: { id: string; mb: number; speciesCount: number } | null;
  /** Số loài nặng nhất mỗi bản đồ (giảm dần) để báo cáo. */
  maps: { id: string; mb: number; speciesCount: number }[];
  tiers: Record<MotionTier, MotionTierResult>;
}

const round2 = (n: number) => Number(n.toFixed(2));

/**
 * Hàm thuần: dự báo cho `species` (CHƯA có trong ca xấu nhất hiện có) trên `maps`, so với `limitsMb` và ca xấu nhất hiện có `baseMb` theo bậc.
 * Loài không nằm ở bản đồ nào vẫn tính ở cách CỘNG DỒN.
 */
export function motionProjection(opts: {
  species: readonly MotionSpecies[];
  maps: readonly MapKinds[];
  baseMb: Record<MotionTier, number>;
  limitsMb: Record<MotionTier, number>;
  overhead?: number;
}): MotionProjection {
  const overhead = opts.overhead ?? MOTION_PACK_OVERHEAD;
  const byId = new Map(opts.species.map((s) => [s.id, s]));
  const total = opts.species.reduce((n, s) => n + speciesBytes(s, overhead), 0);
  const maps = opts.maps
    .map((m) => {
      const here = new Set(m.kinds.filter((k) => byId.has(k)));
      let bytes = 0;
      for (const k of here) bytes += speciesBytes(byId.get(k)!, overhead);
      return { id: m.id, mb: round2(bytes / MB), speciesCount: here.size, bytes };
    })
    .sort((a, b) => b.bytes - a.bytes);
  const worst = maps[0];
  const tiers = {} as Record<MotionTier, MotionTierResult>;
  for (const tier of MOTION_TIERS) {
    const baseMb = opts.baseMb[tier];
    const limitMb = opts.limitsMb[tier];
    const cumulativeMb = round2(total / MB);
    const perMapMb = worst ? round2(worst.bytes / MB) : 0;
    tiers[tier] = {
      tier,
      limitMb,
      baseMb,
      cumulativeMb,
      cumulativeTotalMb: round2(baseMb + total / MB),
      cumulativeOk: baseMb + total / MB <= limitMb,
      perMapMb,
      perMapTotalMb: round2(baseMb + (worst?.bytes ?? 0) / MB),
      perMapOk: baseMb + (worst?.bytes ?? 0) / MB <= limitMb,
    };
  }
  return {
    speciesCount: opts.species.length,
    rawMb: round2(opts.species.reduce((n, s) => n + s.frames * s.w * s.h * 4, 0) / MB),
    overhead,
    worstMap: worst ? { id: worst.id, mb: worst.mb, speciesCount: worst.speciesCount } : null,
    maps: maps.map(({ id, mb, speciesCount }) => ({ id, mb, speciesCount })),
    tiers,
  };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------
// Dữ liệu thật của repo
// ---------------------------------------------------------------------------------------------------------------------------------------------------------------

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, "..");

/** Loài ĐÃ VẼ nhiều khung (trang duyệt) mà CHƯA nằm trong gói chuyển động nào của game (`MOTION_PACKS`; gói thật đã nằm trong ca xấu nhất của `check:budget`). */
export function drawnSpecies(): MotionSpecies[] {
  const packaged = new Set(MOTION_PACKS.flatMap((p) => [...p.kinds]));
  const ids = new Set(MONSTERS.map((m) => m.id));
  return Object.entries(QUAI_KHUNG as Record<string, { w: number; h: number }>)
    .filter(([id]) => ids.has(id) && !packaged.has(id))
    .map(([id, v]) => ({ id, w: v.w, h: v.h, frames: TONG_KHUNG as number }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Quái con mà trùm `kind` triệu hồi (`BOSSES[].abilities[].shape.t === "summon"`). */
export function summonedBy(kind: string): string[] {
  const def = BOSSES.find((b) => b.kind === kind);
  if (!def) return [];
  const out: string[] = [];
  for (const a of def.abilities) if (a.shape.t === "summon") out.push(a.shape.kind);
  return out;
}

/**
 * Loài có mặt theo từng bản đồ (thường, bí cảnh, đấu trường, vùng ẩn): quái sinh ở bản đồ (`monsterCapOf > 0`), QUÁI CON do trùm ở đó triệu hồi (`summon`, không sinh ngoài hoang: vd `ran_con`) và
 * TRÙM THẾ GIỚI theo lịch (`WORLD_BOSS_SCHEDULE`, kèm quái con của nó) (A, review #2748); đấu trường gồm KẺ CHẶN ĐƯỜNG của vùng gốc (`AMBUSH_FOES`: `monsterCapOf` ở đấu trường là 0, và
 * có loài chỉ gặp ở đó, vd `thanh_xa`).
 */
export function mapKinds(
  schedule: readonly { boss: string; mapId: string }[] = WORLD_BOSS_SCHEDULE,
): MapKinds[] {
  // Bản đồ chưa mở cổng (`CLOSED_MAPS`) cũng tính: đóng gói và cân ngân sách TRƯỚC khi mở
  const defs = [...MAPS, ...CLOSED_MAPS, ...DUNGEON_MAPS, ...ARENA_MAPS, ...HIDDEN_MAPS];
  const out: MapKinds[] = [];
  const seen = new Set<string>();
  for (const d of defs) {
    if (seen.has(d.id)) continue;
    seen.add(d.id);
    const map = getMap(d.id);
    if (!map) continue;
    const kinds = new Set(MONSTERS.filter((m) => map.monsterCapOf(m.id) > 0).map((m) => m.id));
    for (const slot of schedule) if (slot.mapId === d.id) kinds.add(slot.boss);
    for (const g of AMBUSH_FOES)
      if (arenaMapIdOf(g.mapId) === d.id) for (const f of g.foes) kinds.add(f.kind);
    for (const k of [...kinds]) for (const add of summonedBy(k)) kinds.add(add);
    out.push({ id: d.id, kinds: [...kinds] });
  }
  return out;
}

/** Ngân sách theo bậc và ca xấu nhất HIỆN CÓ (đọc đúng như `checkPerfBudget`, không cần `client/dist`). */
export function currentWorstCase(): {
  baseMb: Record<MotionTier, number>;
  limitsMb: Record<MotionTier, number>;
} {
  const budget = JSON.parse(fs.readFileSync(path.join(CLIENT, "perf-budget.json"), "utf8"));
  const assetsDir = path.join(CLIENT, "public/assets");
  const texture = calculateStaticTextureMemory(assetsDir);
  const avatar = checkAvatarMemory(assetsDir, budget.static.avatar ?? DEFAULT_AVATAR_LIMITS);
  const packs = checkPacksBudget({ budgetPacks: budget.packs });
  const lim = budget.static.textureMemoryMb;
  const worst = checkWorstCaseTextureMemoryByTier({
    staticTextureBytes: texture.totalBytes,
    packs: packs.packs,
    tierLimits: lim,
    tierExtraBytes: avatar.pageBytesByTier,
    motionPacks: readMotionPackList(),
  });
  const baseMb = {} as Record<MotionTier, number>;
  const limitsMb = {} as Record<MotionTier, number>;
  for (const t of MOTION_TIERS) {
    baseMb[t] = worst.tiers[t].totalMb;
    limitsMb[t] = lim[t];
  }
  return { baseMb, limitsMb };
}

export function currentProjection(overhead = MOTION_PACK_OVERHEAD): MotionProjection {
  const { baseMb, limitsMb } = currentWorstCase();
  return motionProjection({
    species: drawnSpecies(),
    maps: mapKinds(),
    baseMb,
    limitsMb,
    overhead,
  });
}

/**
 * Loài CHƯA vẽ nhiều khung (trong `MONSTERS` mà không có ở `QUAI_KHUNG`) được ước bằng cỡ khung TRUNG BÌNH của các loài ĐÃ vẽ cùng loại (trùm / thường): dự báo "nếu vẽ nốt mọi loài".
 * Chỉ để người dùng / A thấy cỡ lớn nhất có thể tới; số thật lấy từ `vramBytes` của gói khi có.
 */
export function estimatedUndrawn(drawn: readonly MotionSpecies[]): MotionSpecies[] {
  const isBoss = new Map(MONSTERS.map((m) => [m.id, Boolean(m.boss)]));
  const area = (boss: boolean) => {
    const xs = drawn.filter((s) => isBoss.get(s.id) === boss);
    return xs.length === 0 ? 0 : xs.reduce((n, s) => n + s.w * s.h, 0) / xs.length;
  };
  const known = new Set(Object.keys(QUAI_KHUNG));
  const packaged = new Set(MOTION_PACKS.flatMap((p) => [...p.kinds]));
  return MONSTERS.filter((m) => !known.has(m.id) && !packaged.has(m.id)).map((m) => {
    const side = Math.sqrt(area(Boolean(m.boss)));
    return { id: m.id, w: Math.round(side), h: Math.round(side), frames: TONG_KHUNG as number };
  });
}

/** Dự báo khi mọi loài đều có bản nhiều khung (loài chưa vẽ ước theo trung bình cùng loại). */
export function fullProjection(overhead = MOTION_PACK_OVERHEAD): MotionProjection {
  const { baseMb, limitsMb } = currentWorstCase();
  const drawn = drawnSpecies();
  return motionProjection({
    species: [...drawn, ...estimatedUndrawn(drawn)],
    maps: mapKinds(),
    baseMb,
    limitsMb,
    overhead,
  });
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------
// In bảng
// ---------------------------------------------------------------------------------------------------------------------------------------------------------------

export function formatProjection(
  p: MotionProjection,
  md = false,
  nhan = "đã vẽ nhiều khung chưa vào gói game",
): string {
  const mark = (ok: boolean) => (ok ? "đạt" : "VƯỢT");
  const rows = MOTION_TIERS.map((t) => p.tiers[t]);
  const out: string[] = [];
  out.push(
    `${p.speciesCount} loài ${nhan}: ${p.rawMb} MB thô, ${round2(p.rawMb * p.overhead)} MB sau hệ số đóng gói ${p.overhead}.`,
  );
  if (p.worstMap)
    out.push(
      `Bản đồ nặng nhất: ${p.worstMap.id} (${p.worstMap.speciesCount} loài, ${p.worstMap.mb} MB).`,
    );
  const head = [
    "Bậc",
    "Ngân sách",
    "Hiện có",
    "+ cộng dồn mọi loài",
    "kết quả",
    "+ theo bản đồ nặng nhất",
    "kết quả",
  ];
  const lines = rows.map((r) => [
    r.tier,
    `${r.limitMb} MB`,
    `${r.baseMb} MB`,
    `${r.cumulativeTotalMb} MB (+${r.cumulativeMb})`,
    mark(r.cumulativeOk),
    `${r.perMapTotalMb} MB (+${r.perMapMb})`,
    mark(r.perMapOk),
  ]);
  if (md) {
    out.push("", `| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`);
    for (const l of lines) out.push(`| ${l.join(" | ")} |`);
  } else {
    out.push(head.join(" | "));
    for (const l of lines) out.push(l.join(" | "));
  }
  return out.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const md = process.argv.includes("--md");
  const p = currentProjection();
  console.log(md ? "### Loài đã vẽ" : "== Loài đã vẽ nhiều khung ==");
  console.log(formatProjection(p, md));
  console.log("\nTheo bản đồ (MB sau đóng gói):");
  for (const m of p.maps.slice(0, 8)) console.log(`  ${m.id}: ${m.speciesCount} loài, ${m.mb} MB`);
  const f = fullProjection();
  console.log(
    md
      ? "\n### Nếu vẽ nốt mọi loài (ước)"
      : "\n== Nếu vẽ nốt mọi loài (loài chưa vẽ ước theo cỡ trung bình cùng loại) ==",
  );
  console.log(formatProjection(f, md, "(kể cả loài chưa vẽ, ước)"));
  console.log("\nTheo bản đồ (MB sau đóng gói):");
  for (const m of f.maps.slice(0, 8)) console.log(`  ${m.id}: ${m.speciesCount} loài, ${m.mb} MB`);
  // Báo số, KHÔNG đỏ (A chốt cách xử lý khi vượt: issue #2744); chỉ đỏ ở test khi vượt CẢ cách theo bản đồ.
  process.exit(0);
}
