/**
 * Phát MỘT bản nhạc / lớp môi trường lặp vô hạn, đổi bản thì chuyển chéo. Hai "bàn" `<audio>` nối vào Web Audio, thay phiên:
 * - dùng `<audio>` chứ không giải mã ra `AudioBuffer`: 200 giây stereo giải mã là ~75 MB RAM, quá nặng cho điện thoại;
 * - tệp tải trọn thành blob (<= 2 MB) nên không cần máy chủ / Service Worker trả lời yêu cầu `Range` (Safari đòi);
 * - lặp: gần hết bài thì bàn kia phát lại từ đầu, hai bàn nối chéo `LOOP_FADE_S` giây, nên khoảng đệm đầu / cuối tệp MP3 không lộ.
 */
import type { AudioFile } from "./danh-muc";

export const LOOP_FADE_S = 3;
export const SWITCH_FADE_S = 2;
/** Tải lỗi thì chờ chừng này (giây) mới thử lại */
export const RETRY_S = 30;
/** Số tệp giữ trong bộ nhớ (blob) */
export const KEEP_FILES = 3;

export interface DeckEl {
  src: string;
  currentTime: number;
  readonly duration: number;
  readonly paused: boolean;
  play(): Promise<void>;
  pause(): void;
}
export interface Deck {
  el: DeckEl;
  /** Đưa âm lượng tới `v` trong `s` giây */
  fade(v: number, s: number): void;
}
export interface LoopEnv {
  makeDeck(): Deck;
  /** Tải tệp, trả URL phát được (blob); ném lỗi nếu hỏng */
  load(url: string): Promise<string>;
  unload(url: string): void;
  /** Đồng hồ (giây) */
  now(): number;
}

/** WAV im lặng 1 mẫu: phát trong cử chỉ người dùng để Safari iOS cho phép `<audio>` này phát về sau */
const SILENT =
  "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQIAAAAAAA==";

export class LoopPlayer {
  private decks: Deck[];
  private stopAt = [Infinity, Infinity];
  private cur = -1;
  private want: AudioFile | null = null;
  private playing: AudioFile | null = null;
  private files = new Map<string, string>();
  private loading = new Set<string>();
  private failedAt = new Map<string, number>();
  /** Chỗ nghe dở của từng bản: hết trận quay về nhạc vùng thì phát tiếp, không nghe lại từ đầu */
  private resumeAt = new Map<string, number>();
  private held = false;

  constructor(private env: LoopEnv) {
    this.decks = [env.makeDeck(), env.makeDeck()];
  }

  /** Gọi TRONG cử chỉ người dùng. */
  unlock() {
    for (const d of this.decks) {
      if (d.el.src) continue;
      d.el.src = SILENT;
      void d.el.play().catch(() => {});
    }
  }

  setTrack(t: AudioFile | null) {
    if (t?.id === this.want?.id) return;
    this.want = t;
    if (!t) this.stopCurrent(SWITCH_FADE_S);
    this.sync();
  }

  /** Bản đang phát (null: im, đang tải hoặc lỗi) */
  current(): AudioFile | null {
    return this.playing;
  }

  failed(t: AudioFile): boolean {
    return this.failedAt.has(t.url);
  }

  /** Ứng dụng xuống nền / tắt tiếng: dừng `<audio>` tại chỗ. */
  hold(on: boolean) {
    if (this.held === on) return;
    this.held = on;
    if (on) for (const d of this.decks) d.el.pause();
    else this.tick();
  }

  /** Gọi vài lần mỗi giây. */
  tick() {
    if (this.held) return;
    const now = this.env.now();
    this.decks.forEach((d, i) => {
      if (i !== this.cur && now >= this.stopAt[i]!) {
        this.stopAt[i] = Infinity;
        d.el.pause();
      }
    });
    this.sync();
    if (this.cur < 0 || !this.playing) return;
    const el = this.decks[this.cur]!.el;
    const dur = Number.isFinite(el.duration) ? el.duration : this.playing.dur;
    if (el.currentTime >= dur - LOOP_FADE_S) this.start(this.playing, LOOP_FADE_S, 0);
    else if (el.paused) void el.play().catch(() => {});
  }

  private sync() {
    const t = this.want;
    if (!t || this.playing?.id === t.id || this.held) return;
    if (this.files.has(t.url)) return this.start(t, SWITCH_FADE_S, this.resumeAt.get(t.id) ?? 0);
    const failed = this.failedAt.get(t.url);
    if (failed !== undefined && this.env.now() - failed < RETRY_S) {
      if (this.playing && this.playing.id !== t.id) this.stopCurrent(SWITCH_FADE_S);
      return;
    }
    if (this.loading.has(t.url)) return;
    this.loading.add(t.url);
    this.env
      .load(t.url)
      .then(
        (u) => {
          this.failedAt.delete(t.url);
          this.files.set(t.url, u);
          this.trim();
        },
        () => {
          this.failedAt.set(t.url, this.env.now());
          // Bản mới tải lỗi (vd đổi bản đồ khi mất mạng ở APK): dừng bản cũ để nhạc tổng hợp lùi vào sạch, không chồng tiếng
          if (this.want?.id === t.id && this.playing && this.playing.id !== t.id)
            this.stopCurrent(SWITCH_FADE_S);
        },
      )
      .finally(() => {
        this.loading.delete(t.url);
        this.sync();
      });
  }

  private start(t: AudioFile, fade: number, from: number) {
    // Đang im: ưu tiên bàn đã nghỉ hẳn (`Infinity`), kẻo cắt ngang bản đang nhỏ dần
    const next = this.cur >= 0 ? 1 - this.cur : this.stopAt[0]! >= this.stopAt[1]! ? 0 : 1;
    this.stopCurrent(fade);
    const d = this.decks[next]!;
    this.stopAt[next] = Infinity;
    d.el.src = this.files.get(t.url)!;
    d.el.currentTime = from;
    d.fade(0, 0);
    d.fade(t.gain, fade);
    void d.el.play().catch(() => {}); // chưa được phép phát: `tick` thử lại
    this.cur = next;
    this.playing = t;
  }

  private stopCurrent(fade: number) {
    if (this.cur < 0) return;
    const d = this.decks[this.cur]!;
    if (this.playing) this.resumeAt.set(this.playing.id, d.el.currentTime);
    d.fade(0, fade);
    this.stopAt[this.cur] = this.env.now() + fade;
    this.cur = -1;
    this.playing = null;
  }

  private trim() {
    for (const [url, blob] of this.files) {
      if (this.files.size <= KEEP_FILES) return;
      if (url === this.want?.url || this.decks.some((d) => d.el.src === blob)) continue;
      this.files.delete(url);
      this.env.unload(blob);
    }
  }
}
