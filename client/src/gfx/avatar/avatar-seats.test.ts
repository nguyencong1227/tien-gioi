// Chỗ ngồi của bộ điều khiển ngoại hình theo lớp (#2137): thiếu chỗ trong trang thì người xa nhất vẽ bản dựng sẵn thay vì cả đám đông chen nhau gỡ / ghép hàng liên tục.
// Chạy `AvatarController` THẬT trên cảnh giả (textures + anims), bảng neo + PNG thật của mẫu L0; ca đám đông mô phỏng đúng kiểu bot của `client/scripts/avatar-driver.mjs`
// (50 người, 50 ngoại hình, đi lại đổi hướng, thỉnh thoảng chém) ở đúng cỡ trang / số trang của bậc Thấp.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import type { AvatarDir, AvatarState } from "@tien-gioi/shared";
import { parseAnchors } from "./anchors";
import { AVATAR_SEAT_HYSTERESIS_PX, AVATAR_TIER_BUDGET } from "./avatar-system";
import {
  AVATAR_SEAT_HOLD_MS,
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
const assetsFor = (): LookAssets => {
  const pal = dyePaletteOf(
    { skin: 1, eyeColor: 1, hairColor: 1, dyeA: 1, dyeB: 2 },
    { main: 1, sub: 2 },
  );
  return { ...base, palettes: Object.fromEntries(Object.keys(base.images).map((n) => [n, pal])) };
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

const makeCtl = (o: {
  maxSeats?: number;
  maxPages?: number;
  seatHysteresis?: number;
  seatMinHoldMs?: number;
  pageCols?: number;
  pageLines?: number;
}) =>
  new AvatarController({
    scene: fakeScene(),
    assets: () => assetsFor(),
    cell,
    pageW: cell.w * (o.pageCols ?? 21),
    pageH: cell.h * (o.pageLines ?? 8),
    maxPages: o.maxPages ?? 2,
    budgetMs: 1000,
    maxRows: 100,
    minUploadGapMs: 0,
    maxSeats: o.maxSeats,
    seatHysteresis: o.seatHysteresis,
    seatMinHoldMs: o.seatMinHoldMs,
  });

describe("chỗ ngồi: hết chỗ thì người xa vẽ bản dựng sẵn, không xin hàng", () => {
  it("người thứ N+1 (ưu tiên thấp) không có chỗ: bind trả null, KHÔNG xin hàng (không tốn ghép / trang); người có chỗ vẫn hiện bình thường", () => {
    const ctl = makeCtl({ maxSeats: 2 });
    const us: AvatarUser[] = [{}, {}, {}];
    us.forEach((u, i) => ctl.bind(u, `L${i}`, "walk", "down", 0, -i)); // ưu tiên -0, -1, -2
    for (let t = 0; t < 4; t++) ctl.tick(t); // khung tạo trang mới chỉ ghép một hàng (#2136): cần vài khung
    expect(us.map((u) => u.seatedAt !== undefined)).toEqual([true, true, false]);
    expect(ctl.bind(us[0]!, "L0", "walk", "down", 10, 0)).not.toBeNull();
    expect(ctl.bind(us[1]!, "L1", "walk", "down", 10, -1)).not.toBeNull();
    expect(ctl.bind(us[2]!, "L2", "walk", "down", 10, -2)).toBeNull();
    expect(us[2]!.want).toBeUndefined(); // chưa từng xin hàng
    expect(ctl.cache.status("L2|walk-down")).toBe("none");
    const st = ctl.stats();
    expect([st.seated, st.seatCap, st.composed]).toEqual([2, 2, 2]);
  });

  it("có người rời (unbind) thì người đang chờ chỗ được chỗ ở lần bind kế; unbind người không có chỗ không đụng số người ngồi", () => {
    const ctl = makeCtl({ maxSeats: 1 });
    const a: AvatarUser = {};
    const b: AvatarUser = {};
    ctl.bind(a, "A", "idle", "down", 0, 0);
    expect(ctl.bind(b, "B", "idle", "down", 0, -5)).toBeNull();
    ctl.unbind(b);
    expect(ctl.stats().seated).toBe(1);
    ctl.unbind(a);
    expect(ctl.stats().seated).toBe(0);
    ctl.bind(b, "B", "idle", "down", 1, -5);
    for (let t = 1; t < 4; t++) ctl.tick(t);
    expect(ctl.bind(b, "B", "idle", "down", 5, -5)).not.toBeNull();
  });

  it("không truyền maxSeats: vô hạn (hành vi cũ), ai cũng có chỗ", () => {
    const ctl = makeCtl({});
    for (let i = 0; i < 30; i++) ctl.bind({}, `L${i}`, "idle", "down", 0, -i);
    expect(ctl.stats().seated).toBe(30);
    expect(ctl.stats().seatCap).toBe(0);
  });

  it("maxSeats = 0 (hoặc không phải số): không ai có chỗ, không ném lỗi", () => {
    for (const cap of [0, -3, Number.NaN]) {
      const ctl = makeCtl({ maxSeats: cap });
      const u: AvatarUser = {};
      expect(() => ctl.bind(u, "A", "idle", "down", 0, 0)).not.toThrow();
      expect(ctl.bind(u, "A", "idle", "down", 1000, 0), `cap=${cap}`).toBeNull();
      expect(ctl.stats().seated).toBe(0);
    }
  });
});

describe("chỗ ngồi: người gần cướp chỗ người xa, có đệm chống nhấp nháy", () => {
  /** Cho `n` người ngồi, ghép + tải hàng xong, rồi `bind` lại để `shown` được đặt (cảnh đang phát hoạt ảnh của hàng). Mốc thời gian vẫn ~0 (ngồi từ t = 0). */
  const sit = (ctl: AvatarController, n: number, prio: (i: number) => number) => {
    const us: AvatarUser[] = [];
    for (let i = 0; i < n; i++) {
      const u: AvatarUser = {};
      us.push(u);
      ctl.bind(u, `L${i}`, "walk", "down", 0, prio(i));
    }
    for (let t = 0; t < 4; t++) ctl.tick(t);
    us.forEach((u, i) => ctl.bind(u, `L${i}`, "walk", "down", 5, prio(i)));
    return us;
  };

  it("người ưu tiên hơn người YẾU NHẤT (quá đệm) và người đó đã ngồi đủ lâu thì cướp được chỗ; người bị cướp GIỮ hàng tới lần bind kế của chính họ, rồi mới thả và rơi về bản dựng sẵn", () => {
    const ctl = makeCtl({ maxSeats: 2, seatHysteresis: 10, seatMinHoldMs: 1000 });
    const [a, b] = sit(ctl, 2, (i) => -100 * (i + 1)); // a: -100, b: -200
    const c: AvatarUser = {};
    expect(ctl.bind(c, "C", "walk", "down", 500, -50)).toBeNull(); // quá sớm (mới ngồi 500 ms < 1000)
    expect(c.seatedAt).toBeUndefined();
    expect(ctl.bind(c, "C", "walk", "down", 1500, -50)).toBeNull(); // đủ lâu: cướp chỗ b (yếu nhất); c vừa được chỗ nhưng hàng chưa ghép
    expect(c.seatedAt).toBe(1500);
    expect(b!.seatLost).toBe(true);
    expect(b!.shown).toBeDefined(); // CHƯA thả hàng: sprite của b còn đang phát hoạt ảnh của nó
    expect(ctl.cache.status("L1|walk-down")).toBe("ready");
    expect(ctl.stats().seated).toBe(2);
    expect(ctl.stats().seatSwaps).toBe(1);
    // lần bind kế của b: thả hàng, trả null, rơi về bản dựng sẵn; b không tự cướp lại ngay
    expect(ctl.bind(b!, "L1", "walk", "down", 1600, -200)).toBeNull();
    expect(b!.want).toBeUndefined();
    expect(b!.shown).toBeUndefined();
    expect(b!.seatLost).toBeUndefined();
    expect(a!.seatedAt).toBe(0);
  });

  it("trong đệm (hysteresis) KHÔNG cướp: ưu tiên chỉ hơn một chút thì giữ nguyên chỗ (không nhấp nháy ở ranh giới)", () => {
    const ctl = makeCtl({ maxSeats: 1, seatHysteresis: 50, seatMinHoldMs: 0 });
    const [a] = sit(ctl, 1, () => -100);
    const c: AvatarUser = {};
    ctl.bind(c, "C", "walk", "down", 1000, -60); // hơn a 40 < đệm 50
    ctl.bind(c, "C", "walk", "down", 2000, -60);
    expect(c.seatedAt).toBeUndefined();
    expect(a!.seatedAt).toBe(0);
    ctl.bind(c, "C", "walk", "down", 3000, -40); // hơn a 60 > đệm 50
    expect(c.seatedAt).toBe(3000);
    expect(a!.seatLost).toBe(true);
  });

  it("người bị cướp xin lại cũng không cướp ngược ngay (người mới ngồi chưa đủ seatMinHoldMs; và còn đệm)", () => {
    const ctl = makeCtl({ maxSeats: 1, seatHysteresis: 10, seatMinHoldMs: 1000 });
    const [a] = sit(ctl, 1, () => -100);
    const c: AvatarUser = {};
    ctl.bind(c, "C", "walk", "down", 1500, -50); // cướp
    ctl.bind(a!, "L0", "walk", "down", 1600, -100); // a thả hàng
    for (let t = 1700; t < 2400; t += 50) ctl.bind(a!, "L0", "walk", "down", t, -40); // a tiến sát hơn cả c, nhưng c mới ngồi < 1000 ms
    expect(a!.seatedAt).toBeUndefined();
    expect(ctl.stats().seatSwaps).toBe(1);
  });

  it("van tiết lưu: hết chỗ mà bị từ chối thì xin lại sau 250 ms (không quét danh sách người ngồi mỗi khung); trong khoảng đó dù ưu tiên đã vượt đệm vẫn CHƯA được chỗ", () => {
    const ctl = makeCtl({ maxSeats: 1, seatHysteresis: 10, seatMinHoldMs: 0 });
    const [a] = sit(ctl, 1, () => -100);
    const c: AvatarUser = {};
    ctl.bind(c, "C", "walk", "down", 5000, -300); // kém hơn a: bị từ chối, mốc xin lại = 5250
    expect(c.seatedAt).toBeUndefined();
    ctl.bind(c, "C", "walk", "down", 5100, 0); // đã vượt đệm nhưng còn trong 250 ms: van chặn
    expect(c.seatedAt).toBeUndefined();
    expect(a!.seatLost).toBeUndefined();
    ctl.bind(c, "C", "walk", "down", 5260, 0); // qua mốc: được xét lại và cướp chỗ
    expect(c.seatedAt).toBe(5260);
    expect(a!.seatLost).toBe(true);
  });

  it("còn chỗ trống (người khác rời) thì người đang chờ được chỗ không cần cướp", () => {
    const ctl = makeCtl({ maxSeats: 2, seatMinHoldMs: 10_000 });
    const [a] = sit(ctl, 2, (i) => -10 * (i + 1));
    const c: AvatarUser = {};
    ctl.bind(c, "C", "walk", "down", 100, -500);
    expect(c.seatedAt).toBeUndefined();
    ctl.unbind(a!);
    ctl.bind(c, "C", "walk", "down", 200, -500);
    expect(c.seatedAt).toBe(200);
    expect(ctl.stats().seatSwaps).toBe(0);
  });

  it("trạng thái không có hình (die) thả chỗ ngồi (unbind) để người khác dùng; destroy dọn sạch", () => {
    const ctl = makeCtl({ maxSeats: 1 });
    const u: AvatarUser = {};
    ctl.bind(u, "A", "walk", "down", 0, 0);
    expect(ctl.stats().seated).toBe(1);
    ctl.bind(u, "A", "constructor" as AvatarState, "down", 1, 0); // trạng thái lạ -> unbind
    expect(ctl.stats().seated).toBe(0);
    ctl.bind(u, "A", "walk", "down", 2, 0);
    ctl.destroy();
    expect(ctl.stats().seated).toBe(0);
  });
});

/**
 * ĐÁM ĐÔNG kiểu bot của `avatar-driver.mjs` ở bậc Thấp (2 trang x 21 x 8 ô): 50 người, 50 ngoại hình, đi lại đổi hướng sau 1,2-2,4 s, cứ 5 giây một nhóm chém.
 * Số đo Chrome thật (#2137, CPU 4x): ~200 hàng bị gỡ mỗi 10 s. Ở đây cùng kiểu chuyển động nhưng KHÔNG có hạt giống ngẫu nhiên: tất định.
 */
describe("chỗ ngồi: đám đông 50 người ở bậc Thấp không còn chen nhau gỡ / ghép hàng (#2137)", () => {
  const DIRS: AvatarDir[] = ["right", "down", "left", "up"];
  function crowd(maxSeats: number | undefined, seconds = 20) {
    const ctl = makeCtl({
      maxSeats,
      maxPages: 2,
      seatHysteresis: AVATAR_SEAT_HYSTERESIS_PX,
      seatMinHoldMs: AVATAR_SEAT_HOLD_MS,
    });
    const N = 50;
    const users: AvatarUser[] = Array.from({ length: N }, () => ({}));
    let shownFrames = 0;
    let samples = 0;
    let t = 0;
    for (; t <= seconds * 1000; t += 50) {
      for (let i = 0; i < N; i++) {
        const turnMs = 1200 + (i % 5) * 300;
        const dir = DIRS[(i + Math.floor(t / turnMs)) % 4]!;
        const slashing = t % 5000 < 220 && i % 5 === Math.floor(t / 1000) % 5;
        const state: AvatarState = slashing ? "slash" : "walk";
        const r = ctl.bind(users[i]!, `L${i}`, state, dir, t, -i * 8); // người 0 gần nhất
        if (t >= 5000) {
          samples++;
          if (r) shownFrames++;
        }
      }
      ctl.tick(t);
    }
    return { ctl, shownFrames, samples };
  }

  it("KHÔNG có chỗ ngồi (kiểu cũ): đám đông chen nhau, nhiều hàng bị gỡ + người kẹt giữ hàng cũ (đây là cái #2137 đo được)", () => {
    const { ctl } = crowd(undefined);
    const s = ctl.stats();
    expect(s.evicted).toBeGreaterThan(100);
    expect(s.holdTimeouts).toBeGreaterThan(0);
  });

  it("CÓ chỗ ngồi 10 (bậc Thấp): gỡ hàng gần như không còn, không ai kẹt giữ hàng cũ tới hết hạn, và người gần vẫn hiện hình ghép gần như mọi khung", () => {
    const { ctl, shownFrames, samples } = crowd(10);
    const s = ctl.stats();
    expect(s.seated).toBeLessThanOrEqual(10);
    expect(s.evicted).toBeLessThanOrEqual(10);
    expect(s.holdTimeouts).toBe(0);
    expect(s.uploads).toBeLessThan(60);
    // 10 / 50 người có chỗ: tỉ lệ khung có hình ghép ~20 % (sau 5 s khởi động)
    expect(shownFrames / samples).toBeGreaterThan(0.15);
  });
});

describe("chỗ ngồi theo bậc chất lượng (#2137)", () => {
  it("sáu người mỗi trang (dưới ngưỡng thủng 7-8 người / trang đo ở mô phỏng): Thấp 12 / Vừa 24 / Cao 48 / Rất cao 96, tăng dần", () => {
    const t = (["low", "mid", "high", "ultra"] as const).map((k) => AVATAR_TIER_BUDGET[k]);
    expect(t.map((x) => x.seats)).toEqual([12, 24, 48, 96]);
    for (const x of t) expect(x.seats).toBe(x.maxPages * 6);
  });

  it("đệm cướp chỗ 96 px (3 ô) và hạn giữ chỗ 2 s: số đã đo ở mô phỏng người đi lại (45 -> 13 lần đổi chỗ mỗi phút)", () => {
    expect(AVATAR_SEAT_HYSTERESIS_PX).toBe(96);
    expect(AVATAR_SEAT_HOLD_MS).toBe(2000);
  });
});
