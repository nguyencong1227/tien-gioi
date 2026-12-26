/**
 * Tiếng quái / trùm / nghề và lớp môi trường (mục 111, #3173). Bảng tra `tieng-quai.json` tải như một tệp dữ liệu, không nằm trong gói JS:
 * - `quai`: loài -> [họ, tốc độ phát]: mỗi họ một bộ tiếng, mỗi loài trầm bổng khác nhau; trùm chậm và trầm nhất;
 * - `tep`: tiếng `<họ>_danh` (ra đòn), `<họ>_guc` (gục), `<họ>_gam` (trùm gầm) và tiếng nghề; `mt`: vòng lặp môi trường; `noi`: bản đồ -> môi trường.
 * Chỉ tải tiếng của loài đã gặp. Chưa tải xong thì trả null: nơi gọi im hoặc dùng tiếng tổng hợp.
 */
import url from "./tieng-quai.json?url";
import type { AudioScene } from "./chon-nhac";
import type { AudioFile } from "./danh-muc";

export type MonEvent = "danh" | "guc" | "gam";
export interface WorldSoundData {
  /** Tên hiển thị theo mã của tiếng khai ở `danh-muc.ts` / `nghe.ts` (chỉ trang nghe thử dùng) */
  ten: Record<string, string>;
  tep: Record<string, { ma: string; ten: string; v: string }>;
  mt: Record<string, { ma: string; ten: string; path: string; v: string; dur: number }>;
  noi: Record<string, string>;
  quai: Record<string, [string, number]>;
}

/** Số tiếng đã giải mã giữ trong bộ nhớ */
export const KEEP_BUFS = 24;
const RETRY_MS = 30_000;

const own = <T>(o: Record<string, T>, k: string): T | undefined =>
  Object.hasOwn(o, k) ? o[k] : undefined;

export class WorldSounds<B> {
  data: WorldSoundData | null = null;
  private nextTry = 0;
  private bufs = new Map<string, B | null>();

  constructor(
    private json: () => Promise<WorldSoundData>,
    private decode: (url: string) => Promise<B>,
    private now: () => number,
  ) {}

  load() {
    if (this.data || this.now() < this.nextTry) return;
    this.nextTry = this.now() + RETRY_MS;
    this.json().then(
      (d) => {
        this.data = d;
        // tiếng nghề và đột phá hỏng: hiếm khi kêu, tải sẵn để lần đầu đã đúng
        for (const id of ["dan_xong", "phu_xong", "lo_no"]) this.get(id);
      },
      () => {},
    );
  }

  /** Tiếng đã giải mã; chưa có thì bắt đầu tải và trả null. */
  get(id: string): B | null {
    const t = this.data && own(this.data.tep, id);
    if (!t) return null;
    const b = this.bufs.get(id);
    this.bufs.delete(id);
    this.bufs.set(id, b ?? null); // vừa dùng: bỏ sau cùng
    if (b === undefined) {
      if (this.bufs.size > KEEP_BUFS) this.bufs.delete(this.bufs.keys().next().value!);
      this.decode(`/packs/tieng/ai/${id}.mp3?v=${t.v}`).then(
        (x) => void (this.bufs.has(id) && this.bufs.set(id, x)),
        () => {}, // hỏng thì im tới khi bị đẩy khỏi bộ nhớ, không xin lại mỗi đòn
      );
    }
    return b ?? null;
  }

  mon(kind: string, ev: MonEvent): { buf: B; rate: number } | null {
    const q = this.data && own(this.data.quai, kind);
    const buf = q && this.get(`${q[0]}_${ev}`);
    return buf ? { buf, rate: q[1] } : null;
  }

  amb(s: AudioScene): AudioFile | null {
    if (!this.data) return null;
    const { noi, mt } = this.data;
    const id = s.limbo
      ? noi["@limbo"]
      : s.tower || s.kind === "dungeon" || s.kind === "hidden"
        ? noi["@hang"]
        : s.inTown
          ? noi["@tran"]
          : own(noi, s.mapId);
    const m = id && own(mt, id);
    return m ? ambFile(id, m) : null;
  }
}

export const ambFile = (id: string, m: WorldSoundData["mt"][string]): AudioFile =>
  ({
    id,
    code: m.ma,
    label: m.ten,
    gain: 1,
    url: `/packs/${m.path}?v=${m.v}`,
    dur: m.dur,
  }) as unknown as AudioFile; // id môi trường không nằm trong `tep.json`

export const loadWorldData = async (): Promise<WorldSoundData> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Tải bảng tiếng quái lỗi ${r.status}`);
  return (await r.json()) as WorldSoundData;
};
