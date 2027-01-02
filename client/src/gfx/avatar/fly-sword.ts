// PHI KIẾM dưới chân người ngự kiếm và vệt gió khi bay tới (mục 138.6; tờ và bảng sinh bằng `client/scripts/avatar/phi-kiem.mjs`, quy ước ở `docs/art/NGOAI_HINH_LOP.md` mục 13).
// Chỉ tải khi thấy người đang bay; chưa tải xong / mất mạng thì chỉ thiếu kiếm, người vẫn bay. Mỗi cặp màu kiếm một texture (0,78 MB), giữ tối đa `MAX_COLORS` màu.
import type Phaser from "phaser";
import type { RawImage } from "./compose";
import { bakedRowOf8, type Dir4, type Dir8 } from "./dir8";
import { recolor, type DyePalette } from "./dye";
import { decodePngUrl, fetchJsonUrl } from "./layer-store";

const BASE = "/assets/avatar-v2-fx/40x52/";
export const SWORD_RETRY_MS = 30_000;
/** Số màu kiếm giữ cùng lúc; quá thì bỏ màu không ai đang dùng. */
export const MAX_COLORS = 6;

interface Cell {
  o: [number, number];
  cot: number;
  neo: [number, number];
}
/** `phi-kiem.json`. */
export interface SwordTable {
  huong: string[];
  kiem: Cell;
  gio: Cell;
  /** `[cột, x, y, 1?]` so với chỗ đứng dưới đất; `1` = vẽ trên người; `null` = không có kiếm. */
  khung: Record<string, Record<string, ([number, number, number, 1?] | null)[]>>;
}
export interface SwordSpot {
  /** Số ô trong tờ (hàng x số cột + cột). */
  frame: number;
  x: number;
  y: number;
  flip: boolean;
  front: boolean;
  /** Ô vệt gió, -1 = không có. */
  wind: number;
}

/** Ô kiếm của khung `idx` động tác `state` nhìn từ `dir`; `null` = khung này không có kiếm (hoặc bảng thiếu). */
export function swordSpot(
  t: SwordTable,
  state: string,
  dir: Dir4 | Dir8,
  idx: number,
): SwordSpot | null {
  const { row, flip } = bakedRowOf8(dir);
  const k = t.khung[state]?.[row]?.[idx];
  const r = t.huong.indexOf(row);
  if (!k || r < 0) return null;
  return {
    frame: r * t.kiem.cot + k[0],
    x: flip ? 0 - k[1] : k[1],
    y: k[2],
    flip,
    front: k[3] === 1,
    wind: state === "ngu_bay" ? r * t.gio.cot + (idx % t.gio.cot) : -1,
  };
}

/** Phần của thực thể mà lớp này cần. */
export interface Flyer {
  root: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Sprite;
  flySword?: Phaser.GameObjects.Image;
  flyWind?: Phaser.GameObjects.Image;
}
export interface FlySwordDeps {
  fetchJson: (url: string) => Promise<unknown>;
  decode: (url: string) => Promise<RawImage | null>;
}

export class FlySwords {
  private art: { table: SwordTable; sword: RawImage; wind: RawImage } | null = null;
  private retryAt = 0;
  /** Khoá texture -> các hình đang dùng màu đó. */
  private readonly colors = new Map<string, Set<Phaser.GameObjects.Image>>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly deps: FlySwordDeps = { fetchJson: fetchJsonUrl, decode: decodePngUrl },
  ) {}

  /** Bắt đầu tải nếu chưa có (gọi sớm lúc vận cất cánh được). */
  want(now: number): boolean {
    if (this.art) return true;
    if (now < this.retryAt) return false;
    this.retryAt = now + SWORD_RETRY_MS;
    const { fetchJson, decode } = this.deps;
    void Promise.all([
      fetchJson(`${BASE}phi-kiem.json`),
      decode(`${BASE}phi-kiem.png`),
      decode(`${BASE}vet-gio.png`),
    ]).then(
      ([table, sword, wind]) => {
        if (table && sword && wind) this.art = { table: table as SwordTable, sword, wind };
      },
      () => undefined, // thử lại sau `SWORD_RETRY_MS`
    );
    return false;
  }

  /** Đặt kiếm cho `e` ở khung này. (`gx`, `gy`) = chỗ đứng dưới đất trong `e.root`. */
  sync(
    e: Flyer,
    state: string,
    dir: Dir4 | Dir8,
    idx: number,
    gx: number,
    gy: number,
    palette: DyePalette,
    now: number,
  ): void {
    const a = this.want(now) ? this.art : null;
    const s = a && swordSpot(a.table, state, dir, idx);
    if (!a || !s) return this.hide(e);
    const key = this.texture(a, palette);
    e.flySword = this.place(e, e.flySword, key, s.frame, a.table.kiem, gx + s.x, gy + s.y, s.flip);
    this.use(e.flySword, key);
    const at = e.root.getIndex(e.flySword);
    if (at > e.root.getIndex(e.sprite) !== s.front)
      e.root[s.front ? "moveAbove" : "moveBelow"](e.flySword, e.sprite);
    if (s.wind < 0) e.flyWind?.setVisible(false);
    else {
      const wk = this.add("phi-kiem-gio", a.wind, a.table.gio);
      e.flyWind = this.place(e, e.flyWind, wk, s.wind, a.table.gio, gx + s.x, gy + s.y, s.flip);
    }
  }

  hide(e: Flyer): void {
    if (e.flySword?.visible) {
      e.flySword.setVisible(false);
      for (const u of this.colors.values()) u.delete(e.flySword);
    }
    e.flyWind?.setVisible(false);
  }

  /** Đóng cảnh: gỡ texture. */
  destroy(): void {
    for (const k of this.colors.keys()) this.scene.textures.remove(k);
    this.scene.textures.remove("phi-kiem-gio");
    this.colors.clear();
    this.art = null;
  }

  private place(
    e: Flyer,
    img: Phaser.GameObjects.Image | undefined,
    key: string,
    frame: number,
    c: Cell,
    x: number,
    y: number,
    flip: boolean,
  ): Phaser.GameObjects.Image {
    if (!img) {
      img = this.scene.add.image(0, 0, key, frame);
      e.root.addAt(img, e.root.getIndex(e.flySword ?? e.sprite)); // kiếm ngay dưới thân, gió ngay dưới kiếm
    } else if (
      img.texture !== this.scene.textures.get(key) || // so ĐỐI TƯỢNG: màu bị bỏ rồi dựng lại thì khoá vẫn trùng mà ảnh cũ đã huỷ
      img.frame.name !== String(frame)
    )
      img.setTexture(key, frame);
    const [w, h] = c.o;
    return img
      .setOrigin((flip ? w - c.neo[0] : c.neo[0]) / w, c.neo[1] / h)
      .setPosition(x, y)
      .setFlipX(flip)
      .setVisible(true);
  }

  private texture(a: NonNullable<FlySwords["art"]>, p: DyePalette): string {
    const key = `phi-kiem-${p.main?.[1]}-${p.sub?.[1]}`;
    if (this.colors.has(key)) return key;
    if (this.colors.size >= MAX_COLORS)
      for (const [k, users] of this.colors) {
        for (const u of users) if (!u.scene) users.delete(u); // người đã rời: hình đã huỷ
        if (users.size > 0) continue;
        this.scene.textures.remove(k);
        this.colors.delete(k);
        break;
      }
    const data = new Uint8ClampedArray(a.sword.data);
    recolor(data, p);
    this.colors.set(key, new Set());
    return this.add(key, { ...a.sword, data }, a.table.kiem);
  }

  /** Ghi người dùng của màu `key`, thôi dùng màu cũ. */
  private use(img: Phaser.GameObjects.Image, key: string): void {
    if (this.colors.get(key)!.has(img)) return;
    for (const u of this.colors.values()) u.delete(img);
    this.colors.get(key)!.add(img);
  }

  private add(key: string, im: RawImage, c: Cell): string {
    const { textures } = this.scene;
    if (textures.exists(key)) return key;
    const cv = document.createElement("canvas");
    cv.width = im.w;
    cv.height = im.h;
    cv.getContext("2d")?.putImageData(
      new ImageData(new Uint8ClampedArray(im.data), im.w, im.h),
      0,
      0,
    );
    const tex = textures.addCanvas(key, cv);
    const [w, h] = c.o;
    const rows = Math.floor(im.h / h);
    for (let i = 0; i < rows * c.cot; i++)
      tex?.add(i, 0, (i % c.cot) * w, Math.floor(i / c.cot) * h, w, h);
    return key;
  }
}
