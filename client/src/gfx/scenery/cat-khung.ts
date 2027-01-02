/**
 * Cắt cây, đá ngoài khung nhìn (#4016). Phaser không tự bỏ ảnh ngoài màn hình: rừng ~2.000 cây thì khung nào cũng tính và gửi đủ 2.000 hình dù chỉ thấy vài chục.
 * Dùng `cameraFilter` chứ không dùng `visible` (cờ đó của bộ tỉa cây kỳ cảnh, dải soi ngoài biên đọc lại) và không gỡ khỏi danh sách vẽ (gỡ rồi thêm lại làm đổi thứ tự các cây cùng độ sâu).
 */
import { occluderOfImage, type ImageBox } from "./scenery-sprite";

/** Ảnh cắt được: đứng yên từ lúc dựng. */
export interface VatCat extends ImageBox {
  cameraFilter: number;
}
export interface KhungNhin {
  x: number;
  y: number;
  right: number;
  bottom: number;
}

/** Chỉ tính lại khi khung nhìn sang ô khác cỡ này (px). */
export const O_CAT = 64;
/** Chừa thêm mỗi bên (px): rung màn hình dời hình sau khi khung nhìn đã tính. */
export const LE_CAT = 32;

export class CatKhung {
  private vat?: readonly VatCat[];
  private hop = new Float32Array(0);
  private o = "";

  /** Gọi sau khi camera đã chốt khung nhìn `v` của khung hình này; `cam` = `camera.id`. */
  step(vat: readonly VatCat[], v: KhungNhin, cam: number): void {
    const moi = vat !== this.vat || vat.length * 4 !== this.hop.length;
    const x0 = Math.floor(v.x / O_CAT);
    const y0 = Math.floor(v.y / O_CAT);
    const x1 = Math.floor(v.right / O_CAT) + 1;
    const y1 = Math.floor(v.bottom / O_CAT) + 1;
    const o = `${x0},${y0},${x1},${y1}`;
    if (!moi && o === this.o) return;
    this.o = o;
    if (moi) {
      this.vat = vat;
      this.hop = new Float32Array(vat.length * 4);
      vat.forEach((t, i) => {
        const b = occluderOfImage(t);
        const tren = b.baseY - b.h;
        this.hop.set([b.x - b.w / 2, tren, b.x + b.w / 2, tren + t.displayHeight], i * 4);
      });
    }
    const h = this.hop;
    for (let i = 0, k = 0; i < vat.length; i++, k += 4) {
      const thay =
        h[k]! < x1 * O_CAT + LE_CAT &&
        h[k + 1]! < y1 * O_CAT + LE_CAT &&
        h[k + 2]! > x0 * O_CAT - LE_CAT &&
        h[k + 3]! > y0 * O_CAT - LE_CAT;
      vat[i]!.cameraFilter = thay ? 0 : cam;
    }
  }
}

/** Đặt độ sâu CHỈ khi đổi: Phaser xếp lại cả danh sách vẽ sau mỗi lần gán, kể cả gán số cũ. */
export function datSau(o: { depth: number; setDepth(z: number): unknown }, z: number): void {
  if (o.depth !== z) o.setDepth(z);
}
