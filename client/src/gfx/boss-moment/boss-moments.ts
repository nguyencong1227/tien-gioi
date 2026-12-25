/**
 * Phát ba khoảnh khắc của trùm (#2900). Mỗi tờ ~0,72 MB bộ nhớ hình, nên chỉ giữ TỆP NÉN (~20 KB) của trùm đang có mặt; texture dựng lúc phát và gỡ ngay khi xong.
 * Mô-đun nạp lười (`WorldScene` gọi `import()` ở bản đồ có trùm). Chưa tải xong, bậc Thấp, giảm chuyển động: `play` trả `false`, chỗ gọi giữ hiệu ứng cũ.
 */
import type Phaser from "phaser";
import {
  justSpawned,
  momentArt,
  MOMENT_FRAME,
  MOMENT_LIVE,
  momentFrame,
  REVEAL_MS,
  type Moment,
} from "./moment-art";

const MOMENTS: readonly Moment[] = ["appear", "phase", "fall"];

/** Thân trùm (container của cảnh): tờ bám theo vị trí này, và trùm ẩn tới khung lộ diện của tờ xuất hiện. */
export interface MomentBody {
  x: number;
  y: number;
  setAlpha(a: number): unknown;
}

interface Item {
  key: string;
  img: Phaser.GameObjects.Image;
  body: MomentBody;
  start: number;
  back: boolean;
  hiding: boolean;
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
  ): boolean {
    return justSpawned(m.dist, m.hp, m.maxHp, m.settledMs) && this.play(kind, "appear", body, now);
  }

  play(kind: string | undefined, moment: Moment, body: MomentBody, now: number): boolean {
    const limit = this.limit();
    const art = momentArt(kind, moment);
    const file = art && this.files.get(art.sheet);
    const { w, h, ax, ay, count } = MOMENT_FRAME;
    if (limit <= 0 || !art || !file?.complete || file.naturalWidth !== w * count) return false;
    while (this.live.length >= limit) this.end(0);
    const key = `kt:${++this.seq}`;
    const tex = this.scene.textures.createCanvas(key, w * count, h);
    if (!tex) return false;
    tex.context.drawImage(file, 0, 0);
    for (let i = 0; i < count; i++) tex.add(i, 0, i * w, 0, w, h);
    tex.refresh();
    const img = this.scene.add
      .image(body.x, body.y, key, 0)
      .setOrigin(ax / w, ay / h)
      .setScale(art.zoom);
    const hiding = moment === "appear";
    if (hiding) body.setAlpha(0);
    this.live.push({ key, img, body, start: now, back: art.back, hiding });
    this.place(this.live[this.live.length - 1]!);
    return true;
  }

  update(now: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const it = this.live[i]!;
      const since = now - it.start;
      if (it.hiding && since >= REVEAL_MS) this.reveal(it);
      const f = momentFrame(since);
      if (f === null) this.end(i);
      else {
        it.img.setFrame(f);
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

  private place(it: Item): void {
    it.img.setPosition(it.body.x, it.body.y).setDepth(it.body.y + (it.back ? -1 : 1));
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
