/**
 * Tiếng RIÊNG của từng chiêu (mục 111.3, #3171). Bảng công thức viết tay ở `tieng-chieu.json` (cách viết: `dung-tieng.ts`), tải như một tệp dữ liệu chứ không nằm trong gói JS.
 * Dựng ngay trên máy người chơi, vài ms mỗi nhịp; chưa dựng xong thì `get` trả null và nơi gọi dùng tiếng chung theo hệ (`castSfx`).
 */
import url from "./tieng-chieu.json?url";
import type { renderSteps } from "./dung-tieng";

/** Mã AT của chiêu thứ i trong bảng: thêm chiêu mới thì nối vào CUỐI bảng để mã cũ không đổi. */
export const FIRST_CODE = 101;
/** Số tiếng đã dựng giữ trong bộ nhớ (tiếng dài nhất ~0,5 MB) */
export const KEEP = 24;
/** Mỗi nhịp dựng tối đa chừng này ms, cách nhau `GAP_MS`: không làm khựng khung hình */
export const SLICE_MS = 4;
export const GAP_MS = 24;

export interface CastVoiceEnv<B> {
  load(): Promise<{ table: Record<string, string>; renderSteps: typeof renderSteps }>;
  toBuffer(pcm: Float32Array): B;
  later(fn: () => void, ms: number): void;
  now(): number;
}

export class CastVoices<B> {
  private lib: Awaited<ReturnType<CastVoiceEnv<B>["load"]>> | null = null;
  private asked = false;
  private ready = new Map<string, B>();
  private queue: Array<{ id: string; realm: number }> = [];
  private job: { id: string; it: ReturnType<typeof renderSteps> } | null = null;
  private running = false;

  constructor(private env: CastVoiceEnv<B>) {}

  /** Tiếng đã dựng, hoặc null (đưa vào đầu hàng dựng cho lần sau). */
  get(id: string, realm: number): B | null {
    const b = this.ready.get(id);
    if (!b) {
      this.want(id, realm, true);
      return null;
    }
    this.ready.delete(id);
    this.ready.set(id, b); // vừa dùng: bỏ sau cùng
    return b;
  }

  /** Dựng sẵn (chiêu người chơi đã học). */
  want(id: string, realm: number, first = false) {
    if (this.ready.has(id) || this.job?.id === id) return;
    this.queue = this.queue.filter((q) => q.id !== id);
    if (first) this.queue.unshift({ id, realm });
    else this.queue.push({ id, realm });
    this.queue.length = Math.min(this.queue.length, KEEP);
    if (!this.asked) {
      this.asked = true;
      this.env.load().then(
        (lib) => {
          this.lib = lib;
          this.pump();
        },
        () => {
          this.env.later(() => {
            this.asked = false;
          }, 30_000);
        },
      );
    }
    this.pump();
  }

  private pump() {
    if (this.running || !this.lib || (!this.job && !this.queue.length)) return;
    this.running = true;
    this.env.later(() => {
      this.running = false;
      this.slice();
      this.pump();
    }, GAP_MS);
  }

  private slice() {
    const end = this.env.now() + SLICE_MS;
    while (this.env.now() < end) {
      if (!this.job) {
        const q = this.queue.shift();
        if (!q) return;
        const src = Object.hasOwn(this.lib!.table, q.id) ? this.lib!.table[q.id] : undefined;
        if (!src) continue; // chiêu chưa có dòng trong bảng: giữ tiếng chung
        this.job = { id: q.id, it: this.lib!.renderSteps(src, q.realm) };
      }
      const r = this.job.it.next();
      if (!r.done) continue;
      this.ready.set(this.job.id, this.env.toBuffer(r.value));
      this.job = null;
      if (this.ready.size > KEEP) this.ready.delete(this.ready.keys().next().value!);
    }
  }
}

export const loadCastLib: CastVoiceEnv<unknown>["load"] = async () => {
  const [lib, r] = await Promise.all([import("./dung-tieng"), fetch(url)]);
  if (!r.ok) throw new Error(`Tải bảng tiếng chiêu lỗi ${r.status}`);
  return { table: (await r.json()) as Record<string, string>, renderSteps: lib.renderSteps };
};
