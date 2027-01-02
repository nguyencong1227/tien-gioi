import { beforeAll, describe, expect, it } from "vitest";
import { adoptTiledMaps, getMap, MAPS, NPCS, TILE } from "@tien-gioi/shared";
import { KHU_DAN_CU_NPC } from "../../../shared/src/khu-dan-cu";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { CLOSED_TILED_MAP_FILES } from "../../../shared/src/map-files-closed";
import { bangNpc, khuCua, nenGame } from "./ap-ban-do";
import { BO_CUC, chanDo, type BoCuc } from "./bo-cuc";

describe("đưa bố cục khu dân cư vào bản đồ (#3175)", () => {
  beforeAll(() => {
    adoptTiledMapFiles();
    adoptTiledMaps(CLOSED_TILED_MAP_FILES);
  });

  it("áp MỘT nơi thì chỗ đứng NPC của nơi khác còn nguyên", () => {
    const [mot, hai] = BO_CUC;
    const giu = { [hai!.map]: { ai_do: { x: 1, y: 2 } } };
    expect(bangNpc([mot!.map], giu)).toEqual({
      [mot!.map]: khuCua(mot!).npcs,
      [hai!.map]: giu[hai!.map],
    });
    // Áp lại chính nơi đó thì lấy số mới; thứ tự khoá không phụ thuộc thứ tự áp.
    expect(bangNpc([hai!.map], giu)).toEqual({ [hai!.map]: khuCua(hai!).npcs });
    expect(Object.keys(bangNpc([mot!.map], giu))).toEqual([mot!.map, hai!.map]);
    expect(() => bangNpc([], { la_hoac: {} })).toThrow("la_hoac");
  });

  it("áp lẻ từng nơi đang có ra đúng bảng đã commit", () => {
    for (const id of Object.keys(KHU_DAN_CU_NPC)) expect(bangNpc([id])).toEqual(KHU_DAN_CU_NPC);
  });

  it("chỗ chặn và ô nền trong bản đồ đã commit đúng bố cục, gồm cả đồ to (#3363)", () => {
    for (const bc of BO_CUC as readonly BoCuc[]) {
      if (bc.chiHinh) continue; // ca dưới
      const m = getMap(bc.map)!;
      expect(
        m.def.walls!.map((o) => [o.x, o.y, o.w, o.h]),
        bc.map,
      ).toEqual(khuCua(bc).walls);
      const doTo = chanDo(bc);
      expect(doTo.length, bc.map).toBeGreaterThan(0);
      for (const [x, y, w, h] of doTo)
        for (let j = y; j < y + h; j++)
          for (let i = x; i < x + w; i++)
            expect(m.isBlockedPx((i + 0.5) * TILE, (j + 0.5) * TILE), `${bc.map} ${i},${j}`).toBe(
              true,
            );
      const nen = nenGame(bc);
      const lech: string[] = [];
      for (let i = 0; i < nen.length; i++) {
        const x = i % m.def.w;
        const y = Math.floor(i / m.def.w);
        if (m.tileAt(x, y) !== nen[i]) lech.push(`${x},${y}`);
      }
      expect(lech, bc.map).toEqual([]);
    }
  });

  it("bố cục chỉ có hình: mọi ô nhà, tường, trụ cổng đều chặn trong tệp bản đồ; trục đường và cửa thì thông", () => {
    const ds = (BO_CUC as readonly BoCuc[]).filter((bc) => bc.chiHinh);
    expect(ds.map((bc) => bc.map)).toEqual(["han_giao_linh", "me_hat_hoang"]);
    for (const bc of ds) {
      const m = getMap(bc.map)!;
      const lech: string[] = [];
      const xet = (o: readonly (readonly [number, number, number, number])[], chan: boolean) => {
        for (const [x, y, w, h] of o)
          for (let j = y; j < y + h; j++)
            for (let i = x; i < x + w; i++)
              if (m.isBlockedPx((i + 0.5) * TILE, (j + 0.5) * TILE) !== chan)
                lech.push(`${i},${j}`);
      };
      xet(
        bc.nha.flatMap((c) => c.chan ?? []),
        true,
      );
      xet([...bc.duong, ...bc.cua], false);
      expect(lech, bc.map).toEqual([]);
      expect(m.def.town.zone, bc.map).toBeDefined();
    }
  });

  it("mọi bản đồ có `walls` đều có mục NPC, đủ mọi NPC của bản đồ đó, và ngược lại", () => {
    const coTuong = MAPS.map((m) => getMap(m.id)!.def)
      .filter((d) => d.walls?.length)
      .map((d) => d.id);
    expect(coTuong.length).toBeGreaterThan(0);
    expect(Object.keys(KHU_DAN_CU_NPC).sort()).toEqual(coTuong.sort());
    for (const id of coTuong)
      expect(Object.keys(KHU_DAN_CU_NPC[id]!).sort(), id).toEqual(
        NPCS.filter((n) => (n.mapId ?? "lac_ha") === id)
          .map((n) => n.id)
          .sort(),
      );
  });
});
