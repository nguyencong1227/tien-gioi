// Kho ảnh lớp DÙNG CHUNG cho cả màn tạo nhân vật (xem trước ở `look-pick-ui.ts`) và game (`AvatarSystem`): một gói hình chỉ giải mã MỘT lần cho cả phiên, thay vì mỗi nơi một kho
// (góp ý của A ở #2085: gấp đôi bộ nhớ ảnh và kho của màn đăng nhập sống mãi). Mặc định dùng bảng hình mẫu L0 và `/assets/avatar/`; chỉ dựng khi có người hỏi.
import { AvatarLayerStore, decodePngUrl, fetchJsonUrl } from "./layer-store";
import { AVATAR_ART_L0 } from "./look-assets";
import { loadV2, type V2Bundle } from "./v2-load";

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

let v2: Promise<V2Bundle | null> | null = null;

/** Gói hình bản 2 của phiên (bảng kê + kho ảnh), DÙNG CHUNG giữa game và các khung xem thử. Tải lỗi thì trả `null` và lần hỏi sau tải lại. */
export function sharedV2(): Promise<V2Bundle | null> {
  v2 ??= loadV2({
    v1: AVATAR_ART_L0,
    fetchJson: fetchJsonUrl,
    decode: decodePngUrl,
    v1Bytes: () => sharedLayerStore().held(),
  }).then((b) => {
    if (!b) v2 = null;
    return b;
  });
  return v2;
}

/** CHỈ cho test: quên kho đã dựng. */
export function resetSharedLayerStoreForTest(): void {
  v2 = null;
  shared = null;
}
