/**
 * Khoảnh khắc của NHÂN VẬT (#2895; người dùng duyệt ở mục 116): lên tầng, đột phá, đột phá thất bại, hồn lìa xác, hồi sinh. Tờ ở `assets/kn/` là bản sao byte-giống
 * `docs/art/tu-lam/<mã>/T.png` (`npm run cong -w client`). Cùng cách với khoảnh khắc trùm (`gfx/boss-moment`): texture chỉ rộng MỘT khung, vẽ lại khi sang khung và gỡ ngay khi xong.
 * Bậc Thấp và giảm chuyển động (#3998): một khung đứng yên rồi mờ đi.
 * Mô-đun nạp lười. Chưa tải xong, hết chỗ: `play` trả `false`, chỗ gọi giữ hiệu ứng hạt cũ.
 */
import type Phaser from "phaser";

export interface KnSheet {
  file: string;
  w: number;
  h: number;
  /** Điểm trong khung đặt vào chỗ hai chân. */
  ax: number;
  ay: number;
  count: number;
  ms: number;
  /** Các khung `[từ, tới)` không vẽ người: đã vào trong kén / chưa bước ra khỏi khe. */
  hide?: readonly [number, number];
  /** Hình nằm trên đầu: tạm ẩn bảng tên. */
  noLabel?: boolean;
}
/** Khớp bảng `KHOANH_KHAC_NHAN_VAT` của bộ vẽ (test canh), trừ nhịp của `portalIn`: phát trong 400 ms màn chuyển cảnh khép lại. */
export const KN = {
  tier: { file: "kn-01", w: 72, h: 108, ax: 36, ay: 92, count: 8, ms: 80 },
  breakthrough: { file: "kn-02", w: 120, h: 148, ax: 60, ay: 128, count: 9, ms: 110 },
  breakFail: { file: "kn-03", w: 104, h: 120, ax: 52, ay: 102, count: 8, ms: 100 },
  death: { file: "kn-04", w: 80, h: 116, ax: 40, ay: 96, count: 9, ms: 130 },
  revive: { file: "kn-05", w: 92, h: 116, ax: 46, ay: 96, count: 9, ms: 100 },
  rebirth: { file: "kn-06", w: 116, h: 124, ax: 58, ay: 108, count: 9, ms: 110 },
  portalIn: { file: "kn-07", w: 84, h: 112, ax: 42, ay: 94, count: 8, ms: 55, hide: [5, 8] },
  portalOut: { file: "kn-08", w: 100, h: 114, ax: 50, ay: 94, count: 8, ms: 90, hide: [0, 1] },
  lootPurple: { file: "kn-09", w: 72, h: 104, ax: 36, ay: 88, count: 8, ms: 80 },
  lootOrange: { file: "kn-10", w: 108, h: 128, ax: 54, ay: 106, count: 9, ms: 100 },
  questTake: { file: "kn-11", w: 64, h: 100, ax: 32, ay: 86, count: 8, ms: 90, noLabel: true },
  questDone: { file: "kn-12", w: 64, h: 120, ax: 32, ay: 106, count: 8, ms: 90, noLabel: true },
} as const satisfies Record<string, KnSheet>;
export type PlayerMoment = keyof typeof KN;

/** Số khoảnh khắc phát cùng lúc theo bậc (`check-perf-budget.mjs` giữ bản sao, test canh). */
export const KN_LIVE = { low: 1, mid: 3, high: 5, ultra: 5 } as const;

/** Khung sau `since` ms; `null` khi đã hết. */
export function knFrame(s: KnSheet, since: number): number | null {
  const k = Math.floor(Math.max(0, since) / s.ms);
  return k < s.count ? k : null;
}

/** Độ đậm của khung đứng yên sau `since` ms: nửa đầu rõ hẳn, nửa sau mờ dần. */
export const knStillAlpha = (s: KnSheet, since: number): number =>
  Math.min(1, Math.max(0, 2 - (2 * since) / (s.ms * s.count)));

/**
 * Người chơi vừa gục / vừa sống lại? `prev` = lần trước thấy người này gục hay chưa (`undefined` = mới thấy lần đầu: người vào vùng nhìn khi đang nằm thì không phát).
 * Bị hạ trong trận thách đấu (`duel`) thì không phải chết: hồn không lìa xác.
 */
export function lifeMoment(
  prev: boolean | undefined,
  dead: boolean,
  duel: boolean,
): "death" | "revive" | null {
  if (prev === undefined || prev === dead || duel) return null;
  return dead ? "death" : "revive";
}

/** Gốc thân người: hình xếp lớp theo `depth` (đang ngự kiếm thì cao hơn `y`). */
export interface KnBody {
  x: number;
  y: number;
  depth: number;
}

interface Item {
  key: string;
  sheet: KnSheet;
  file: HTMLImageElement;
  tex: Phaser.Textures.CanvasTexture;
  frame: number;
  img: Phaser.GameObjects.Image;
  body: KnBody;
  mine: boolean;
  start: number;
  behind?: () => boolean;
}

export class PlayerMoments {
  private readonly files = new Map<string, HTMLImageElement>();
  private readonly live: Item[] = [];
  private seq = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly quality: () => { tier: keyof typeof KN_LIVE; reducedMotion: boolean },
    /** Từ gốc thân người chơi xuống chỗ hai chân (px). */
    private readonly footY: number,
  ) {}

  /** Tải sẵn cả bộ (~110 KB). Gọi nhiều lần không sao; tệp hỏng thì lần gọi sau tải lại. */
  want(): void {
    for (const { file } of Object.values(KN)) {
      const old = this.files.get(file);
      if (old && !(old.complete && old.naturalWidth === 0)) continue;
      const img = new Image();
      img.src = `/assets/kn/${file}.png`;
      this.files.set(file, img);
    }
  }

  /** `behind`: đang đúng thì hình nằm SAU người (người ngồi / bay của động tác đột phá lệch khỏi chỗ khoét thân trong hình). */
  play(
    id: PlayerMoment,
    body: KnBody,
    mine: boolean,
    now: number,
    behind?: () => boolean,
  ): boolean {
    const s: KnSheet = KN[id];
    const file = this.files.get(s.file);
    const limit = KN_LIVE[this.quality().tier];
    if (!file?.complete || file.naturalWidth !== s.w * s.count) return false;
    // mỗi người một khoảnh khắc: cái mới thay cái đang chạy
    const cu = this.live.findIndex((it) => it.body === body);
    if (cu >= 0) this.end(cu);
    // hết chỗ: của mình thì lấy chỗ của người khác, của người khác thì thôi
    if (this.live.length >= limit) {
      if (!mine) return false;
      const khac = this.live.findIndex((it) => !it.mine);
      this.end(Math.max(0, khac));
    }
    const key = `kn:${++this.seq}`;
    const tex = this.scene.textures.createCanvas(key, s.w, s.h);
    if (!tex) return false;
    const img = this.scene.add.image(body.x, body.y, key).setOrigin(s.ax / s.w, s.ay / s.h);
    const it: Item = { key, sheet: s, file, tex, frame: -1, img, body, mine, start: now, behind };
    this.live.push(it);
    this.step(it, 0, 0);
    return true;
  }

  update(now: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const it = this.live[i]!;
      const since = now - it.start;
      const f = knFrame(it.sheet, since);
      if (f === null) this.end(i);
      else this.step(it, f, since);
    }
  }

  get count(): number {
    return this.live.length;
  }

  busy(body: object): boolean {
    return this.live.some((l) => l.body === body);
  }

  /** Lúc này có phải giấu người / bảng tên của `body` không (đọc mỗi khung). */
  veil(body: object): { body: boolean; label: boolean } {
    const it = this.live.find((l) => l.body === body);
    const h = it?.sheet.hide;
    return {
      body: !!it && !!h && it.frame >= h[0] && it.frame < h[1],
      label: it?.sheet.noLabel === true,
    };
  }

  /** Dừng hết và gỡ texture; giữ tệp đã tải (bộ dùng ở mọi bản đồ). */
  clear(): void {
    while (this.live.length) this.end(0);
  }

  private step(it: Item, frame: number, since: number): void {
    const q = this.quality();
    const still = q.reducedMotion || q.tier === "low";
    if (still) frame = it.sheet.count >> 1;
    it.img
      .setPosition(it.body.x, it.body.y + this.footY)
      .setDepth(it.body.depth + (it.behind?.() ? -1 : 1))
      .setAlpha(still ? knStillAlpha(it.sheet, since) : 1);
    if (it.frame === frame) return;
    it.frame = frame;
    const { w, h } = it.sheet;
    it.tex.context.clearRect(0, 0, w, h);
    it.tex.context.drawImage(it.file, frame * w, 0, w, h, 0, 0, w, h);
    it.tex.refresh();
  }

  private end(i: number): void {
    const [it] = this.live.splice(i, 1);
    it!.img.destroy();
    this.scene.textures.remove(it!.key);
  }
}
