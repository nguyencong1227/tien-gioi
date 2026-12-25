/** Điểm vào của chunk sinh vật nền (nạp lười từ `CritterHost`). */
import type Phaser from "phaser";
import type { GameMap } from "@tien-gioi/shared";
import { CRITTER_TEX, CritterLayer } from "./critter-layer";
import { speciesOf } from "./critter-plan";
import { CRITTER_PNG, CRITTER_ROWS, CRITTER_SHEET } from "./critter-sheet";

/** Lớp sinh vật của bản đồ `map`; bản đồ không có loài nào thì `null`. */
export function createCritters(scene: Phaser.Scene, map: GameMap): CritterLayer | null {
  const rows = speciesOf(map.def.id);
  if (!rows.length) return null;
  if (!scene.textures.exists(CRITTER_TEX)) {
    const { w, h, cols } = CRITTER_SHEET;
    const img = new Image();
    img.onload = () => {
      if (scene.textures.exists(CRITTER_TEX)) return;
      const tex = scene.textures.addImage(CRITTER_TEX, img);
      for (let i = 0; i < cols * CRITTER_ROWS.length; i++)
        tex?.add(i, 0, (i % cols) * w, Math.floor(i / cols) * h, w, h);
    };
    img.src = CRITTER_PNG;
  }
  return new CritterLayer(scene, map, rows);
}
