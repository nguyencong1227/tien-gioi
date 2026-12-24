import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import {
  CAMERA_VISIBLE_JS,
  countCameraVisible,
  formatVisibleDeltaSummary,
  parseCameraVisible,
  summarizeVisibleDelta,
} from "./camera-visible.mjs";

/** Tạo một đối tượng Phaser giả có `getBounds()` như `Image` / `Sprite`. */
function fakeObj(
  type: string,
  {
    x = 100,
    y = 100,
    width = 32,
    height = 32,
    originX = 0.5,
    originY = 0.5,
    visible = true,
    alpha = 1,
    scrollFactorX = 1,
    scrollFactorY = 1,
    cameraFilter = 0,
    withBounds = true,
  } = {},
) {
  const obj: Record<string, unknown> = {
    type,
    x,
    y,
    width,
    height,
    displayWidth: width,
    displayHeight: height,
    originX,
    originY,
    visible,
    alpha,
    scrollFactorX,
    scrollFactorY,
    cameraFilter,
  };
  if (withBounds) {
    obj.getBounds = () => ({
      x: x - width * originX,
      y: y - height * originY,
      width,
      height,
    });
  }
  return obj;
}

/** Tạo một scene giả với camera chính nhìn vùng `[0, 0]..[1280, 704]` (40 x 22 ô). */
function fakeScene(
  list: unknown[],
  visualTrees: unknown[] = [],
  worldView = { x: 0, y: 0, width: 1280, height: 704 },
) {
  return {
    cameras: { main: { id: 1, worldView } },
    children: { list },
    visualTrees,
  };
}

describe("#2156: đếm sprite hiển thị trong cửa sổ camera (camera-visible.mjs)", () => {
  describe("countCameraVisible", () => {
    it("trả null khi thiếu scene, camera hoặc worldView không hợp lệ", () => {
      expect(countCameraVisible(null)).toBeNull();
      expect(countCameraVisible({})).toBeNull();
      expect(
        countCameraVisible({
          cameras: { main: { worldView: { x: 0, y: 0, width: 0, height: 704 } } },
          children: { list: [] },
        }),
      ).toBeNull();
      expect(
        countCameraVisible({
          cameras: { main: { worldView: { x: 0, y: 0, width: 100, height: 100 } } },
          children: {},
        }),
      ).toBeNull();
    });

    it("đếm đúng sprite trong camera, bỏ đối tượng ngoài khung, ẩn, alpha 0, bị lọc camera và HUD", () => {
      const treeIn = fakeObj("Image", { x: 200, y: 200, width: 48, height: 64, originY: 1 });
      // Cây chạm mép phải camera (x=1290, width=40 -> x0=1270 <= 1280): VẪN cắt cửa sổ camera
      const treeEdge = fakeObj("Image", { x: 1290, y: 200, width: 40, height: 64, originY: 1 });
      const treeOut = fakeObj("Image", { x: 1500, y: 200, width: 48, height: 64, originY: 1 });
      const spriteHidden = fakeObj("Sprite", { x: 300, y: 300, visible: false });
      const spriteAlpha0 = fakeObj("Sprite", { x: 300, y: 300, alpha: 0 });
      const spriteFiltered = fakeObj("Sprite", { x: 300, y: 300, cameraFilter: 1 });
      const playerSprite = fakeObj("Sprite", { x: 400, y: 400 });
      const tileSprite = fakeObj("TileSprite", { x: 500, y: 500 });
      const hudIcon = fakeObj("Image", { x: 20, y: 20, scrollFactorX: 0, scrollFactorY: 0 });
      const nameText = fakeObj("Text", { x: 400, y: 370 });
      const layer = {
        type: "TilemapLayer",
        visible: true,
        alpha: 1,
        scrollFactorX: 1,
        scrollFactorY: 1,
      };

      const scene = fakeScene(
        [
          layer,
          treeIn,
          treeEdge,
          treeOut,
          spriteHidden,
          spriteAlpha0,
          spriteFiltered,
          playerSprite,
          tileSprite,
          hudIcon,
          nameText,
        ],
        [treeIn, treeEdge, treeOut],
      );

      const res = countCameraVisible(scene);
      expect(res).toEqual({
        sprites: 4, // treeIn, treeEdge, playerSprite, tileSprite
        scenery: 2, // treeIn, treeEdge
        sceneryTotal: 3,
        total: 6, // 4 sprites + layer + nameText
        hud: 1,
        inScene: 8, // 11 - 3 ẩn/alpha0/lọc (layer, treeIn, treeEdge, treeOut, playerSprite, tileSprite, hudIcon, nameText)
        cameraW: 1280,
        cameraH: 704,
        byType: { TilemapLayer: 1, Image: 2, Sprite: 1, TileSprite: 1, Text: 1 },
      });
    });

    it("xử lý Container lồng nhau (ẩn cha ẩn cả con, HUD cha truyền xuống con, tính tọa độ fallback cho con không có getBounds)", () => {
      const childIn = fakeObj("Sprite", { x: 10, y: 10, withBounds: false });
      const childOut = fakeObj("Sprite", { x: 2000, y: 10, withBounds: false });
      const visibleContainer = {
        type: "Container",
        x: 500,
        y: 300,
        visible: true,
        alpha: 1,
        list: [childIn, childOut],
      };
      const hiddenContainer = {
        type: "Container",
        x: 100,
        y: 100,
        visible: false,
        alpha: 1,
        list: [fakeObj("Sprite", { x: 100, y: 100 })],
      };
      const hudContainer = {
        type: "Container",
        x: 0,
        y: 0,
        visible: true,
        alpha: 1,
        scrollFactorX: 0,
        scrollFactorY: 0,
        list: [fakeObj("Image", { x: 10, y: 10 })],
      };
      // Chống vòng lặp nếu container tự trỏ chính nó
      const cyclic: Record<string, unknown> = {
        type: "Container",
        x: 100,
        y: 100,
        visible: true,
        alpha: 1,
        list: [],
      };
      (cyclic.list as unknown[]).push(cyclic);

      const res = countCameraVisible(
        fakeScene([visibleContainer, hiddenContainer, hudContainer, cyclic]),
      );
      expect(res).toMatchObject({
        sprites: 1,
        total: 1,
        hud: 1,
        inScene: 3, // childIn, childOut, hudContainer.child
      });
    });

    it("xử lý sprite lật ngang (width âm từ getBounds) vẫn cắt camera đúng", () => {
      const flipped = {
        type: "Sprite",
        visible: true,
        alpha: 1,
        getBounds: () => ({ x: 100, y: 100, width: -32, height: 32 }),
      };
      const res = countCameraVisible(fakeScene([flipped]));
      expect(res?.sprites).toBe(1);
    });

    it("phát hiện ngay khi L4 thêm 600 sprite cùng atlas trong camera (ca mà draw call không bắt được)", () => {
      const baseTrees = Array.from({ length: 305 }, (_, i) =>
        fakeObj("Image", { x: (i % 40) * 32 + 16, y: Math.floor(i / 40) * 32 + 16 }),
      );
      const extraL4 = Array.from({ length: 600 }, (_, i) =>
        fakeObj("Image", { x: (i % 40) * 32 + 8, y: Math.floor(i / 40) * 16 + 8 }),
      );
      const base = countCameraVisible(fakeScene(baseTrees, baseTrees));
      const cand = countCameraVisible(fakeScene([...baseTrees, ...extraL4], baseTrees));
      expect(base?.sprites).toBe(305);
      expect(cand?.sprites).toBe(905);
      expect((cand?.sprites ?? 0) - (base?.sprites ?? 0)).toBe(600);
    });

    it("CAMERA_VISIBLE_JS chạy độc lập trong node:vm (không phụ thuộc closure) cho kết quả khớp countCameraVisible", () => {
      const tree = fakeObj("Image", { x: 200, y: 200 });
      const scene = fakeScene([tree, fakeObj("Text", { x: 200, y: 180 })], [tree]);
      const raw = vm.runInNewContext(CAMERA_VISIBLE_JS, { window: { __scene: scene } });
      expect(parseCameraVisible(raw)).toEqual(countCameraVisible(scene));
    });
  });

  describe("parseCameraVisible", () => {
    const valid = {
      sprites: 310,
      scenery: 305,
      sceneryTotal: 2178,
      total: 315,
      hud: 2,
      inScene: 2250,
      cameraW: 1280,
      cameraH: 704,
      byType: { Image: 305, Sprite: 5, TilemapLayer: 3, Text: 2 },
    };

    it("parse được cả chuỗi JSON lẫn đối tượng hợp lệ", () => {
      expect(parseCameraVisible(JSON.stringify(valid))).toEqual(valid);
      expect(parseCameraVisible(valid)).toEqual(valid);
    });

    it("trả null cho rác, thiếu trường, số âm, số lẻ hoặc bất biến vô lý (sprites > total / scenery > sceneryTotal)", () => {
      expect(parseCameraVisible(null)).toBeNull();
      expect(parseCameraVisible("{")).toBeNull();
      expect(parseCameraVisible("null")).toBeNull();
      expect(parseCameraVisible({ ...valid, sprites: -1 })).toBeNull();
      expect(parseCameraVisible({ ...valid, sprites: 1.5 })).toBeNull();
      expect(parseCameraVisible({ ...valid, cameraW: 0 })).toBeNull();
      expect(parseCameraVisible({ ...valid, sprites: 400 })).toBeNull(); // > total
      expect(parseCameraVisible({ ...valid, scenery: 2200 })).toBeNull(); // > sceneryTotal
      expect(parseCameraVisible({ ...valid, byType: { Image: -2 } })).toBeNull();
    });
  });

  describe("summarizeVisibleDelta & formatVisibleDeltaSummary", () => {
    it("tương thích ngược: mốc cũ không có visibleSprites trả mảng rỗng và chuỗi rỗng", () => {
      const oldRuns = [
        { pair: "kiem_trach", role: "base", tier: "low", cpu: "4x", ready: true, updateP95Ms: 1.1 },
        { pair: "kiem_trach", role: "cand", tier: "low", cpu: "4x", ready: true, updateP95Ms: 1.1 },
      ];
      expect(summarizeVisibleDelta(oldRuns)).toEqual([]);
      expect(formatVisibleDeltaSummary([])).toBe("");
    });

    it("tính đúng trung vị và hiệu nền -> ứng viên (bỏ lượt ready: false), in bảng Markdown đủ cột", () => {
      const runs = [
        // 3 lượt nền + 1 lượt chưa sẵn sàng bị bỏ
        {
          pair: "kiem_trach-rung-day",
          role: "base",
          tier: "low",
          cpu: "4x",
          ready: true,
          visibleSprites: 310,
          visibleScenery: 305,
          visibleTotal: 318,
          sampleStartMs: 2500,
        },
        {
          pair: "kiem_trach-rung-day",
          role: "base",
          tier: "low",
          cpu: "4x",
          ready: true,
          visibleSprites: 312,
          visibleScenery: 305,
          visibleTotal: 320,
          sampleStartMs: 2600,
        },
        {
          pair: "kiem_trach-rung-day",
          role: "base",
          tier: "low",
          cpu: "4x",
          ready: true,
          visibleSprites: 311,
          visibleScenery: 305,
          visibleTotal: 319,
          sampleStartMs: 2550,
        },
        {
          pair: "kiem_trach-rung-day",
          role: "base",
          tier: "low",
          cpu: "4x",
          ready: false,
          visibleSprites: 5,
          visibleScenery: 0,
          visibleTotal: 8,
          sampleStartMs: 1000,
        },
        // 3 lượt ứng viên (+600 sprite như L4)
        {
          pair: "kiem_trach-rung-day",
          role: "cand",
          tier: "low",
          cpu: "4x",
          ready: true,
          visibleSprites: 911,
          visibleScenery: 305,
          visibleTotal: 919,
          sampleStartMs: 3900,
        },
        {
          pair: "kiem_trach-rung-day",
          role: "cand",
          tier: "low",
          cpu: "4x",
          ready: true,
          visibleSprites: 915,
          visibleScenery: 305,
          visibleTotal: 923,
          sampleStartMs: 4100,
        },
        {
          pair: "kiem_trach-rung-day",
          role: "cand",
          tier: "low",
          cpu: "4x",
          ready: true,
          visibleSprites: 909,
          visibleScenery: 305,
          visibleTotal: 917,
          sampleStartMs: 4000,
        },
      ];
      const rows = summarizeVisibleDelta(runs);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toEqual({
        pair: "kiem_trach-rung-day",
        tier: "low",
        cpu: "4x",
        runs: { base: 3, cand: 3 },
        sprites: { base: 311, cand: 911, delta: 600 },
        scenery: { base: 305, cand: 305, delta: 0 },
        total: { base: 319, cand: 919, delta: 600 },
        sampleStartMs: { base: 2550, cand: 4000, delta: 1450 },
      });
      const md = formatVisibleDeltaSummary(rows);
      expect(md).toContain("`kiem_trach-rung-day`");
      expect(md).toContain("311 -> 911 (+600)");
      expect(md).toContain("305 -> 305 (0)");
      expect(md).toContain("2550 -> 4000 (+1450)");
    });

    it("CLI perf-gate.mjs: in bảng sprite hiển thị khi kết quả có visibleSprites, và giữ nguyên mốc cũ (không in)", () => {
      const repo = path.resolve(import.meta.dirname, "../..");
      const gate = path.join(repo, "client/scripts/perf-gate.mjs");
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-cam-vis-"));
      try {
        // Mốc cũ = tệp mốc thật BỎ trường số sprite (từ 24/12 tệp thật đã có trường này ở ba bản đồ đo sau, nên không dùng thẳng được)
        const oldFile = path.join(tmpDir, "cu.json");
        const real = JSON.parse(
          fs.readFileSync(path.join(repo, "docs/perf-scenery-results.json"), "utf8"),
        ) as Record<string, unknown>[];
        fs.writeFileSync(
          oldFile,
          JSON.stringify(real.map((r) => ({ ...r, visibleSprites: undefined }))),
        );
        const oldOut = execFileSync(process.execPath, [gate, oldFile], { encoding: "utf8" });
        expect(oldOut).toContain("Cảnh quan kiem_trach");
        expect(oldOut).not.toContain("sprite hiển thị trong cửa sổ camera");

        const tmpFile = path.join(tmpDir, "pair.json");
        const baseItem = {
          id: "canh-quan-kiem_trach-rung-base-low-4x",
          scenario: "Cảnh quan kiem_trach, camera rừng dày (nền)",
          tier: "low",
          cpu: "4x",
          fpsAvg: 60,
          updateP95Ms: 1.1,
          drawCallsAvg: 2,
          drawCallsP95: 2,
          drawCallFrames: 60,
          particles: 0,
          particleLimit: 60,
          emitters: 0,
          emitterLimit: 4,
          heapMb: 40,
          heapGcMb: 35.2,
          pair: "kiem_trach-rung-day",
          role: "base",
          ready: true,
          loadAvg1: 1.5,
          visibleSprites: 312,
          visibleScenery: 305,
          visibleTotal: 320,
          sampleStartMs: 2400,
        };
        const candItem = {
          ...baseItem,
          id: "canh-quan-kiem_trach-rung-cand-low-4x",
          scenario: "Cảnh quan kiem_trach, camera rừng dày (ứng viên)",
          role: "cand",
          visibleSprites: 912,
          visibleTotal: 920,
          sampleStartMs: 3600,
        };
        fs.writeFileSync(tmpFile, JSON.stringify([baseItem, candItem], null, 2), "utf8");
        const newOut = execFileSync(process.execPath, [gate, tmpFile], { encoding: "utf8" });
        expect(newOut).toContain("sprite hiển thị trong cửa sổ camera");
        expect(newOut).toContain("312 -> 912 (+600)");
        expect(newOut).toContain("2400 -> 3600 (+1200)");
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });
  });
});
