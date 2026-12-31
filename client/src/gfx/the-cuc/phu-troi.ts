/**
 * Màu trời của thế cục (mục 121 B2, #3495; hình duyệt KC-38, KC-40): huyết nguyệt phủ đỏ, lễ hội phủ chạng vạng, chỉ ở bản đồ của sự kiện và chỉ lúc đang diễn ra.
 * Hai ảnh trắng nhuộm màu ở chế độ NHÂN (một sát mặt đất, một trên cùng) và một ảnh tối dần ra mép, dùng lại hai texture của `map-light.ts` nên không tốn thêm bộ nhớ hình.
 * Chỉ là hình: quái mạnh lên hay quầy lễ mở là việc của máy chủ.
 */
import type Phaser from "phaser";
import type { TheCucMsg } from "@tien-gioi/shared";
import { ensureLightTextures, LIGHT_WHITE_KEY, lightRect, VIGNETTE_KEY } from "../map-light";

export interface PhuMau {
  /** Sắc nhân lên cả cảnh và độ đậm của nó (0..1). */
  nhan: number;
  dam: number;
  /** Màu mép màn hình và độ đậm tối đa. */
  vien: number;
  mep: number;
}
/** Chép từ `PHU` ở `client/scripts/the-cuc/do-the-cuc.mjs` (bản đưa duyệt; test canh khớp). */
export const PHU: Readonly<Record<"huyet_nguyet" | "le_hoi", PhuMau>> = {
  huyet_nguyet: { nhan: 0xb85460, dam: 0.88, vien: 0x30040e, mep: 0.55 },
  le_hoi: { nhan: 0x7c80b8, dam: 0.8, vien: 0x141238, mep: 0.35 },
};
export type PhuLoai = keyof typeof PHU;
/** Trời chuyển màu trong chừng này. */
export const PHU_CHUYEN_MS = 2500;
/** Tin tới trong khoảng này sau khi vào phòng: thế cục đang diễn ra sẵn, trời đã đổi màu rồi. */
export const PHU_VAO_MS = 2000;

/** Màu trời phải có ở bản đồ `mapId`; `null` = trời thường. */
export function phuCan(msg: TheCucMsg, mapId: string): PhuLoai | null {
  if (!msg || msg.phase !== "dang_dien" || msg.mapId !== mapId) return null;
  return msg.loai === "huyet_nguyet" || msg.loai === "le_hoi" ? msg.loai : null;
}

/** Màu nhân của `p` ở mức `t` (0 = trắng, không đổi gì). */
export function mauNhan(p: PhuMau, t: number): number {
  const kenh = (s: number) => Math.round(255 - (255 - ((p.nhan >> s) & 255)) * p.dam * t);
  return (kenh(16) << 16) | (kenh(8) << 8) | kenh(0);
}

/** Phần độ đậm mà lớp TRÊN CÙNG gánh: thân, tên và vùng báo đòn chỉ bị nhuộm chừng này nên vẫn đọc rõ. */
export const PHU_TREN = 0.4;
/** Lớp sát đất: trên nền, bóng, bệ và cổng (-5); dưới vùng chiêu (-4,5) và vùng báo đòn (-4). */
export const PHU_DAT_DEPTH = -4.6;

/** Màu hai lớp; nhân với nhau ra đúng `mauNhan(p, t)`, nên mặt đất giữ nguyên màu đã duyệt. */
export function mauHaiLop(p: PhuMau, t: number): { dat: number; tren: number } {
  const du = mauNhan(p, t);
  const tren = mauNhan(p, t * PHU_TREN);
  const chia = (s: number) => Math.round((((du >> s) & 255) * 255) / ((tren >> s) & 255));
  return { dat: (chia(16) << 16) | (chia(8) << 8) | chia(0), tren };
}

/** Mức phủ theo thời gian. Đổi thẳng từ sự kiện này sang sự kiện khác thì nhạt hết màu cũ rồi mới lên màu mới. */
export class PhuChuyen {
  loai: PhuLoai | null = null;
  muc = 0;
  constructor(private vaoLuc: number) {}

  /** Vào phòng khác: trời của phòng cũ không theo sang. */
  vao(now: number): void {
    this.vaoLuc = now;
    this.loai = null;
    this.muc = 0;
  }

  step(can: PhuLoai | null, now: number, deltaMs: number): void {
    if (this.muc === 0) this.loai = can;
    const den = can !== null && can === this.loai ? 1 : 0;
    const buoc = now - this.vaoLuc < PHU_VAO_MS ? 1 : Math.max(0, deltaMs) / PHU_CHUYEN_MS;
    this.muc = den ? Math.min(1, this.muc + buoc) : Math.max(0, this.muc - buoc);
  }
}

export class PhuTroi {
  private readonly chuyen: PhuChuyen;
  private dat?: Phaser.GameObjects.Image;
  private tren?: Phaser.GameObjects.Image;
  private vien?: Phaser.GameObjects.Image;

  constructor(
    private readonly scene: Phaser.Scene,
    vaoLuc: number,
  ) {
    this.chuyen = new PhuChuyen(vaoLuc);
  }

  vao(now: number): void {
    this.chuyen.vao(now);
  }

  /** Mỗi khung hình. `depth` (lớp trên cùng): ngay dưới lớp ánh sáng của bản đồ. `mep`: có vẽ mép tối không (bậc Thấp bỏ cho nhẹ). */
  step(msg: TheCucMsg, mapId: string, now: number, deltaMs: number, depth: number, mep: boolean, nhuom = true): void {
    const c = this.chuyen;
    c.step(phuCan(msg, mapId), now, deltaMs);
    const cam = this.scene.cameras.main;
    const r = nhuom && c.loai && c.muc > 0 ? lightRect(cam.width, cam.height, cam.displayWidth, cam.displayHeight) : null;
    if (!r || !c.loai) return this.destroy();
    const p = PHU[c.loai];
    const mau = mauHaiLop(p, c.muc);
    this.dat ??= this.them(LIGHT_WHITE_KEY).setBlendMode("MULTIPLY").setDepth(PHU_DAT_DEPTH);
    this.dat.setTint(mau.dat).setPosition(r.x, r.y).setDisplaySize(r.w, r.h);
    this.tren ??= this.them(LIGHT_WHITE_KEY).setBlendMode("MULTIPLY");
    this.tren.setTint(mau.tren).setDepth(depth).setPosition(r.x, r.y).setDisplaySize(r.w, r.h);
    if (!mep) {
      this.vien?.destroy();
      this.vien = undefined;
      return;
    }
    this.vien ??= this.them(VIGNETTE_KEY);
    this.vien.setTint(p.vien).setAlpha(p.mep * c.muc).setDepth(depth + 0.5).setPosition(r.x, r.y).setDisplaySize(r.w, r.h);
  } // prettier-ignore

  /** Mức phủ hiện tại nếu trời đang mang màu của `loai`, để hình khác lên xuống cùng nhịp. */
  muc(loai: PhuLoai): number {
    return this.chuyen.loai === loai ? this.chuyen.muc : 0;
  }

  private them(key: string): Phaser.GameObjects.Image {
    ensureLightTextures(this.scene);
    return this.scene.add.image(0, 0, key).setScrollFactor(0).setOrigin(0.5);
  }

  destroy(): void {
    this.dat?.destroy();
    this.tren?.destroy();
    this.vien?.destroy();
    this.dat = this.tren = this.vien = undefined;
  }
}
