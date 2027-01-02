// Xem trước ngoại hình ở màn tạo nhân vật (#2000 L2'; `docs/THIET_KE_NGOAI_HINH.md` mục 8): ghép MỘT khung bằng CHÍNH bộ ghép lớp của game (`gfx/avatar/compose.ts`, cùng kho ảnh
// `AvatarLayerStore`, cùng bảng nhuộm) rồi vẽ lên một `<canvas>` nhỏ. Không Phaser: màn tạo nhân vật chạy trước khi có cảnh.
//
// Chia hai tầng để test được bằng Node: `LookPreviewCore` (logic, nhận `assets` / `draw` / `now` được TIÊM VÀO, gọi `tick()` mỗi khung) và `LookPreview` (vỏ trình duyệt:
// canvas + `requestAnimationFrame`). Thiếu gói hình (hoặc lỗi mạng) thì trạng thái là `missing` sau `PREVIEW_MISSING_MS`: giao diện hiện chữ thay hình, các nút chọn vẫn dùng được
// (client luôn chạy đủ khi thiếu gói, như quy tắc gói tài nguyên).
import { type AvatarDir, type AvatarState, type Gender, type Look } from "@tien-gioi/shared";
import { composeFrame, type RawImage } from "./gfx/avatar/compose";
import { rowFrameCount } from "./gfx/avatar/row-compose";
import {
  AVATAR_ART_L0,
  avatarLookKey,
  robeBacOf,
  robeDefaults,
  type AvatarArtManifest,
  type AvatarLookSpec,
} from "./gfx/avatar/look-assets";
import type { LookAssets } from "./gfx/avatar/row-cache";

/** Thứ tự xoay vòng của bản xem trước (nhìn thẳng trước, rồi quay phải, quay lưng, quay trái). */
export const PREVIEW_DIRS: readonly AvatarDir[] = ["down", "right", "up", "left"];

/** Hoạt ảnh của bản xem trước: đứng và đi (bộ ghép chỉ có hình cho các trạng thái trong `AvatarArtManifest.states`). */
export const PREVIEW_ANIMS = ["idle", "walk"] as const;
export type PreviewAnim = (typeof PREVIEW_ANIMS)[number];

/** Tốc độ khung của gói bản 1 (khung / giây); gói bản 2 khai nhịp riêng (`anchors.ms`) thì theo gói, đúng như trong game. */
export const PREVIEW_FPS: Readonly<Record<PreviewAnim, number>> = { idle: 4, walk: 8 };

/** Chờ bao lâu (ms) mà vẫn chưa có hình thì coi là thiếu gói và báo bằng chữ. */
export const PREVIEW_MISSING_MS = 4000;

export type PreviewStatus = "loading" | "ready" | "missing";

/** Hướng kế tiếp khi xoay `delta` nấc (dương = theo thứ tự `PREVIEW_DIRS`, âm = ngược lại); hướng lạ coi như `down`. */
export function rotateDir(dir: AvatarDir, delta: number): AvatarDir {
  const n = PREVIEW_DIRS.length;
  const at = Math.max(0, PREVIEW_DIRS.indexOf(dir));
  const step = Number.isFinite(delta) ? Math.trunc(delta) : 0;
  return PREVIEW_DIRS[(((at + step) % n) + n) % n]!;
}

/** Hoạt ảnh dùng được: giữ `anim` nếu gói hình CÓ hình cho nó, không thì trạng thái đầu của gói (không có gì -> `idle`). */
export function previewAnimFor(anim: PreviewAnim, manifest: AvatarArtManifest): string {
  return (manifest.states as readonly string[]).includes(anim)
    ? anim
    : (manifest.states[0] ?? "idle");
}

/** Chỉ số khung ở thời điểm `nowMs` kể từ `startMs` (vòng lặp). Số khung <= 0, tốc độ <= 0, hay thời gian không hữu hạn thì khung 0. */
export function frameAt(nowMs: number, startMs: number, count: number, fps: number): number {
  if (!Number.isFinite(nowMs) || !Number.isFinite(startMs) || !(count > 0) || !(fps > 0)) return 0;
  const f = Math.floor(((nowMs - startMs) / 1000) * fps);
  return ((f % count) + count) % count;
}

/**
 * Mọi thứ bộ ghép cần để dựng ngoại hình xem trước. `robe` = id pháp bào đang mặc (bộ y phục theo bậc + màu gốc như ngoài game, `AvatarSystem.lookKeyFor`); không truyền / không mặc =
 * Phàm Nhân (áo vải, màu mặc định), đúng như người mới tạo nhân vật: màn tạo nhân vật nạp trước được tờ y phục mà trong game người đó dùng.
 */
export function previewSpec(
  gender: Gender,
  look: Look,
  robe: unknown = "",
  weapon: unknown = "",
): AvatarLookSpec {
  return {
    gender,
    look,
    defaults: robeDefaults(robe),
    bac: robeBacOf(robe),
    robe: typeof robe === "string" ? robe : "",
    weapon: typeof weapon === "string" ? weapon : "",
  };
}

/** Phần của kho ảnh mà lõi xem trước dùng (`AvatarLayerStore` khớp cấu trúc này). */
export interface PreviewAssetSource {
  register(spec: AvatarLookSpec): string;
  /** `state`: hoạt ảnh sắp ghép, để kho nạp đúng nhóm tờ của nó (thiếu = nhóm gốc: đứng, đi). */
  assets(lookKey: string, state?: AvatarState): LookAssets | null;
  /** Khoá nên dùng bây giờ (đổi khi tờ áo từng lỗi nay tải lại được); bình thường là chính `lookKey`. */
  latest(lookKey: string): string;
}

export interface PreviewCoreOptions {
  source: PreviewAssetSource;
  manifest?: AvatarArtManifest;
  /** Vẽ một khung lên màn; `null` = xoá (chưa có hình) */
  draw: (img: RawImage | null) => void;
  now: () => number;
  /** Giảm chuyển động: giữ khung 0 (không chạy hoạt ảnh). Hàm để đọc cài đặt MỖI khung (người chơi đổi giữa chừng). */
  reducedMotion?: () => boolean;
  /** Gọi khi trạng thái (`loading` / `ready` / `missing`) đổi */
  onStatus?: (s: PreviewStatus) => void;
}

/** Lõi thuần của bản xem trước: giữ ngoại hình / hướng / hoạt ảnh, mỗi `tick()` ghép khung cần vẽ và chỉ vẽ lại khi thật sự đổi. */
export class LookPreviewCore {
  private readonly manifest: AvatarArtManifest;
  /** Khoá của kho ảnh (giá trị `register` trả về, dùng để hỏi `assets`) */
  private key: string | null = null;
  /** Khoá TA tính (`avatarLookKey`) để biết ngoại hình có đổi không, không phụ thuộc cách kho đặt khoá */
  private specKey: string | null = null;
  private dir: AvatarDir = "down";
  private anim: PreviewAnim = "idle";
  private since = 0;
  private startedAt = 0;
  private status: PreviewStatus = "loading";
  private lastDrawn = "";

  constructor(private readonly o: PreviewCoreOptions) {
    this.manifest = o.manifest ?? AVATAR_ART_L0;
    this.startedAt = o.now();
    this.since = this.startedAt;
  }

  /** Đặt ngoại hình cần xem (mỗi lần đổi bắt đầu nạp ảnh còn thiếu; đồng hồ chờ "thiếu gói" tính lại). */
  setLook(gender: Gender, look: Look, robe: unknown = "", weapon: unknown = ""): void {
    const spec = previewSpec(gender, look, robe, weapon);
    const specKey = avatarLookKey(spec, this.manifest);
    if (specKey === this.specKey) return;
    this.specKey = specKey;
    this.key = this.o.source.register(spec);
    this.startedAt = this.o.now();
    this.lastDrawn = "";
  }

  setDir(dir: AvatarDir): void {
    if (dir !== this.dir) {
      this.dir = dir;
      this.lastDrawn = "";
    }
  }

  rotate(delta: number): AvatarDir {
    this.setDir(rotateDir(this.dir, delta));
    return this.dir;
  }

  setAnim(anim: PreviewAnim): void {
    if (anim !== this.anim) {
      this.anim = anim;
      this.since = this.o.now(); // `anim` nằm trong chữ ký vẽ nên đổi hoạt ảnh tự vẽ lại
    }
  }

  getDir(): AvatarDir {
    return this.dir;
  }

  getAnim(): PreviewAnim {
    return this.anim;
  }

  getStatus(): PreviewStatus {
    return this.status;
  }

  /** Mỗi khung hình: ghép + vẽ nếu cần. Không ném lỗi (thiếu ảnh / bảng neo thiếu khung -> xoá và đợi). */
  tick(): void {
    const now = this.o.now();
    const key = this.key && this.o.source.latest(this.key);
    if (key !== this.key) {
      this.key = key;
      this.startedAt = now;
      this.lastDrawn = "";
    }
    const a = key ? this.o.source.assets(key) : null;
    if (!a) {
      this.setStatus(now - this.startedAt >= PREVIEW_MISSING_MS ? "missing" : "loading");
      if (this.lastDrawn !== "none") {
        this.lastDrawn = "none";
        this.o.draw(null);
      }
      return;
    }
    const anim = previewAnimFor(this.anim, this.manifest);
    const n = rowFrameCount(a.anchors, this.dir, anim);
    if (n === 0) {
      this.setStatus("missing"); // bảng neo không có hàng này: như thiếu hình
      if (this.lastDrawn !== "none") {
        this.lastDrawn = "none";
        this.o.draw(null);
      }
      return;
    }
    const ms = a.anchors.ms?.get(anim);
    const frame = this.o.reducedMotion?.()
      ? 0
      : frameAt(now, this.since, n, ms ? 1000 / ms : PREVIEW_FPS[this.anim]);
    const sig = `${anim}|${frame}`; // đổi ngoại hình / hướng đã tự xoá `lastDrawn` ở `setLook` / `setDir`
    this.setStatus("ready");
    if (sig === this.lastDrawn) return;
    const img = composeFrame(a.anchors, a.images, a.palettes, this.dir, anim, frame);
    this.lastDrawn = sig;
    this.o.draw(img);
  }

  private setStatus(s: PreviewStatus): void {
    if (s === this.status) return;
    this.status = s;
    this.o.onStatus?.(s);
  }
}

// ---------------------------------------------------------------- vỏ trình duyệt (Chrome thật kiểm ở `check-tao-nv.mjs`)

export interface LookPreviewOptions {
  source: PreviewAssetSource;
  manifest?: AvatarArtManifest;
  reducedMotion?: () => boolean;
  onStatus?: (s: PreviewStatus) => void;
}

/** Gắn `LookPreviewCore` vào một `<canvas>` (cỡ trong của canvas = cỡ khung) và vòng `requestAnimationFrame`. */
export class LookPreview {
  readonly core: LookPreviewCore;
  private raf = 0;
  private running = false;
  /** Canvas đang hiển thị (không nằm trong phần tử bị ẩn): chỉ khi đó mới chạy vòng `requestAnimationFrame` */
  private visible = false;
  private observer: IntersectionObserver | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    o: LookPreviewOptions,
  ) {
    const ctx = canvas.getContext("2d");
    this.core = new LookPreviewCore({
      source: o.source,
      manifest: o.manifest,
      reducedMotion: o.reducedMotion,
      onStatus: o.onStatus,
      now: () => performance.now(),
      draw: (img) => {
        if (!ctx) return;
        if (!img) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          return;
        }
        if (canvas.width !== img.w) canvas.width = img.w;
        if (canvas.height !== img.h) canvas.height = img.h;
        ctx.putImageData(new ImageData(new Uint8ClampedArray(img.data), img.w, img.h), 0, 0);
      },
    });
  }

  /**
   * Bắt đầu: vòng vẽ chỉ chạy khi canvas HIỂN THỊ (`IntersectionObserver`). Vào game thì `ui.ts` chỉ ẩn `#login` (không gỡ phần tử, `destroy` không ai gọi), nên nếu không dừng theo hiển thị thì
   * mỗi khung hình vẫn có một callback rAF suốt phiên chơi (góp ý của A ở #2085). Ẩn = hủy rAF (0 callback); hiện lại = chạy tiếp.
   */
  start(): void {
    if (this.running) return;
    this.running = true;
    if (typeof IntersectionObserver === "undefined") {
      this.setVisible(true); // trình duyệt quá cũ: giữ cách cũ (luôn chạy)
      return;
    }
    this.observer = new IntersectionObserver((entries) => {
      const last = entries[entries.length - 1];
      if (last) this.setVisible(last.isIntersecting);
    });
    this.observer.observe(this.canvas);
  }

  private setVisible(v: boolean): void {
    if (v === this.visible || !this.running) return;
    this.visible = v;
    if (!v) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      return;
    }
    const loop = () => {
      if (!this.running || !this.visible) return;
      this.core.tick();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    this.visible = false;
    this.observer?.disconnect();
    this.observer = null;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
}
