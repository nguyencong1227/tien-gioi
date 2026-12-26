// Mọi NPC phải ĐI BỘ TỚI ĐƯỢC từ tâm trấn của bản đồ nó đứng (docs/THIET_KE_BAN_DO_TILED.md mục 7.2; #3177 thu hẹp — chỉ phần test, chưa đụng đường rộng/bot).
// Server dựng NPC của phòng từ NPCS (npcs.ts); nếu ai sửa tệp bản đồ khoanh kín một NPC bằng đá/tường thì NPC đó đứng ở chỗ không ai tới được => bị bắt ở đây.
// ĐỘT BIẾN: khoanh một NPC bằng vòng đá => assertion "tới được" ĐỎ đúng NPC đó; chừa khe => VẪN tới (kiểm không quá chặt). Chi tiết chạy thật ở walk-reach.ts.
import { beforeAll, describe, expect, it } from "vitest";
import {
  DEFAULT_MAP_ID,
  GameMap,
  MAPS,
  NPC_BY_ID,
  T,
  TILE,
  bakeTiledMap,
  getMap,
  mapDefFromTiled,
  type TiledMap,
} from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { reachableFromTown } from "./walk-reach";

// Load các tệp Tiled thật (server nhận tệp lúc defineRooms)
beforeAll(() => {
  adoptTiledMapFiles();
});

/** Dựng `GameMap` từ bản đồ thật `id` sau khi sửa lớp logic bằng `edit(đặt ô, w, h)`. */
function mutated(
  id: string,
  edit: (set: (x: number, y: number, t: T) => void, w: number, h: number) => void,
): GameMap {
  const json: TiledMap = structuredClone(bakeTiledMap(getMap(id)!));
  const w = json.width;
  const h = json.height;
  const data = json.layers.find((l) => l.name === "logic")!.data as number[];
  edit(
    (x, y, t) => {
      if (x >= 0 && y >= 0 && x < w && y < h) data[y * w + x] = 1 + t;
    },
    w,
    h,
  );
  return new GameMap(mapDefFromTiled(json, TILE));
}

describe("Mọi NPC đều tới được từ tâm trấn (bản đồ thật)", () => {
  for (const def of MAPS) {
    const list = Object.values(NPC_BY_ID).filter((n) => (n.mapId ?? DEFAULT_MAP_ID) === def.id);
    if (list.length === 0) continue;
    it(`${def.id}: ${list.length} NPC tới được từ tâm trấn`, () => {
      const map = getMap(def.id)!;
      for (const n of list) {
        expect(
          reachableFromTown(map, n.x, n.y),
          `${def.id}/${n.id} @(${n.x},${n.y}) không tới được từ tâm trấn`,
        ).toBe(true);
      }
    });
  }
});

describe("ĐỘT BIẾN: khoanh NPC bằng đá => không tới được (test có răng, không quá chặt)", () => {
  // duoc_su (Dược sư) ở Lạc Hà: xa tâm trấn đủ để vòng đá cách 3 ô khoanh kín mà không đè lên nguồn loang (tâm trấn).
  const npc = NPC_BY_ID["duoc_su"]!;
  const tx = Math.floor(npc.x / TILE);
  const ty = Math.floor(npc.y / TILE);

  it("bản đồ thật: duoc_su tới được (điểm tựa)", () => {
    expect(reachableFromTown(getMap("lac_ha")!, npc.x, npc.y)).toBe(true);
  });

  it("ĐỘT BIẾN: vòng đá cách 3 ô khoanh duoc_su => KHÔNG tới được", () => {
    const walled = mutated("lac_ha", (set) => {
      for (let y = ty - 3; y <= ty + 3; y++)
        for (let x = tx - 3; x <= tx + 3; x++)
          if (Math.max(Math.abs(x - tx), Math.abs(y - ty)) === 3) set(x, y, T.Rock);
    });
    expect(reachableFromTown(walled, npc.x, npc.y)).toBe(false);
  });

  it("ĐIỀU KHIỂN: cùng vòng đá nhưng chừa khe 2 ô phía nam (hướng trấn) thì VẪN tới được", () => {
    const gap = mutated("lac_ha", (set) => {
      for (let y = ty - 3; y <= ty + 3; y++)
        for (let x = tx - 3; x <= tx + 3; x++)
          if (
            Math.max(Math.abs(x - tx), Math.abs(y - ty)) === 3 &&
            !(y === ty + 3 && (x === tx || x === tx + 1))
          )
            set(x, y, T.Rock);
    });
    expect(reachableFromTown(gap, npc.x, npc.y)).toBe(true);
  });
});
