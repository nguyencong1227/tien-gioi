// Vệt / quầng hiệu ứng BÁM NEO của nhân vật theo lớp (QUYET_DINH_M3 mục 86, #2365 PR 3; thiết kế `docs/THIET_KE_NGOAI_HINH.md` mục 4.5): kho tải LƯỜI sáu tờ `<anim>.{json,png}` (`fx-sheet.ts`)
// + bộ chọn ô vẽ theo khung thân. Thuần (không Phaser, không DOM): việc tải / giải mã đi qua hàm TIÊM VÀO (như `layer-store.ts`) nên test bằng Node; bản chạy trình duyệt dùng `fetchJsonUrl` /
// `decodePngUrl`. Thiếu / hỏng tờ nào thì KHÔNG vẽ vệt đó (thân vẫn hiện bình thường), thử tải lại sau `retryMs`. Chỉ chạy khi cờ `?avatar=lop` bật (`AvatarSystem` mới dựng kho này).
import { CAST_POSES, castStateOf, type AvatarDir, type Element } from "@tien-gioi/shared";
import type { RawImage } from "./compose";
import { rampOf, type Ramp, type Rgb } from "./dye";
import { fxDrawOf, parseFxSheet, recolorFx, type FxDraw, type FxSheet } from "./fx-sheet";

/** Thư mục gốc các tờ vệt trên máy chủ tĩnh (có `/` cuối): tệp ở `<gốc><cỡ>/<anim>.json|png`. */
export const FX_PACK_BASE_URL = "/assets/avatar-fx/";

/** Tên hoạt ảnh hợp lệ làm tên tệp (khớp `fx-sheet.ts`): chữ thường, số, gạch dưới. */
const ANIM_FILE = /^[a-z][a-z0-9_]{0,23}$/;

/** Mọi hoạt ảnh có tờ vệt (đòn đánh thường + năm tư thế niệm chiêu): để tải sẵn một lượt khi cảnh bật cờ ngoại hình theo lớp. */
export const FX_ANIM_LIST: readonly string[] = ["slash", ...CAST_POSES.map(castStateOf)];

/** Hoạt ảnh CÓ tờ vệt: đòn đánh thường + năm tư thế niệm chiêu. Trạng thái khác (idle / walk / hurt...) KHÔNG đi tải (khỏi gọi mạng vô ích mỗi khung). */
const FX_ANIMS: ReadonlySet<string> = new Set(["slash", ...CAST_POSES.map(castStateOf)]);

export interface FxTrailStoreOptions {
  /** Thư mục gốc (có `/` cuối), vd `FX_PACK_BASE_URL`. */
  baseUrl: string;
  /** Thư mục cỡ khung (`40x52`). */
  size: string;
  fetchJson: (url: string) => Promise<unknown>;
  decode: (url: string) => Promise<RawImage | null>;
  /** Chờ bao lâu (ms) trước khi thử tải lại một tờ đã lỗi (mặc định 30 000). */
  retryMs?: number;
  clock?: () => number;
}

/** Một tờ đã nạp xong: bảng mô tả + ảnh nguyên tờ. */
export interface FxReady {
  sheet: FxSheet;
  image: RawImage;
}

type Slot =
  { state: "loading" } | { state: "ready"; value: FxReady } | { state: "failed"; at: number };

export class FxTrailStore {
  private readonly slots = new Map<string, Slot>();
  private readonly retryMs: number;
  private readonly clock: () => number;

  constructor(private readonly o: FxTrailStoreOptions) {
    this.retryMs = o.retryMs ?? 30_000;
    this.clock = o.clock ?? (() => Date.now());
  }

  /** Tờ vệt của hoạt ảnh `anim` nếu ĐÃ nạp xong và hợp lệ; chưa thì bắt đầu nạp (một lần) và trả `null`; lỗi thì thử lại sau `retryMs`. */
  get(anim: string): FxReady | null {
    if (!FX_ANIMS.has(anim) || !ANIM_FILE.test(anim)) return null;
    const slot = this.slots.get(anim);
    if (slot?.state === "ready") return slot.value;
    if (slot?.state === "loading") return null;
    if (slot?.state === "failed" && this.clock() - slot.at < this.retryMs) return null;
    this.slots.set(anim, { state: "loading" });
    void this.load(anim);
    return null;
  }

  private async load(anim: string): Promise<void> {
    const base = `${this.o.baseUrl}${this.o.size}/${anim}`;
    try {
      const [json, image] = await Promise.all([
        this.o.fetchJson(`${base}.json`),
        this.o.decode(`${base}.png`),
      ]);
      const parsed = parseFxSheet(json);
      const ok =
        parsed.ok &&
        image !== null &&
        parsed.sheet.anim === anim &&
        image.w === parsed.sheet.sheet.w &&
        image.h === parsed.sheet.sheet.h;
      this.slots.set(
        anim,
        ok && parsed.ok && image
          ? { state: "ready", value: { sheet: parsed.sheet, image } }
          : { state: "failed", at: this.clock() },
      );
    } catch {
      this.slots.set(anim, { state: "failed", at: this.clock() });
    }
  }
}

/** Một khung vệt cần vẽ: cắt `draw` từ tờ `anim` (`image` đã nạp), đặt ô lệch `(draw.ox, draw.oy)` so với góc trên-trái khung thân. */
export interface FxFrame {
  anim: string;
  draw: FxDraw;
  ready: FxReady;
}

/**
 * Vệt của khung thân `frame` (0..) hướng `dir` ở hoạt ảnh `anim`, hoặc `null` khi KHÔNG có gì để vẽ (tờ chưa nạp / hỏng, khung không có vệt, số khung lạ).
 * `left` dùng hàng của `right` lật ngang (xem `fxDrawOf`): người gọi lật sprite theo `draw.flipX`.
 */
export function fxFrameOf(
  store: FxTrailStore,
  anim: string,
  dir: AvatarDir,
  frame: number,
): FxFrame | null {
  const ready = store.get(anim);
  if (!ready) return null;
  const draw = fxDrawOf(ready.sheet, dir, frame);
  return draw ? { anim, draw, ready } : null;
}

/** Trần số vệt hiện CÙNG LÚC (đề xuất ở #2365: bậc Vừa / Cao tối đa 8 người trong tầm nhìn; bậc Thấp chỉ nhân vật của mình, xem `fxTrailAllowed`). */
export const FX_TRAIL_MAX = 8;

/**
 * Có được vẽ vệt cho người này không: giảm chuyển động tắt hẳn; bậc Thấp chỉ nhân vật của mình; các bậc khác tới trần `FX_TRAIL_MAX` vệt cùng lúc
 * (`active` = số vệt đang hiện KHÔNG tính người này).
 */
export function fxTrailAllowed(opts: {
  reducedMotion: boolean;
  tier: "low" | "mid" | "high" | "ultra";
  isMe: boolean;
  active: number;
}): boolean {
  if (opts.reducedMotion) return false;
  if (opts.tier === "low" && !opts.isMe) return false;
  return opts.isMe || opts.active < FX_TRAIL_MAX;
}

/**
 * Sắc gốc của vệt theo HỆ chiêu (#2365 PR 4): ba sắc quy ước trong tờ (trắng bạc) đổi sang dải `rampOf(sắc gốc)`. `null` = giữ sắc gốc (hệ `none`; đòn đánh thường `slash` cũng giữ sắc
 * gốc: không có hệ). `Record<Element, ...>` buộc trình biên dịch báo lỗi khi `shared/` thêm hệ mới mà bảng này chưa có dòng. Cùng màu với `ELEMENT_COLOR` của `skill-bar.ts` (test canh khớp).
 */
export const FX_ELEMENT_BASE: Readonly<Record<Element, Rgb | null>> = {
  kim: 0xe0c25a,
  moc: 0x5fbf6a,
  thuy: 0x4a90e2,
  hoa: 0xe8573a,
  tho: 0xb8885a,
  bang: 0x8fd8f0,
  phong: 0x9fe3c2,
  loi: 0xc58cf2,
  am: 0x8a6fb0,
  none: null,
};

/** Dải nhuộm của hệ `element`, hoặc `null` (giữ sắc gốc): hệ lạ (máy chủ mới hơn client) / `none` / không phải chuỗi đều `null`, không ném lỗi. */
export function fxElementRamp(element: unknown): Ramp | null {
  if (
    typeof element !== "string" ||
    !Object.prototype.hasOwnProperty.call(FX_ELEMENT_BASE, element)
  )
    return null;
  const base = FX_ELEMENT_BASE[element as Element];
  return base === null ? null : rampOf(base);
}

/** Khoá texture của một tờ vệt đã nhuộm theo hệ: `avatar-fx-<anim>` (sắc gốc) hoặc `avatar-fx-<anim>-<hệ>`. */
export function fxTextureKey(anim: string, element: unknown): string {
  return fxElementRamp(element) === null
    ? `avatar-fx-${anim}`
    : `avatar-fx-${anim}-${String(element)}`;
}

/**
 * Ảnh nguyên tờ đã NHUỘM theo hệ (bản SAO, không đụng ảnh gốc trong kho); không có dải nhuộm thì trả chính ảnh gốc. Chỉ điểm ảnh đặc mang đúng ba sắc quy ước bị đổi
 * (`recolorFx`: alpha giữ nguyên), nên khói / quầng bán trong suốt giữ nguyên.
 */
export function tintedFxImage(
  ready: { sheet: Pick<FxSheet, "tints">; image: RawImage },
  element: unknown,
): RawImage {
  const ramp = fxElementRamp(element);
  if (ramp === null) return ready.image;
  const data = new Uint8ClampedArray(ready.image.data);
  recolorFx(data, ready.sheet.tints, ramp);
  return { w: ready.image.w, h: ready.image.h, data };
}
