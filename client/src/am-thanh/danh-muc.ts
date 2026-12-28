/**
 * Danh mục âm thanh DẠNG TỆP (QUYET_DINH_M3 mục 111): mỗi bản / tiếng có MÃ (NH-xx nhạc, AT-xx tiếng) để người dùng nghe ở `?nghe=1` rồi báo sửa. Bảng cho người đọc: `docs/audio/DANH_MUC.md` (test canh khớp mã).
 * `tep.json` (mã, hệ số âm lượng 0..1, đường dẫn dưới `/packs/`, băm, độ dài; `client/scripts/am-thanh/nen.mjs` ghi) tải như một tệp dữ liệu, KHÔNG nằm trong gói JS.
 * Chưa tải xong hoặc tải hỏng: `get` / `has` coi như không có, nhạc im, tiếng dùng bản tổng hợp; nơi gọi cứ gọi `load()` mỗi nhịp, tự thử lại sau `RETRY_MS`.
 */
import type tep from "./tep.json";
import url from "./tep.json?url";
import { getHttpBaseUrl, serverUrlToHttpBase } from "../auth";
import { isNativeApp } from "../pwa";

export type MusicId = keyof typeof tep.nhac;
export type SampleId = keyof typeof tep.tieng;
export type FileId = MusicId | SampleId;
interface Row {
  ma: string;
  gain: number;
  path: string;
  v: string;
  dur: number;
}
export type CatalogData = Record<"nhac" | "tieng", Record<string, Row>>;

export interface AudioFile {
  id: string;
  /** Mã trong `docs/audio/DANH_MUC.md` */
  code: string;
  /** Hệ số âm lượng riêng (0..1) */
  gain: number;
  url: string;
  dur: number;
}

export const RETRY_MS = 30_000;

/**
 * Địa chỉ gốc HTTP cho `packs/nhac` (#3201):
 * - Web: `""` (tải cùng nguồn `/packs/nhac/...`, giữ nguyên hành vi cũ).
 * - Bản APK (`VITE_NATIVE=1`): APK không kèm `packs/nhac`, nên tải nhạc từ máy chủ theo `VITE_SERVER_URL` (`wss://` -> `https://`, `ws://` -> `http://`).
 */
export function musicBaseUrl(native: boolean = isNativeApp(), serverUrl?: string | null): string {
  if (!native) return "";
  return serverUrl !== undefined ? serverUrlToHttpBase(serverUrl) : getHttpBaseUrl();
}

const toFiles = (rows: Record<string, Row>, base = "") =>
  new Map(
    Object.entries(rows).map(([id, r]): [string, AudioFile] => [
      id,
      { id, code: r.ma, gain: r.gain, url: `${base}/packs/${r.path}?v=${r.v}`, dur: r.dur },
    ]),
  );

export class Catalog {
  music: ReadonlyMap<string, AudioFile> = new Map();
  samples: ReadonlyMap<string, AudioFile> = new Map();
  ready = false;
  private nextTry = 0;

  constructor(
    private json: () => Promise<CatalogData>,
    private now: () => number,
    private musicBase: () => string = () => musicBaseUrl(),
  ) {}

  /** Gọi bao nhiêu lần cũng được: đang tải / vừa hỏng thì bỏ qua. */
  load() {
    if (this.ready || this.now() < this.nextTry) return;
    this.nextTry = this.now() + RETRY_MS;
    this.json()
      .then((d) => this.set(d))
      .catch(() => {}); // mạng hỏng hoặc dữ liệu hỏng: im, thử lại sau
  }

  set(d: CatalogData) {
    // dựng đủ cả hai bảng rồi mới gán: dữ liệu hỏng thì coi như chưa tải
    const music = toFiles(d.nhac, this.musicBase());
    this.samples = toFiles(d.tieng);
    this.music = music;
    this.ready = true;
  }
}

export const loadCatalog = async (): Promise<CatalogData> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Tải danh mục âm thanh lỗi ${r.status}`);
  return (await r.json()) as CatalogData;
};
