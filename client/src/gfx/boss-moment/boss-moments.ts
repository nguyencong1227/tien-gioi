/**
 * Phát ba khoảnh khắc của trùm (#2900). Cả tờ là ~0,72 MB bộ nhớ hình mà Kiếm Trạch chỉ còn ~0,16 MB ở bậc Vừa, nên texture chỉ rộng MỘT khung (~0,09 MB), vẽ lại từ tệp đã tải
 * mỗi 95 ms và gỡ ngay khi xong.
 * Mô-đun nạp lười (`WorldScene` gọi `import()` ở bản đồ có trùm). Chưa tải xong, bậc Thấp, giảm chuyển động: `play` trả `false`, chỗ gọi giữ hiệu ứng cũ.
 */
import type Phaser from "phaser";
import {
  justSpawned,
  momentArt,
  MOMENT_FRAME,
  MOMENT_LIVE,
  momentFrame,
  revealFrame,
  type Moment,
} from "./moment-art";

const MOMENTS: readonly Moment[] = ["appear", "phase", "fall"];

/** Thân trùm (container của cảnh): tờ bám theo vị trí này, và trùm ẩn tới khung lộ diện của tờ xuất hiện. */
export interface MomentBody {
  x: number;
  y: number;
  /** Trùm đứng sau cây được nâng độ sâu nên khác `y` */
  depth: number;
  setAlpha(a: number): unknown;
}

interface Item {
  key: string;
  file: HTMLImageElement;
  tex: Phaser.Textures.CanvasTexture;
  frame: number;
  img: Phaser.GameObjects.Image;
  body: MomentBody;
  foot: number;
  start: number;
  back: boolean;
  hiding: boolean;
  /** Trùm hiện lại sau chừng này (ms) */
  revealMs: number;
}

export class BossMoments {
  private readonly files = new Map<string, HTMLImageElement>();
  private readonly live: Item[] = [];
  private seq = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly quality: () => { tier: keyof typeof MOMENT_LIVE; reducedMotion: boolean },
  ) {}

  private limit(): number {
    const q = this.quality();
    return q.reducedMotion ? 0 : MOMENT_LIVE[q.tier];
  }

  /** Tải sẵn tệp cho loài trùm `kind`. Gọi nhiều lần không sao. */
  want(kind: string, moments: readonly Moment[] = MOMENTS): void {
    if (this.limit() <= 0) return;
    for (const m of moments) {
      const art = momentArt(kind, m);
      if (!art || this.files.has(art.sheet)) continue;
      const img = new Image();
      img.src = `/assets/boss-moment/${art.sheet}.png`;
      this.files.set(art.sheet, img);
    }
  }

  /** Trùm `kind` vừa vào state, cách người chơi `dist` px; `settledMs`: đã yên ổn trong phòng bao lâu. Chỉ phát khi nó thật sự vừa sinh ra. */
  appear(
    kind: string,
    body: MomentBody,
    m: { dist: number; hp: number; maxHp: number; settledMs: number },
    now: number,
    foot = 0,
  ): boolean {
    return (
      justSpawned(m.dist, m.hp, m.maxHp, m.settledMs) && this.play(kind, "appear", body, now, foot)
    );
  }

  /** `foot`: chân trùm nằm dưới gốc của thân bao nhiêu px (gốc của thân là GIỮA hình trùm, còn neo của tờ là chân). */
  play(kind: string | undefined, moment: Moment, body: MomentBody, now: number, foot = 0): boolean {
    const limit = this.limit();
    const art = momentArt(kind, moment);
    const file = art && this.files.get(art.sheet);
    const { w, h, ax, ay, count } = MOMENT_FRAME;
    if (limit <= 0 || !art || !file?.complete || file.naturalWidth !== w * count) return false;
    while (this.live.length >= limit) this.end(0);
    const key = `kt:${++this.seq}`;
    const tex = this.scene.textures.createCanvas(key, w, h);
    if (!tex) return false;
    const img = this.scene.add
      .image(body.x, body.y + foot, key)
      .setOrigin(ax / w, ay / h)
      .setScale(art.zoom);
    const hiding = moment === "appear";
    if (hiding) body.setAlpha(0);
    const revealMs = revealFrame(art.sheet) * MOMENT_FRAME.ms;
    const it: Item = { key, file, tex, frame: -1, img, body, foot, start: now, back: art.back, hiding, revealMs }; // prettier-ignore
    this.live.push(it);
    this.draw(it, 0);
    this.place(it);
    return true;
  }

  update(now: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const it = this.live[i]!;
      const since = now - it.start;
      if (it.hiding && since >= it.revealMs) this.reveal(it);
      const f = momentFrame(since);
      if (f === null) this.end(i);
      else {
        this.draw(it, f);
        this.place(it);
      }
    }
  }

  get count(): number {
    return this.live.length;
  }

  /** Dừng hết và gỡ texture; `files`: bỏ luôn tệp đã tải (đổi bản đồ). */
  clear(files = false): void {
    while (this.live.length) this.end(0);
    if (files) this.files.clear();
  }

  private draw(it: Item, frame: number): void {
    if (it.frame === frame) return;
    it.frame = frame;
    const { w, h } = MOMENT_FRAME;
    it.tex.context.clearRect(0, 0, w, h);
    it.tex.context.drawImage(it.file, frame * w, 0, w, h, 0, 0, w, h);
    it.tex.refresh();
  }

  private place(it: Item): void {
    it.img.setPosition(it.body.x, it.body.y + it.foot).setDepth(it.body.depth + (it.back ? -1 : 1));
  }

  private reveal(it: Item): void {
    it.hiding = false;
    it.body.setAlpha(1);
  }

  private end(i: number): void {
    const [it] = this.live.splice(i, 1);
    if (it!.hiding) this.reveal(it!);
    it!.img.destroy();
    this.scene.textures.remove(it!.key);
  }
}
