// Kiểm `scenery.json` của gói bản đồ (`sanitizeScenery`): tệp đến từ máy chủ web nên KHÔNG TIN; sai bất kỳ điều nào là bỏ CẢ tệp (docs/THIET_KE_CANH_DA_DANG.md mục 2.2).
import { describe, expect, it } from "vitest";
import { sanitizeScenery } from "./scenery-data";
import { sampleCatalog, sampleRaw } from "./scenery-fixture";
import { DEFAULT_SCENERY_LIMITS } from "./scenery-types";

const M = "kiem_trach";
const L = DEFAULT_SCENERY_LIMITS;
const clone = (): Record<string, any> => JSON.parse(JSON.stringify(sampleRaw(M)));
const err = (raw: unknown, map = M, limits = L): string => {
  const r = sanitizeScenery(raw, map, limits);
  return r.ok ? "" : r.error;
};

describe("sanitizeScenery: tệp hợp lệ", () => {
  it("catalog mẫu qua được; kiểu / số lượng đúng; frames là Map", () => {
    const c = sampleCatalog(M);
    expect(c.mapId).toBe(M);
    expect(c.kinds).toHaveLength(18);
    expect(c.frames).toBeInstanceOf(Map);
    expect(c.clusters).toHaveLength(4);
    expect(c.far).toHaveLength(2);
    expect(c.fx).toHaveLength(1);
    const tung = c.kinds.find((k) => k.id === `${M}.cay.tung`)!;
    expect(tung).toMatchObject({ group: "cay", blocks: true, w: 1, d: 1, height: 2, priority: 1 });
    expect(tung.frames).toEqual(["f1", "f2"]);
  });

  it("không giữ tham chiếu tới đối tượng đầu vào (sửa đầu vào sau đó không đổi catalog)", () => {
    const raw = clone();
    const r = sanitizeScenery(raw, M, L);
    expect(r.ok).toBe(true);
    raw.kinds[0].frames.push("f9");
    raw.kinds[0].priority = 3;
    if (r.ok) {
      expect(r.catalog.kinds[0]!.frames).toEqual(["f1", "f2"]);
      expect(r.catalog.kinds[0]!.priority).toBe(1);
    }
  });

  it("clusters / far / fx có thể vắng (mặc định rỗng)", () => {
    const raw = clone();
    delete raw.clusters;
    delete raw.far;
    delete raw.fx;
    const r = sanitizeScenery(raw, M, L);
    expect(r.ok && [r.catalog.clusters.length, r.catalog.far.length, r.catalog.fx.length]).toEqual([
      0, 0, 0,
    ]);
  });

  it("tên khung `__proto__` / `constructor` đi vào Map, KHÔNG làm bẩn Object.prototype", () => {
    const raw = clone();
    raw.frames = JSON.parse(
      '{"__proto__":{"x":0,"y":504,"w":8,"h":8},"constructor":{"x":10,"y":504,"w":8,"h":8},"f1":{"x":20,"y":504,"w":8,"h":8}}',
    );
    raw.kinds = [raw.kinds[0]];
    raw.kinds[0].frames = ["__proto__", "constructor"];
    raw.clusters = [];
    raw.far = [];
    const r = sanitizeScenery(raw, M, L);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.catalog.frames.get("__proto__")).toEqual({ x: 0, y: 504, w: 8, h: 8 });
      expect(r.catalog.frames.has("constructor")).toBe(true);
    }
    expect(({} as Record<string, unknown>).x).toBeUndefined();
  });
});

describe("sanitizeScenery: `cells` của cảnh chặn nhiều ô (lát 3b-3)", () => {
  const withCells = (cells: unknown, w = 32, h = 32) => {
    const raw = clone();
    Object.assign(raw.frames.f1, {
      w,
      h,
      ax: Math.min(raw.frames.f1.ax ?? 0, w),
      ay: Math.min(raw.frames.f1.ay ?? 0, h),
      cells,
    });
    return raw;
  };
  it("khung 32x32 với 4 số nguyên: giữ nguyên thứ tự; sửa đầu vào sau đó không đổi catalog", () => {
    const raw = withCells([641, 642, 643, 644]);
    const r = sanitizeScenery(raw, M, L);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.catalog.frames.get("f1")!.cells).toEqual([641, 642, 643, 644]);
      raw.frames.f1.cells[0] = 0;
      expect(r.catalog.frames.get("f1")!.cells).toEqual([641, 642, 643, 644]);
    }
  });
  it("khung không có `cells` thì catalog không có thuộc tính này", () => {
    const r = sanitizeScenery(clone(), M, L);
    expect(r.ok && r.catalog.frames.get("f1")!.cells === undefined).toBe(true);
  });
  it("sai: không phải mảng, sai độ dài, số lẻ / âm / quá lớn / chuỗi, khung không chia hết 16 -> bỏ CẢ tệp", () => {
    for (const cells of [
      "x",
      [641, 642, 643],
      [641, 642, 643, 644, 645],
      [641, 642, 643, 2.5],
      [641, 642, 643, -1],
      [641, 642, 643, 65536],
      [641, 642, 643, "a"],
    ])
      expect(err(withCells(cells)), JSON.stringify(cells)).toMatch(/cells phải là 4 số nguyên/);
    expect(err(withCells([1, 2, 3, 4], 30, 32)), "w = 30").toMatch(/cells phải là/);
    expect(
      err(withCells([1, 2, 3, 4, 5, 6], 24, 32)),
      "w = 24: đủ 3 ô nhưng không chia hết 16",
    ).toMatch(/cells phải là/);
  });
});

describe("sanitizeScenery: bỏ CẢ tệp khi sai bất kỳ điều nào", () => {
  const cases: [string, (raw: Record<string, any>) => void, RegExp][] = [
    ["version khác 1", (r) => (r.version = 2), /version/],
    ["thiếu frames", (r) => delete r.frames, /frames/],
    ["frames là mảng", (r) => (r.frames = []), /frames/],
    [
      "khung tràn ra ngoài ảnh (phải)",
      (r) => (r.frames.f1 = { x: 380, y: 504, w: 32, h: 32 }),
      /tràn/,
    ],
    [
      "khung tràn ra ngoài ảnh (dưới)",
      (r) => (r.frames.f1 = { x: 0, y: 990, w: 32, h: 32 }),
      /tràn/,
    ],
    ["khung x âm", (r) => (r.frames.f1 = { x: -1, y: 504, w: 32, h: 32 }), /ngoài ảnh/],
    ["khung w = 0", (r) => (r.frames.f1 = { x: 0, y: 504, w: 0, h: 32 }), /w \/ h/],
    ["khung w không nguyên", (r) => (r.frames.f1 = { x: 0, y: 504, w: 2.5, h: 32 }), /w \/ h/],
    ["khung w = NaN", (r) => (r.frames.f1 = { x: 0, y: 504, w: Number.NaN, h: 32 }), /w \/ h/],
    ["neo ax ngoài khung", (r) => (r.frames.f1 = { x: 0, y: 504, w: 32, h: 32, ax: 40 }), /ax/],
    ["tên khung hoa", (r) => (r.frames.Bad = { x: 0, y: 504, w: 8, h: 8 }), /tên khung/],
    ["kinds không phải mảng", (r) => (r.kinds = {}), /kinds/],
    ["id loại sai bản đồ", (r) => (r.kinds[0].id = "lac_ha.cay.tung"), /id loại/],
    ["id loại sai nhóm", (r) => (r.kinds[0].id = `${M}.xyz.tung`), /id loại/],
    ["id loại slug hoa", (r) => (r.kinds[0].id = `${M}.cay.Tung`), /id loại/],
    ["trùng id", (r) => (r.kinds[1].id = r.kinds[0].id), /trùng id/],
    ["cây không chặn", (r) => (r.kinds[0].blocks = false), /cây phải là vật chặn/],
    ["blocks không phải boolean", (r) => (r.kinds[0].blocks = "co"), /blocks/],
    [
      "thảm thực vật chặn",
      (r) => (r.kinds.find((k: any) => k.id.includes(".tham.")).blocks = true),
      /không bao giờ chặn/,
    ],
    [
      "chân 1x3 không thuộc danh sách",
      (r) => ((r.kinds[0].w = 1), (r.kinds[0].d = 3), (r.kinds[0].height = 3)),
      /chân/,
    ],
    ["chân 4x4", (r) => ((r.kinds[0].w = 4), (r.kinds[0].d = 4)), /chân/],
    [
      "thảm 2x2",
      (r) => (
        (r.kinds.find((k: any) => k.id.includes(".tham.")).w = 2),
        (r.kinds.find((k: any) => k.id.includes(".tham.")).d = 2)
      ),
      /thảm|chân|1x1/,
    ],
    ["height 0", (r) => (r.kinds[0].height = 0), /height/],
    ["height 9", (r) => (r.kinds[0].height = 9), /height/],
    [
      "height nhỏ hơn chiều sâu chân",
      (r) => (r.kinds.find((k: any) => k.id.endsWith("co_thu")).height = 1),
      /nhỏ hơn/,
    ],
    [
      "vật không chặn cao 3",
      (r) => (r.kinds.find((k: any) => k.id.endsWith("canh.bia")).height = 3),
      /cấm/,
    ],
    ["thảm cao 2", (r) => (r.kinds.find((k: any) => k.id.endsWith("tham.hoa")).height = 2), /thảm/],
    ["frames rỗng", (r) => (r.kinds[0].frames = []), /frames/],
    ["frames 5 biến thể", (r) => (r.kinds[0].frames = ["f1", "f2", "f3", "f4", "f5"]), /frames/],
    ["khung không có trong bảng", (r) => (r.kinds[0].frames = ["f99"]), /không có trong frames/],
    ["density lạ", (r) => (r.kinds[0].density = "rat_day"), /density/],
    ["grows rỗng", (r) => (r.kinds[0].grows = []), /grows/],
    ["grows lạ", (r) => (r.kinds[0].grows = ["tren_may"]), /grows/],
    ["grows trùng", (r) => (r.kinds[0].grows = ["co", "co"]), /trùng/],
    ["priority 0", (r) => (r.kinds[0].priority = 0), /priority/],
    ["priority 4", (r) => (r.kinds[0].priority = 4), /priority/],
    ["priority là chuỗi", (r) => (r.kinds[0].priority = "1"), /priority/],
    [
      "cụm thành viên lạ",
      (r) => (r.clusters[0].members = ["kiem_trach.cay.khong_co"]),
      /thành viên/,
    ],
    ["cụm where lạ", (r) => (r.clusters[0].where = "tren_troi"), /where/],
    [
      "cụm minSize > maxSize",
      (r) => ((r.clusters[0].minSize = 9), (r.clusters[0].maxSize = 3)),
      /minSize/,
    ],
    ["cụm cỡ 25", (r) => (r.clusters[0].maxSize = 25), /minSize/],
    ["cụm id sai nhóm", (r) => (r.clusters[0].id = `${M}.cay.rung`), /id cụm/],
    ["lớp xa khung không có", (r) => (r.far[0].frame = "f99"), /không có/],
    [
      "lớp xa 5 ảnh",
      (r) =>
        (r.far = Array.from({ length: 5 }, (_, i) => ({
          id: `${M}.xa.a${i}`,
          frame: "f27",
          priority: 1,
        }))),
      /far/,
    ],
    ["hiệu ứng particle sai", (r) => (r.fx[0].particle = "Hat Moi"), /particle/],
  ];
  it.each(cases)("%s", (_name, mutate, re) => {
    const raw = clone();
    mutate(raw);
    const e = err(raw);
    expect(e, "phải bị từ chối").not.toBe("");
    expect(e).toMatch(re);
  });

  it("không phải đối tượng / null / mảng / chuỗi / số", () => {
    for (const bad of [null, undefined, [], "x", 5, true])
      expect(err(bad)).toMatch(/không phải đối tượng/);
  });

  it("tệp của bản đồ khác bị bỏ", () => {
    expect(err(sampleRaw("lac_ha"), M)).toMatch(/mapId/);
  });

  it("trần: quá số loại / quá số khung", () => {
    expect(err(sampleRaw(M), M, { ...L, maxKinds: 16 })).toMatch(/quá 16 loại/);
    expect(err(sampleRaw(M), M, { ...L, maxFrames: 10 })).toMatch(/quá 10 khung/);
  });

  it("ảnh nhỏ hơn: khung ở phần nối dài tràn ra ngoài", () => {
    expect(err(sampleRaw(M), M, { ...L, imageH: 504 })).toMatch(/ngoài ảnh|tràn/);
  });
});
