// Đăng ký hai bản đồ mới của mục 75 đợt 3 (#1703): Kiếm Trạch (chương 9, B #1713) và Thiên Môn Hạ (chương 10, B #1716), cùng cổng bắc `u_hon_dien_bac` của U Hồn Điện. Cả hai là
// bản đồ SỬA TAY, mọi ca đọc BẢN DỰNG TỪ TỆP (`adoptTiledMapFiles`). `monsterCap`: Kiếm Trạch có quái từ lát 9-D, Thiên Môn Hạ còn rỗng (lát 10-D), chưa có NPC / nhiệm vụ.
import { beforeAll, describe, expect, it } from "vitest";
import { MONSTER_BY_ID, MONSTER_CAP, PLAYER_RADIUS } from "./game";
import { portalLinkViolations } from "./map-checks";
import { adoptTiledMapFiles } from "./map-files";
import {
  BRANCH_MAP_IDS,
  KIEM_TRACH_ID,
  MAPS,
  PROCEDURAL_MAPS,
  T,
  THIEN_MON_HA_ID,
  TILE,
  U_HON_DIEN_ID,
  getMap,
  type GameMap,
} from "./map";

let uh: GameMap;
let kt: GameMap;
let tmh: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  uh = getMap(U_HON_DIEN_ID)!;
  kt = getMap(KIEM_TRACH_ID)!;
  tmh = getMap(THIEN_MON_HA_ID)!;
});

describe("Kiếm Trạch và Thiên Môn Hạ: đăng ký bản đồ thứ chín và thứ mười (mục 75 đợt 3, #1703)", () => {
  it("nằm trong MAPS theo thứ tự đường đi (U Hồn Điện -> Kiếm Trạch -> Thiên Môn Hạ) và trong sổ PROCEDURAL_MAPS; có ô dựng sẵn từ tệp", () => {
    const ids = MAPS.map((m) => m.id);
    expect(ids.indexOf(KIEM_TRACH_ID)).toBe(ids.indexOf(U_HON_DIEN_ID) + 1);
    expect(ids.indexOf(THIEN_MON_HA_ID)).toBe(ids.indexOf(KIEM_TRACH_ID) + 1);
    // bản đồ cuối của MẠCH CHÍNH (nhánh phụ yêu tộc nằm sau, ngoài trục)
    expect(ids.filter((id) => !BRANCH_MAP_IDS.includes(id)).at(-1)).toBe(THIEN_MON_HA_ID);
    for (const id of [KIEM_TRACH_ID, THIEN_MON_HA_ID])
      expect(PROCEDURAL_MAPS.some((m) => m.id === id)).toBe(true);
    expect(kt.def.tiles).toBeDefined();
    expect(tmh.def.tiles).toBeDefined();
  });

  it("kích thước, tên, trạm và vùng hoang đúng literal B ghi ở mô tả #1713 / #1716 (seed, trạm 64 / 98 r 5 phía nam)", () => {
    expect([kt.def.w, kt.def.h, kt.def.seed]).toEqual([128, 112, 20292497]);
    expect([kt.def.name, kt.townName, kt.wildName]).toEqual([
      "Kiếm Trạch",
      "Tiểu Phong Quan",
      "Kiếm Trạch",
    ]);
    expect([tmh.def.w, tmh.def.h, tmh.def.seed]).toEqual([128, 112, 20301729]);
    expect([tmh.def.name, tmh.townName, tmh.wildName]).toEqual([
      "Thiên Môn Hạ",
      "Bến Cuối",
      "Thiên Môn Hạ",
    ]);
    for (const m of [kt, tmh]) {
      expect(m.def.town).toMatchObject({ cx: 64, cy: 98, r: 5 });
      expect(m.def.lair).toBeUndefined();
      expect(m.inSafe(m.townPx.x, m.townPx.y)).toBe(true);
    }
  });

  it("chuỗi cổng: `u_hon_dien_bac` <-> `kiem_trach_nam`, `kiem_trach_bac` <-> `thien_mon_ha_nam` trỏ ngược nhau; tâm cổng trên ô đường đất, cổng bắc ở rìa bắc, cổng nam ở rìa nam; map-checks sạch", () => {
    const pairs: Array<[GameMap, string, GameMap, string]> = [
      [uh, "u_hon_dien_bac", kt, "kiem_trach_nam"],
      [kt, "kiem_trach_bac", tmh, "thien_mon_ha_nam"],
    ];
    for (const [a, bacId, b, namId] of pairs) {
      const bac = a.portal(bacId)!;
      const nam = b.portal(namId)!;
      expect(bac.toMap, bacId).toBe(b.def.id);
      expect(bac.toPortal, bacId).toBe(namId);
      expect(nam.toMap, namId).toBe(a.def.id);
      expect(nam.toPortal, namId).toBe(bacId);
      expect(a.tileAt(Math.floor(bac.x / TILE), Math.floor(bac.y / TILE)), bacId).toBe(T.Dirt);
      expect(b.tileAt(Math.floor(nam.x / TILE), Math.floor(nam.y / TILE)), namId).toBe(T.Dirt);
      expect(bac.y, bacId).toBeLessThan(4 * TILE); // rìa bắc (hàng 3)
      expect(nam.y, namId).toBeGreaterThan((b.def.h - 5) * TILE); // rìa nam (hàng 108 / 112)
      for (const [m, id] of [
        [a, bacId],
        [b, namId],
      ] as const) {
        const p = m.portal(id)!;
        expect(m.circleBlocked(p.spawn.x, p.spawn.y, PLAYER_RADIUS), `${id}: chỗ xuất hiện`).toBe(
          false,
        );
        expect(
          Math.hypot(p.spawn.x - p.x, p.spawn.y - p.y),
          `${id}: ngoài vòng kích hoạt`,
        ).toBeGreaterThan(p.r);
        expect(m.inSafe(p.x, p.y), `${id}: tâm cổng trong khu an toàn`).toBe(true);
        expect(m.inSafe(p.spawn.x, p.spawn.y), `${id}: chỗ xuất hiện trong khu an toàn`).toBe(true);
      }
    }
    expect(portalLinkViolations(MAPS)).toEqual([]);
    // Thiên Môn Hạ là bản đồ cuối của mạch chính: KHÔNG có cổng bắc; Kiếm Trạch có đúng hai cổng
    expect(tmh.portals.map((p) => p.id)).toEqual(["thien_mon_ha_nam"]);
    expect(kt.portals.map((p) => p.id)).toEqual(["kiem_trach_nam", "kiem_trach_bac"]);
  });

  it("Kiếm Trạch có quái sinh từ lát 9-D (10 loài, cap 66), Thiên Môn Hạ có quái sinh từ lát 10-D (9 loài, cap 65): `monsterCap` đúng bảng đề xuất, không rơi về quái mặc định của Lạc Hà; các loài Đại Thừa / Độ Kiếp vẫn `MONSTER_CAP` mặc định 0", () => {
    expect(Object.keys(kt.def.monsterCap ?? {}).length, "kiem_trach: monsterCap").toBe(10);
    expect(
      Object.values(kt.def.monsterCap ?? {}).reduce((a, b) => a + b, 0),
      "kiem_trach: tổng 62 quái thường + 4 trùm",
    ).toBe(66);
    for (const id of Object.keys(kt.def.monsterCap ?? {}))
      expect(MONSTER_BY_ID[id], `kiem_trach: ${id} có thật`).toBeDefined();
    expect(Object.keys(tmh.def.monsterCap ?? {}).length, "thien_mon_ha: monsterCap").toBe(9);
    expect(
      Object.values(tmh.def.monsterCap ?? {}).reduce((a, b) => a + b, 0),
      "thien_mon_ha: tổng 62 quái thường + 3 trùm",
    ).toBe(65);
    for (const id of Object.keys(tmh.def.monsterCap ?? {}))
      expect(MONSTER_BY_ID[id], `thien_mon_ha: ${id} có thật`).toBeDefined();
    // quái Kiếm Trạch KHÔNG sinh ở Thiên Môn Hạ và ngược lại (mỗi bản đồ chỉ quái của mình)
    for (const id of Object.keys(kt.def.monsterCap ?? {})) expect(tmh.monsterCapOf(id), id).toBe(0);
    for (const id of Object.keys(tmh.def.monsterCap ?? {})) expect(kt.monsterCapOf(id), id).toBe(0);
    for (const id of [
      "am_binh",
      "co_chien_khoi_binh",
      "kiem_linh",
      "thiet_giap_am_binh",
      "am_tuong",
      "co_chien_khoi_loi",
    ])
      expect(MONSTER_CAP[id], id).toBe(0);
  });
});
