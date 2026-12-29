// #3178 (QUYET_DINH_M3 mục 114.7): trấn đổi từ vòng tròn thành VÙNG đa giác (J, #3299 Lạc Hà+Uy Vân,
// #3343 tám trấn mục 117). Bất biến cần giữ: (1) KHÔNG vùng sinh quái nào bị vùng trấn mới nuốt (nuốt
// = quái không sinh được ở đó, bãi săn biến mất); (2) quái CẤP THẤP vẫn còn chỗ sinh ngoài vùng trấn —
// dải ít nguy hiểm tự lùi theo mép vùng (`dangerAt` đo từ mép vùng), "dời ra, KHÔNG cắt bớt". Test canh
// hai bất biến này cho MỌI bản đồ đã có vùng trấn mới, để lần nào chỉnh vùng trấn / thêm vùng sinh quái
// cũng không vô tình cắt bãi săn cấp thấp hoặc nhốt vùng sinh vào trong nhà / tường.
import { describe, expect, it } from "vitest";
import { MONSTERS, TILE, getMap } from "./index";
import { adoptTiledMapFiles } from "./map-files";

adoptTiledMapFiles();

/** Mười lăm bản đồ có trấn là vùng đa giác (mục 114/115/117): Lạc Hà + Uy Vân (#3299), tám trấn (#3343), năm trạm yêu tộc (#3344). */
const TRAN_MOI = [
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
  "ho_lam_hai",
  "ma_xa_hoang",
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
] as const;

/** Đệm như bộ sinh quái (`spawnMonster`): quái KHÔNG sinh trong 160 px của vùng trấn (`inSafe(x, y, 160)`). */
const SAFE_PAD = 160;

/** Quái "cấp thấp": minDanger thấp, sinh gần trấn được — đúng loại cần giữ bãi săn khi trấn mở rộng. */
const LOW_MAX_DANGER = 0.3;

/** Sàn ô hợp lệ cho một loài cấp thấp (bước đếm 2 ô → nhân 4). Ngưỡng rộng, chỉ chặn ca "bị cắt bớt" thật. */
const MIN_SPAWN_CELLS = 1000;

/** Chồng nhau của hai hình chữ nhật (px). */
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

describe("rà #3178 (mục 114.7): bãi săn cấp thấp không bị vùng trấn mới nuốt", () => {
  for (const id of TRAN_MOI) {
    it(`${id}: có vùng trấn đa giác (đã chuyển khỏi vòng tròn cũ)`, () => {
      const map = getMap(id)!;
      expect(map.def.town.zone?.length ?? 0, `${id}: chưa phải vùng trấn mới`).toBeGreaterThan(0);
    });

    it(`${id}: KHÔNG vùng sinh quái nào chồng vùng trấn`, () => {
      const map = getMap(id)!;
      const zone = map.def.town.zone!;
      for (const z of map.spawnZones) {
        const overlap = zone.some((q) =>
          rectsOverlap(z.x, z.y, z.w, z.h, q.x * TILE, q.y * TILE, q.w * TILE, q.h * TILE),
        );
        expect(overlap, `${id}: vùng sinh ${z.monster} bị vùng trấn nuốt`).toBe(false);
      }
    });

    it(`${id}: quái cấp thấp còn chỗ sinh ngoài vùng trấn (dời ra, không cắt bớt)`, () => {
      const map = getMap(id)!;
      const low = MONSTERS.filter(
        (m) => m.minDanger <= LOW_MAX_DANGER && map.monsterCapOf(m.id) > 0,
      );
      expect(low.length, `${id}: phải có quái cấp thấp để rà`).toBeGreaterThan(0);
      for (const m of low) {
        let valid = 0; // bước 2 ô
        for (let ty = 1; ty < map.def.h - 1; ty += 2) {
          for (let tx = 1; tx < map.def.w - 1; tx += 2) {
            const x = (tx + 0.5) * TILE;
            const y = (ty + 0.5) * TILE;
            if (map.isBlockedPx(x, y)) continue;
            if (map.dangerAt(x, y) < m.minDanger) continue;
            if (map.inSafe(x, y, SAFE_PAD)) continue; // trong / sát vùng trấn: quái không sinh
            valid++;
          }
        }
        expect(valid * 4, `${m.id} ở ${id}: bãi săn cấp thấp bị cắt bớt`).toBeGreaterThanOrEqual(
          MIN_SPAWN_CELLS,
        );
      }
    });
  }
});
