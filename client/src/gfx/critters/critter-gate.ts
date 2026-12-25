/**
 * Cổng của sinh vật nền (#2901, mục 100.4): phần DUY NHẤT nằm trong gói cảnh. Hình, kế hoạch và lớp vẽ (`critter-pack.ts`) là chunk riêng, chỉ tải khi thật sự dùng.
 * Sinh vật nền thuần hình: không va chạm, không chọn được, không phải quái, máy chủ không biết tới.
 */
import type Phaser from "phaser";
import type { GameMap } from "@tien-gioi/shared";
import type { Tier } from "../quality";
import type { CritterLayer } from "./critter-layer";

/** Người dùng đã duyệt sinh vật nền chưa: duyệt thì đổi thành `true`. */
export const CRITTERS_APPROVED: boolean = false;

/** `?sinhvat=1` xem trước, `?sinhvat=0` tắt, còn lại theo việc duyệt. */
export function crittersSwitch(search: string): boolean {
  const v = new URLSearchParams(search).get("sinhvat");
  return v === "1" || (v !== "0" && CRITTERS_APPROVED);
}

type Quality = { tier: Tier; reducedMotion: boolean };
type Pack = {
  createCritters(scene: Phaser.Scene, map: GameMap): CritterLayer | null;
};

/** Giữ lớp sinh vật của cảnh: tải chunk khi cần, dựng lại khi đổi bản đồ, gỡ khi hạ xuống bậc Thấp / bật giảm chuyển động. */
export class CritterHost {
  layer: CritterLayer | null = null;
  private map?: GameMap;
  private pack?: Pack;
  private loading = false;
  private readonly on: boolean;

  constructor(
    search: string,
    private readonly load: () => Promise<Pack> = () => import("./critter-pack"),
  ) {
    this.on = crittersSwitch(search);
  }

  /** Gọi mỗi khung hình; (px, py) là chỗ người chơi đang đứng. */
  step(
    scene: Phaser.Scene,
    map: GameMap,
    q: Quality,
    now: number,
    dt: number,
    px: number,
    py: number,
  ): void {
    if (!this.on) return;
    if (q.tier === "low" || q.reducedMotion) return this.destroy();
    if (!this.pack) {
      if (this.loading) return;
      this.loading = true; // tải lỗi thì thôi, không thử lại mỗi khung
      void this.load().then(
        (p) => (this.pack = p),
        () => {},
      );
      return;
    }
    if (this.map !== map) {
      this.destroy();
      this.map = map;
      this.layer = this.pack.createCritters(scene, map);
    }
    this.layer?.step(now, dt, px, py);
  }

  destroy(): void {
    this.layer?.destroy();
    this.layer = null;
    this.map = undefined;
  }
}
