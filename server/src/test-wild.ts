// Chỗ đứng ngoài hoang cho test, tìm từ bản đồ thật thay vì viết sẵn toạ độ: bản đồ sửa tay thêm nhà, tường hay nới vùng trấn thì test vẫn đứng đúng chỗ (mục 114).
import { PLAYER_RADIUS, TILE, type GameMap } from "@tien-gioi/shared";

/**
 * Tâm của bãi trống GẦN TRẤN NHẤT mà mọi điểm trong bán kính `r` px đều đi được, ngoài vùng an toàn và có nguy hiểm (`dangerAt` > 0).
 * Tất định theo bản đồ; không có chỗ nào thì ném lỗi, để test không chạy ở chỗ sai.
 */
export function choHoang(map: GameMap, r: number): { x: number; y: number } {
  const trong = (x: number, y: number) =>
    !map.circleBlocked(x, y, PLAYER_RADIUS) && !map.inSafe(x, y) && map.dangerAt(x, y) > 0;
  const bai = (x: number, y: number) => {
    for (let j = -r; j <= r; j += TILE / 2)
      for (let i = -r; i <= r; i += TILE / 2)
        if (i * i + j * j <= r * r && !trong(x + i, y + j)) return false;
    return trong(x, y);
  };
  const { x: tx, y: ty } = map.townPx;
  const o: { x: number; y: number; d: number }[] = [];
  for (let y = r + TILE / 2; y < map.worldH - r; y += TILE)
    for (let x = r + TILE / 2; x < map.worldW - r; x += TILE)
      o.push({ x, y, d: (x - tx) ** 2 + (y - ty) ** 2 });
  o.sort((a, b) => a.d - b.d);
  const cho = o.find((c) => bai(c.x, c.y));
  if (!cho) throw new Error(`choHoang: bản đồ '${map.def.id}' không có bãi hoang bán kính ${r}`);
  return { x: cho.x, y: cho.y };
}
