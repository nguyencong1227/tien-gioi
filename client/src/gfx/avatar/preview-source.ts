// Nguồn hình của các khung xem thử (tạo nhân vật, tủ ngoại trang, tiệm, Thợ Tóc): cùng luật chọn gói như trong game (ngoại hình ĐỦ tờ thì gói bản 2, còn lại bản 1), để dáng đứng / đi xem thử là
// dáng thật trong game (mục 122, NV-06, NV-07). Khác game một điểm: chờ gói bản 2 tối đa `V2_WAIT_MS` rồi mới tải bản 1, nên bình thường không tải hai bộ và không nháy từ dáng cũ sang dáng mới.
import type { AvatarState } from "@tien-gioi/shared";
import type { PreviewAssetSource } from "../../look-preview";
import { avatar8On } from "./avatar-flag";
import {
  AVATAR_ART_L0,
  avatarLookKey,
  type AvatarArtManifest,
  type AvatarLookSpec,
} from "./look-assets";
import type { LookAssets } from "./row-cache";
import { sharedLayerStore, sharedV2 } from "./shared-store";
import type { V2Bundle } from "./v2-load";
import { V2_KEY_PREFIX, eligibleForV2, isV2Key, stripV2Key } from "./v2-pack";

/** Chờ hình bản 2 tối đa chừng này (ms) kể từ lúc chọn ngoại hình, quá thì hiện tạm bản 1 (ngắn hơn hẳn `PREVIEW_MISSING_MS`). */
export const V2_WAIT_MS = 1500;

interface Entry {
  spec: AvatarLookSpec;
  /** Lúc chọn ngoại hình này gần nhất. */
  at: number;
  k1?: string;
  /** Khoá ở kho bản 2; `null` = ngoại hình thiếu tờ ở bản 2. */
  k2?: string | null;
}

export interface PreviewSourceOptions {
  v1: PreviewAssetSource;
  manifest: AvatarArtManifest;
  loadV2: () => Promise<V2Bundle | null>;
  now: () => number;
}

export class PreviewSource implements PreviewAssetSource {
  /** `undefined` = đang tải, `null` = không có. */
  private v2: V2Bundle | null | undefined = null;
  private readonly entries = new Map<string, Entry>();
  /** Khoá đã trả ra ngoài -> khoá gốc của ngoại hình (bản xem thử đưa lại khoá nhận được lần trước). */
  private readonly origin = new Map<string, string>();

  constructor(private readonly o: PreviewSourceOptions) {}

  register(spec: AvatarLookSpec): string {
    if (this.v2 === null) this.load(); // lần đầu, hoặc lần trước tải lỗi
    const id = avatarLookKey(spec, this.o.manifest);
    const e = this.entries.get(id);
    if (e) e.at = this.o.now();
    else this.entries.set(id, { spec, at: this.o.now() });
    return this.latest(id);
  }

  latest(lookKey: string): string {
    const id = this.origin.get(lookKey) ?? lookKey;
    const e = this.entries.get(id);
    if (!e) return lookKey;
    const key = this.pick(id, e);
    this.origin.set(key, id);
    return key;
  }

  assets(lookKey: string, state?: AvatarState): LookAssets | null {
    return isV2Key(lookKey)
      ? (this.v2?.store.assets(stripV2Key(lookKey), state) ?? null)
      : this.o.v1.assets(lookKey, state);
  }

  private pick(id: string, e: Entry): string {
    const v2 = this.v2;
    if (v2 && e.k2 === undefined)
      e.k2 = eligibleForV2(e.spec, this.o.manifest, v2.pack.manifest)
        ? v2.store.register(e.spec)
        : null;
    if (v2 && e.k2) {
      e.k2 = v2.store.latest(e.k2);
      if (v2.store.assets(e.k2)) return V2_KEY_PREFIX + e.k2;
    }
    const hopeful = v2 === undefined || (v2 !== null && e.k2 !== null);
    if (hopeful && e.k1 === undefined && this.o.now() - e.at < V2_WAIT_MS) return id; // còn chờ bản 2: kho bản 1 chưa biết khoá này nên `assets` trả `null`
    e.k1 = e.k1 === undefined ? this.o.v1.register(e.spec) : this.o.v1.latest(e.k1);
    return e.k1;
  }

  private load(): void {
    this.v2 = undefined;
    void this.o.loadV2().then((b) => (this.v2 = b));
  }
}

let shared: PreviewAssetSource | null = null;

/** Nguồn hình xem thử của phiên. `?avatar8=0` thì chỉ bản 1, như trong game. */
export function previewSource(): PreviewAssetSource {
  shared ??= avatar8On()
    ? new PreviewSource({
        v1: sharedLayerStore(),
        manifest: AVATAR_ART_L0,
        loadV2: sharedV2,
        now: () => performance.now(),
      })
    : sharedLayerStore();
  return shared;
}
