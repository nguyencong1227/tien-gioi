// Mặt vẽ Phaser của bộ ghép lớp (mục 81, L2): trang canvas dùng chung, khung có tên, tải lên GPU tối đa N trang mỗi lần. Chạy bằng cảnh / texture GIẢ (giao diện hẹp)
// và một ca nối với `AvatarRowCache` + `RowAtlas` trên PNG + bảng neo THẬT của mẫu L0.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { parseAnchors } from "./anchors";
import type { LayerImages, RawImage } from "./compose";
import { dyePaletteOf } from "./palettes";
import { RowAtlas, type RowSlot } from "./row-atlas";
import { AvatarRowCache } from "./row-cache";
import { composeRowInto } from "./row-compose";
import { AvatarRowSurface, rowFrameName, type PageTexture, type SurfaceScene } from "./row-surface";

const CELL = { w: 4, h: 3 };
const PAGE = { w: 24, h: 9 };

interface FakePage {
  key: string;
  w: number;
  h: number;
  pixels: Uint8ClampedArray;
  frames: Map<string, [number, number, number, number]>;
  refreshes: number;
  puts: { x: number; y: number; w: number; h: number }[];
}

function fake(opts: { readback?: boolean } = {}) {
  const pages = new Map<string, FakePage>();
  const log: string[] = [];
  /** Số lần `createImageData` được gọi (cấp ImageData mới): mỗi lần ghi hàng mà cấp mới là rác (#2137). */
  const images = { created: 0 };
  const mkTex = (p: FakePage): PageTexture => ({
    getContext: () => ({
      createImageData: (w: number, h: number) => {
        images.created++;
        return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h };
      },
      putImageData: (
        img: { data: Uint8ClampedArray; width?: number; height?: number },
        x: number,
        y: number,
      ) => {
        const w = (img as { width: number }).width;
        const h = (img as { height: number }).height;
        p.puts.push({ x, y, w, h });
        for (let r = 0; r < h; r++)
          p.pixels.set(img.data.subarray(r * w * 4, (r + 1) * w * 4), ((y + r) * p.w + x) * 4);
      },
    }),
    add: (name, _src, x, y, w, h) => void p.frames.set(name, [x, y, w, h]),
    remove: (name) => p.frames.delete(name),
    refresh: () => void (p.refreshes++, log.push(`refresh ${p.key}`)),
  });
  const scene: SurfaceScene = {
    textures: {
      createCanvas: (key, w, h) => {
        log.push(`create ${key} ${w}x${h}`);
        const p: FakePage = {
          key,
          w,
          h,
          pixels: new Uint8ClampedArray(w * h * 4),
          frames: new Map(),
          refreshes: 0,
          puts: [],
        };
        pages.set(key, p);
        const tex = mkTex(p);
        // Phaser 3.90 `CanvasTexture` dựng sẵn bản `ImageData` cả trang (để `getPixel` / `setPixel`): giả đúng bốn trường đó
        if (opts.readback)
          Object.assign(tex, {
            imageData: { width: w, height: h },
            data: new Uint8ClampedArray(4),
            buffer: new ArrayBuffer(4),
            pixels: new Uint32Array(1),
          });
        (p as FakePage & { tex?: PageTexture }).tex = tex;
        return tex;
      },
      get: (key) => (pages.get(key) as FakePage & { tex: PageTexture }).tex,
      exists: (key) => pages.has(key),
      remove: (key) => void (pages.delete(key), log.push(`remove ${key}`)),
    },
  };
  return { scene, pages, log, images };
}

const slotOf = (page: number, line: number, col: number, cells: number): RowSlot => ({
  page,
  line,
  col,
  cells,
  x: col * CELL.w,
  y: line * CELL.h,
  w: cells * CELL.w,
  h: CELL.h,
});
const rowPixels = (cells: number, v: number): RawImage => ({
  w: cells * CELL.w,
  h: CELL.h,
  data: new Uint8ClampedArray(cells * CELL.w * CELL.h * 4).fill(v),
});
const mk = (f = fake()) => ({
  ...f,
  s: new AvatarRowSurface(f.scene, { keyPrefix: "av-", cell: CELL, pageW: PAGE.w, pageH: PAGE.h }),
});

describe("AvatarRowSurface", () => {
  it("write: tạo trang LƯỜI đúng cỡ, ghi điểm ảnh đúng chỗ (slot.x, slot.y), đăng ký từng khung đúng ô, đánh dấu trang cần tải", () => {
    const { s, pages, log } = mk();
    expect(pages.size).toBe(0);
    s.write("A|walk-right", slotOf(0, 1, 2, 3), 3, rowPixels(3, 200));
    expect(log).toEqual(["create av-0 24x9"]);
    const p = pages.get("av-0")!;
    expect(p.puts).toEqual([{ x: 8, y: 3, w: 12, h: 3 }]);
    for (let y = 0; y < PAGE.h; y++)
      for (let x = 0; x < PAGE.w; x++) {
        const inside = x >= 8 && x < 20 && y >= 3 && y < 6;
        expect(p.pixels[(y * p.w + x) * 4], `(${x},${y})`).toBe(inside ? 200 : 0);
      }
    expect([...p.frames]).toEqual([
      [rowFrameName("A|walk-right", 0), [8, 3, 4, 3]],
      [rowFrameName("A|walk-right", 1), [12, 3, 4, 3]],
      [rowFrameName("A|walk-right", 2), [16, 3, 4, 3]],
    ]);
    expect(s.frameNames("A|walk-right")).toEqual([
      "A|walk-right#0",
      "A|walk-right#1",
      "A|walk-right#2",
    ]);
    expect(s.pageOf("A|walk-right")).toBe(0);
    expect(s.pendingPages).toBe(1);
  });

  it("hàng thứ hai cùng trang dùng chung texture; trang khác tạo texture khác", () => {
    const { s, pages, log } = mk();
    s.write("A", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    s.write("B", slotOf(0, 0, 2, 2), 2, rowPixels(2, 2));
    s.write("C", slotOf(1, 0, 0, 2), 2, rowPixels(2, 3));
    expect(log.filter((l) => l.startsWith("create"))).toEqual([
      "create av-0 24x9",
      "create av-1 24x9",
    ]);
    expect(pages.get("av-0")!.frames.size).toBe(4);
    expect(pages.get("av-1")!.frames.size).toBe(2);
    expect(s.pendingPages).toBe(2);
  });

  it("evict: gỡ đúng các khung của hàng đó, không đụng hàng khác; gỡ lần hai / khoá lạ không ném", () => {
    const { s, pages } = mk();
    s.write("A", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    s.write("B", slotOf(0, 0, 2, 2), 2, rowPixels(2, 2));
    s.evict("A");
    expect([...pages.get("av-0")!.frames.keys()]).toEqual(["B#0", "B#1"]);
    expect(s.pageOf("A")).toBeUndefined();
    expect(s.frameNames("A")).toEqual([]);
    expect(() => {
      s.evict("A");
      s.evict("không-có");
    }).not.toThrow();
    expect([...pages.get("av-0")!.frames.keys()]).toEqual(["B#0", "B#1"]);
  });

  it("ghi đè cùng khoá (ghép lại): khung cũ bị gỡ trước, chỉ còn khung mới", () => {
    const { s, pages } = mk();
    s.write("A", slotOf(0, 0, 0, 3), 3, rowPixels(3, 1));
    s.write("A", slotOf(0, 1, 0, 2), 2, rowPixels(2, 9));
    expect([...pages.get("av-0")!.frames]).toEqual([
      ["A#0", [0, 3, 4, 3]],
      ["A#1", [4, 3, 4, 3]],
    ]);
  });

  it("flush: tối đa maxPages trang mỗi lần (mặc định 1), theo thứ tự trang, rồi xoá cờ; trang đã `refresh` không tải lại", () => {
    const { s, log } = mk();
    s.write("A", slotOf(1, 0, 0, 2), 2, rowPixels(2, 1));
    s.write("B", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    s.write("C", slotOf(2, 0, 0, 2), 2, rowPixels(2, 1));
    expect(s.flush()).toEqual([0]);
    expect(s.flush()).toEqual([1]);
    expect(s.pendingPages).toBe(1);
    expect(s.flush(5)).toEqual([2]);
    expect(s.flush()).toEqual([]);
    expect(log.filter((l) => l.startsWith("refresh"))).toEqual([
      "refresh av-0",
      "refresh av-1",
      "refresh av-2",
    ]);
    s.write("D", slotOf(1, 0, 2, 2), 2, rowPixels(2, 1));
    expect(s.flush(0)).toEqual([]); // maxPages 0: không tải gì, cờ giữ nguyên
    expect(s.pendingPages).toBe(1);
    expect(s.flush()).toEqual([1]);
  });

  it("dropPages: huỷ texture trang, quên mọi hàng trên trang đó và cờ chờ tải; trang khác nguyên vẹn; sau đó ghi lại tạo trang mới", () => {
    const { s, pages, log } = mk();
    s.write("A", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    s.write("B", slotOf(1, 0, 0, 2), 2, rowPixels(2, 1));
    s.dropPages([0]);
    expect(pages.has("av-0")).toBe(false);
    expect(pages.has("av-1")).toBe(true);
    expect(s.pageOf("A")).toBeUndefined();
    expect(s.pageOf("B")).toBe(1);
    expect(s.pendingPages).toBe(1); // trang 0 không còn nằm trong hàng chờ tải (chỉ còn trang 1)
    expect(s.flush(9)).toEqual([1]);
    s.write("C", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    expect(log.filter((l) => l === "create av-0 24x9")).toHaveLength(2);
  });

  it("write trả TRUE đúng lần TẠO trang mới (việc đắt), false khi trang đã có; createStats đếm số trang tạo và thời gian (đồng hồ tiêm vào), tạo lại sau dropPages cũng tính (#2136)", () => {
    const f = fake();
    let t = 0;
    const s = new AvatarRowSurface(f.scene, {
      keyPrefix: "av-",
      cell: CELL,
      pageW: PAGE.w,
      pageH: PAGE.h,
      clock: () => (t += 5), // mỗi lần đọc +5 ms: một lần tạo trang = 5 ms (đọc đầu và cuối)
    });
    expect(s.createStats).toEqual({ pagesCreated: 0, pageCreateMs: 0, pageCreateMaxMs: 0 });
    expect(s.write("A", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1))).toBe(true); // tạo trang 0
    expect(s.write("B", slotOf(0, 0, 2, 2), 2, rowPixels(2, 1))).toBe(false); // cùng trang
    expect(s.write("C", slotOf(1, 0, 0, 2), 2, rowPixels(2, 1))).toBe(true); // tạo trang 1
    expect(s.createStats).toEqual({ pagesCreated: 2, pageCreateMs: 10, pageCreateMaxMs: 5 });
    expect(s.pageCreateMsTotal).toBe(10);
    s.dropPages([0]);
    expect(s.write("D", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1))).toBe(true); // tạo lại
    expect(s.createStats.pagesCreated).toBe(3);
    expect(s.write("D", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1))).toBe(false); // ghi đè cùng khoá
  });

  it("dùng lại MỘT ImageData cho mỗi cỡ hàng (không cấp mới mỗi lần ghi: ~1,9 MB / giây rác ở #2137) mà điểm ảnh các hàng vẫn không lẫn vào nhau", () => {
    const { s, pages, images } = mk();
    // sáu hàng cùng cỡ (2 khung), giá trị khác nhau, đặt ở ba cột x hai dòng
    for (let i = 0; i < 6; i++)
      s.write(`R${i}`, slotOf(0, Math.floor(i / 3), (i % 3) * 2, 2), 2, rowPixels(2, 10 + i));
    expect(images.created).toBe(1);
    s.write("W", slotOf(0, 2, 0, 3), 3, rowPixels(3, 99)); // cỡ khác (3 khung): một ImageData nữa
    expect(images.created).toBe(2);
    s.write("R0", slotOf(0, 0, 0, 2), 2, rowPixels(2, 77)); // ghép lại hàng cũ: vẫn dùng lại
    expect(images.created).toBe(2);
    const p = pages.get("av-0")!;
    const at = (x: number, y: number) => p.pixels[(y * p.w + x) * 4];
    expect(at(0, 0)).toBe(77); // R0 ghi đè
    expect(at(8, 0)).toBe(11); // R1 còn nguyên dù bộ đệm đã bị hàng sau ghi đè
    expect(at(16, 0)).toBe(12);
    expect(at(0, 3)).toBe(13);
    expect(at(8, 3)).toBe(14);
    expect(at(16, 3)).toBe(15);
    expect(at(0, 6)).toBe(99);
    s.destroy();
    s.write("X", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    expect(images.created).toBe(3); // sau destroy kho được dọn: cấp lại
  });

  it("trang mới bỏ bản sao đọc ngược cả trang của Phaser (imageData / data / buffer / pixels = null: ~2 MB heap mỗi trang, #2137); texture không có các trường đó không bị thêm gì", () => {
    const withRb = mk(fake({ readback: true }));
    withRb.s.write("A", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    withRb.s.write("B", slotOf(1, 0, 0, 2), 2, rowPixels(2, 1));
    for (const k of ["av-0", "av-1"]) {
      const tex = withRb.scene.textures.get(k) as unknown as Record<string, unknown>;
      for (const f of ["imageData", "data", "buffer", "pixels"])
        expect(tex[f], `${k}.${f}`).toBeNull();
    }
    // vẫn ghi / tải được bình thường sau khi bỏ
    expect(withRb.s.flush(2)).toEqual([0, 1]);
    const plain = mk();
    plain.s.write("A", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    const tex = plain.scene.textures.get("av-0") as unknown as Record<string, unknown>;
    for (const f of ["imageData", "data", "buffer", "pixels"]) expect(f in tex).toBe(false);
  });

  it("destroy huỷ mọi trang; evict sau khi trang đã mất không ném", () => {
    const { s, pages } = mk();
    s.write("A", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    s.write("B", slotOf(1, 0, 0, 2), 2, rowPixels(2, 1));
    s.destroy();
    expect(pages.size).toBe(0);
    expect(s.pendingPages).toBe(0);
    expect(() => s.evict("A")).not.toThrow();
  });

  it("texture cùng khoá còn sót từ lần chạy trước bị gỡ rồi dựng lại sạch (khởi động lại cảnh)", () => {
    const f = fake();
    const old = f.scene.textures.createCanvas("av-0", 5, 5)!;
    old.add("rác", 0, 0, 0, 1, 1);
    const s = new AvatarRowSurface(f.scene, {
      keyPrefix: "av-",
      cell: CELL,
      pageW: PAGE.w,
      pageH: PAGE.h,
    });
    s.write("A", slotOf(0, 0, 0, 2), 2, rowPixels(2, 1));
    const p = f.pages.get("av-0")!;
    expect([p.w, p.h]).toEqual([PAGE.w, PAGE.h]);
    expect([...p.frames.keys()]).toEqual(["A#0", "A#1"]);
    const log = f.log;
    expect(log.indexOf("remove av-0")).toBeGreaterThanOrEqual(0); // texture sót bị GỠ TRƯỚC khi dựng trang mới
    expect(log.indexOf("remove av-0")).toBeLessThan(log.lastIndexOf("create av-0 24x9"));
  });
});

describe("nối AvatarRowCache + RowAtlas + AvatarRowSurface (PNG + bảng neo thật của L0)", () => {
  let surf: { decodePNG: (b: Buffer) => RawImage };
  beforeAll(async () => {
    surf = (await import(
      fileURLToPath(new URL("../../../scripts/avatar/surface.mjs", import.meta.url))
    )) as typeof surf;
  });

  it("want -> tick -> trang chứa ĐÚNG điểm ảnh hàng, khung có tên đúng ô; thả + trim -> khung gỡ, trang trống bị huỷ", () => {
    const d = fileURLToPath(new URL("../../../../docs/art/ngoai-hinh/l0/48x64", import.meta.url));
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
    const pal = dyePaletteOf(
      { skin: 3, eyeColor: 2, hairColor: 5, dyeA: 7, dyeB: 2 },
      { main: 0xc9d6e6, sub: 0x2f5fa8 },
    );
    const palettes = Object.fromEntries(Object.keys(images).map((k) => [k, pal]));
    const cell = { w: r.anchors.frame.w, h: r.anchors.frame.h };
    const atlas = new RowAtlas({
      cellW: cell.w,
      cellH: cell.h,
      pageW: cell.w * 6,
      pageH: cell.h * 2,
      maxPages: 2,
    });
    const f = fake();
    const surface = new AvatarRowSurface(f.scene, {
      keyPrefix: "av-",
      cell,
      pageW: cell.w * 6,
      pageH: cell.h * 2,
    });
    const cache = new AvatarRowCache(
      atlas,
      {
        assets: () => ({ anchors: r.anchors, images, palettes }),
        write: (k, s, n, px) => surface.write(k, s, n, px),
        evict: (k) => surface.evict(k),
      },
      cell,
    );
    cache.want({ lookKey: "L", state: "walk", dir: "right" }, 0);
    const res = cache.tick(0, { budgetMs: 1000, maxRows: 5 });
    expect(res.composed).toEqual(["L|walk-right"]);
    const slot = cache.slotOf("L|walk-right")!;
    const page = f.pages.get(surface.pageKey(slot.page))!;
    const want6 = { w: slot.w, h: slot.h, data: new Uint8ClampedArray(slot.w * slot.h * 4) };
    composeRowInto(want6, 0, 0, r.anchors, images, palettes, "right", "walk");
    for (let y = 0; y < slot.h; y++)
      expect(
        Buffer.from(
          page.pixels.subarray(
            ((slot.y + y) * page.w + slot.x) * 4,
            ((slot.y + y) * page.w + slot.x + slot.w) * 4,
          ),
        ).equals(Buffer.from(want6.data.subarray(y * slot.w * 4, (y + 1) * slot.w * 4))),
        `dòng ${y}`,
      ).toBe(true);
    expect(page.frames.get("L|walk-right#5")).toEqual([
      slot.x + 5 * cell.w,
      slot.y,
      cell.w,
      cell.h,
    ]);
    expect(surface.flush()).toEqual([slot.page]);
    cache.release({ lookKey: "L", state: "walk", dir: "right" });
    const t = cache.trim(100_000, 1000);
    surface.dropPages(t.droppedPages);
    expect(t.evicted).toEqual(["L|walk-right"]);
    expect(f.pages.size).toBe(0);
    expect(surface.frameNames("L|walk-right")).toEqual([]);
  });
});

describe("AvatarRowSurface.prewarm (#2594): tạo trang TRƯỚC khi cần", () => {
  it("dựng canvas + ép cấp bộ đệm bằng một putImageData 1x1 trong suốt; chưa đăng ký khung nào, chưa bẩn; gọi lại / trang đã sống thì không làm gì", () => {
    const { s, pages, log } = mk();
    expect(s.prewarm(0)).toBe(true);
    expect(log).toEqual(["create av-0 24x9"]);
    const p = pages.get("av-0")!;
    expect(p.puts).toEqual([{ x: 0, y: 0, w: 1, h: 1 }]);
    expect(p.frames.size).toBe(0);
    expect(p.pixels.every((v) => v === 0)).toBe(true);
    expect(s.pendingPages).toBe(0);
    expect(s.prewarm(0)).toBe(false);
    expect(log).toEqual(["create av-0 24x9"]);
    expect(s.createStats.pagesCreated).toBe(1);
  });

  it("số trang rác (âm, lẻ, NaN, Infinity) thì bỏ qua, không ném, không tạo gì", () => {
    const { s, log } = mk();
    for (const v of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])
      expect(s.prewarm(v), String(v)).toBe(false);
    expect(log).toEqual([]);
    expect(s.createStats.pagesCreated).toBe(0);
  });

  it("lần `write` đầu vào trang đã tạo trước KHÔNG còn là lần tạo trang: trả false, không tạo canvas mới, không cộng thêm thời gian tạo trang", () => {
    let t = 0;
    const f = fake();
    const s = new AvatarRowSurface(f.scene, {
      keyPrefix: "av-",
      cell: CELL,
      pageW: PAGE.w,
      pageH: PAGE.h,
      clock: () => (t += 7), // mỗi lần đọc đồng hồ nhích 7 ms
    });
    expect(s.prewarm(0)).toBe(true);
    const created = s.createStats.pageCreateMs;
    expect(created).toBe(7); // hai lần đọc đồng hồ (đầu / cuối), cách nhau 7
    expect(s.write("A|walk-down", slotOf(0, 0, 0, 3), 3, rowPixels(3, 9))).toBe(false);
    expect(f.log).toEqual(["create av-0 24x9"]);
    expect(s.createStats).toEqual({
      pagesCreated: 1,
      pageCreateMs: created,
      pageCreateMaxMs: created,
    });
    // trang chưa tạo trước thì `write` vẫn tự tạo và trả true như trước
    expect(s.write("B|walk-down", slotOf(1, 0, 0, 3), 3, rowPixels(3, 9))).toBe(true);
    expect(s.createStats.pagesCreated).toBe(2);
  });

  it("pagesAbove(last): chỉ số trang đang sống LỚN HƠN last, tăng dần; dropPages huỷ chúng", () => {
    const { s, pages } = mk();
    for (const p of [3, 0, 1]) s.prewarm(p);
    expect(s.pagesAbove(-1)).toEqual([0, 1, 3]);
    expect(s.pagesAbove(0)).toEqual([1, 3]);
    expect(s.pagesAbove(1)).toEqual([3]);
    expect(s.pagesAbove(3)).toEqual([]);
    s.dropPages(s.pagesAbove(1));
    expect([...pages.keys()].sort()).toEqual(["av-0", "av-1"]);
    expect(s.pagesAbove(-1)).toEqual([0, 1]);
  });
});
