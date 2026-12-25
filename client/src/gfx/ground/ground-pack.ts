/** Điểm vào của chunk nền tự nhiên (nạp lười từ `WorldScene.startGround`). */
import type Phaser from "phaser";
import type { GameMap } from "@tien-gioi/shared";
import { GroundLayer } from "./ground-layer";
import { GROUND_PALETTES } from "./ground-palette";

/** Dựng nền tự nhiên của vùng `artId`; vùng chưa có bảng màu thì `null` (giữ nền cũ). `half` (bậc Thấp và Vừa, `groundHalf`): texture nửa độ phân giải. */
export function createGround(
  scene: Phaser.Scene,
  map: GameMap,
  artId: string,
  half = false,
): GroundLayer | null {
  if (!Object.prototype.hasOwnProperty.call(GROUND_PALETTES, artId)) return null;
  return new GroundLayer(scene, map, GROUND_PALETTES[artId]!, half);
}
