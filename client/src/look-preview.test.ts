import { describe, it, expect, vi, afterEach } from "vitest";
import { defaultLook, type Look } from "@tien-gioi/shared";
import type { RawImage } from "./gfx/avatar/compose";
import type { AvatarAnchors } from "./gfx/avatar/anchors";
import {
  AVATAR_ART_L0,
  type AvatarArtManifest,
  type AvatarLookSpec,
  layerFilesOf,
  robeDefaults,
} from "./gfx/avatar/look-assets";
import type { LookAssets } from "./gfx/avatar/row-cache";
import {
  LookPreview,
  LookPreviewCore,
  PREVIEW_DIRS,
  PREVIEW_FPS,
  PREVIEW_MISSING_MS,
  frameAt,
  previewAnimFor,
  previewSpec,
  rotateDir,
  type PreviewAssetSource,
  type PreviewStatus,
} from "./look-preview";

describe("rotateDir", () => {
  it("xoay theo thứ tự down -> right -> up -> left và đi vòng", () => {
    expect(PREVIEW_DIRS).toEqual(["down", "right", "up", "left"]);
    expect(rotateDir("down", 1)).toBe("right");
    expect(rotateDir("right", 1)).toBe("up");
    expect(rotateDir("up", 1)).toBe("left");
    expect(rotateDir("left", 1)).toBe("down");
    expect(rotateDir("down", -1)).toBe("left");
    expect(rotateDir("left", -1)).toBe("up");
  });

  it("nhiều nấc / số lẻ / không hữu hạn: không ném, hướng lạ coi như down", () => {
    expect(rotateDir("down", 5)).toBe("right");
    expect(rotateDir("down", -5)).toBe("left");
    expect(rotateDir("down", 1.9)).toBe("right");
    expect(rotateDir("up", Number.NaN)).toBe("up");
    expect(rotateDir("up", Infinity)).toBe("up");
    expect(rotateDir("constructor" as never, 1)).toBe("right");
  });
});

describe("previewAnimFor", () => {
  it("giữ hoạt ảnh nếu gói có hình; không thì trạng thái đầu của gói; gói rỗng -> idle", () => {
    expect(previewAnimFor("walk", AVATAR_ART_L0)).toBe("walk");
    expect(previewAnimFor("idle", AVATAR_ART_L0)).toBe("idle");
    const onlyIdle: AvatarArtManifest = { ...AVATAR_ART_L0, states: ["idle"] };
    expect(previewAnimFor("walk", onlyIdle)).toBe("idle");
    const slashFirst: AvatarArtManifest = { ...AVATAR_ART_L0, states: ["slash"] };
    expect(previewAnimFor("walk", slashFirst)).toBe("slash");
    expect(previewAnimFor("walk", { ...AVATAR_ART_L0, states: [] })).toBe("idle");
  });
});

describe("frameAt", () => {
  it("chạy vòng theo tốc độ khung", () => {
    expect(frameAt(0, 0, 6, 8)).toBe(0);
    expect(frameAt(125, 0, 6, 8)).toBe(1); // 8 khung / giây: 125 ms = khung 1
    expect(frameAt(1000, 0, 6, 8)).toBe(8 % 6);
    expect(frameAt(5_000, 1_000, 4, 4)).toBe(16 % 4);
  });

  it("đầu vào xấu -> khung 0 (không NaN, không âm)", () => {
    for (const [now, start, n, fps] of [
      [Number.NaN, 0, 6, 8],
      [0, Number.NaN, 6, 8],
      [1000, 0, 0, 8],
      [1000, 0, -3, 8],
      [1000, 0, 6, 0],
      [1000, 0, 6, -4],
      [Infinity, 0, 6, 8],
    ] as const)
      expect(frameAt(now, start, n, fps)).toBe(0);
    // thời gian lùi (đồng hồ nhảy) vẫn ra chỉ số hợp lệ
    const back = frameAt(0, 1000, 6, 8);
    expect(back).toBeGreaterThanOrEqual(0);
    expect(back).toBeLessThan(6);
  });
});

describe("previewSpec", () => {
  it("giới + ngoại hình + màu y phục mặc định của mẫu", () => {
    const look = defaultLook("nu");
    const s = previewSpec("nu", look);
    expect(s.gender).toBe("nu");
    expect(s.look).toBe(look);
    expect(typeof s.defaults.main).toBe("number");
    expect(typeof s.defaults.sub).toBe("number");
  });

  it("không truyền pháp bào = người mới tạo nhân vật: bậc 0 (áo vải) + màu mặc định, ĐÚNG như `AvatarSystem.lookKeyFor` (nạp trước dùng lại được trong game)", () => {
    const look = defaultLook("nam");
    const s = previewSpec("nam", look);
    expect(s.bac).toBe(0);
    expect(s.defaults).toEqual(robeDefaults(""));
    expect(layerFilesOf(s, AVATAR_ART_L0).outfit).toBe("outfit-vai_tho-nam.png");
  });

  it("không truyền vũ khí = kiếm mẫu; có vũ khí: tờ kiếm + màu của chính món đó (bản xem trước khớp người trong game)", () => {
    const look = defaultLook("nam");
    expect(previewSpec("nam", look).weapon).toBe("");
    expect(layerFilesOf(previewSpec("nam", look), AVATAR_ART_L0).weapon).toBe("weapon-1.png");
    const s = previewSpec("nam", look, "", "han_vu_kiem");
    expect(s.weapon).toBe("han_vu_kiem");
    expect(layerFilesOf(s, AVATAR_ART_L0).weapon).toBe("weapon-han_vu_kiem.png");
    for (const bad of [7, null, undefined, {}])
      expect(previewSpec("nam", look, "", bad).weapon, String(bad)).toBe("");
  });

  it("có pháp bào: bộ y phục + màu gốc của pháp bào đó (bản xem trước ở tủ ngoại trang / thợ tóc khớp người trong game)", () => {
    const s = previewSpec("nu", defaultLook("nu"), "suong_ho_bao");
    expect(s.bac).toBe(3);
    expect(s.defaults).toEqual(robeDefaults("suong_ho_bao"));
    const m = (outfitItems: string[]) => ({ ...AVATAR_ART_L0, outfitItems });
    expect(layerFilesOf(s, m([])).outfit).toBe("outfit-kim_van-nu.png");
    expect(layerFilesOf(s, m(["suong_ho_bao"])).outfit).toBe("outfit-suong_ho_bao-nu.png"); // áo theo tên món (#2378) khi đã bật
    expect(previewSpec("nu", defaultLook("nu"), 7).robe).toBe("");
  });
});

// ---- LookPreviewCore với kho ảnh giả ----

/** Bảng neo tối giản: khung 4x4, hai hoạt ảnh (idle 2 khung, walk 3 khung) cho ba hướng gốc. */
function fakeAnchors(): AvatarAnchors {
  const pt = [1, 1] as const;
  const fr = {
    head: pt,
    hairPose: 0,
    handR: pt,
    handL: pt,
    footR: pt,
    footL: pt,
    weapon: { x: 1, y: 1, ang: 0, z: "front" as const },
  };
  const row = new Map([
    ["idle", [fr, fr]],
    ["walk", [fr, fr, fr]],
  ]);
  return {
    version: 1,
    frame: { w: 4, h: 4 },
    foot: [2, 4],
    anims: new Map([
      ["idle", { count: 2, col: 0 }],
      ["walk", { count: 3, col: 2 }],
    ]),
    dirs: ["down", "up", "right"],
    headTile: { w: 4, h: 4, cx: 2, cy: 2, hairCut: 0 },
    weaponTile: { side: 4, cx: 2, cy: 2, angles: 1 },
    order: new Map([
      ["down", ["body"]],
      ["up", ["body"]],
      ["right", ["body"]],
    ]),
    frames: new Map([
      ["down", row],
      ["up", row],
      ["right", row],
    ]),
  } as unknown as AvatarAnchors;
}

/** Ảnh lớp thân 64x64: cột 4 px thứ c có kênh R = 10c + 5 (G, B cố định), nên điểm ảnh đầu của khung ghép cho biết ĐANG LẤY cột nào của ảnh nguồn (= cột đầu của hoạt ảnh + chỉ số khung). */
function solidBody(): RawImage {
  const w = 64;
  const h = 64;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      data[i] = Math.floor(x / 4) * 10 + 5;
      data[i + 1] = 100;
      data[i + 2] = 100;
      data[i + 3] = 255;
    }
  return { w, h, data };
}

class FakeSource implements PreviewAssetSource {
  registered: AvatarLookSpec[] = [];
  ready = false;
  noRows = false;
  /** Nhịp gói khai (`ms` của bảng neo bản 2); rỗng = gói bản 1. */
  ms = new Map<string, number>();
  /** Khoá mới của mọi ngoại hình (giả tờ áo từng lỗi nay tải được); `null` = chưa có gì đổi. */
  moi: string | null = null;
  hoi: string[] = [];
  latest(key: string): string {
    return this.moi ?? key;
  }
  register(spec: AvatarLookSpec): string {
    this.registered.push(spec);
    return `k${this.registered.length - 1}|${spec.gender}|${spec.look.skin}`;
  }
  assets(key: string): LookAssets | null {
    this.hoi.push(key);
    if (!this.ready) return null;
    return {
      anchors: this.noRows
        ? ({ ...fakeAnchors(), frames: new Map() } as AvatarAnchors)
        : ({ ...fakeAnchors(), ms: this.ms } as AvatarAnchors),
      images: { body: solidBody() },
      palettes: {},
    };
  }
}

function harness(opts: { reduced?: boolean } = {}) {
  const src = new FakeSource();
  let now = 1000;
  const draws: (RawImage | null)[] = [];
  const statuses: PreviewStatus[] = [];
  const core = new LookPreviewCore({
    source: src,
    draw: (i) => draws.push(i),
    now: () => now,
    reducedMotion: () => opts.reduced === true,
    onStatus: (s) => statuses.push(s),
  });
  return {
    src,
    core,
    draws,
    statuses,
    advance: (ms: number) => (now += ms),
  };
}

const LOOK: Look = defaultLook("nam");

describe("LookPreviewCore", () => {
  it("tờ áo từng lỗi nay tải được (kho đổi khoá, #2378): vẽ lại bằng khoá mới dù ngoại hình và khung không đổi; đúng một lần", () => {
    const h = harness({ reduced: true });
    h.src.ready = true;
    h.core.setLook("nam", LOOK, "suong_ho_bao");
    h.core.tick();
    h.core.tick();
    expect(h.draws).toHaveLength(1);
    h.src.moi = "moi";
    h.src.hoi = [];
    h.core.tick();
    h.core.tick();
    expect(h.src.hoi).toEqual(["moi", "moi"]);
    expect(h.draws).toHaveLength(2);
    expect(h.draws[1]).not.toBeNull();
    expect(h.src.registered).toHaveLength(1);
  });

  it("setLook theo pháp bào (#2542): đăng ký ĐÚNG bậc áo bào + màu gốc; đổi pháp bào (cùng ngoại hình) thì đăng ký lại, cùng pháp bào thì không", () => {
    const h = harness();
    h.core.setLook("nam", LOOK); // không truyền = chưa có pháp bào
    h.core.setLook("nam", LOOK, "");
    expect(h.src.registered.map((x) => x.bac)).toEqual([0]);
    h.core.setLook("nam", LOOK, "suong_ho_bao");
    h.core.setLook("nam", LOOK, "suong_ho_bao");
    expect(h.src.registered.map((x) => x.bac)).toEqual([0, 3]);
    expect(h.src.registered[1]!.defaults).toEqual(robeDefaults("suong_ho_bao"));
    h.core.setLook("nam", LOOK, "bao_hao_quang");
    expect(h.src.registered.map((x) => x.bac)).toEqual([0, 3, 9]);
  });

  it("setLook theo vũ khí (#2001): đổi vũ khí (cùng ngoại hình, cùng pháp bào) thì đăng ký lại với đúng vũ khí, cùng vũ khí thì không", () => {
    const h = harness();
    h.core.setLook("nam", LOOK, "", "");
    h.core.setLook("nam", LOOK, "", "han_vu_kiem");
    h.core.setLook("nam", LOOK, "", "han_vu_kiem");
    expect(h.src.registered.map((x) => x.weapon)).toEqual(["", "han_vu_kiem"]);
    h.core.setLook("nam", LOOK, "", "hac_ho_kiem");
    expect(h.src.registered.map((x) => x.weapon)).toEqual(["", "han_vu_kiem", "hac_ho_kiem"]);
  });

  it("chưa có ảnh: vẽ 'trống' MỘT lần (không vẽ lại mỗi khung), trạng thái loading rồi missing sau PREVIEW_MISSING_MS", () => {
    const h = harness();
    h.core.setLook("nam", LOOK);
    h.core.tick();
    h.core.tick();
    h.core.tick();
    expect(h.draws).toEqual([null]);
    expect(h.core.getStatus()).toBe("loading");
    h.advance(PREVIEW_MISSING_MS - 1);
    h.core.tick();
    expect(h.core.getStatus()).toBe("loading");
    h.advance(1);
    h.core.tick();
    expect(h.core.getStatus()).toBe("missing");
    expect(h.statuses).toEqual(["missing"]);
  });

  it("có ảnh: ghép khung và vẽ; trạng thái ready; không vẽ lại khi không có gì đổi", () => {
    const h = harness();
    h.core.setLook("nam", LOOK);
    h.src.ready = true;
    h.core.tick();
    expect(h.core.getStatus()).toBe("ready");
    expect(h.draws).toHaveLength(1);
    const img = h.draws[0]!;
    expect(img.w).toBe(4);
    expect(img.h).toBe(4);
    expect(img.data.length).toBe(4 * 4 * 4);
    h.core.tick();
    h.core.tick();
    expect(h.draws).toHaveLength(1); // cùng khung, cùng hướng, cùng hoạt ảnh
  });

  it("đứng yên đi qua các khung theo thời gian (idle 4 khung / giây, 2 khung), đổi khung thì vẽ lại", () => {
    const h = harness();
    h.core.setLook("nam", LOOK);
    h.src.ready = true;
    h.core.tick();
    expect(h.draws).toHaveLength(1);
    h.advance(1000 / PREVIEW_FPS.idle + 1); // sang khung 1
    h.core.tick();
    expect(h.draws).toHaveLength(2);
    h.advance(1000 / PREVIEW_FPS.idle); // quay lại khung 0 (2 khung)
    h.core.tick();
    expect(h.draws).toHaveLength(3);
  });

  /** Kênh R của điểm ảnh (1, 1) của khung vừa vẽ = 10 * (cột nguồn) + 5. Hướng "down": không lật. */
  const srcCol = (img: RawImage | null) => (img ? (img.data[(1 * img.w + 1) * 4]! - 5) / 10 : -1);

  it("gói khai nhịp riêng (`ms`, bản 2, mục 122) thì đi theo nhịp đó: 65 ms mỗi khung, không theo 8 khung / giây", () => {
    const h = harness();
    h.src.ready = true;
    h.src.ms = new Map([["walk", 65]]);
    h.core.setLook("nam", LOOK);
    h.core.setAnim("walk");
    h.core.tick();
    h.advance(64);
    h.core.tick();
    expect(h.draws).toHaveLength(1);
    h.advance(2);
    h.core.tick();
    expect(h.draws).toHaveLength(2);
  });

  it("khung nào được lấy: idle bắt đầu ở cột 0 rồi cột 1; walk bắt đầu ở cột 2 (khớp bảng neo)", () => {
    const h = harness();
    h.core.setLook("nam", LOOK);
    h.src.ready = true;
    h.core.tick();
    expect(srcCol(h.draws.at(-1)!)).toBe(0);
    h.advance(1000 / PREVIEW_FPS.idle + 1);
    h.core.tick();
    expect(srcCol(h.draws.at(-1)!)).toBe(1);
  });

  it("đổi sang đi bộ bắt đầu lại từ khung 0 của hoạt ảnh mới (không nhảy giữa chu kỳ), đi bộ nhanh hơn đứng", () => {
    const h = harness();
    h.core.setLook("nam", LOOK);
    h.src.ready = true;
    h.core.tick();
    h.advance(260); // lúc này đứng yên đã ở khung 1
    h.core.setAnim("walk");
    h.core.tick();
    expect(srcCol(h.draws.at(-1)!)).toBe(2); // cột đầu của walk + khung 0
    h.advance(Math.ceil(1000 / PREVIEW_FPS.walk) + 1); // một khung đi bộ (8 / giây) = 126 ms: sang khung 1, trong khi 4 / giây chưa qua khung 0
    h.core.tick();
    expect(srcCol(h.draws.at(-1)!)).toBe(3);
    expect(PREVIEW_FPS.walk).toBeGreaterThan(PREVIEW_FPS.idle);
  });

  it("giảm chuyển động: giữ khung 0, không chạy hoạt ảnh theo thời gian (300 ms thường đã sang khung 1)", () => {
    const h = harness({ reduced: true });
    h.core.setLook("nam", LOOK);
    h.src.ready = true;
    h.core.tick();
    h.advance(300);
    h.core.tick();
    h.advance(700); // 1000 ms: 4 khung / giây = đúng hai vòng (khung 0 lại), nên cần mốc lẻ ở trên mới phân biệt được
    h.core.tick();
    expect(h.draws).toHaveLength(1);
    expect(srcCol(h.draws.at(-1)!)).toBe(0);
  });

  it("xoay hướng / đổi hoạt ảnh vẽ lại ngay; đặt lại cùng giá trị thì không", () => {
    const h = harness();
    h.core.setLook("nam", LOOK);
    h.src.ready = true;
    h.core.tick();
    expect(h.core.rotate(1)).toBe("right");
    h.core.tick();
    expect(h.draws).toHaveLength(2);
    h.core.setDir("right");
    h.core.tick();
    expect(h.draws).toHaveLength(2);
    h.core.setAnim("walk");
    h.core.tick();
    expect(h.draws).toHaveLength(3);
    h.core.setAnim("walk");
    h.core.tick();
    expect(h.draws).toHaveLength(3);
    expect(h.core.getAnim()).toBe("walk");
    expect(h.core.getDir()).toBe("right");
  });

  it("hướng left (lật từ right) có khung; đổi ngoại hình thì đăng ký lại và vẽ lại; cùng khoá thì không đăng ký thêm", () => {
    const h = harness();
    h.core.setLook("nam", LOOK);
    h.src.ready = true;
    h.core.setDir("left");
    h.core.tick();
    expect(h.draws).toHaveLength(1);
    expect(h.draws[0]).not.toBeNull();
    h.core.setLook("nam", LOOK); // y hệt: không đăng ký thêm
    expect(h.src.registered).toHaveLength(1);
    h.core.setLook("nam", { ...LOOK, skin: 3 });
    expect(h.src.registered).toHaveLength(2);
    h.core.tick();
    expect(h.draws).toHaveLength(2);
  });

  it("bảng neo không có hàng cần vẽ: coi như thiếu hình (xoá, missing), không ném", () => {
    const h = harness();
    h.core.setLook("nam", LOOK);
    h.src.ready = true;
    h.src.noRows = true;
    h.core.tick();
    expect(h.core.getStatus()).toBe("missing");
    expect(h.draws).toEqual([null]);
  });

  it("ảnh về muộn: từ loading sang ready, và đồng hồ 'thiếu gói' tính lại khi đổi ngoại hình", () => {
    const h = harness();
    h.core.setLook("nam", LOOK);
    h.advance(PREVIEW_MISSING_MS + 10);
    h.core.tick();
    expect(h.core.getStatus()).toBe("missing");
    h.src.ready = true;
    h.core.tick();
    expect(h.core.getStatus()).toBe("ready");
    expect(h.statuses).toEqual(["missing", "ready"]);
    // đổi ngoại hình khi chưa có ảnh: bắt đầu đếm lại từ loading
    const g = harness();
    g.core.setLook("nam", LOOK);
    g.advance(PREVIEW_MISSING_MS + 10);
    g.core.tick();
    expect(g.core.getStatus()).toBe("missing");
    g.core.setLook("nam", { ...LOOK, skin: 2 });
    g.core.tick();
    expect(g.core.getStatus()).toBe("loading"); // đồng hồ chờ tính lại từ lúc đổi
    g.advance(PREVIEW_MISSING_MS);
    g.core.tick();
    expect(g.core.getStatus()).toBe("missing");
    expect(g.statuses).toEqual(["missing", "loading", "missing"]);
  });
});

// ---- Vỏ LookPreview: vòng vẽ chỉ chạy khi canvas hiển thị (IntersectionObserver / rAF giả) ----

describe("LookPreview (vỏ trình duyệt, IO / rAF giả)", () => {
  afterEach(() => vi.unstubAllGlobals());

  function setup() {
    let ioCb: ((e: { isIntersecting: boolean }[]) => void) | null = null;
    const io = { observe: vi.fn(), disconnect: vi.fn() };
    let nextId = 1;
    const frames = new Map<number, () => void>();
    const cancelled: number[] = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
          ioCb = cb;
        }
        observe = io.observe;
        disconnect = io.disconnect;
      },
    );
    vi.stubGlobal("requestAnimationFrame", (fn: () => void) => {
      const id = nextId++;
      frames.set(id, fn);
      return id;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => {
      cancelled.push(id);
      frames.delete(id);
    });
    vi.stubGlobal("performance", { now: () => 1000 });
    const src = new FakeSource();
    let ticks = 0;
    const canvas = {
      width: 4,
      height: 4,
      getContext: () => ({ clearRect: () => undefined, putImageData: () => undefined }),
    };
    const p = new LookPreview(canvas as unknown as HTMLCanvasElement, { source: src });
    // đếm tick qua nguồn ảnh: mỗi tick hỏi `assets` (khi đã có khoá ngoại hình)
    p.core.setLook("nam", defaultLook("nam"));
    const orig = src.assets.bind(src);
    src.assets = (k: string) => (ticks++, orig(k));
    /** chạy MỌI callback rAF đang chờ (một khung hình) */
    const runFrame = () => {
      const pend = [...frames.entries()];
      frames.clear();
      for (const [, fn] of pend) fn();
    };
    const show = (v: boolean) => ioCb!([{ isIntersecting: v }]);
    return { p, io, frames, cancelled, runFrame, show, ticks: () => ticks };
  }

  it("chưa báo hiển thị: KHÔNG xin khung hình nào; hiển thị: mỗi khung đúng một tick và xin khung kế", () => {
    const t = setup();
    t.p.start();
    expect(t.io.observe).toHaveBeenCalledTimes(1);
    expect(t.frames.size).toBe(0); // IntersectionObserver chưa báo gì: chưa chạy
    t.show(true);
    expect(t.frames.size).toBe(1);
    t.runFrame();
    expect(t.ticks()).toBe(1);
    expect(t.frames.size).toBe(1); // xin khung kế
    t.runFrame();
    t.runFrame();
    expect(t.ticks()).toBe(3);
  });

  it("ẩn: HỦY khung đang chờ và không tick nữa; hiện lại thì chạy tiếp ĐÚNG một vòng", () => {
    const t = setup();
    t.p.start();
    t.show(true);
    t.runFrame();
    const before = t.ticks();
    t.show(false);
    expect(t.cancelled.length).toBeGreaterThan(0); // hủy rAF đã xin
    expect(t.frames.size).toBe(0);
    t.runFrame();
    expect(t.ticks()).toBe(before); // ẩn rồi thì không tick
    t.show(true);
    expect(t.frames.size).toBe(1);
    t.runFrame();
    expect(t.ticks()).toBe(before + 1);
    expect(t.frames.size).toBe(1); // vẫn đúng MỘT vòng
  });

  it("ẩn rồi hiện lại NGAY trong cùng một khung: không nhân đôi vòng (khung cũ đã bị hủy)", () => {
    const t = setup();
    t.p.start();
    t.show(true);
    t.show(false);
    t.show(true);
    expect(t.frames.size).toBe(1);
    t.runFrame();
    t.runFrame();
    expect(t.ticks()).toBe(2); // mỗi khung đúng một tick
  });

  it("báo hiển thị lặp lại (cùng trạng thái) không xin thêm khung", () => {
    const t = setup();
    t.p.start();
    t.show(true);
    t.show(true);
    t.show(true);
    expect(t.frames.size).toBe(1);
  });

  it("stop: ngắt IntersectionObserver, hủy khung, và báo hiển thị muộn không làm vòng chạy lại", () => {
    const t = setup();
    t.p.start();
    t.show(true);
    t.p.stop();
    expect(t.io.disconnect).toHaveBeenCalledTimes(1);
    expect(t.frames.size).toBe(0);
    t.show(true);
    expect(t.frames.size).toBe(0);
  });

  it("start gọi hai lần chỉ quan sát MỘT lần", () => {
    const t = setup();
    t.p.start();
    t.p.start();
    expect(t.io.observe).toHaveBeenCalledTimes(1);
  });

  it("trình duyệt không có IntersectionObserver: chạy như cũ (luôn chạy), không ném", () => {
    const t = setup();
    vi.stubGlobal("IntersectionObserver", undefined);
    const src = new FakeSource();
    const canvas = {
      width: 4,
      height: 4,
      getContext: () => ({ clearRect: () => undefined, putImageData: () => undefined }),
    };
    const p = new LookPreview(canvas as unknown as HTMLCanvasElement, { source: src });
    p.start();
    expect(t.frames.size).toBe(1);
    p.stop();
  });
});
