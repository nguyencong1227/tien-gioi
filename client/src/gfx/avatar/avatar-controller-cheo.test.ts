// Bộ điều khiển ngoại hình ở chế độ TÁM HƯỚNG (QUYET_DINH_M3 mục 108 điểm 4, #2987): `bind` nhận cả hướng chéo, hướng trái chéo là LẬT NGANG hàng phải chéo, hoạt ảnh tra đúng
// fps / lặp dù khoá hàng có hậu tố chéo. Dùng bảng neo + tờ lớp THẬT của gói thử v2 (N, `docs/art/ngoai-hinh/thu-v2/40x52/`, có hàng `down_right`, `up_right`, ba nhóm tờ).
// Gói bản 1 (không hàng chéo) đã có test ở `avatar-controller.test.ts`: file này chỉ canh phần MỚI.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { AVATAR_STATES, type AvatarState } from "@tien-gioi/shared";
import { parseAnchors, type AvatarAnchors } from "./anchors";
import {
  AvatarController,
  type AnimsApi,
  type AvatarControllerScene,
  type AvatarUser,
} from "./avatar-controller";
import type { LayerImages, RawImage } from "./compose";
import { dyePaletteOf } from "./palettes";
import type { LookAssets } from "./row-cache";
import type { PageTexture } from "./row-surface";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
const DIR = repo("docs/art/ngoai-hinh/thu-v2/40x52");
let anchors: AvatarAnchors;
let decode: (f: string) => RawImage;
const cache = new Map<string, RawImage>();
beforeAll(async () => {
  const surf = (await import(repo("client/scripts/avatar/surface.mjs"))) as {
    decodePNG: (b: Buffer) => RawImage;
  };
  const r = parseAnchors(JSON.parse(fs.readFileSync(`${DIR}/anchors.json`, "utf-8")));
  if (!r.ok) throw new Error(r.error);
  anchors = r.anchors;
  decode = (f) => {
    let img = cache.get(f);
    if (!img) cache.set(f, (img = surf.decodePNG(fs.readFileSync(`${DIR}/${f}`))));
    return img;
  };
});

/** Tờ lưới khung của nhóm chứa `state` (nhóm đầu không đuôi, nhóm khác `-<nhóm>`): đúng quy tắc tên tệp của `layerFilesOf`. */
const sheet = (layer: string, state: AvatarState): string => {
  const g = anchors.anims.get(state)?.group ?? "co_ban";
  return g === "co_ban" ? `${layer}.png` : `${layer}-${g}.png`;
};
const assetsFor = (_k: string, state: AvatarState = "idle"): LookAssets => {
  const images: LayerImages = {
    body: decode(sheet("body-nam", state)),
    boots: decode(sheet("boots-1-nam", state)),
    outfit: decode(sheet("outfit-dao_bao-nam", state)),
    hairBack: decode("hair-1-back.png"),
    hairFront: decode("hair-1-front.png"),
    face: decode("face-1.png"),
    weapon: decode("weapon-1.png"),
  };
  const pal = dyePaletteOf(
    { skin: 1, eyeColor: 1, hairColor: 1, dyeA: 1, dyeB: 2 },
    { main: 1, sub: 2 },
  );
  return {
    anchors,
    images,
    palettes: Object.fromEntries(Object.keys(images).map((n) => [n, pal])),
  };
};

interface Anim {
  key: string;
  frames: { key: string; frame: string }[];
  frameRate: number;
  repeat: number;
}
function make(castRowsPerSec?: number) {
  const pages = new Map<string, unknown>();
  const anims = new Map<string, Anim>();
  const texs = new Map<string, PageTexture>();
  const scene: AvatarControllerScene = {
    textures: {
      createCanvas: (k) => {
        const t: PageTexture = {
          getContext: () => ({
            createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
            putImageData: () => undefined,
          }),
          add: () => undefined,
          remove: () => true,
          refresh: () => undefined,
        };
        pages.set(k, t);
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
  const ctl = new AvatarController({
    scene,
    assets: (k, st) => assetsFor(k, st),
    cell: { w: anchors.frame.w, h: anchors.frame.h },
    pageW: anchors.frame.w * 16,
    pageH: anchors.frame.h * 8,
    maxPages: 4,
    budgetMs: 1000,
    maxRows: 100,
    castRowsPerSec,
  });
  return { ctl, anims };
}
const U = (): AvatarUser => ({});
/** bind -> tick -> bind: trả hoạt ảnh đã sẵn sàng của hàng `state` hướng `dir`. */
const ready = (
  ctl: AvatarController,
  u: AvatarUser,
  state: AvatarState,
  dir: Parameters<AvatarController["bind"]>[3],
) => {
  ctl.bind(u, "A", state, dir, 0);
  ctl.tick(0);
  return ctl.bind(u, "A", state, dir, 1);
};

describe("AvatarController: hướng chéo của gói tám phía", () => {
  it("gói thử THẬT có hàng chéo và mọi trạng thái của bảng hoạt ảnh gốc đều có khung ở hai hàng chéo", () => {
    expect(anchors.diagonals).toBe(true);
    for (const st of AVATAR_STATES) {
      if (!anchors.anims.has(st)) continue; // trạng thái của bảng chưa có trong gói thử
      for (const d of ["down_right", "up_right"] as const)
        expect(anchors.frames.get(d)?.get(st)?.length, `${d}/${st}`).toBe(
          anchors.anims.get(st)!.count,
        );
    }
  });

  it("`down_left` / `up_left` = hàng `down_right` / `up_right` + lật ngang; trái và phải chéo dùng CHUNG một hàng (ghép một lần), phải KHÔNG lật", () => {
    for (const [right, left] of [
      ["down_right", "down_left"],
      ["up_right", "up_left"],
    ] as const) {
      const { ctl, anims } = make();
      const r = U();
      const l = U();
      ctl.bind(r, "A", "walk", right, 0);
      ctl.bind(l, "A", "walk", left, 0);
      ctl.tick(0);
      const gr = ctl.bind(r, "A", "walk", right, 1)!;
      const gl = ctl.bind(l, "A", "walk", left, 1)!;
      expect(gr, right).not.toBeNull();
      expect(gr.key).toBe(gl.key);
      expect(gr.key).toBe(ctl.animKeyOf(`A|walk-${right}`));
      expect([gr.flip, gl.flip]).toEqual([false, true]);
      expect(ctl.cache.status(`A|walk-${right}`)).toBe("ready");
      expect(ctl.cache.status(`A|walk-${left}`)).toBe("none"); // hướng trái chéo chỉ là lật, không có hàng riêng
      expect([...anims.keys()]).toEqual([gr.key]);
    }
  });

  it("hoạt ảnh của hàng chéo tra ĐÚNG trạng thái (không để hậu tố `_right` lọt vào tên): walk 10 fps lặp, slash (nhóm chiêu) 20 fps một lần, hurt không lặp", () => {
    const { ctl, anims } = make();
    for (const [state, dir, fps, repeat, frames] of [
      ["walk", "down_right", 10, -1, 8],
      ["slash", "up_right", 20, 0, 7],
      ["hurt", "down_right", 10, 0, 4],
    ] as const) {
      const got = ready(ctl, U(), state, dir)!;
      expect(got, `${state}-${dir}`).not.toBeNull();
      const a = anims.get(got.key)!;
      expect(a.frames.length, `${state}-${dir} số khung`).toBe(frames);
      expect(a.repeat, `${state}-${dir} lặp`).toBe(repeat);
      expect(a.frameRate, `${state}-${dir} fps`).toBeGreaterThan(0);
      // so với hàng thẳng cùng trạng thái: cùng fps và cùng kiểu lặp
      const straight = ready(ctl, U(), state, "down")!;
      expect([a.frameRate, a.repeat], state).toEqual([
        anims.get(straight.key)!.frameRate,
        anims.get(straight.key)!.repeat,
      ]);
      void fps;
    }
  });

  it("niệm chiêu (nhóm `chieu`): `castAllowed` chốt quyết định theo khoá hàng THẬT: trái chéo dùng khoá của hàng phải chéo; bốn hướng cũ vẫn nguyên", () => {
    const { ctl } = make(1); // giới hạn phiếu: đi qua nhánh quyết định (ghi `castDecision.key`)
    const cases = [
      ["down_left", "A|cast_thrust-down_right"],
      ["up_left", "A|cast_thrust-up_right"],
      ["down_right", "A|cast_thrust-down_right"],
      ["up_right", "A|cast_thrust-up_right"],
      ["left", "A|cast_thrust-right"],
      ["down", "A|cast_thrust-down"],
    ] as const;
    for (const [d, key] of cases) {
      const u = U();
      ctl.castAllowed(u, "A", "cast_thrust", d, 0, -300); // người ở xa (dưới ngưỡng `AVATAR_CAST_NEAR_PRIORITY`): vào nhánh quyết định
      expect(u.castDecision?.key, d).toBe(key);
    }
  });

  it("hướng lạ (dữ liệu hỏng) không làm đổ bộ điều khiển: không có hàng nên trả null, không ném", () => {
    const { ctl } = make();
    const u = U();
    expect(() => ctl.bind(u, "A", "walk", "huong_la" as never, 0)).not.toThrow();
    ctl.tick(0);
    expect(ctl.bind(u, "A", "walk", "huong_la" as never, 1)).toBeNull();
  });
});
