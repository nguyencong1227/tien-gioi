/**
 * Phần lộ ra ngoài biên bản đồ (QUYET_DINH_M3 mục 149.2, 150.1): cây, đá của chính vùng đó mọc tiếp qua mép (lấy từ hàng lệch dọc mép cho khỏi đối xứng, #3910), nhuộm xỉn, tối dần rồi chìm vào sương. Nền đất ngoài biên do `GroundLayer` vẽ.
 * Chỉ là hình: không đụng va chạm, bản đồ nhỏ. Không thêm tệp hình: mượn khung của texture đang có; chỉ dựng ô đang thấy, trong `BAND` ô sát biên.
 */
import type Phaser from "phaser";
import { T, TILE, type GameMap } from "@tien-gioi/shared";
import { mirror } from "../ground/ground-mirror";

/** Bề rộng dải còn nhìn thấy qua sương (ô); xa hơn là sương đặc. Phải <= `GROUND_OUT` mảnh nền. */
export const BAND = 10;
/** Sương đặc phủ thêm chừng này (px) ngoài dải: hơn nửa vùng nhìn lớn nhất (`VIEW_MAX_W` / 2). */
export const FAR = 1200;
/** Trên nền và trang trí sát đất, dưới mọi thực thể (sâu theo `y` >= 0) và nhãn trấn (-5). */
export const OUT_DEPTH = -7;
export const MIST_DEPTH = -6;
/** Nhuộm cây, đá ngoài biên: bớt sáng, ngả lam cho đỡ sặc sỡ (mục 150.1). */
export const OUT_TINT = 0x7c8692;
/** Xỉn dần từ 0 ở ngay biên tới hết mức sau chừng này px: đá vắt qua biên không bị cắt đôi sáng / tối. */
const FADE = 2 * TILE;
/** Cây dưới mép nam chỉ được thò vào trong bản đồ chừng này px, kẻo che người đứng sát mép. */
const PEEK = 20;
/** Cây cỏ ngoài biên lấy từ hàng (cột) lệch chừng này ô dọc mép, kẻo hai bên vạch biên đối xứng như gập giấy. */
export const LECH = 17;
/** Vật rộng hơn chừng này px (cổ thụ, tảng lớn) chỉ có một, không lặp ra ngoài biên. */
const LON = 3 * TILE;
const KE = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;
const KEY = "ngoai-bien-suong";
const G = 64;
/** Bề ngang tờ sương: góc, hai cột đệm, dải cạnh tám cột. */
const RONG = G + 10;

/** Độ đậm của sương ở cách biên `t` (0 = ngay mép, 1 = hết dải). */
export const mistAt = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) ** 2.8);

/** Màu sương: màu sương của vùng, kéo về tối. */
export function mistColor(fog: number, k = 0.62): number {
  const dark = 0x1c2028;
  const ch = (s: number) => Math.round(((fog >> s) & 255) * (1 - k) + ((dark >> s) & 255) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/** Màu nhuộm của vật có tâm cách biên `d` px. */
export function outTint(d: number): number {
  const k = Math.min(1, Math.max(0, d / FADE));
  const ch = (s: number) => Math.round(255 - (255 - ((OUT_TINT >> s) & 255)) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

export interface OutCell {
  /** Ô ngoài biên. */
  x: number;
  y: number;
  /** Ô trong bản đồ được soi sang (nền đất). */
  mx: number;
  my: number;
  flip: boolean;
}

/** Ô trong bản đồ cho mượn cây, đá, cỏ: DỜI nguyên mảng sát mép ra ngoài (không lật, kẻo đá nhiều ô bị đảo mảnh) và lệch `LECH` ô dọc mép; quá đầu kia thì vòng lại, chừa vành đá. */
export function muonO(o: { x: number; y: number }, w: number, h: number): { x: number; y: number } {
  const doi = (i: number, n: number, d: number) =>
    ((((i - 1 + d) % (n - 2)) + n - 2) % (n - 2)) + 1;
  const sau = (i: number) => (i < 0 ? BAND + 1 : -BAND - 1);
  const ngang = o.x < 0 || o.x >= w;
  return { x: doi(o.x, w, ngang ? sau(o.x) : LECH), y: doi(o.y, h, ngang ? LECH : sau(o.y)) };
}

/** Chỗ cắm được cây, đá ngoài biên: nền soi sang là cỏ / rừng / đá, không phải nước, đường, cát, sân lát. */
const camDuoc = (t: number | undefined): boolean =>
  t === T.Grass || t === T.TallGrass || t === T.Tree || t === T.Rock;

/** Các ô ngoài biên trong khung nhìn (px), chỉ trong dải `BAND`, từ bắc xuống nam. `pad` ô dư quanh khung cho cây cao. */
export function outCells(
  view: { x: number; y: number; width: number; height: number },
  w: number,
  h: number,
  pad = 1,
): OutCell[] {
  const at = (v: number) => Math.floor(v / TILE);
  const x0 = Math.max(-BAND, at(view.x) - pad);
  const x1 = Math.min(w + BAND - 1, at(view.x + view.width) + pad);
  const y0 = Math.max(-BAND, at(view.y) - pad);
  const y1 = Math.min(h + BAND - 1, at(view.y + view.height) + pad + 3);
  const ra: OutCell[] = [];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      if (x >= 0 && y >= 0 && x < w && y < h) {
        x = w - 1; // nhảy qua phần trong bản đồ
        continue;
      }
      // bản đồ hẹp hơn dải: không soi được nữa thì thôi, đừng lặp mép
      if (x <= -w || y <= -h || x > 2 * w - 2 || y > 2 * h - 2) continue;
      ra.push({ x, y, mx: mirror(x, w), my: mirror(y, h), flip: x < 0 || x >= w });
    }
  return ra;
}

type Img = Phaser.GameObjects.Image;
/** Nguồn hình của bản đồ đang vẽ; `decor` là lớp ô trang trí (đá, cỏ cao, thảm). */
export interface OutSource {
  trees: readonly Img[];
  decor?: Phaser.Tilemaps.TilemapLayer;
  /** Lớp ô nền, chỉ đưa khi bản đồ KHÔNG có nền tự nhiên. */
  ground?: Phaser.Tilemaps.TilemapLayer;
}

function mistTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(KEY)) return;
  const t = scene.textures.createCanvas(KEY, RONG, G)!;
  const c = t.getContext();
  const im = c.createImageData(RONG, G);
  for (let y = 0; y < G; y++)
    for (let x = 0; x < RONG; x++) {
      // trái: góc (cách theo hai chiều), dư hai cột; phải: dải cho cạnh, mọi cột như nhau
      const d = Math.hypot(x < G + 2 ? x + 0.5 : 0, y + 0.5) / G;
      const i = (y * RONG + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
      im.data[i + 3] = Math.round(mistAt(d) * 255);
    }
  c.putImageData(im, 0, 0);
  t.add("goc", 0, 0, 0, G, G);
  // chừa hai cột mỗi bên: khung này bị kéo giãn cả trăm lần, lọc tuyến tính lấy nhầm cột của góc là hai đầu cạnh đậm lên
  t.add("canh", 0, G + 4, 0, 4, G);
  t.refresh();
}

export class NgoaiBien {
  private readonly mist: Phaser.GameObjects.GameObject[] = [];
  private readonly pool: Img[] = [];
  private byCell = new Map<number, Img[]>();
  private trees?: readonly Img[];
  private at = "";
  /** Số hình đang dùng (script đo). */
  used = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: GameMap,
    fog: number,
  ) {
    mistTexture(scene);
    const { worldW: W, worldH: H } = map;
    const B = BAND * TILE;
    const color = mistColor(fog);
    const put = (frame: string, x: number, y: number, w: number, angle: number) =>
      this.mist.push(
        scene.add
          .image(x, y, KEY, frame)
          .setOrigin(0, 0)
          .setDisplaySize(w, B)
          .setAngle(angle)
          .setTint(color)
          .setDepth(MIST_DEPTH),
      );
    // khung gốc đậm dần xuống dưới (và sang phải ở góc): xoay quanh mép bản đồ
    put("canh", 0, H, W, 0);
    put("canh", 0, 0, H, 90);
    put("canh", W, 0, W, 180);
    put("canh", W, H, H, 270);
    put("goc", W, H, B, 0);
    put("goc", 0, H, B, 90);
    put("goc", 0, 0, B, 180);
    put("goc", W, 0, B, 270);
    const box = (x: number, y: number, w: number, h: number) =>
      this.mist.push(scene.add.rectangle(x, y, w, h, color).setOrigin(0, 0).setDepth(MIST_DEPTH));
    const L = B + FAR;
    box(-L, -L, W + L * 2, FAR);
    box(-L, H + B, W + L * 2, FAR);
    box(-L, -B, FAR, H + B * 2);
    box(W + B, -B, FAR, H + B * 2);
  }

  /** Dựng lại khi khung nhìn sang ô khác hoặc nguồn hình đổi (`ver`: đổi khi lớp ô được ghi thêm). */
  step(view: Phaser.Geom.Rectangle, src: OutSource, ver: string): void {
    const { w, h } = this.map.def;
    const inside =
      view.x >= 0 && view.y >= 0 && view.right <= this.map.worldW && view.bottom <= this.map.worldH;
    const c = (v: number) => Math.floor(v / TILE);
    const at = inside
      ? "trong"
      : `${c(view.x)},${c(view.y)},${c(view.right)},${c(view.bottom)},${ver}`;
    if (at === this.at && (inside || src.trees === this.trees)) return;
    this.at = at;
    this.used = 0;
    if (!inside) {
      if (src.trees !== this.trees) this.index(src.trees);
      for (const o of outCells(view, w, h)) this.fill(o, src);
    }
    for (let i = this.used; i < this.pool.length; i++) this.pool[i]!.setVisible(false);
  }

  /** Cây theo ô chứa gốc, chỉ giữ cây trong dải cho mượn. */
  private index(trees: readonly Img[]): void {
    this.trees = trees;
    this.byCell = new Map();
    const { w, h } = this.map.def;
    for (const t of trees) {
      // vật rộng chẵn ô có tâm đúng ranh hai ô: nửa đông tính về ô bên tây, kẻo vật sát mép đông rơi vào ô mép và không được soi
      const x = t.x > this.map.worldW / 2 ? Math.ceil(t.x / TILE) - 1 : Math.floor(t.x / TILE);
      const y = Math.floor((t.y - 1) / TILE);
      if (x > BAND && y > BAND && x < w - 1 - BAND && y < h - 1 - BAND) continue;
      const k = y * w + x;
      const l = this.byCell.get(k);
      if (l) l.push(t);
      else this.byCell.set(k, [t]);
    }
  }

  /** Ô (x, y) ngoài biên cắm được cây, đá. */
  private cam(x: number, y: number): boolean {
    const { w, h } = this.map.def;
    return camDuoc(this.map.tiles[mirror(y, h) * w + mirror(x, w)]);
  }

  /** Đá nhiều ô chỉ hiện khi MỌI mảnh cùng hiện ngoài biên, kẻo bị xén thẳng ở vạch biên, bờ nước. Mảnh của một tảng mang số ô liền nhau, hàng trước (`cells` của gói cảnh, rộng nhất hai ô). */
  private du(o: OutCell, decor: OutSource["decor"]): boolean {
    const { w, h } = this.map.def;
    const xem = [{ x: o.x, y: o.y }];
    for (const c of xem) {
      const m = muonO(c, w, h);
      const t = decor?.getTileAt?.(m.x, m.y);
      if (!t) continue;
      for (const [dx, dy] of KE) {
        const k = decor!.getTileAt(m.x + dx, m.y + dy);
        if (!k || k.flipX !== t.flipX || this.map.tiles[(m.y + dy) * w + m.x + dx] !== T.Rock)
          continue;
        const d = (k.index - t.index) * (dy || (t.flipX ? -dx : dx));
        if (d !== 1 && !(dy && d === 2)) continue;
        const [x, y] = [c.x + dx, c.y + dy];
        const n = muonO({ x, y }, w, h);
        const trong = x >= 0 && y >= 0 && x < w && y < h;
        if (trong || n.x !== m.x + dx || n.y !== m.y + dy || !this.cam(x, y)) return false;
        if (!xem.some((e) => e.x === x && e.y === y)) xem.push({ x, y });
      }
    }
    return true;
  }

  private fill(o: OutCell, src: OutSource): void {
    const { w, h } = this.map.def;
    const { worldW: W, worldH: H } = this.map;
    const xa = (x: number, y: number) => Math.hypot(Math.max(0, -x, x - W), Math.max(0, -y, y - H));
    const m = muonO(o, w, h);
    const cam = this.cam(o.x, o.y);
    for (const [layer, lift] of [
      [src.ground, 0],
      [src.decor, 1],
    ] as const) {
      if (lift && (!cam || !this.du(o, src.decor))) continue;
      const t = lift ? layer?.getTileAt?.(m.x, m.y) : layer?.getTileAt?.(o.mx, o.my);
      const set = t?.tileset;
      if (!t || !set || t.index < 0) continue;
      const tex = set.image!;
      const frame = `o${t.index}`;
      if (!tex.has(frame)) {
        const p = set.getTileTextureCoordinates(t.index) as { x: number; y: number } | null;
        if (!p) continue;
        tex.add(frame, 0, p.x, p.y, set.tileWidth, set.tileHeight);
      }
      this.take(tex.key, frame, o.x * TILE, o.y * TILE)
        .setOrigin(0, 0)
        .setDisplaySize(TILE, TILE)
        .setFlipX(lift ? t.flipX : t.flipX !== o.flip)
        .setTint(lift ? outTint(xa((o.x + 0.5) * TILE, (o.y + 0.5) * TILE)) : 0xffffff) // nền giữ nguyên màu: liền với nền trong bản đồ, chỉ tối dần theo sương
        .setDepth(OUT_DEPTH - 0.2 + lift * 0.1);
    }
    if (!cam) return;
    for (const t of this.byCell.get(m.y * w + m.x) ?? []) {
      if (!t.visible || t.displayWidth > LON) continue; // cây kỳ cảnh xin tỉa; vật lớn
      const x = t.x + (o.x - m.x) * TILE;
      const y = t.y + (o.y - m.y) * TILE;
      if (o.y >= h && y - t.displayHeight * t.originY < H - PEEK) continue;
      this.take(t.texture.key, t.frame.name, x, y)
        .setOrigin(t.originX, t.originY)
        .setScale(t.scaleX, t.scaleY)
        .setFlipX(t.flipX)
        .setTint(outTint(xa(x, y - TILE / 2)))
        .setDepth(OUT_DEPTH + (y + FAR) / (H + FAR * 2) / 2);
    }
  }

  private take(key: string, frame: string, x: number, y: number): Img {
    const im = (this.pool[this.used] ??= this.scene.add.image(0, 0, key, frame));
    this.used++;
    return im.setTexture(key, frame).setPosition(x, y).setVisible(true);
  }

  destroy(): void {
    for (const o of [...this.mist, ...this.pool]) o.destroy();
    this.mist.length = this.pool.length = 0;
  }
}
