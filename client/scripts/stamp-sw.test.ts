import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { buildPrecacheUrls, stampServiceWorker } from "./stamp-sw.mjs";

describe("M7.15: stamp-sw (Đóng dấu Service Worker và chỉ precache gói core)", () => {
  it("buildPrecacheUrls: chỉ đưa gói core (gắn băm ?v=) vào PRECACHE_URLS, loại trừ các gói khác", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-sw-"));
    try {
      const packsDir = path.join(tmpDir, "packs");
      fs.mkdirSync(packsDir, { recursive: true });

      // Manifest có audio, map:hac_phong, core, icons (core KHÔNG đứng đầu mảng để kiểm tra tìm kiếm chính xác)
      const shaAudio = "8888888888888888888888888888888888888888888888888888888888888888";
      const shaMap = "abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890";
      const shaCore = "1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef";
      const shaIcons = "9999999999999999999999999999999999999999999999999999999999999999";

      const manifest = {
        packs: [
          {
            id: "audio",
            kind: "audio",
            files: [{ path: "audio/bgm.ogg", bytes: 3000, sha256: shaAudio }],
            bytes: 3000,
          },
          {
            id: "map:hac_phong",
            kind: "map",
            files: [{ path: "map-hac_phong/tileset.webp", bytes: 2000, sha256: shaMap }],
            bytes: 2000,
          },
          {
            id: "core",
            kind: "core",
            files: [{ path: "core/ui.png", bytes: 1000, sha256: shaCore }],
            bytes: 1000,
          },
          {
            id: "icons",
            kind: "icons",
            files: [{ path: "icons/sword.webp", bytes: 500, sha256: shaIcons }],
            bytes: 500,
          },
        ],
      };
      fs.writeFileSync(path.join(packsDir, "manifest.json"), JSON.stringify(manifest));

      // Danh sách tất cả các file thu thập được từ dist
      const allFiles = [
        "/index.html",
        "/assets/index-abc.js",
        "/packs/manifest.json",
        "/packs/audio/bgm.ogg",
        "/packs/map-hac_phong/tileset.webp",
        "/packs/core/ui.png",
        "/packs/icons/sword.webp",
      ];

      const precache = buildPrecacheUrls(tmpDir, allFiles);

      // Phải có: "/", "/index.html", "/assets/index-abc.js"
      expect(precache).toContain("/");
      expect(precache).toContain("/index.html");
      expect(precache).toContain("/assets/index-abc.js");

      // Phải có file của core gắn băm 12 ký tự:
      expect(precache).toContain(`/packs/core/ui.png?v=${shaCore.slice(0, 12)}`);

      // Tuyệt đối KHÔNG có file thô của core hoặc file của gói khác
      expect(precache).not.toContain("/packs/core/ui.png");
      expect(precache).not.toContain("/packs/manifest.json");
      expect(precache).not.toContain("/packs/map-hac_phong/tileset.webp");
      expect(precache).not.toContain(`/packs/map-hac_phong/tileset.webp?v=${shaMap.slice(0, 12)}`);
      expect(precache).not.toContain("/packs/icons/sword.webp");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("chunk mã gỡ lỗi `ui-debug-mock-*.js` KHÔNG vào PRECACHE_URLS (người chơi thật không tải), các chunk khác của assets/ vẫn vào (#2516)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-dbg-"));
    try {
      const all = [
        "/index.html",
        "/assets/index-abc.js",
        "/assets/ui-panels-DEF456.js",
        "/assets/social-world-boss-TaWPQ-bO.js",
        "/assets/ui-debug-mock-DVOmxgNQ.js",
      ];
      const precache = buildPrecacheUrls(tmpDir, all);
      expect(precache).not.toContain("/assets/ui-debug-mock-DVOmxgNQ.js");
      for (const keep of all.filter((f) => !f.includes("ui-debug-mock")))
        expect(precache, keep).toContain(keep);
      // chỉ đúng chunk đó: tên gần giống thì VẪN precache (không loại nhầm)
      const p2 = buildPrecacheUrls(tmpDir, [
        "/assets/ui-debug-mocker-x.js",
        "/assets/ui-debug-mock-a.css",
      ]);
      expect(p2).toContain("/assets/ui-debug-mocker-x.js");
      expect(p2).toContain("/assets/ui-debug-mock-a.css");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("tờ ngoại hình theo lớp (`/assets/avatar/`, `/assets/avatar-fx/`, `/assets/avatar-v2/`; tải lười theo người đang thấy) KHÔNG vào PRECACHE_URLS, tệp lân cận có tên gần giống thì vẫn vào", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-avt-"));
    try {
      const all = [
        "/index.html",
        "/assets/index-abc.js",
        "/assets/atlas.png",
        "/assets/avatar/40x52/body-nam.png",
        "/assets/avatar/40x52/anchors.json",
        "/assets/avatar-fx/40x52/slash.png",
        "/assets/avatar-fx/40x52/slash.json",
        "/assets/avatar-v2/40x52/body-nam-chieu.png",
        "/assets/avatar-v2-fx/40x52/slash-len.png",
        "/assets/avatar-v2x.png",
        "/assets/avatars.json", // tên gần giống (không phải thư mục avatar/)
        "/assets/avatar-fake.png",
        "/assets/atlas-avatar/x.png",
      ];
      const precache = buildPrecacheUrls(tmpDir, all);
      for (const gone of all.filter((f) => /^\/assets\/avatar(-fx|-v2|-v2-fx)?\//.test(f)))
        expect(precache, gone).not.toContain(gone);
      for (const keep of all.filter((f) => !/^\/assets\/avatar(-fx|-v2|-v2-fx)?\//.test(f)))
        expect(precache, keep).toContain(keep);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("cổng theo vùng (`/assets/cong/`, #2941; mỗi bản đồ một tờ) KHÔNG vào PRECACHE_URLS", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-cong-"));
    try {
      const p = buildPrecacheUrls(tmpDir, [
        "/assets/cong/vt-01.png",
        "/assets/dau/vt-08.png",
        "/assets/cua/vt-07.png",
        "/assets/dong-phu/phong.png",
        "/assets/mon-fx/dq-01.png",
        "/assets/bao-truoc/nut.png",
        "/assets/sinh-vat/sinh-vat.png",
        "/assets/npc-dt/npc-14.png",
        "/assets/boss-moment/kt-04.png",
        "/assets/kn/kn-01.png",
        "/assets/cong.png",
      ]);
      expect(p).not.toContain("/assets/dau/vt-08.png");
      expect(p).not.toContain("/assets/cua/vt-07.png");
      expect(p).not.toContain("/assets/dong-phu/phong.png");
      expect(p).not.toContain("/assets/mon-fx/dq-01.png");
      expect(p).not.toContain("/assets/bao-truoc/nut.png");
      expect(p).not.toContain("/assets/sinh-vat/sinh-vat.png");
      expect(p).not.toContain("/assets/npc-dt/npc-14.png");
      expect(p).not.toContain("/assets/boss-moment/kt-04.png");
      expect(p).not.toContain("/assets/kn/kn-01.png");
      expect(p).not.toContain("/assets/cong/vt-01.png");
      expect(p).toContain("/assets/cong.png");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("tờ hình chiêu HU (`/assets/fx-hu/`; tải lười theo chiêu, kho LRU) KHÔNG vào PRECACHE_URLS, tệp lân cận có tên gần giống thì vẫn vào", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-hu-"));
    try {
      const all = [
        "/index.html",
        "/assets/atlas.png",
        "/assets/fx-hu/manifest.json",
        "/assets/fx-hu/bach_kim_trao.png",
        "/assets/fx-hu.json", // tên gần giống (không phải thư mục fx-hu/)
        "/assets/fx-hu-fake.png",
        "/assets/fx/x.png",
      ];
      const precache = buildPrecacheUrls(tmpDir, all);
      for (const gone of all.filter((f) => f.startsWith("/assets/fx-hu/")))
        expect(precache, gone).not.toContain(gone);
      for (const keep of all.filter((f) => !f.startsWith("/assets/fx-hu/")))
        expect(precache, keep).toContain(keep);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("hình chiêu trùm CT (`/assets/fx-ct/`, #2987; tải lười theo trùm đang đánh) KHÔNG vào PRECACHE_URLS, tệp lân cận có tên gần giống thì vẫn vào", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-ct-"));
    try {
      const all = [
        "/index.html",
        "/assets/fx-ct/manifest.json",
        "/assets/fx-ct/ct_01.png",
        "/assets/fx-ct.json", // tên gần giống (không phải thư mục fx-ct/)
        "/assets/fx-ct-fake.png",
      ];
      const precache = buildPrecacheUrls(tmpDir, all);
      for (const gone of all.filter((f) => f.startsWith("/assets/fx-ct/")))
        expect(precache, gone).not.toContain(gone);
      for (const keep of all.filter((f) => !f.startsWith("/assets/fx-ct/")))
        expect(precache, keep).toContain(keep);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("kỳ cảnh (`/assets/ky-canh/`, #2964; chỉ tải ở bản đồ của nó) KHÔNG vào PRECACHE_URLS", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-kc-"));
    try {
      const p = buildPrecacheUrls(tmpDir, ["/assets/ky-canh/x.png", "/assets/ky-canh.png"]);
      expect(p).not.toContain("/assets/ky-canh/x.png");
      expect(p).toContain("/assets/ky-canh.png");
      // khu dân cư (#3175) cũng vậy
      expect(buildPrecacheUrls(tmpDir, ["/assets/khu-dan-cu/x.png"])).not.toContain(
        "/assets/khu-dan-cu/x.png",
      );
      // hình linh thú (#3504) cũng vậy
      expect(buildPrecacheUrls(tmpDir, ["/assets/linh-thu/x.png"])).toEqual(["/"]);
      // hình thế cục (#3495) cũng vậy
      expect(buildPrecacheUrls(tmpDir, ["/assets/the-cuc/x.png"])).toEqual(["/"]);
      // trận pháp (#3508) cũng vậy
      expect(buildPrecacheUrls(tmpDir, ["/assets/fx-tran/x.png"])).toEqual(["/"]);
      // trụ dịch chuyển (#3527) cũng vậy
      expect(buildPrecacheUrls(tmpDir, ["/assets/dich-chuyen/x.png"])).toEqual(["/"]);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("gói ảnh minh hoạ AI `art` (art-trum, art-npc, art/boss) KHÔNG vào PRECACHE_URLS: thêm gói art không làm đổi danh sách precache", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-art-"));
    try {
      fs.mkdirSync(path.join(tmpDir, "packs"), { recursive: true });
      const sha = "5".repeat(64);
      const core = {
        id: "core",
        kind: "core",
        files: [{ path: "core/ui.png", bytes: 10, sha256: sha }],
        bytes: 10,
      };
      const art = (id: string, p: string) => ({
        id,
        kind: "art",
        files: [{ path: p, bytes: 28_000, sha256: "6".repeat(64) }],
        bytes: 28_000,
      });
      const base = [
        "/index.html",
        "/assets/ai/login_bg.webp",
        "/packs/manifest.json",
        "/packs/core/ui.png",
      ];
      const write = (m: object) =>
        fs.writeFileSync(path.join(tmpDir, "packs/manifest.json"), JSON.stringify(m));
      write({ packs: [core] });
      const before = buildPrecacheUrls(tmpDir, base);
      write({
        packs: [
          core,
          art("art:trum", "art-trum/the_xich_mang.webp"),
          art("art:npc", "art-npc/ha_lao.webp"),
          art("art:boss", "art/boss/x.webp"),
        ],
      });
      const withArt = buildPrecacheUrls(tmpDir, [
        ...base,
        "/packs/art-trum/the_xich_mang.webp",
        "/packs/art-npc/ha_lao.webp",
        "/packs/art/boss/x.webp",
      ]);
      expect(withArt).toEqual(before); // danh sách precache KHÔNG đổi một byte
      expect(withArt.some((u) => u.includes("art"))).toBe(false);
      // ảnh tải NGAY ở assets/ai vẫn được precache như cũ (đó là phần ngân sách 300 KB)
      expect(withArt).toContain("/assets/ai/login_bg.webp");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("gói atlas hình `atlas:*` (atlas-hoa_than: quái Hóa Thần vẽ riêng) KHÔNG vào PRECACHE_URLS: thêm gói atlas không làm đổi danh sách precache (A chốt 29/11/2026: không phình bản đầu)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-atlas-"));
    try {
      fs.mkdirSync(path.join(tmpDir, "packs"), { recursive: true });
      const core = {
        id: "core",
        kind: "core",
        files: [{ path: "core/ui.png", bytes: 10, sha256: "5".repeat(64) }],
        bytes: 10,
      };
      const atlas = {
        id: "atlas:hoa_than",
        kind: "atlas",
        files: [
          { path: "atlas-hoa_than/atlas.json", bytes: 7000, sha256: "7".repeat(64) },
          { path: "atlas-hoa_than/atlas.png", bytes: 13000, sha256: "8".repeat(64) },
        ],
        bytes: 20_000,
      };
      const base = [
        "/index.html",
        "/assets/atlas.png",
        "/packs/manifest.json",
        "/packs/core/ui.png",
      ];
      const write = (m: object) =>
        fs.writeFileSync(path.join(tmpDir, "packs/manifest.json"), JSON.stringify(m));
      write({ packs: [core] });
      const before = buildPrecacheUrls(tmpDir, base);
      write({ packs: [core, atlas] });
      const withAtlas = buildPrecacheUrls(tmpDir, [
        ...base,
        "/packs/atlas-hoa_than/atlas.json",
        "/packs/atlas-hoa_than/atlas.png",
      ]);
      expect(withAtlas).toEqual(before); // danh sách precache KHÔNG đổi một byte
      expect(withAtlas.some((u) => u.includes("hoa_than"))).toBe(false);
      // atlas CHÍNH vẫn được precache như cũ
      expect(withAtlas).toContain("/assets/atlas.png");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("mục 63: gói tài nguyên RIÊNG (/assets-private/) KHÔNG BAO GIỜ vào PRECACHE_URLS, kể cả khi lỡ có trong dist (cấm phân phối lại: chỉ máy chủ phục vụ)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-private-"));
    try {
      const base = ["/index.html", "/assets/ai/login_bg.webp", "/icons/icon-192.png"];
      const before = buildPrecacheUrls(tmpDir, base);
      const withPrivate = buildPrecacheUrls(tmpDir, [
        ...base,
        "/assets-private/manifest.json",
        "/assets-private/cainos/atlas.png",
        "/assets-private/cainos/tiles/ground.webp",
      ]);
      expect(withPrivate).toEqual(before); // danh sách precache KHÔNG đổi một byte
      expect(withPrivate.some((u) => u.includes("assets-private"))).toBe(false);
      // tiền tố gần giống không bị oan: tệp thường vẫn được precache như cũ
      const near = buildPrecacheUrls(tmpDir, [...base, "/assets-privateer/x.png"]);
      expect(near).toContain("/assets-privateer/x.png");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("stampServiceWorker: ghi đúng CACHE_NAME và PRECACHE_URLS vào sw.js", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stamp-run-"));
    try {
      fs.writeFileSync(path.join(tmpDir, "index.html"), "<html>test</html>");
      const templateSw = `const CACHE_NAME = "tien-gioi-static-v1";\nconst PRECACHE_URLS = ["/", "/index.html"];\n`;
      const swPath = path.join(tmpDir, "sw.js");
      fs.writeFileSync(swPath, templateSw);

      const res = stampServiceWorker(tmpDir, swPath);
      expect(res.buildVersion).toHaveLength(8);
      expect(res.precacheCount).toBeGreaterThan(0);

      const updatedSw = fs.readFileSync(swPath, "utf8");
      expect(updatedSw).toContain(`const CACHE_NAME = "tien-gioi-static-${res.buildVersion}";`);
      expect(updatedSw).toContain(`const PRECACHE_URLS = [`);
      expect(updatedSw).toContain(`"/index.html"`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
