import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error module .mjs thuần
import {
  TEXTURE_VRAM_JS,
  classifyAssetKind,
  classifyTextureGroup,
  formatM131Markdown,
  summarizeFirstLoad,
  summarizeTextureVram,
} from "./m131-report.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

describe("m131-report (hàm thuần mốc đo mục 131 điểm 6, #3575)", () => {
  it("classifyAssetKind phân loại đúng JS / CSS / ảnh / JSON / font / khác", () => {
    expect(classifyAssetKind("/assets/index.js?v=1", "application/javascript")).toBe("js");
    expect(classifyAssetKind("/assets/index.css", "text/css")).toBe("css");
    expect(classifyAssetKind("/assets/atlas.png", "image/png")).toBe("image");
    expect(classifyAssetKind("/assets/maps/lac_ha.json", "application/json")).toBe("json");
    expect(classifyAssetKind("/fonts/noto.woff2", "font/woff2")).toBe("font");
    expect(classifyAssetKind("/", "text/html")).toBe("other");
  });

  it("summarizeFirstLoad cộng tổng byte truyền qua dây và phân rã từng loại", () => {
    const res = summarizeFirstLoad([
      { url: "/assets/a.js", mimeType: "application/javascript", transferBytes: 204800 },
      { url: "/assets/b.js", mimeType: "application/javascript", transferBytes: 102400 },
      { url: "/assets/atlas.png", mimeType: "image/png", transferBytes: 512000 },
      { url: "/assets/map.json", mimeType: "application/json", transferBytes: 10240 },
      { url: "/assets/bad.js", mimeType: "application/javascript", transferBytes: -5 },
    ]);
    expect(res.requests).toBe(5);
    expect(res.transferBytes).toBe(829440);
    expect(res.transferKb).toBe(810);
    expect(res.byType.js).toEqual({ count: 3, kb: 300 });
    expect(res.byType.image).toEqual({ count: 1, kb: 500 });
    expect(res.byType.json).toEqual({ count: 1, kb: 10 });
  });

  it("TEXTURE_VRAM_JS và summarizeTextureVram tính đúng tổng VRAM và phân nhóm", () => {
    const list = {
      atlas: { source: [{ width: 1024, height: 1024 }] }, // 4 MB
      "avatar-page-0": { source: [{ width: 992, height: 544 }] }, // 2.06 MB
      "ground-lac_ha-0": { source: [{ width: 512, height: 512 }] }, // 1 MB
      "decor-lac_ha": { source: [{ width: 256, height: 256 }] }, // 0.25 MB
      ui_misc: { frames: { __BASE__: { source: { width: 128, height: 128 } } } }, // 0.0625 MB
    };
    const raw = vm.runInNewContext(TEXTURE_VRAM_JS, {
      window: { __scene: { textures: { list } } },
    });
    const sum = summarizeTextureVram(raw);
    expect(sum.count).toBe(5);
    expect(sum.byGroup.atlasAndSprites).toEqual({ count: 1, vramMb: 4 });
    expect(sum.byGroup.avatarPages).toEqual({ count: 1, vramMb: 2.06 });
    expect(sum.byGroup.ground).toEqual({ count: 1, vramMb: 1 });
    expect(sum.byGroup.decorScenery).toEqual({ count: 1, vramMb: 0.25 });
    expect(sum.byGroup.other.count).toBe(1);
    expect(sum.vramMb).toBeCloseTo(4 + 2.06 + 1 + 0.25 + 0.0625, 1);
    expect(classifyTextureGroup("avatar-page-1")).toBe("avatarPages");
    expect(summarizeTextureVram("rác")).toBeNull();
  });

  it("formatM131Markdown xuất đầy đủ 2 bảng máy chủ + điện thoại bậc Thấp và lệnh chạy lại", () => {
    const md = formatM131Markdown({
      timestamp: "2026-12-31T01:30:00.000Z",
      commit: "3906e676b",
      server: {
        port: 2587,
        mapCount: 15,
        botsPerMap: 20,
        totalBots: 300,
        totalMonsters: 900,
        durationSec: 15,
        ram: {
          baseRssMb: 90,
          afterRoomsRssMb: 240,
          endRssMb: 260,
          endHeapUsedMb: 180,
          deltaRssMb: 170,
          mbPerRoom: 11.3,
        },
        tickProcessMs: { avgMs: 4.5, p95Ms: 7.2, maxMs: 11.4, count: 298 },
        tickPerRoomMs: { avgMs: 0.3, p95Ms: 0.6, maxMs: 1.5, count: 4470 },
        patchAvgBytesPerTick: 180,
        rxAvgKbPerSec: 3.52,
        rooms: [
          {
            mapId: "lac_ha",
            name: "Lạc Hà Trấn",
            tilesW: 96,
            tilesH: 96,
            players: 20,
            monsters: 62,
            patchBytesPerTick: 175,
            rxKbPerSec: 3.42,
          },
        ],
      },
      client: {
        rendererLabel: "GPU thật: NVIDIA GeForce RTX 5060",
        ttgSec: 1.42,
        jsP95Ms: 3.2,
        jsBudgetMs: 9,
        fpsAvg: 58.5,
        drawCallsAvg: 4.1,
        drawCallsP95: 5,
        drawCallBudget: 60,
        drawCallFrames: 550,
        heapMb: 60.1,
        heapGcMb: 51.2,
        avatarStore: { ramMb: 12.5, capMb: 24, sheets: 250, totalEvicted: 0 },
        textures: {
          count: 640,
          vramMb: 32.4,
          byGroup: {
            atlasAndSprites: { count: 600, vramMb: 22.1 },
            ground: { count: 10, vramMb: 4.0 },
            decorScenery: { count: 20, vramMb: 1.5 },
            avatarPages: { count: 2, vramMb: 4.12 },
            other: { count: 8, vramMb: 0.68 },
          },
        },
        firstLoad: {
          requests: 42,
          transferKb: 1450.5,
          transferMb: 1.42,
          byType: {
            js: { count: 8, kb: 620.0 },
            css: { count: 1, kb: 32.5 },
            image: { count: 25, kb: 680.0 },
            json: { count: 6, kb: 48.0 },
            font: { count: 2, kb: 70.0 },
            other: { count: 0, kb: 0 },
          },
        },
      },
    });
    expect(md).toContain("npm run perf:m131 -- --write");
    expect(md).toContain("15 bản đồ × 20 bot = 300 bot");
    expect(md).toContain("Lạc Hà Trấn (`lac_ha`) | 96×96");
    expect(md).toContain("**3.2 ms**");
    expect(md).toContain("**32.4 MB**");
    expect(md).toContain("**1450.5 KB**");
  });

  it("nối dây lệnh duy nhất `npm run perf:m131`, kịch bản client bật visual=1 và docs có cặp marker PERF-M131", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(REPO, "package.json"), "utf8"));
    expect(pkg.scripts["perf:m131"]).toBe("node tools/perf-m131.mjs");

    const runnerSrc = fs.readFileSync(path.join(REPO, "tools/perf-m131.mjs"), "utf8");
    expect(runnerSrc).toContain("scripts/perf-m131-server.ts");
    expect(runnerSrc).toContain("client/scripts/measure-m131-client.mjs");
    expect(runnerSrc).toContain("docs/perf-m131-baseline.json");

    const clientSrc = fs.readFileSync(
      path.join(REPO, "client/scripts/measure-m131-client.mjs"),
      "utf8",
    );
    expect(clientSrc).toContain("visual=1");
    expect(clientSrc).toContain("TEXTURE_VRAM_JS");

    const docSrc = fs.readFileSync(path.join(REPO, "docs/HIEU_NANG_DI_DONG.md"), "utf8");
    expect(docSrc).toContain("<!-- PERF-M131:START -->");
    expect(docSrc).toContain("<!-- PERF-M131:END -->");
  });
});
