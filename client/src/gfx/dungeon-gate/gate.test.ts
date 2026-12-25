import fs from "node:fs";
import path from "node:path";
import { getMap, npcsOfMap } from "@tien-gioi/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error mô-đun vẽ .mjs không có khai báo kiểu
import { BI_CANH } from "../../../scripts/vat-the/bi-canh.mjs";
import { DungeonGate } from "./dungeon-gate";
import {
  GATE_MAP,
  GATE_NPC,
  GATE_OPEN_TOTAL,
  GATE_SHEET,
  gateFrame,
  gateHides,
  gatePlace,
  gateWantsOpen,
} from "./gate-art";

const ROOT = path.resolve(import.meta.dirname, "../../../..");
const npcs = npcsOfMap(GATE_MAP);
const keeper = npcs.find((n) => n.id === GATE_NPC)!;
const at = gatePlace(keeper);

describe("cửa bí cảnh: dữ liệu (#2941)", () => {
  it("tệp trong game giống từng byte tờ đã duyệt; cỡ và điểm neo khớp mã vẽ", () => {
    const dir = path.join(ROOT, "client/public/assets/cua");
    expect(fs.readdirSync(dir)).toEqual(["vt-07.png"]);
    const f = fs.readFileSync(path.join(dir, "vt-07.png"));
    expect(f.equals(fs.readFileSync(path.join(ROOT, "docs/art/tu-lam/VT-07/T.png")))).toBe(true);
    const { w, h, count, ax, ay } = GATE_SHEET;
    expect([f.readUInt32BE(16), f.readUInt32BE(20)]).toEqual([w * count, h]);
    const v = (BI_CANH as Record<string, { w: number; h: number; neo: number[] }>)["VT-07"]!;
    expect([w, h, ax, ay]).toEqual([v.w, v.h, ...v.neo]);
  });

  it("chỗ đặt: không NPC nào bị vách che, không đè lên cổng, đứng nói chuyện với Thủ môn thì cửa mở", () => {
    for (const n of npcs) expect(gateHides(at, n.x, n.y), n.id).toBe(false);
    for (const p of getMap(GATE_MAP)!.portals)
      expect(Math.hypot(p.x - at.x, p.y - at.y)).toBeGreaterThan(p.r + GATE_SHEET.w);
    expect(gateWantsOpen(Math.hypot(keeper.x - at.x, keeper.y - at.y), false)).toBe(true);
  });

  it("đứng ở rìa không làm cửa mở đóng liên tục", () => {
    expect([gateWantsOpen(135, false), gateWantsOpen(135, true)]).toEqual([false, true]);
    expect(gateWantsOpen(200, true)).toBe(false);
  });

  it("khung: đóng thì lặp 0-7, mở thì chạy 8-15 đúng một lượt", () => {
    const loop = Array.from({ length: 16 }, (_, i) => gateFrame(0, i * 130));
    expect(loop).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7]);
    expect(gateFrame(1, 0)).toBe(8);
    expect(gateFrame(GATE_OPEN_TOTAL, 0)).toBe(15);
  });
});

describe("cửa bí cảnh: chạy", () => {
  afterEach(() => vi.unstubAllGlobals());

  async function gia(low: boolean, alive = () => true) {
    vi.stubGlobal(
      "Image",
      class {
        src = "";
        width = GATE_SHEET.w * GATE_SHEET.count;
        height = GATE_SHEET.h;
        async decode() {}
      },
    );
    const tex = new Map<string, number>();
    const from: number[] = [];
    const spr = {
      x: 0,
      y: 0,
      frame: 0,
      alpha: 1,
      depth: 0,
      gone: false,
      setOrigin: () => spr,
      setDepth: (d: number) => ((spr.depth = d), spr),
      setFrame: (f: number) => ((spr.frame = f), spr),
      setAlpha: (a: number) => ((spr.alpha = a), spr),
      destroy: () => (spr.gone = true),
    };
    const scene = {
      textures: {
        exists: (k: string) => tex.has(k),
        remove: (k: string) => tex.delete(k),
        createCanvas: (k: string, w: number) => {
          tex.set(k, w);
          return {
            context: { drawImage: (_: unknown, x: number) => from.push(x / GATE_SHEET.w) },
            add() {},
            refresh() {},
          };
        },
      },
      anims: { create() {}, remove() {} },
      add: { sprite: (x: number, y: number) => Object.assign(spr, { x, y }) },
    };
    const gate = await DungeonGate.load(scene as never, keeper, low, alive);
    return { gate, spr, tex, from };
  }

  it("tới gần thì mở dần, đi xa thì khép dần rồi lại thở sáng", async () => {
    const { gate, spr } = await gia(false);
    gate!.step(at.x + 500, at.y, 0, false);
    expect(spr.frame).toBe(0);
    const seen: number[] = [];
    for (let t = 110; t <= 1100; t += 110) {
      gate!.step(at.x, at.y + 40, t, false);
      seen.push(spr.frame);
    }
    expect(seen).toEqual([9, 10, 11, 12, 13, 14, 15, 15, 15, 15]);
    gate!.step(at.x + 500, at.y, 1320, false);
    expect(spr.frame).toBe(14);
    gate!.step(at.x + 500, at.y, 2600, false);
    expect(spr.frame).toBeLessThan(8);
  });

  it("giảm chuyển động: đóng / mở tức thì, đứng yên khi đóng", async () => {
    const { gate, spr } = await gia(false);
    gate!.step(at.x, at.y + 40, 5, true);
    expect(spr.frame).toBe(15);
    for (const t of [200, 400, 600]) {
      gate!.step(at.x + 500, at.y, t, true);
      expect(spr.frame).toBe(0);
    }
  });

  it("bậc Thấp chỉ giữ hai khung của tờ: đóng và mở hẳn", async () => {
    const { gate, spr, tex, from } = await gia(true);
    expect(from).toEqual([0, 15]);
    expect([...tex.values()]).toEqual([GATE_SHEET.w * 2]);
    gate!.step(at.x + 500, at.y, 777, false);
    expect(spr.frame).toBe(0);
    gate!.step(at.x, at.y + 40, 800, false);
    expect(spr.frame).toBe(1);
  });

  it("người chơi đứng sau vách thì vách mờ, bước ra thì rõ lại", async () => {
    const { gate, spr } = await gia(false);
    gate!.step(at.x, at.y - 40, 0, false);
    expect(spr.alpha).toBeLessThan(1);
    gate!.step(at.x, at.y + 5, 10, false);
    expect(spr.alpha).toBe(1);
  });

  it("đổi bản đồ trong lúc tải thì không dựng; gỡ cửa thì gỡ cả texture", async () => {
    const a = await gia(false, () => false);
    expect(a.gate).toBeNull();
    expect(a.tex.size).toBe(0);
    const b = await gia(false);
    b.gate!.destroy();
    expect([b.spr.gone, b.tex.size]).toEqual([true, 0]);
  });
});
