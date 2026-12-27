// Sinh vật nền (#2901): không có ở bậc Thấp / giảm chuyển động; chỗ ở tất định, không đứng trong vật cản, trấn, cổng; giật mình thì chạy ra xa.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getMap, T, TILE } from "@tien-gioi/shared";
import { CritterHost, CRITTERS_APPROVED, crittersSwitch } from "./critter-gate";
import { CRITTER_MAX, CRITTER_TEX, CritterLayer } from "./critter-layer";
import {
  AWAY_MS,
  canSwim,
  Critter,
  CRITTER_CELL,
  CRITTER_R,
  HABITS,
  homeAt,
  SCARE_DIST,
  speciesOf,
  type Home,
} from "./critter-plan";
import { createCritters } from "./critter-pack";
import { CRITTER_ROWS, CRITTER_SHEET } from "./critter-sheet";

const MAPS = [...new Set(CRITTER_ROWS.flatMap((r) => r.maps as readonly string[]))];
const FAR = -9999;
const homes = (id: string): Home[] => {
  const map = getMap(id)!;
  const out: Home[] = [];
  for (let y = 0; y * CRITTER_CELL < map.worldH; y++)
    for (let x = 0; x * CRITTER_CELL < map.worldW; x++) {
      const h = homeAt(map, speciesOf(id), x, y);
      if (h) out.push(h);
    }
  return out;
};
const rowOf = (code: string) => CRITTER_ROWS.findIndex((r) => r.code === code);
/** Một con của loài `code` ở bản đồ có loài đó. */
const one = (code: string) => {
  const id = CRITTER_ROWS[rowOf(code)]!.maps[0]!;
  const map = getMap(id)!;
  return {
    map,
    c: new Critter(
      map,
      homes(id).find((h) => h.row === rowOf(code))!,
      0,
    ),
  };
};

/** Mọi con của loài `code` ở mọi bản đồ có loài đó. */
const every = (code: string) =>
  (CRITTER_ROWS[rowOf(code)]!.maps as readonly string[]).flatMap((id) =>
    homes(id)
      .filter((h) => h.row === rowOf(code))
      .map((h) => ({ map: getMap(id)!, c: new Critter(getMap(id)!, h, 0) })),
  );

describe("tệp sinh", () => {
  it("bảng loài và tờ hình khớp bản sinh từ hình gốc", async () => {
    const { tepGame, toGame, TO_GAME } = (await import(
      /* @vite-ignore */ new URL("../../../scripts/sinh-vat/gen-sinh-vat.mjs", import.meta.url).href
    )) as {
      tepGame: () => string;
      toGame: () => { toPNG: () => Uint8Array };
      TO_GAME: string;
    };
    expect(fs.readFileSync(TO_GAME).equals(toGame().toPNG())).toBe(true);
    const file = fileURLToPath(new URL("./critter-sheet.ts", import.meta.url));
    // Prettier định dạng tệp trong repo: so bỏ khoảng trắng
    const flat = (s: string) => s.replace(/[\s,]+/g, "");
    expect(flat(fs.readFileSync(file, "utf-8"))).toBe(flat(tepGame()));
  });

  it("loài nào cũng có cách cư xử, bản đồ nào cũng có thật", () => {
    for (const r of CRITTER_ROWS) expect(HABITS[r.code], r.code).toBeDefined();
    for (const id of MAPS) expect(getMap(id), id).toBeDefined();
    expect(speciesOf("constructor")).toEqual([]);
  });
});

describe("chỗ ở", () => {
  it("loài nào cũng thật sự có mặt ở mọi bản đồ đã khai", () => {
    const thieu = CRITTER_ROWS.flatMap((r, i) =>
      r.maps.filter((id) => !homes(id).some((h) => h.row === i)).map((id) => `${r.code} ${id}`),
    );
    expect(thieu).toEqual([]);
  });

  it.each(MAPS)(
    "%s: có con vật, tất định, ở chỗ trống không khuất sau cây, ngoài trấn / cổng / hang trùm",
    (id) => {
      const map = getMap(id)!;
      const all = homes(id);
      expect(all.length).toBeGreaterThan(3);
      expect(homes(id)).toEqual(all);
      for (const h of all) {
        if (h.row === rowOf("SV-08")) {
          expect(canSwim(map, h.x, h.y)).toBe(true);
          continue;
        }
        expect(map.circleBlocked(h.x, h.y, CRITTER_R)).toBe(false);
        expect(map.inSafe(h.x, h.y)).toBe(false);
        for (const j of [1, 2])
          expect(map.tileAt(Math.floor(h.x / TILE), Math.floor(h.y / TILE) + j)).not.toBe(T.Tree);
        const l = map.lairPx;
        if (l) expect(Math.hypot(h.x - l.x, h.y - l.y)).toBeGreaterThan(l.r);
        expect(CRITTER_ROWS[h.row]!.maps as readonly string[]).toContain(id);
      }
    },
  );

  it("ô không có nước thì cá nhường chỗ: thêm cá không làm vắng ô nào", () => {
    const map = getMap("lac_ha")!;
    const [ca, se] = [rowOf("SV-08"), rowOf("SV-02")];
    let n = 0;
    for (let y = 0; y * CRITTER_CELL < map.worldH; y++)
      for (let x = 0; x * CRITTER_CELL < map.worldW; x++)
        if (homeAt(map, [se], x, y)) {
          n++;
          expect(homeAt(map, [ca, se], x, y), `ô ${x}, ${y}`).not.toBeNull();
        }
    expect(n).toBeGreaterThan(5);
  });

  it("thỏ tuyết không ở bản đồ có quái Linh Thố (khỏi nhầm cảnh với quái)", () => {
    for (const id of CRITTER_ROWS[rowOf("SV-04")]!.maps)
      expect(getMap(id)!.monsterCapOf("tho")).toBe(0);
  });

  it.each(["SV-05", "SV-07", "SV-09"])("%s chỉ ở gần nước", (code) => {
    for (const { map, c } of every(code)) {
      const h = c.home;
      let wet = false;
      for (let j = -4; j <= 4; j++)
        for (let i = -4; i <= 4; i++)
          wet ||= map.tileAt(Math.floor(h.x / TILE) + i, Math.floor(h.y / TILE) + j) === T.Water;
      expect(wet).toBe(true);
    }
  });
});

describe("cách cư xử", () => {
  it.each(["SV-04", "SV-05", "SV-06", "SV-10"])(
    "%s: đi dạo không vào vật cản, không rời chỗ ở quá xa (mọi con)",
    (code) => {
      let moved = 0;
      for (const { map, c } of every(code))
        for (let t = 0; t < 60_000; t += 100) {
          c.step(t, 100, FAR, FAR);
          if (c.state === "walk") moved++;
          if (map.circleBlocked(c.x, c.y, CRITTER_R - 2)) throw new Error(`vướng ${c.x}, ${c.y}`);
          if (Math.hypot(c.x - c.home.x, c.y - c.home.y) > 90) throw new Error("đi quá xa");
          if (c.frame >= 4 !== (c.state === "walk")) throw new Error(`sai khung ${c.frame}`);
        }
      expect(moved).toBeGreaterThan(200);
    },
  );

  it.each(["SV-04", "SV-05", "SV-06", "SV-10"])(
    "%s: người chơi tới gần thì chạy ra xa, không xuyên vật cản (mọi con)",
    (code) => {
      let [fled, all] = [0, 0];
      for (const { map, c } of every(code)) {
        c.step(0, 16, FAR, FAR);
        const [px, py] = [c.x - 30, c.y];
        for (let t = 16; t < 2500; t += 32) {
          c.step(t, 32, px, py);
          if (map.circleBlocked(c.x, c.y, CRITTER_R - 2)) throw new Error(`vướng ${c.x}, ${c.y}`);
          if (Math.hypot(c.x - px, c.y - py) < 28) throw new Error("lao vào người chơi");
        }
        all++;
        if (Math.hypot(c.x - px, c.y - py) > SCARE_DIST) fled++;
      }
      expect(fled / all).toBeGreaterThan(0.9); // số còn lại kẹt giữa vật cản nên đứng im
    },
  );

  it.each(["SV-02", "SV-03", "SV-09"])(
    "%s: bay vút lên rồi khuất, chờ người chơi đi xa mới về đúng chỗ cũ",
    (code) => {
      const { c } = one(code);
      for (let t = 0; t < 1000; t += 16) c.step(t, 16, FAR, FAR);
      expect(c.alpha).toBeGreaterThan(0.9);
      const [px, py] = [c.home.x + 20, c.home.y];
      let top = 0;
      let t = 1000;
      for (; t < 5000; t += 16) {
        c.step(t, 16, px, py);
        top = Math.max(top, c.z);
      }
      expect(top).toBeGreaterThan(100);
      expect(c.state).toBe("away");
      expect(c.alpha).toBeLessThan(0.02);
      for (; t < 5000 + AWAY_MS * 2; t += 50) {
        c.step(t, 50, px, py);
        expect(c.state).toBe("away");
      } // người chơi còn đứng đó
      for (const end = t + 4000; t < end; t += 16) c.step(t, 16, FAR, FAR);
      expect([c.x, c.y, c.z, c.state]).toEqual([c.home.x, c.home.y, 0, "rest"]);
      expect(c.alpha).toBeGreaterThan(0.9);
    },
  );

  it("cá không bao giờ lên bờ, có quẫy đủ bốn khung, có lượn; người chơi tới gần thì lượn ra xa", () => {
    let [leaps, glides, fled] = [0, 0, 0];
    const all = every("SV-08");
    for (const { map, c } of all) {
      const seen = new Set<number>();
      let t = 0;
      for (; t < 90_000; t += 40) {
        c.step(t, 40, FAR, FAR);
        if (!canSwim(map, c.x, c.y)) throw new Error(`lên bờ ${c.x}, ${c.y}`);
        if (c.z !== 0) throw new Error("cá không bay");
        if (c.state === "walk") seen.add(c.frame);
        else if (c.frame > 3) throw new Error("lượn mà chiếu khung quẫy");
        if (c.state === "glide") glides++;
      }
      if ([4, 5, 6, 7].every((k) => seen.has(k))) leaps++;
      while (c.state !== "rest") c.step((t += 40), 40, FAR, FAR);
      const [px, py] = [c.x - 30, c.y];
      for (const end = t + 4000; t < end; t += 40) {
        c.step(t, 40, px, py);
        if (!canSwim(map, c.x, c.y)) throw new Error("lên bờ khi trốn");
      }
      if (Math.hypot(c.x - px, c.y - py) > 45) fled++;
    }
    expect(all.length).toBeGreaterThan(5);
    expect(leaps / all.length).toBeGreaterThan(0.8);
    expect(glides).toBeGreaterThan(100);
    expect(fled / all.length).toBeGreaterThan(0.7);
  });

  it("cá đang lượn dạo cũng giật mình ngay khi người chơi tới gần", () => {
    let [seen, ok] = [0, 0];
    for (const { c } of every("SV-08")) {
      let t = 0;
      while (c.state !== "glide" && t < 60_000) c.step((t += 40), 40, FAR, FAR);
      c.step((t += 40), 40, FAR, FAR);
      if (c.state !== "glide") continue;
      seen++;
      const [px, py, x, y] = [c.x - 30, c.y, c.x, c.y];
      for (let i = 0; i < 10; i++) c.step((t += 40), 40, px, py);
      // lượn dạo 16 px/s chỉ đi được ~6 px trong 0,4 s; trốn 80 px/s thì ~30 px
      if (Math.hypot(c.x - x, c.y - y) > 20) ok++;
    }
    expect(seen).toBeGreaterThan(5);
    expect(ok / seen).toBeGreaterThan(0.6);
  });

  it.each(["SV-01", "SV-07"])("%s bay là là trên đất rồi lại đáp", (code) => {
    const { c } = one(code);
    let [air, down] = [0, 0];
    for (let t = 0; t < 60_000; t += 16) {
      c.step(t, 16, FAR, FAR);
      expect(c.z).toBeLessThan(20);
      if (c.z > 8) air++;
      if (c.z < 0.5) down++;
    }
    expect(air).toBeGreaterThan(300);
    expect(down).toBeGreaterThan(100);
  });
});

/** Cảnh giả: đếm hình còn sống. */
function fakeScene(view: { x: number; y: number; width: number; height: number }, ready = true) {
  let alive = 0;
  const shown = new Set<object>();
  const image = () => {
    alive++;
    const im: Record<string, unknown> = {};
    for (const k of [
      "setOrigin",
      "setVisible",
      "setPosition",
      "setFrame",
      "setFlipX",
      "setAlpha",
      "setDepth",
    ])
      im[k] = () => im;
    im.setVisible = (v: boolean) => (v ? shown.add(im) : shown.delete(im), im);
    im.destroy = () => alive--;
    return im;
  };
  const scene = {
    textures: { exists: (k: string) => ready && k === CRITTER_TEX },
    cameras: { main: { worldView: view } },
    add: { image },
  } as never;
  return { scene, view, alive: () => alive, visible: () => shown.size };
}

describe("lớp vẽ", () => {
  const map = getMap("lac_ha")!;
  it("không quá trần ở khung nhìn lớn nhất, gỡ con đã ra xa, huỷ là sạch", () => {
    const s = fakeScene({ x: 0, y: 0, width: 1900, height: 1100 });
    const layer = new CritterLayer(s.scene, map, speciesOf("lac_ha"));
    let most = 0;
    for (let i = 0; i < 400; i++) {
      s.view.x = (i * 37) % Math.max(1, map.worldW - 1900);
      s.view.y = (i * 23) % Math.max(1, map.worldH - 1100);
      layer.step(i * 16, 16, FAR, FAR);
      most = Math.max(most, layer.count);
      expect(s.alive()).toBe(layer.count * 2);
    }
    expect(most).toBeGreaterThan(4);
    expect(most).toBeLessThanOrEqual(CRITTER_MAX);
    s.view.x = 1e6;
    layer.step(1e5, 16, FAR, FAR);
    expect(s.alive()).toBe(0);
    s.view.x = 0;
    layer.step(1e5, 16, FAR, FAR);
    layer.destroy();
    expect([s.alive(), layer.count]).toEqual([0, 0]);
  });

  it("thỏ tuyết có bóng cả khi đứng yên, chim đứng thì không", () => {
    const shades = (id: string, code: string) => {
      const s = fakeScene({ x: 0, y: 0, width: 1e5, height: 1e5 });
      const layer = new CritterLayer(s.scene, getMap(id)!, [rowOf(code)]);
      for (let t = 0; t < 400; t += 16) layer.step(t, 16, FAR, FAR);
      expect(layer.critters.every((c) => c.z === 0)).toBe(true);
      return [s.visible(), layer.count];
    };
    const [tho, nTho] = shades("han_van", "SV-04");
    expect(tho).toBe(nTho! * 2);
    const [se, nSe] = shades("lang_hoang", "SV-02");
    expect(se).toBe(nSe);
  });

  it("ảnh chưa giải mã xong thì chưa tạo hình", () => {
    const s = fakeScene({ x: 0, y: 0, width: 1900, height: 1100 }, false);
    new CritterLayer(s.scene, map, speciesOf("lac_ha")).step(0, 16, FAR, FAR);
    expect(s.alive()).toBe(0);
  });
});

describe("nạp hình theo bản đồ", () => {
  afterEach(() => vi.unstubAllGlobals());
  function gia() {
    const imgs: { onload?: () => void }[] = [];
    vi.stubGlobal(
      "Image",
      class {
        onload?: () => void;
        src = "";
        constructor() {
          imgs.push(this);
        }
      },
    );
    const tex = new Map<string, { h: number; frames: number[]; cat: number[] }>();
    const scene = {
      textures: {
        exists: (k: string) => tex.has(k),
        remove: (k: string) => tex.delete(k),
        createCanvas: (k: string, _w: number, h: number) => {
          const t = { h, frames: [] as number[], cat: [] as number[] };
          tex.set(k, t);
          return {
            context: { drawImage: (_i: unknown, _x: number, y: number) => t.cat.push(y) },
            add: (f: number) => t.frames.push(f),
            refresh() {},
          };
        },
      },
    };
    return { scene: scene as never, tex, imgs };
  }

  it("chỉ giữ hàng của loài có ở bản đồ, số khung theo tờ gốc; gỡ lớp là gỡ hình", () => {
    const g = gia();
    const rows = speciesOf("kiem_trach");
    const lop = createCritters(g.scene, getMap("kiem_trach")!)!;
    g.imgs[0]!.onload!();
    const t = g.tex.get(CRITTER_TEX)!;
    expect(rows.length).toBeLessThan(CRITTER_ROWS.length);
    expect(t.h).toBe(rows.length * CRITTER_SHEET.h);
    expect(t.cat).toEqual(rows.map((r) => r * CRITTER_SHEET.h));
    expect(t.frames).toEqual(
      rows.flatMap((r) =>
        Array.from({ length: CRITTER_SHEET.cols }, (_, i) => r * CRITTER_SHEET.cols + i),
      ),
    );
    lop.destroy();
    expect(g.tex.size).toBe(0);
  });

  it("đổi bản đồ khi ảnh cũ chưa giải mã xong: ảnh cũ về sau không dựng nhầm", () => {
    const g = gia();
    createCritters(g.scene, getMap("kiem_trach")!)!.destroy();
    g.imgs[0]!.onload!();
    expect(g.tex.size).toBe(0);
    createCritters(g.scene, getMap("han_van")!);
    g.imgs[0]!.onload!();
    expect(g.tex.size).toBe(0);
    g.imgs[1]!.onload!();
    expect(g.tex.get(CRITTER_TEX)!.h).toBe(speciesOf("han_van").length * CRITTER_SHEET.h);
  });
});

describe("cổng", () => {
  const Q = { tier: "mid" as const, reducedMotion: false };
  const mapA = getMap("lac_ha")!;
  const mapB = getMap("han_van")!;
  const flush = () => new Promise((r) => setTimeout(r, 0));
  const setup = (search: string) => {
    const layers: { step: ReturnType<typeof vi.fn>; destroy: ReturnType<typeof vi.fn> }[] = [];
    const createCritters = vi.fn(() => {
      const l = { step: vi.fn(), destroy: vi.fn() };
      layers.push(l);
      return l as never;
    });
    const load = vi.fn(() => Promise.resolve({ createCritters }));
    const host = new CritterHost(search, load);
    const step = (map = mapA, q: { tier: "low" | "mid"; reducedMotion: boolean } = Q) =>
      host.step({} as never, map, q, 0, 16, 0, 0);
    return { host, step, load, layers };
  };

  it("đã duyệt (mục 106): mặc định bật; `?sinhvat=0` tắt, không tải chunk", () => {
    expect(CRITTERS_APPROVED).toBe(true);
    expect(crittersSwitch("")).toBe(true);
    expect(crittersSwitch("?sinhvat=0")).toBe(false);
    expect(crittersSwitch("?a=2&sinhvat=1")).toBe(true);
    // script kiểm (`?debug`) cần cảnh tĩnh: phải tự xin mới có
    expect(crittersSwitch("?debug=1")).toBe(false);
    expect(crittersSwitch("?debug=1&sinhvat=1")).toBe(true);
    const { step, load } = setup("?sinhvat=0");
    step();
    expect(load).not.toHaveBeenCalled();
    const b = setup("");
    b.step();
    expect(b.load).toHaveBeenCalledTimes(1);
  });

  it("bậc Thấp / giảm chuyển động: không tải; đang chạy mà đổi sang thì gỡ, đổi lại thì dựng lại", async () => {
    const { step, load, layers, host } = setup("?sinhvat=1");
    step(mapA, { tier: "low", reducedMotion: false });
    step(mapA, { tier: "mid", reducedMotion: true });
    expect(load).not.toHaveBeenCalled();
    step();
    step();
    await flush();
    step();
    expect(load).toHaveBeenCalledTimes(1);
    expect(layers[0]!.step).toHaveBeenCalledTimes(1);
    step(mapA, { tier: "low", reducedMotion: false });
    expect(layers[0]!.destroy).toHaveBeenCalledTimes(1);
    expect(host.layer).toBeNull();
    step();
    expect(layers).toHaveLength(2);
  });

  it("đổi bản đồ: gỡ lớp cũ, dựng lớp mới; tải lỗi thì im và không thử lại", async () => {
    const { step, layers } = setup("?sinhvat=1");
    step();
    await flush();
    step();
    step(mapB);
    expect(layers).toHaveLength(2);
    expect(layers[0]!.destroy).toHaveBeenCalledTimes(1);
    const bad = vi.fn(() => Promise.reject(new Error("mạng")));
    const h = new CritterHost("?sinhvat=1", bad);
    for (let i = 0; i < 3; i++) {
      h.step({} as never, mapA, Q, 0, 16, 0, 0);
      await flush();
    }
    expect(bad).toHaveBeenCalledTimes(1);
  });
});
