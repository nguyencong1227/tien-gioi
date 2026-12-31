/** Hình của thế cục trên cảnh (mục 121 B2, #3495): gom các lớp để `WorldScene` chỉ nối một chỗ. Nạp lười khi phòng có tin `theCuc` đầu tiên. */
import type Phaser from "phaser";
import type { TheCucMsg } from "@tien-gioi/shared";
import type { loadStrip } from "../strip-sheet";
import { DoBay } from "./do-bay";
import { PhuTroi } from "./phu-troi";
import { SatKhi, type QuaiCanh } from "./sat-khi";

export interface TheCucKhung {
  msg: TheCucMsg;
  mapId: string;
  now: number;
  deltaMs: number;
  /** Độ sâu lớp phủ trên cùng. */
  depth: number;
  /** Bậc Thấp: bỏ mép tối và quầng đèn, mỗi hình một khung. */
  thap: boolean;
  itDong: boolean;
  /** Canvas2D không nhuộm màu ảnh được: không phủ trời, các hình khác vẫn vẽ. */
  nhuom: boolean;
  quai: Iterable<QuaiCanh>;
}

export class TheCucCanh {
  private readonly troi: PhuTroi;
  private readonly satKhi: SatKhi;
  private readonly doBay: DoBay;

  constructor(scene: Phaser.Scene, vaoLuc: number, nap?: typeof loadStrip) {
    this.troi = new PhuTroi(scene, vaoLuc);
    this.satKhi = new SatKhi(scene, nap);
    this.doBay = new DoBay(scene, nap);
  }

  /** Vào phòng khác. */
  vao(now: number): void {
    this.troi.vao(now);
    this.doBay.destroy();
  }

  step(k: TheCucKhung): void {
    this.troi.step(k.msg, k.mapId, k.now, k.deltaMs, k.depth, !k.thap, k.nhuom);
    this.satKhi.step(this.troi.muc("huyet_nguyet"), k.quai, k.now, k.thap, k.itDong);
    this.doBay.step(k);
  }

  destroy(): void {
    this.troi.destroy();
    this.satKhi.destroy();
    this.doBay.destroy();
  }
}
