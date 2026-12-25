/** Lớp vẽ sinh vật nền: giữ con vật của các ô quanh khung nhìn, mỗi con một hình (thêm bóng đất khi đang bay). */
import type Phaser from "phaser";
import type { GameMap } from "@tien-gioi/shared";
import { Critter, CRITTER_CELL, homeAt } from "./critter-plan";
import { CRITTER_SHEET } from "./critter-sheet";

/** Trần số con cùng lúc, mọi cỡ khung nhìn. */
export const CRITTER_MAX = 12;
/** Vành ngoài khung nhìn (px): con vật có mặt trước khi vào màn hình; ra khỏi hai lần vành thì bỏ. */
export const CRITTER_PAD = 120;
export const CRITTER_TEX = "critters";

interface Shown {
  c: Critter;
  im: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
}

export class CritterLayer {
  private readonly shown = new Map<string, Shown>();
  /** Ô đang trong vành mà không có con nào: khỏi tính lại mỗi khung. */
  private readonly empty = new Set<string>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: GameMap,
    private readonly rows: readonly number[],
    /** Chạy sau khi gỡ hết hình (chỗ dựng lớp gỡ texture). */
    private readonly onDestroy?: () => void,
  ) {}

  get count(): number {
    return this.shown.size;
  }

  /** Con vật đang hiện (script chụp / kiểm). */
  get critters(): Critter[] {
    return [...this.shown.values()].map((s) => s.c);
  }

  step(now: number, dt: number, px: number, py: number): void {
    if (!this.scene.textures.exists(CRITTER_TEX)) return; // ảnh nhúng còn đang giải mã
    const v = this.scene.cameras.main.worldView;
    if (v.width <= 0 || v.height <= 0) return;
    const P = CRITTER_PAD;
    const near = (x: number, y: number, pad: number) =>
      x >= v.x - pad && y >= v.y - pad && x <= v.x + v.width + pad && y <= v.y + v.height + pad;
    for (const [k, s] of this.shown) {
      const h = s.c.home;
      if (near(h.x, h.y, P * 2) || (s.c.state !== "away" && near(s.c.x, s.c.y, P))) continue;
      s.im.destroy();
      s.shadow.destroy();
      this.shown.delete(k);
    }
    if (this.empty.size > 400) this.empty.clear();
    const C = CRITTER_CELL;
    for (let cy = Math.floor((v.y - P) / C); cy * C <= v.y + v.height + P; cy++)
      for (let cx = Math.floor((v.x - P) / C); cx * C <= v.x + v.width + P; cx++) {
        const k = `${cx},${cy}`;
        if (this.shown.size >= CRITTER_MAX || this.shown.has(k) || this.empty.has(k)) continue;
        const home = homeAt(this.map, this.rows, cx, cy);
        if (!home) this.empty.add(k);
        else if (near(home.x, home.y, P))
          this.shown.set(k, this.show(new Critter(this.map, home, now)));
      }
    for (const { c, im, shadow } of this.shown.values()) {
      c.step(now, dt, px, py);
      const vis = c.alpha > 0.02;
      im.setVisible(vis);
      const shade = c.z > 1 || c.shade;
      shadow.setVisible(vis && shade);
      if (!vis) continue;
      const row = c.home.row * CRITTER_SHEET.cols;
      im.setPosition(Math.round(c.x), Math.round(c.y - c.z))
        .setFrame(row + c.frame)
        .setFlipX(c.left)
        .setAlpha(c.alpha)
        .setDepth(c.y + c.z);
      if (shade)
        shadow
          .setPosition(Math.round(c.x), Math.round(c.y))
          .setAlpha(c.alpha)
          .setDepth(c.y - 1);
    }
  }

  private show(c: Critter): Shown {
    const S = CRITTER_SHEET;
    const row = c.home.row * S.cols;
    const mk = (f: number) =>
      this.scene.add
        .image(c.x, c.y, CRITTER_TEX, row + f)
        .setOrigin(S.ax / S.w, S.ay / S.h)
        .setVisible(false);
    return { c, shadow: mk(S.shadow), im: mk(0) };
  }

  destroy(): void {
    for (const { im, shadow } of this.shown.values()) {
      im.destroy();
      shadow.destroy();
    }
    this.shown.clear();
    this.empty.clear();
    this.onDestroy?.();
  }
}
