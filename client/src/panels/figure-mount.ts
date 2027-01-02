/**
 * Gắn hình nhân vật ĐANG MẶC vào một khung (bảng Đạo thể kiểu mới `?menu=moi`, #3880), NẠP LƯỜI cùng chunk `ui-panels` (`ui-panels.ts`): `LookPreview` + `previewSource` đã nằm trong chunk này
 * (Ngoại trang dùng) nên KHÔNG thêm chunk chung nào. Đặt lời gọi `import()` ở `WorldScene` thì Rollup tách hai module đó ra chunk riêng (+2,4 KB tổng JS, đo ở #3880): đừng chuyển.
 * Cùng bộ ghép lớp và kho ảnh với game. Trạng thái ở `host.dataset.hinh` (`loading` / `ready` / `missing`: thiếu gói hình thì CSS ẩn khung). `setLook` gọi lại mỗi lần vẽ lại bảng nên rẻ
 * (cùng ngoại hình thì `LookPreviewCore` bỏ qua).
 */
import { displayLook, sanitizeGender } from "@tien-gioi/shared";
import { isReducedMotion } from "../a11y";
import { previewSource } from "../gfx/avatar/preview-source";
import { LookPreview } from "../look-preview";

export interface Figure {
  setLook(a: { look: unknown; gender: unknown; robe?: unknown; weapon?: unknown }): void;
  destroy(): void;
}

export function mount(host: HTMLElement): Figure {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Nhân vật đang mặc");
  host.append(canvas);
  const preview = new LookPreview(canvas, {
    source: previewSource(),
    reducedMotion: isReducedMotion,
    onStatus: (s) => (host.dataset.hinh = s),
  });
  preview.start(); // vòng vẽ chỉ chạy khi canvas hiện: bảng đóng thì không tốn khung nào
  return {
    setLook: (a) => {
      const gender = sanitizeGender(a.gender);
      preview.core.setLook(gender, displayLook(a.look, gender), a.robe, a.weapon);
    },
    destroy: () => {
      preview.stop();
      canvas.remove();
    },
  };
}
