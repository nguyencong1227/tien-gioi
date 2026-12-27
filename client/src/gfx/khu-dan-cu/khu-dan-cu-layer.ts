/**
 * Lớp vẽ khu dân cư (mục 114, #3175): nhà, tường, cổng, đồ và cây của một bản đồ, đọc từ `assets/khu-dan-cu/<bản đồ>.{json,png}`.
 * Chỉ là hình: va chạm nằm ở `shared/`. Mọi bậc máy đều vẽ tờ chính (mỗi hình một khung); tờ chuyển động chỉ tải khi được phép chạy hình.
 */
import type Phaser from "phaser";
import { ISLAND_SHADOW_DEPTH } from "../ground/sky-island";
import { DAT_DEPTH } from "../ky-canh/ky-canh-layer";
import type { Occluder } from "../scenery/occlusion";
import {
  KHU_DAN_CU_BONG,
  KHU_DAN_CU_SCALE,
  type KhuDanCuData,
  type KhuDanCuTo,
  type KhuDanCuVat,
} from "./data";

const BONG_KEY = "khu-dan-cu:bong";
const BONG_W = 128;
const BONG_H = 32;

/** Một hình đứng cho bộ che người: `mo` = đủ cao để phải mờ đi, còn lại chỉ dùng để nâng đồ rơi nằm khuất phía sau. */
export interface VatChe {
  readonly im: Phaser.GameObjects.Image;
  readonly o: Occluder;
  readonly mo: boolean;
}

/** Hộp che của một vật đứng. Lấy theo độ sâu `z`, không theo điểm neo: tường dọc neo ở đầu nam nhưng xếp lớp theo đầu bắc, nên gần như không che ai. */
export function hopChe(m: KhuDanCuVat, to: KhuDanCuTo): Occluder | null {
  const k = to.khung[m.v];
  if (!k || m.z === "dat") return null;
  const w = k.o[0]![2];
  const nx = m.lat ? w - k.neo[0] : k.neo[0];
  const tren = m.y - k.neo[1] * KHU_DAN_CU_SCALE;
  return {
    x: m.x + (w / 2 - nx) * KHU_DAN_CU_SCALE,
    baseY: m.z,
    w: w * KHU_DAN_CU_SCALE,
    h: Math.max(0, m.z - tren),
  };
}

/** Khung thứ mấy ở giây `t`. */
export function khungLuc(m: KhuDanCuVat, soKhung: number, t: number): number {
  if (!m.cap || soKhung < 2) return 0;
  return (Math.floor(t * m.cap) + Math.round((m.pha ?? 0) * soKhung)) % soKhung;
}

/** Đưa ảnh vào kho texture kèm các khung `<tên>:<i>`; ảnh sai cỡ thì bỏ. */
function themTo(
  scene: Phaser.Scene,
  key: string,
  img: { width: number; height: number },
  to: KhuDanCuTo,
): boolean {
  if (img.width !== to.w || img.height !== to.h) return false;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.addImage(key, img as HTMLImageElement);
  if (!tex) return false;
  for (const [ten, k] of Object.entries(to.khung))
    k.o.forEach((r, i) => tex.add(`${ten}:${i}`, 0, r[0], r[1], r[2], r[3]));
  return true;
}

async function taiAnh(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

export class KhuDanCuLayer {
  private readonly ims: {
    im: Phaser.GameObjects.Image;
    bong: Phaser.GameObjects.Image[];
    m: KhuDanCuVat;
    /** Hình mà nó gắn vào. */
    cha?: Phaser.GameObjects.Image;
    khung: number;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  }[] = [];
  /** Mọi vật ĐỨNG, cho bộ mờ che người và độ sâu đồ rơi. */
  readonly che: VatChe[] = [];
  private readonly dongKey: string;
  /** Tờ chuyển động: `chua` tải, `dang` tải, `co`, `hong` (không thử lại, hình đứng yên vẫn đủ). */
  private dong: "chua" | "dang" | "co" | "hong" = "chua";
  private huy = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly key: string,
    private readonly data: KhuDanCuData,
    private readonly taiDong: () => Promise<HTMLImageElement>,
  ) {
    this.dongKey = `${key}:dong`;
    if (!scene.textures.exists(BONG_KEY)) {
      const c = scene.textures.createCanvas(BONG_KEY, BONG_W, BONG_H);
      if (c) {
        c.context.ellipse(BONG_W / 2, BONG_H / 2, BONG_W / 2, BONG_H / 2, 0, 0, Math.PI * 2);
        c.context.fill();
        c.refresh();
      }
    }
    const theoSo: (Phaser.GameObjects.Image | undefined)[] = [];
    for (const [i, m] of data.vat.entries()) {
      if (!data.khung[m.v]) continue;
      const im = scene.add
        .image(m.x, m.y, key, `${m.v}:0`)
        .setScale(KHU_DAN_CU_SCALE)
        .setFlipX(m.lat === true)
        .setDepth(m.z === "dat" ? DAT_DEPTH : m.z);
      theoSo[i] = im;
      this.neo(im, m, data);
      const b = im.getBounds();
      const cha = m.theo === undefined ? undefined : theoSo[m.theo];
      const bong: Phaser.GameObjects.Image[] = [];
      const o = { im, m, cha, bong, khung: 0, x0: b.x, y0: b.y, x1: b.right, y1: b.bottom };
      for (const s of [m.bong, m.bong2]) {
        if (!s) continue;
        bong.push(
          scene.add
            .image(s[0], s[1], BONG_KEY)
            .setScale((s[2] * 2) / BONG_W, (s[3] * 2) / BONG_H)
            .setDepth(ISLAND_SHADOW_DEPTH)
            .setAlpha(KHU_DAN_CU_BONG),
        );
        o.x0 = Math.min(o.x0, s[0] - s[2]);
        o.y0 = Math.min(o.y0, s[1] - s[3]);
        o.x1 = Math.max(o.x1, s[0] + s[2]);
        o.y1 = Math.max(o.y1, s[1] + s[3]);
      }
      this.ims.push(o);
      const h = m.theo === undefined ? hopChe(m, data) : null;
      if (h) this.che.push({ im, o: h, mo: m.che === true });
    }
  }

  private neo(im: Phaser.GameObjects.Image, m: KhuDanCuVat, to: KhuDanCuTo): void {
    const k = to.khung[m.v]!;
    const [, , w, h] = k.o[0]!;
    im.setOrigin((m.lat ? w - k.neo[0] : k.neo[0]) / w, k.neo[1] / h);
  }

  get count(): number {
    return this.ims.length;
  }

  /** Tờ chuyển động đang dùng hay không (cho script kiểm). */
  get coDong(): boolean {
    return this.dong === "co";
  }

  /** Đổi các hình có `cap` sang tờ `to`. */
  private doiTo(key: string, to: KhuDanCuTo): void {
    for (const o of this.ims) {
      if (!o.m.cap || !to.khung[o.m.v]) continue;
      o.khung = 0;
      o.im.setTexture(key, `${o.m.v}:0`);
      this.neo(o.im, o.m, to);
    }
  }

  /** Bật / tắt tờ chuyển động khi đổi bậc đồ hoạ hoặc giảm chuyển động lúc đang chơi. */
  private syncDong(muon: boolean): void {
    if (!muon) {
      if (this.dong !== "co") return;
      this.dong = "chua";
      this.doiTo(this.key, this.data);
      this.scene.textures.remove(this.dongKey);
    } else if (this.dong === "chua") {
      this.dong = "dang";
      this.taiDong()
        .then((img) => {
          if (this.huy) return;
          this.dong = themTo(this.scene, this.dongKey, img, this.data.dong) ? "co" : "hong";
          if (this.dong === "co") this.doiTo(this.dongKey, this.data.dong);
        })
        .catch(() => {
          this.dong = "hong";
        });
    }
  }

  /** Mỗi khung hình. `chay` = được chạy hình (không phải bậc Thấp, không giảm chuyển động). Alpha là việc của bộ mờ che người: ở đây chỉ chép cho hình gắn trên nhà. */
  step(now: number, chay: boolean): void {
    this.syncDong(chay);
    const v = this.scene.cameras.main.worldView;
    for (const o of this.ims) {
      const thay = v.right > o.x0 && v.x < o.x1 && v.bottom > o.y0 && v.y < o.y1;
      if (o.im.visible !== thay) {
        o.im.setVisible(thay);
        for (const g of o.bong) g.setVisible(thay);
      }
      if (thay && o.cha && o.im.alpha !== o.cha.alpha) o.im.setAlpha(o.cha.alpha);
      if (!thay || !chay || this.dong !== "co" || !o.m.cap) continue;
      const k = khungLuc(o.m, this.data.dong.khung[o.m.v]?.o.length ?? 1, now / 1000);
      if (k === o.khung) continue;
      o.khung = k;
      o.im.setFrame(`${o.m.v}:${k}`, false, false);
    }
  }

  destroy(): void {
    this.huy = true;
    for (const o of this.ims) {
      o.im.destroy();
      for (const g of o.bong) g.destroy();
    }
    this.ims.length = 0;
    this.che.length = 0;
    for (const k of [this.key, this.dongKey, BONG_KEY])
      if (this.scene.textures.exists(k)) this.scene.textures.remove(k);
  }
}

/** Tải JSON + tờ chính rồi dựng lớp; `con()` sai (đã đổi bản đồ) hoặc tệp hỏng thì `null`. */
export async function taiKhuDanCu(
  scene: Phaser.Scene,
  mapId: string,
  con: () => boolean,
): Promise<KhuDanCuLayer | null> {
  const goc = `/assets/khu-dan-cu/${mapId}`;
  const [r, img] = await Promise.all([fetch(`${goc}.json`), taiAnh(`${goc}.png`)]);
  if (!r.ok) return null;
  const data = (await r.json()) as KhuDanCuData;
  const key = `khu-dan-cu:${mapId}`;
  if (!con() || !themTo(scene, key, img, data)) return null;
  return new KhuDanCuLayer(scene, key, data, () => taiAnh(`${goc}-dong.png`));
}
