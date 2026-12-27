// Bộ điều khiển ngoại hình theo lớp (mục 81, L2 / #1999): `bind` / `tick` / `unbind` trên cảnh GIẢ (textures + anims), PNG + bảng neo THẬT của mẫu L0.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import type { AvatarState } from "@tien-gioi/shared";
import { parseAnchors } from "./anchors";
import {
  AVATAR_PREWARM_PAGES,
  AvatarController,
  type AnimsApi,
  type AvatarControllerScene,
  type AvatarUser,
} from "./avatar-controller";
import { composeRowInto, rowFrameCount } from "./row-compose";
import type { CellPad, LayerImages, RawImage } from "./compose";
import { dyePaletteOf } from "./palettes";
import type { LookAssets } from "./row-cache";
import type { PageTexture } from "./row-surface";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
let base: Omit<LookAssets, "palettes">;
let cell: { w: number; h: number };
beforeAll(async () => {
  const surf = (await import(repo("client/scripts/avatar/surface.mjs"))) as {
    decodePNG: (b: Buffer) => RawImage;
  };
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
  base = { anchors: r.anchors, images };
  cell = { w: r.anchors.frame.w, h: r.anchors.frame.h };
});
const assetsFor = (k: string): LookAssets => {
  const pal = dyePaletteOf(
    { skin: 1, eyeColor: 1, hairColor: k.length % 12, dyeA: (k.charCodeAt(0) % 16) + 1, dyeB: 2 },
    { main: 1, sub: 2 },
  );
  return { ...base, palettes: Object.fromEntries(Object.keys(base.images).map((n) => [n, pal])) };
};

interface Anim {
  key: string;
  frames: { key: string; frame: string }[];
  frameRate: number;
  repeat: number;
}
function fakeScene() {
  const pages = new Map<string, { frames: Set<string>; refreshes: number }>();
  const anims = new Map<string, Anim>();
  const mkTex = (p: { frames: Set<string>; refreshes: number }): PageTexture => ({
    getContext: () => ({
      createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: () => undefined,
    }),
    add: (n) => void p.frames.add(n),
    remove: (n) => p.frames.delete(n),
    refresh: () => void p.refreshes++,
  });
  const texs = new Map<string, PageTexture>();
  const scene: AvatarControllerScene = {
    textures: {
      createCanvas: (k) => {
        const p = { frames: new Set<string>(), refreshes: 0 };
        pages.set(k, p);
        const t = mkTex(p);
        texs.set(k, t);
        return t;
      },
      get: (k) => texs.get(k)!,
      exists: (k) => pages.has(k),
      remove: (k) => void (pages.delete(k), texs.delete(k)),
    },
    anims: {
      exists: (k) => anims.has(k),
      create: (c: Parameters<AnimsApi["create"]>[0]) => void anims.set(c.key, c),
      remove: (k) => void anims.delete(k),
    },
  };
  return { scene, pages, anims };
}

function make(
  opts: {
    pageCells?: number;
    lines?: number;
    maxPages?: number;
    uploads?: number;
    gapMs?: number;
    clock?: () => number;
    ready?: Set<string>;
    maxRows?: number;
    /** Gọi mỗi lần cảnh TẠO một trang canvas (cho test đo thời gian tạo trang). */
    onCreateCanvas?: () => void;
    castRowsPerSec?: number;
    castNearPriority?: number;
    maxSeats?: number;
    trimEveryMs?: number;
    idleMs?: number;
    prewarmPages?: number;
  } = {},
) {
  const f = fakeScene();
  if (opts.onCreateCanvas) {
    const create = f.scene.textures.createCanvas.bind(f.scene.textures);
    f.scene.textures.createCanvas = (k, w, h) => {
      opts.onCreateCanvas!();
      return create(k, w, h);
    };
  }
  const ready = opts.ready ?? new Set(["A", "B", "C", "x|y|z"]);
  const ctl = new AvatarController({
    scene: f.scene,
    assets: (k) => (ready.has(k) ? assetsFor(k) : null),
    cell,
    pageW: cell.w * (opts.pageCells ?? 12),
    pageH: cell.h * (opts.lines ?? 2),
    maxPages: opts.maxPages ?? 2,
    budgetMs: 1000,
    maxRows: opts.maxRows ?? 100,
    maxUploadsPerFrame: opts.uploads,
    minUploadGapMs: opts.gapMs,
    clock: opts.clock,
    castRowsPerSec: opts.castRowsPerSec,
    castNearPriority: opts.castNearPriority,
    maxSeats: opts.maxSeats,
    trimEveryMs: opts.trimEveryMs,
    idleMs: opts.idleMs,
    prewarmPages: opts.prewarmPages,
  });
  return { ...f, ctl, ready };
}
const U = (): AvatarUser => ({});

describe("AvatarController: ô có lề (gói v2, #2987)", () => {
  it("`pad` đi hết đường từ controller xuống bộ ghép: hàng ghi lên trang == ghép trực tiếp với CÙNG lề, và khung đăng ký rộng đúng ô lớn", () => {
    const pad: CellPad = { x: 4, y: 3 };
    const big = { w: cell.w + 2 * pad.x, h: cell.h + 2 * pad.y };
    const f = fakeScene();
    const rows: Uint8ClampedArray[] = [];
    const create = f.scene.textures.createCanvas.bind(f.scene.textures);
    f.scene.textures.createCanvas = (k, w, h) => {
      const t = create(k, w, h);
      if (!t) return t;
      const get = t.getContext.bind(t);
      t.getContext = () => {
        const ctx = get();
        const put = ctx.putImageData.bind(ctx);
        ctx.putImageData = (im, x, y) => {
          if (im.data.length > 4) rows.push(new Uint8ClampedArray(im.data));
          put(im, x, y);
        };
        return ctx;
      };
      return t;
    };
    const ctl = new AvatarController({
      scene: f.scene,
      assets: (k) => assetsFor(k),
      cell: big,
      pad,
      pageW: big.w * 12,
      pageH: big.h * 2,
      maxPages: 1,
      budgetMs: 1000,
      maxRows: 100,
    });
    const u = U();
    ctl.bind(u, "A", "walk", "right", 0);
    ctl.tick(0);
    expect(rows).toHaveLength(1);
    const n = rowFrameCount(base.anchors, "right", "walk");
    const direct = {
      w: n * big.w,
      h: big.h,
      data: new Uint8ClampedArray(n * big.w * big.h * 4),
    };
    expect(
      composeRowInto(
        direct,
        0,
        0,
        base.anchors,
        base.images,
        assetsFor("A").palettes,
        "right",
        "walk",
        pad,
      ),
    ).toBe(n);
    expect(
      Buffer.from(rows[0]!.subarray(0, direct.data.length)).equals(Buffer.from(direct.data)),
    ).toBe(true);
    // khác bản không lề: lề thật sự có tác dụng
    const flat = { ...direct, data: new Uint8ClampedArray(direct.data.length) };
    composeRowInto(flat, 0, 0, base.anchors, base.images, assetsFor("A").palettes, "right", "walk");
    expect(Buffer.from(flat.data).equals(Buffer.from(direct.data))).toBe(false);
  });
});

describe("AvatarController: luồng bind -> tick -> sẵn sàng", () => {
  it("chưa ghép: bind trả null (cảnh vẽ bản dựng sẵn); sau tick: hoạt ảnh được đăng ký đúng khung / tốc độ / lặp và bind trả khoá", () => {
    const { ctl, anims, pages } = make();
    const u = U();
    expect(ctl.bind(u, "A", "walk", "down", 0)).toBeNull();
    ctl.tick(0);
    const got = ctl.bind(u, "A", "walk", "down", 1)!;
    expect(got).toEqual({ key: ctl.animKeyOf("A|walk-down"), flip: false });
    const a = anims.get(got.key)!;
    expect(a.frames.map((x) => x.frame)).toEqual([0, 1, 2, 3, 4, 5].map((i) => `A|walk-down#${i}`));
    expect(new Set(a.frames.map((x) => x.key)).size).toBe(1);
    expect(pages.has(a.frames[0]!.key)).toBe(true);
    expect([a.frameRate, a.repeat]).toEqual([10, -1]); // walk: 10 fps, lặp
    expect(pages.get(a.frames[0]!.key)!.refreshes).toBe(1);
  });

  it("slash phát một lần (repeat 0, 20 fps); lookKey chứa dấu `|` vẫn tra đúng trạng thái", () => {
    const { ctl, anims } = make();
    const u = U();
    ctl.bind(u, "x|y|z", "slash", "up", 0);
    ctl.tick(0);
    const got = ctl.bind(u, "x|y|z", "slash", "up", 1)!;
    expect(got.key).toBe(ctl.animKeyOf("x|y|z|slash-up"));
    const a = anims.get(got.key)!;
    expect([a.frames.length, a.frameRate, a.repeat]).toEqual([5, 20, 0]);
  });

  it("hướng trái = hàng `right` + flip; trái và phải dùng CHUNG một hàng (ghép một lần)", () => {
    const { ctl, anims } = make();
    const r = U();
    const l = U();
    ctl.bind(r, "A", "walk", "right", 0);
    ctl.bind(l, "A", "walk", "left", 0);
    ctl.tick(0);
    const gr = ctl.bind(r, "A", "walk", "right", 1)!;
    const gl = ctl.bind(l, "A", "walk", "left", 1)!;
    expect(gr.key).toBe(gl.key);
    expect([gr.flip, gl.flip]).toEqual([false, true]);
    expect(ctl.cache.status("A|walk-right")).toBe("ready");
    expect(ctl.cache.status("A|walk-left")).toBe("none");
    expect([...anims.keys()]).toEqual([gr.key]);
  });

  it("trạng thái không có trong bảng (`fly` chưa vẽ; gói đã đủ 12 trạng thái từ #2002) và trạng thái lạ: luôn null, không tạo hoạt ảnh, không ném lỗi", () => {
    const { ctl, anims } = make();
    const u = U();
    for (const st of ["fly"] as unknown as AvatarState[]) {
      expect(ctl.bind(u, "A", st, "down", 0)).toBeNull();
      ctl.tick(0);
      expect(ctl.bind(u, "A", st, "down", 1), st).toBeNull();
    }
    expect(() => ctl.bind(u, "A", "constructor" as AvatarState, "down", 2)).not.toThrow();
    expect(ctl.bind(u, "A", "constructor" as AvatarState, "down", 2)).toBeNull();
    expect(u.want).toBeUndefined();
    expect(anims.size).toBe(0);
  });

  it("lớp chưa tải xong: null; có assets rồi thì ghép ở lượt sau", () => {
    const ready = new Set<string>();
    const { ctl } = make({ ready });
    const u = U();
    ctl.bind(u, "A", "idle", "down", 0);
    ctl.tick(0);
    expect(ctl.bind(u, "A", "idle", "down", 1)).toBeNull();
    ready.add("A");
    ctl.tick(2);
    expect(ctl.bind(u, "A", "idle", "down", 3)).not.toBeNull();
  });
});

describe("AvatarController: tải lên GPU, đổi hàng, thu hồi", () => {
  /**
   * Mỗi trang vừa HAI hàng walk (12 ô, một dòng). Khung 0: A tạo trang 0 (đắt nên khung dừng); khung 1: B vào trang 0 rồi C tạo trang 1: hai trang bẩn trong CÙNG một khung.
   */
  const split = (uploads?: number) => make({ pageCells: 12, lines: 1, maxPages: 2, uploads });
  const three = () => ["A", "B", "C"].map((k) => ({ k, u: U() }));

  it("mỗi khung tải tối đa N trang: hàng ở trang chưa tải CHƯA được trả cho cảnh (không nháy hình cũ), khung sau mới tới", () => {
    const { ctl, pages } = split(1);
    const [a, b, c] = three();
    for (const x of [a!, b!, c!]) ctl.bind(x.u, x.k, "walk", "down", 0);
    ctl.tick(0); // A tạo trang 0 (khung dừng), trang 0 tải
    expect(ctl.bind(a!.u, "A", "walk", "down", 1)).not.toBeNull();
    ctl.tick(1); // B (trang 0) + C (tạo trang 1): hai trang bẩn, chỉ tải MỘT
    const visible = [b!, c!].filter((x) => ctl.bind(x.u, x.k, "walk", "down", 2) !== null);
    expect(visible).toHaveLength(1); // hàng ở trang chưa tải chưa được trả
    expect([...pages.values()].reduce((n, p) => n + p.refreshes, 0)).toBe(2); // trang 0 (khung 0) + MỘT trang (khung 1)
    ctl.tick(2);
    for (const x of [b!, c!]) expect(ctl.bind(x.u, x.k, "walk", "down", 3), x.k).not.toBeNull();
  });

  it("uploads = 2: cả hai trang bẩn tải trong MỘT khung", () => {
    const { ctl } = split(2);
    const [a, b, c] = three();
    for (const x of [a!, b!, c!]) ctl.bind(x.u, x.k, "walk", "down", 0);
    ctl.tick(0);
    ctl.tick(1); // B (trang 0) + C (tạo trang 1): hai trang bẩn, tải cả hai
    for (const x of [a!, b!, c!]) expect(ctl.bind(x.u, x.k, "walk", "down", 2), x.k).not.toBeNull();
  });

  it("đổi trạng thái / hướng: thả hàng cũ, xin hàng mới; hai người cùng hàng chia sẻ tham chiếu; unbind thả hết", () => {
    const { ctl } = make();
    const u = U();
    const v = U();
    ctl.bind(u, "A", "walk", "down", 0);
    ctl.bind(v, "A", "walk", "down", 0);
    ctl.tick(0);
    const refs = (k: string) =>
      (ctl as unknown as { atlas: { refsOf(k: string): number } }).atlas.refsOf(k);
    expect(refs("A|walk-down")).toBe(1); // hai người dùng chung MỘT hàng = một lần ghim
    ctl.bind(u, "A", "idle", "down", 1); // u đổi trạng thái; v vẫn dùng hàng walk
    expect(refs("A|walk-down")).toBe(1);
    ctl.bind(u, "A", "idle", "right", 1); // đổi hướng
    ctl.tick(1);
    expect(ctl.bind(u, "A", "idle", "right", 2)!.key).toBe(ctl.animKeyOf("A|idle-right"));
    ctl.unbind(u);
    expect(refs("A|idle-right")).toBe(0);
    expect(refs("A|walk-down")).toBe(1); // v còn giữ
    ctl.unbind(v);
    ctl.unbind(v); // thừa: không âm
    expect(refs("A|walk-down")).toBe(0);
    expect(refs("A|idle-right")).toBe(0);
    expect(u.want).toBeUndefined();
  });

  it("hết chỗ: hàng không ai dùng bị đẩy ra thì hoạt ảnh + khung bị gỡ; ai xin lại phải ghép lại (null cho tới khi xong)", () => {
    const { ctl, anims, pages } = make({ pageCells: 6, lines: 1, maxPages: 1 });
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    expect(ctl.bind(a, "A", "walk", "down", 1)).not.toBeNull();
    ctl.unbind(a);
    ctl.bind(b, "B", "walk", "down", 2);
    ctl.tick(2 + 300); // quá ROW_RETRY_MS: xin chỗ -> đẩy A
    expect(anims.has(ctl.animKeyOf("A|walk-down"))).toBe(false);
    expect([...pages.values()][0]!.frames.has("A|walk-down#0")).toBe(false);
    expect(ctl.bind(b, "B", "walk", "down", 303)).not.toBeNull();
    expect(ctl.bind(a, "A", "walk", "down", 304)).toBeNull(); // A phải ghép lại
  });

  it("MẶC ĐỊNH tải lên tối đa MỘT trang mỗi khung (không truyền maxUploadsPerFrame)", () => {
    const { ctl } = split(undefined);
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0, 5);
    ctl.bind(b, "B", "walk", "down", 0, 1);
    ctl.tick(0);
    expect(ctl.bind(a, "A", "walk", "down", 1)).not.toBeNull();
    expect(ctl.bind(b, "B", "walk", "down", 1)).toBeNull();
  });

  /** Chặn tải lên GPU (giả "trang kia đang chờ") để soi mốc "đã thấy được" của hàng ghép LẠI. */
  const setUploads = (ctl: AvatarController, n: number) => {
    (ctl as unknown as { o: { maxUploadsPerFrame: number } }).o.maxUploadsPerFrame = n;
  };

  it("hàng bị đẩy ra rồi ghép LẠI KHÔNG được coi là đã thấy được cho tới khi trang của nó tải lên (không trả hình cũ / trống)", () => {
    const { ctl } = make({ pageCells: 6, lines: 1, maxPages: 1 });
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    expect(ctl.bind(a, "A", "walk", "down", 1)).not.toBeNull();
    ctl.unbind(a);
    ctl.bind(b, "B", "walk", "down", 2);
    ctl.tick(400); // đẩy A, ghép B, tải B
    ctl.unbind(b);
    setUploads(ctl, 0);
    ctl.bind(a, "A", "walk", "down", 401);
    ctl.tick(800); // đẩy B, ghép lại A ở CÙNG chỗ nhưng trang chưa được phép tải
    expect(ctl.bind(a, "A", "walk", "down", 801)).toBeNull();
    setUploads(ctl, 1);
    ctl.tick(802);
    expect(ctl.bind(a, "A", "walk", "down", 803)).not.toBeNull();
  });

  it("hàng đã ghép nhưng CHƯA kịp tải lên mà bị đẩy ra thì bị quên hẳn (không rò trong danh sách chờ tải)", () => {
    const { ctl } = make({ pageCells: 6, lines: 1, maxPages: 1, uploads: 0 });
    const waiting = () => (ctl as unknown as { waiting: Set<string> }).waiting;
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    expect([...waiting()]).toEqual(["A|walk-down"]);
    ctl.unbind(a);
    ctl.bind(b, "B", "walk", "down", 1);
    ctl.tick(400); // đẩy A
    expect([...waiting()]).toEqual(["B|walk-down"]);
  });

  it("sau reset() hàng ghép lại cũng phải chờ tải lên mới được trả", () => {
    const { ctl } = make();
    const u = U();
    ctl.bind(u, "A", "walk", "down", 0);
    ctl.tick(0);
    expect(ctl.bind(u, "A", "walk", "down", 1)).not.toBeNull();
    ctl.reset();
    setUploads(ctl, 0);
    ctl.bind(u, "A", "walk", "down", 2);
    ctl.tick(2);
    expect(ctl.bind(u, "A", "walk", "down", 3)).toBeNull();
    setUploads(ctl, 1);
    ctl.tick(4);
    expect(ctl.bind(u, "A", "walk", "down", 5)).not.toBeNull();
  });

  it("trim định kỳ: hàng hết dùng quá idleMs bị gỡ, trang trống bị huỷ; hàng đang dùng còn nguyên", () => {
    const f = fakeScene();
    const ctl = new AvatarController({
      scene: f.scene,
      assets: (k) => assetsFor(k),
      cell,
      pageW: cell.w * 12,
      pageH: cell.h * 2,
      maxPages: 2,
      budgetMs: 1000,
      maxRows: 100,
      idleMs: 1000,
      trimEveryMs: 500,
      prewarmPages: 0, // ca này kiểm việc HUỶ trang trống; trang đầu được giữ sẵn có ca riêng (#2594)
    });
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.bind(b, "B", "idle", "down", 0);
    ctl.tick(0);
    ctl.tick(0);
    ctl.unbind(a);
    ctl.tick(2000); // trim: A quá 1000 ms không ai dùng
    expect(f.anims.has(ctl.animKeyOf("A|walk-down"))).toBe(false);
    expect(f.anims.has(ctl.animKeyOf("B|idle-down"))).toBe(true);
    ctl.unbind(b);
    ctl.tick(4000);
    expect(f.pages.size).toBe(0);
    expect(f.anims.size).toBe(0);
  });

  it("reset (mất ngữ cảnh GPU): gỡ hết hoạt ảnh + trang, người đang bind xếp hàng ghép lại và có hình trở lại sau tick", () => {
    const { ctl, anims, pages } = make();
    const u = U();
    ctl.bind(u, "A", "walk", "down", 0);
    ctl.tick(0);
    expect(ctl.bind(u, "A", "walk", "down", 1)).not.toBeNull();
    ctl.reset();
    expect(anims.size).toBe(0);
    expect(pages.size).toBe(0);
    expect(ctl.bind(u, "A", "walk", "down", 2)).toBeNull();
    ctl.tick(2);
    expect(ctl.bind(u, "A", "walk", "down", 3)).not.toBeNull();
    ctl.destroy();
    expect(anims.size).toBe(0);
    expect(pages.size).toBe(0);
  });
});

describe("AvatarController: giãn cách giữa hai lần tải trang (minUploadGapMs)", () => {
  /** Hai ngoại hình khác nhau cùng một trang: hàng A ghép ở khung 0, hàng B ở khung 10. */
  const setup = (gapMs?: number) => {
    const m = make({ gapMs });
    const ua = U();
    const ub = U();
    expect(m.ctl.bind(ua, "A", "walk", "down", 0)).toBeNull();
    m.ctl.tick(0);
    expect(m.ctl.bind(ub, "B", "walk", "down", 5)).toBeNull();
    return { ...m, ua, ub };
  };

  it("mặc định (0): khung nào có trang bẩn cũng tải ngay (hành vi cũ)", () => {
    const { ctl, pages, ub } = setup();
    ctl.tick(10);
    expect(ctl.bind(ub, "B", "walk", "down", 11)).not.toBeNull();
    expect([...pages.values()][0]!.refreshes).toBe(2);
  });

  it("gap 100 ms: lần tải đầu NGAY (chưa tải gì từ trước); hàng ghép sau đó phải chờ đủ 100 ms mới tải và mới được trả; tới hạn thì hiện, không bị bỏ đói", () => {
    const { ctl, pages, ua, ub } = setup(100);
    expect(ctl.bind(ua, "A", "walk", "down", 1)).not.toBeNull(); // tải ngay ở khung 0
    ctl.tick(10); // ghép B, chưa tới hạn tải
    expect(ctl.bind(ub, "B", "walk", "down", 11)).toBeNull();
    ctl.tick(99);
    expect(ctl.bind(ub, "B", "walk", "down", 99)).toBeNull();
    expect([...pages.values()][0]!.refreshes).toBe(1);
    ctl.tick(100);
    expect(ctl.bind(ub, "B", "walk", "down", 101)).not.toBeNull();
    expect([...pages.values()][0]!.refreshes).toBe(2);
  });

  it("khung KHÔNG có gì để tải không làm trễ lần tải sau (chỉ lần tải thật mới tính mốc)", () => {
    const m = make({ gapMs: 100 });
    m.ctl.tick(0); // không có hàng nào
    m.ctl.tick(50);
    const u = U();
    m.ctl.bind(u, "A", "walk", "down", 60);
    m.ctl.tick(60); // ghép + tải NGAY dù mới 60 ms từ khung đầu
    expect(m.ctl.bind(u, "A", "walk", "down", 61)).not.toBeNull();
  });

  it("nhiều hàng ghép liên tiếp mỗi khung (đông người vào cùng lúc) gộp thành VÀI lần tải, và hàng cuối vẫn hiện sau tối đa một gap kể từ lần ghép cuối", () => {
    const { ctl, pages } = make({ gapMs: 100, pageCells: 12, lines: 4, maxPages: 1 });
    const users = Array.from({ length: 8 }, () => U());
    const looks = ["A", "B", "C", "x|y|z", "A", "B", "C", "x|y|z"];
    const dirs = ["down", "up", "right", "down", "up", "right", "down", "up"] as const;
    // một người mới xin hàng MỖI khung 16 ms (mỗi khung ghép đúng một hàng): không có gap thì 8 lần tải
    let t = 0;
    for (let i = 0; i < 8; i++) {
      ctl.bind(users[i]!, looks[i]!, "walk", dirs[i]!, t);
      ctl.tick(t);
      t += 16;
    }
    const uploadsDuringBurst = [...pages.values()][0]!.refreshes;
    expect(uploadsDuringBurst).toBeLessThanOrEqual(2);
    ctl.tick(t + 100); // sau một gap kể từ lần ghép cuối
    users.forEach((u, i) =>
      expect(ctl.bind(u, looks[i]!, "walk", dirs[i]!, t + 101), `người ${i}`).not.toBeNull(),
    );
  });

  it("reset() xoá mốc tải: ghép lại xong được tải ngay, không chờ gap cũ", () => {
    const { ctl, ua } = setup(1000);
    ctl.tick(1);
    ctl.reset();
    expect(ctl.bind(ua, "A", "walk", "down", 2)).toBeNull();
    ctl.tick(2);
    expect(ctl.bind(ua, "A", "walk", "down", 3)).not.toBeNull();
  });
});

describe("AvatarController.stats: số đo cho perf:mobile / lớp phủ ?perf=1 (#2004 L7)", () => {
  it("ban đầu mọi số bằng 0, trần trang = maxPages truyền vào", () => {
    const { ctl } = make({ maxPages: 3 });
    expect(ctl.stats()).toEqual({
      rowsReady: 0,
      rowsWaiting: 0,
      rowsPending: 0,
      pages: 0,
      pageCap: 3,
      composed: 0,
      uploads: 0,
      evicted: 0,
      composeMs: 0,
      composeMaxMs: 0,
      composeP95Ms: 0,
      pagesCreated: 0,
      pageCreateMaxMs: 0,
      uploadsMaxPerTick: 0,
      rowsHeld: 0,
      holdTimeouts: 0,
      seated: 0,
      seatCap: 0, // không truyền maxSeats = không giới hạn
      seatSwaps: 0,
      castDenied: 0,
      castGranted: 0,
    });
  });

  it("bind xin hàng -> `rowsPending`; tick ghép + tải trang -> `composed`, `uploads`, `rowsReady`, `pages`; khung không có trang bẩn KHÔNG tăng `uploads`", () => {
    const { ctl } = make();
    const u = U();
    ctl.bind(u, "A", "walk", "down", 0);
    expect(ctl.stats()).toMatchObject({ rowsPending: 1, composed: 0, uploads: 0, rowsReady: 0 });
    ctl.tick(0);
    expect(ctl.stats()).toMatchObject({
      rowsPending: 0,
      rowsWaiting: 0,
      rowsReady: 1,
      pages: 1,
      composed: 1,
      uploads: 1,
    });
    ctl.tick(50);
    ctl.tick(100);
    expect(ctl.stats().uploads).toBe(1); // không có hàng mới: không trang nào bẩn
    expect(ctl.stats().composed).toBe(1);
  });

  it("MỖI lần tải trang tính một: hai hàng ghép ở HAI khung cách nhau -> uploads = 2, composed = 2", () => {
    const { ctl } = make();
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    ctl.bind(b, "B", "walk", "down", 10);
    ctl.tick(10);
    expect(ctl.stats()).toMatchObject({ composed: 2, uploads: 2, rowsReady: 2 });
  });

  it("hàng bị đẩy ra vì hết chỗ -> `evicted` tăng, `rowsReady` giảm", () => {
    const { ctl } = make({ pageCells: 6, lines: 1, maxPages: 1 });
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    ctl.unbind(a);
    ctl.bind(b, "B", "walk", "down", 2);
    ctl.tick(2 + 300);
    expect(ctl.stats().evicted).toBe(1);
    expect(ctl.stats().rowsReady).toBe(1); // chỉ còn B
  });

  it("`composeMs` cộng thời gian ghép theo đồng hồ tiêm vào (đồng hồ đứng yên -> 0; mỗi lần đọc nhích -> > 0 và chỉ tăng)", () => {
    const still = make({ clock: () => 5 });
    still.ctl.bind(U(), "A", "walk", "down", 0);
    still.ctl.tick(0);
    expect(still.ctl.stats().composeMs).toBe(0);
    let t = 0;
    const moving = make({ clock: () => (t += 2) });
    moving.ctl.bind(U(), "A", "walk", "down", 0);
    moving.ctl.tick(0);
    const first = moving.ctl.stats().composeMs;
    expect(first).toBeGreaterThan(0);
    moving.ctl.tick(50);
    expect(moving.ctl.stats().composeMs).toBeGreaterThanOrEqual(first);
  });

  it("stats() không đổi hành vi: gọi nhiều lần giữa các khung vẫn cho cùng kết quả bind / tick", () => {
    const { ctl } = make();
    const u = U();
    ctl.bind(u, "A", "walk", "down", 0);
    ctl.stats();
    ctl.tick(0);
    ctl.stats();
    expect(ctl.bind(u, "A", "walk", "down", 1)).not.toBeNull();
  });

  it("`composeMaxMs` là khung ghép LÂU NHẤT (KHÔNG phải khung cuối, không phải tổng) và `composeMs` là tổng; mỗi khung tốn đúng 2 x chi phí một lần đọc đồng hồ (đồng hồ giả nhích `cost` mỗi lần đọc)", () => {
    let t = 0;
    let cost = 1;
    const { ctl } = make({ clock: () => (t += cost) });
    // khung không có hàng chờ: tick đọc đồng hồ đúng hai lần sau lần đầu -> tốn 2 x cost
    for (const c of [1, 5, 2]) {
      cost = c;
      ctl.tick(0);
    }
    const s = ctl.stats();
    expect(s.composeMaxMs).toBe(10); // khung giữa (cost 5), không phải khung cuối (4)
    expect(s.composeMs).toBe(16); // 2 + 10 + 4
  });

  it("`uploadsMaxPerTick` là số trang tải nhiều nhất trong MỘT khung (mặc định tối đa 1, dù nhiều trang bẩn)", () => {
    const { ctl } = make();
    const users = [U(), U(), U()];
    users.forEach((u, k) => ctl.bind(u, ["A", "B", "C"][k]!, "walk", "down", k));
    for (let f = 0; f < 6; f++) ctl.tick(f * 400);
    expect(ctl.stats().uploadsMaxPerTick).toBe(1);
  });

  it("`composeP95Ms` là p95 các khung CÓ ghép hàng: một khung ngoại lai kéo `composeMaxMs` lên nhưng KHÔNG kéo p95 (nit của A: MAX nhạy với GC / máy chung); chưa khung nào ghép thì 0", () => {
    let t = 0;
    let cost = 1;
    const keys = Array.from({ length: 20 }, (_, i) => `L${i}`);
    const { ctl } = make({
      clock: () => (t += cost),
      ready: new Set(keys),
      pageCells: 60,
      lines: 2,
      maxPages: 1,
      maxRows: 1, // MỘT hàng mỗi khung: mỗi khung một mẫu
    });
    expect(ctl.stats().composeP95Ms).toBe(0);
    ctl.tick(0); // khung KHÔNG ghép: không vào mẫu
    expect(ctl.stats().composeP95Ms).toBe(0);
    const users = keys.map(() => U());
    users.forEach((u, k) => ctl.bind(u, keys[k]!, "walk", "down", k));
    for (let f = 0; f < 20; f++) {
      cost = f === 18 ? 50 : 1; // một khung ngoại lai (spent 150) ĐÚNG ở vị trí hạng-19 chưa sắp xếp, 19 khung còn lại spent 3
      ctl.tick(f * 400);
    }
    const s = ctl.stats();
    expect(s.composed).toBe(20);
    expect(s.composeMaxMs).toBe(150);
    // khung 0 tạo trang (5 lần đọc đồng hồ, trừ 1 bước tạo trang = 4), 18 khung thường 3: hạng 19 / 20 là 4; ngoại lai 150 (hạng 20) không vào p95
    expect(s.composeP95Ms).toBe(4);
    expect(s.pagesCreated).toBe(1);
  });

  it("tạo trang là việc đắt riêng: `composeP95Ms` KHÔNG kể thời gian tạo trang, `composeMaxMs` có kể, `pagesCreated` / `pageCreateMaxMs` ghi riêng (#2136)", () => {
    let t = 0;
    const { ctl } = make({
      clock: () => (t += 1),
      onCreateCanvas: () => void (t += 100), // tạo trang tốn thêm 100 ms
      maxRows: 1,
      pageCells: 12,
      lines: 1,
      maxPages: 3,
    });
    const users = ["A", "B", "C"].map(() => U());
    users.forEach((u, k) => ctl.bind(u, ["A", "B", "C"][k]!, "walk", "down", k));
    for (let f = 0; f < 3; f++) ctl.tick(f * 400); // A: tạo trang 0; B: trang 0 (không tạo); C: tạo trang 1
    const s = ctl.stats();
    expect(s.pagesCreated).toBe(2);
    expect(s.pageCreateMaxMs).toBeGreaterThanOrEqual(100);
    expect(s.composeMaxMs).toBeGreaterThanOrEqual(100); // MAX có kể tạo trang
    expect(s.composeP95Ms).toBeLessThan(10); // p95 thì không: chỉ còn chi phí ghép thường (vài bước đồng hồ)
  });

  it("vòng đệm đúng 256 (không phải 128): 20 khung chậm ở chỉ số 100-119 của 300 nằm trong 256 gần nhất (7,8 % > 5 %) nhưng NGOÀI 128 gần nhất -> p95 phải thấy chúng (nit của A ở #2139)", () => {
    let t = 0;
    let cost = 1;
    const keys = Array.from({ length: 300 }, (_, i) => `L${i}`);
    const { ctl } = make({
      clock: () => (t += cost),
      ready: new Set(keys),
      pageCells: 300,
      lines: 8,
      maxPages: 1,
      maxRows: 1,
    });
    const users = keys.map(() => U());
    users.forEach((u, k) => ctl.bind(u, keys[k]!, "walk", "down", k));
    for (let f = 0; f < 300; f++) {
      cost = f >= 100 && f < 120 ? 50 : 1; // 20 khung chậm (spent 150)
      ctl.tick(f * 400);
    }
    expect(ctl.stats().composed).toBe(300);
    expect(ctl.stats().composeP95Ms).toBe(150); // 128 gần nhất (khung 172..299) không có khung chậm nào: vòng đệm 128 cho 3
  });

  it("`composeP95Ms` chỉ nhớ 256 khung ghép gần nhất (vòng đệm): khung ngoại lai cũ rơi khỏi cửa sổ thì p95 hạ về mức thường", () => {
    let t = 0;
    let cost = 1;
    const keys = Array.from({ length: 300 }, (_, i) => `L${i}`);
    const { ctl } = make({
      clock: () => (t += cost),
      ready: new Set(keys),
      pageCells: 300,
      lines: 8,
      maxPages: 1,
      maxRows: 1,
    });
    const users = keys.map(() => U());
    users.forEach((u, k) => ctl.bind(u, keys[k]!, "walk", "down", k));
    for (let f = 0; f < 300; f++) {
      cost = f < 20 ? 50 : 1; // 20 khung chậm đầu tiên (spent 150)
      ctl.tick(f * 400);
    }
    expect(ctl.stats().composed).toBe(300);
    // còn 256 khung gần nhất = khung 44..299, tất cả spent 3 (khung 0 tạo trang và khung chậm đầu đã rơi khỏi vòng đệm)
    expect(ctl.stats().composeP95Ms).toBe(3);
    expect(ctl.stats().composeMaxMs).toBe(250); // MAX nhớ từ lúc dựng: khung 0 (tạo trang) 5 lần đọc x 50 ms
  });
});

describe("AvatarController: hàng ĐANG HIỆN không bị gỡ dưới chân cảnh (#2134)", () => {
  /** Trang 12 ô chứa đúng HAI hàng walk (6 ô mỗi hàng). */
  const tight = () => make({ pageCells: 12, lines: 1, maxPages: 1 });

  it("người đổi hướng, hàng mới chưa ghép được vì trang đầy: hàng CŨ đang hiện KHÔNG bị gỡ (hoạt ảnh + khung còn nguyên), không phải hàng ai đó nhường chỗ", () => {
    const { ctl, anims, pages } = tight();
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    expect(ctl.bind(a, "A", "walk", "down", 1)).not.toBeNull(); // a ĐANG HIỆN hàng A|walk-down
    ctl.bind(b, "B", "walk", "down", 2);
    ctl.tick(2); // trang đầy: A|walk-down (a) + B|walk-down (b)
    expect(ctl.bind(a, "A", "walk", "right", 3)).toBeNull(); // hàng mới chưa có chỗ / chưa ghép: cảnh GIỮ hoạt ảnh cũ
    ctl.tick(3 + 300); // quá ROW_RETRY_MS: xin chỗ; mã cũ đẩy A|walk-down (không ai giữ nữa) ra
    const old = ctl.animKeyOf("A|walk-down");
    expect(anims.has(old), "hoạt ảnh của hàng đang hiện phải còn").toBe(true);
    expect(
      [...pages.values()][0]!.frames.has("A|walk-down#0"),
      "khung của hàng đang hiện phải còn",
    ).toBe(true);
    expect(ctl.stats().evicted).toBe(0);
  });

  it("hàng mới sẵn sàng (có chỗ): bind trả hàng mới và thả hàng cũ; sau đó hàng cũ MỚI được phép bị đẩy ra", () => {
    const { ctl, anims } = make({ pageCells: 18, lines: 1, maxPages: 1 }); // 3 hàng
    const a = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    expect(ctl.bind(a, "A", "walk", "down", 1)).not.toBeNull();
    expect(ctl.bind(a, "A", "walk", "right", 2)).toBeNull();
    ctl.tick(2);
    const got = ctl.bind(a, "A", "walk", "right", 3);
    expect(got).toEqual({ key: ctl.animKeyOf("A|walk-right"), flip: false });
    expect(a.shown).toBe(a.want); // đã chuyển sang hàng mới
    // ép hết chỗ: hai người khác xin hàng mới -> hàng walk-down của a (không ai giữ nữa) bị đẩy ra
    const b = U();
    const c = U();
    ctl.bind(b, "B", "walk", "down", 4);
    ctl.bind(c, "C", "walk", "down", 5);
    ctl.tick(4 + 300);
    ctl.tick(4 + 600);
    expect(anims.has(ctl.animKeyOf("A|walk-down"))).toBe(false);
    expect(anims.has(ctl.animKeyOf("A|walk-right"))).toBe(true); // hàng a đang hiện thì còn
  });

  it("chờ hàng mới quá `holdMs` mà vẫn chưa có: thả hàng cũ và báo (a.shown = undefined) để cảnh rơi về bản dựng sẵn; không kẹt mãi khi trang đầy toàn hàng đang hiện", () => {
    const { ctl } = tight();
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    ctl.bind(a, "A", "walk", "down", 1);
    ctl.bind(b, "B", "walk", "down", 2);
    ctl.tick(2);
    ctl.bind(b, "B", "walk", "down", 3);
    expect(ctl.bind(a, "A", "walk", "right", 10)).toBeNull();
    expect(a.shown).toBeDefined();
    expect(ctl.bind(a, "A", "walk", "right", 10 + 1000)).toBeNull();
    expect(a.shown).toBeDefined(); // chưa quá hạn
    expect(ctl.bind(a, "A", "walk", "right", 10 + 2000)).toBeNull();
    expect(a.shown).toBeUndefined(); // quá hạn: thả hàng cũ, cảnh phải về bản dựng sẵn
  });

  it("`rowsHeld` đếm người đang giữ hàng cũ (hàng mới chưa sẵn sàng) và về 0 khi hàng mới được trả / quá `holdMs` / unbind; `holdTimeouts` đếm lần quá hạn (#2135 nit của A: ghi số hàng giữ)", () => {
    const { ctl } = tight();
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    ctl.bind(a, "A", "walk", "down", 1);
    ctl.bind(b, "B", "walk", "down", 2);
    ctl.tick(2);
    ctl.bind(b, "B", "walk", "down", 3);
    expect(ctl.stats().rowsHeld).toBe(0); // chưa ai đổi hàng
    ctl.bind(a, "A", "walk", "right", 10); // trang đầy: a giữ hàng cũ
    expect(ctl.stats().rowsHeld).toBe(1);
    ctl.bind(a, "A", "walk", "up", 20); // đổi tiếp (waitSince đặt lại) vẫn MỘT người giữ, không đếm đôi
    expect(ctl.stats().rowsHeld).toBe(1);
    expect(ctl.stats().holdTimeouts).toBe(0);
    ctl.bind(a, "A", "walk", "up", 20 + 2000); // quá hạn: thả hàng giữ
    expect(ctl.stats()).toMatchObject({ rowsHeld: 0, holdTimeouts: 1 });
    const c = U();
    ctl.bind(c, "C", "walk", "down", 3000);
    ctl.bind(c, "C", "walk", "right", 3001);
    expect(ctl.stats().rowsHeld).toBe(0); // c chưa từng được hàng nào hiện: không có gì để giữ
    ctl.unbind(a);
    ctl.unbind(b);
    expect(ctl.stats().rowsHeld).toBe(0);
  });

  it("`rowsHeld` về 0 khi hàng mới sẵn sàng và unbind giữa lúc đang giữ cũng gỡ khỏi bộ đếm", () => {
    const { ctl } = make({ pageCells: 18, lines: 1, maxPages: 1 });
    const a = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    ctl.bind(a, "A", "walk", "down", 1);
    expect(ctl.bind(a, "A", "walk", "right", 2)).toBeNull();
    expect(ctl.stats().rowsHeld).toBe(1);
    ctl.tick(2);
    expect(ctl.bind(a, "A", "walk", "right", 3)).not.toBeNull();
    expect(ctl.stats().rowsHeld).toBe(0);
    ctl.bind(a, "A", "walk", "up", 4); // lại giữ
    expect(ctl.stats().rowsHeld).toBe(1);
    ctl.unbind(a);
    expect(ctl.stats().rowsHeld).toBe(0);
  });

  it("unbind thả CẢ hàng đang hiện lẫn hàng đang chờ (không rò tham chiếu): sau đó hai hàng đó bị đẩy ra được", () => {
    const { ctl, anims } = tight();
    const a = U();
    const b = U();
    ctl.bind(a, "A", "walk", "down", 0);
    ctl.tick(0);
    ctl.bind(a, "A", "walk", "down", 1);
    ctl.bind(b, "B", "walk", "down", 2);
    ctl.tick(2);
    ctl.bind(a, "A", "walk", "right", 3); // hàng cũ đang hiện + hàng mới đang chờ
    ctl.unbind(a);
    expect(a.want).toBeUndefined();
    expect(a.shown).toBeUndefined();
    const c = U();
    ctl.bind(c, "C", "walk", "down", 4);
    ctl.tick(4 + 300);
    expect(anims.has(ctl.animKeyOf("A|walk-down"))).toBe(false); // không ai giữ: nhường chỗ cho C
    expect(ctl.bind(c, "C", "walk", "down", 5 + 300)).not.toBeNull();
  });
});

describe("AvatarController.castAllowed: hàng niệm chiêu của người ở xa có phiếu + chỗ (#2458)", () => {
  /** Người đã có chỗ ngồi (bind một hàng thường trước: cùng đường đi thật của cảnh). */
  const seat = (ctl: AvatarController, look = "A", prio = -300): AvatarUser => {
    const u = U();
    ctl.bind(u, look, "idle", "down", 0, prio);
    return u;
  };

  it("không phải trạng thái niệm chiêu, hoặc không giới hạn (mặc định / vô hạn): luôn true và không đếm gì", () => {
    const a = make();
    const u = seat(a.ctl);
    expect(a.ctl.castAllowed(u, "A", "walk", "down", 0, -300)).toBe(true);
    expect(a.ctl.castAllowed(u, "A", "cast_thrust", "down", 0, -300)).toBe(true); // không đặt castRowsPerSec
    const inf = make({ castRowsPerSec: Number.POSITIVE_INFINITY });
    const v = seat(inf.ctl);
    for (const s of ["cast_thrust", "cast_sweep", "cast_slam"] as const)
      expect(inf.ctl.castAllowed(v, "A", s, "down", 0, -300)).toBe(true);
    expect(a.ctl.stats()).toMatchObject({ castDenied: 0, castGranted: 0 });
    expect(inf.ctl.stats()).toMatchObject({ castDenied: 0, castGranted: 0 });
  });

  it("hàng MỚI tốn phiếu: tối đa max(2, tốc độ) hàng liền, hết phiếu thì false; qua thời gian được cộng phiếu lại theo tốc độ (2 / giây = 1 phiếu mỗi 500 ms)", () => {
    const { ctl } = make({ castRowsPerSec: 2, pageCells: 24, lines: 4 });
    // mỗi lần hỏi là MỘT người niệm khác nhau (quyết định được chốt theo người, xem test "chốt một lần")
    const ask = (s: AvatarState, now: number) =>
      ctl.castAllowed(seat(ctl), "A", s, "down", now, -300);
    expect(ask("cast_thrust", 1000)).toBe(true);
    expect(ask("cast_sweep", 1000)).toBe(true);
    expect(ask("cast_raise", 1000)).toBe(false); // hết phiếu
    expect(ask("cast_raise", 1400)).toBe(false); // mới 0,8 phiếu
    expect(ask("cast_raise", 1500)).toBe(true); // đủ 1 phiếu
    expect(ctl.stats()).toMatchObject({ castGranted: 3, castDenied: 2 });
  });

  it("quyết định CHỐT một lần cho mỗi lần niệm (A, #2473): bị từ chối thì suốt lần niệm đó vẫn false dù phiếu đã cộng lại, được phép thì vẫn true; đếm theo lần niệm, không theo khung; hết hạn thì quyết định lại", () => {
    const { ctl } = make({ castRowsPerSec: 2, pageCells: 24, lines: 4 });
    const u = seat(ctl);
    ctl.castAllowed(seat(ctl), "A", "cast_sweep", "down", 1000, -300); // dùng hết burst 2 phiếu
    ctl.castAllowed(seat(ctl), "A", "cast_raise", "down", 1000, -300);
    for (const now of [1000, 1050, 1100])
      // ba khung liền: cùng một lần niệm
      expect(ctl.castAllowed(u, "A", "cast_thrust", "down", now, -300)).toBe(false);
    expect(ctl.castAllowed(u, "A", "cast_thrust", "down", 1600, -300)).toBe(false); // phiếu đã cộng lại (1 phiếu) nhưng đã chốt: KHÔNG đổi slash -> cast giữa đòn
    expect(ctl.stats()).toMatchObject({ castGranted: 2, castDenied: 1 });
    expect(ctl.castAllowed(u, "A", "cast_thrust", "down", 2500, -300)).toBe(true); // hết hạn (1500 ms): lần niệm mới, quyết định lại, có phiếu
    expect(ctl.castAllowed(u, "A", "cast_thrust", "down", 2600, -300)).toBe(true);
    expect(ctl.stats()).toMatchObject({ castGranted: 3, castDenied: 1 });
    u.castDecision = undefined; // hết niệm chiêu (AvatarSystem.frame xoá): lần niệm kế quyết định lại ngay
    expect(ctl.castAllowed(u, "A", "cast_thrust", "down", 2700, -300)).toBe(true); // hàng đã sẵn / đang chờ: dùng chung
  });

  it("hàng ĐÃ có (sẵn sàng hoặc đang chờ vì người khác xin) dùng chung: true, không tốn phiếu, kể cả khi hết phiếu", () => {
    const { ctl } = make({ castRowsPerSec: 1, pageCells: 24, lines: 4 });
    const u = seat(ctl);
    expect(ctl.castAllowed(u, "A", "cast_thrust", "down", 0, -300)).toBe(true);
    expect(ctl.castAllowed(u, "A", "cast_sweep", "down", 0, -300)).toBe(true);
    expect(ctl.castAllowed(u, "A", "cast_slam", "down", 0, -300)).toBe(false); // hết phiếu (burst 2)
    const caster = U();
    ctl.bind(caster, "A", "cast_thrust", "down", 0, -300); // xin hàng: đang chờ ghép
    expect(ctl.cache.status("A|cast_thrust-down")).toBe("pending");
    expect(ctl.castAllowed(U(), "A", "cast_thrust", "down", 0, -300)).toBe(true); // pending: dùng chung
    ctl.tick(0);
    ctl.tick(10); // khung đầu tạo trang (đắt) nên dừng sau một hàng
    expect(ctl.cache.status("A|cast_thrust-down")).toBe("ready");
    expect(ctl.castAllowed(U(), "A", "cast_thrust", "down", 20, -300)).toBe(true); // sẵn sàng: dùng chung, hết phiếu cũng được
    // hướng trái dùng hàng `right`: chưa có hàng `right` nên là hàng MỚI, mà phiếu đã cạn (chưa đủ 1 giây)
    expect(ctl.castAllowed(seat(ctl, "A"), "A", "cast_thrust", "left", 20, -300)).toBe(false);
  });

  it("người chưa có chỗ ngồi KHÔNG được đốt phiếu (false); người đứng ngay cạnh / chính mình (ưu tiên >= -8) không cần phiếu và không đếm", () => {
    const { ctl } = make({ castRowsPerSec: 2, pageCells: 24, lines: 4 });
    const standing = U(); // chưa từng bind: chưa có chỗ
    for (let i = 0; i < 5; i++)
      expect(ctl.castAllowed(standing, "A", "cast_thrust", "down", i * 10, -300)).toBe(false);
    const seated = seat(ctl);
    expect(ctl.castAllowed(seated, "A", "cast_thrust", "down", 100, -300)).toBe(true); // phiếu vẫn còn nguyên (burst 2)
    expect(ctl.castAllowed(seated, "A", "cast_sweep", "down", 100, -300)).toBe(true);
    for (const s of ["cast_raise", "cast_slam", "cast_channel"] as const) {
      expect(ctl.castAllowed(seated, "A", s, "down", 100, 0)).toBe(true); // mình
      expect(ctl.castAllowed(seated, "A", s, "down", 100, -8)).toBe(true); // ngay cạnh (biên)
    }
    expect(ctl.castAllowed(seated, "A", "cast_raise", "down", 100, -9)).toBe(false); // vừa quá biên và hết phiếu
    expect(ctl.stats()).toMatchObject({ castGranted: 2, castDenied: 1 + 1 }); // 5 lần hỏi của người đứng = MỘT quyết định đã chốt
  });

  it("trang đầy hàng đi / đứng rảnh (chỉ gỡ được hàng niệm chiêu): người xa bị từ chối dù còn phiếu, người ngay cạnh vẫn được; hàng niệm chiêu rảnh thì gỡ được", () => {
    // một trang 12 ô: 3 hàng idle (4 ô) ghép xong rồi thả
    const full = () => {
      const m = make({ castRowsPerSec: 100, pageCells: 12, lines: 1, maxPages: 1 });
      for (const look of ["A", "B", "C"]) {
        const u = seat(m.ctl, look);
        m.ctl.tick(0);
        m.ctl.unbind(u);
      }
      expect(m.ctl.stats().evicted).toBe(0);
      return m;
    };
    const m = full();
    const far = seat(m.ctl, "A", -300); // ghim lại hàng idle của A: chỗ còn lại cũng là hàng thường rảnh
    expect(m.ctl.castAllowed(far, "A", "cast_thrust", "down", 10, -300)).toBe(false);
    expect(m.ctl.castAllowed(far, "A", "cast_thrust", "down", 10, -5)).toBe(true); // ngay cạnh: được gỡ hàng khác
    // đối chứng: có một hàng niệm chiêu rảnh trong trang thì người xa cũng được (gỡ nó)
    const m2 = make({ castRowsPerSec: 100, pageCells: 12, lines: 1, maxPages: 1 });
    const near = seat(m2.ctl, "A", 0);
    m2.ctl.bind(near, "A", "cast_thrust", "down", 0, 0);
    const other = seat(m2.ctl, "B", 0);
    m2.ctl.bind(other, "B", "idle", "down", 0, 0);
    m2.ctl.tick(0);
    m2.ctl.unbind(near); // thả: hàng cast_thrust của A rảnh
    const far2 = seat(m2.ctl, "C", -300);
    expect(m2.ctl.castAllowed(far2, "C", "cast_slam", "down", 10, -300)).toBe(true);
  });

  it("bind của người xa xin hàng niệm chiêu ở chế độ `castOnly` (không đuổi hàng đi / đứng), người ngay cạnh thì không", () => {
    const m = make({ castRowsPerSec: 100, pageCells: 12, lines: 1, maxPages: 1 });
    const seen = (u: AvatarUser) => u.want?.castOnly;
    const far = U();
    m.ctl.bind(far, "A", "cast_thrust", "down", 0, -300);
    const near = U();
    m.ctl.bind(near, "B", "cast_thrust", "down", 0, -4);
    const walker = U();
    m.ctl.bind(walker, "C", "walk", "down", 0, -300);
    expect([seen(far), seen(near), seen(walker)]).toEqual([true, false, false]);
    const unlimited = make({ pageCells: 12, lines: 1 });
    const u = U();
    unlimited.ctl.bind(u, "A", "cast_thrust", "down", 0, -300);
    expect(seen(u)).toBe(false); // không giới hạn: hành vi cũ
  });
});

describe("AvatarController: tạo trước trang canvas (#2594)", () => {
  /** Đồng hồ giả: mỗi lần dựng canvas đắt 10 ms (như tạo trang thật ~2,5 ms ở 1x, 15 ms ở 6x). */
  const costly = (extra: Parameters<typeof make>[0] = {}) => {
    let t = 0;
    let canvases = 0;
    const m = make({
      clock: () => t,
      onCreateCanvas: () => {
        canvases++;
        t += 10;
      },
      ...extra,
    });
    return { ...m, canvases: () => canvases };
  };
  /** Trang vừa đúng MỘT hàng walk (6 ô) trong 8 ô: ghép một hàng walk làm trang đầy 75 % (đúng ngưỡng). */
  const small = { pageCells: 8, lines: 1, maxPages: 3, prewarmPages: 1 } as const;
  const tickIdle = (ctl: AvatarController, from: number, n: number) => {
    for (let i = 0; i < n; i++) ctl.tick(from + i);
  };

  it("`prewarmInitialPages` dựng các trang đầu NGAY (mặc định `AVATAR_PREWARM_PAGES`, kẹp bởi `maxPages`); gọi lại không tạo thêm; 0 / số rác / trần trang 0 thì không tạo gì", () => {
    const one = costly(small); // prewarmPages = 1
    expect(one.pages.size).toBe(0);
    one.ctl.prewarmInitialPages();
    expect([...one.pages.keys()]).toEqual(["avatar-page-0"]);
    one.ctl.prewarmInitialPages();
    expect(one.canvases()).toBe(1);
    expect(one.ctl.stats().pagesCreated).toBe(1);
    const pages = (opts: Parameters<typeof make>[0]) => {
      const m = costly(opts);
      m.ctl.prewarmInitialPages();
      return [...m.pages.keys()].sort();
    };
    // mặc định: AVATAR_PREWARM_PAGES (4) nhưng không vượt trần của bậc
    expect(pages({ pageCells: 8, lines: 1, maxPages: 2, prewarmPages: undefined })).toHaveLength(2);
    expect(pages({ pageCells: 8, lines: 1, maxPages: 16, prewarmPages: undefined })).toHaveLength(
      AVATAR_PREWARM_PAGES,
    );
    expect(pages({ pageCells: 8, lines: 1, maxPages: 3, prewarmPages: 99 })).toHaveLength(3);
    for (const v of [0, -2, Number.NaN, Number.NEGATIVE_INFINITY])
      expect(pages({ ...small, prewarmPages: v }), String(v)).toEqual([]);
    expect(pages({ ...small, prewarmPages: Number.POSITIVE_INFINITY })).toHaveLength(3); // "mọi trang": kẹp theo trần
    expect(AVATAR_PREWARM_PAGES).toBe(4); // = trần trang của bậc Vừa (`perf-budget.json` pagesByTier.mid): tạo trước không vượt ngân sách trang ghép của bậc Vừa
    expect(pages({ ...small, maxPages: 0 })).toEqual([]);
  });

  it("ghép hàng đầu vào trang đã tạo trước: không dựng canvas giữa trận, đỉnh ghép KHÔNG kể thời gian tạo trang (trước đây: đỉnh = thời gian tạo trang)", () => {
    const cold = costly(small);
    const u = U();
    cold.ctl.bind(u, "A", "walk", "down", 0);
    cold.ctl.tick(0);
    expect(cold.ctl.stats().composeMaxMs).toBeGreaterThanOrEqual(10); // không tạo trước: đỉnh gồm cả lần tạo trang

    const warm = costly(small);
    warm.ctl.prewarmInitialPages();
    const v = U();
    warm.ctl.bind(v, "A", "walk", "down", 0);
    warm.ctl.tick(0);
    const st = warm.ctl.stats();
    expect(warm.canvases()).toBe(1);
    expect(st.composed).toBe(1);
    expect(st.composeMaxMs).toBe(0);
    expect(st.composeP95Ms).toBe(0);
    expect(st.pageCreateMaxMs).toBe(10); // thời gian tạo trang vẫn được ghi, ở lần tạo trước
  });

  it("khung rảnh sau khi ghép, trang cuối đầy >= 75 %: tạo trước trang KẾ (một trang, không trong khung đang ghép); lần sau không tạo lại", () => {
    const { ctl, pages, canvases } = costly(small);
    ctl.prewarmInitialPages();
    const u = U();
    ctl.bind(u, "A", "walk", "down", 0);
    ctl.tick(0); // khung GHÉP: chưa tạo trước (6 / 8 ô = 75 %)
    expect([...pages.keys()]).toEqual(["avatar-page-0"]);
    ctl.tick(1); // khung rảnh đầu tiên: tạo trước trang 1
    expect([...pages.keys()].sort()).toEqual(["avatar-page-0", "avatar-page-1"]);
    tickIdle(ctl, 2, 5);
    expect(canvases()).toBe(2);
    expect(ctl.stats().pagesCreated).toBe(2);
    expect(ctl.stats().composeMaxMs).toBe(0);
  });

  it("trang cuối mới đầy < 75 %: KHÔNG tạo trước; chạm 75 % thì mới tạo", () => {
    const { ctl, pages } = costly({ pageCells: 12, lines: 1, maxPages: 3, prewarmPages: 1 }); // hàng walk = 6 / 12 = 50 %
    ctl.prewarmInitialPages();
    const u = U();
    ctl.bind(u, "A", "walk", "down", 0);
    ctl.tick(0);
    tickIdle(ctl, 1, 5);
    expect([...pages.keys()]).toEqual(["avatar-page-0"]);
    const v = U();
    ctl.bind(v, "B", "idle", "down", 10); // idle = 4 khung: 10 / 12 = 83 % >= 75 %
    ctl.tick(10);
    tickIdle(ctl, 11, 3);
    expect([...pages.keys()].sort()).toEqual(["avatar-page-0", "avatar-page-1"]);
  });

  it("không bao giờ vượt trần trang: trang cuối đầy mà đã đủ `maxPages` thì không tạo trước", () => {
    const { ctl, pages } = costly({ pageCells: 8, lines: 1, maxPages: 1 });
    ctl.prewarmInitialPages();
    const u = U();
    ctl.bind(u, "A", "walk", "down", 0);
    ctl.tick(0);
    tickIdle(ctl, 1, 6);
    expect([...pages.keys()]).toEqual(["avatar-page-0"]);
    // nhiều trang: dừng đúng ở trần 2
    const two = costly({ pageCells: 8, lines: 1, maxPages: 2 });
    two.ctl.prewarmInitialPages();
    for (const [i, k] of ["A", "B", "C"].entries()) {
      const x = U();
      two.ctl.bind(x, k, "walk", "down", i * 10);
      two.ctl.tick(i * 10);
      tickIdle(two.ctl, i * 10 + 1, 4);
    }
    expect([...two.pages.keys()].sort()).toEqual(["avatar-page-0", "avatar-page-1"]);
    expect(two.ctl.stats().pagesCreated).toBeLessThanOrEqual(2);
  });

  it("khung KHÔNG có hàng nào được ghép từ đầu (chưa có gì ghép): không tạo trước trang nào; trang tạo trước mà bộ xếp hàng thu nhỏ qua mất thì bị huỷ khi dọn", () => {
    const idle = costly(small);
    idle.ctl.prewarmInitialPages();
    tickIdle(idle.ctl, 0, 6); // chưa ghép gì: `prewarmDue` chưa bật
    expect([...idle.pages.keys()]).toEqual(["avatar-page-0"]);

    const { ctl, pages } = costly({ ...small, trimEveryMs: 100, idleMs: 100 });
    ctl.prewarmInitialPages();
    const u = U();
    ctl.bind(u, "A", "walk", "down", 0);
    ctl.tick(0);
    ctl.tick(1);
    expect([...pages.keys()].sort()).toEqual(["avatar-page-0", "avatar-page-1"]);
    ctl.unbind(u); // không ai dùng hàng nữa
    ctl.tick(1000); // dọn: hàng quá hạn bị gỡ, bộ xếp bỏ trang trống (trang 0); trang tạo trước (1) đứng trên mức còn lại -> huỷ; trang 0 là trang ĐẦU (prewarmPages = 1) nên được giữ sống
    expect([...pages.keys()]).toEqual(["avatar-page-0"]);

    // không giữ trang đầu nào (prewarmPages = 0 hoặc NaN): bộ xếp bỏ trang nào thì huỷ trang đó như trước (NaN không được làm "không bao giờ huỷ")
    for (const v of [0, Number.NaN]) {
      const none = costly({ ...small, prewarmPages: v, trimEveryMs: 100, idleMs: 100 });
      const w = U();
      none.ctl.bind(w, "A", "walk", "down", 0);
      none.ctl.tick(0);
      none.ctl.tick(1);
      expect([...none.pages.keys()].sort(), String(v)).toEqual(["avatar-page-0", "avatar-page-1"]);
      none.ctl.unbind(w);
      none.ctl.tick(1000);
      expect([...none.pages.keys()], String(v)).toEqual([]);
    }
  });

  it("các trang ĐẦU (`prewarmPages`) sống qua lần dọn khi bộ xếp hàng thu nhỏ, trang vượt quá số đó bị huỷ; ghi vào trang giữ sẵn sau đó không dựng canvas mới", () => {
    const { ctl, pages, canvases } = costly({
      ...small,
      maxPages: 5,
      prewarmPages: 2,
      trimEveryMs: 100,
      idleMs: 100,
    });
    ctl.prewarmInitialPages();
    expect([...pages.keys()].sort()).toEqual(["avatar-page-0", "avatar-page-1"]);
    const us = [U(), U(), U()];
    for (const [i, u] of us.entries()) ctl.bind(u, ["A", "B", "C"][i]!, "walk", "down", i);
    for (let t = 0; t < 8; t++) ctl.tick(t); // ba hàng walk (6 ô) vào ba trang 8 ô: trang 0, 1, 2 (+ trang tạo trước kế)
    expect(canvases()).toBeGreaterThanOrEqual(3);
    for (const u of us) ctl.unbind(u);
    ctl.tick(1000);
    expect([...pages.keys()].sort()).toEqual(["avatar-page-0", "avatar-page-1"]); // hai trang đầu giữ, phần còn lại huỷ
    const before = canvases();
    const v = U();
    ctl.bind(v, "A", "walk", "down", 2000); // ghi lại vào trang 0 đã giữ: KHÔNG dựng canvas mới
    ctl.tick(2000);
    expect(canvases()).toBe(before);
  });
});
