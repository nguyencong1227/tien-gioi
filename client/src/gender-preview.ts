// Ảnh XEM TRƯỚC ở ô chọn Nam / Nữ lúc tạo nhân vật (nit của A ở #1786: "ảnh xem trước ở ô chọn làm ở lát sau"): cắt khung đứng nhìn phải
// từ chính atlas người chơi sẽ thấy trong game (thân nữ: gói `atlas:than_xianxia`; thân nam: chibi ở atlas chính, hoặc gói `atlas:than_xianxia_nam`
// khi cờ `?than_nam` bật). Chỉ là trang trí: thiếu gói / lỗi mạng / dữ liệu sai thì ô giữ chữ Nam / Nữ như cũ, KHÔNG ném lỗi ra ngoài.
import { isGender, type Gender } from "@tien-gioi/shared";
import { atlasPackId, packs } from "./gfx/packs";

/** Khung ảnh trong atlas + kích thước atlas (điểm ảnh), đủ để cắt bằng CSS. */
export interface PreviewSprite {
  url: string;
  frame: { x: number; y: number; w: number; h: number };
  sheet: { w: number; h: number };
}

/** Nguồn ảnh xem trước của một giới tính. */
export interface PreviewSource {
  /** Mã gói cần tải trước (rỗng = atlas tĩnh có sẵn, không qua gói). */
  packId: string;
  /** Đường dẫn tương đối trong `/packs/` của atlas.png / atlas.json (gói), hoặc URL tuyệt đối (atlas tĩnh). */
  image: string;
  json: string;
  /** Tên khung (nhìn phải, đứng). */
  frameName: string;
}

const CHIBI: PreviewSource = {
  packId: "",
  image: "/assets/atlas.png",
  json: "/assets/atlas.json",
  frameName: "me-idle-right",
};
const NU: PreviewSource = {
  packId: atlasPackId("than_xianxia"),
  image: "atlas-than_xianxia/atlas.png",
  json: "atlas-than_xianxia/atlas.json",
  frameName: "me-nu-idle-right-0",
};
const NAM_XIANXIA: PreviewSource = {
  packId: atlasPackId("than_xianxia_nam"),
  image: "atlas-than_xianxia_nam/atlas.png",
  json: "atlas-than_xianxia_nam/atlas.json",
  frameName: "me-nam-idle-right-0",
};

/** Nguồn xem trước của một giới tính: nam là chibi, trừ khi cờ thân nam Xianxia bật (đúng thứ người chơi sẽ thấy khi vào game). */
export function previewSourceOf(gender: Gender, maleXianxia: boolean): PreviewSource {
  if (gender === "nu") return NU;
  return maleXianxia ? NAM_XIANXIA : CHIBI;
}

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/**
 * Lấy khung `name` trong tệp atlas (định dạng Phaser: `frames[name].frame` + `meta.size`); sai hình / số không hữu hạn / khung ra ngoài atlas / cỡ 0
 * thì `null`. Không tin dữ liệu tải về (tệp có thể hỏng hoặc bị thay): tên khung tra bằng `hasOwnProperty`, không bằng `[name]` trần.
 */
export function parseAtlasFrame(json: unknown, name: string): Omit<PreviewSprite, "url"> | null {
  if (!json || typeof json !== "object") return null;
  const root = json as { frames?: unknown; meta?: { size?: { w?: unknown; h?: unknown } } };
  const frames = root.frames;
  if (!frames || typeof frames !== "object" || !Object.prototype.hasOwnProperty.call(frames, name))
    return null;
  const f = (frames as Record<string, { frame?: Record<string, unknown> }>)[name]?.frame;
  const size = root.meta?.size;
  if (!f || !size) return null;
  const { x, y, w, h } = f;
  const sw = size.w;
  const sh = size.h;
  if (![x, y, w, h, sw, sh].every(num)) return null;
  const [fx, fy, fw, fh, sheetW, sheetH] = [x, y, w, h, sw, sh] as number[];
  if (fw <= 0 || fh <= 0 || sheetW <= 0 || sheetH <= 0) return null;
  if (fx < 0 || fy < 0 || fx + fw > sheetW || fy + fh > sheetH) return null;
  return { frame: { x: fx, y: fy, w: fw, h: fh }, sheet: { w: sheetW, h: sheetH } };
}

/** Phần tử đích (kiểu tối thiểu để test không cần DOM): `data-gender` + kiểu dáng. */
export interface PreviewTarget {
  dataset: { gender?: string };
  style: {
    width: string;
    height: string;
    backgroundImage: string;
    backgroundPosition: string;
    backgroundSize: string;
  };
  hidden?: boolean;
}

/** Gán ảnh cắt vào phần tử (chỉ bằng thuộc tính kiểu dáng, không chèn HTML / chuỗi CSS tự ghép: URL đi qua `url("...")` đã loại dấu nháy và xuống dòng). */
export function applyPreview(el: PreviewTarget, s: PreviewSprite, zoom = 1): void {
  const url = s.url.replace(/["\\\n\r]/g, "");
  el.style.width = `${s.frame.w * zoom}px`;
  el.style.height = `${s.frame.h * zoom}px`;
  el.style.backgroundImage = `url("${url}")`;
  el.style.backgroundPosition = `${-s.frame.x * zoom}px ${-s.frame.y * zoom}px`;
  el.style.backgroundSize = `${s.sheet.w * zoom}px ${s.sheet.h * zoom}px`;
  el.hidden = false;
}

/** Phần phụ thuộc mạng, tiêm vào để test không cần trình duyệt. */
export interface PreviewDeps {
  /** Đảm bảo gói đã tải; `true` nếu sẵn sàng. */
  ensurePack(packId: string): Promise<boolean>;
  /** URL (có băm) của tệp trong gói; `null` nếu không có. */
  fileUrl(packId: string, path: string): string | null;
  fetchJson(url: string): Promise<unknown>;
}

/** Tải một ảnh xem trước; mọi lỗi (gói không về, tệp hỏng, mạng) trả `null`. */
export async function loadPreview(
  src: PreviewSource,
  deps: PreviewDeps,
): Promise<PreviewSprite | null> {
  try {
    let imageUrl = src.image;
    let jsonUrl = src.json;
    if (src.packId) {
      if (!(await deps.ensurePack(src.packId))) return null;
      const i = deps.fileUrl(src.packId, src.image);
      const j = deps.fileUrl(src.packId, src.json);
      if (!i || !j) return null;
      imageUrl = i;
      jsonUrl = j;
    }
    const parsed = parseAtlasFrame(await deps.fetchJson(jsonUrl), src.frameName);
    return parsed ? { url: imageUrl, ...parsed } : null;
  } catch {
    return null;
  }
}

/**
 * Điền ảnh xem trước vào mọi phần tử `[data-gender]` trong `targets` (ô `.gender-preview` do `genderPickHtml` dựng). Mỗi giới tính tải MỘT lần dù có nhiều ô
 * (hai biểu mẫu); phần tử nào không tải được thì giữ ẩn. Trả lời hứa xong khi mọi ô đã xử lý; không bao giờ ném lỗi.
 */
export async function fillGenderPreviews(
  targets: readonly PreviewTarget[],
  maleXianxia: boolean,
  deps: PreviewDeps,
): Promise<void> {
  const cache = new Map<Gender, Promise<PreviewSprite | null>>();
  await Promise.all(
    targets.map(async (el) => {
      const g = el.dataset.gender;
      if (!isGender(g)) return;
      if (!cache.has(g)) cache.set(g, loadPreview(previewSourceOf(g, maleXianxia), deps));
      const sprite = await cache.get(g);
      if (sprite) applyPreview(el, sprite);
    }),
  );
}

/** Phụ thuộc thật của trình duyệt: gói qua `packs()` (cùng URL có băm mà game dùng nên khớp bộ nhớ đệm), tệp JSON qua `fetch`. */
export function browserPreviewDeps(): PreviewDeps {
  return {
    ensurePack: async (id) => (await packs().ensure(id, { timeoutMs: 8000 })) !== "failed",
    fileUrl: (id, path) => packs().fileUrl(id, path),
    fetchJson: async (url) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    },
  };
}
