/**
 * Hình chiêu HU cho VẬT BỀN (#2869 L2b-3a vùng, 2b-3b bẫy + tượng): hàm THUẦN (không Phaser) từ tin `fx zone` / `trap` / `totem` đã làm sạch + dữ liệu tờ (`HuSheetInfo`) ra tỉ lệ / gốc / khung của MỘT vật.
 *
 * Quy ước của tờ (mã vẽ `client/scripts/hieu-ung/hu*.mjs`, `manifest.json`):
 *  - `neo` = TÂM vùng / bẫy, hoặc CHÂN tượng, trong khung (gốc góc trên-trái); không xoay (vật nằm trên mặt đất, không có hướng).
 *  - `pha.lap = [a, b]`: các khung `0..a-1` là VÀO (phát một lần lúc dựng), `a..b` là VÒNG (lặp tới lúc kết thúc), `b+1..frames-1` là RA. Tờ không khai `pha` thì client dùng mặc định theo hình:
 *    vùng = cả tờ là vòng (`liet_diem_tran`, 4 khung); TƯỢNG = vào 0-1, vòng 2..n-2, ra khung cuối (`hon_phien_tuong`, 9 khung: cột phiên trơ, hiện, oan hồn quay, tan);
 *    BẪY = khung 0 là bẫy CHỜ (đứng yên suốt thời gian chờ và sau khi kích hoạt), các khung sau là CẢNH NỔ phát MỘT lần từ lúc `fxEnd` `pop` (`doc_dang_phuc`, `han_suong_toa`, `huyet_lao_khon_thien`).
 *    Với bẫy `lap` ghi khung chờ và "ra" là cảnh nổ (không phát lúc hết giờ tự nhiên: bẫy hết hạn chỉ mờ dần ở khung chờ). Tờ có `pha` thì `pha` thắng; I có thể khai `pha` để đổi mặc định.
 *  - Tỉ lệ: VÙNG theo BÁN KÍNH THẬT máy chủ gửi (`r` = `range`) so với nửa cạnh nhỏ của khung (như hình `ground` của L2a), kẹp `HU_PERSIST_SCALE_MIN..MAX` (`liet_diem_tran` vẽ 96 px cho bán kính 100 nên cho phóng tới
 *    2,2); BẪY cũng theo `r` nhưng kẹp hẹp (`HU_TRAP_SCALE_*`: cảnh nổ là hình người / lồng cỡ cố định, tờ vẽ gần đúng tầm); TƯỢNG cỡ CỐ ĐỊNH 1 (`r` của tượng là tầm đánh 220 px, không phải cỡ cột phiên).
 *    Bậc Thấp nạp nửa độ phân giải nên phóng thêm gấp đôi để cỡ trên màn không đổi.
 *  - HÀO QUANG (`aura`, #3848): khung như vùng; `neo` = CHÂN người dùng, vòng bụi của tờ vẽ cho bán kính `HU_AURA_TAM`; bám người dùng (`PersistLayer` dời sprite qua `huMove`), vẽ ngay trên thân người đó.
 * Chỗ đặt: tâm / chân đúng (x, y) của tin (không nâng lên như hình tức thời: vật nằm dưới chân).
 */
import { HU_FRAME_MS, HU_LOW_LINEAR } from "./hu-fx";
import type { HuSheetInfo } from "./hu-store";
import { persistAlpha, persistLifeEnd, PERSIST_FADE_IN_MS, type PersistEnd } from "./persist-fx";

/** Loại vật bền đã có hình HU. */
export const HU_PERSIST_KINDS: ReadonlySet<string> = new Set(["zone", "trap", "totem", "aura"]);
export const isHuPersist = (kind: unknown): boolean =>
  typeof kind === "string" && HU_PERSIST_KINDS.has(kind);

export const HU_PERSIST_SCALE_MIN = 0.5;
export const HU_PERSIST_SCALE_MAX = 2.2;
/** Bẫy: theo `r` nhưng kẹp hẹp quanh 1 (tờ vẽ gần đúng tầm: tỉ lệ thật 0,88-1,18). */
export const HU_TRAP_SCALE_MIN = 0.6;
export const HU_TRAP_SCALE_MAX = 1.4;
/** Tượng: cỡ cố định (cột phiên vẽ sẵn cỡ người chơi). */
export const HU_TOTEM_SCALE = 1;
/** Tượng đứng như một thực thể: vẽ theo hàng y của chân (+ chừng này), như `PERSIST_TOTEM_DEPTH_OFFSET` ở persist-layer (test canh). */
export const HU_TOTEM_DEPTH_OFFSET = 1;
/** Hào quang: bán kính mà tờ được vẽ cho (vòng bụi quanh chân của HU-134), và khung kẹp tỉ lệ (hình ôm thân người nên không phóng thu mạnh). */
export const HU_AURA_TAM = 50;
export const HU_AURA_SCALE_MIN = 0.7;
export const HU_AURA_SCALE_MAX = 1.4;
/** Vật đứng ngang hàng thực thể (vẽ theo y của chân), khác vùng / bẫy nằm trên mặt đất. */
export const huPersistStands = (kind: string): boolean => kind === "totem" || kind === "aura";

export interface HuPersistInput {
  info: HuSheetInfo;
  /** `PersistKind` của tin */
  kind: string;
  /** Bán kính THẬT máy chủ gửi (px, đã kẹp ở `parsePersist`) */
  r: number;
  /** Bậc Thấp: tờ nạp nửa độ phân giải */
  half: boolean;
}

export interface HuPersistPlan {
  /** Loại vật: bẫy có nghĩa khung riêng (chờ / nổ), tượng theo `y` */
  kind: string;
  originX: number;
  originY: number;
  scale: number;
  frames: number;
  frameMs: number;
  /** Số khung VÀO (đầu tờ) */
  intro: number;
  /** Khung đầu / cuối của vòng lặp */
  loopA: number;
  loopB: number;
  /** Số khung RA (cuối tờ) */
  outro: number;
}

const fin = (...v: number[]): boolean => v.every((n) => Number.isFinite(n));

/** Kế hoạch của MỘT vùng. `undefined` khi loại chưa có hình HU, tờ không phải tờ vùng, hoặc số liệu không hữu hạn / không dương: mã gọi giữ hình Graphics hiện có. */
export function planHuPersist(input: HuPersistInput): HuPersistPlan | undefined {
  const { info, kind, r, half } = input;
  if (!isHuPersist(kind) || info.shape !== kind) return undefined;
  if (!fin(r, info.w, info.h, info.frames, info.neo[0], info.neo[1])) return undefined;
  if (!(r > 0) || info.w <= 0 || info.h <= 0 || info.frames <= 0) return undefined;
  const extent = Math.max(Math.min(info.w, info.h) / 2, info.tam ?? 0);
  const raw = r / extent;
  const ratio =
    kind === "totem"
      ? HU_TOTEM_SCALE
      : kind === "trap"
        ? Math.min(HU_TRAP_SCALE_MAX, Math.max(HU_TRAP_SCALE_MIN, raw))
        : kind === "aura"
          ? Math.min(HU_AURA_SCALE_MAX, Math.max(HU_AURA_SCALE_MIN, r / HU_AURA_TAM))
          : Math.min(HU_PERSIST_SCALE_MAX, Math.max(HU_PERSIST_SCALE_MIN, raw));
  const lap = info.pha?.lap ?? defaultLap(kind, info.frames);
  return {
    kind,
    originX: info.neo[0] / info.w,
    originY: info.neo[1] / info.h,
    scale: ratio / (half ? HU_LOW_LINEAR : 1),
    frames: info.frames,
    frameMs: HU_FRAME_MS,
    intro: lap[0],
    loopA: lap[0],
    loopB: lap[1],
    outro: info.frames - 1 - lap[1],
  };
}

/** `pha.lap` mặc định khi tờ không khai: xem đầu tệp. Tượng ít hơn 5 khung thì không có vào / ra. */
function defaultLap(kind: string, frames: number): [number, number] {
  if (kind === "trap") return [0, 0];
  if (kind === "totem" && frames >= 5) return [2, frames - 2];
  return [0, frames - 1];
}

/**
 * Khung hiện lúc `elapsed` ms kể từ lúc dựng. `ms` = tồn tại tối đa của vật; `end` = `fxEnd` đã nhận (`at` = mốc, ms từ lúc dựng), `null` khi chưa có.
 * VÙNG / TƯỢNG: khung RA bắt đầu ở `ms - outro * frameMs` (kết thúc tự nhiên) hoặc ở `end.at` nếu đến sớm hơn; khi giờ đã vào pha RA thì ở yên trong pha đó (không quay lại vòng lặp).
 * BẪY: giữ khung CHỜ (`lap`) cho tới `fxEnd` `pop`; từ đó phát cảnh NỔ (các khung sau `lap`) MỘT lần rồi ở khung cuối; `gone` / hết giờ tự nhiên không phát cảnh nổ (bẫy chỉ mờ dần ở khung chờ).
 */
export function huPersistFrame(
  plan: HuPersistPlan,
  elapsed: number,
  ms: number,
  end: PersistEnd | null,
): number {
  if (!fin(elapsed, ms) || !(plan.frames > 0)) return 0;
  const t = Math.max(0, elapsed);
  const n = plan.loopB - plan.loopA + 1;
  if (plan.kind === "trap") {
    if (end?.why === "pop" && plan.outro > 0 && t >= end.at)
      return Math.min(plan.frames - 1, plan.loopB + 1 + Math.floor((t - end.at) / plan.frameMs));
    return plan.loopA + (Math.floor(t / plan.frameMs) % n);
  }
  const natural = ms - plan.outro * plan.frameMs;
  // đời ngắn hơn pha RA thì RA bắt đầu ngay từ khung đầu của nó (không nhảy thẳng tới khung cuối)
  const outroAt = plan.outro > 0 ? Math.max(0, Math.min(natural, end?.at ?? Infinity)) : Infinity;
  if (t >= outroAt)
    return Math.min(plan.frames - 1, plan.loopB + 1 + Math.floor((t - outroAt) / plan.frameMs));
  const introMs = plan.intro * plan.frameMs;
  if (t < introMs) return Math.floor(t / plan.frameMs);
  return plan.loopA + (Math.floor((t - introMs) / plan.frameMs) % n);
}

/** Số khung cảnh NỔ của bẫy (các khung sau khung chờ). */
export const huTrapBlastMs = (plan: HuPersistPlan): number => plan.outro * plan.frameMs;

/** Bẫy vừa nổ (`pop`) thì hình sống đủ cảnh nổ (dài hơn `PERSIST_POP_MS` của Graphics); còn lại như `persistLifeEnd`. */
export function huPersistLifeEnd(plan: HuPersistPlan, ms: number, end: PersistEnd | null): number {
  if (plan.kind === "trap" && end?.why === "pop") return Math.min(ms, end.at + huTrapBlastMs(plan));
  return persistLifeEnd({ ms }, end);
}

/** Độ đục: bẫy đang nổ giữ nguyên (cảnh nổ tự có khung tan); còn lại như `persistAlpha` (hiện dần, mờ dần). */
export function huPersistAlpha(
  plan: HuPersistPlan,
  ms: number,
  elapsed: number,
  end: PersistEnd | null,
): number {
  if (plan.kind === "trap" && end?.why === "pop")
    return Math.min(1, Math.max(0, elapsed / PERSIST_FADE_IN_MS));
  return persistAlpha({ ms }, elapsed, end);
}
