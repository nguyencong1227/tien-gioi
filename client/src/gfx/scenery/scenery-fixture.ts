/**
 * Catalog MẪU cho test (CHỈ test dùng; danh mục thật do D / G viết ở `docs/canh-quan/<id>.md` rồi sinh `scenery.json`). Dựng thành JSON thô rồi cho qua `sanitizeScenery` như dữ liệu thật,
 * nên mọi test dùng chung một đường vào. Có đủ: cây 1x1 nhiều loài / biến thể (ưu tiên 1-3), cổ thụ 2x2 và 3x3, đá 1x1 / 2x2 chặn, cảnh không chặn, thảm thực vật, cụm, lớp xa, hiệu ứng.
 */
import { sanitizeScenery } from "./scenery-data";
import { DEFAULT_SCENERY_LIMITS, type SceneryCatalog } from "./scenery-types";

type RawKind = Record<string, unknown>;

export function sampleRaw(mapId: string): Record<string, unknown> {
  const frames: Record<string, unknown> = {};
  // 30 khung 32x32 xếp ở phần ảnh nối dài (y >= 504)
  for (let i = 1; i <= 30; i++)
    frames[`f${i}`] = {
      x: ((i - 1) % 10) * 36,
      y: 504 + Math.floor((i - 1) / 10) * 36,
      w: 32,
      h: 32,
    };
  const k = (
    group: string,
    slug: string,
    o: {
      blocks: boolean;
      w?: number;
      d?: number;
      height: number;
      frames: string[];
      density: string;
      grows: string[];
      priority: number;
    },
  ): RawKind => ({ id: `${mapId}.${group}.${slug}`, group, w: 1, d: 1, ...o });
  const kinds: RawKind[] = [
    k("cay", "tung", {
      blocks: true,
      height: 2,
      frames: ["f1", "f2"],
      density: "day",
      grows: ["moi_noi"],
      priority: 1,
    }),
    k("cay", "lieu", {
      blocks: true,
      height: 2,
      frames: ["f3", "f4", "f5"],
      density: "vua",
      grows: ["moi_noi"],
      priority: 1,
    }),
    k("cay", "dao", {
      blocks: true,
      height: 2,
      frames: ["f6", "f7"],
      density: "vua",
      grows: ["moi_noi"],
      priority: 2,
    }),
    k("cay", "linh", {
      blocks: true,
      height: 2,
      frames: ["f8"],
      density: "hiem",
      grows: ["moi_noi"],
      priority: 3,
    }),
    k("cay", "lieu_nuoc", {
      blocks: true,
      height: 2,
      frames: ["f29", "f30"],
      density: "day",
      grows: ["ven_nuoc"],
      priority: 1,
    }),
    k("cay", "co_thu", {
      blocks: true,
      w: 2,
      d: 2,
      height: 5,
      frames: ["f9", "f10"],
      density: "hiem",
      grows: ["moi_noi"],
      priority: 1,
    }),
    k("cay", "co_thu_linh", {
      blocks: true,
      w: 2,
      d: 2,
      height: 6,
      frames: ["f11"],
      density: "hiem",
      grows: ["moi_noi"],
      priority: 3,
    }),
    k("cay", "dai_thu", {
      blocks: true,
      w: 3,
      d: 3,
      height: 8,
      frames: ["f12"],
      density: "hiem",
      grows: ["moi_noi"],
      priority: 1,
    }),
    k("canh", "da_nho", {
      blocks: true,
      height: 1,
      frames: ["f13", "f14"],
      density: "vua",
      grows: ["moi_noi"],
      priority: 1,
    }),
    k("canh", "da_lon", {
      blocks: true,
      w: 2,
      d: 2,
      height: 2,
      frames: ["f15"],
      density: "vua",
      grows: ["moi_noi"],
      priority: 1,
    }),
    k("canh", "bia", {
      blocks: false,
      height: 2,
      frames: ["f16"],
      density: "hiem",
      grows: ["co"],
      priority: 2,
    }),
    k("canh", "cau_da", {
      blocks: false,
      w: 2,
      d: 1,
      height: 1,
      frames: ["f17"],
      density: "hiem",
      grows: ["ven_nuoc"],
      priority: 3,
    }),
    k("tham", "co_xanh", {
      blocks: false,
      height: 1,
      frames: ["f18", "f19"],
      density: "day",
      grows: ["co"],
      priority: 1,
    }),
    k("tham", "hoa", {
      blocks: false,
      height: 1,
      frames: ["f20", "f21", "f22"],
      density: "vua",
      grows: ["co"],
      priority: 1,
    }),
    k("tham", "nam", {
      blocks: false,
      height: 1,
      frames: ["f23"],
      density: "hiem",
      grows: ["co", "can_da"],
      priority: 2,
    }),
    k("tham", "sen", {
      blocks: false,
      height: 1,
      frames: ["f24"],
      density: "vua",
      grows: ["nuoc"],
      priority: 2,
    }),
    k("tham", "lau", {
      blocks: false,
      height: 1,
      frames: ["f25"],
      density: "vua",
      grows: ["ven_nuoc", "cat"],
      priority: 1,
    }),
    k("tham", "duong_xi", {
      blocks: false,
      height: 1,
      frames: ["f26"],
      density: "vua",
      grows: ["co_cao", "co"],
      priority: 3,
    }),
  ].map(({ group: _g, ...rest }) => rest);
  return {
    version: 1,
    mapId,
    frames,
    kinds,
    clusters: [
      {
        id: `${mapId}.cum.rung_tung`,
        members: [`${mapId}.cay.tung`, `${mapId}.tham.nam`],
        where: "rai_rac",
        minSize: 4,
        maxSize: 8,
      },
      {
        id: `${mapId}.cum.bai_lau`,
        members: [`${mapId}.tham.lau`, `${mapId}.tham.co_xanh`],
        where: "ven_nuoc",
        minSize: 3,
        maxSize: 6,
      },
      {
        id: `${mapId}.cum.ven_tran`,
        members: [`${mapId}.tham.hoa`, `${mapId}.tham.co_xanh`],
        where: "quanh_tran",
        minSize: 4,
        maxSize: 10,
      },
      {
        id: `${mapId}.cum.doc_duong`,
        members: [`${mapId}.tham.hoa`],
        where: "doc_duong",
        minSize: 3,
        maxSize: 5,
      },
    ],
    far: [
      { id: `${mapId}.xa.nui`, frame: "f27", priority: 1 },
      { id: `${mapId}.xa.may`, frame: "f28", priority: 2 },
    ],
    fx: [{ id: `${mapId}.fx.linh_khi`, particle: "spirit", priority: 2 }],
  };
}

export function sampleCatalog(mapId: string): SceneryCatalog {
  const r = sanitizeScenery(sampleRaw(mapId), mapId, DEFAULT_SCENERY_LIMITS);
  if (!r.ok) throw new Error(`catalog mẫu hỏng: ${r.error}`);
  return r.catalog;
}
