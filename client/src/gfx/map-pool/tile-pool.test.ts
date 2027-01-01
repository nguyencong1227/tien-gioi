// Kiểm lớp pool (`tile-pool.ts`) bằng cảnh / tilemap GIẢ ghi lại lệnh: nạp mảnh đúng chỗ, cuộn chỉ ghi lại phần đổi, ghi xuống dữ liệu (nạp lại vẫn có), chỉnh riêng từng ô, alpha áp mọi chỗ,
// ngân sách mỗi khung, gỡ cả tilemap (KHÔNG destroyLayer từng lớp).
import { describe, expect, it } from "vitest";
import type Phaser from "phaser";
import { TilePoolLayer } from "./tile-pool";

interface FakeTile {
  x: number;
  y: number;
  index: number;
  baseWidth: number;
  baseHeight: number;
  pixelX: number;
  pixelY: number;
  flipX: boolean;
}

class FakeLayer {
  tiles = new Map<number, FakeTile>();
  x = 0;
  y = 0;
  visible = false;
  alpha = 1;
  depth = 0;
  scale = 1;
  destroyed = false;
  puts = 0;
  constructor(readonly w: number) {}
  putTileAt(index: number, x: number, y: number) {
    this.puts++;
    let t = this.tiles.get(y * this.w + x);
    if (!t) {
      t = {
        x,
        y,
        index,
        baseWidth: 16,
        baseHeight: 16,
        pixelX: x * 16,
        pixelY: y * 16,
        flipX: false,
      };
      this.tiles.set(y * this.w + x, t);
    } else t.index = index;
    return t;
  }
  getTileAt(x: number, y: number) {
    return this.tiles.get(y * this.w + x) ?? null;
  }
  forEachTile(cb: (t: FakeTile) => void) {
    for (const t of this.tiles.values()) cb(t);
  }
  setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
    return this;
  }
  setVisible(v: boolean) {
    this.visible = v;
    return this;
  }
  setAlpha(a: number) {
    this.alpha = a;
    return this;
  }
  setDepth(d: number) {
    this.depth = d;
    return this;
  }
  setScale(k: number) {
    this.scale = k;
    return this;
  }
}

function fakeScene() {
  const layers: FakeLayer[] = [];
  const log = { tilemaps: 0, tilesets: 0, destroyLayer: 0, tilemapDestroyed: 0 };
  const scene = {
    make: {
      tilemap: (cfg: { width: number }) => {
        log.tilemaps++;
        return {
          addTilesetImage: () => (log.tilesets++, {}),
          createBlankLayer: (_n: string, _ts: unknown, _x: number, _y: number, w: number) => {
            const l = new FakeLayer(w);
            layers.push(l);
            return l;
          },
          destroyLayer: () => log.destroyLayer++,
          destroy: () => {
            log.tilemapDestroyed++;
            layers.forEach((l) => (l.destroyed = true));
          },
          cfgWidth: cfg.width,
        };
      },
    },
  } as unknown as Phaser.Scene;
  return { scene, layers, log };
}

const TS = { key: "world", margin: 0, spacing: 0, firstgid: 1 };
const W = 200; // ô
const H = 200;
const C = 64; // mảnh
const SIZE = C * 32; // px mỗi mảnh

/** Dữ liệu mà ô (x, y) mang gid = 1 + ((x + y * 7) % 250), để kiểm đúng chỗ. */
function data(): Uint16Array {
  const d = new Uint16Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d[y * W + x] = 1 + ((x + y * 7) % 250);
  return d;
}
const gid = (x: number, y: number) => 1 + ((x + y * 7) % 250);

function make(now = () => 0) {
  const f = fakeScene();
  const pool = new TilePoolLayer(f.scene, TS, data(), W, H, { depth: -10, now });
  return { ...f, pool };
}
const view = (cx: number, cy: number) => ({ x: cx - 640, y: cy - 360, width: 1280, height: 720 });

describe("TilePoolLayer: dựng", () => {
  it("MỘT tilemap, MỘT tileset, 9 lớp (3x3) bất kể cỡ bản đồ; ban đầu ẩn, chưa ghi ô", () => {
    const { layers, log, pool } = make();
    expect(log).toMatchObject({ tilemaps: 1, tilesets: 1 });
    expect(layers).toHaveLength(9);
    expect(
      layers.every((l) => !l.visible && l.puts === 0 && l.scale === 2 && l.depth === -10),
    ).toBe(true);
    expect(pool.stats()).toMatchObject({ loaded: 0, slots: 9, cells: 9 * C * C });
  });

  it("bản đồ ít mảnh hơn cửa sổ thì ít chỗ hơn", () => {
    const f = fakeScene();
    const pool = new TilePoolLayer(f.scene, TS, new Uint16Array(70 * 40), 70, 40, { depth: 0 }); // 2 x 1 mảnh
    expect(pool.stats().slots).toBe(2);
  });
});

describe("TilePoolLayer.step: nạp và cuộn", () => {
  it("lần đầu nạp đủ chín mảnh quanh tâm khung nhìn, đúng chỉ số ô và đúng vị trí lớp", () => {
    const { layers, pool } = make();
    pool.step(view(1.5 * SIZE, 1.5 * SIZE)); // giữa mảnh (1, 1)
    expect(pool.stats().loaded).toBe(9);
    const at = (cx: number, cy: number) =>
      layers.find((l) => l.visible && l.x === cx * SIZE && l.y === cy * SIZE)!;
    const l = at(1, 1);
    expect(l).toBeDefined();
    expect(l.tiles.get(5 * C + 3)!.index).toBe(gid(1 * C + 3, 1 * C + 5)); // ô địa phương (3, 5) của mảnh (1, 1)
    // mảnh (0, 0) gồm cả ô (0, 0)
    expect(at(0, 0).tiles.get(0)!.index).toBe(gid(0, 0));
  });

  it("mảnh ở rìa bản đồ: ô ngoài bản đồ để trống (-1)", () => {
    const { layers, pool } = make();
    pool.step(view(3.5 * SIZE, 3.5 * SIZE)); // mảnh (3, 3): rộng 200 - 192 = 8 ô
    const edge = layers.find((l) => l.visible && l.x === 3 * SIZE && l.y === 3 * SIZE)!;
    expect(edge.tiles.get(0)!.index).toBe(gid(192, 192));
    expect(edge.tiles.get(7 * C + 7)!.index).toBe(gid(199, 199));
    expect(edge.tiles.get(8 * C + 8)!.index).toBe(-1);
    expect(edge.tiles.get(C * C - 1)!.index).toBe(-1);
  });

  it("không đổi cửa sổ thì không ghi gì; trượt một cột chỉ ghi lại ba mảnh, không lớp nào bị huỷ", () => {
    const { layers, log, pool } = make();
    pool.step(view(1.5 * SIZE, 1.5 * SIZE));
    const fills = pool.fills;
    const puts = layers.reduce((s, l) => s + l.puts, 0);
    pool.step(view(1.5 * SIZE + 100, 1.5 * SIZE));
    expect(pool.fills).toBe(fills);
    pool.step(view(2.5 * SIZE, 1.5 * SIZE)); // sang mảnh (2, 1): cửa sổ trượt một cột
    expect(pool.fills).toBe(fills + 3);
    expect(layers.reduce((s, l) => s + l.puts, 0)).toBe(puts + 3 * C * C);
    expect(layers.every((l) => !l.destroyed)).toBe(true);
    expect(log.destroyLayer).toBe(0);
    expect(pool.stats().loaded).toBe(9);
  });

  it("ngân sách: quá giờ thì ngừng sau mỗi mảnh nhưng LUÔN ghi ít nhất một; khung sau làm tiếp tới hết", () => {
    let t = 0;
    const { pool } = make(() => (t += 10)); // mỗi lần đọc đồng hồ cách nhau 10 ms: vượt mọi ngân sách ngay sau mảnh đầu
    const left = pool.step(view(1.5 * SIZE, 1.5 * SIZE));
    expect(pool.fills).toBe(1);
    expect(left).toBe(8);
    let guard = 20;
    while (pool.step(view(1.5 * SIZE, 1.5 * SIZE)) > 0 && guard--) {
      /* chờ */
    }
    expect(pool.stats().loaded).toBe(9);
    expect(guard).toBeGreaterThan(0);
  });

  it("prefill nạp HẾT mảnh cần trong một lượt dù đồng hồ chậm (lúc vào bản đồ); scale lớn bỏ ngân sách", () => {
    let t = 0;
    const { pool } = make(() => (t += 10));
    expect(pool.prefill(view(1.5 * SIZE, 1.5 * SIZE))).toBe(0);
    expect(pool.stats().loaded).toBe(9);
    const b = make(() => (t += 10));
    b.pool.step(view(1.5 * SIZE, 1.5 * SIZE), 1e9);
    expect(b.pool.stats().loaded).toBe(9);
  });

  it("missingInView: đếm mảnh đang nhìn thấy mà chưa nạp (chỗ hở nền)", () => {
    let t = 0;
    const { pool } = make(() => (t += 10));
    const v = view(1 * SIZE, 1 * SIZE); // ngay góc bốn mảnh (0..1, 0..1): nhìn thấy cả bốn
    expect(pool.missingInView(v)).toBe(4);
    pool.step(v); // ngân sách cạn sau mảnh đầu
    expect(pool.missingInView(v)).toBe(3);
    pool.prefill(v);
    expect(pool.missingInView(v)).toBe(0);
  });

  it("mảnh đang nhìn thấy được ghi trước mảnh vành", () => {
    let t = 0;
    const { layers, pool } = make(() => (t += 10));
    pool.step(view(1.5 * SIZE, 1.5 * SIZE));
    const first = layers.find((l) => l.visible)!;
    expect([first.x, first.y]).toEqual([1 * SIZE, 1 * SIZE]); // mảnh chứa tâm đi đầu
  });
});

describe("TilePoolLayer: mặt ngoài giống TilemapLayer", () => {
  it("putTileAt ghi xuống dữ liệu: mảnh đang nạp đổi ngay, mảnh chưa nạp thì có khi được nạp sau", () => {
    const { layers, pool } = make();
    pool.step(view(1.5 * SIZE, 1.5 * SIZE));
    // ô trong mảnh đang nạp
    pool.putTileAt(99, 70, 70);
    const l11 = layers.find((l) => l.visible && l.x === SIZE && l.y === SIZE)!;
    expect(l11.tiles.get(6 * C + 6)!.index).toBe(99);
    // ô trong mảnh CHƯA nạp (mảnh (3, 3)): không lỗi, nhưng nạp sau vẫn thấy
    expect(pool.putTileAt(77, 195, 195)).not.toBeNull();
    pool.step(view(3.5 * SIZE, 3.5 * SIZE));
    const l33 = layers.find((l) => l.visible && l.x === 3 * SIZE && l.y === 3 * SIZE)!;
    expect(l33.tiles.get(3 * C + 3)!.index).toBe(77);
    // quay lại mảnh (1, 1): ô đã đổi vẫn còn (ghi xuống dữ liệu)
    pool.step(view(1.5 * SIZE, 1.5 * SIZE));
    const back = layers.find((l) => l.visible && l.x === SIZE && l.y === SIZE)!;
    expect(back.tiles.get(6 * C + 6)!.index).toBe(99);
  });

  it("removeTileAt: ô trống (-1), và nạp lại vẫn trống; toạ độ ngoài bản đồ bị bỏ qua", () => {
    const { layers, pool } = make();
    pool.step(view(1.5 * SIZE, 1.5 * SIZE));
    pool.removeTileAt(70, 70);
    const l = layers.find((x) => x.visible && x.x === SIZE && x.y === SIZE)!;
    expect(l.tiles.get(6 * C + 6)!.index).toBe(-1);
    expect(pool.putTileAt(5, -1, 0)).toBeNull();
    expect(pool.putTileAt(5, W, 0)).toBeNull();
    expect(pool.putTileAt(5, 1.5, 0)).toBeNull();
    expect(() => pool.removeTileAt(W + 5, 3)).not.toThrow();
  });

  it("tile trả về nhận setFlip / pixelX / pixelY theo toạ độ toàn bản đồ; áp ngay, và áp lại khi mảnh bị thu hồi rồi nạp lại", () => {
    const { layers, pool } = make();
    const settle = (cx: number, cy: number) => {
      for (let k = 0; k < 4; k++) pool.step(view(cx, cy));
    };
    settle(1.5 * SIZE, 1.5 * SIZE); // cửa sổ mảnh 0..2 (có mảnh (0, 0))
    const t = pool.putTileAt(300, 10, 10)!;
    t.setFlip(true, false);
    t.pixelX = t.x * t.baseWidth + 3;
    t.pixelY = t.y * t.baseHeight - 2;
    const at00 = () => layers.find((x) => x.visible && x.x === 0 && x.y === 0);
    const live = at00()!.tiles.get(10 * C + 10)!;
    expect(live.flipX).toBe(true);
    expect([live.pixelX, live.pixelY]).toEqual([10 * 16 + 3, 10 * 16 - 2]); // toạ độ ĐỊA PHƯƠNG của mảnh
    // dời xa (mảnh (0, 0) mất chỗ) rồi quay lại: chỉnh riêng được áp LẠI từ sổ riêng
    settle(5 * SIZE, 5 * SIZE);
    expect(at00()).toBeUndefined();
    settle(1.5 * SIZE, 1.5 * SIZE);
    const back = at00()!.tiles.get(10 * C + 10)!;
    expect(back.flipX).toBe(true);
    expect([back.pixelX, back.pixelY]).toEqual([10 * 16 + 3, 10 * 16 - 2]);
    // removeTileAt xoá cả chỉnh riêng: nạp lại không còn lật
    pool.removeTileAt(10, 10);
    settle(5 * SIZE, 5 * SIZE);
    settle(1.5 * SIZE, 1.5 * SIZE);
    const gone = at00()!.tiles.get(10 * C + 10)!;
    expect([gone.flipX, gone.pixelX, gone.index]).toEqual([false, 10 * 16, -1]);
  });

  it("removeTileAt rồi putTileAt lại CÙNG ô khi mảnh vẫn đang nạp: ô mới sạch (không còn lật / lệch của ô đã xoá), không đợi mảnh nạp lại", () => {
    const { layers, pool } = make();
    for (let k = 0; k < 4; k++) pool.step(view(1.5 * SIZE, 1.5 * SIZE)); // mảnh (0, 0) đang nạp
    const t = pool.putTileAt(300, 10, 10)!;
    t.setFlip(true, false);
    t.pixelX = t.x * t.baseWidth + 3;
    t.pixelY = t.y * t.baseHeight - 2;
    const live = () =>
      layers.find((x) => x.visible && x.x === 0 && x.y === 0)!.tiles.get(10 * C + 10)!;
    expect([live().flipX, live().pixelX, live().pixelY]).toEqual([true, 163, 158]); // điều kiện đầu: đúng là đang lệch
    pool.removeTileAt(10, 10);
    // Ngay sau khi xoá: ô trống và đã về mặc định (lưới 16 px, không lật)
    expect([live().index, live().flipX, live().pixelX, live().pixelY]).toEqual([
      -1,
      false,
      160,
      160,
    ]);
    // Đặt lại đúng ô đó trước khi có lần nạp mảnh nào: vẫn sạch
    pool.putTileAt(7, 10, 10);
    expect([live().index, live().flipX, live().pixelX, live().pixelY]).toEqual([
      7,
      false,
      160,
      160,
    ]);
  });

  it("chỉnh riêng của mảnh cũ KHÔNG dính sang mảnh mới khi tái dùng chỗ", () => {
    const { layers, pool } = make();
    pool.step(view(1.5 * SIZE, 1.5 * SIZE)); // cửa sổ mảnh 0..2
    pool.putTileAt(300, 10, 10)!.setFlip(true); // ô của mảnh (0, 0)
    expect(layers.flatMap((l) => [...l.tiles.values()]).filter((t) => t.flipX)).toHaveLength(1);
    pool.step(view(5 * SIZE, 5 * SIZE)); // dời xa: cửa sổ 1..3, mảnh (0, 0) mất chỗ, chỗ được tái dùng
    pool.step(view(5 * SIZE, 5 * SIZE));
    pool.step(view(5 * SIZE, 5 * SIZE));
    const flipped = layers.flatMap((l) => [...l.tiles.values()]).filter((t) => t.flipX);
    expect(flipped).toHaveLength(0);
  });

  it("alpha / depth / scale áp cho mọi chỗ; alpha ghi được như thuộc tính (tween của cảnh)", () => {
    const { layers, pool } = make();
    pool.setAlpha(0);
    expect(layers.every((l) => l.alpha === 0)).toBe(true);
    pool.alpha = 0.5; // tween ghi thẳng thuộc tính
    expect(layers.every((l) => l.alpha === 0.5)).toBe(true);
    expect(pool.alpha).toBe(0.5);
    pool.setDepth(-9);
    expect([pool.depth, ...layers.map((l) => l.depth)].every((d) => d === -9)).toBe(true);
    expect(pool.scaleX).toBe(2);
  });

  it("destroy huỷ cả tilemap MỘT lần (không destroyLayer từng lớp) và sau đó mọi lệnh là vô hại", () => {
    const { layers, log, pool } = make();
    pool.step(view(1.5 * SIZE, 1.5 * SIZE));
    pool.destroy();
    pool.destroy();
    expect(log).toMatchObject({ tilemapDestroyed: 1, destroyLayer: 0 });
    expect(layers.every((l) => l.destroyed)).toBe(true);
    expect(() => {
      pool.step(view(0, 0));
      pool.putTileAt(1, 1, 1);
      pool.removeTileAt(1, 1);
    }).not.toThrow();
    expect(pool.getTileAt(1, 1)).toBeNull();
  });

  it("dữ liệu gốc không bị đổi bởi ghi của cảnh (bản riêng)", () => {
    const f = fakeScene();
    const d = data();
    const pool = new TilePoolLayer(f.scene, TS, d, W, H, { depth: 0 });
    pool.putTileAt(9, 1, 1);
    expect(d[1 * W + 1]).toBe(gid(1, 1));
  });
});
