/** Điểm vào của chunk sinh vật nền (nạp lười từ `CritterHost`). */
import type Phaser from "phaser";
import type { GameMap } from "@tien-gioi/shared";
import { CRITTER_TEX, CritterLayer } from "./critter-layer";
import { speciesOf } from "./critter-plan";
import { CRITTER_SHEET } from "./critter-sheet";

/** Ảnh đang giải mã cho lớp hiện tại; lớp bị gỡ giữa chừng thì ảnh về tới cũng bỏ. */
let pending: HTMLImageElement | undefined;

/** Lớp sinh vật của bản đồ `map`; bản đồ không có loài nào thì `null`. Chỉ giữ trong bộ nhớ các hàng hình của loài có ở bản đồ này; gỡ lớp là gỡ luôn hình. */
export function createCritters(scene: Phaser.Scene, map: GameMap): CritterLayer | null {
  const rows = speciesOf(map.def.id);
  if (!rows.length) return null;
  const { w, h, cols } = CRITTER_SHEET;
  const img = new Image();
  pending = img;
  img.onload = () => {
    if (pending !== img || scene.textures.exists(CRITTER_TEX)) return;
    const tex = scene.textures.createCanvas(CRITTER_TEX, cols * w, rows.length * h);
    if (!tex) return;
    rows.forEach((row, y) => {
      tex.context.drawImage(img, 0, row * h, cols * w, h, 0, y * h, cols * w, h);
      // số khung giữ theo tờ gốc: lớp vẽ không cần biết hàng nào đang có
      for (let i = 0; i < cols; i++) tex.add(row * cols + i, 0, i * w, y * h, w, h);
    });
    tex.refresh();
  };
  img.src = "/assets/sinh-vat/sinh-vat.png";
  return new CritterLayer(scene, map, rows, () => {
    pending = undefined;
    if (scene.textures.exists(CRITTER_TEX)) scene.textures.remove(CRITTER_TEX);
  });
}
