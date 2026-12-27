// Bot chơi thử phải tới được mọi NPC bằng phím WASD, kể cả khi nhà chắn giữa (mục 114). Mô phỏng đúng vòng lặp của `walkToPoint`:
// mỗi nhịp 80 ms chọn điểm, chọn phím, đi một bước bằng `moveWithCollision` thật.
import { describe, expect, it } from "vitest";
import { GameMap, MAPS, PLAYER_RADIUS, TILE, getMap, npcsOfMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { safeSpot } from "../../src/systems/movement";
import { diemKeTiep } from "./duong-di";
import { walkKeysToward } from "./play";

adoptTiledMapFiles();

/** Quãng đi trong một nhịp 80 ms của người mới (150 px/giây) */
const BUOC = 12;
const GAN = 26; // `nearPx` mặc định của `walkToPoint`

type Diem = { x: number; y: number };

/** Số giây tới nơi (Infinity: hết 20 giây mà chưa tới) */
function di(map: GameMap, tu: Diem, dich: Diem, chon = diemKeTiep): number {
  let p = { x: tu.x, y: tu.y };
  for (let nhip = 0; nhip < 250; nhip++) {
    if (Math.hypot(dich.x - p.x, dich.y - p.y) < GAN) return nhip * 0.08;
    const d = chon(map, p, dich);
    const phim = walkKeysToward(d.x - p.x, d.y - p.y).map((k) => k.code);
    const dx = Number(phim.includes("KeyD")) - Number(phim.includes("KeyA"));
    const dy = Number(phim.includes("KeyS")) - Number(phim.includes("KeyW"));
    const n = Math.hypot(dx, dy) || 1;
    p = map.moveWithCollision(p.x, p.y, (dx / n) * BUOC, (dy / n) * BUOC, PLAYER_RADIUS);
  }
  return Infinity;
}

describe("diemKeTiep: bot chơi thử đi vòng qua nhà", () => {
  it("từ tâm trấn tới được MỌI NPC của mọi bản đồ, và từ NPC này sang NPC kia", () => {
    const hong: string[] = [];
    let so = 0;
    for (const { id } of MAPS) {
      const map = getMap(id)!;
      let tu: Diem = safeSpot(map, map.townPx.x, map.townPx.y);
      for (const n of npcsOfMap(id)) {
        const dich = { x: n.x, y: n.y + 20 };
        // NPC ngoài trấn (đường xa): bot không đi bộ tới, bỏ qua
        if (!map.inTown(n.x, n.y)) continue;
        so++;
        if (!Number.isFinite(di(map, tu, dich))) hong.push(`${id}: tới ${n.id}`);
        tu = safeSpot(map, dich.x, dich.y);
      }
    }
    expect(hong).toEqual([]);
    expect(so).toBeGreaterThan(20);
  });

  it("nhà chắn giữa: đi thẳng thì kẹt, đi vòng thì tới", () => {
    const goc = MAPS[0]!;
    const cx = goc.town.cx;
    const cy = goc.town.cy;
    // bức tường ngang dài 7 ô, ngay phía bắc tâm trấn 2 ô, hai đầu gập xuống (giữ phím thẳng thì chui vào túi)
    const map = new GameMap({
      ...goc,
      id: "thu_duong_di",
      walls: [
        { x: cx - 3, y: cy - 3, w: 7, h: 1 },
        { x: cx - 3, y: cy - 2, w: 1, h: 2 },
        { x: cx + 3, y: cy - 2, w: 1, h: 2 },
      ],
    });
    const tu = { x: map.townPx.x, y: map.townPx.y };
    const dich = { x: tu.x, y: tu.y - 5 * TILE };
    expect(di(map, tu, dich, (_m, _t, d) => d)).toBe(Infinity);
    expect(di(map, tu, dich)).toBeLessThan(8);
  });

  it("đường thông thì trả đúng đích", () => {
    const map = getMap(MAPS[0]!.id)!;
    const tu = { x: map.townPx.x, y: map.townPx.y };
    const dich = { x: tu.x + 10, y: tu.y };
    expect(diemKeTiep(map, tu, dich)).toEqual(dich);
  });
});
