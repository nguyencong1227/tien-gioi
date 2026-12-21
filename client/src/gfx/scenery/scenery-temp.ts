/**
 * Catalog + hình TẠM cho cảnh quan (L2 của #2146; QUYET_DINH_M3 mục 82 / 83 cho phép hình tạm trong lúc chờ Dev I vẽ): CHỈ cây chặn, mọi loại dùng MỘT khung `tg-tree` đã có trong `tileset_world.png`
 * (`VISUAL_TREE_FRAME`), khác nhau bằng MÀU NHUỘM và độ PHÓNG: cổ thụ 2x2 / 3x3 là cây phóng to (cao >= 3 ô nên vào bộ mờ che người). Đá, thảm, cảnh KHÔNG có ở đây: chưa có hình, ô giữ hình mặc định.
 * Khi `scenery.json` thật của gói bản đồ có (L1b + L4) thì thay mô-đun này; chỉ chạy sau cờ `?scenery=1` (mặc định TẮT).
 */
import { VISUAL_TREE_FRAME } from "../map-visual";
import type { SceneryCatalog, SceneryKind } from "./scenery-types";

/**
 * Chế độ của cờ `?scenery` (L5, PR3: MẶC ĐỊNH BẬT): `off` (`=0`, tắt hẳn: `scenery` giữ `undefined`), `explicit` (`=1`, TƯỜNG MINH, cho dev chụp so sánh: gói thiếu / hỏng thì lùi về hình TẠM),
 * `auto` (KHÔNG có cờ, hoặc `=auto`, hoặc giá trị lạ: đường người chơi: CHỈ gói THẬT, thiếu / hỏng / còn cây hình tạm thì bỏ hẳn và giữ cây mặc định).
 */
export type SceneryMode = "off" | "explicit" | "auto";
export function sceneryMode(search: string): SceneryMode {
  try {
    const v = new URLSearchParams(search).get("scenery");
    return v === "0" ? "off" : v === "1" ? "explicit" : "auto";
  } catch {
    return "off"; // không đọc được chuỗi truy vấn: giữ cây mặc định (an toàn hơn bật)
  }
}
export const sceneryEnabled = (search: string): boolean => sceneryMode(search) !== "off";

/** Hình tạm của một loại: phóng thêm (nhân với `TILE / VISUAL_TILE`) và màu nhuộm theo biến thể. */
export interface TempLook {
  scale: number;
  tints: readonly number[];
}

/** Tên khung TẠM trong catalog (`tg-tree` ở `map-visual.ts`; bộ dựng `canh-quan-md.mjs` dùng cùng tên): khung nào KHÁC tên này là khung THẬT của tờ cảnh quan (L4). */
export const TEMP_FRAME_ID = "tg_tree";
const FRAME = TEMP_FRAME_ID;

interface TempKind {
  slug: string;
  w: number;
  d: number;
  height: number;
  density: "hiem" | "vua" | "day";
  priority: 1 | 2 | 3;
  scale: number;
  tints: number[];
}

/** Bảng loại tạm: 1x1 nhiều loài (nhuộm khác nhau), cổ thụ 2x2 (x1,5) và 3x3 (x2). Ưu tiên 1 phủ được mọi khuôn (V5), tổng chữ ký cây 1x1 ưu tiên 1 >= 3. */
const TEMP_KINDS: readonly TempKind[] = [
  {
    slug: "tung",
    w: 1,
    d: 1,
    height: 2,
    density: "day",
    priority: 1,
    scale: 1,
    tints: [0xffffff, 0xc8e6c0],
  },
  {
    slug: "lieu",
    w: 1,
    d: 1,
    height: 2,
    density: "vua",
    priority: 1,
    scale: 1,
    tints: [0xd9f0b0, 0xb8d890, 0xe8e0a0],
  },
  {
    slug: "phong",
    w: 1,
    d: 1,
    height: 2,
    density: "vua",
    priority: 2,
    scale: 1,
    tints: [0xffb890, 0xf0a070],
  },
  {
    slug: "bach",
    w: 1,
    d: 1,
    height: 2,
    density: "vua",
    priority: 2,
    scale: 1,
    tints: [0xb0c8e0, 0xa0b8d0],
  },
  {
    slug: "linh",
    w: 1,
    d: 1,
    height: 2,
    density: "hiem",
    priority: 3,
    scale: 1,
    tints: [0xc0a0ff],
  },
  {
    slug: "co_thu",
    w: 2,
    d: 2,
    height: 3,
    density: "hiem",
    priority: 1,
    scale: 1.5,
    tints: [0xffffff, 0xd0e8c0],
  },
  {
    slug: "co_thu_linh",
    w: 2,
    d: 2,
    height: 3,
    density: "hiem",
    priority: 3,
    scale: 1.5,
    tints: [0xc0a0ff],
  },
  {
    slug: "dai_thu",
    w: 3,
    d: 3,
    height: 4,
    density: "hiem",
    priority: 1,
    scale: 2,
    tints: [0xe0f0d0],
  },
];

const cache = new Map<string, { catalog: SceneryCatalog; looks: ReadonlyMap<string, TempLook> }>();

/**
 * Catalog tạm của bản đồ `mapId` và bảng hình tạm theo id loại. Nhớ theo bản đồ. Dựng TRỰC TIẾP (không qua `sanitizeScenery`: dữ liệu của chính mã này, và bộ kiểm tệp ~2 KB gzip chưa cần có trong gói
 * cho tới khi có `scenery.json` thật, L1b); test (`scenery-job.test.ts`) tuần tự hoá catalog này rồi cho qua `sanitizeScenery` để CHỨNG MINH nó hợp lệ như dữ liệu thật.
 */
export function tempCatalog(mapId: string): {
  catalog: SceneryCatalog;
  looks: ReadonlyMap<string, TempLook>;
} {
  const have = cache.get(mapId);
  if (have) return have;
  const f = VISUAL_TREE_FRAME;
  const kinds: SceneryKind[] = TEMP_KINDS.map((k) => ({
    id: `${mapId}.cay.${k.slug}`,
    group: "cay",
    blocks: true,
    w: k.w,
    d: k.d,
    height: k.height,
    frames: k.tints.map(() => FRAME),
    density: k.density,
    grows: ["moi_noi"],
    priority: k.priority,
  }));
  const looks = new Map<string, TempLook>(
    TEMP_KINDS.map((k) => [`${mapId}.cay.${k.slug}`, { scale: k.scale, tints: k.tints }]),
  );
  const out = {
    catalog: {
      mapId,
      frames: new Map([[FRAME, { x: f.x, y: f.y, w: f.w, h: f.h }]]),
      kinds,
      clusters: [],
      far: [],
      fx: [],
    },
    looks,
  };
  cache.set(mapId, out);
  return out;
}
