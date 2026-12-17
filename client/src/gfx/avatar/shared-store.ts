// Kho ảnh lớp DÙNG CHUNG cho cả màn tạo nhân vật (xem trước ở `look-pick-ui.ts`) và game (`AvatarSystem`): một gói hình chỉ giải mã MỘT lần cho cả phiên, thay vì mỗi nơi một kho
// (góp ý của A ở #2085: gấp đôi bộ nhớ ảnh và kho của màn đăng nhập sống mãi). Mặc định dùng bảng hình mẫu L0 và `/assets/avatar/`; chỉ dựng khi có người hỏi.
import { AvatarLayerStore, decodePngUrl, fetchJsonUrl } from "./layer-store";
import { AVATAR_ART_L0 } from "./look-assets";

/** Thư mục gốc gói hình trên máy chủ tĩnh (có `/` cuối). */
export const AVATAR_PACK_BASE_URL = "/assets/avatar/";

let shared: AvatarLayerStore | null = null;

/** Kho ảnh lớp của phiên (dựng lần đầu được hỏi, các lần sau trả lại cùng một đối tượng). */
export function sharedLayerStore(): AvatarLayerStore {
  shared ??= new AvatarLayerStore({
    manifest: AVATAR_ART_L0,
    baseUrl: AVATAR_PACK_BASE_URL,
    fetchJson: fetchJsonUrl,
    decode: decodePngUrl,
  });
  return shared;
}

/** CHỈ cho test: quên kho đã dựng. */
export function resetSharedLayerStoreForTest(): void {
  shared = null;
}
