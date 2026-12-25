/**
 * DẤU HIỆU TRẠNG THÁI TR-01..07 trong game (#2987, mục 106.1; thẻ duyệt `docs/art/tu-lam/TR-xx`): phần THUẦN (không Phaser, không DOM) của hình có hại bám trên thân quái / người chơi,
 * thay các chấm 8 px trên thanh máu. Dữ liệu ở `assets/fx-tr/manifest.json` (`npm run tr:dong-goi -w client`, đúng dạng `HuManifest` của `hu-store.ts` + `ms` mỗi khung), tải LƯỜI bằng `fetch`
 * (KHÔNG vào JS: ngân sách khởi động không được nâng) vào kho `HuStore` có trần theo bậc đồ hoạ (`TR_STORE_CAP_BY_TIER`, khớp `static.trFx` ở `client/perf-budget.json`; `tr-store.test.ts` canh).
 *
 *  - Bậc Thấp KHÔNG nạp tờ nào (VRAM Thấp sát trần 48 MB): giữ chấm cũ trên thanh máu như trước, mọi trạng thái.
 *  - Hình chỉ thay chấm của trạng thái KHI tờ đã nạp xong; chưa nạp / lỗi / bị bỏ khỏi kho thì chấm vẫn hiện (`splitStatuses`): người chơi không bao giờ mất dấu hiệu một trạng thái.
 *  - Khung 56 x 44, NEO (28, 22) = tâm thực thể; hình vẽ cho thân người cao ~42 px nên quái lớn phóng theo bán kính (`trScaleFor`, bước 0,5 để điểm ảnh vẫn đều).
 */
import { statusOf, type StatusId } from "@tien-gioi/shared";
import { HU_ID_RE, parseHuManifest, type HuSheetInfo } from "./hu-store";

/** Số tờ giữ tối đa theo bậc đồ hoạ. Bảy tờ ~0,5 MB RGBA (6 tờ 77 KB + 1 tờ 38 KB): Thấp 0 (giữ chấm cũ), Vừa 4 (dư VRAM Vừa chỉ ~0,5 MB), Cao / Rất cao đủ bảy. */
export const TR_STORE_CAP_BY_TIER = { low: 0, mid: 4, high: 7, ultra: 7 } as const;
export type TrTier = keyof typeof TR_STORE_CAP_BY_TIER;

/**
 * Trạng thái có hình, theo THỨ TỰ VẼ từ DƯỚI lên khi nhiều cái cùng lúc trên một thân (`THU_TU` của `hieu-ung/tr.mjs`, bỏ mã chưa duyệt): băng dưới chân, mũi tên suy yếu, rồi bỏng, độc, vỡ giáp,
 * chảy máu, choáng trên cùng (người chơi cần thấy cái đang hại mình trước). `tr-store.test.ts` canh khớp `tr.mjs` + manifest.
 */
export const TR_DRAW_ORDER = [
  "chill",
  "weaken",
  "burn",
  "poison",
  "sunder",
  "bleed",
  "stun",
] as const satisfies readonly StatusId[];
export type TrId = (typeof TR_DRAW_ORDER)[number];

const TR_SET: ReadonlySet<string> = new Set(TR_DRAW_ORDER);
export const isTrId = (id: unknown): id is TrId => typeof id === "string" && TR_SET.has(id);

/** Đường dẫn tờ của trạng thái `id`: chỉ id trong danh sách hình có (không bao giờ ghép đường dẫn từ chuỗi tuỳ ý). */
export function trSheetUrl(id: string): string | undefined {
  return isTrId(id) && HU_ID_RE.test(id) ? `/assets/fx-tr/${id}.png` : undefined;
}
export const TR_MANIFEST_URL = "/assets/fx-tr/manifest.json";

/** Tờ trong manifest: dữ liệu `HuSheetInfo` + thời lượng MỘT khung (ms, vòng lặp liên tục). */
export interface TrSheetInfo extends HuSheetInfo {
  ms: number;
}
export interface TrManifest {
  sheets: Partial<Record<TrId, TrSheetInfo>>;
}

/**
 * Đọc `manifest.json` (KHÔNG tin: tệp tĩnh nhưng có thể hỏng / cũ). Sai dạng -> `undefined`; mục sai (id lạ, thiếu `ms`, `ms` ngoài 30..2000, không có `pha.lap` phủ hết khung) thì BỎ mục đó và
 * trạng thái ấy giữ chấm cũ.
 */
export function parseTrManifest(raw: unknown): TrManifest | undefined {
  const base = parseHuManifest(raw);
  if (!base) return undefined;
  const rs = (raw as { sheets: Record<string, unknown> }).sheets;
  const sheets: TrManifest["sheets"] = {};
  for (const id of TR_DRAW_ORDER) {
    const info = base.sheets[id];
    const ms = (rs[id] as { ms?: unknown } | undefined)?.ms;
    if (!info || typeof ms !== "number" || !Number.isInteger(ms) || ms < 30 || ms > 2000) continue;
    const lap = info.pha?.lap;
    if (!lap || lap[0] !== 0 || lap[1] !== info.frames - 1) continue; // hình này là vòng lặp trọn tờ
    sheets[id] = { ...info, ms };
  }
  return { sheets };
}

/** Khung hiển thị lúc `now` (ms): vòng lặp liên tục theo `info.ms`. Giảm chuyển động thì người gọi dùng `trStillFrame`. */
export function trFrameOf(info: Pick<TrSheetInfo, "frames" | "ms">, now: number): number {
  const n = Math.floor((Number.isFinite(now) ? now : 0) / info.ms);
  return ((n % info.frames) + info.frames) % info.frames;
}

/** Khung dùng khi người chơi bật "giảm chuyển động": một khung đứng yên, chọn khung giữa vòng (hình đầy đủ nhất). */
export function trStillFrame(info: Pick<TrSheetInfo, "frames">): number {
  return Math.floor(info.frames / 2);
}

/** Hệ số phóng theo bán kính quái (px): hình vẽ cho thân người ~42 px cao; quái nhỏ giữ 1, quái lớn phóng tới 2,5 theo bước 0,5. Người chơi dùng 1. */
export function trScaleFor(radius: number): number {
  if (!Number.isFinite(radius) || radius <= 0) return 1;
  const s = Math.round((radius / 17) * 2) / 2;
  return Math.min(2.5, Math.max(1, s));
}

/**
 * Chia các trạng thái đang có làm hai: vẽ HÌNH (đã nạp xong, theo thứ tự vẽ dưới -> trên) và còn lại giữ CHẤM cũ (chưa có hình, hình chưa nạp, bậc Thấp, trạng thái không có hình như dấu hệ).
 * `ids` trùng thì tính một lần; id không hợp lệ bị bỏ. Thứ tự `pips` giữ như `ids` (chấm không nhảy chỗ).
 */
export function splitStatuses(
  ids: readonly StatusId[],
  isReady: (id: TrId) => boolean,
): { overlays: TrId[]; pips: StatusId[] } {
  const have = new Set<StatusId>();
  const pips: StatusId[] = [];
  for (const id of ids) {
    if (have.has(id) || !statusOf(id)) continue;
    have.add(id);
    if (!(isTrId(id) && isReady(id))) pips.push(id);
  }
  const overlays = TR_DRAW_ORDER.filter((id) => have.has(id) && isReady(id));
  return { overlays, pips };
}
