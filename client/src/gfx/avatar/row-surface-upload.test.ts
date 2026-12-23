// Tải TỪNG HÌNH CHỮ NHẬT của hàng vừa ghép lên GPU (`texSubImage2D`) thay vì cả trang (#2004): chạy bằng cảnh / texture / GL GIẢ ghi lại lời gọi. Số đo thật (CPU 6x, bậc Thấp,
// 50 người): mỗi `texImage2D` cả trang ~5,7 ms, JS p95 8,3-9,6 -> 6,2-6,6 ms khi chỉ tải hàng vừa ghép. Đọc ngược GPU với texture thật ở `e2e:ngoai-hinh-lop`.
import { describe, expect, it } from "vitest";
import type { RawImage } from "./compose";
import type { RowSlot } from "./row-atlas";
import {
  AvatarRowSurface,
  ROW_UPLOAD_MAX_RECTS,
  type PageGl,
  type PageTexture,
  type SurfaceScene,
} from "./row-surface";

const CELL = { w: 4, h: 3 };
const PAGE = { w: 24, h: 30 }; // 5 hàng cao x 8 cột: nhiều chỗ để xếp tới giới hạn số hình chữ nhật

interface GlCall {
  fn: string;
  args: unknown[];
}

function fakeGl(opts: { lost?: boolean } = {}) {
  const calls: GlCall[] = [];
  let bound: unknown = "tex-trước-đó";
  const gl: PageGl = {
    TEXTURE0: 33984,
    TEXTURE_2D: 3553,
    TEXTURE_BINDING_2D: 32873,
    UNPACK_PREMULTIPLY_ALPHA_WEBGL: 37441,
    UNPACK_FLIP_Y_WEBGL: 37440,
    RGBA: 6408,
    UNSIGNED_BYTE: 5121,
    activeTexture: (u) => void calls.push({ fn: "activeTexture", args: [u] }),
    getParameter: (n) => (calls.push({ fn: "getParameter", args: [n] }), bound),
    bindTexture: (t, tex) => {
      calls.push({ fn: "bindTexture", args: [t, tex] });
      bound = tex;
    },
    pixelStorei: (n, v) => void calls.push({ fn: "pixelStorei", args: [n, v] }),
    texSubImage2D: (...args) => void calls.push({ fn: "texSubImage2D", args }),
    isContextLost: () => opts.lost === true,
  };
  return { gl, calls, bound: () => bound };
}

interface Fake {
  scene: SurfaceScene;
  refreshes: string[];
  gl: ReturnType<typeof fakeGl>;
  wrappers: Map<string, { webGLTexture: unknown; pma: boolean; flipY: boolean }>;
}

function fake(
  opts: {
    lost?: boolean;
    noGlTexture?: boolean;
    flipY?: boolean;
    pma?: boolean;
    noGl?: boolean;
  } = {},
): Fake {
  const gl = fakeGl({ lost: opts.lost });
  const refreshes: string[] = [];
  const pages = new Map<string, PageTexture>();
  const wrappers = new Map<string, { webGLTexture: unknown; pma: boolean; flipY: boolean }>();
  const scene: SurfaceScene = {
    textures: {
      createCanvas: (key) => {
        const wrapper = {
          webGLTexture: opts.noGlTexture ? undefined : `gl:${key}`,
          pma: opts.pma ?? true,
          flipY: opts.flipY ?? false,
        };
        wrappers.set(key, wrapper);
        const tex: PageTexture = {
          source: opts.noGl ? [{}] : [{ glTexture: wrapper, renderer: { gl: gl.gl } }],
          getContext: () => ({
            createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
            putImageData: () => undefined,
          }),
          add: () => undefined,
          remove: () => true,
          refresh: () => void refreshes.push(key),
        };
        pages.set(key, tex);
        return tex;
      },
      get: (key) => pages.get(key) as PageTexture,
      exists: (key) => pages.has(key),
      remove: (key) => void pages.delete(key),
    },
  };
  return { scene, refreshes, gl, wrappers };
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
/** Hàng đặc `rgba` (mọi điểm cùng một màu). */
const solid = (cells: number, rgba: [number, number, number, number]): RawImage => {
  const w = cells * CELL.w;
  const data = new Uint8ClampedArray(w * CELL.h * 4);
  for (let i = 0; i < data.length; i += 4) data.set(rgba, i);
  return { w, h: CELL.h, data };
};
const mk = (f: Fake, partialUpload?: boolean) =>
  new AvatarRowSurface(f.scene, {
    keyPrefix: "av-",
    cell: CELL,
    pageW: PAGE.w,
    pageH: PAGE.h,
    partialUpload,
  });
const subCalls = (f: Fake) => f.gl.calls.filter((c) => c.fn === "texSubImage2D");

describe("AvatarRowSurface: tải từng hình chữ nhật (#2004)", () => {
  it("flush tải ĐÚNG hình chữ nhật của từng hàng vừa ghi (vị trí, cỡ, điểm ảnh, theo thứ tự ghi), KHÔNG `refresh()` cả trang; vẫn trả chỉ số trang", () => {
    const f = fake();
    const s = mk(f);
    s.write("A", slotOf(0, 0, 0, 2), 2, solid(2, [10, 20, 30, 255]));
    s.write("B", slotOf(0, 2, 1, 3), 3, solid(3, [1, 2, 3, 255]));
    expect(s.flush()).toEqual([0]);
    expect(f.refreshes).toEqual([]);
    const subs = subCalls(f);
    expect(subs.map((c) => c.args.slice(0, 9).map((v, i) => (i === 8 ? "data" : v)))).toEqual([
      [3553, 0, 0, 0, 8, 3, 6408, 5121, "data"],
      [3553, 0, 4, 6, 12, 3, 6408, 5121, "data"],
    ]);
    const a = subs[0]!.args[8] as Uint8Array;
    expect(a).toBeInstanceOf(Uint8Array);
    expect(a.length).toBe(8 * 3 * 4);
    expect([...a.subarray(0, 4)]).toEqual([10, 20, 30, 255]);
    expect([...(subs[1]!.args[8] as Uint8Array).subarray(0, 4)]).toEqual([1, 2, 3, 255]);
    expect(s.pendingPages).toBe(0);
    expect(s.flush()).toEqual([]); // không tải lại
  });

  it("gắn texture của trang vào đơn vị 0, tắt nhân alpha / lật của GL, rồi TRẢ LẠI texture đang gắn trước đó (Phaser giữ bản đệm trạng thái gắn)", () => {
    const f = fake();
    const s = mk(f);
    s.write("A", slotOf(0, 0, 0, 2), 2, solid(2, [9, 9, 9, 255]));
    s.flush();
    const order = f.gl.calls.map((c) => c.fn);
    expect(order).toEqual([
      "activeTexture",
      "getParameter",
      "bindTexture",
      "pixelStorei",
      "pixelStorei",
      "texSubImage2D",
      "bindTexture",
    ]);
    expect(f.gl.calls[0]!.args).toEqual([33984]);
    expect(f.gl.calls[1]!.args).toEqual([32873]);
    expect(f.gl.calls[2]!.args).toEqual([3553, "gl:av-0"]);
    expect(f.gl.calls[3]!.args).toEqual([37441, false]);
    expect(f.gl.calls[4]!.args).toEqual([37440, false]);
    expect(f.gl.calls[6]!.args).toEqual([3553, "tex-trước-đó"]);
    expect(f.gl.bound()).toBe("tex-trước-đó");
  });

  it("điểm ảnh được NHÂN alpha như canvas (texture của Phaser là `pma`): đặc giữ nguyên, trong suốt hẳn về 0, nửa trong suốt nhân và làm tròn", () => {
    const f = fake();
    const s = mk(f);
    const px: RawImage = {
      w: 4,
      h: 3,
      data: new Uint8ClampedArray(4 * 3 * 4),
    };
    px.data.set([200, 100, 50, 255], 0); // đặc
    px.data.set([77, 88, 99, 0], 4); // trong suốt, rgb rác
    px.data.set([200, 100, 50, 128], 8); // nửa trong suốt
    px.data.set([255, 255, 255, 1], 12);
    s.write("A", slotOf(0, 0, 0, 1), 1, px);
    s.flush();
    const d = subCalls(f)[0]!.args[8] as Uint8Array;
    expect([...d.subarray(0, 16)]).toEqual([
      200, 100, 50, 255, 0, 0, 0, 0, 100, 50, 25, 128, 1, 1, 1, 1,
    ]);
  });

  it("MỘT bộ đệm dùng lại cho các lần ghi cùng cỡ (không cấp phát mỗi hàng: rác ~1,9 MB / giây ở #2137), mà điểm ảnh lần sau vẫn là của lần sau", () => {
    const f = fake();
    const s = mk(f);
    s.write("A", slotOf(0, 0, 0, 2), 2, solid(2, [1, 1, 1, 255]));
    s.flush();
    const first = subCalls(f)[0]!.args[8] as Uint8Array;
    s.write("B", slotOf(0, 1, 0, 2), 2, solid(2, [7, 8, 9, 255]));
    s.flush();
    const second = subCalls(f)[1]!.args[8] as Uint8Array;
    expect(second).toBe(first);
    expect([...second.subarray(0, 4)]).toEqual([7, 8, 9, 255]);
  });

  it("ghi đè CÙNG chỗ trước khi tải: cả hai hình chữ nhật được tải theo đúng thứ tự (cái sau đè cái trước trên GPU)", () => {
    const f = fake();
    const s = mk(f);
    s.write("A", slotOf(0, 0, 0, 2), 2, solid(2, [1, 1, 1, 255]));
    s.write("A2", slotOf(0, 0, 0, 2), 2, solid(2, [2, 2, 2, 255]));
    s.flush();
    const subs = subCalls(f);
    expect(subs).toHaveLength(2);
    expect((subs[0]!.args[8] as Uint8Array)[0]).toBe(1);
    expect((subs[1]!.args[8] as Uint8Array)[0]).toBe(2);
  });

  it("mỗi lần flush chỉ tải trang đến lượt (maxPages), trang còn lại giữ nguyên danh sách chờ cho lần sau", () => {
    const f = fake();
    const s = mk(f);
    s.write("A", slotOf(0, 0, 0, 2), 2, solid(2, [1, 1, 1, 255]));
    s.write("B", slotOf(1, 0, 0, 2), 2, solid(2, [2, 2, 2, 255]));
    expect(s.flush()).toEqual([0]);
    expect(subCalls(f)).toHaveLength(1);
    expect(s.flush()).toEqual([1]);
    expect(subCalls(f)).toHaveLength(2);
    expect((subCalls(f)[1]!.args[8] as Uint8Array)[0]).toBe(2);
  });

  describe("lùi về `refresh()` cả trang (kết quả luôn đúng vì canvas vẫn được ghi)", () => {
    const writeOne = (f: Fake, partial?: boolean) => {
      const s = mk(f, partial);
      s.write("A", slotOf(0, 0, 0, 2), 2, solid(2, [5, 5, 5, 255]));
      return s;
    };

    it("tuỳ chọn `partialUpload: false`", () => {
      const f = fake();
      const s = writeOne(f, false);
      expect(s.flush()).toEqual([0]);
      expect(f.refreshes).toEqual(["av-0"]);
      expect(subCalls(f)).toHaveLength(0);
    });

    it.each([
      ["texture không có nguồn WebGL (canvas renderer / bản giả)", { noGl: true }],
      ["texture GL chưa có (webGLTexture trống)", { noGlTexture: true }],
      ["texture lật dọc", { flipY: true }],
      ["texture không nhân alpha (pma false)", { pma: false }],
      ["mất ngữ cảnh GL", { lost: true }],
    ])("%s", (_name, o) => {
      const f = fake(o);
      const s = writeOne(f);
      expect(s.flush()).toEqual([0]);
      expect(f.refreshes).toEqual(["av-0"]);
      expect(subCalls(f)).toHaveLength(0);
      expect(f.gl.calls.filter((c) => c.fn === "bindTexture")).toHaveLength(0); // không đụng trạng thái GL
    });

    it(`quá ${ROW_UPLOAD_MAX_RECTS} hình chữ nhật chờ trên một trang: tải cả trang MỘT lần, rồi lần ghi sau lại tải từng phần`, () => {
      const f = fake();
      const s = mk(f);
      for (let i = 0; i <= ROW_UPLOAD_MAX_RECTS; i++)
        s.write(`R${i}`, slotOf(0, i % 10, 0, 1), 1, solid(1, [i, i, i, 255]));
      expect(s.flush()).toEqual([0]);
      expect(f.refreshes).toEqual(["av-0"]);
      expect(subCalls(f)).toHaveLength(0);
      s.write("Z", slotOf(0, 0, 4, 1), 1, solid(1, [9, 9, 9, 255]));
      expect(s.flush()).toEqual([0]);
      expect(f.refreshes).toEqual(["av-0"]); // không thêm
      expect(subCalls(f)).toHaveLength(1);
    });

    it("đúng bằng giới hạn số hình chữ nhật thì VẪN tải từng phần", () => {
      const f = fake();
      const s = mk(f);
      for (let i = 0; i < ROW_UPLOAD_MAX_RECTS; i++)
        s.write(`R${i}`, slotOf(0, i % 10, 0, 1), 1, solid(1, [i, i, i, 255]));
      s.flush();
      expect(f.refreshes).toEqual([]);
      expect(subCalls(f)).toHaveLength(ROW_UPLOAD_MAX_RECTS);
    });

    it("quá nửa trang tính theo byte: tải cả trang (rẻ hơn nhiều lần tải con)", () => {
      const f = fake();
      const s = mk(f);
      // trang 24 x 30 px = 2880 byte; mỗi hàng 6 ô = 24 x 3 px = 288 byte: 5 hàng = 1440 byte = đúng nửa trang (chưa quá), hàng thứ 6 thì quá
      for (let line = 0; line < 5; line++)
        s.write(`R${line}`, slotOf(0, line, 0, 6), 6, solid(6, [1, 1, 1, 255]));
      s.flush();
      expect(f.refreshes).toEqual([]); // 5 hàng = đúng nửa trang: chưa quá
      for (let line = 0; line < 6; line++)
        s.write(`S${line}`, slotOf(0, line, 0, 6), 6, solid(6, [2, 2, 2, 255]));
      s.flush();
      expect(f.refreshes).toEqual(["av-0"]);
    });

    it("hình chữ nhật vượt ra ngoài trang (slot lạ): không gửi cho GL (sẽ báo lỗi), tải cả trang", () => {
      const f = fake();
      const s = mk(f);
      s.write("A", { ...slotOf(0, 0, 0, 2), x: PAGE.w - 4 }, 2, solid(2, [5, 5, 5, 255]));
      expect(s.flush()).toEqual([0]);
      expect(f.refreshes).toEqual(["av-0"]);
      expect(subCalls(f)).toHaveLength(0);
    });
  });

  it("dropPages bỏ hình chữ nhật chờ của trang; trang dựng lại KHÔNG nhận hình chữ nhật của texture cũ", () => {
    const f = fake();
    const s = mk(f);
    s.write("OLD", slotOf(0, 0, 0, 2), 2, solid(2, [1, 1, 1, 255]));
    s.dropPages([0]);
    s.write("NEW", slotOf(0, 1, 0, 2), 2, solid(2, [2, 2, 2, 255]));
    expect(s.flush()).toEqual([0]);
    const subs = subCalls(f);
    expect(subs).toHaveLength(1);
    expect(subs[0]!.args.slice(2, 6)).toEqual([0, 3, 8, 3]);
    expect((subs[0]!.args[8] as Uint8Array)[0]).toBe(2);
  });

  it("trang đã bị gỡ khi flush: bỏ qua, không ném, không tải; destroy dọn sạch", () => {
    const f = fake();
    const s = mk(f);
    s.write("A", slotOf(0, 0, 0, 2), 2, solid(2, [1, 1, 1, 255]));
    f.scene.textures.remove("av-0");
    expect(s.flush()).toEqual([]);
    expect(subCalls(f)).toHaveLength(0);
    s.write("B", slotOf(1, 0, 0, 2), 2, solid(2, [1, 1, 1, 255]));
    s.destroy();
    expect(s.flush()).toEqual([]);
  });

  it("trang vừa ghi lần đầu (tạo trang) vẫn tải từng phần: texture mới đã có sẵn bản trống trên GPU", () => {
    const f = fake();
    const s = mk(f);
    expect(s.write("A", slotOf(3, 0, 0, 2), 2, solid(2, [5, 5, 5, 255]))).toBe(true);
    expect(s.flush()).toEqual([3]);
    expect(f.refreshes).toEqual([]);
    expect(subCalls(f)).toHaveLength(1);
  });
});
