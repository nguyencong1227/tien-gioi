// Nạp gói hình bản 2 (bảng kê + kho ảnh riêng): MỘT chỗ dựng cho cả game (`AvatarSystem`) và bản xem thử (`preview-source.ts`), để hai nơi dùng chung một kho (`sharedV2`).
import { AVATAR_STORE_CAP_MB, AvatarLayerStore, type LayerStoreOptions } from "./layer-store";
import type { AvatarArtManifest } from "./look-assets";
import { AVATAR_V2_BASE_URL, parseV2Manifest, type V2Manifest } from "./v2-pack";

export interface V2Bundle {
  pack: V2Manifest;
  store: AvatarLayerStore;
}

export interface V2LoadOptions {
  /** Bảng kê bản 1 (cỡ khung + thứ tự y phục). */
  v1: AvatarArtManifest;
  baseUrl?: string;
  fetchJson: LayerStoreOptions["fetchJson"];
  decode: LayerStoreOptions["decode"];
  clock?: () => number;
  /** Byte kho bản 1 đang giữ: kho v2 được phần còn lại của `AVATAR_STORE_CAP_MB`, không dưới một nửa (#3569). */
  v1Bytes?: () => number;
}

/** Tải `manifest.json` rồi dựng kho ảnh. Mạng lỗi / bảng kê hỏng / sai bản: `null`, không ném (nơi gọi ở lại gói bản 1). */
export async function loadV2(o: V2LoadOptions): Promise<V2Bundle | null> {
  const baseUrl = o.baseUrl ?? AVATAR_V2_BASE_URL;
  try {
    const pack = parseV2Manifest(await o.fetchJson(`${baseUrl}${o.v1.size}/manifest.json`), o.v1);
    if (!pack) return null;
    return {
      pack,
      // hai kho chung trần: mỗi ngoại hình dùng MỘT trong hai nên v2 lấy phần kho bản 1 không dùng; RAM xấu nhất vẫn 24 + 12 MiB (kho bản 1 đầy sau khi v2 đã đầy)
      store: new AvatarLayerStore({
        manifest: pack.manifest,
        baseUrl,
        fetchJson: o.fetchJson,
        decode: o.decode,
        clock: o.clock,
        capBytes: AVATAR_STORE_CAP_MB * 1024 * 1024,
        otherBytes: o.v1Bytes ?? (() => (AVATAR_STORE_CAP_MB * 1024 * 1024) / 2),
        // không biết kho bản 1 giữ bao nhiêu thì ở lại nửa trần
        minCapBytes: (AVATAR_STORE_CAP_MB * 1024 * 1024) / 2,
      }),
    };
  } catch {
    return null;
  }
}
