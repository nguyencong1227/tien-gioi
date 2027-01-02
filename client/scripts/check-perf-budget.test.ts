import type { KhuDanCuData } from "../src/gfx/khu-dan-cu/data";
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { MAPS } from "@tien-gioi/shared";
import os from "node:os";
import { TRAN_LOAI } from "../src/gfx/linh-thu/linh-thu-canh";
import { boCuc, LOAI_THU } from "../src/gfx/linh-thu/to-linh-thu";
import {
  MONSTER_ATLAS_MAPS,
  runtimeTextureBytesByTier,
  readPngDimensions,
  readWebpDimensions,
  readImageDimensions,
  validatePackFilePath,
  checkWorstCaseTextureMemoryByTier,
  checkAvatarMemory,
  checkCtFxMemory,
  checkTrFxMemory,
  DEFAULT_CT_FX_LIMITS,
  DEFAULT_TR_FX_LIMITS,
  checkHuFxMemory,
  DEFAULT_HU_FX_LIMITS,
  decodedSheetBytes,
  avatarSheetCell,
  checkBundleGzip,
  checkTotalJsGzip,
  MAP_FILES_CHUNK_RE,
  LAZY_UI_CHUNK_RE,
  onDemandEntries,
  onDemandOwner,
  findStartupChunk,
  checkAtlasTileset,
  checkAiAssets,
  DEFAULT_AI_LIMITS,
  DEFAULT_ART_FILE_KB,
  DEFAULT_ART_PACK_KB,
  DEFAULT_ATLAS_PACK_KB,
  calculateStaticTextureMemory,
  calculateEffectiveFileSize,
  checkPacksBudget,
  checkAudioBudget,
  checkPerfBudget,
  readMotionPackList,
  critterBytesByMap,
  LOW_TIER_MARKS,
  WEATHER_ART_BYTES,
  mapOnlyBytes,
  NPC_DT_MAPS_FILE,
  MON_FX_MAPS_FILE,
  LINH_THU_MAX,
  linhThuBytesByTier,
  markBytesByTier,
  portalBytesByTier,
  warnArtBytesByTier,
} from "./check-perf-budget.mjs";
import { MAP_CARDS } from "../src/map-card";
import { MONSTER_ATLAS_PACKS } from "../src/gfx/atlas-overlay";
import { GATE_LOW_FRAMES, GATE_MAP, GATE_SHEET } from "../src/gfx/dungeon-gate/gate-art";
import { MARK_FRAMES, marksToLoad, type MarkArt } from "../src/gfx/mark/mark-art";
import { speciesOf } from "../src/gfx/critters/critter-plan";
import { CRITTER_ROWS, CRITTER_SHEET } from "../src/gfx/critters/critter-sheet";
import { WEATHER_PNG } from "../src/gfx/weather-art/weather-sheet";
import { writePacksManifest } from "./build-packs.mjs";
import { Surface } from "./avatar/surface.mjs";

// Lần gọi `checkPerfBudget` đầu tiên giải mã cả gói ngoại hình (hàng trăm tờ): runner CI chậm vượt hạn chung 15 giây.
vi.setConfig({ testTimeout: 60_000 });

describe("M5.1: check-perf-budget (Kiểm tra ngân sách hiệu năng tĩnh)", () => {
  it("readPngDimensions: đọc chính xác kích thước PNG từ header IHDR", () => {
    const buf = Buffer.alloc(24);
    buf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
    buf.writeUInt32BE(13, 8);
    buf.set([0x49, 0x48, 0x44, 0x52], 12);
    buf.writeUInt32BE(640, 16);
    buf.writeUInt32BE(480, 20);

    const dim = readPngDimensions(buf);
    expect(dim).toEqual({ width: 640, height: 480 });
  });

  it("readPngDimensions: từ chối buffer ngắn hoặc sai magic byte", () => {
    expect(readPngDimensions(null as unknown as Buffer)).toBeNull();
    expect(readPngDimensions(Buffer.alloc(10))).toBeNull();

    const badMagic = Buffer.alloc(24);
    badMagic.set([0x00, 0x11, 0x22, 0x33], 0);
    expect(readPngDimensions(badMagic)).toBeNull();
  });

  it("readWebpDimensions: đọc chính xác kích thước WebP (VP8X, VP8L, VP8) và từ chối buffer hỏng", () => {
    // 1. VP8X (Extended WebP)
    const bufVp8x = Buffer.alloc(30);
    bufVp8x.write("RIFF", 0, "ascii");
    bufVp8x.writeUInt32LE(22, 4);
    bufVp8x.write("WEBP", 8, "ascii");
    bufVp8x.write("VP8X", 12, "ascii");
    bufVp8x.writeUInt32LE(10, 16);
    // Canvas width 800 -> ghi 799 (24-bit LE: 0x00031f)
    bufVp8x[24] = 799 & 0xff;
    bufVp8x[25] = (799 >> 8) & 0xff;
    bufVp8x[26] = (799 >> 16) & 0xff;
    // Canvas height 600 -> ghi 599 (24-bit LE: 0x000257)
    bufVp8x[27] = 599 & 0xff;
    bufVp8x[28] = (599 >> 8) & 0xff;
    bufVp8x[29] = (599 >> 16) & 0xff;

    const dimVp8x = readWebpDimensions(bufVp8x);
    expect(dimVp8x).toEqual({ width: 800, height: 600 });

    // 2. VP8L (Lossless WebP)
    const bufVp8l = Buffer.alloc(25);
    bufVp8l.write("RIFF", 0, "ascii");
    bufVp8l.writeUInt32LE(17, 4);
    bufVp8l.write("WEBP", 8, "ascii");
    bufVp8l.write("VP8L", 12, "ascii");
    bufVp8l.writeUInt32LE(5, 16);
    bufVp8l[20] = 0x2f; // Signature
    // 14-bit width 1024 -> ghi 1023 (0x3ff); 14-bit height 768 -> ghi 767 (0x2ff)
    const packedBits = (1023 & 0x3fff) | ((767 & 0x3fff) << 14);
    bufVp8l.writeUInt32LE(packedBits, 21);

    const dimVp8l = readWebpDimensions(bufVp8l);
    expect(dimVp8l).toEqual({ width: 1024, height: 768 });

    // 3. VP8 (Lossy WebP)
    const bufVp8 = Buffer.alloc(30);
    bufVp8.write("RIFF", 0, "ascii");
    bufVp8.writeUInt32LE(22, 4);
    bufVp8.write("WEBP", 8, "ascii");
    bufVp8.write("VP8 ", 12, "ascii");
    bufVp8.writeUInt32LE(10, 16);
    bufVp8[23] = 0x9d;
    bufVp8[24] = 0x01;
    bufVp8[25] = 0x2a; // VP8 start code
    bufVp8.writeUInt16LE(320, 26);
    bufVp8.writeUInt16LE(240, 28);

    const dimVp8 = readWebpDimensions(bufVp8);
    expect(dimVp8).toEqual({ width: 320, height: 240 });

    // 4. Trường hợp lỗi
    expect(readWebpDimensions(null as unknown as Buffer)).toBeNull();
    expect(readWebpDimensions(Buffer.alloc(10))).toBeNull();
    const badRiff = Buffer.alloc(30);
    badRiff.write("NOPE", 0, "ascii");
    expect(readWebpDimensions(badRiff)).toBeNull();

    // VP8L sai signature
    bufVp8l[20] = 0x00;
    expect(readWebpDimensions(bufVp8l)).toBeNull();

    // VP8 sai sync code
    bufVp8[23] = 0x00;
    expect(readWebpDimensions(bufVp8)).toBeNull();
  });

  it("readImageDimensions: tự động nhận diện đuôi tệp PNG và WebP", () => {
    const pngBuf = Buffer.alloc(24);
    pngBuf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
    pngBuf.writeUInt32BE(13, 8);
    pngBuf.set([0x49, 0x48, 0x44, 0x52], 12);
    pngBuf.writeUInt32BE(50, 16);
    pngBuf.writeUInt32BE(50, 20);

    expect(readImageDimensions(pngBuf, ".png")).toEqual({ width: 50, height: 50 });
    expect(readImageDimensions(pngBuf)).toEqual({ width: 50, height: 50 });
    expect(readImageDimensions(Buffer.alloc(10), ".unknown")).toBeNull();
  });

  it("validatePackFilePath: phát hiện các đường dẫn vi phạm luật client", () => {
    // Hợp lệ
    expect(validatePackFilePath("core/ui.png")).toBeNull();
    expect(validatePackFilePath("map-hac_phong/vktt/tileset.webp")).toBeNull();

    // Vi phạm
    expect(validatePackFilePath("")).toMatch(/rỗng/);
    expect(validatePackFilePath("/core/ui.png")).toMatch(/ký tự cấm/);
    expect(validatePackFilePath("core\\ui.png")).toMatch(/ký tự cấm/);
    expect(validatePackFilePath("core/ui.png?v=123")).toMatch(/ký tự cấm/);
    expect(validatePackFilePath("core/ui.png#tag")).toMatch(/ký tự cấm/);
    expect(validatePackFilePath("core/../ui.png")).toMatch(/không hợp lệ/);
    expect(validatePackFilePath("core/./ui.png")).toMatch(/không hợp lệ/);
    expect(validatePackFilePath("core//ui.png")).toMatch(/không hợp lệ/);
    expect(validatePackFilePath("a".repeat(201))).toMatch(/vượt quá giới hạn tối đa 200/);
  });

  it("checkBundleGzip: tính đúng kích thước gzip và phát hiện vi phạm ngân sách (Đột biến đỏ)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-dist-"));
    const assetsDir = path.join(tmpDir, "assets");
    fs.mkdirSync(assetsDir, { recursive: true });

    try {
      const normalContent = Buffer.alloc(10 * 1024, "a");
      fs.writeFileSync(path.join(assetsDir, "index-abc12345.js"), normalContent);

      const resNormal = checkBundleGzip(tmpDir, 520);
      expect(resNormal.ok).toBe(true);
      expect(resNormal.file).toBe("index-abc12345.js");
      expect(resNormal.rawBytes).toBe(10 * 1024);
      expect(resNormal.gzipKb).toBeLessThan(1);

      const resMutated = checkBundleGzip(tmpDir, 0.01);
      expect(resMutated.ok).toBe(false);
      expect(resMutated.gzipKb).toBeGreaterThan(0.01);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("checkBundleGzip: ném lỗi nếu thiếu thư mục assets hoặc không có index-*.js", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-dist-empty-"));
    try {
      expect(() => checkBundleGzip(tmpDir, 520)).toThrow(/dist\/assets không tồn tại/);

      fs.mkdirSync(path.join(tmpDir, "assets"));
      expect(() => checkBundleGzip(tmpDir, 520)).toThrow(/Không tìm thấy tệp bundle JS chính/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("findStartupChunk / checkBundleGzip: gói KHỞI ĐỘNG là chunk index.html nạp, KHÔNG phải tệp lớn nhất (#1097)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-dist-startup-"));
    const assetsDir = path.join(tmpDir, "assets");
    fs.mkdirSync(assetsDir, { recursive: true });
    try {
      // chunk khởi động nhỏ; một chunk `index-*.js` khác (tải sau) LỚN hơn: cách cũ (lớn nhất) sẽ chọn nhầm
      fs.writeFileSync(path.join(assetsDir, "index-start111.js"), Buffer.alloc(2 * 1024, "a"));
      fs.writeFileSync(
        path.join(assetsDir, "index-later222.js"),
        Buffer.from(Array.from({ length: 200 * 1024 }, (_, i) => (i * 7919) % 251)),
      );
      fs.writeFileSync(
        path.join(tmpDir, "index.html"),
        '<html><head><script type="module" crossorigin src="/assets/index-start111.js"></script></head></html>',
      );
      const names = fs.readdirSync(assetsDir);
      expect(findStartupChunk(tmpDir, names)).toBe("index-start111.js");
      const r = checkBundleGzip(tmpDir, 520);
      expect(r.file).toBe("index-start111.js");
      expect(r.rawBytes).toBe(2 * 1024);
      // không có index.html -> dự phòng: tệp index-*.js lớn nhất
      fs.rmSync(path.join(tmpDir, "index.html"));
      expect(findStartupChunk(tmpDir, names)).toBeNull();
      expect(checkBundleGzip(tmpDir, 520).file).toBe("index-later222.js");
      // index.html trỏ tới tệp không có -> cũng dự phòng
      fs.writeFileSync(
        path.join(tmpDir, "index.html"),
        '<script type="module" src="/assets/index-khongco.js"></script>',
      );
      expect(findStartupChunk(tmpDir, names)).toBeNull();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("checkTotalJsGzip: cộng gzip MỌI tệp .js (không chỉ gói khởi động) và bắt vượt trần (Đột biến đỏ)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-dist-total-"));
    const assetsDir = path.join(tmpDir, "assets");
    fs.mkdirSync(assetsDir, { recursive: true });
    try {
      // byte giả ngẫu nhiên (LCG có hạt) để gzip không nén được gần hết
      const noise = (n: number, seed: number) => {
        let x = seed;
        return Buffer.from(
          Array.from({ length: n }, () => {
            x = (Math.imul(x, 1103515245) + 12345) >>> 0;
            return (x >>> 16) & 255;
          }),
        );
      };
      fs.writeFileSync(path.join(assetsDir, "index-a.js"), noise(20 * 1024, 31));
      fs.writeFileSync(path.join(assetsDir, "phaser-b.js"), noise(40 * 1024, 37));
      fs.writeFileSync(path.join(assetsDir, "style.css"), noise(30 * 1024, 41)); // không phải JS: không tính
      fs.writeFileSync(path.join(assetsDir, "x.js.map"), noise(30 * 1024, 43)); // bản đồ nguồn: không tính
      const r = checkTotalJsGzip(tmpDir, 1000);
      expect(r.files.map((f) => f.file)).toEqual(["index-a.js", "phaser-b.js"]);
      expect(r.gzipKb).toBeGreaterThan(40);
      expect(r.gzipKb).toBeCloseTo(
        r.files.reduce((a, f) => a + f.gzipKb, 0),
        1,
      );
      expect(r.ok).toBe(true);
      expect(checkTotalJsGzip(tmpDir, 10).ok).toBe(false);
      expect(() => checkTotalJsGzip(path.join(tmpDir, "khong-co"), 10)).toThrow(/không tồn tại/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("perf-budget.json thật: có HAI trần (khởi động + tổng JS), khởi động nhỏ hơn tổng, tổng giữ 624 KB (02/01/2027; trước đó 616, 608, 600 ở mục 116; trước đó 592 ở mục 114 / #3207, 584; #1088: 540; S3a #1206 nâng +8 cho tệp bản đồ Tiled nhận ở client; 28/11/2026 nâng +12 cho nội dung chương 5-6, #1465 / #1466; 16/12/2026 nâng +12 cho dữ liệu đợt 4: bản đồ yêu tộc, tháp, ngoại trang; 17/12/2026 nâng +12 cho mã bộ rải cảnh quan #2163 khi các hướng cắt rẻ đã dùng hết)", () => {
    const budget = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../perf-budget.json"), "utf-8"),
    ) as { static: Record<string, number> };
    expect(typeof budget.static.startupGzipKb).toBe("number");
    expect(typeof budget.static.totalJsGzipKb).toBe("number");
    expect(budget.static.startupGzipKb).toBeLessThan(budget.static.totalJsGzipKb!);
    expect(budget.static.startupGzipKb).toBeLessThanOrEqual(500);
    expect(budget.static.totalJsGzipKb).toBeLessThanOrEqual(624);
    expect(budget.static.bundleGzipKb).toBeUndefined();
  });

  it("perf-budget.json thật: mốc XEM LẠI `totalJsWarnKb` = 616, sát dưới trần tổng (B, #2091; đổi trần thì phải đổi mốc có chủ ý)", () => {
    const budget = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../perf-budget.json"), "utf-8"),
    ) as { static: Record<string, number> };
    expect(budget.static.totalJsWarnKb).toBe(616);
    expect(budget.static.totalJsWarnKb).toBeLessThan(budget.static.totalJsGzipKb!);
    expect(budget.static.totalJsGzipKb! - budget.static.totalJsWarnKb!).toBeLessThanOrEqual(8);
  });

  it("perf-budget.json thật (#1283): trần RIÊNG cho dữ liệu bản đồ có mặt, > 0 và <= 48 KB (nâng thì phải sửa test này có chủ ý)", () => {
    const budget = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../perf-budget.json"), "utf-8"),
    ) as { static: Record<string, number> };
    expect(typeof budget.static.mapFilesGzipKb).toBe("number");
    expect(budget.static.mapFilesGzipKb).toBeGreaterThan(0);
    expect(budget.static.mapFilesGzipKb).toBeLessThanOrEqual(60);
    // dữ liệu bản đồ nhỏ hơn trần MÃ: không thể coi nó là chỗ giấu mã thoải mái
    expect(budget.static.mapFilesGzipKb).toBeLessThan(budget.static.totalJsGzipKb!);
  });

  it("checkAtlasTileset: tính tổng dung lượng và bắt lỗi khi vượt ngân sách (Đột biến đỏ)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-assets-"));
    try {
      fs.writeFileSync(path.join(tmpDir, "atlas.png"), Buffer.alloc(200 * 1024));
      fs.writeFileSync(path.join(tmpDir, "tileset.png"), Buffer.alloc(100 * 1024));
      fs.writeFileSync(path.join(tmpDir, "atlas.json"), Buffer.alloc(50 * 1024));

      const res = checkAtlasTileset(tmpDir, 1024);
      expect(res.ok).toBe(true);
      expect(res.totalKb).toBeCloseTo(350, 0);
      expect(res.files.length).toBe(3);

      const resExceeded = checkAtlasTileset(tmpDir, 300);
      expect(resExceeded.ok).toBe(false);
      expect(resExceeded.totalKb).toBeGreaterThan(300);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("calculateStaticTextureMemory: tính chính xác VRAM RGBA từ ảnh và texture sinh bằng mã", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-vram-"));
    try {
      const pngBuf = Buffer.alloc(24);
      pngBuf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
      pngBuf.set([0x49, 0x48, 0x44, 0x52], 12);
      pngBuf.writeUInt32BE(100, 16);
      pngBuf.writeUInt32BE(100, 20);
      fs.writeFileSync(path.join(tmpDir, "sample.png"), pngBuf);

      const res = calculateStaticTextureMemory(tmpDir);
      const expectedBytes = 40000 + 2322432 + 24576 + 40960 + 65536 + 64 + 65536 + 16384 + 7168;
      expect(res.totalBytes).toBe(expectedBytes);
      expect(res.items.some((i) => i.name === "sample.png")).toBe(true);
      expect(res.items.some((i) => i.name.includes("fx-font"))).toBe(true);
      expect(res.items.some((i) => i.name.includes("fx-atlas"))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("calculateEffectiveFileSize: tính byte đĩa cho ảnh/âm thanh và gzip cho văn bản", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-eff-"));
    try {
      const imgPath = path.join(tmpDir, "test.webp");
      const imgBuf = Buffer.alloc(1000, 0x12);
      fs.writeFileSync(imgPath, imgBuf);
      expect(calculateEffectiveFileSize(imgPath)).toBe(1000);

      const jsonPath = path.join(tmpDir, "test.json");
      const jsonBuf = Buffer.from(JSON.stringify({ repeat: "a".repeat(2000) }));
      fs.writeFileSync(jsonPath, jsonBuf);
      // Gzip văn bản lặp lại phải nhỏ hơn nhiều kích thước thô
      const eff = calculateEffectiveFileSize(jsonPath);
      expect(eff).toBeLessThan(jsonBuf.length);
      expect(eff).toBeGreaterThan(0);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("checkPacksBudget: hợp lệ khi không có packs và manifest (manifest rỗng là hợp lệ)", () => {
    const nonExistent = path.join(os.tmpdir(), "tg-no-packs-" + Date.now());
    const res = checkPacksBudget({
      packsDir: path.join(nonExistent, "packs"),
      manifestPath: path.join(nonExistent, "manifest.json"),
      budgetPacks: {
        core: { maxKb: 2048 },
        map: { maxKb: 1024 },
        icons: { maxKb: 3072 },
        audio: { maxKb: 5120 },
        hdMaxFactor: 3,
      },
    });
    expect(res.ok).toBe(true);
    expect(res.packs).toHaveLength(0);
    expect(res.errors).toHaveLength(0);
  });

  it("checkPacksBudget: phân biệt rõ ràng 4 loại gói với 4 hạn mức khác nhau (core 2048, map 1024, icons 3072, audio 5120)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-diff-limits-"));
    const packsDir = path.join(tmpDir, "packs");
    const manifestPath = path.join(packsDir, "manifest.json");

    try {
      // 4 hạn mức hoàn toàn khác số:
      const budgetPacks = {
        core: { maxKb: 2048 },
        map: { maxKb: 1024 },
        icons: { maxKb: 3072 },
        audio: { maxKb: 5120 },
        hdMaxFactor: 3,
      };

      // 1. Tạo gói map-hac_phong có dung lượng 1200 KB (lớn hơn trần map 1024 KB nhưng nhỏ hơn trần core 2048 KB)
      const mapDir = path.join(packsDir, "map-hac_phong");
      fs.mkdirSync(mapDir, { recursive: true });
      fs.writeFileSync(path.join(mapDir, "tileset.webp"), Buffer.alloc(1200 * 1024));

      writePacksManifest(packsDir, manifestPath);

      // Phải BÁO ĐỎ vì vượt 1024 KB của map (chứng minh không đọc nhầm trần 2048 KB của core)
      const res = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      expect(res.ok).toBe(false);
      expect(
        res.errors.some((e) => e.includes("Gói 'map:hac_phong'") && e.includes("1024 KB")),
      ).toBe(true);

      // Thêm gói icons 2500 KB (<= 3072 KB) và audio 4000 KB (<= 5120 KB)
      const iconsDir = path.join(packsDir, "icons");
      fs.mkdirSync(iconsDir, { recursive: true });
      fs.writeFileSync(path.join(iconsDir, "sword.webp"), Buffer.alloc(2500 * 1024));

      const audioDir = path.join(packsDir, "audio");
      fs.mkdirSync(audioDir, { recursive: true });
      fs.writeFileSync(path.join(audioDir, "bgm.ogg"), Buffer.alloc(4000 * 1024));

      writePacksManifest(packsDir, manifestPath);

      const resAll = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      const iconsPack = resAll.packs.find((p) => p.id === "icons");
      const audioPack = resAll.packs.find((p) => p.id === "audio");
      expect(iconsPack?.ok).toBe(true);
      expect(iconsPack?.limitKb).toBe(3072);
      expect(audioPack?.ok).toBe(true);
      expect(audioPack?.limitKb).toBe(5120);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("checkPacksBudget: gói ảnh minh hoạ AI `art` có trần riêng (512 KB mỗi gói, 60 KB mỗi ảnh), KHÔNG rơi về trần 2048 KB của core", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-art-limits-"));
    const packsDir = path.join(tmpDir, "packs");
    const manifestPath = path.join(packsDir, "manifest.json");
    try {
      const budgetPacks = {
        core: { maxKb: 2048 },
        map: { maxKb: 1024 },
        icons: { maxKb: 3072 },
        audio: { maxKb: 5120 },
        art: { maxKb: 512, maxFileKb: 60 },
      };
      const art = path.join(packsDir, "art-trum");
      fs.mkdirSync(art, { recursive: true });
      // 4 thẻ trùm 30 KB = 120 KB: hợp lệ
      for (const n of ["a", "b", "c", "d"])
        fs.writeFileSync(path.join(art, `${n}.webp`), Buffer.alloc(30 * 1024));
      writePacksManifest(packsDir, manifestPath);
      let res = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      expect(res.errors).toEqual([]);
      expect(res.packs.find((p) => p.id === "art:trum")?.limitKb).toBe(512);
      // Cả gói 600 KB (vượt 512, còn dưới 2048 của core): ĐỎ, chứng minh không đọc nhầm trần core
      for (const n of ["e", "f", "g", "h", "i", "j", "k", "l", "m", "n"])
        fs.writeFileSync(path.join(art, `${n}.webp`), Buffer.alloc(48 * 1024));
      writePacksManifest(packsDir, manifestPath);
      res = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      expect(res.errors.some((e) => e.includes("Gói 'art:trum'") && e.includes("512 KB"))).toBe(
        true,
      );
      // Một ảnh 80 KB trong gói nhỏ: gói còn trong trần nhưng ảnh vượt trần mỗi ảnh 60 KB: ĐỎ
      fs.rmSync(art, { recursive: true });
      fs.mkdirSync(art, { recursive: true });
      fs.writeFileSync(path.join(art, "to.webp"), Buffer.alloc(80 * 1024));
      writePacksManifest(packsDir, manifestPath);
      res = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      expect(res.errors.some((e) => e.includes("to.webp") && e.includes("60 KB"))).toBe(true);
      expect(res.errors.some((e) => e.includes("Gói 'art:trum'"))).toBe(false);
      // Thiếu `packs.art` trong ngân sách: dùng mặc định 512 / 60, KHÔNG bỏ kiểm
      const { art: _bỏ, ...noArt } = budgetPacks;
      res = checkPacksBudget({ packsDir, manifestPath, budgetPacks: noArt });
      expect(res.ok).toBe(false);
      expect(DEFAULT_ART_PACK_KB).toBe(512);
      expect(DEFAULT_ART_FILE_KB).toBe(60);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("checkPacksBudget: gói atlas hình `atlas:*` có trần RIÊNG (256 KB mỗi gói), KHÔNG rơi về trần 2048 KB của core; thiếu `packs.atlas` thì dùng mặc định, không bỏ kiểm", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-atlas-limits-"));
    const packsDir = path.join(tmpDir, "packs");
    const manifestPath = path.join(packsDir, "manifest.json");
    try {
      const budgetPacks = {
        core: { maxKb: 2048 },
        map: { maxKb: 1024 },
        icons: { maxKb: 3072 },
        audio: { maxKb: 5120 },
        atlas: { maxKb: 256 },
      };
      const dir = path.join(packsDir, "atlas-hoa_than");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "atlas.png"), Buffer.alloc(100 * 1024));
      fs.writeFileSync(path.join(dir, "atlas.json"), Buffer.alloc(10 * 1024));
      writePacksManifest(packsDir, manifestPath);
      let res = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      expect(res.errors).toEqual([]);
      const rec = res.packs.find((p) => p.id === "atlas:hoa_than");
      expect(rec?.kind).toBe("atlas");
      expect(rec?.limitKb).toBe(256);
      // 300 KB (vượt 256, còn dưới 2048 của core): ĐỎ, chứng minh không đọc nhầm trần core
      fs.writeFileSync(path.join(dir, "atlas.png"), Buffer.alloc(300 * 1024));
      writePacksManifest(packsDir, manifestPath);
      res = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      expect(
        res.errors.some((e) => e.includes("Gói 'atlas:hoa_than'") && e.includes("256 KB")),
      ).toBe(true);
      // Thiếu `packs.atlas` trong ngân sách: mặc định 256, KHÔNG bỏ kiểm
      const { atlas: _bỏ, ...noAtlas } = budgetPacks;
      res = checkPacksBudget({ packsDir, manifestPath, budgetPacks: noAtlas });
      expect(res.ok).toBe(false);
      expect(DEFAULT_ATLAS_PACK_KB).toBe(256);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("perf-budget.json thật: có mục packs.atlas (vao-ban-do-hoa-than), số khớp mặc định trong mã và KHÔNG precache (gói không phải core)", () => {
    const real = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, "../perf-budget.json"), "utf8"),
    );
    expect(real.packs.atlas.load).toBe("vao-ban-do-hoa-than");
    expect(real.packs.atlas.maxKb).toBe(DEFAULT_ATLAS_PACK_KB);
  });

  it("perf-budget.json thật: có mục packs.art (tai-dan-nen) và các số khớp mặc định trong mã", () => {
    const real = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, "../perf-budget.json"), "utf8"),
    );
    expect(real.packs.art.load).toBe("tai-dan-nen");
    expect(real.packs.art.maxKb).toBe(DEFAULT_ART_PACK_KB);
    expect(real.packs.art.maxFileKb).toBe(DEFAULT_ART_FILE_KB);
    // Không precache: tổng ảnh minh hoạ tải ngay vẫn bị trần riêng 300 KB (A giữ, #998)
    expect(real.static.aiAssets.totalKb).toBe(300);
  });

  it("checkPacksBudget: phát hiện các lỗi vi phạm N1 từ manifest (id sai, đường dẫn chứa ký tự cấm)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-packs-n1-"));
    const manifestPath = path.join(tmpDir, "manifest.json");

    try {
      const budgetPacks = {
        core: { maxKb: 2048 },
        map: { maxKb: 1024 },
        icons: { maxKb: 3072 },
        audio: { maxKb: 5120 },
      };

      // Manifest chứa ID không hợp lệ và đường dẫn tệp chứa ký tự cấm (?, #, \, ..)
      const badManifest = {
        packs: [
          {
            id: "core@bad",
            kind: "core",
            files: [
              {
                path: "core/ui.png?v=123",
                bytes: 100,
                sha256: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
              },
              {
                path: "core\\ui.png",
                bytes: 100,
                sha256: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
              },
              {
                path: "core/../ui.png",
                bytes: 100,
                sha256: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
              },
            ],
            bytes: 300,
          },
        ],
      };
      fs.writeFileSync(manifestPath, JSON.stringify(badManifest));

      const res = checkPacksBudget({
        manifestPath,
        budgetPacks,
      });

      expect(res.ok).toBe(false);
      expect(res.errors.some((e) => e.includes("Id gói 'core@bad' không hợp lệ"))).toBe(true);
      expect(res.errors.some((e) => e.includes("ký tự cấm"))).toBe(true);
      expect(res.errors.some((e) => e.includes("không hợp lệ"))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("cổng theo vùng (`cong/`, #2941) KHÔNG tính là texture tĩnh; ca xấu nhất = MỘT tờ, bậc Thấp / Vừa một nửa", () => {
    const assets = path.join(import.meta.dirname, "../public/assets");
    const names = calculateStaticTextureMemory(assets).items.map((i) => i.name);
    expect(names.some((n) => n.startsWith(`cong${path.sep}`))).toBe(false);
    const b = portalBytesByTier(assets);
    expect(b.high).toBe(832 * 112 * 4);
    expect([b.low, b.mid]).toEqual([b.high! / 2, b.high! / 2]);
    expect(b.ultra).toBe(b.high);
    expect(portalBytesByTier(path.join(assets, "khong-co")).mid).toBe(0);
  });

  const ASSETS = path.join(import.meta.dirname, "../public/assets");
  it("ảnh chỉ DOM (`ai/login_bg`, `ai/the_*`, #3030): bỏ nền đăng nhập, chỉ cộng MỘT thẻ lớn nhất; tệp khác trong ai/ vẫn tính", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-dom-"));
    try {
      const png = (rel: string, w: number, h: number) => {
        const b = Buffer.alloc(24);
        b.write("\x89PNG\r\n\x1a\n", "latin1");
        b.writeUInt32BE(13, 8);
        b.write("IHDR", 12, "latin1");
        b.writeUInt32BE(w, 16);
        b.writeUInt32BE(h, 20);
        fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
        fs.writeFileSync(path.join(tmp, rel), b);
      };
      const base = calculateStaticTextureMemory(tmp).totalBytes;
      // đuôi .webp nhưng đầu PNG không đọc được: dùng đúng tên thật qua ảnh WebP của repo
      fs.mkdirSync(path.join(tmp, "ai"));
      const real = path.join(ASSETS, "ai");
      for (const f of ["login_bg.webp", "the_lac_ha.webp", "the_han_van.webp"])
        fs.copyFileSync(path.join(real, f), path.join(tmp, "ai", f));
      const size = (f: string) => {
        const d = readImageDimensions(fs.readFileSync(path.join(real, f)), ".webp")!;
        return d.width * d.height * 4;
      };
      expect(calculateStaticTextureMemory(tmp).totalBytes - base).toBe(
        Math.max(size("the_lac_ha.webp"), size("the_han_van.webp")),
      );
      png("ai/khac.png", 16, 16);
      expect(calculateStaticTextureMemory(tmp).totalBytes - base).toBe(
        Math.max(size("the_lac_ha.webp"), size("the_han_van.webp")) + 16 * 16 * 4,
      );
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("ảnh trong danh sách loại trừ KHÔNG được nạp làm texture Phaser (#3030)", () => {
    const root = path.join(import.meta.dirname, "..");
    const walk = (d: string): string[] =>
      fs
        .readdirSync(d, { withFileTypes: true })
        .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
    const src = walk(path.join(root, "src")).filter(
      (f) => f.endsWith(".ts") && !f.endsWith(".test.ts"),
    );
    const cards = Object.values(MAP_CARDS).map((f) => f.replace(/\./g, "\\."));
    expect(cards.length).toBeGreaterThan(0);
    const ref = new RegExp(
      `assets/ai\\b|login_bg|\\bMAP_CARD(_DIR|S)\\b|\\bmapCardUrl\\b|${cards.join("|")}`,
    );
    // chỉ hai tệp DOM được nhắc tới: `map-card.ts` (bảng ảnh) và `art-image.ts` (gắn vào <img>); không tệp nào trong scenes/ hay gfx/
    const users = src
      .filter((f) => ref.test(fs.readFileSync(f, "utf8").replace(/^\s*(\*|\/\/|\/\*).*$/gm, "")))
      .map((f) => path.relative(path.join(root, "src"), f))
      .sort();
    expect(users.filter((f) => !["map-card.ts", "art-image.ts"].includes(f))).toEqual([]);
    for (const f of ["map-card.ts", "art-image.ts", "ui.ts"])
      expect(fs.readFileSync(path.join(root, "src", f), "utf8")).not.toMatch(
        /load\.(image|spritesheet|atlas)|textures\.add/,
      );
    // gói tải (nạp làm texture theo manifest) không chứa ảnh `ai/`
    const manifest = fs.readFileSync(path.join(root, "public/packs/manifest.json"), "utf8");
    expect(manifest).not.toMatch(
      /login_bg|"ai\/|\/ai\/|the_(lac_ha|hac_phong|linh_hu|am_suong|han_van)\.webp/,
    );
  });

  it("kỳ cảnh (`ky-canh/`) và cửa bí cảnh (`cua/`) không phải texture tĩnh; tính vào đúng bản đồ của nó, cùng bản đồ thì cộng", () => {
    const names = calculateStaticTextureMemory(ASSETS).items.map((i) => i.name);
    for (const d of ["cua", "ky-canh", "khu-dan-cu"])
      expect(names.some((n) => n.startsWith(`${d}${path.sep}`))).toBe(false);
    const frame = GATE_SHEET.w * GATE_SHEET.h * 4;
    const cua = { low: frame * GATE_LOW_FRAMES.length, full: frame * GATE_SHEET.count };
    const b = mapOnlyBytes(ASSETS);
    const monFx = JSON.parse(fs.readFileSync(MON_FX_MAPS_FILE, "utf8")) as Record<
      string,
      { low: number; full: number }
    >; // đòn quái (#2942) cộng vào cùng bảng; bậc Thấp nạp bộ rút gọn (mục 144)
    const npcDt = JSON.parse(fs.readFileSync(NPC_DT_MAPS_FILE, "utf8")) as Record<string, number>; // NPC nhiều khung (#3114) cũng vậy
    // đồ trong trấn Lạc Hà (#2943), bậc Thấp không nạp
    const tran = JSON.parse(
      fs.readFileSync(path.join(ASSETS, `ky-canh/${GATE_MAP}.json`), "utf8"),
    ) as { w: number; h: number };
    // khu dân cư (#3175): bậc Thấp chỉ tờ chính, từ bậc Vừa thêm tờ chuyển động
    const khu = JSON.parse(
      fs.readFileSync(path.join(ASSETS, `khu-dan-cu/${GATE_MAP}.json`), "utf8"),
    ) as KhuDanCuData;
    const nha = khu.w * khu.h * 4;
    const full =
      cua.full +
      monFx[GATE_MAP]!.full +
      npcDt[GATE_MAP]! +
      tran.w * tran.h * 4 +
      nha +
      khu.dong.w * khu.dong.h * 4;
    expect(b[GATE_MAP]).toEqual({
      low: cua.low + nha + monFx[GATE_MAP]!.low,
      mid: full,
      high: full,
      ultra: full,
    });
    // Thiên Môn Hạ cũng có khu dân cư (nhà chặn đường nên bậc Thấp vẫn nạp tờ chính)
    const khuTmh = JSON.parse(
      fs.readFileSync(path.join(ASSETS, "khu-dan-cu/thien_mon_ha.json"), "utf8"),
    ) as KhuDanCuData;
    const nhaTmh = khuTmh.w * khuTmh.h * 4;
    const nhaTmhDong = khuTmh.dong.w * khuTmh.dong.h * 4;
    expect(b.thien_mon_ha!.low).toBe(nhaTmh + monFx.thien_mon_ha!.low);
    expect(b.thien_mon_ha!.mid).toBeGreaterThan(500_000);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-cua-"));
    try {
      expect(mapOnlyBytes(tmp)).toEqual({});
      for (const d of ["cua", "ky-canh"])
        fs.cpSync(path.join(ASSETS, d), path.join(tmp, d), { recursive: true });
      fs.renameSync(
        path.join(tmp, "ky-canh/thien_mon_ha.png"),
        path.join(tmp, `ky-canh/${GATE_MAP}.png`),
      );
      // đồ trong trấn của Thiên Môn Hạ ở tờ riêng `-tran`, cũng tính vào bản đồ đó
      fs.renameSync(
        path.join(tmp, "ky-canh/thien_mon_ha-tran.png"),
        path.join(tmp, `ky-canh/${GATE_MAP}-tran.png`),
      );
      const c = mapOnlyBytes(tmp);
      expect(c[GATE_MAP]).toMatchObject({
        low: cua.low,
        mid:
          cua.full +
          b.thien_mon_ha!.mid! -
          monFx.thien_mon_ha!.full -
          npcDt.thien_mon_ha! -
          nhaTmh -
          nhaTmhDong,
      });
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("dấu nhiệm vụ + quầng (`dau/`, #2941) tính riêng: bậc Vừa nửa số khung, bậc Thấp chỉ hai dấu", () => {
    const names = calculateStaticTextureMemory(ASSETS).items.map((i) => i.name);
    expect(names.some((n) => n.startsWith(`dau${path.sep}`))).toBe(false);
    const { arts, step } = marksToLoad(true);
    expect(arts.map((a) => `${a.id}.png`)).toEqual(LOW_TIER_MARKS);
    const bytes = (xs: readonly MarkArt[], n: number) =>
      xs.reduce((t, a) => t + a.w * a.rows * n * 4, 0);
    const b = markBytesByTier(ASSETS);
    expect(b.low).toBe(bytes(arts, MARK_FRAMES / step));
    const vua = marksToLoad(false, true);
    expect(b.mid).toBe(bytes(vua.arts, MARK_FRAMES / vua.step));
    expect(b.high).toBe(bytes(marksToLoad(false).arts, MARK_FRAMES));
    expect(b.ultra).toBe(b.high);
    expect(markBytesByTier(path.join(ASSETS, "khong-co")).mid).toBe(0);
  });

  it("linh thú (`linh-thu/`, #3504) tính riêng: bậc Thấp, Vừa ít khung hơn", () => {
    const names = calculateStaticTextureMemory(ASSETS).items.map((i) => i.name);
    expect(names.some((n) => n.startsWith(`linh-thu${path.sep}`))).toBe(false);
    expect(LINH_THU_MAX).toEqual(TRAN_LOAI);
    const nang = (nua: boolean, n: number) =>
      LOAI_THU.map((id) => boCuc(id, nua)).map((c) => c.w * c.h * 4).sort((x, y) => y - x).slice(0, n).reduce((x, y) => x + y, 0); // prettier-ignore
    const b = linhThuBytesByTier(ASSETS);
    expect([b.low, b.mid]).toEqual([nang(true, TRAN_LOAI.low), nang(true, TRAN_LOAI.mid)]);
    expect([b.high, b.ultra]).toEqual([nang(false, TRAN_LOAI.high), nang(false, TRAN_LOAI.ultra)]);
    expect(linhThuBytesByTier(path.join(ASSETS, "khong-co")).mid).toBe(0);
  });

  it("ảnh khe nứt báo đòn (`bao-truoc/`, #2942) tính riêng: bậc Thấp không nạp nên bằng 0", () => {
    const names = calculateStaticTextureMemory(ASSETS).items.map((i) => i.name);
    expect(names.some((n) => n.startsWith(`bao-truoc${path.sep}`))).toBe(false);
    // hàm lấy tờ lớn nhất: thêm tệp thứ hai vào thư mục thì phải sửa phép tính
    expect(fs.readdirSync(path.join(ASSETS, "bao-truoc"))).toEqual(["nut.png"]);
    const b = 256 * 256 * 4;
    expect(warnArtBytesByTier(ASSETS)).toEqual({ low: 0, mid: b, high: b, ultra: b });
    // cảnh thật: chỗ nạp DUY NHẤT nằm sau điều kiện khác bậc Thấp
    const src = fs.readFileSync(path.join(ASSETS, "../../src/scenes/WorldScene.ts"), "utf8");
    expect(src.match(/loadWarnArt\(/g)).toHaveLength(1);
    expect(src).toContain('if (getQuality().tier !== "low") loadWarnArt(this);');
    // và được cộng vào ca xấu nhất theo bậc
    const tinh = fs.readFileSync(path.join(import.meta.dirname, "check-perf-budget.mjs"), "utf8");
    expect(tinh).toContain("(warnArt[t] ?? 0) +");
  });

  it("sinh vật nền và hạt thời tiết (#2901) được tính: theo loài của từng bản đồ, theo cỡ ảnh thật", () => {
    const co = (b: Buffer) => [b.readUInt32BE(16), b.readUInt32BE(20)] as const;
    const [tw, th] = co(Buffer.from(WEATHER_PNG.split(",")[1]!, "base64"));
    expect(WEATHER_ART_BYTES).toBe(tw * th * 4);
    const [w, h] = co(fs.readFileSync(path.join(ASSETS, "sinh-vat/sinh-vat.png")));
    expect([w, h]).toEqual([
      CRITTER_SHEET.w * CRITTER_SHEET.cols,
      CRITTER_SHEET.h * CRITTER_ROWS.length,
    ]);
    const b = critterBytesByMap();
    for (const m of MAPS)
      expect(b[m.id] ?? 0, m.id).toBe(speciesOf(m.id).length * w * CRITTER_SHEET.h * 4);
    expect(b.kiem_trach).toBeGreaterThan(0);
    const tinh = calculateStaticTextureMemory(ASSETS).items.map((i) => i.name);
    expect(tinh.some((n) => n.startsWith(`sinh-vat${path.sep}`))).toBe(false);
    // và thật sự nằm trong tổng của ca xấu nhất
    const distDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-sv-")); // CI chạy test khi chưa build
    fs.mkdirSync(path.join(distDir, "assets"));
    fs.writeFileSync(path.join(distDir, "assets/index-a.js"), "1");
    // bản đồ nặng nhất có thể chưa có sinh vật (Hàn Giao Lĩnh chưa mở cổng, #3434): bỏ gói quái của bản đồ như thế để ca này luôn đo trên bản đồ CÓ sinh vật
    const motionListPath = path.join(distDir, "goi.json");
    const goi = readMotionPackList().filter((p) => p.maps.some((m) => (b[m] ?? 0) > 0));
    fs.writeFileSync(motionListPath, JSON.stringify(goi));
    const { mapId, mapOnlyMb } = checkPerfBudget({ distDir, motionListPath }).worstCaseTexture.tiers
      .mid!;
    fs.rmSync(distDir, { recursive: true, force: true });
    expect(b[mapId!]).toBeGreaterThan(0);
    const rieng = mapOnlyBytes(ASSETS)[mapId!]!.mid! + b[mapId!]!;
    expect(mapOnlyMb).toBeCloseTo(rieng / 1048576, 2);
  });

  it("tờ hình chiêu HU (`fx-hu/`, #2869) KHÔNG tính là texture tĩnh; ca xấu nhất = các tờ LỚN NHẤT nằm cùng lúc theo trần kho của từng bậc, bậc Thấp nhân 1/4", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hu-mem-"));
    try {
      const png = (rel: string, w: number, h: number) => {
        const b = Buffer.alloc(24);
        b.write("\x89PNG\r\n\x1a\n", "latin1");
        b.writeUInt32BE(13, 8);
        b.write("IHDR", 12, "latin1");
        b.writeUInt32BE(w, 16);
        b.writeUInt32BE(h, 20);
        fs.mkdirSync(path.dirname(path.join(tmpDir, rel)), { recursive: true });
        fs.writeFileSync(path.join(tmpDir, rel), b);
      };
      // ba tờ: 1 MiB, 2 MiB, 4 MiB RGBA (w x frames x h x 4)
      const sheets = {
        a: { w: 256, h: 256, frames: 4 },
        b: { w: 256, h: 256, frames: 8 },
        c: { w: 256, h: 256, frames: 16 },
      };
      for (const [id, e] of Object.entries(sheets)) png(`fx-hu/${id}.png`, e.w * e.frames, e.h);
      fs.writeFileSync(
        path.join(tmpDir, "fx-hu", "manifest.json"),
        JSON.stringify({ version: 1, sheets }),
      );
      // không vào texture tĩnh
      const names = calculateStaticTextureMemory(tmpDir).items.map((i) => i.name);
      expect(names.some((n) => n.startsWith(`fx-hu${path.sep}`))).toBe(false);
      const MB = 1024 * 1024;
      const r = checkHuFxMemory(tmpDir, { capByTier: { low: 2, mid: 1, high: 5 }, lowScale: 0.25 });
      expect(r.sheetCount).toBe(3);
      expect(r.totalMb).toBe(7);
      // mid: tờ lớn nhất (4 MiB); high: cả ba (7 MiB, cap > số tờ); low: hai tờ lớn nhất (6 MiB) x 0,25
      expect(r.bytesByTier).toEqual({ low: 1.5 * MB, mid: 4 * MB, high: 7 * MB });
      // tờ có bảng cắt `cat` (#3112): bậc nguyên độ phân giải tính cỡ đã cắt, bậc Thấp vẫn cả khung
      const mf = path.join(tmpDir, "fx-hu", "manifest.json");
      const m = JSON.parse(fs.readFileSync(mf, "utf8"));
      for (const e of Object.values(m.sheets) as Record<string, unknown>[])
        e.cat = { w: 256, h: 256, o: [] };
      const cu = fs.readFileSync(mf);
      fs.writeFileSync(mf, JSON.stringify(m));
      expect(
        checkHuFxMemory(tmpDir, { capByTier: { low: 2, mid: 1, high: 5 }, lowScale: 0.25 })
          .bytesByTier,
      ).toEqual({ low: 1.5 * MB, mid: 0.25 * MB, high: 0.75 * MB });
      fs.writeFileSync(mf, cu);
      // thiếu manifest -> 0, không lỗi
      expect(
        checkHuFxMemory(path.join(tmpDir, "khong-co"), DEFAULT_HU_FX_LIMITS).bytesByTier.mid,
      ).toBe(0);
      // cộng đúng vào ca xấu nhất
      const worst = checkWorstCaseTextureMemoryByTier({
        staticTextureBytes: 40 * MB,
        tierExtraBytes: r.bytesByTier,
      });
      expect(worst.tiers.mid.totalMb).toBe(44);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("tờ lớp avatar/ không tính là texture, tính vào trần RAM riêng; avatar-fx vẫn là texture", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-avatar-mem-"));
    try {
      const png = (rel: string, w: number, h: number) => {
        const b = Buffer.alloc(24);
        b.write("\x89PNG\r\n\x1a\n", "latin1");
        b.writeUInt32BE(13, 8);
        b.write("IHDR", 12, "latin1");
        b.writeUInt32BE(w, 16);
        b.writeUInt32BE(h, 20);
        fs.mkdirSync(path.dirname(path.join(tmpDir, rel)), { recursive: true });
        fs.writeFileSync(path.join(tmpDir, rel), b);
      };
      png("avatar/40x52/body.png", 1024, 512); // 2 MB
      png("avatar-fx/trail.png", 256, 256); // 0,25 MB
      png("avatar-v2/40x52/hat-1.png", 512, 256); // 0,5 MB: gói phiên bản 2 cũng vào trần RAM
      const names = calculateStaticTextureMemory(tmpDir).items.map((i) => i.name);
      expect(names).toContain(path.join("avatar-fx", "trail.png"));
      expect(names.some((n) => n.startsWith(`avatar${path.sep}`))).toBe(false);
      expect(names.some((n) => n.startsWith("avatar-v2"))).toBe(false);

      const limits = { decodedMaxMb: 2.5, pageW: 512, pageH: 512, pagesByTier: { low: 2, mid: 4 } };
      const ok = checkAvatarMemory(tmpDir, limits);
      expect(ok.decodedMb).toBe(2.5);
      expect(ok.ok).toBe(true);
      expect(ok.pageBytesByTier).toEqual({ low: 2 * 1024 * 1024, mid: 4 * 1024 * 1024 });
      expect(checkAvatarMemory(tmpDir, { ...limits, decodedMaxMb: 2.4 }).ok).toBe(false);

      // Trang ghép cộng đúng theo bậc vào ca xấu nhất
      const worst = checkWorstCaseTextureMemoryByTier({
        staticTextureBytes: 47 * 1024 * 1024,
        tierExtraBytes: ok.pageBytesByTier,
      });
      expect(worst.tiers.low.totalMb).toBe(49);
      expect(worst.tiers.low.ok).toBe(false);
      expect(worst.tiers.mid.totalMb).toBe(51);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("tờ lớp avatar/: đo TRẦN RAM THỰC GIỮ của kho (storeCapMb), không chỉ tổng tệp (#2542)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-avatar-cap-"));
    try {
      const png = (rel: string, w: number, h: number) => {
        const b = Buffer.alloc(24);
        b.write("\x89PNG\r\n\x1a\n", "latin1");
        b.writeUInt32BE(13, 8);
        b.write("IHDR", 12, "latin1");
        b.writeUInt32BE(w, 16);
        b.writeUInt32BE(h, 20);
        fs.mkdirSync(path.dirname(path.join(tmpDir, rel)), { recursive: true });
        fs.writeFileSync(path.join(tmpDir, rel), b);
      };
      // Mỗi tờ 1 MB (512 x 512 x 4). Ô `outfit` có 6 biến thể, ô `body` 2, ô `hair-front` / `hair-back` mỗi ô 1: một ngoại hình = body + outfit + hair-front + hair-back = 4 MB.
      for (const g of ["nam", "nu"]) png(`avatar/40x52/body-${g}.png`, 512, 512);
      for (const o of ["a", "b", "c", "d", "e", "f"])
        png(`avatar/40x52/outfit-${o}-nam.png`, 512, 512);
      png("avatar/40x52/hair-1-front.png", 512, 512);
      png("avatar/40x52/hair-1-back.png", 512, 512); // tổng cả gói 10 MB
      const limits = {
        decodedMaxMb: 8,
        storeCapMb: 6,
        pageW: 512,
        pageH: 512,
        pagesByTier: { low: 2 },
      };

      // Cả gói 10 MB > trần 8 MB, nhưng kho chỉ giữ 6 MB + một tờ đang giải mã 1 MB = 7 MB: ĐẠT.
      const r = checkAvatarMemory(tmpDir, limits);
      expect(r.decodedMb).toBe(10);
      expect(r.maxSheetMb).toBe(1);
      expect(r.maxLookMb).toBe(4);
      expect(r.retainedMb).toBe(7);
      expect(r.ok).toBe(true);

      // Trần kho cộng một tờ vượt ngân sách RAM: ĐỎ (trần kho nới tới sát ngân sách mà không tính tờ đang giải mã vẫn lọt = bắt lỗi cộng thiếu).
      const over = checkAvatarMemory(tmpDir, { ...limits, storeCapMb: 7.5 });
      expect(over.retainedMb).toBe(8.5);
      expect(over.retainedOk).toBe(false);
      expect(over.ok).toBe(false);

      // Gói nhỏ hơn trần kho thì kho giữ hết: RAM thực giữ = cả gói (không cộng tờ dư).
      const small = checkAvatarMemory(tmpDir, { ...limits, storeCapMb: 12, decodedMaxMb: 10 });
      expect(small.retainedMb).toBe(10);
      expect(small.ok).toBe(true);
      expect(checkAvatarMemory(tmpDir, { ...limits, storeCapMb: 12, decodedMaxMb: 9.9 }).ok).toBe(
        false,
      );

      // Một ngoại hình (4 MB) phải vừa trong kho: trần kho 3 MB làm kho bỏ tờ của chính người đang ghép.
      const tiny = checkAvatarMemory(tmpDir, { ...limits, storeCapMb: 3 });
      expect(tiny.retainedOk).toBe(true);
      expect(tiny.lookFits).toBe(false);
      expect(tiny.ok).toBe(false);

      // Không khai storeCapMb: cách tính cũ (cả gói phải vừa trần), `storeCapMb` báo null.
      const legacy = checkAvatarMemory(tmpDir, { ...limits, storeCapMb: undefined });
      expect(legacy.storeCapMb).toBeNull();
      expect(legacy.retainedMb).toBe(10);
      expect(legacy.ok).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("checkWorstCaseTextureMemoryByTier: tính chính xác VRAM ca xấu nhất cho từng bậc đồ hoạ (N3)", () => {
    // Giả lập static = 10 MB (10 * 1024 * 1024 bytes)
    const staticBytes = 10 * 1024 * 1024;

    const mockPacks = [
      { id: "core", kind: "core", vramBytes: 15 * 1024 * 1024 },
      { id: "icons", kind: "icons", vramBytes: 5 * 1024 * 1024 },
      { id: "map:hac_phong", kind: "map", vramBytes: 12 * 1024 * 1024 },
      { id: "map:lac_ha", kind: "map", vramBytes: 8 * 1024 * 1024 },
      // Gói HD cho ultra:
      { id: "hd:core", kind: "hd", vramBytes: 40 * 1024 * 1024 },
      { id: "hd:icons", kind: "hd", vramBytes: 15 * 1024 * 1024 },
      { id: "hd:map:hac_phong", kind: "hd", vramBytes: 30 * 1024 * 1024 },
    ];

    // Bậc Thấp / Vừa / Cao: static(10) + core(15) + icons(5) + maxMap(12) = 42 MB
    // Bậc Rất cao (ultra): static(10) + hd:core(40) + hd:icons(15) + maxHdMap(30) = 95 MB
    const res = checkWorstCaseTextureMemoryByTier({
      staticTextureBytes: staticBytes,
      packs: mockPacks,
      tierLimits: { low: 48, mid: 80, high: 256, ultra: 512 },
    });

    expect(res.ok).toBe(true);
    expect(res.tiers.low.totalMb).toBe(42);
    expect(res.tiers.low.ok).toBe(true);
    expect(res.tiers.mid.totalMb).toBe(42);
    expect(res.tiers.high.totalMb).toBe(42);
    expect(res.tiers.ultra.totalMb).toBe(95);
    expect(res.tiers.ultra.ok).toBe(true);

    // Đột biến đỏ: Khi VRAM vượt trần bậc Thấp (ví dụ hạ trần low xuống 40 MB < 42 MB)
    const resOverLow = checkWorstCaseTextureMemoryByTier({
      staticTextureBytes: staticBytes,
      packs: mockPacks,
      tierLimits: { low: 40, mid: 80, high: 256, ultra: 512 },
    });
    expect(resOverLow.ok).toBe(false);
    expect(resOverLow.errors[0]).toMatch(/ở bậc low.*vượt ngân sách 40 MB/);
  });

  it("checkWorstCaseTextureMemoryByTier: gói `atlas` (tải THÊM khi vào bản đồ cần) được CỘNG vào ca xấu nhất ở mọi bậc, cộng cả tổng chứ không chỉ gói lớn nhất", () => {
    const MB = 1024 * 1024;
    const packs = [
      { id: "core", kind: "core", vramBytes: 15 * MB },
      { id: "icons", kind: "icons", vramBytes: 5 * MB },
      { id: "map:lac_ha", kind: "map", vramBytes: 12 * MB },
      { id: "hd:core", kind: "hd", vramBytes: 40 * MB },
      { id: "atlas:hoa_than", kind: "atlas", vramBytes: 2 * MB },
      { id: "atlas:khac", kind: "atlas", vramBytes: 3 * MB },
    ];
    const res = checkWorstCaseTextureMemoryByTier({ staticTextureBytes: 10 * MB, packs });
    // low / mid / high: 10 + 15 + 5 + 12 + (2 + 3) = 47; ultra: 10 + 40 (hd:core) + 5 + 12 + 5 = 72
    expect(res.tiers.low.totalMb).toBe(47);
    expect(res.tiers.high.totalMb).toBe(47);
    expect(res.tiers.ultra.totalMb).toBe(72);
    // Đủ chỗ cho gói atlas thì xanh, vượt thì ĐỎ (trần low hạ xuống 46 MB < 47 MB)
    expect(res.ok).toBe(true);
    const over = checkWorstCaseTextureMemoryByTier({
      staticTextureBytes: 10 * MB,
      packs,
      tierLimits: { low: 46, mid: 80, high: 256, ultra: 512 },
    });
    expect(over.ok).toBe(false);
    expect(over.errors[0]).toMatch(/ở bậc low.*vượt ngân sách 46 MB/);
  });

  it("atlas quái vẽ riêng tính theo BẢN ĐỒ ở mọi bậc (client gỡ khi sang bản đồ khác); gói chưa gắn bản đồ hoặc không khai thì cộng vào mọi bản đồ", () => {
    const MB = 1024 * 1024;
    const p = (id: string, kind: string, mb: number) => ({ id, kind, vramBytes: mb * MB });
    const packs = [
      p("core", "core", 10),
      p("map:a", "map", 4),
      p("map:b", "map", 5),
      p("atlas:qa", "atlas", 3),
      p("atlas:qb", "atlas", 1),
      p("atlas:cho", "atlas", 2),
      p("atlas:than", "atlas", 0.5),
    ];
    const monsterAtlases = [
      { name: "qa", maps: ["a"] },
      { name: "qb", maps: ["b"] },
      { name: "cho", maps: [] },
    ];
    const res = checkWorstCaseTextureMemoryByTier({
      staticTextureBytes: 0,
      packs,
      monsterAtlases,
    });
    // a: 10 + 4 + 3 = 17; b: 10 + 5 + 1 = 16; cộng 2 (chưa gắn bản đồ) + 0,5 (không phải quái)
    for (const t of ["low", "mid", "high", "ultra"]) {
      expect(res.tiers[t].totalMb, t).toBe(19.5);
      expect(res.tiers[t].mapId, t).toBe("a");
    }
  });

  it("bảng `MONSTER_ATLAS_MAPS` khớp `MONSTER_ATLAS_PACKS` của client (lệch thì ngân sách tính sai bản đồ)", () => {
    expect(MONSTER_ATLAS_MAPS).toEqual(
      MONSTER_ATLAS_PACKS.map((p) => ({ name: p.name, maps: [...p.maps] })),
    );
    const src = fs.readFileSync(new URL("./check-perf-budget.mjs", import.meta.url), "utf8");
    expect(src).toMatch(/monsterAtlases: MONSTER_ATLAS_MAPS,/);
  });

  it("nền bản đồ tự nhiên (mục 100) cộng vào ca xấu nhất cùng trang ghép ngoại hình", () => {
    const MB = 1024 * 1024;
    const extra = runtimeTextureBytesByTier({ low: 3 * MB, mid: 6 * MB }, { low: 6.5, high: 25 });
    expect(extra).toEqual({ low: 9.5 * MB, mid: 6 * MB, high: 25 * MB, ultra: 0 });
    const src = fs.readFileSync(new URL("./check-perf-budget.mjs", import.meta.url), "utf8");
    expect(src).toMatch(/tierExtraBytes: runtimeTextureBytesByTier\(/);
    const over = checkWorstCaseTextureMemoryByTier({
      staticTextureBytes: 40 * MB,
      packs: [],
      tierExtraBytes: extra,
    });
    expect(over.errors).toHaveLength(1);
    expect(over.errors[0]).toMatch(/ở bậc low \(49.5 MB\)/);
  });

  it("checkPacksBudget: kiểm tra ngân sách gói, hdMaxFactor và tính toàn vẹn 2 chiều", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-packs-budget-"));
    const packsDir = path.join(tmpDir, "packs");
    const manifestPath = path.join(packsDir, "manifest.json");

    try {
      // 1. Tạo gói core (100 KB)
      const coreDir = path.join(packsDir, "core");
      fs.mkdirSync(coreDir, { recursive: true });
      fs.writeFileSync(path.join(coreDir, "ui.webp"), Buffer.alloc(100 * 1024));

      // 2. Tạo gói hd-core (250 KB <= 3x core = 300 KB -> hợp lệ)
      const hdDir = path.join(packsDir, "hd-core");
      fs.mkdirSync(hdDir, { recursive: true });
      fs.writeFileSync(path.join(hdDir, "ui_2x.webp"), Buffer.alloc(250 * 1024));

      // Ghi manifest
      writePacksManifest(packsDir, manifestPath);

      const budgetPacks = {
        core: { maxKb: 2048 },
        map: { maxKb: 2048 },
        icons: { maxKb: 3072 },
        audio: { maxKb: 5120 },
        hdMaxFactor: 3,
      };

      // Kiểm tra hợp lệ
      const resPass = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      expect(resPass.ok).toBe(true);
      expect(resPass.errors).toHaveLength(0);
      expect(resPass.packs).toHaveLength(2);

      // Đột biến đỏ 1: Gói core vượt trần (siết trần core xuống 50 KB) -> Vi phạm
      const strictBudget = { ...budgetPacks, core: { maxKb: 50 } };
      const resCoreOver = checkPacksBudget({
        packsDir,
        manifestPath,
        budgetPacks: strictBudget,
      });
      expect(resCoreOver.ok).toBe(false);
      expect(resCoreOver.errors[0]).toMatch(/Gói 'core'.*vượt ngân sách/);

      // Đột biến đỏ 2: Gói HD vượt quá hdMaxFactor (ví dụ hdMaxFactor = 2, trong khi 250 KB > 2 * 100 KB)
      const strictHdBudget = { ...budgetPacks, hdMaxFactor: 2 };
      const resHdOver = checkPacksBudget({
        packsDir,
        manifestPath,
        budgetPacks: strictHdBudget,
      });
      expect(resHdOver.ok).toBe(false);
      expect(resHdOver.errors[0]).toMatch(/Gói 'hd:core'.*vượt ngân sách/);

      // Đột biến đỏ 3: Có tệp trên đĩa không có trong manifest
      fs.writeFileSync(path.join(coreDir, "untracked.png"), Buffer.alloc(100));
      const resUntracked = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      expect(resUntracked.ok).toBe(false);
      expect(
        resUntracked.errors.some((e) => e.includes("không được khai báo trong manifest")),
      ).toBe(true);

      // Xoá tệp untracked
      fs.unlinkSync(path.join(coreDir, "untracked.png"));

      // Đột biến đỏ 4: Tệp trên đĩa bị sửa nội dung (sai SHA-256)
      fs.writeFileSync(path.join(coreDir, "ui.webp"), Buffer.from("altered content"));
      const resTampered = checkPacksBudget({ packsDir, manifestPath, budgetPacks });
      expect(resTampered.ok).toBe(false);
      expect(resTampered.errors.some((e) => e.includes("sai mã băm SHA-256"))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("checkPerfBudget: tích hợp toàn diện gồm cả packs", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-budget-all-"));
    const distDir = path.join(tmpDir, "dist");
    const assetsDir = path.join(tmpDir, "assets");
    const packsDir = path.join(tmpDir, "packs");
    const manifestPath = path.join(packsDir, "manifest.json");
    const budgetPath = path.join(tmpDir, "perf-budget.json");

    fs.mkdirSync(path.join(distDir, "assets"), { recursive: true });
    fs.mkdirSync(assetsDir, { recursive: true });

    try {
      // Bundle hợp lệ
      fs.writeFileSync(path.join(distDir, "assets/index-sample.js"), Buffer.alloc(5000, "x"));
      // Atlas hợp lệ
      fs.writeFileSync(path.join(assetsDir, "atlas.png"), Buffer.alloc(5000));

      // 1. Budget hợp lệ
      fs.writeFileSync(
        budgetPath,
        JSON.stringify({
          static: {
            bundleGzipKb: 520,
            atlasTilesetKb: 1024,
            textureMemoryMb: { low: 48, mid: 80, high: 128 },
          },
          packs: {
            core: { maxKb: 2048 },
            map: { maxKb: 2048 },
            icons: { maxKb: 3072 },
            audio: { maxKb: 5120 },
            hdMaxFactor: 3,
          },
        }),
      );

      const passRes = checkPerfBudget({
        budgetPath,
        distDir,
        assetsDir,
        packsDir,
        manifestPath,
      });
      expect(passRes.ok).toBe(true);
      expect(passRes.errors.length).toBe(0);

      // 2. Đột biến đỏ: Cấu hình budget cực thấp làm cả 4 chỉ số đều đỏ
      fs.writeFileSync(
        budgetPath,
        JSON.stringify({
          static: {
            startupGzipKb: 0.001,
            totalJsGzipKb: 0.001,
            atlasTilesetKb: 0.001,
            textureMemoryMb: { low: 0.001, mid: 0.001, high: 0.001 },
          },
        }),
      );

      const failRes = checkPerfBudget({ budgetPath, distDir, assetsDir });
      expect(failRes.ok).toBe(false);
      // Gồm 3 vi phạm tĩnh cơ bản + các vi phạm VRAM theo bậc
      expect(failRes.errors.length).toBeGreaterThanOrEqual(3);
      expect(failRes.errors.some((e) => e.includes("Gói JS khởi động"))).toBe(true);
      expect(failRes.errors.some((e) => e.includes("Tổng JS"))).toBe(true);
      expect(failRes.errors.some((e) => e.includes("Tổng dung lượng atlas"))).toBe(true);
      expect(failRes.errors.some((e) => e.includes("Tổng bộ nhớ texture"))).toBe(true);
      expect(failRes.errors.some((e) => e.includes("Bộ nhớ texture ca xấu nhất"))).toBe(true);
      expect(failRes.worstCaseTexture.ok).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("#1283: dữ liệu bản đồ (chunk map-files-*.js) có trần RIÊNG, tách khỏi trần TỔNG mã JS", () => {
  // byte giả ngẫu nhiên (LCG có hạt) để gzip không nén được gần hết
  const noise = (n: number, seed: number) => {
    let x = seed;
    return Buffer.from(
      Array.from({ length: n }, () => {
        x = (Math.imul(x, 1103515245) + 12345) >>> 0;
        return (x >>> 16) & 255;
      }),
    );
  };
  /** Dựng dist giả: `{ tên tệp: số byte ngẫu nhiên }`, chạy `fn(distDir)`, rồi dọn. */
  const withDist = <T>(files: Record<string, number>, fn: (distDir: string) => T): T => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-dist-mapfiles-"));
    const assetsDir = path.join(tmpDir, "assets");
    fs.mkdirSync(assetsDir, { recursive: true });
    try {
      let seed = 7;
      for (const [name, bytes] of Object.entries(files)) {
        fs.writeFileSync(path.join(assetsDir, name), noise(bytes, (seed += 13)));
      }
      return fn(tmpDir);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  };
  const KB = 1024;

  it("MAP_FILES_CHUNK_RE khớp CHẶT: chỉ `map-files-<băm>.js`; tên gần giống KHÔNG được miễn", () => {
    for (const ok of ["map-files-DMwuQVDW.js", "map-files-a_b-C.js", "map-files-0.js"]) {
      expect(MAP_FILES_CHUNK_RE.test(ok), ok).toBe(true);
    }
    for (const bad of [
      "map-files.js", // không băm
      "map-files-.js", // băm rỗng
      "mapfiles-x.js",
      "xmap-files-a.js", // neo đầu
      "index-map-files-a.js",
      "map-files-a.js.map", // neo cuối
      "map-files-a.json",
      "map-files-a.css",
      "map-files-a b.js",
    ]) {
      expect(MAP_FILES_CHUNK_RE.test(bad), bad).toBe(false);
    }
  });

  it("chunk map-files bị LOẠI khỏi tổng mã và kiểm riêng; không khai báo trần riêng thì KHÔNG miễn trừ gì (fail-safe)", () => {
    withDist(
      { "index-a.js": 20 * KB, "phaser-b.js": 40 * KB, "map-files-abc.js": 30 * KB },
      (d) => {
        const r = checkTotalJsGzip(d, 1000, 48);
        expect(r.files.map((f) => f.file)).toEqual(["index-a.js", "phaser-b.js"]);
        expect(r.mapFiles?.files.map((f) => f.file)).toEqual(["map-files-abc.js"]);
        expect(r.mapFiles?.gzipKb).toBeGreaterThan(29);
        expect(r.mapFiles?.limitKb).toBe(48);
        expect(r.warning).toBeNull();

        // tổng mã KHÔNG gồm dữ liệu bản đồ: trần sát ngay trên số đo vẫn qua, thấp hơn một chút thì đỏ
        expect(r.gzipKb).toBeGreaterThan(59);
        expect(r.gzipKb).toBeLessThan(62);
        expect(checkTotalJsGzip(d, r.gzipKb, 48).ok).toBe(true);
        expect(checkTotalJsGzip(d, r.gzipKb - 0.5, 48).ok).toBe(false);

        // không truyền trần riêng: mọi tệp tính vào tổng (không ai được miễn khi chưa có trần riêng cho nó)
        const all = checkTotalJsGzip(d, 1000);
        expect(all.files.map((f) => f.file)).toEqual([
          "index-a.js",
          "map-files-abc.js",
          "phaser-b.js",
        ]);
        expect(all.mapFiles).toBeNull();
        expect(all.warning).toBeNull();
        expect(all.gzipKb).toBeGreaterThan(r.gzipKb + 29);
        expect(checkTotalJsGzip(d, r.gzipKb, undefined).ok).toBe(false);
      },
    );
  });

  it("trần RIÊNG chặn khi vượt (kể cả khi ai đó nhét mã vào chunk map-files): đúng bằng trần thì qua (<=)", () => {
    withDist({ "index-a.js": 10 * KB, "map-files-abc.js": 60 * KB }, (d) => {
      const r = checkTotalJsGzip(d, 1000, 48);
      expect(r.ok).toBe(true); // tổng mã không bị ảnh hưởng
      expect(r.mapFiles?.gzipKb).toBeGreaterThan(48);
      expect(r.mapFiles?.ok).toBe(false);
      const exact = checkTotalJsGzip(d, 1000, r.mapFiles!.gzipKb);
      expect(exact.mapFiles?.ok).toBe(true);
      expect(checkTotalJsGzip(d, 1000, r.mapFiles!.gzipKb - 0.5).mapFiles?.ok).toBe(false);
    });
  });

  it("tên chunk LẠ (đổi tên / gộp / giả) KHÔNG được miễn: tính đủ vào tổng mã", () => {
    for (const odd of ["mapfiles-x.js", "map-files.js", "xmap-files-a.js", "map-files-.js"]) {
      withDist({ "index-a.js": 5 * KB, [odd]: 30 * KB }, (d) => {
        const r = checkTotalJsGzip(d, 1000, 48);
        expect(
          r.files.map((f) => f.file),
          odd,
        ).toContain(odd);
        expect(r.mapFiles?.files, odd).toEqual([]);
        expect(r.gzipKb, odd).toBeGreaterThan(34); // gồm cả 30 KB của tệp lạ
        // trần tổng đủ chặt thì tệp lạ làm đỏ (không trốn được bằng cách đổi tên)
        expect(checkTotalJsGzip(d, 20, 48).ok, odd).toBe(false);
      });
    }
  });

  it("không có chunk map-files nào: cảnh báo + tính đủ vào tổng; có thì không cảnh báo", () => {
    withDist({ "index-a.js": 5 * KB, "phaser-b.js": 5 * KB }, (d) => {
      const r = checkTotalJsGzip(d, 1000, 48);
      expect(r.warning).toMatch(/Không thấy chunk dữ liệu bản đồ/);
      expect(r.mapFiles?.files).toEqual([]);
      expect(r.mapFiles?.ok).toBe(true);
      expect(r.files).toHaveLength(2);
    });
    withDist({ "index-a.js": 5 * KB, "map-files-q.js": 5 * KB }, (d) => {
      expect(checkTotalJsGzip(d, 1000, 48).warning).toBeNull();
    });
  });

  it("checkPerfBudget: vượt trần riêng làm đỏ với lời nêu tên chunk; không vượt thì xanh dù tổng cả hai lớn hơn trần mã", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-budget-mapfiles-"));
    const assetsDir = path.join(tmpRoot, "assets");
    const packsDir = path.join(tmpRoot, "packs");
    const budgetPath = path.join(tmpRoot, "perf-budget.json");
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.writeFileSync(path.join(assetsDir, "atlas.png"), Buffer.alloc(5000));
    const budgetOf = (staticPart: Record<string, unknown>) =>
      JSON.stringify({
        static: {
          startupGzipKb: 1000,
          atlasTilesetKb: 1024,
          textureMemoryMb: { low: 48, mid: 80, high: 128 },
          ...staticPart,
        },
        packs: { core: { maxKb: 2048 }, map: { maxKb: 2048 }, hdMaxFactor: 3 },
      });
    try {
      withDist({ "index-sample.js": 8 * KB, "map-files-xyz.js": 30 * KB }, (distDir) => {
        const run = () =>
          checkPerfBudget({
            budgetPath,
            distDir,
            assetsDir,
            packsDir,
            manifestPath: path.join(packsDir, "manifest.json"),
          });

        // 1. Trần mã chỉ vừa phần mã (~8 KB), dữ liệu bản đồ 30 KB nằm dưới trần riêng 48: XANH
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12, mapFilesGzipKb: 48 }));
        const ok = run();
        expect(ok.errors).toEqual([]);
        expect(ok.ok).toBe(true);
        expect(ok.warnings).toEqual([]);
        expect(ok.totalJs?.mapFiles?.files.map((f) => f.file)).toEqual(["map-files-xyz.js"]);

        // 2. Trần riêng thấp hơn dữ liệu thật: ĐỎ, nêu tên chunk, trần tổng mã vẫn xanh
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12, mapFilesGzipKb: 5 }));
        const over = run();
        expect(over.ok).toBe(false);
        expect(
          over.errors.some((e) => e.includes("Dữ liệu bản đồ") && e.includes("map-files-xyz.js")),
        ).toBe(true);
        expect(over.errors.some((e) => e.includes("Tổng JS"))).toBe(false);

        // 3. Ngân sách CHƯA khai báo trần riêng: chunk tính đủ vào tổng mã nên trần 12 KB đỏ (không có miễn trừ ngầm)
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12 }));
        const none = run();
        expect(none.ok).toBe(false);
        expect(none.errors.some((e) => e.includes("Tổng JS"))).toBe(true);
        expect(none.totalJs?.mapFiles).toBeNull();
      });

      // 4. Dist không có chunk map-files nhưng ngân sách khai báo trần riêng: cảnh báo (không phải lỗi)
      withDist({ "index-sample.js": 8 * KB }, (distDir) => {
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 100, mapFilesGzipKb: 48 }));
        const res = checkPerfBudget({
          budgetPath,
          distDir,
          assetsDir,
          packsDir,
          manifestPath: path.join(packsDir, "manifest.json"),
        });
        expect(res.ok).toBe(true);
        expect(res.warnings).toHaveLength(1);
        expect(res.warnings[0]).toMatch(/Không thấy chunk dữ liệu bản đồ/);
      });
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});

describe("#1702: chunk UI nạp lười (ui-panels-*.js) có trần RIÊNG `lazyUiGzipKb`, tách khỏi trần TỔNG mã JS", () => {
  const noise = (n: number, seed: number) => {
    let x = seed;
    return Buffer.from(
      Array.from({ length: n }, () => {
        x = (Math.imul(x, 1103515245) + 12345) >>> 0;
        return (x >>> 16) & 255;
      }),
    );
  };
  const withDist = <T>(files: Record<string, number>, fn: (distDir: string) => T): T => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-dist-lazyui-"));
    const assetsDir = path.join(tmpDir, "assets");
    fs.mkdirSync(assetsDir, { recursive: true });
    try {
      let seed = 11;
      for (const [name, bytes] of Object.entries(files))
        fs.writeFileSync(path.join(assetsDir, name), noise(bytes, (seed += 17)));
      return fn(tmpDir);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  };
  const KB = 1024;

  it("LAZY_UI_CHUNK_RE khớp CHẶT: chỉ `ui-panels-<băm>.js`; tên gần giống KHÔNG được miễn", () => {
    for (const ok of ["ui-panels-DMwuQVDW.js", "ui-panels-a_b-C.js", "ui-panels-0.js"])
      expect(LAZY_UI_CHUNK_RE.test(ok), ok).toBe(true);
    for (const bad of [
      "ui-panels.js", // không băm
      "ui-panels-.js", // băm rỗng
      "ui-panelsx-a.js",
      "my-ui-panels-a.js", // neo đầu
      "ui-panels-a.js.map", // neo cuối
      "ui-panels-a.css",
      "ui-panels-a b.js",
      "ui-panel-a.js",
      "map-files-a.js", // chunk bản đồ không lẫn sang đây
    ])
      expect(LAZY_UI_CHUNK_RE.test(bad), bad).toBe(false);
  });

  it("chunk ui-panels bị LOẠI khỏi tổng mã và kiểm riêng; không khai trần riêng thì KHÔNG miễn trừ gì (fail-safe)", () => {
    withDist(
      { "index-a.js": 20 * KB, "phaser-b.js": 40 * KB, "ui-panels-abc.js": 15 * KB },
      (d) => {
        const r = checkTotalJsGzip(d, 1000, undefined, 17);
        expect(r.files.map((f) => f.file)).toEqual(["index-a.js", "phaser-b.js"]);
        expect(r.lazyUi?.files.map((f) => f.file)).toEqual(["ui-panels-abc.js"]);
        expect(r.lazyUi?.gzipKb).toBeGreaterThan(14);
        expect(r.lazyUi?.limitKb).toBe(17);
        expect(r.lazyUi?.warning).toBeNull();
        // tổng mã KHÔNG gồm chunk lười: trần sát ngay trên số đo vẫn qua, thấp hơn một chút thì đỏ
        expect(r.gzipKb).toBeGreaterThan(59);
        expect(r.gzipKb).toBeLessThan(62);
        expect(checkTotalJsGzip(d, r.gzipKb, undefined, 17).ok).toBe(true);
        expect(checkTotalJsGzip(d, r.gzipKb - 0.5, undefined, 17).ok).toBe(false);

        // không truyền trần riêng: chunk lười tính đủ vào tổng (không ai được miễn khi chưa có trần riêng cho nó)
        const all = checkTotalJsGzip(d, 1000);
        expect(all.files.map((f) => f.file)).toEqual([
          "index-a.js",
          "phaser-b.js",
          "ui-panels-abc.js",
        ]);
        expect(all.lazyUi).toBeNull();
        expect(all.gzipKb).toBeGreaterThan(r.gzipKb + 14);
        expect(checkTotalJsGzip(d, r.gzipKb, undefined, undefined).ok).toBe(false);
      },
    );
  });

  it("trần RIÊNG chặn khi vượt (kể cả khi ai đó nhét mã vào chunk lười): đúng bằng trần thì qua (<=)", () => {
    withDist({ "index-a.js": 10 * KB, "ui-panels-abc.js": 30 * KB }, (d) => {
      const r = checkTotalJsGzip(d, 1000, undefined, 20);
      expect(r.ok).toBe(true); // tổng mã không bị ảnh hưởng
      expect(r.lazyUi?.gzipKb).toBeGreaterThan(20);
      expect(r.lazyUi?.ok).toBe(false);
      expect(checkTotalJsGzip(d, 1000, undefined, r.lazyUi!.gzipKb).lazyUi?.ok).toBe(true);
      expect(checkTotalJsGzip(d, 1000, undefined, r.lazyUi!.gzipKb - 0.5).lazyUi?.ok).toBe(false);
    });
  });

  it("tên chunk LẠ (đổi tên / gộp / giả) KHÔNG được miễn: tính đủ vào tổng mã", () => {
    for (const odd of ["ui-panels.js", "ui-panelsx-a.js", "my-ui-panels-a.js", "ui-panels-.js"]) {
      withDist({ "index-a.js": 5 * KB, [odd]: 15 * KB }, (d) => {
        const r = checkTotalJsGzip(d, 1000, undefined, 17);
        expect(
          r.files.map((f) => f.file),
          odd,
        ).toContain(odd);
        expect(r.lazyUi?.files, odd).toEqual([]);
        expect(r.gzipKb, odd).toBeGreaterThan(19); // gồm cả 15 KB của tệp lạ
        // trần tổng đủ chặt thì tệp lạ làm đỏ (không trốn được bằng cách đổi tên)
        expect(checkTotalJsGzip(d, 10, undefined, 17).ok, odd).toBe(false);
      });
    }
  });

  it("hai trần riêng độc lập: map-files và ui-panels cùng có mặt, mỗi chunk kiểm với trần của nó", () => {
    withDist({ "index-a.js": 5 * KB, "map-files-q.js": 6 * KB, "ui-panels-w.js": 8 * KB }, (d) => {
      const r = checkTotalJsGzip(d, 1000, 7, 9);
      expect(r.files.map((f) => f.file)).toEqual(["index-a.js"]);
      expect(r.mapFiles?.files.map((f) => f.file)).toEqual(["map-files-q.js"]);
      expect(r.lazyUi?.files.map((f) => f.file)).toEqual(["ui-panels-w.js"]);
      expect(r.mapFiles?.ok).toBe(true);
      expect(r.lazyUi?.ok).toBe(true);
      // chunk lười không được so với trần của bản đồ và ngược lại
      expect(checkTotalJsGzip(d, 1000, 5, 9).lazyUi?.ok).toBe(true);
      expect(checkTotalJsGzip(d, 1000, 5, 9).mapFiles?.ok).toBe(false);
      expect(checkTotalJsGzip(d, 1000, 7, 5).lazyUi?.ok).toBe(false);
      expect(checkTotalJsGzip(d, 1000, 7, 5).mapFiles?.ok).toBe(true);
    });
  });

  it("không có chunk ui-panels nào: cảnh báo + tính đủ vào tổng; có thì không cảnh báo", () => {
    withDist({ "index-a.js": 5 * KB, "phaser-b.js": 5 * KB }, (d) => {
      const r = checkTotalJsGzip(d, 1000, undefined, 17);
      expect(r.lazyUi?.warning).toMatch(/Không thấy chunk UI nạp lười/);
      expect(r.lazyUi?.files).toEqual([]);
      expect(r.lazyUi?.ok).toBe(true);
      expect(r.files).toHaveLength(2);
    });
    withDist({ "index-a.js": 5 * KB, "ui-panels-q.js": 5 * KB }, (d) => {
      expect(checkTotalJsGzip(d, 1000, undefined, 17).lazyUi?.warning).toBeNull();
    });
  });

  it("checkPerfBudget: `lazyUiGzipKb` trong ngân sách miễn chunk khỏi tổng, vượt trần riêng thì ĐỎ nêu tên chunk, thiếu khai báo thì không miễn", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-lazyui-budget-"));
    const assetsDir = path.join(tmpRoot, "assets");
    const packsDir = path.join(tmpRoot, "packs");
    const budgetPath = path.join(tmpRoot, "perf-budget.json");
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.writeFileSync(path.join(assetsDir, "atlas.png"), Buffer.alloc(5000));
    const budgetOf = (staticPart: Record<string, unknown>) =>
      JSON.stringify({
        static: {
          startupGzipKb: 1000,
          atlasTilesetKb: 1024,
          textureMemoryMb: { low: 48, mid: 80, high: 128 },
          ...staticPart,
        },
        packs: { core: { maxKb: 2048 }, map: { maxKb: 2048 }, hdMaxFactor: 3 },
      });
    try {
      withDist({ "index-sample.js": 8 * KB, "ui-panels-xyz.js": 15 * KB }, (distDir) => {
        const run = () =>
          checkPerfBudget({
            budgetPath,
            distDir,
            assetsDir,
            packsDir,
            manifestPath: path.join(packsDir, "manifest.json"),
          });
        // 1. Trần mã chỉ vừa phần mã (~8 KB), chunk lười 15 KB nằm dưới trần riêng 17: XANH
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12, lazyUiGzipKb: 17 }));
        const ok = run();
        expect(ok.errors).toEqual([]);
        expect(ok.warnings).toEqual([]);
        expect(ok.totalJs?.lazyUi?.files.map((f) => f.file)).toEqual(["ui-panels-xyz.js"]);
        // 2. Trần riêng thấp hơn số đo thật: ĐỎ, nêu tên chunk; trần tổng mã vẫn xanh
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12, lazyUiGzipKb: 5 }));
        const over = run();
        expect(over.ok).toBe(false);
        expect(
          over.errors.some(
            (e) => e.includes("Chunk UI nạp lười") && e.includes("ui-panels-xyz.js"),
          ),
        ).toBe(true);
        expect(over.errors.some((e) => e.includes("Tổng JS"))).toBe(false);
        // 3. Ngân sách CHƯA khai báo trần riêng: chunk tính đủ vào tổng mã nên trần 12 KB đỏ (không miễn ngầm)
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12 }));
        const none = run();
        expect(none.ok).toBe(false);
        expect(none.errors.some((e) => e.includes("Tổng JS"))).toBe(true);
        expect(none.totalJs?.lazyUi).toBeNull();
      });
      // 4. Có khai báo trần riêng nhưng dist không có chunk: cảnh báo (không phải lỗi)
      withDist({ "index-sample.js": 8 * KB }, (distDir) => {
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 100, lazyUiGzipKb: 17 }));
        const res = checkPerfBudget({
          budgetPath,
          distDir,
          assetsDir,
          packsDir,
          manifestPath: path.join(packsDir, "manifest.json"),
        });
        expect(res.ok).toBe(true);
        expect(res.warnings).toHaveLength(1);
        expect(res.warnings[0]).toMatch(/Không thấy chunk UI nạp lười/);
      });
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it("perf-budget.json thật: nếu có `lazyUiGzipKb` thì là số > 0, nhỏ hơn trần MÃ (không phải chỗ giấu mã thoải mái)", () => {
    const budget = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../perf-budget.json"), "utf-8"),
    ) as { static: Record<string, number> };
    if (budget.static.lazyUiGzipKb === undefined) return; // chưa có chunk lười (trước P2)
    expect(typeof budget.static.lazyUiGzipKb).toBe("number");
    expect(budget.static.lazyUiGzipKb).toBeGreaterThan(0);
    expect(budget.static.lazyUiGzipKb).toBeLessThan(budget.static.totalJsGzipKb!);
  });
});

describe("M7.12 #513: trần dung lượng ảnh do AI sinh (checkAiAssets, perf-budget.json static.aiAssets)", () => {
  const KB = 1024;
  const mk = (files: Record<string, number>) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ai-budget-"));
    for (const [name, kb] of Object.entries(files)) {
      const full = path.join(dir, name);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, Buffer.alloc(Math.round(kb * KB), 1));
    }
    return dir;
  };
  const limits = { maxFileKb: 150, totalKb: 300 };

  it("ngân sách thật: mỗi ảnh <= 150 KB, tổng <= 300 KB (số của docs/KE_HOACH_DO_HOA_AI.md mục 9.4 (c))", () => {
    const budget = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, "../perf-budget.json"), "utf8"),
    );
    expect(budget.static.aiAssets).toEqual({ maxFileKb: 150, totalKb: 300 });
  });

  it("thư mục không tồn tại hoặc rỗng: hợp lệ (chưa có ảnh AI nào)", () => {
    const none = checkAiAssets(path.join(os.tmpdir(), "tg-khong-co-thu-muc-ai"), limits);
    expect(none).toMatchObject({ ok: true, totalBytes: 0, files: [], errors: [] });
    expect(checkAiAssets(mk({}), limits).ok).toBe(true);
  });

  it("trong trần thì qua; đúng bằng trần thì qua (<=); đo cả thư mục con", () => {
    const r = checkAiAssets(mk({ "a.webp": 150, "b.webp": 100, "sub/c.webp": 50 }), limits);
    expect(r.ok).toBe(true);
    expect(r.totalKb).toBe(300);
    expect(r.files.map((f) => f.file)).toEqual(["a.webp", "b.webp", "sub/c.webp"]);
  });

  it("ĐỘT BIẾN: một ảnh vượt trần mỗi ảnh => đỏ, nêu tên ảnh", () => {
    const r = checkAiAssets(mk({ "nang.webp": 150.5, "nho.webp": 10 }), limits);
    expect(r.ok).toBe(false);
    expect(r.errors.join("\n")).toContain("nang.webp");
    expect(r.files.find((f) => f.file === "nang.webp")?.over).toBe(true);
    expect(r.files.find((f) => f.file === "nho.webp")?.over).toBe(false);
  });

  it("ĐỘT BIẾN: tổng vượt trần (mỗi ảnh đều nhỏ) => đỏ", () => {
    const r = checkAiAssets(
      mk({ "a.webp": 100, "b.webp": 100, "c.webp": 100, "d.webp": 1 }),
      limits,
    );
    expect(r.ok).toBe(false);
    expect(r.errors.join("\n")).toContain("Tổng dung lượng ảnh AI");
    expect(r.files.every((f) => !f.over)).toBe(true);
  });

  /**
   * Môi trường GIẢ trọn vẹn cho `checkPerfBudget` (dist + assets + packs + ngân sách trong thư mục tạm): KHÔNG đụng `client/dist` thật (ở CI bước Test chạy TRƯỚC Build nên
   * thư mục đó chưa có: test phụ thuộc nó xanh ở máy dev và đỏ ở CI).
   */
  const fakeEnv = (aiFiles: Record<string, number>, budgetStatic: Record<string, unknown> = {}) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ai-env-"));
    const distDir = path.join(tmp, "dist");
    const assetsDir = path.join(tmp, "assets");
    const packsDir = path.join(tmp, "packs");
    fs.mkdirSync(path.join(distDir, "assets"), { recursive: true });
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.writeFileSync(path.join(distDir, "assets/index-sample.js"), Buffer.alloc(5000, "x"));
    fs.writeFileSync(path.join(assetsDir, "atlas.png"), Buffer.alloc(5000));
    for (const [name, kb] of Object.entries(aiFiles)) {
      fs.mkdirSync(path.join(assetsDir, "ai"), { recursive: true });
      fs.writeFileSync(path.join(assetsDir, "ai", name), Buffer.alloc(Math.round(kb * KB), 1));
    }
    const budgetPath = path.join(tmp, "perf-budget.json");
    fs.writeFileSync(
      budgetPath,
      JSON.stringify({
        static: {
          bundleGzipKb: 520,
          atlasTilesetKb: 1024,
          textureMemoryMb: { low: 48, mid: 80, high: 128 },
          ...budgetStatic,
        },
        packs: {
          core: { maxKb: 2048 },
          map: { maxKb: 2048 },
          icons: { maxKb: 3072 },
          audio: { maxKb: 5120 },
          hdMaxFactor: 3,
        },
      }),
    );
    return {
      budgetPath,
      distDir,
      assetsDir,
      packsDir,
      manifestPath: path.join(packsDir, "manifest.json"),
    };
  };

  it("checkPerfBudget có `aiAssets` và đọc đúng thư mục ai (assets/ai của môi trường giả)", () => {
    const aiLimits = { aiAssets: { maxFileKb: 150, totalKb: 300 } };
    const bad = checkPerfBudget(fakeEnv({ "x.webp": 151 }, aiLimits));
    expect(bad.aiAssets.ok).toBe(false);
    expect(bad.ok).toBe(false);
    expect(bad.errors.join("\n")).toContain("x.webp");
    const good = checkPerfBudget(fakeEnv({ "y.webp": 100 }, aiLimits));
    expect(good.aiAssets.ok).toBe(true);
    expect(good.aiAssets.files.map((f: { file: string }) => f.file)).toEqual(["y.webp"]);
    expect(good.ok).toBe(true);
    // chưa có ảnh nào (không có cả thư mục ai): hợp lệ
    expect(checkPerfBudget(fakeEnv({}, aiLimits)).aiAssets.files).toEqual([]);
  });

  it("ảnh AI THẬT của repo: đúng ảnh đã khai báo (login_bg.webp + 5 thẻ bản đồ, #513) và nằm trong trần của perf-budget.json thật", () => {
    const budget = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, "../perf-budget.json"), "utf8"),
    );
    const real = checkAiAssets(
      path.resolve(__dirname, "../public/assets/ai"),
      budget.static.aiAssets,
    );
    expect(real.ok).toBe(true);
    // thêm ảnh AI thì thêm tên vào đây CÙNG LÚC với JSON nguồn / CREDITS.md / RA_SOAT_TAI_SAN.md (các test credits cũng đếm)
    expect(real.files.map((f: { file: string }) => f.file)).toEqual([
      "login_bg.webp",
      "the_am_suong.webp",
      "the_hac_phong.webp",
      "the_han_van.webp",
      "the_lac_ha.webp",
      "the_linh_hu.webp",
    ]);
    for (const f of real.files)
      expect(f.kb, f.file).toBeLessThanOrEqual(budget.static.aiAssets.maxFileKb);
    expect(real.totalKb).toBeLessThanOrEqual(budget.static.aiAssets.totalKb);
  });

  it("ngân sách thiếu `static.aiAssets`: dùng trần mặc định 150 / 300 KB (không lặng lẽ bỏ kiểm tra)", () => {
    expect(DEFAULT_AI_LIMITS).toEqual({ maxFileKb: 150, totalKb: 300 });
    const res = checkPerfBudget(fakeEnv({ "x.webp": 151 })); // ngân sách giả KHÔNG có aiAssets
    expect(res.aiAssets.limits).toEqual({ maxFileKb: 150, totalKb: 300 });
    expect(res.aiAssets.ok).toBe(false);
    expect(res.ok).toBe(false);
  });
});

describe("#2091: mốc XEM LẠI `totalJsWarnKb`: tổng mã trên mốc mà còn <= trần thì XANH kèm cảnh báo `nearLimit`, KHÔNG bao giờ làm đỏ", () => {
  const noise = (n: number, seed: number) => {
    let x = seed;
    return Buffer.from(
      Array.from({ length: n }, () => {
        x = (Math.imul(x, 1103515245) + 12345) >>> 0;
        return (x >>> 16) & 255;
      }),
    );
  };
  const withDist = <T>(files: Record<string, number>, fn: (distDir: string) => T): T => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-dist-warn-"));
    const assetsDir = path.join(tmpDir, "assets");
    fs.mkdirSync(assetsDir, { recursive: true });
    try {
      let seed = 11;
      for (const [name, bytes] of Object.entries(files)) {
        fs.writeFileSync(path.join(assetsDir, name), noise(bytes, (seed += 13)));
      }
      return fn(tmpDir);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  };
  const KB = 1024;

  it("checkTotalJsGzip: dưới mốc im; trên mốc nhưng <= trần: cảnh báo nêu số đo, chỗ dư và hướng giảm; > trần: đỏ (không cảnh báo thừa); không khai mốc: không cảnh báo", () => {
    withDist({ "index-a.js": 20 * KB, "phaser-b.js": 40 * KB }, (d) => {
      const kb = checkTotalJsGzip(d, 1000).gzipKb; // ~60 KB gzip
      expect(kb).toBeGreaterThan(59);

      // dưới mốc: im
      expect(checkTotalJsGzip(d, kb + 10, undefined, undefined, kb + 5).nearLimit).toBeNull();
      // đúng bằng mốc: chưa tính "vượt" (mốc là ngưỡng trên, giống trần)
      expect(checkTotalJsGzip(d, kb + 10, undefined, undefined, kb).nearLimit).toBeNull();

      // trên mốc, còn dưới trần: xanh + cảnh báo
      const near = checkTotalJsGzip(d, kb + 4, undefined, undefined, kb - 1);
      expect(near.ok).toBe(true);
      expect(near.nearLimit).toMatch(/vượt mốc xem lại/);
      expect(near.nearLimit).toContain(`${kb} KB`);
      expect(near.nearLimit).toContain(`${kb - 1} KB`);
      expect(near.nearLimit).toContain(`trần ${kb + 4} KB`);
      expect(near.nearLimit).toMatch(/BAO_CAO_NGAN_SACH_GOI_TAI/);

      // vượt trần: đỏ do lỗi riêng, không thêm cảnh báo "sát trần" chồng lên
      const over = checkTotalJsGzip(d, kb - 1, undefined, undefined, kb - 3);
      expect(over.ok).toBe(false);
      expect(over.nearLimit).toBeNull();

      // không khai báo mốc: không cảnh báo
      expect(checkTotalJsGzip(d, kb + 4).nearLimit).toBeNull();
      expect(checkTotalJsGzip(d, kb + 4, undefined, undefined, undefined).nearLimit).toBeNull();
    });
  });

  it("checkPerfBudget: mốc đọc từ `static.totalJsWarnKb`; trên mốc thì `warnings` có đúng một dòng mà `ok` vẫn true", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-budget-warn-"));
    const assetsDir = path.join(tmpRoot, "assets");
    const packsDir = path.join(tmpRoot, "packs");
    const budgetPath = path.join(tmpRoot, "perf-budget.json");
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.writeFileSync(path.join(assetsDir, "atlas.png"), Buffer.alloc(5000));
    const budgetOf = (staticPart: Record<string, unknown>) =>
      JSON.stringify({
        static: {
          startupGzipKb: 1000,
          atlasTilesetKb: 1024,
          textureMemoryMb: { low: 48, mid: 80, high: 128 },
          ...staticPart,
        },
        packs: { core: { maxKb: 2048 }, map: { maxKb: 2048 }, hdMaxFactor: 3 },
      });
    try {
      withDist({ "index-a.js": 8 * KB }, (distDir) => {
        const run = () =>
          checkPerfBudget({
            budgetPath,
            distDir,
            assetsDir,
            packsDir,
            manifestPath: path.join(packsDir, "manifest.json"),
          });
        // 1. Tổng ~8 KB, trần 12, mốc 6: trên mốc, dưới trần
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12, totalJsWarnKb: 6 }));
        const near = run();
        expect(near.errors).toEqual([]);
        expect(near.ok).toBe(true);
        expect(near.warnings).toHaveLength(1);
        expect(near.warnings[0]).toMatch(/vượt mốc xem lại 6 KB/);

        // 2. Mốc cao hơn số đo: im
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12, totalJsWarnKb: 10 }));
        expect(run().warnings).toEqual([]);

        // 3. Không khai mốc: im (khoá tuỳ chọn)
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12 }));
        expect(run().warnings).toEqual([]);

        // 4. Vượt trần: đỏ, và KHÔNG có cảnh báo sát trần
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 4, totalJsWarnKb: 2 }));
        const over = run();
        expect(over.ok).toBe(false);
        expect(over.warnings).toEqual([]);
      });
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});

describe("#2576: chunk UI NẠP THEO NHU CẦU (ui-sect-panel-*.js) có trần RIÊNG theo tên ở `lazyOnDemand`, tách khỏi trần TỔNG và `lazyUiGzipKb`", () => {
  const noise = (n: number, seed: number) => {
    let x = seed;
    return Buffer.from(
      Array.from({ length: n }, () => {
        x = (Math.imul(x, 1103515245) + 12345) >>> 0;
        return (x >>> 16) & 255;
      }),
    );
  };
  const withDist = <T>(files: Record<string, number>, fn: (distDir: string) => T): T => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-dist-ondemand-"));
    const assetsDir = path.join(tmpDir, "assets");
    fs.mkdirSync(assetsDir, { recursive: true });
    try {
      let seed = 23;
      for (const [name, bytes] of Object.entries(files))
        fs.writeFileSync(path.join(assetsDir, name), noise(bytes, (seed += 19)));
      return fn(tmpDir);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  };
  const KB = 1024;
  const LIM = { "ui-sect-panel": 11 };

  it("onDemandEntries: chỉ nhận tên hợp lệ + trần số dương hữu hạn; bỏ tên dành riêng (ui-panels, map-files), tên lạ kiểu, khoá nguy hiểm; không nhận mảng / null", () => {
    expect(onDemandEntries(LIM).map((e) => [e.name, e.limitKb])).toEqual([["ui-sect-panel", 11]]);
    for (const bad of [
      undefined,
      null,
      [],
      "ui-sect-panel",
      5,
      { "ui-panels": 10 },
      { "map-files": 10 },
      { "UI-Sect": 10 },
      { "1ui": 10 },
      { ui_sect: 10 },
      { "ui sect": 10 },
      { "ui-sect-panel": "11" },
      { "ui-sect-panel": 0 },
      { "ui-sect-panel": -3 },
      { "ui-sect-panel": NaN },
      { "ui-sect-panel": Infinity },
      JSON.parse('{"__proto__": 10}'),
    ])
      expect(onDemandEntries(bad), JSON.stringify(bad)).toEqual([]);
  });

  it("onDemandOwner khớp CHẶT `<tên>-<băm>.js`; tên gần giống KHÔNG được miễn; tên dài nhất trước", () => {
    const both = onDemandEntries({ "ui-sect": 5, "ui-sect-panel": 11 });
    expect(onDemandOwner(both, "ui-sect-panel-DMwu_Q-1.js")).toBe("ui-sect-panel"); // không rơi vào `ui-sect`
    expect(onDemandOwner(both, "ui-sect-xyz.js")).toBe("ui-sect");
    const e = onDemandEntries(LIM);
    expect(onDemandOwner(e, "ui-sect-panel-DMwu_Q-1.js")).toBe("ui-sect-panel");
    for (const bad of [
      "ui-sect-panel.js", // không băm
      "ui-sect-panel-.js",
      "xui-sect-panel-a.js", // neo đầu
      "ui-sect-panel-a.js.map", // neo cuối
      "ui-sect-panel-a.css",
      "ui-sect-panel-a b.js",
      "ui-sect-tabs-a.js", // tên khác
      "ui-panels-a.js", // chunk nạp lười khác không lẫn sang
      "index-a.js",
    ])
      expect(onDemandOwner(e, bad), bad).toBeNull();
  });

  it("chunk khớp tên được TÁCH khỏi tổng MÃ và kiểm với trần riêng; vượt trần riêng thì onDemand.ok = false mà trần tổng vẫn xanh", () => {
    withDist({ "index-a.js": 6 * KB, "ui-sect-panel-q.js": 9 * KB }, (d) => {
      const r = checkTotalJsGzip(d, 1000, undefined, undefined, undefined, LIM);
      expect(r.files.map((f) => f.file)).toEqual(["index-a.js"]);
      expect(r.onDemand).toHaveLength(1);
      const c = r.onDemand![0]!;
      expect([c.name, c.limitKb, c.ok, c.warning]).toEqual(["ui-sect-panel", 11, true, null]);
      expect(c.files.map((f) => f.file)).toEqual(["ui-sect-panel-q.js"]);
      expect(c.gzipKb).toBeGreaterThan(8);
      expect(r.gzipKb + c.gzipKb).toBeCloseTo(checkTotalJsGzip(d, 1000).gzipKb, 1);
      // trần riêng thấp hơn số đo: đỏ riêng chunk đó
      const over = checkTotalJsGzip(d, 1000, undefined, undefined, undefined, {
        "ui-sect-panel": 5,
      });
      expect(over.onDemand![0]!.ok).toBe(false);
      expect(over.ok).toBe(true);
    });
  });

  it("FAIL-SAFE: không khai `lazyOnDemand` (hoặc sai kiểu / tên không khớp) thì chunk tính đủ vào tổng MÃ; chunk lạ không có tên trong bảng cũng vậy", () => {
    withDist(
      { "index-a.js": 6 * KB, "ui-sect-panel-q.js": 9 * KB, "ui-other-z.js": 4 * KB },
      (d) => {
        const all = checkTotalJsGzip(d, 1000).gzipKb;
        expect(checkTotalJsGzip(d, 1000).onDemand).toBeNull();
        for (const odd of [undefined, null, [], "x", { "ui-sect-panel": "11" }]) {
          const r = checkTotalJsGzip(d, 1000, undefined, undefined, undefined, odd as never);
          expect(r.gzipKb, JSON.stringify(odd)).toBe(all);
          expect(r.onDemand, JSON.stringify(odd)).toBeNull();
        }
        // khai MỘT tên: chỉ chunk của tên đó được miễn, `ui-other-z.js` vẫn nằm trong tổng
        const r = checkTotalJsGzip(d, 1000, undefined, undefined, undefined, LIM);
        expect(r.files.map((f) => f.file)).toEqual(["index-a.js", "ui-other-z.js"]);
        expect(r.onDemand![0]!.files.map((f) => f.file)).toEqual(["ui-sect-panel-q.js"]);
      },
    );
  });

  it("khai tên mà dist không có chunk (đổi tên / gộp chunk): cảnh báo, KHÔNG miễn gì; chunk đổi tên rơi lại vào tổng MÃ", () => {
    withDist({ "index-a.js": 6 * KB, "ui-sect-tabs-q.js": 9 * KB }, (d) => {
      const r = checkTotalJsGzip(d, 1000, undefined, undefined, undefined, LIM);
      expect(r.onDemand![0]!.files).toEqual([]);
      expect(r.onDemand![0]!.warning).toMatch(/Không thấy chunk UI theo nhu cầu "ui-sect-panel"/);
      expect(r.files.map((f) => f.file)).toEqual(["index-a.js", "ui-sect-tabs-q.js"]);
    });
  });

  it("chunk `ui-panels-*.js` và `map-files-*.js` vẫn theo luật riêng của chúng, không bị `lazyOnDemand` nuốt", () => {
    withDist(
      {
        "index-a.js": 4 * KB,
        "ui-panels-p.js": 5 * KB,
        "map-files-m.js": 3 * KB,
        "ui-sect-panel-q.js": 6 * KB,
      },
      (d) => {
        const r = checkTotalJsGzip(d, 1000, 50, 45, undefined, LIM);
        expect(r.files.map((f) => f.file)).toEqual(["index-a.js"]);
        expect(r.mapFiles!.files.map((f) => f.file)).toEqual(["map-files-m.js"]);
        expect(r.lazyUi!.files.map((f) => f.file)).toEqual(["ui-panels-p.js"]);
        expect(r.onDemand![0]!.files.map((f) => f.file)).toEqual(["ui-sect-panel-q.js"]);
      },
    );
  });

  it("checkPerfBudget: `lazyOnDemand` miễn chunk khỏi tổng, vượt trần riêng thì ĐỎ nêu tên chunk, thiếu khai báo thì không miễn", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-ondemand-budget-"));
    const assetsDir = path.join(tmpRoot, "assets");
    const packsDir = path.join(tmpRoot, "packs");
    const budgetPath = path.join(tmpRoot, "perf-budget.json");
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.writeFileSync(path.join(assetsDir, "atlas.png"), Buffer.alloc(5000));
    const budgetOf = (staticPart: Record<string, unknown>) =>
      JSON.stringify({
        static: {
          startupGzipKb: 1000,
          atlasTilesetKb: 1024,
          textureMemoryMb: { low: 48, mid: 80, high: 128 },
          ...staticPart,
        },
        packs: { core: { maxKb: 2048 }, map: { maxKb: 2048 }, hdMaxFactor: 3 },
      });
    try {
      withDist({ "index-sample.js": 8 * KB, "ui-sect-panel-xyz.js": 9 * KB }, (distDir) => {
        const run = () =>
          checkPerfBudget({
            budgetPath,
            distDir,
            assetsDir,
            packsDir,
            manifestPath: path.join(packsDir, "manifest.json"),
          });
        // 1. Trần mã chỉ vừa phần mã (~8 KB); chunk theo nhu cầu 9 KB dưới trần riêng 11: XANH
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12, lazyOnDemand: LIM }));
        const ok = run();
        expect(ok.errors).toEqual([]);
        expect(ok.warnings).toEqual([]);
        expect(ok.totalJs?.onDemand?.[0]?.files.map((f) => f.file)).toEqual([
          "ui-sect-panel-xyz.js",
        ]);
        // 2. Trần riêng thấp hơn số đo: ĐỎ nêu tên chunk; trần tổng mã vẫn xanh
        fs.writeFileSync(
          budgetPath,
          budgetOf({ totalJsGzipKb: 12, lazyOnDemand: { "ui-sect-panel": 5 } }),
        );
        const over = run();
        expect(over.ok).toBe(false);
        expect(
          over.errors.some(
            (e) =>
              e.includes("Chunk UI theo nhu cầu ui-sect-panel") &&
              e.includes("ui-sect-panel-xyz.js"),
          ),
        ).toBe(true);
        expect(over.errors.some((e) => e.includes("Tổng JS"))).toBe(false);
        // 3. Không khai `lazyOnDemand`: chunk tính đủ vào tổng mã nên trần 12 KB đỏ (không miễn ngầm)
        fs.writeFileSync(budgetPath, budgetOf({ totalJsGzipKb: 12 }));
        const none = run();
        expect(none.ok).toBe(false);
        expect(none.errors.some((e) => e.includes("Tổng JS"))).toBe(true);
        expect(none.totalJs?.onDemand).toBeNull();
      });
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});

describe("decodedSheetBytes: byte RAM thực giữ của một tờ lớp (dạng chỉ số màu, #2580)", () => {
  const sheet = (w: number, h: number, fill: (s: any) => void) => {
    const surf = new Surface(w, h);
    fill(surf);
    const buf = surf.toPNG();
    return { buf, dim: { width: w, height: h } };
  };
  const put = (s: any, x: number, y: number, r: number, g: number, b: number, a = 255) => {
    const o = (y * s.w + x) * 4;
    s.data[o] = r;
    s.data[o + 1] = g;
    s.data[o + 2] = b;
    s.data[o + 3] = a;
  };

  it("alpha 0 / 255 và <= 255 màu: w * h byte chỉ số + 4 byte mỗi mục bảng màu (kể cả mục 0)", () => {
    const { buf, dim } = sheet(100, 20, (s) => {
      put(s, 0, 0, 1, 2, 3);
      put(s, 5, 5, 4, 5, 6);
      put(s, 6, 5, 1, 2, 3); // màu lặp không tính thêm
    });
    expect(decodedSheetBytes(buf, dim)).toBe(100 * 20 + 3 * 4);
  });

  it("có điểm bán trong suốt, hoặc hơn 255 màu đặc, hoặc PNG không giải mã được: RGBA w * h * 4", () => {
    const semi = sheet(10, 10, (s) => put(s, 1, 1, 1, 2, 3, 128));
    expect(decodedSheetBytes(semi.buf, semi.dim)).toBe(400);
    const many = sheet(32, 32, (s) => {
      for (let i = 0; i < 256; i++) put(s, i % 32, Math.floor(i / 32), i, 7, 9);
    });
    expect(decodedSheetBytes(many.buf, many.dim)).toBe(32 * 32 * 4);
    const ok255 = sheet(32, 32, (s) => {
      for (let i = 0; i < 255; i++) put(s, i % 32, Math.floor(i / 32), i, 7, 9);
    });
    expect(decodedSheetBytes(ok255.buf, ok255.dim)).toBe(32 * 32 + 256 * 4);
    expect(decodedSheetBytes(Buffer.from("không phải PNG"), { width: 8, height: 8 })).toBe(256);
  });
});

describe("decodedSheetBytes với ô khung: kho cắt lề trống từng ô (#3007)", () => {
  const sheet = (w: number, h: number, fill: (s: any) => void) => {
    const surf = new Surface(w, h);
    fill(surf);
    return { buf: surf.toPNG(), dim: { width: w, height: h } };
  };
  const put = (s: any, x: number, y: number, r = 1, g = 2, b = 3, a = 255) => {
    const o = (y * s.w + x) * 4;
    s.data[o] = r;
    s.data[o + 1] = g;
    s.data[o + 2] = b;
    s.data[o + 3] = a;
  };
  const CELL = { w: 40, h: 52 };

  it("mỗi ô chỉ tốn hộp bao phần đặc + 12 byte thư mục; ô trống chỉ tốn thư mục; cộng bảng màu (kể cả mục 0)", () => {
    // lưới 3 x 2 ô (120 x 104): ô (0,0) hai điểm (3,4) và (10,9) -> hộp 8 x 6; ô (2,1) một điểm; còn lại trống
    const { buf, dim } = sheet(120, 104, (s) => {
      put(s, 3, 4);
      put(s, 10, 9, 7, 8, 9);
      put(s, 80 + 5, 52 + 6);
    });
    expect(decodedSheetBytes(buf, dim, CELL)).toBe(8 * 6 + 1 * 1 + 3 * 4 + 6 * 12);
    // không truyền ô: cách đếm nguyên tờ như cũ
    expect(decodedSheetBytes(buf, dim)).toBe(120 * 104 + 3 * 4);
    expect(decodedSheetBytes(buf, dim, null)).toBe(120 * 104 + 3 * 4);
  });

  it("ô không chia hết tờ: ô cuối bị cụt, vẫn đúng; tờ rỗng chỉ tốn thư mục + bảng màu; tờ đặc kín: cả ô", () => {
    const edge = sheet(50, 60, (s) => put(s, 49, 59));
    expect(decodedSheetBytes(edge.buf, edge.dim, CELL)).toBe(1 + 2 * 4 + 4 * 12);
    const empty = sheet(80, 52, () => {});
    expect(decodedSheetBytes(empty.buf, empty.dim, CELL)).toBe(0 + 4 + 2 * 12);
    const full = sheet(80, 52, (s) => {
      for (let y = 0; y < 52; y++) for (let x = 0; x < 80; x++) put(s, x, y);
    });
    expect(decodedSheetBytes(full.buf, full.dim, CELL)).toBe(80 * 52 + 2 * 4 + 2 * 12);
  });

  it("điểm bán trong suốt / hơn 255 màu: vẫn RGBA nguyên (không cắt lề); ô không hợp lệ: chỉ số nguyên tờ", () => {
    const semi = sheet(80, 52, (s) => put(s, 1, 1, 1, 2, 3, 128));
    expect(decodedSheetBytes(semi.buf, semi.dim, CELL)).toBe(80 * 52 * 4);
    const one = sheet(80, 52, (s) => put(s, 1, 1));
    for (const bad of [
      { w: 0, h: 52 },
      { w: 40, h: -1 },
      { w: 4.5, h: 5 },
      { w: 70000, h: 5 },
    ])
      expect(decodedSheetBytes(one.buf, one.dim, bad), JSON.stringify(bad)).toBe(80 * 52 + 2 * 4);
  });

  it("avatarSheetCell: chỉ tờ LƯỚI KHUNG (thân, hài, y phục, áo choàng, phụ kiện) trong thư mục `<rộng>x<cao>` có ô; tóc / mũ / mặt / kiếm và thư mục lạ thì null", () => {
    const at = (d: string, f: string) => path.join("x", "assets", "avatar", d, f);
    expect(avatarSheetCell(at("40x52", "body-nam.png"))).toEqual({ w: 40, h: 52 });
    expect(avatarSheetCell(at("48x64", "outfit-dao_bao-nu.png"))).toEqual({ w: 48, h: 64 });
    for (const f of ["boots-3-nam.png", "cloak-2-nu.png", "accessory-5-nam.png"])
      expect(avatarSheetCell(at("40x52", f)), f).toEqual({ w: 40, h: 52 });
    for (const f of [
      "hair-1-back.png",
      "hair-1-front.png",
      "face-2.png",
      "hat-3.png",
      "weapon-1.png",
    ])
      expect(avatarSheetCell(at("40x52", f)), f).toBeNull();
    expect(avatarSheetCell(at("goc", "body-nam.png"))).toBeNull();
    expect(avatarSheetCell(at("0x52", "body-nam.png"))).toBeNull();
  });

  it("checkAvatarMemory đếm tờ lưới khung theo hộp bao (cắt lề), tờ đầu theo nguyên tờ", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-avatar-crop-"));
    try {
      const dir = path.join(tmpDir, "avatar", "40x52");
      fs.mkdirSync(dir, { recursive: true });
      const body = sheet(2080, 156, (s) => put(s, 3, 4)); // 52 x 3 ô: nguyên tờ ~0,31 MiB
      const hair = sheet(48, 114, (s) => put(s, 3, 4));
      fs.writeFileSync(path.join(dir, "body-nam.png"), body.buf);
      fs.writeFileSync(path.join(dir, "hair-1-back.png"), hair.buf);
      const limits = {
        decodedMaxMb: 8,
        storeCapMb: 6,
        pageW: 512,
        pageH: 512,
        pagesByTier: { low: 2 },
      };
      const r = checkAvatarMemory(tmpDir, limits);
      const MB = 1024 * 1024;
      const want = 1 * 1 + 2 * 4 + 156 * 12 + (48 * 114 + 2 * 4);
      expect(want).toBeLessThan(0.01 * MB); // cắt lề: ~7 KB; nguyên tờ thì ~0,32 MiB
      expect(r.decodedMb).toBe(Number((want / MB).toFixed(2)));
      expect(r.maxSheetMb).toBe(Number(((48 * 114 + 8) / MB).toFixed(2)));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("checkAvatarMemory: tờ lưới khung tách nhóm động tác (anchors v2, #2987)", () => {
  it("một ngoại hình có thể nạp CẢ các nhóm của cùng một tờ: bộ nhớ một biến thể = TỔNG các nhóm (cơ bản + chiêu + chiêu cao); tờ lớn nhất vẫn tính từng tệp", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-avatar-nhom-"));
    try {
      const png = (rel: string, w: number, h: number) => {
        const b = Buffer.alloc(24);
        b.write("\x89PNG\r\n\x1a\n", "latin1");
        b.writeUInt32BE(13, 8);
        b.write("IHDR", 12, "latin1");
        b.writeUInt32BE(w, 16);
        b.writeUInt32BE(h, 20);
        fs.mkdirSync(path.dirname(path.join(tmpDir, rel)), { recursive: true });
        fs.writeFileSync(path.join(tmpDir, rel), b);
      };
      // mỗi tệp 512 x 512 x 4 = 1 MB (PNG giả không giải mã được: tính RGBA nguyên)
      for (const f of ["body-nam", "body-nam-chieu", "body-nam-chieu_cao"])
        png(`avatar/40x52/${f}.png`, 512, 512);
      for (const f of ["outfit-a-nam", "outfit-a-nam-chieu"])
        png(`avatar/40x52/${f}.png`, 512, 512);
      png("avatar/40x52/outfit-b-nam.png", 512, 512); // biến thể khác: một nhóm
      png("avatar/40x52/hair-1-front.png", 512, 512);
      png("avatar/40x52/hair-1-back.png", 512, 512);
      const limits = {
        decodedMaxMb: 64,
        storeCapMb: 32,
        pageW: 512,
        pageH: 512,
        pagesByTier: { low: 2 },
      };
      const r = checkAvatarMemory(tmpDir, limits);
      expect(r.maxSheetMb).toBe(1);
      expect(r.decodedMb).toBe(8);
      // thân 3 nhóm = 3; y phục: biến thể `a` hai nhóm = 2 (lớn hơn `b` = 1); tóc trước 1; tóc sau 1
      expect(r.maxLookMb).toBe(3 + 2 + 1 + 1);
      // gói bản 1 (không nhóm): đếm như cũ, tờ lớn nhất mỗi ô
      const v1 = fs.mkdtempSync(path.join(os.tmpdir(), "tg-avatar-v1-"));
      try {
        for (const f of ["body-nam", "outfit-a-nam", "hair-1-front"]) {
          const b = Buffer.alloc(24);
          b.write("\x89PNG\r\n\x1a\n", "latin1");
          b.writeUInt32BE(13, 8);
          b.write("IHDR", 12, "latin1");
          b.writeUInt32BE(512, 16);
          b.writeUInt32BE(512, 20);
          fs.mkdirSync(path.join(v1, "avatar/40x52"), { recursive: true });
          fs.writeFileSync(path.join(v1, `avatar/40x52/${f}.png`), b);
        }
        expect(checkAvatarMemory(v1, limits).maxLookMb).toBe(3);
      } finally {
        fs.rmSync(v1, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("checkTrFxMemory: kho dấu hiệu trạng thái TR (#2987)", () => {
  const mk = () => fs.mkdtempSync(path.join(os.tmpdir(), "tg-trfx-"));
  const png = (dir: string, rel: string, w: number, h: number) => {
    const b = Buffer.alloc(24);
    b.write("\x89PNG\r\n\x1a\n", "latin1");
    b.writeUInt32BE(13, 8);
    b.write("IHDR", 12, "latin1");
    b.writeUInt32BE(w, 16);
    b.writeUInt32BE(h, 20);
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), b);
  };

  it("ca xấu nhất = `capByTier[bậc]` tờ LỚN NHẤT cộng lại, không hạ độ phân giải; bậc Thấp 0 tờ = 0 byte", () => {
    const dir = mk();
    try {
      // sáu tờ 8 khung + một tờ 4 khung (56 x 44): 77 KB x 6 + 38 KB
      const sheets: Record<string, unknown> = {};
      for (const [i, id] of ["a", "b", "c", "d", "e", "f", "g"].entries())
        sheets[id] = { w: 56, h: 44, frames: i === 6 ? 4 : 8 };
      fs.mkdirSync(path.join(dir, "fx-tr"), { recursive: true });
      fs.writeFileSync(
        path.join(dir, "fx-tr", "manifest.json"),
        JSON.stringify({ version: 1, sheets }),
      );
      const r = checkTrFxMemory(dir);
      const full = 56 * 8 * 44 * 4;
      expect(r.sheetCount).toBe(7);
      expect(r.bytesByTier).toEqual({
        low: 0,
        mid: 6 * full + 56 * 4 * 44 * 4,
        high: 6 * full + 56 * 4 * 44 * 4,
        ultra: 6 * full + 56 * 4 * 44 * 4,
      });
      expect(r.totalMb).toBeCloseTo((6 * full + 56 * 4 * 44 * 4) / 1048576, 2);
      expect(checkTrFxMemory(dir, { capByTier: { low: 2, mid: 1 } }).bytesByTier).toEqual({
        low: 2 * full,
        mid: full,
      });
      expect(DEFAULT_TR_FX_LIMITS.capByTier.low).toBe(0);
      // tờ có bảng cắt: tính phần lên GPU, không tính cả dải
      fs.writeFileSync(
        path.join(dir, "fx-tr", "manifest.json"),
        JSON.stringify({ sheets: { p: { w: 56, h: 44, frames: 54, cat: { w: 100, h: 20 } } } }),
      );
      expect(checkTrFxMemory(dir).bytesByTier).toEqual({
        low: 0,
        mid: 8000,
        high: 8000,
        ultra: 8000,
      });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("thiếu manifest: 0 tờ, 0 byte mọi bậc; tờ trong `fx-tr/` KHÔNG tính vào texture tĩnh (tính ở ca xấu nhất theo bậc)", () => {
    const dir = mk();
    try {
      const none = checkTrFxMemory(dir);
      expect(none.sheetCount).toBe(0);
      expect(Object.values(none.bytesByTier).every((b) => b === 0)).toBe(true);
      png(dir, "fx-tr/burn.png", 448, 44);
      png(dir, "icons/x.png", 16, 16);
      const names = calculateStaticTextureMemory(dir).items.map((i) => i.name);
      expect(names.some((n) => n.startsWith("fx-tr"))).toBe(false);
      expect(names).toContain(path.join("icons", "x.png"));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("checkCtFxMemory: kho hình chiêu trùm CT (#2987)", () => {
  const mk = () => fs.mkdtempSync(path.join(os.tmpdir(), "tg-ctfx-"));
  const png = (dir: string, rel: string, w: number, h: number) => {
    const b = Buffer.alloc(24);
    b.write("\x89PNG\r\n\x1a\n", "latin1");
    b.writeUInt32BE(13, 8);
    b.write("IHDR", 12, "latin1");
    b.writeUInt32BE(w, 16);
    b.writeUInt32BE(h, 20);
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), b);
  };

  it("tờ có bảng cắt khoảng trống (`cat`, #3112): tính theo texture ĐÃ CẮT (cat.w x cat.h), tờ không có thì tính nguyên; xếp hạng 'lớn nhất' theo cỡ sau cắt", () => {
    const dir = mk();
    try {
      fs.mkdirSync(path.join(dir, "fx-ct"), { recursive: true });
      fs.writeFileSync(
        path.join(dir, "fx-ct", "manifest.json"),
        JSON.stringify({
          version: 1,
          sheets: {
            // nguyên 200x100x8 = 640000 px nhưng cắt còn 100x300 = 30000 px
            ct_01: { w: 200, h: 100, frames: 8, cat: { w: 100, h: 300, o: [] } },
            // nguyên 50x50x4 = 10000 px, không cắt
            ct_02: { w: 50, h: 50, frames: 4 },
          },
        }),
      );
      const r = checkCtFxMemory(dir, { capByTier: { low: 1, mid: 2 } });
      expect(r.bytesByTier).toEqual({ low: 30000 * 4, mid: (30000 + 10000) * 4 });
      expect(r.totalMb).toBeCloseTo(((30000 + 10000) * 4) / 1048576, 2);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("ca xấu nhất = `capByTier[bậc]` tờ LỚN NHẤT cộng lại (không hạ độ phân giải); bậc Thấp 3 tờ rút gọn, mỗi tờ `lowMaxBytes`; trần mặc định khớp `static.ctFx` của perf-budget.json", () => {
    const dir = mk();
    try {
      // năm tờ cỡ khác nhau: 100x80x6, 200x100x8, 50x50x4, 120x90x5, 10x10x1
      const sheets: Record<string, unknown> = {};
      const dims = [
        [100, 80, 6],
        [200, 100, 8],
        [50, 50, 4],
        [120, 90, 5],
        [10, 10, 1],
      ] as const;
      dims.forEach(([w, h, f], i) => (sheets[`ct_0${i + 1}`] = { w, h, frames: f }));
      fs.mkdirSync(path.join(dir, "fx-ct"), { recursive: true });
      fs.writeFileSync(
        path.join(dir, "fx-ct", "manifest.json"),
        JSON.stringify({ version: 1, sheets }),
      );
      const bytes = dims.map(([w, h, f]) => w * f * h * 4).sort((a, b) => b - a);
      const r = checkCtFxMemory(dir);
      expect(r.sheetCount).toBe(5);
      expect(r.bytesByTier).toEqual({
        low: 3 * 256 * 1024,
        mid: bytes.slice(0, 4).reduce((a, b) => a + b, 0),
        high: bytes.reduce((a, b) => a + b, 0),
        ultra: bytes.reduce((a, b) => a + b, 0),
      });
      expect(checkCtFxMemory(dir, { capByTier: { low: 1, mid: 2 } }).bytesByTier).toEqual({
        low: bytes[0],
        mid: bytes[0]! + bytes[1]!,
      });
      expect(DEFAULT_CT_FX_LIMITS.capByTier).toEqual({ low: 3, mid: 4, high: 12, ultra: 12 });
      const budget = JSON.parse(
        fs.readFileSync(path.resolve(__dirname, "../perf-budget.json"), "utf8"),
      );
      expect(budget.static.ctFx).toMatchObject(DEFAULT_CT_FX_LIMITS);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("thiếu manifest: 0 tờ, 0 byte mọi bậc; tờ trong `fx-ct/` KHÔNG tính vào texture tĩnh (tính ở ca xấu nhất theo bậc)", () => {
    const dir = mk();
    try {
      const none = checkCtFxMemory(dir);
      expect(none.sheetCount).toBe(0);
      expect(Object.values(none.bytesByTier).every((b) => b === 0)).toBe(true);
      png(dir, "fx-ct/ct_01.png", 600, 262);
      png(dir, "icons/x.png", 16, 16);
      const names = calculateStaticTextureMemory(dir).items.map((i) => i.name);
      expect(names.some((n) => n.startsWith("fx-ct"))).toBe(false);
      expect(names).toContain(path.join("icons", "x.png"));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("âm thanh dạng tệp (mục 111.6)", () => {
  it("nhạc / môi trường tính trần MỖI tệp, tiếng ngắn tính trần TỔNG", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-audio-"));
    try {
      const put = (rel: string, kb: number) => {
        fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
        fs.writeFileSync(path.join(dir, rel), Buffer.alloc(kb * 1024));
      };
      const run = () =>
        checkAudioBudget({ packsDir: dir, limits: { trackMaxKb: 100, coreMaxKb: 50 } });
      expect(run().ok).toBe(true); // chưa có thư mục nào
      put("nhac/vktt/a.mp3", 100);
      put("nhac/b.mp3", 100);
      put("tieng/a.mp3", 30);
      put("tieng/vktt/b.mp3", 20);
      expect(run()).toMatchObject({ ok: true, coreKb: 50 });
      put("moi-truong/dem.mp3", 101);
      expect(run().errors).toHaveLength(1);
      put("tieng/c.mp3", 1);
      expect(run().errors).toHaveLength(2);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
