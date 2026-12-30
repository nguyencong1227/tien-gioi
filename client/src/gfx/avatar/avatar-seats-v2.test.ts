// Chỗ ngồi của gói TÁM HƯỚNG (#2004): đám đông 50 người kiểu bot, trang / ô đúng cỡ v2, tờ lớp thật của gói thử v2. Chỉ số: số hàng bị gỡ trong 10 s cuối.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { type AvatarState } from "@tien-gioi/shared";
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

/** Cảnh giả tối thiểu: texture trang + hoạt ảnh (chỉ ghi nhớ). */
function fakeScene(): AvatarControllerScene {
  const pages = new Set<string>();
  const anims = new Set<string>();
  const tex = (): PageTexture => ({
    getContext: () => ({
      createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: () => undefined,
    }),
    add: () => undefined,
    remove: () => true,
    refresh: () => undefined,
  });
  const texs = new Map<string, PageTexture>();
  return {
    textures: {
      createCanvas: (k) => {
        pages.add(k);
        const t = tex();
        texs.set(k, t);
        return t;
      },
      get: (k) => texs.get(k)!,
      exists: (k) => pages.has(k),
      remove: (k) => void (pages.delete(k), texs.delete(k)),
    },
    anims: {
      exists: (k) => anims.has(k),
      create: (c: Parameters<AnimsApi["create"]>[0]) => void anims.add(c.key),
      remove: (k) => void anims.delete(k),
    },
  };
}

import {
  AVATAR_SEAT_HYSTERESIS_PX,
  AVATAR_TIER_BUDGET,
  AVATAR_V2_PAD,
  AVATAR_V2_SEATS_PER_PAGE,
} from "./avatar-system";
import { AVATAR_SEAT_HOLD_MS } from "./avatar-controller";
import { paddedCell } from "./compose";
const D8 = ["right", "down_right", "down", "down_left", "left", "up_left", "up", "up_right"];
function crowd(pages: number, seats: number, v2: boolean) {
  const cell = v2 ? paddedCell(anchors.frame, AVATAR_V2_PAD) : anchors.frame;
  const ctl = new AvatarController({
    scene: fakeScene(),
    assets: (k, st) => assetsFor(k, st),
    cell,
    pad: v2 ? AVATAR_V2_PAD : undefined,
    pageW: cell.w * (v2 ? 16 : 25),
    pageH: cell.h * 8,
    maxPages: pages,
    budgetMs: 1000,
    maxRows: 100,
    minUploadGapMs: 0,
    maxSeats: seats,
    seatHysteresis: AVATAR_SEAT_HYSTERESIS_PX,
    seatMinHoldMs: AVATAR_SEAT_HOLD_MS,
  });
  const dirs = (v2 ? D8 : ["right", "down", "left", "up"]) as never[];
  const users: AvatarUser[] = Array.from({ length: 50 }, () => ({}));
  let at10 = 0;
  for (let t = 0; t <= 30000; t += 50) {
    if (t === 20000) at10 = ctl.stats().evicted;
    for (let i = 0; i < 50; i++) {
      const dir = dirs[(i + Math.floor(t / (1200 + (i % 5) * 300))) % dirs.length]!;
      const slashing = t % 5000 < 220 && i % 5 === Math.floor(t / 1000) % 5;
      ctl.bind(users[i]!, `L${i}`, slashing ? "slash" : "walk", dir, t, -i * 8);
    }
    ctl.tick(t);
  }
  const s = ctl.stats();
  return { pages, seats, v2, evicted10s: s.evicted - at10, holdTimeouts: s.holdTimeouts };
}
describe("chỗ ngồi gói v2: đám đông 50 người không chen nhau gỡ hàng", () => {
  for (const tier of ["low", "mid", "high"] as const) {
    it(`bậc ${tier}: ${AVATAR_V2_SEATS_PER_PAGE} người / trang gỡ ít hàng, còn số chỗ của bản 1 thì gỡ nhiều`, () => {
      const b = AVATAR_TIER_BUDGET[tier];
      const now = crowd(b.maxPages, b.maxPages * AVATAR_V2_SEATS_PER_PAGE, true);
      const old = crowd(b.maxPages, b.seats, true);
      expect(now.evicted10s).toBeLessThanOrEqual(b.maxPages * 4);
      expect(old.evicted10s).toBeGreaterThan(now.evicted10s * 3);
      expect(now.holdTimeouts).toBe(0);
    }, 120_000);
  }
});
