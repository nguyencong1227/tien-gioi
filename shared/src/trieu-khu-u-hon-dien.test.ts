// Đăng ký hai bản đồ mới của mục 75 đợt 2 (#1663 lát 7-D): Triều Khư (chương 7, B #1665) và U Hồn Điện (chương 8, B #1667), cùng cổng bắc `uy_van_bac` của Uy Vân Kinh. Cả hai là bản đồ SỬA TAY:
// mọi ca đọc BẢN DỰNG TỪ TỆP (`adoptTiledMapFiles`). Quái sinh thật từ lát 7-A3 / 8-A3 (`monsterCap` 65 / 64; ban đầu rỗng), chưa có NPC / nhiệm vụ.
import { beforeAll, describe, expect, it } from "vitest";
import { MONSTER_BY_ID, MONSTER_CAP, PLAYER_RADIUS } from "./game";
import { portalLinkViolations } from "./map-checks";
import { adoptTiledMapFiles } from "./map-files";
import {
  MAPS,
  PROCEDURAL_MAPS,
  T,
  TILE,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  UY_VAN_ID,
  getMap,
  type GameMap,
} from "./map";

let uv: GameMap;
let tk: GameMap;
let uh: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  uv = getMap(UY_VAN_ID)!;
  tk = getMap(TRIEU_KHU_ID)!;
  uh = getMap(U_HON_DIEN_ID)!;
});

describe("Triều Khư và U Hồn Điện: đăng ký bản đồ thứ bảy và thứ tám (mục 75 đợt 2, #1663 lát 7-D)", () => {
  it("nằm trong MAPS theo thứ tự đường đi (Uy Vân Kinh -> Triều Khư -> U Hồn Điện) và trong sổ PROCEDURAL_MAPS; có ô dựng sẵn từ tệp", () => {
    const ids = MAPS.map((m) => m.id);
    expect(ids.indexOf(TRIEU_KHU_ID)).toBe(ids.indexOf(UY_VAN_ID) + 1);
    expect(ids.indexOf(U_HON_DIEN_ID)).toBe(ids.indexOf(TRIEU_KHU_ID) + 1);
    for (const id of [TRIEU_KHU_ID, U_HON_DIEN_ID])
      expect(PROCEDURAL_MAPS.some((m) => m.id === id)).toBe(true);
    expect(tk.def.tiles).toBeDefined();
    expect(uh.def.tiles).toBeDefined();
  });

  it("kích thước, tên, trạm và vùng hoang đúng literal B ghi ở mô tả #1665 / #1667 (seed, trạm 64 / 98 r 5 phía nam)", () => {
    expect([tk.def.w, tk.def.h, tk.def.seed]).toEqual([128, 112, 20273878]);
    expect([tk.def.name, tk.townName, tk.wildName]).toEqual([
      "Triều Khư",
      "Bến Vong Xuyên",
      "Triều Khư",
    ]);
    expect([uh.def.w, uh.def.h, uh.def.seed]).toEqual([128, 112, 20283476]);
    expect([uh.def.name, uh.townName, uh.wildName]).toEqual([
      "U Hồn Điện",
      "Vọng Quan",
      "U Hồn Điện",
    ]);
    for (const m of [tk, uh]) {
      expect(m.def.town).toMatchObject({ cx: 64, cy: 98, r: 5 });
      expect(m.def.lair).toBeUndefined();
      expect(m.inSafe(m.townPx.x, m.townPx.y)).toBe(true);
    }
  });

  it("chuỗi cổng: `uy_van_bac` <-> `trieu_khu_nam`, `trieu_khu_bac` <-> `u_hon_dien_nam` trỏ ngược nhau; tâm cổng trên ô đường đất, cổng bắc ở rìa bắc, cổng nam ở rìa nam; map-checks sạch", () => {
    const pairs: Array<[GameMap, string, GameMap, string]> = [
      [uv, "uy_van_bac", tk, "trieu_khu_nam"],
      [tk, "trieu_khu_bac", uh, "u_hon_dien_nam"],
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
    // U Hồn Điện có thêm cổng bắc `u_hon_dien_bac` nối Kiếm Trạch từ đợt 3 (#1703; cặp này kiểm ở `kiem-trach-thien-mon-ha.test.ts`); Triều Khư có đúng hai cổng
    expect(uh.portals.map((p) => p.id)).toEqual(["u_hon_dien_nam", "u_hon_dien_bac"]);
    expect(tk.portals.map((p) => p.id)).toEqual(["trieu_khu_nam", "trieu_khu_bac"]);
  });

  it("quái sinh THẬT từ lát 7-A3 / 8-A3: `monsterCap` khai đúng sáu loài thường + các trùm của chương (Triều Khư 62 + 3 = 65, U Hồn Điện 62 + 2 = 64), KHÔNG rơi về MONSTER_CAP mặc định của Lạc Hà (đo thật ở Lang Hoang từng sinh 83 quái cấp 1), loài của bản đồ này KHÔNG sinh ở bản đồ kia", () => {
    const TK_CAP = {
      han_giao_au: 16,
      nich_hon: 12,
      thuy_thi: 10,
      hai_u_linh: 8,
      huyen_bang_giao: 10,
      han_giao_ho_ve: 6,
      tram_uyen_lao_giao: 1,
      long_huyet_giao_vuong: 1,
      giao_hoang: 1,
    };
    const UH_CAP = {
      sa_hat: 16,
      thiet_giap_hat: 12,
      me_hat_ve: 10,
      huyet_vi_hat: 10,
      cuu_tiet_hat: 8,
      thien_doc_hat: 6,
      tu_sa_hat_vuong: 1,
      hat_hoang_thu_lang: 1,
    };
    for (const [m, cap, total, bosses] of [
      [tk, TK_CAP, 65, 3],
      [uh, UH_CAP, 64, 2],
    ] as const) {
      expect(m.def.monsterCap).toEqual(cap);
      expect(m.monsterCap).toEqual(cap);
      expect(
        Object.values(m.monsterCap).reduce((a, b) => a + b, 0),
        m.def.id,
      ).toBe(total);
      expect(
        Object.keys(cap).filter((id) => MONSTER_BY_ID[id]!.boss),
        m.def.id,
      ).toHaveLength(bosses);
      // không loài nào của Lạc Hà / các bản đồ cũ lọt vào: mọi loài ngoài bảng của chương đều 0
      for (const id of Object.keys(MONSTER_CAP))
        if (!(id in cap)) expect(m.monsterCapOf(id), `${m.def.id}/${id}`).toBe(0);
    }
    for (const id of Object.keys(TK_CAP)) expect(uh.monsterCapOf(id), id).toBe(0);
    for (const id of Object.keys(UH_CAP)) expect(tk.monsterCapOf(id), id).toBe(0);
  });
});
