// Rà #3178 (mục 114.7): bãi săn cấp thấp có bị vùng trấn mới nuốt không + thoại còn nhắc sân tròn/vị trí cũ.
// Chạy: npx tsx server/scripts/audit-3178-tran.ts (từ gốc repo)
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { adoptTiledMaps, getMap, MONSTERS, TILE, type GameMap } from "@tien-gioi/shared";

const MAPS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../shared/maps");
const sources: Record<string, unknown> = {};
for (const f of readdirSync(MAPS_DIR)) {
  if (f.endsWith(".logic.json"))
    sources[f.slice(0, -".logic.json".length)] = JSON.parse(
      readFileSync(resolve(MAPS_DIR, f), "utf8"),
    );
}
adoptTiledMaps(sources);

/** Các bản đồ đã có vùng trấn mới (#3299 Lạc Hà+Uy Vân, #3343 tám trấn mục 117). */
const AFFECTED = [
  "lac_ha",
  "uy_van",
  "lang_hoang",
  "trieu_khu",
  "u_hon_dien",
  "kiem_trach",
  "thien_mon_ha",
  "han_van",
  "am_suong",
  "hac_phong",
];

/** Đệm như bộ sinh quái: inSafe(x,y,160) — quái KHÔNG sinh trong 160px của vùng trấn. */
const SAFE_PAD = 160;

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/** Khoảng cách (px) từ điểm tới vùng trấn (dùng chung như GameMap.zoneDist). */
function distToTownZone(map: GameMap, x: number, y: number): number {
  const zone = map.def.town.zone!;
  let best = Infinity;
  for (const q of zone) {
    const dx = Math.max(q.x * TILE - x, 0, x - (q.x + q.w) * TILE);
    const dy = Math.max(q.y * TILE - y, 0, y - (q.y + q.h) * TILE);
    best = Math.min(best, Math.hypot(dx, dy));
  }
  return best;
}

console.log("=== RÀ VÙNG SINH QUÁI vs VÙNG TRẤN (mục 114.7) ===");
for (const id of AFFECTED) {
  const map = getMap(id)!;
  if (!map) {
    console.log(`\n### ${id}: KHÔNG TÌM THẤY BẢN ĐỒ`);
    continue;
  }
  const zone = map.def.town.zone;
  const hasZone = !!zone && zone.length > 0;
  const line: string[] = [];
  line.push(`### ${id} (${map.def.townName})`);
  if (!hasZone) {
    line.push(
      `  vùng trấn: CÒN VÒNG TRÒN cũ (cx=${map.townPx.x}, cy=${map.townPx.y}, r=${map.townPx.r}) — CHƯA làm theo mục 114`,
    );
  } else {
    const zpx = zone!
      .map((q) => `(${q.x * TILE},${q.y * TILE} ${q.w * TILE}x${q.h * TILE})`)
      .join(" ");
    line.push(`  vùng trấn mới (ô->px): ${zpx}`);
    // Kiểm mọi vùng sinh có chồng vùng trấn không
    const zones = map.spawnZones;
    if (zones.length === 0) {
      line.push(
        `  vùng sinh quái: KHÔNG khai (sinh theo dangerAt — dải ít nguy hiểm tự lùi theo mép vùng, mục 114.7)`,
      );
    } else {
      line.push(`  vùng sinh quái: ${zones.length} vùng`);
      for (const z of zones) {
        let overlap = false;
        for (const q of zone!) {
          if (rectsOverlap(z.x, z.y, z.w, z.h, q.x * TILE, q.y * TILE, q.w * TILE, q.h * TILE)) {
            overlap = true;
            break;
          }
        }
        const monster = z.monster;
        line.push(
          `    - ${monster} (${z.x},${z.y} ${z.w}x${z.h}) ${overlap ? "CHỒNG VÙNG TRẤN! cần dời" : "rõ (không chồng)"}`,
        );
      }
    }
  }
  // Đo chỗ sinh của quái cấp thấp: đếm ô hợp lệ (dangerAt>=minDanger, !inSafe, !blocked) và khoảng cách gần nhất tới vùng trấn
  const lowMonsters = MONSTERS.filter((m) => m.minDanger <= 0.3);
  for (const m of lowMonsters) {
    // chỉ báo nếu quái có trên bản đồ này (monsterCap>0)
    if (map.monsterCapOf(m.id) <= 0) continue;
    let valid = 0;
    let minDistTown = Infinity;
    for (let ty = 1; ty < map.def.h - 1; ty += 2) {
      for (let tx = 1; tx < map.def.w - 1; tx += 2) {
        const x = (tx + 0.5) * TILE;
        const y = (ty + 0.5) * TILE;
        if (map.isBlockedPx(x, y)) continue;
        if (map.dangerAt(x, y) < m.minDanger) continue;
        if (map.inSafe(x, y, SAFE_PAD)) continue;
        valid++;
        if (hasZone) {
          const d = distToTownZone(map, x, y);
          if (d < minDistTown) minDistTown = d;
        }
      }
    }
    const cells = valid * 4; // bước 2 ô -> nhân 4
    const nearKm = hasZone && minDistTown !== Infinity ? (minDistTown / TILE).toFixed(1) : "-";
    line.push(
      `  quái cấp thấp ${m.id} (minDanger=${m.minDanger}, cap=${map.monsterCapOf(m.id)}): ~${cells} ô hợp lệ, gần vùng trấn nhất ${nearKm} ô`,
    );
  }
  console.log(line.join("\n"));
}
