/* global console */
// Script hậu xử lý sau `vite build`:
// - Quét toàn bộ file tĩnh trong `client/dist/` (assets, icons, index.html, manifest.webmanifest)
//   để tự động điền `PRECACHE_URLS` (không cần liệt kê thủ công từng icon/trang bị).
// - M7.15 (#516; THIET_KE_GIAO_DIEN_DO_HOA.md mục 10.1-10.2):
//   Tài sản tải theo nhu cầu trong `dist/packs/`: CHỈ đưa gói `core` vào `PRECACHE_URLS`
//   với URL gắn băm `?v=<12 ký tự sha256>`. Các gói khác (`map:*`, `icons`, `audio`, `hd:*`)
//   tải theo nhu cầu, tuyệt đối không precache để tránh phình bộ nhớ đệm ban đầu của người chơi.
// - Tính mã băm SHA-256 theo nội dung toàn bộ bản build để gắn vào `CACHE_NAME`,
//   giúp Service Worker tự xóa cache cũ ngay khi kích hoạt bản mới.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";

const DIST_DIR = fileURLToPath(new URL("../dist", import.meta.url));
const SW_PATH = path.join(DIST_DIR, "sw.js");

/** Đệ quy lấy danh sách đường dẫn tương đối (POSIX, bắt đầu bằng `/`) trong thư mục dist. */
export function collectDistFiles(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectDistFiles(full, baseDir));
    } else if (entry.isFile()) {
      const rel = "/" + path.relative(baseDir, full).split(path.sep).join("/");
      if (rel === "/sw.js" || rel.endsWith(".map")) continue;
      results.push(rel);
    }
  }
  return results.sort();
}

/**
 * Xây dựng danh sách PRECACHE_URLS:
 * - Bao gồm "/" và tất cả các file tĩnh thông thường ngoài thư mục /packs/
 * - Với /packs/: chỉ nạp manifest.json và đưa các tệp thuộc gói 'core' với URL ?v=<12 sha256>
 * @param {string} distDir
 * @param {string[]} allFiles
 * @returns {string[]}
 */
export function buildPrecacheUrls(distDir, allFiles) {
  // 1. Lọc các file không thuộc /packs/ và KHÔNG BAO GIỜ đưa gói tài nguyên riêng (/assets-private/, mục 63: cấm phân phối lại, chỉ máy chủ phục vụ) vào precache
  // Chunk mã GỠ LỖI / GIẢ LẬP (`ui-debug-mock-<băm>.js`, #2516): chỉ `?debug=1` / `?ambush=mock` dùng; người chơi thật không được tải nó, kể cả lúc cài service worker.
  const normalFiles = allFiles.filter(
    (rel) =>
      !rel.startsWith("/packs/") &&
      !rel.startsWith("/assets-private/") &&
      // Ngoại hình theo lớp (#2001 / #2002; bật mặc định từ #2638): tờ lớp + tờ vệt chiêu tải lười theo người đang thấy, không precache CẢ GÓI cho mọi người chơi lúc cài service worker
      // (67 tệp ~ 375 KB và còn tăng khi I thêm áo / kiếm). Vẫn chạy được: tệp không precache đi qua đường fetch của `sw.js` (lấy mạng, lưu cache lúc dùng).
      !rel.startsWith("/assets/avatar/") &&
      !rel.startsWith("/assets/avatar-fx/") &&
      !rel.startsWith("/assets/avatar-v2-fx/") &&
      !rel.startsWith("/assets/avatar-v2/") && // gói hình phiên bản 2 (#2985): tải lười theo món và nhóm động tác
      // Hình chiêu HU-01..93 (#2869 L1): 93 tờ ~2 MB, tải LƯỜI theo chiêu đang dùng / đang thấy (kho LRU theo bậc đồ hoạ), không bao giờ precache cả bộ
      !rel.startsWith("/assets/fx-hu/") &&
      !rel.startsWith("/assets/fx-ct/") && // hình chiêu trùm CT (#2987): 47 tờ ~1,2 MB, tải lười theo trùm đang đánh (kho LRU theo bậc)
      !rel.startsWith("/assets/fx-bac/") && // hoa văn trận (#2842): chỉ bậc Cao, tải theo hệ
      !rel.startsWith("/assets/cong/") && // cổng theo vùng (#2941): mỗi bản đồ chỉ tải một tờ
      !rel.startsWith("/assets/dong-phu/") && // cảnh phòng Động phủ: chỉ tải khi mở bảng
      !rel.startsWith("/assets/bieu-tuong/") && // tờ biểu tượng chiêu (#3875): ảnh DOM, tải khi ô chiêu / sổ chiêu vẽ lần đầu
      !rel.startsWith("/assets/cua/") && // cửa bí cảnh (#2941): chỉ Lạc Hà
      !rel.startsWith("/assets/mon-fx/") && // đòn của quái (#2942): nạp theo loài đang có mặt
      !rel.startsWith("/assets/bao-truoc/") && // khe nứt của vùng báo trước đòn (#2942): từ bậc Vừa, thiếu thì có hình cũ thay
      !rel.startsWith("/assets/sinh-vat/") && // sinh vật nền (#2901): từ bậc Vừa
      !rel.startsWith("/assets/npc-dt/") && // NPC nhiều khung (#3114): nạp theo bản đồ, từ bậc Vừa
      !rel.startsWith("/assets/boss-moment/") && // khoảnh khắc trùm (#2900): chỉ tải ở bản đồ có trùm đó
      !rel.startsWith("/assets/kn/") && // khoảnh khắc nhân vật (#2895): thiếu thì có hạt cũ thay
      !rel.startsWith("/assets/dau/") && // dấu nhiệm vụ, quầng đồ rơi (#2941): thiếu thì có hình cũ thay
      !rel.startsWith("/assets/ky-canh/") && // kỳ cảnh: chỉ tải ở bản đồ của nó
      !rel.startsWith("/assets/linh-thu/") && // linh thú (#3504): chỉ tải khi có người dắt thú
      !rel.startsWith("/assets/the-cuc/") && // thế cục (#3495): chỉ tải khi sự kiện đang diễn ra
      !rel.startsWith("/assets/fx-tran/") && // trận pháp (#3508): chỉ tải khi phòng có trận
      !rel.startsWith("/assets/dich-chuyen/") && // trụ dịch chuyển (#3527): chỉ tải ở bản đồ có điểm
      !rel.startsWith("/assets/khu-dan-cu/") && // khu dân cư (#3175): chỉ tải ở bản đồ của nó
      !/^\/assets\/ui-debug-mock-[\w-]+\.js$/.test(rel),
  );
  const precacheUrls = ["/", ...normalFiles];

  // 2. Kiểm tra nếu có dist/packs/manifest.json để đưa gói 'core' vào
  const manifestPath = path.join(distDir, "packs/manifest.json");
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      if (manifest && Array.isArray(manifest.packs)) {
        const corePack = manifest.packs.find((p) => p.id === "core" || p.kind === "core");
        if (corePack && Array.isArray(corePack.files)) {
          for (const f of corePack.files) {
            if (f && typeof f.path === "string" && typeof f.sha256 === "string") {
              const hash12 = f.sha256.slice(0, 12);
              precacheUrls.push(`/packs/${f.path}?v=${hash12}`);
            }
          }
        }
      }
    } catch {
      // Manifest lỗi hoặc hỏng: bỏ qua không đưa thêm
    }
  }

  return precacheUrls.sort();
}

/**
 * Đóng dấu Service Worker
 * @param {string} [distDir]
 * @param {string} [swPath]
 * @returns {{ buildVersion: string, precacheCount: number }}
 */
export function stampServiceWorker(distDir = DIST_DIR, swPath = SW_PATH) {
  if (!fs.existsSync(swPath)) {
    throw new Error(`Không tìm thấy ${swPath} — hãy chạy vite build trước.`);
  }

  const files = collectDistFiles(distDir);
  const hash = crypto.createHash("sha256");
  for (const rel of files) {
    hash.update(rel);
    hash.update(fs.readFileSync(path.join(distDir, rel.slice(1))));
  }
  const buildVersion = hash.digest("hex").slice(0, 8);
  const precacheUrls = buildPrecacheUrls(distDir, files);

  let swSource = fs.readFileSync(swPath, "utf8");
  swSource = swSource.replace(
    /const CACHE_NAME = "[^"]+";/,
    `const CACHE_NAME = "tien-gioi-static-${buildVersion}";`,
  );
  swSource = swSource.replace(
    /const PRECACHE_URLS = \[[\s\S]*?\];/,
    `const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};`,
  );

  fs.writeFileSync(swPath, swSource, "utf8");
  return { buildVersion, precacheCount: precacheUrls.length };
}

// Chạy trực tiếp qua CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const res = stampServiceWorker();
  console.log(
    `✓ Đã stamp Service Worker (phiên bản ${res.buildVersion}, ${res.precacheCount} URLs).`,
  );
}
