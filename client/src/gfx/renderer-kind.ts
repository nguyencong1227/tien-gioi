/**
 * Loại bộ dựng hình THẬT của trang (#2149, phát hiện của C ở #2130): khi trình duyệt KHÔNG có WebGL (tắt tăng tốc phần cứng, WebView cũ, máy rất cũ, Chrome >= 159 tắt SwiftShader tự động),
 * `Phaser.AUTO` rơi IM LẶNG sang Canvas2D, và Phaser Canvas2D KHÔNG hỗ trợ `Image.setTint()`: ba lớp phủ nền trắng nhuộm bằng `setTint` (ánh sáng chung, vignette, sương) vẽ ra MÀU TRẮNG TINH
 * thay vì màu bản đồ, nên ở bản đồ tối / sương dày cả màn hình bị cộng sáng trắng. Mô-đun này THUẦN (không Phaser): cảnh đọc `game.renderer.type`, đưa vào `rendererKindOf`, ghi vào kho nhỏ ở đây, và
 * `overlayFlags` chọn cờ lớp phủ an toàn cho từng loại.
 *
 * Đường lùi cho Canvas2D = TẮT ba lớp phủ (như bậc Thấp), không dựng sẵn texture đã nhuộm: (1) ba ảnh phủ TOÀN MÀN HÌNH trộn alpha mỗi khung là việc đắt trên Canvas2D (CPU vẽ từng điểm ảnh) mà máy
 * rơi vào ca này vốn yếu, nên bỏ còn là cách tiết kiệm khung hình; (2) texture nhuộm sẵn cần một `CanvasTexture` mỗi bản đồ x lớp x bậc, đổi khi sang bản đồ khác, tốn mã + bộ nhớ cho phần chỉ là
 * không khí; (3) mất bầu không khí đã là mức của bậc Thấp (`quality.ts`: ambient / vignette / sương đều tắt). Các `setTint` còn lại: xem `docs/HIEU_NANG_DI_DONG.md` mục 8 (bảng từng chỗ).
 */

/** `webgl` = có WebGL; `canvas` = Canvas2D (KHÔNG có `setTint`); `unknown` = chưa biết / loại khác (đối xử như `webgl`: không phạt khi không chắc). */
export type RendererKind = "webgl" | "canvas" | "unknown";

/** Hằng số loại bộ dựng của Phaser (`Phaser.CANVAS` = 1, `Phaser.WEBGL` = 2): truyền vào để mô-đun này không phải nhập Phaser. */
export interface RendererConstants {
  canvas: number;
  webgl: number;
}

/** Đọc `game.renderer.type` (không tin: có thể thiếu / sai kiểu khi `renderer` chưa dựng). */
export function rendererKindOf(type: unknown, consts: RendererConstants): RendererKind {
  if (type === consts.canvas) return "canvas";
  if (type === consts.webgl) return "webgl";
  return "unknown";
}

// Mặc định `webgl`: giữ đúng hành vi cũ cho tới khi cảnh biết loại thật (lớp phủ dựng SAU khi đã đọc `renderer.type`, xem `WorldScene.create`).
let current: RendererKind = "webgl";

export function getRendererKind(): RendererKind {
  return current;
}

export function setRendererKind(kind: RendererKind): void {
  current = kind;
}

/** Phần của hồ sơ chất lượng quyết định ba lớp phủ dùng `setTint` (`QualityProfile` khớp cấu trúc này). */
export interface OverlayFlags {
  ambient: boolean;
  vignette: boolean;
  fog: boolean;
  fogPatches: number;
}

/**
 * Cờ lớp phủ an toàn theo loại bộ dựng: `canvas` thì tắt cả ba (ánh sáng chung, vignette, sương; không đổi trường khác của `flags`), còn lại giữ nguyên (trả CHÍNH đối tượng vào).
 * Thuần, không đổi đối tượng đầu vào.
 */
export function overlayFlags<F extends OverlayFlags>(flags: F, kind: RendererKind): F {
  if (kind !== "canvas") return flags;
  return { ...flags, ambient: false, vignette: false, fog: false, fogPatches: 0 };
}
