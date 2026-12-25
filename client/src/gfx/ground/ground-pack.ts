/** Điểm vào của chunk nền tự nhiên (nạp lười từ `WorldScene.startGround`). */
import type Phaser from "phaser";
import type { GameMap } from "@tien-gioi/shared";
import { GroundLayer } from "./ground-layer";
import { GROUND_PALETTES } from "./ground-palette";

/** Dựng nền tự nhiên của vùng `groundId`; vùng chưa có bảng màu thì `null` (giữ nền cũ). `half` (bậc Thấp và Vừa, `groundHalf`): texture nửa độ phân giải. */
export function createGround(
  scene: Phaser.Scene,
  map: GameMap,
  groundId: string,
  half = false,
): GroundLayer | null {
  if (!Object.prototype.hasOwnProperty.call(GROUND_PALETTES, groundId)) return null;
  return new GroundLayer(scene, map, GROUND_PALETTES[groundId]!, half);
}
