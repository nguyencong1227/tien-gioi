/** Đồ lễ hội và dấu báo thú triều bày quanh trấn (#3495): đèn, cờ, trống, hoa đăng; đài lửa, cự mã. Dựng khi có sự kiện ở bản đồ đang đứng, tan thì gỡ hết. */
import type Phaser from "phaser";
import { TILE, type TheCucMsg } from "@tien-gioi/shared";
import type { loadStrip } from "../strip-sheet";
import { boDatCan, CHO_DAT, type VatDat } from "./cho-dat";
import { KhoTo, khungCua, PHONG, TO_HINH, type TenTo } from "./to-hinh";

/** Hiện / mờ dần trong chừng này. */
export const DO_BAY_HIEN_MS = 900;
/** Dấu chân: sát đất, dưới bóng. Hoa đăng: trên lớp phủ sát đất (-4,6) để còn sáng, dưới vùng chiêu (-4,5). */
export const DO_BAY_DAT = -7.4;
export const DO_BAY_NUOC = -4.55;
export const QUANG_KEY = "the-cuc:quang";
const QUANG_CO = 64;
const QUANG_MO = 0.5;

interface Vat {
  d: VatDat;
  im: Phaser.GameObjects.Image;
}

export interface DoBayKhung {
  msg: TheCucMsg;
  mapId: string;
  now: number;
  deltaMs: number;
  /** Độ sâu lớp phủ trời trên cùng: thiên đăng nằm ngay dưới, quầng đèn ngay trên. */
  depth: number;
  /** Bậc Thấp: một khung, không quầng đèn. */
  thap: boolean;
  itDong: boolean;
}

export class DoBay {
  private khoa: string | null = null;
  private hien = 0;
  private kho?: KhoTo;
  private vats: Vat[] = [];
  private quangs: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly nap?: typeof loadStrip,
  ) {}

  step(k: DoBayKhung): void {
    const can = boDatCan(k.msg, k.mapId);
    const con = can !== null && can === this.khoa;
    if (!con && this.vats.length) {
      this.hien = Math.max(0, this.hien - k.deltaMs / DO_BAY_HIEN_MS);
      if (this.hien > 0) return this.ve(k);
    }
    if (!con) this.don();
    if (can === null) return;
    this.khoa = can;
    if (this.kho?.doiBac(k.thap)) {
      this.boAnh();
      this.kho.don(k.thap);
    }
    if (!this.vats.length) {
      this.kho ??= this.moKho(can, k.thap);
      if (!this.kho.san(k.now)) return;
      this.dung(can, k);
    }
    this.hien = Math.min(1, this.hien + k.deltaMs / DO_BAY_HIEN_MS);
    this.ve(k);
  }

  private moKho(khoa: string, thap: boolean): KhoTo {
    const tens = [...new Set(CHO_DAT[khoa]!.vat.map((d) => d.to))] as TenTo[];
    const kho = new KhoTo(this.scene, tens, this.nap);
    kho.don(thap);
    return kho;
  }

  private dung(khoa: string, k: DoBayKhung): void {
    const bo = CHO_DAT[khoa]!;
    this.vats = bo.vat.map((d) => {
      const { w, h, neo } = TO_HINH[d.to];
      const y = d.y * TILE;
      const z = d.lop === "dat" ? DO_BAY_DAT : d.lop === "nuoc" ? DO_BAY_NUOC : d.lop === "cao" ? k.depth - 0.1 : y;
      const im = this.scene.add.image(d.x * TILE, y, this.kho!.khoa(d.to), 0).setOrigin(neo[0] / w, neo[1] / h).setScale(PHONG).setDepth(z);
      return { d, im };
    });
    if (k.thap || !bo.quang.length) return;
    this.veToQuang();
    this.quangs = bo.quang.map(([x, y, r]) =>
      this.scene.add.image(x * TILE, y * TILE, QUANG_KEY).setBlendMode("ADD").setDisplaySize(r * 2, r * 1.6).setDepth(k.depth + 0.2));
  } // prettier-ignore

  /** Quầng ấm đậm ở tâm, tan hết ở mép; vẽ sẵn màu nên không cần nhuộm (Canvas2D cũng đúng). */
  private veToQuang(): void {
    if (this.scene.textures.exists(QUANG_KEY)) return;
    const tex = this.scene.textures.createCanvas(QUANG_KEY, QUANG_CO, QUANG_CO);
    if (!tex) return;
    const c = QUANG_CO / 2;
    const g = tex.context.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(0, "rgba(255,176,88,1)");
    g.addColorStop(0.4, "rgba(255,150,64,0.42)");
    g.addColorStop(1, "rgba(255,130,48,0)");
    tex.context.fillStyle = g;
    tex.context.fillRect(0, 0, QUANG_CO, QUANG_CO);
    tex.refresh();
  }

  private ve(k: DoBayKhung): void {
    const yen = k.thap || k.itDong;
    this.vats.forEach(({ d, im }, i) => {
      const f = khungCua(d.to, k.now, i * 3, yen);
      if (`${im.frame.name}` !== `${f}`) im.setFrame(f, false, false);
      im.setAlpha(this.hien);
      // thiên đăng bay lên xuống chầm chậm
      if (d.lop === "cao") im.y = d.y * TILE + (yen ? 0 : Math.sin(k.now / 1400 + i * 1.7) * 6);
    });
    this.quangs.forEach((im, i) =>
      im.setAlpha(this.hien * QUANG_MO * (yen ? 1 : 0.92 + 0.08 * Math.sin(k.now / 210 + i * 2.1))),
    );
  }

  private boAnh(): void {
    for (const { im } of this.vats) im.destroy();
    for (const im of this.quangs) im.destroy();
    this.vats = [];
    this.quangs = [];
    if (this.scene.textures.exists(QUANG_KEY)) this.scene.textures.remove(QUANG_KEY);
  }

  private don(): void {
    this.boAnh();
    this.kho?.destroy();
    this.kho = undefined;
    this.khoa = null;
    this.hien = 0;
  }

  /** Vào phòng khác hoặc đóng cảnh: bỏ ngay, không mờ dần. */
  destroy(): void {
    this.don();
  }
}
