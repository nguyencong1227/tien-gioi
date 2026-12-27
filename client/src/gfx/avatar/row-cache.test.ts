// Bộ nhớ đệm hàng + hàng đợi ghép (mục 81, L2 / #1999): `AvatarRowCache` nối `RowAtlas` với `composeRowInto`. Chạy trên PNG + `anchors.json` THẬT của mẫu L0,
// trang giả là bộ đệm điểm ảnh trong bộ nhớ (cùng việc `putImageData` của lớp Phaser sẽ làm).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import type { AvatarState } from "@tien-gioi/shared";
import { parseAnchors, type BakedDir } from "./anchors";
import type { CellPad, LayerImages, LayerPalettes, RawImage } from "./compose";
import { dyePaletteOf } from "./palettes";
import { RowAtlas, type RowSlot } from "./row-atlas";
import {
  AvatarRowCache,
  ROW_RETRY_MS,
  isCastRowKey,
  rowCacheKey,
  type LookAssets,
} from "./row-cache";
import { composeRowInto } from "./row-compose";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
let surf: { decodePNG: (b: Buffer) => RawImage };
let base: LookAssets;
beforeAll(async () => {
  surf = (await import(repo("client/scripts/avatar/surface.mjs"))) as typeof surf;
  const d = repo("docs/art/ngoai-hinh/l0/48x64");
  const r = parseAnchors(JSON.parse(fs.readFileSync(`${d}/anchors.json`, "utf-8")));
  if (!r.ok) throw new Error(r.error);
  const png = (f: string) => surf.decodePNG(fs.readFileSync(`${d}/${f}`));
  const images: LayerImages = {
    body: png("body-nam.png"),
    boots: png("boots-1-nam.png"),
    outfit: png("outfit-dao_bao-nam.png"),
    hairBack: png("hair-1-back.png"),
    hairFront: png("hair-1-front.png"),
    face: png("face-1.png"),
    weapon: png("weapon-1.png"),
  };
  base = { anchors: r.anchors, images, palettes: palettesFor(2) };
});

function palettesFor(dye: number): LayerPalettes {
  const pal = dyePaletteOf(
    { skin: 1, eyeColor: 1, hairColor: dye, dyeA: dye, dyeB: 3 },
    { main: 0xc9d6e6, sub: 0x2f5fa8 },
  );
  return Object.fromEntries(
    Object.keys(
      base?.images ?? {
        body: 1,
        boots: 1,
        outfit: 1,
        hairBack: 1,
        hairFront: 1,
        face: 1,
        weapon: 1,
      },
    ).map((k) => [k, pal]),
  );
}

const CELL = { w: 48, h: 64 };

/** Trang giả + móc ghi / gỡ có ghi sổ; `ready` chọn ngoại hình nào đã "tải xong". */
function harness(opts: { pageW?: number; pageH?: number; maxPages?: number } = {}) {
  const atlas = new RowAtlas({
    cellW: CELL.w,
    cellH: CELL.h,
    pageW: opts.pageW ?? 1024,
    pageH: opts.pageH ?? 1024,
    maxPages: opts.maxPages ?? 2,
  });
  const pages = new Map<number, RawImage>();
  const writes: { key: string; slot: RowSlot; frames: number }[] = [];
  const evicts: string[] = [];
  const ready = new Set<string>(["A", "B", "C", "D"]);
  const assetsOf = new Map<string, LookAssets>();
  /** Mọi lần cache xin tài nguyên: (khoá ngoại hình, hoạt ảnh) - gói bản 2 chọn nhóm tờ theo hoạt ảnh. */
  const asked: [string, AvatarState | undefined][] = [];
  const cache = new AvatarRowCache(
    atlas,
    {
      assets: (k, st) => (
        asked.push([k, st]),
        ready.has(k)
          ? (assetsOf.get(k) ?? { ...base, palettes: palettesFor(k.charCodeAt(0)) })
          : null
      ),
      write: (key, slot, frames, px) => {
        writes.push({ key, slot, frames });
        let page = pages.get(slot.page);
        if (!page) {
          page = {
            w: atlas.cols * CELL.w,
            h: atlas.lines * CELL.h,
            data: new Uint8ClampedArray(atlas.cols * CELL.w * atlas.lines * CELL.h * 4),
          };
          pages.set(slot.page, page);
        }
        for (let y = 0; y < px.h; y++)
          page.data.set(
            px.data.subarray(y * px.w * 4, (y + 1) * px.w * 4),
            ((slot.y + y) * page.w + slot.x) * 4,
          );
      },
      evict: (key) => void evicts.push(key),
    },
    CELL,
  );
  let t = 0;
  const clock = { now: 0, step: 0, read: () => (t += clock.step) };
  const tick = (now: number, budgetMs = 1000, maxRows = 100) =>
    cache.tick(now, { budgetMs, maxRows, clock: clock.read });
  return { atlas, cache, pages, writes, evicts, ready, assetsOf, asked, tick, clock };
}

/** Điểm ảnh của hàng trong trang ghép (đọc từ trang giả). */
function readRow(h: ReturnType<typeof harness>, slot: RowSlot): RawImage {
  const page = h.pages.get(slot.page)!;
  const out = { w: slot.w, h: slot.h, data: new Uint8ClampedArray(slot.w * slot.h * 4) };
  for (let y = 0; y < slot.h; y++)
    out.data.set(
      page.data.subarray(
        ((slot.y + y) * page.w + slot.x) * 4,
        ((slot.y + y) * page.w + slot.x + slot.w) * 4,
      ),
      y * slot.w * 4,
    );
  return out;
}
const want = (look: string, state: AvatarState = "walk", dir: BakedDir | null = "right") => ({
  lookKey: look,
  state,
  dir,
});

describe("AvatarRowCache: ô có lề (gói v2, kiếm vươn khỏi khung, #2987)", () => {
  it("cache có `pad`: hàng ghi ra rộng đúng `frames x ô lớn`, điểm ảnh == ghép trực tiếp với CÙNG lề (không phải ghép không lề rồi cắt)", () => {
    const pad: CellPad = { x: 5, y: 3 };
    const cell = { w: 48 + 2 * pad.x, h: 64 + 2 * pad.y };
    const atlas = new RowAtlas({
      cellW: cell.w,
      cellH: cell.h,
      pageW: 1024,
      pageH: 1024,
      maxPages: 1,
    });
    const got: RawImage[] = [];
    const cache = new AvatarRowCache(
      atlas,
      {
        assets: (k) => ({ ...base, palettes: palettesFor(k.charCodeAt(0)) }),
        write: (_key, _slot, _frames, px) => {
          got.push({ w: px.w, h: px.h, data: new Uint8ClampedArray(px.data) });
        },
        evict: () => undefined,
      },
      cell,
      pad,
    );
    cache.want(want("A", "walk", "right"), 0);
    cache.tick(0, { budgetMs: 1000, maxRows: 10, clock: () => 0 });
    expect(got).toHaveLength(1);
    expect([got[0]!.w, got[0]!.h]).toEqual([6 * cell.w, cell.h]);
    const direct = {
      w: 6 * cell.w,
      h: cell.h,
      data: new Uint8ClampedArray(6 * cell.w * cell.h * 4),
    };
    composeRowInto(
      direct,
      0,
      0,
      base.anchors,
      base.images,
      palettesFor("A".charCodeAt(0)),
      "right",
      "walk",
      pad,
    );
    expect(
      Buffer.from(got[0]!.data.subarray(0, direct.data.length)).equals(Buffer.from(direct.data)),
    ).toBe(true);
    // và khác bản không lề (thân bị dời vào trong ô): chứng minh `pad` thật sự được truyền xuống
    const flat = { w: direct.w, h: direct.h, data: new Uint8ClampedArray(direct.data.length) };
    composeRowInto(
      flat,
      0,
      0,
      base.anchors,
      base.images,
      palettesFor("A".charCodeAt(0)),
      "right",
      "walk",
    );
    expect(Buffer.from(flat.data).equals(Buffer.from(direct.data))).toBe(false);
  });
});

describe("AvatarRowCache: luồng cơ bản", () => {
  it("want -> pending (chưa có chỗ) -> tick -> ready; điểm ảnh trong trang == ghép hàng trực tiếp", () => {
    const h = harness();
    expect(h.cache.want(want("A"), 0)).toBe("pending");
    expect(h.cache.slotOf(rowCacheKey("A", "walk", "right"))).toBeUndefined();
    const r = h.tick(0);
    expect(r.composed).toEqual([rowCacheKey("A", "walk", "right")]);
    expect(r.pending).toBe(0);
    const key = rowCacheKey("A", "walk", "right");
    expect(h.cache.status(key)).toBe("ready");
    const slot = h.cache.slotOf(key)!;
    expect(slot.cells).toBe(6);
    const want6 = {
      w: 6 * CELL.w,
      h: CELL.h,
      data: new Uint8ClampedArray(6 * CELL.w * CELL.h * 4),
    };
    composeRowInto(
      want6,
      0,
      0,
      base.anchors,
      base.images,
      palettesFor("A".charCodeAt(0)),
      "right",
      "walk",
    );
    expect(Buffer.from(readRow(h, slot).data).equals(Buffer.from(want6.data))).toBe(true);
    expect(h.cache.want(want("A"), 1)).toBe("ready"); // người thứ hai: có sẵn
  });

  it("bộ đệm nháp được XOÁ giữa hai hàng cùng độ rộng: hàng `up` ghép sau hàng `right` KHÔNG dính điểm ảnh còn sót", () => {
    const h = harness();
    h.cache.want(want("A", "walk", "right"), 0);
    h.tick(0);
    h.cache.want(want("A", "walk", "up"), 1);
    h.tick(1);
    const slot = h.cache.slotOf(rowCacheKey("A", "walk", "up"))!;
    const direct = {
      w: 6 * CELL.w,
      h: CELL.h,
      data: new Uint8ClampedArray(6 * CELL.w * CELL.h * 4),
    };
    composeRowInto(
      direct,
      0,
      0,
      base.anchors,
      base.images,
      palettesFor("A".charCodeAt(0)),
      "up",
      "walk",
    );
    expect(Buffer.from(readRow(h, slot).data).equals(Buffer.from(direct.data))).toBe(true);
  });

  it("hai người cùng lookKey dùng CHUNG hàng: ghép đúng một lần; người cuối thả thì hàng nằm lại làm bộ đệm, want lại ra ready không ghép lại", () => {
    const h = harness();
    h.cache.want(want("A"), 0);
    h.cache.want(want("A"), 0);
    h.tick(0);
    expect(h.writes).toHaveLength(1);
    const key = rowCacheKey("A", "walk", "right");
    expect(h.atlas.refsOf(key)).toBe(1);
    h.cache.release(want("A"));
    expect(h.atlas.refsOf(key)).toBe(1); // còn một người
    h.cache.release(want("A"));
    expect(h.atlas.refsOf(key)).toBe(0);
    expect(h.cache.status(key)).toBe("ready"); // vẫn nằm trong bộ đệm
    expect(h.cache.want(want("A"), 5)).toBe("ready");
    expect(h.atlas.refsOf(key)).toBe(1);
    h.tick(5);
    expect(h.writes).toHaveLength(1);
  });

  it("thả thừa không làm tham chiếu âm; thả hàng chưa từng want không ném lỗi", () => {
    const h = harness();
    h.cache.release(want("A"));
    h.cache.want(want("A"), 0);
    h.tick(0);
    h.cache.release(want("A"));
    h.cache.release(want("A"));
    h.cache.release(want("A"));
    expect(h.atlas.refsOf(rowCacheKey("A", "walk", "right"))).toBe(0);
  });

  it("hàng đang chờ mà người cuối thả thì bị bỏ khỏi hàng đợi (không ghép phí)", () => {
    const h = harness();
    h.cache.want(want("A"), 0);
    h.cache.release(want("A"));
    expect(h.cache.pending).toBe(0);
    expect(h.tick(0).composed).toEqual([]);
    expect(h.writes).toHaveLength(0);
  });

  it("trạng thái không hướng (die / meditate) và khác hướng là hàng KHÁC nhau; khoá có đủ lookKey + trạng thái + hướng", () => {
    expect(rowCacheKey("A", "walk", "right")).not.toBe(rowCacheKey("A", "walk", "down"));
    expect(rowCacheKey("A", "walk", "right")).not.toBe(rowCacheKey("B", "walk", "right"));
    expect(rowCacheKey("A", "die", null)).toBe("A|die");
  });
});

describe("AvatarRowCache: xin tài nguyên theo hoạt ảnh (nhóm tờ, anchors v2)", () => {
  it("mỗi hàng ghép xin `assets(lookKey, trạng thái của hàng)`: gói bản 2 nhờ đó chỉ nạp nhóm tờ của hoạt ảnh đó", () => {
    const h = harness();
    h.cache.want({ lookKey: "A", state: "idle", dir: "down" }, 0);
    h.cache.want({ lookKey: "A", state: "slash", dir: "right" }, 0);
    h.cache.want({ lookKey: "B", state: "cast_sweep", dir: "up" }, 0);
    h.tick(0);
    expect(h.asked).toContainEqual(["A", "idle"]);
    expect(h.asked).toContainEqual(["A", "slash"]);
    expect(h.asked).toContainEqual(["B", "cast_sweep"]);
    expect(h.asked.every(([, st]) => st !== undefined)).toBe(true);
  });
});

describe("AvatarRowCache: thiếu hình / thiếu gói", () => {
  it("lớp chưa tải xong: hàng ở lại pending, không ghi gì; có assets rồi lượt sau ghép", () => {
    const h = harness();
    h.ready.delete("A");
    h.cache.want(want("A"), 0);
    expect(h.tick(0).composed).toEqual([]);
    expect(h.cache.pending).toBe(1);
    expect(h.writes).toHaveLength(0);
    h.ready.add("A");
    expect(h.tick(1).composed).toHaveLength(1);
    expect(h.cache.status(rowCacheKey("A", "walk", "right"))).toBe("ready");
  });

  it("trạng thái chưa có hình (`fly`; gói đã đủ 12 trạng thái từ #2002) và hướng lạ: none, không ghi, không chiếm chỗ", () => {
    const h = harness();
    for (const st of ["fly" as AvatarState])
      expect(h.cache.want({ lookKey: "A", state: st, dir: null }, 0)).toBe("pending");
    expect(h.cache.want({ lookKey: "A", state: "walk", dir: "left" as never }, 0)).toBe("none"); // hướng trái là lật ở sprite
    h.tick(0);
    for (const st of ["fly" as AvatarState])
      expect(h.cache.status(rowCacheKey("A", st, null)), st).toBe("none");
    expect(h.writes).toHaveLength(0);
    expect(h.atlas.stats().rows).toBe(0);
  });

  it("`pending` chỉ đếm hàng ĐANG CHỜ (không đếm hàng `none` hay `ready`)", () => {
    const h = harness();
    h.cache.want(want("A"), 0);
    h.cache.want({ lookKey: "A", state: "fly" as AvatarState, dir: null }, 0); // sẽ thành none
    h.cache.want(want("B"), 0);
    expect(h.cache.pending).toBe(3);
    const r = h.tick(0);
    expect(r.pending).toBe(0);
    expect(h.cache.pending).toBe(0);
    h.ready.delete("C");
    h.cache.want(want("C"), 1);
    expect(h.cache.pending).toBe(1);
  });

  it("invalidate: hàng `none` xếp hàng lại (vd gói lớp vừa về), các hàng khác không đổi", () => {
    const h = harness();
    h.cache.want({ lookKey: "A", state: "fly" as AvatarState, dir: null }, 0);
    h.tick(0);
    expect(h.cache.status(rowCacheKey("A", "fly" as AvatarState, null))).toBe("none");
    h.cache.invalidate("B");
    expect(h.cache.status(rowCacheKey("A", "fly" as AvatarState, null))).toBe("none");
    h.cache.invalidate("A");
    expect(h.cache.status(rowCacheKey("A", "fly" as AvatarState, null))).toBe("pending");
  });
});

describe("AvatarRowCache: ưu tiên và ngân sách", () => {
  it("ghép theo độ ưu tiên (lớn trước), cùng mức thì vào trước; ưu tiên chỉ tăng", () => {
    const h = harness();
    h.cache.want({ ...want("A"), priority: 0 }, 0);
    h.cache.want({ ...want("B"), priority: 5 }, 0);
    h.cache.want({ ...want("C"), priority: 5 }, 0);
    h.cache.want({ ...want("D"), priority: 1 }, 0);
    h.cache.want({ ...want("D"), priority: 0 }, 0); // không hạ
    expect(h.tick(0).composed.map((k) => k[0])).toEqual(["B", "C", "D", "A"]);
  });

  it("ngân sách thời gian: dừng khi hết hạn nhưng LUÔN ghép ít nhất một hàng; maxRows chặn số hàng", () => {
    const h = harness();
    h.clock.step = 2; // mỗi lần đọc đồng hồ tiến 2 ms
    for (const k of ["A", "B", "C", "D"]) h.cache.want(want(k), 0);
    const r1 = h.tick(0, 3);
    expect(r1.composed.length).toBeGreaterThanOrEqual(1);
    expect(r1.composed.length).toBeLessThan(4);
    expect(r1.pending).toBe(4 - r1.composed.length);
    const h2 = harness();
    h2.clock.step = 1000; // hạn 1 ms nhưng đồng hồ nhảy rất lớn: vẫn ghép được MỘT hàng mỗi lượt (không bị bỏ đói)
    for (const k of ["A", "B", "C"]) h2.cache.want(want(k), 0);
    expect(h2.tick(0, 1).composed).toHaveLength(1);
    expect(h2.tick(1, 1).composed).toHaveLength(1);
    expect(h2.tick(2, 1).composed).toHaveLength(1);
    expect(h2.tick(3, 1).composed).toHaveLength(0);
    const h3 = harness();
    for (const k of ["A", "B", "C", "D"]) h3.cache.want(want(k), 0);
    expect(h3.tick(0, 1e9, 2).composed).toHaveLength(2);
    expect(h3.tick(1, 1e9, 2).composed).toHaveLength(2);
  });
});

describe("AvatarRowCache: ngân sách DỰ ĐOÁN chi phí hàng kế (#2136)", () => {
  /** Đồng hồ giả: mỗi lần đọc tiến `step` ms; mỗi hàng ghép tốn đúng MỘT lần đọc (bước 1) nên chi phí một hàng = step. */
  const frames = (h: ReturnType<typeof harness>, budgetMs: number, n: number, maxRows = 100) => {
    const out: number[] = [];
    for (let f = 0; f < n; f++) out.push(h.tick(f * 1000, budgetMs, maxRows).composed.length);
    return out;
  };

  it("hàng kế chỉ được ghép nếu còn LỌT ngân sách: chi phí một hàng 1 ms, ngân sách 3 ms -> 2 hàng mỗi khung (kiểu cũ 'hết hạn mới dừng' ghép 3 và vượt)", () => {
    const h = harness();
    h.clock.step = 1;
    for (const k of ["A", "B", "C", "D"]) h.cache.want(want(k), 0);
    const first = h.tick(0, 3);
    expect(first.composed).toHaveLength(2);
    expect(h.cache.rowCost).toBeCloseTo(1, 5);
    expect(h.tick(1000, 3).composed).toHaveLength(2);
  });

  it("chưa có mẫu thì hành xử như cũ (ghép được ít nhất MỘT hàng, không bỏ đói); hàng đắt hơn cả ngân sách vẫn ghép mỗi khung đúng một hàng", () => {
    const h = harness();
    h.clock.step = 50; // một hàng tốn 50 ms, ngân sách 4 ms
    for (const k of ["A", "B", "C"]) h.cache.want(want(k), 0);
    expect(frames(h, 4, 3)).toEqual([1, 1, 1]);
  });

  it("mẫu ngoại lai bị KẸP ở ngân sách: một hàng 100 ms (tạo trang mới) không làm ước lượng vọt lên 100 và kéo nhiều khung sau xuống một hàng mỗi khung", () => {
    const keys = Array.from({ length: 40 }, (_, i) => `K${i}`);
    const h = harness({ pageW: 40 * CELL.w, pageH: 6 * CELL.h, maxPages: 2 });
    for (const k of keys) {
      h.ready.add(k);
      h.cache.want(want(k), 0);
    }
    h.clock.step = 100; // hàng đầu: ngoại lai
    h.tick(0, 4, 1);
    expect(h.cache.rowCost).toBeLessThanOrEqual(4); // kẹp (không phải 100)
    h.clock.step = 0.1; // hàng thường rẻ
    const per = frames(h, 4, 12);
    // ước lượng phân rã nhanh nên chẳng mấy chốc lại ghép nhiều hàng mỗi khung (ước lượng 100 không kẹp thì phải ~20 khung)
    expect(Math.max(...per)).toBeGreaterThanOrEqual(3);
    expect(per.findIndex((n) => n >= 3)).toBeLessThan(10);
  });

  it("ước lượng là TRUNG BÌNH TRƯỢT (0,7 cũ + 0,3 mới), không phải mẫu cuối: hàng 1 ms rồi hàng 3 ms -> 1,6 ms", () => {
    const h = harness();
    for (const k of ["A", "B"]) h.cache.want(want(k), 0);
    const seq = [0, 1, 4]; // start, sau hàng 1 (tốn 1 ms), sau hàng 2 (tốn 3 ms)
    let i = 0;
    h.cache.tick(0, { budgetMs: 1000, maxRows: 2, clock: () => seq[i++] ?? 4 });
    expect(h.cache.rowCost).toBeCloseTo(1.6, 5);
  });

  it("hook write báo TRUE (vừa tạo trang mới, đắt): khung dừng ghép thêm hàng và hàng đó KHÔNG làm mẫu chi phí; hàng ghép tiếp ở khung sau", () => {
    const h = harness();
    const creates = new Set(["A"]); // ghi hàng A "tạo trang"
    const orig = (h.cache as unknown as { hooks: { write: (...a: never[]) => unknown } }).hooks;
    const real = orig.write;
    orig.write = ((key: string, ...rest: never[]) => {
      (real as (...a: unknown[]) => unknown)(key, ...rest);
      return creates.has(key[0]!);
    }) as never;
    h.clock.step = 1;
    for (const k of ["A", "B", "C"]) h.cache.want(want(k), 0);
    const first = h.tick(0, 1000); // ngân sách rộng: kiểu cũ ghép cả ba
    expect(first.composed.map((k) => k[0])).toEqual(["A"]); // dừng ngay sau hàng "tạo trang"
    expect(h.cache.rowCost).toBe(0); // hàng đó không làm mẫu
    const second = h.tick(1000, 1000);
    expect(second.composed.map((k) => k[0])).toEqual(["B", "C"]);
    expect(h.cache.rowCost).toBeGreaterThan(0);
  });

  it("hàng ghép không thành (lớp chưa tải) KHÔNG tính vào ước lượng chi phí", () => {
    const h = harness();
    h.clock.step = 1;
    h.cache.want(want("ZZ"), 0); // không có trong `ready`: assets() trả null
    h.tick(0, 4);
    expect(h.cache.rowCost).toBe(0);
  });
});

describe("AvatarRowCache: hết chỗ, đẩy hàng, thu hồi", () => {
  /** Trang chỉ vừa 6 ô (một dòng) và một trang: một hàng walk lấp đầy trang. */
  const tiny = () => harness({ pageW: 6 * CELL.w, pageH: CELL.h, maxPages: 1 });

  it("hàng đang được dùng KHÔNG bị đẩy: hàng mới chờ (không none), thử lại sau ROW_RETRY_MS; hết ghim thì đẩy hàng cũ ra, gọi evict, hàng mới ghép", () => {
    const h = tiny();
    h.cache.want(want("A"), 0);
    h.tick(0);
    h.cache.want(want("B"), 1);
    const r = h.tick(1);
    expect(r.composed).toEqual([]);
    expect(h.cache.status(rowCacheKey("B", "walk", "right"))).toBe("pending");
    expect(h.evicts).toEqual([]);
    h.cache.release(want("A")); // A không còn ai dùng
    expect(h.tick(1 + ROW_RETRY_MS - 1).composed).toEqual([]); // chưa tới hạn thử lại
    const r2 = h.tick(1 + ROW_RETRY_MS);
    expect(r2.evicted).toEqual([rowCacheKey("A", "walk", "right")]);
    expect(r2.composed).toEqual([rowCacheKey("B", "walk", "right")]);
    expect(h.evicts).toEqual([rowCacheKey("A", "walk", "right")]);
    expect(h.cache.status(rowCacheKey("A", "walk", "right"))).toBe("none"); // job đã bỏ
    expect(h.cache.want(want("A"), 400)).toBe("pending"); // want lại thì xếp hàng ghép lại
  });

  it("touch làm hàng MỚI hơn trong LRU: hết chỗ thì đẩy hàng cũ hơn (B), giữ hàng vừa dùng (A)", () => {
    const h = harness({ pageW: 12 * CELL.w, pageH: CELL.h, maxPages: 1 }); // vừa đúng hai hàng walk
    h.cache.want(want("A"), 0);
    h.cache.want(want("B"), 1);
    h.tick(1);
    h.cache.release(want("A"));
    h.cache.release(want("B"));
    h.cache.touch(want("A"), 50); // A vừa phát hoạt ảnh
    h.cache.want(want("C"), 60);
    const r = h.tick(60);
    expect(r.evicted).toEqual([rowCacheKey("B", "walk", "right")]);
    expect(r.composed).toEqual([rowCacheKey("C", "walk", "right")]);
    expect(h.cache.status(rowCacheKey("A", "walk", "right"))).toBe("ready");
  });

  it("trim: hàng hết dùng quá hạn bị gỡ + báo evict + trả trang trống để huỷ; hàng đang dùng còn nguyên", () => {
    const h = harness();
    h.cache.want(want("A"), 0);
    h.cache.want(want("B"), 0);
    h.tick(0);
    h.cache.release(want("A"));
    const t = h.cache.trim(10_000, 5_000);
    expect(t.evicted).toEqual([rowCacheKey("A", "walk", "right")]);
    expect(h.evicts).toEqual([rowCacheKey("A", "walk", "right")]);
    expect(h.cache.status(rowCacheKey("B", "walk", "right"))).toBe("ready");
    h.cache.release(want("B"));
    const t2 = h.cache.trim(30_000, 5_000);
    expect(t2.droppedPages).toEqual([0]);
  });

  it("reset (mất ngữ cảnh GPU / đổi bản đồ): mọi hàng thành pending và được ghép lại; evict báo từng khoá", () => {
    const h = harness();
    h.cache.want(want("A"), 0);
    h.cache.want(want("B"), 0);
    h.tick(0);
    expect(h.cache.reset().sort()).toEqual(
      [rowCacheKey("A", "walk", "right"), rowCacheKey("B", "walk", "right")].sort(),
    );
    expect(h.cache.status(rowCacheKey("A", "walk", "right"))).toBe("pending");
    expect(h.evicts).toHaveLength(2);
    expect(h.tick(1).composed).toHaveLength(2);
  });
});

describe("AvatarRowCache: bộ đếm hàng chờ (tick chạy MỖI KHUNG, không đếm lại cả bảng)", () => {
  it("không có hàng nào / toàn hàng đã ghép: tick trả rỗng, pending 0, không đụng gì", () => {
    const h = harness();
    expect(h.tick(0)).toEqual({ composed: [], evicted: [], pending: 0 });
    h.cache.want(want("A"), 0);
    h.tick(0);
    expect(h.tick(1)).toEqual({ composed: [], evicted: [], pending: 0 });
    expect(h.cache.pending).toBe(0);
    expect(h.cache.recountPending()).toBe(0);
  });

  it("NGẪU NHIÊN (có hạt giống, trang bé để có đẩy hàng / thử lại): sau MỖI thao tác `pending` == đếm lại từ bảng hàng", () => {
    const LOOKS = ["A", "B", "C", "D", "E", "F"];
    const STATES: AvatarState[] = ["idle", "walk", "slash", "run", "hurt"];
    const DIRS: (BakedDir | null)[] = ["down", "up", "right", null];
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      let x = seed * 2654435761;
      const rnd = (n: number) => {
        x = (Math.imul(x ^ (x >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
        return x % n;
      };
      const h = harness({ pageW: CELL.w * 8, pageH: CELL.h * 2, maxPages: 1 });
      for (const k of ["E", "F"]) h.ready.add(k);
      const held: ReturnType<typeof want>[] = [];
      let now = 0;
      for (let i = 0; i < 400; i++) {
        now += 40;
        const op = rnd(9);
        if (op <= 2) {
          const w = want(LOOKS[rnd(6)], STATES[rnd(5)], DIRS[rnd(4)]);
          h.cache.want(w, now);
          held.push(w);
        } else if (op <= 4 && held.length) h.cache.release(held.splice(rnd(held.length), 1)[0]);
        else if (op === 5) h.tick(now, 1000, 1 + rnd(3));
        else if (op === 6) h.cache.invalidate(LOOKS[rnd(6)]);
        else if (op === 7) {
          const k = LOOKS[rnd(6)];
          if (h.ready.has(k)) h.ready.delete(k);
          else h.ready.add(k);
        } else if (rnd(6) === 0) h.cache.reset();
        else h.cache.trim(now, 100);
        expect(h.cache.pending, `hạt ${seed} bước ${i} thao tác ${op}`).toBe(
          h.cache.recountPending(),
        );
      }
    }
  });
});

describe("AvatarRowCache: hàng niệm chiêu chỉ được gỡ hàng niệm chiêu khác (`castOnly`, #2458)", () => {
  /** Trang một dòng 12 ô, một trang: ba hàng 4 ô (idle / idle / cast_thrust) ghép xong rồi THẢ hết (nằm làm bộ đệm). */
  function fullPage() {
    const h = harness({ pageW: CELL.w * 12, pageH: CELL.h, maxPages: 1 });
    const rows: [string, AvatarState][] = [
      ["A", "idle"],
      ["B", "cast_thrust"],
      ["C", "idle"],
    ];
    for (const [l, s] of rows) h.cache.want(want(l, s, "down"), 0);
    h.tick(0);
    for (const [l, s] of rows) h.cache.release(want(l, s, "down"));
    expect(h.cache.status(rowCacheKey("B", "cast_thrust", "down"))).toBe("ready");
    return h;
  }

  it("isCastRowKey: nhận ra hàng niệm chiêu theo phần SAU dấu `|` cuối (lookKey có `|` vẫn đúng, tên ngoại hình chứa 'cast_' không đánh lừa)", () => {
    expect(isCastRowKey("A|cast_thrust-right")).toBe(true);
    expect(isCastRowKey("x|y|z|cast_channel-up")).toBe(true);
    expect(isCastRowKey("A|slash-right")).toBe(false);
    expect(isCastRowKey("cast_x|walk-right")).toBe(false);
    expect(isCastRowKey("A|idle-down")).toBe(false);
  });

  it("`castOnly`: hàng niệm chiêu mới đuổi hàng niệm chiêu rảnh, KHÔNG đuổi hàng đi / đứng rảnh cũ hơn", () => {
    const h = fullPage();
    h.cache.want({ ...want("D", "cast_slam", "down"), castOnly: true }, 100);
    const r = h.tick(100);
    expect(r.evicted).toEqual([rowCacheKey("B", "cast_thrust", "down")]);
    expect(h.cache.status(rowCacheKey("A", "idle", "down"))).toBe("ready");
    expect(h.cache.status(rowCacheKey("C", "idle", "down"))).toBe("ready");
    expect(h.cache.status(rowCacheKey("D", "cast_slam", "down"))).toBe("ready");
  });

  it("`castOnly` mà không còn hàng niệm chiêu nào gỡ được: hàng chờ (thử lại sau `ROW_RETRY_MS`), hàng đi / đứng nguyên vẹn, không gỡ gì", () => {
    const h = fullPage();
    h.cache.want(want("B", "cast_thrust", "down"), 50); // ghim lại hàng niệm chiêu duy nhất
    h.cache.want({ ...want("D", "cast_slam", "down"), castOnly: true }, 100);
    const r = h.tick(100);
    expect(r.composed).toEqual([]);
    expect(r.evicted).toEqual([]);
    expect(h.evicts).toEqual([]);
    expect(h.cache.status(rowCacheKey("D", "cast_slam", "down"))).toBe("pending");
    expect(h.cache.status(rowCacheKey("A", "idle", "down"))).toBe("ready");
  });

  it("đối chứng: KHÔNG `castOnly` thì hàng niệm chiêu mới đuổi hàng rảnh cũ nhất (kể cả hàng đứng): hành vi cũ", () => {
    const h = fullPage();
    h.cache.want(want("D", "cast_slam", "down"), 100);
    const r = h.tick(100);
    expect(r.evicted).toEqual([rowCacheKey("A", "idle", "down")]);
  });

  it("một người đáng ưu tiên (không `castOnly`) xin cùng hàng thì hàng hết bị hạn chế", () => {
    const h = fullPage();
    h.cache.want(want("B", "cast_thrust", "down"), 50);
    h.cache.want({ ...want("D", "cast_slam", "down"), castOnly: true }, 100);
    expect(h.tick(100).composed).toEqual([]);
    h.cache.want(want("D", "cast_slam", "down"), 400); // người sát bên cũng xin hàng này
    const r = h.tick(400);
    expect(r.composed).toEqual([rowCacheKey("D", "cast_slam", "down")]);
    expect(r.evicted).toEqual([rowCacheKey("A", "idle", "down")]);
  });
});
