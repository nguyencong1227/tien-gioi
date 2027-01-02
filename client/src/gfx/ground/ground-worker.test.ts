// Luồng nền vẽ mảnh nền (mục 104): cùng hình với đường trên luồng chính, luồng chính không vẽ gì, bỏ kết quả cũ, lỗi thì tự vẽ tiếp.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { getMap, T, TILE } from "@tien-gioi/shared";
import { groundServer, type GroundAsk, type GroundReply } from "./ground-chunk";
import { GROUND_ASK_MAX, GroundLayer, type GroundThread } from "./ground-layer";
import { GroundPainter } from "./ground-paint";
import { GROUND_PALETTES } from "./ground-palette";
import * as tile from "./ground-tile";
import { listenInWorker } from "./ground-worker";
import { groundCoreChunk } from "../../../vite.config";

const map = getMap("trieu_khu")!;
const pal = GROUND_PALETTES.trieu_khu!;

/** Luồng giả: giữ tin trong hàng, `run(n)` xử lý n mảnh bằng ĐÚNG mã của luồng thật. */
class FakeThread implements GroundThread {
  onmessage: GroundThread["onmessage"] = null;
  onerror: GroundThread["onerror"] = null;
  onmessageerror: GroundThread["onmessageerror"] = null;
  queue: Extract<GroundAsk, { id: number }>[] = [];
  inits = 0;
  dead = false;
  private readonly serve = groundServer((data: GroundReply) =>
    this.onmessage?.({ data } as MessageEvent<GroundReply>),
  );
  postMessage(m: GroundAsk) {
    expect(this.dead).toBe(false);
    if ("init" in m) {
      this.inits++;
      this.serve(m);
    } else this.queue.push(m);
  }
  terminate() {
    this.dead = true;
  }
  run(n = Infinity) {
    for (; n > 0 && this.queue.length > 0; n--) this.serve(this.queue.shift()!);
  }
}

function setup(half = false, spawn?: () => GroundThread) {
  const view = { x: 1024, y: 1024, width: 200, height: 200 };
  const live = new Set<string>();
  const pictures = new Map<string, Uint8ClampedArray>();
  let puts = 0;
  const scene = {
    cameras: { main: { worldView: view } },
    textures: {
      createCanvas: (key: string) => {
        live.add(key);
        const tex = {
          key,
          last: undefined as Uint8ClampedArray | undefined,
          context: {
            putImageData: (d: ImageData) => {
              puts++;
              tex.last = d.data;
            },
          },
          refresh: () => {},
        };
        return tex;
      },
      remove: (key: string) => live.delete(key),
    },
    add: {
      image: () => {
        const im: Record<string, unknown> = {};
        for (const k of ["setOrigin", "setDepth", "setPosition", "setScale", "destroy"])
          im[k] = () => im;
        im.setVisible = (v: boolean) => ((im.shown = v), im);
        return im;
      },
    },
  };
  const thread = new FakeThread();
  const g = new GroundLayer(scene as never, map, pal, half, spawn ?? (() => thread));
  const chunks = () =>
    (
      g as unknown as {
        chunks: Map<string, { tex: { last: Uint8ClampedArray }; im: { shown?: boolean } }>;
      }
    ).chunks;
  return { g, thread, view, live, pictures, chunks, puts: () => puts };
}
const fill = (s: ReturnType<typeof setup>, frames = 40) => {
  for (let i = 0; i < frames; i++) {
    s.g.step();
    s.thread.run();
  }
};

beforeEach(() => {
  vi.stubGlobal(
    "ImageData",
    class {
      constructor(
        readonly data: Uint8ClampedArray,
        readonly width: number,
        readonly height: number,
      ) {
        expect(data.length).toBe(width * height * 4);
      }
    },
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("nền tự nhiên vẽ ở luồng nền", () => {
  it.each([false, true])(
    "nửa độ phân giải = %s: cùng từng điểm ảnh với đường luồng chính",
    (half) => {
      const a = setup(half);
      fill(a);
      const b = setup(half, () => {
        throw new Error("trình duyệt chặn");
      });
      expect([a.g.threaded, b.g.threaded]).toEqual([true, false]);
      for (let i = 0; i < 3; i++) b.g.step(() => 0);
      expect(a.g.count).toBe(9);
      expect([...a.chunks().keys()].sort()).toEqual([...b.chunks().keys()].sort());
      for (const [key, c] of a.chunks())
        expect(
          Buffer.from(c.tex.last).equals(Buffer.from(b.chunks().get(key)!.tex.last)),
          key,
        ).toBe(true);
    },
  );

  it("luồng chính KHÔNG vẽ điểm ảnh nào: `step` chỉ nhờ và dán, mỗi khung tối đa một mảnh", () => {
    const s = setup();
    const begin = vi.spyOn(GroundPainter.prototype, "begin");
    let most = 0;
    for (let i = 0; i < 40; i++) {
      const before = s.puts();
      const painted = begin.mock.calls.length;
      s.g.step();
      expect(begin.mock.calls.length).toBe(painted);
      most = Math.max(most, s.puts() - before);
      expect(s.thread.queue.length).toBeLessThanOrEqual(GROUND_ASK_MAX);
      s.thread.run();
    }
    expect(most).toBe(1);
    expect(s.g.count).toBe(9);
    expect(s.g.missing).toBe(0);
    expect(s.thread.inits).toBe(1);
    expect(begin).toHaveBeenCalledTimes(9); // không mảnh nào vẽ hai lần
  });

  it("mảnh đang nhìn thấy được nhờ trước; đi xa thì mảnh cũ về muộn bị bỏ, không dán", () => {
    const s = setup();
    s.g.step();
    expect(s.thread.queue[0]).toMatchObject({ cx: 4, cy: 4 });
    s.view.x = 2048;
    s.view.y = 512;
    fill(s);
    expect(s.chunks().has("4,4")).toBe(false);
    expect(s.chunks().has("8,2")).toBe(true);
    expect(s.g.missing).toBe(0);
  });

  it("đổi độ phân giải lúc đang chờ: kết quả cỡ cũ bị bỏ, không dựng lại luồng", () => {
    const s = setup(false);
    s.g.step();
    s.g.setHalf(true);
    s.thread.run(); // hai mảnh cỡ cũ về muộn
    fill(s); // `ImageData` giả đỏ nếu dán sai cỡ
    expect(s.g.count).toBe(9);
    for (const c of s.chunks().values()) expect(c.tex.last.length).toBe(129 * 129 * 4);
    expect([s.thread.inits, s.thread.dead]).toEqual([1, false]);
  });

  it("luồng hỏng giữa chừng: tắt nó và vẽ nốt trên luồng chính", () => {
    const s = setup();
    s.g.step();
    s.thread.run(1);
    s.g.step();
    s.thread.onerror!({} as ErrorEvent);
    expect([s.g.threaded, s.thread.dead]).toEqual([false, true]);
    for (let i = 0; i < 3; i++) s.g.step(() => 0);
    expect(s.g.count).toBe(9);
    expect(s.g.missing).toBe(0);
  });

  it("mảnh ở vành vẽ trước được ẩn, hiện lại khi camera tới gần; đứng yên thì không làm gì", () => {
    const s = setup();
    s.view.x = s.view.y = 1052; // giữa mảnh (4, 4), cách mọi mép 28 px
    fill(s);
    const shown = () =>
      [...s.chunks()]
        .filter(([, c]) => c.im.shown)
        .map(([key]) => key)
        .sort();
    // lề 64 px nên bốn phía đều chạm mảnh kề
    expect(shown().length).toBe(9);
    s.view.width = s.view.height = 80;
    s.view.x = s.view.y = 1112;
    s.g.step();
    expect(shown()).toEqual(["4,4"]);
    const filter = vi.spyOn(Array.prototype, "filter");
    s.view.x += 1;
    s.g.step(); // cùng cửa sổ mảnh: thoát sớm, không dựng danh sách
    expect(filter).not.toHaveBeenCalled();
    filter.mockRestore();
    s.view.x = 1240 - 80; // mép phải cách mảnh (5, 4) 40 px
    s.g.step();
    expect(shown()).toEqual(["4,4", "5,4"]);
  });

  it("huỷ lớp nền: tắt luồng, gỡ hết texture", () => {
    const s = setup();
    fill(s);
    s.g.destroy();
    expect([s.thread.dead, s.live.size]).toEqual([true, 0]);
  });

  it("gói luồng nền không kéo `shared` hay Phaser: mọi tệp nó nhập chỉ nhập KIỂU từ ngoài; mã ô chép tay khớp `shared`", () => {
    const seen = new Set<string>();
    const walk = (file: string) => {
      if (seen.has(file)) return;
      seen.add(file);
      const src = fs.readFileSync(new URL(`${file}.ts`, import.meta.url), "utf8");
      for (const [, kind, from] of src.matchAll(/^import (type )?[^;]*?from "([^"]+)";/gm)) {
        if (kind) continue;
        expect(from, `${file} nhập ${from}`).toMatch(/^\.\/ground-/);
        walk(from!);
      }
    };
    walk("./ground-worker");
    expect([...seen].sort()).toEqual([
      "./ground-chunk",
      "./ground-mirror",
      "./ground-paint",
      "./ground-tile",
      "./ground-waves",
      "./ground-worker",
    ]);
    // mỗi tệp đó phải nằm trong chunk chung mà luồng nền mở (thiếu một tệp thì nó trôi về gói chính, luồng nền kéo theo cả gói)
    for (const f of seen)
      expect(groundCoreChunk(`/x/client/src/gfx/ground/${f.slice(2)}.ts`), f).toBe(
        f === "./ground-mirror" ? "ground-mirror" : "ground-core",
      );
    expect(groundCoreChunk("/x/client/src/gfx/ground/ground-layer.ts")).toBeUndefined();
    expect(tile.TILE).toBe(TILE);
    for (const [name, code] of Object.entries(tile.TILE_CODE))
      expect(code, name).toBe(T[name as keyof typeof T]);
  });

  it("tệp luồng nền: chỉ nối cổng tin khi đang ở luồng nền, luồng chính import thì không đụng gì", () => {
    const main: { onmessage: unknown } = { onmessage: null };
    expect(listenInWorker(main)).toBe(false);
    expect(main.onmessage).toBeNull();

    const sent: GroundReply[] = [];
    const worker = {
      WorkerGlobalScope: class {},
      onmessage: null as ((e: { data: GroundAsk }) => void) | null,
      postMessage: (msg: GroundReply) => void sent.push(msg),
    };
    expect(listenInWorker(worker)).toBe(true);
    const pal = GROUND_PALETTES["lac_ha"]!;
    worker.onmessage!({ data: { init: { tiles: new Uint8Array(64), w: 8, h: 8, seed: 1, pal } } });
    worker.onmessage!({ data: { id: 7, cx: 0, cy: 0, half: true } });
    expect(sent.map((m) => m.id)).toEqual([7]);
  });
});
