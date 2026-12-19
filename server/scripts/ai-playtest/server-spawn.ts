// Dựng server Colyseus THẬT (in-process) cho bộ chơi thử AI (#1194, QUYET_DINH_M3 mục 60.1).
//
// Đóng gói lại pattern của `e2e-ban-phim.ts` (express + Colyseus Server + WebSocketTransport +
// defineRooms + listenWithRetry + DATA_DIR temp) thành một hàm trả về đối tượng đóng gói
// (port + url + close()), để harness chơi NHIỀU viewport dùng CHUNG một server — mỗi viewport là
// một tab Chrome đăng nhập một đạo hiệu khác nhau. Server chạy từ mã `main` hiện tại (import động
// `defineRooms`), nên manifest.commit ghi đúng SHA mà server thử được dựng từ.
import { execSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { listenWithRetry, sleep } from "../e2e-kit";

const here = path.dirname(fileURLToPath(import.meta.url));
// File ở server/scripts/ai-playtest/ (sâu hơn e2e-ban-phim.ts một tầng) → ba `..` để về gốc repo.
const repoRoot = path.resolve(here, "../../..");
/** Bản client phục vụ cho server thử: PHẢI build trước (`npm run build -w client`). */
export const clientDist = path.resolve(repoRoot, "client/dist");

export interface PlaytestServer {
  /** Cổng server thử (không phải 2567). */
  port: number;
  /** URL gốc phục vụ client + WebSocket (dùng cho tab Chrome). */
  url: string;
  /** Thư mục DATA_DIR tạm (chứa players/sects/...); xoá khi close(). */
  dataDir: string;
  /**
   * Lưu sẵn một nhân vật (hồ sơ như người chơi quay lại: cảnh giới, bản đồ, chỗ đứng) TRƯỚC khi tab đăng nhập. Bộ chơi thử không
   * dịch chuyển tức thời lúc chạy: bước chương 5-10 gieo nhân vật cạnh cổng của bản đồ liền trước rồi đi bộ qua cổng (#1469).
   */
  seedPlayer(p: SeedPlayer): Promise<void>;
  /** Ngắt server + xoá thư mục tạm. An toàn gọi nhiều lần. */
  close(): Promise<void>;
}

export interface SeedPlayer {
  name: string;
  /** Mã bí mật (chế độ đăng nhập legacy); khớp `seedIdentity` của tab. */
  secret: string;
  realm: number;
  tier: number;
  mapId: string;
  x: number;
  y: number;
  /** Sổ nhiệm vụ gieo sẵn (vd. nhiệm vụ cuối chương 10 ở bước nói chuyện cuối); bỏ trống = sổ trống. Qua hồ sơ lưu, KHÔNG cần quyền máy chủ lúc chạy. */
  quests?: { active: Array<{ id: string; step: number; count: number }>; done: string[] };
  /**
   * Linh thạch gieo sẵn (qua hồ sơ lưu, nạp bằng `addCoin` khi vào game — kẹp hợp lệ). Bỏ trống = 0.
   * Cho các bước cần ví đủ (vd. lập tông môn ở kịch bản `sect`): bộ chơi thử KHÔNG có quyền máy chủ nên KHÔNG cộng ví trực tiếp lúc chạy.
   */
  coin?: number;
}

export interface SpawnOptions {
  /** Chọn cổng thử (tránh cổng dev / 2567). */
  pickPort: () => number;
  /** Bật cờ chặn đường (AMBUSH=on) cho scenario gặp chặn đường (mục 52). */
  ambush?: boolean;
}

/** Chữ ký thư mục (đệ quy): mọi tệp + kích thước + mtime, và có tệp `.tmp` (đang ghi dở) không. Thư mục chưa có / đang bị xoá thì coi như rỗng. */
function dirSignature(dir: string): { sig: string; hasTmp: boolean } {
  const parts: string[] = [];
  let hasTmp = false;
  const walk = (d: string) => {
    let names: string[];
    try {
      names = readdirSync(d).sort();
    } catch {
      return;
    }
    for (const n of names) {
      const f = path.join(d, n);
      try {
        const st = statSync(f);
        if (st.isDirectory()) walk(f);
        else {
          if (n.endsWith(".tmp")) hasTmp = true;
          parts.push(`${f}:${st.size}:${st.mtimeMs}`);
        }
      } catch {
        /* tệp vừa bị đổi tên / xoá giữa hai lần đọc */
      }
    }
  };
  walk(dir);
  return { sig: parts.join("|"), hasTmp };
}

/**
 * Chờ thư mục `dir` LẶNG: không có tệp `.tmp` và chữ ký tệp không đổi trong `quietMs` liên tục; tối đa `maxMs`. Trả `true` nếu lặng, `false` nếu hết hạn.
 * Dùng TRƯỚC khi xoá DATA_DIR của server thử (#1780): lưu muộn (người chơi còn trong phòng lúc đóng, `onLeave` lưu bất đồng bộ) mà `rmSync` chạy ngay thì hoặc
 * hỏng giữa chừng (`save failed ... ENOENT`) hoặc TẠO LẠI thư mục tạm mồ côi ở `/tmp` (B thấy 1 / 3 lượt khi bước đỏ).
 */
export async function waitDirSettled(
  dir: string,
  opts: { quietMs?: number; maxMs?: number } = {},
): Promise<boolean> {
  const quietMs = opts.quietMs ?? 400;
  const end = Date.now() + (opts.maxMs ?? 4000);
  let last = dirSignature(dir).sig;
  let since = Date.now();
  while (Date.now() < end) {
    const { sig, hasTmp } = dirSignature(dir);
    if (sig !== last || hasTmp) {
      last = sig;
      since = Date.now();
    } else if (Date.now() - since >= quietMs) return true;
    await sleep(50);
  }
  return false;
}

/** SHA ngắn của HEAD hiện tại (dùng cho `manifest.commit`). */
export function currentHeadSha(): string {
  try {
    return execSync("git rev-parse --short HEAD", { cwd: repoRoot, encoding: "utf-8" }).trim();
  } catch {
    return "unknown";
  }
}

/**
 * Dựng server Colyseus thật phục vụ bản client đã build, lắng nghe trên cổng do `pickPort` chọn
 * (thử lại với cổng mới nếu bận, như `listenWithRetry`). Ném `Error` rõ nếu client/dist chưa build
 * hoặc không bind được cổng. DATA_DIR là thư mục tạm riêng — KHÔNG đụng dữ liệu dev / production.
 */
export async function spawnPlaytestServer(opts: SpawnOptions): Promise<PlaytestServer> {
  if (!existsSync(path.join(clientDist, "index.html"))) {
    throw new Error(
      `client/dist chưa có: chạy \`npm run build -w client\` trước khi chơi thử AI (server phục vụ bản build này).`,
    );
  }
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-playtest-data-"));
  // store.ts / account-store.ts / soul.ts đọc DATA_DIR LÚC NẠP module → đặt TRƯỚC khi import defineRooms.
  process.env.DATA_DIR = dataDir;
  if (opts.ambush) process.env.AMBUSH = "on";

  // Import ĐỘNG sau khi DATA_DIR (và AMBUSH) đã đặt: defineRooms dựng World đọc các env này một lần.
  const { defineRooms } = await import("../../src/rooms/WorldRoom.js");
  const { savePlayer, hashSecret } = await import("../../src/store.js");

  const app = express();
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use(express.static(clientDist));
  // Mọi đường khác trả index.html (client-side routing; `?debug` để lộ `window.__scene`).
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
  const httpServer = http.createServer(app);
  const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
  defineRooms(gameServer);

  let port: number;
  try {
    port = await listenWithRetry(httpServer, opts.pickPort(), {
      explicit: false,
      pick: opts.pickPort,
    });
  } catch (err) {
    await cleanup();
    throw err;
  }

  async function cleanup() {
    try {
      await gameServer.gracefullyShutdown(false).catch(() => {});
    } catch {
      /* đang tắt */
    }
    try {
      await new Promise<void>((r) => httpServer.close(() => r()));
    } catch {
      /* đang tắt */
    }
    // Đợi các lần lưu muộn (onLeave) ghi xong rồi mới xoá; quét thêm lần hai để dọn thư mục bị lưu muộn tạo lại (#1780)
    await waitDirSettled(dataDir);
    try {
      rmSync(dataDir, { recursive: true, force: true });
    } catch {
      /* bỏ qua */
    }
    await sleep(300);
    try {
      rmSync(dataDir, { recursive: true, force: true });
    } catch {
      /* bỏ qua */
    }
  }

  return {
    port,
    url: `http://127.0.0.1:${port}`,
    dataDir,
    async seedPlayer(p) {
      const now = new Date().toISOString();
      await savePlayer({
        name: p.name,
        secretHash: hashSecret(p.secret),
        realm: p.realm,
        tier: p.tier,
        exp: 0,
        mapId: p.mapId,
        x: p.x,
        y: p.y,
        ...(p.quests
          ? { quests: { active: p.quests.active, done: p.quests.done, daily: {} } }
          : {}),
        ...(p.coin !== undefined ? { coin: p.coin } : {}),
        createdAt: now,
        updatedAt: now,
      });
    },
    close: cleanup,
  };
}
