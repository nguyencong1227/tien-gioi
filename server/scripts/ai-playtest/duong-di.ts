// Chọn điểm đi kế tiếp cho bộ chơi thử AI: đường thẳng tới đích thông thì đi thẳng, bị nhà / cây / đá chặn thì đi vòng.
// Trấn kiểu khu dân cư (QUYET_DINH_M3 mục 114) có nhà chặn đường, giữ phím thẳng về phía NPC là kẹt ở tường.
// KHÔNG dùng `findPath` của `nav.ts`: hàm đó dành cho quái, coi khu an toàn là vật chặn.
import { PLAYER_RADIUS, TILE, type GameMap } from "@tien-gioi/shared";
import { gridOf, planPath } from "../../src/balance/search-check";
import { lineClear } from "../../src/systems/nav";

type Diem = { x: number; y: number };

/** Các ô đứng được gần đích nhất (đích có thể nằm sát tường nên ô chứa nó bị tính là chặn). */
function oDich(map: GameMap, dich: Diem): Set<number> {
  const g = gridOf(map);
  const tx = Math.floor(dich.x / TILE);
  const ty = Math.floor(dich.y / TILE);
  for (let r = 0; r <= 2; r++) {
    const o = new Set<number>();
    for (let y = ty - r; y <= ty + r; y++)
      for (let x = tx - r; x <= tx + r; x++)
        if (x >= 0 && y >= 0 && x < g.w && y < g.h && g.free[y * g.w + x]) o.add(y * g.w + x);
    if (o.size > 0) return o;
  }
  return new Set();
}

/**
 * Điểm cần đi tới NGAY LÚC NÀY để tới `dich`: chính `dich` khi đường thẳng thông (hoặc không có đường nào: đi thẳng, hết giờ thì bước báo đỏ),
 * không thì tâm ô xa nhất trên đường vòng mà từ `tu` đi thẳng tới được. Gọi lại mỗi nhịp với vị trí mới.
 */
export function diemKeTiep(map: GameMap, tu: Diem, dich: Diem): Diem {
  if (lineClear(map, tu.x, tu.y, dich.x, dich.y, PLAYER_RADIUS)) return dich;
  const g = gridOf(map);
  const duong = planPath(g, tu.x, tu.y, oDich(map, dich));
  if (!duong) return dich;
  const tam = (c: number): Diem => ({
    x: ((c % g.w) + 0.5) * TILE,
    y: (Math.floor(c / g.w) + 0.5) * TILE,
  });
  let chon: Diem | undefined;
  for (const c of duong.cells.slice(1)) {
    const p = tam(c);
    if (!lineClear(map, tu.x, tu.y, p.x, p.y, PLAYER_RADIUS)) break;
    chon = p;
  }
  // đứng sát góc tường, chưa thấy thẳng ô kế: về tâm ô đang đứng trước rồi mới rẽ
  return chon ?? (duong.cells.length > 1 ? tam(duong.cells[0]!) : dich);
}
