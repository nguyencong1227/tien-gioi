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
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import type { World } from "../../src/world";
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
  /**
   * BUỘC người chơi `name` gặp chặn đường (chỉ cho kịch bản chơi thử, `AMBUSH=on`): ném xúc xắc luôn trúng + bỏ hồi vào phòng, rồi tung MỘT lần.
   * Trả `true` nếu mở được hộp thoại. Tránh việc phải đi bộ hàng chục phút (xúc xắc thật chỉ 2-5 % mỗi 1200 px) để kiểm luồng chặn đường thật.
   * Ném xúc xắc về 0 chỉ phục vụ lần tung cưỡng bức; sau khi mở hộp thoại, hồi + cờ "đang có hộp thoại" ngăn lặp.
   */
  forceAmbush(name: string): Promise<boolean>;
  /**
   * BUỘC người chơi `name` CHẾT THẬT (chỉ cho kịch bản chơi thử tái sinh, PART 2 #1195): reset đồng hồ im lặng + bỏ hồi mục tiêu quái, rồi đánh MỘT đòn
   * sát thương cực lớn qua `hurtPlayer` — đi đúng đường chết thật (`spareFromNetDeath` / `dungeonFall` / `arenaFall` / `beginLimbo`). Trả `true` nếu đòn trúng
   * (beginLimbo đã bật). Tránh việc phải đi săn quái hàng chục phút để chết; `w.reincarnate` LUÔN bật trong phòng chơi thử nên KHÔNG cần cờ env (khác ambush).
   */
  forceDeath(name: string): Promise<boolean>;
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
    async forceAmbush(name) {
      // import động (sau khi DATA_DIR / AMBUSH đặt + defineRooms nạp): rollAmbush / ambushOf ở system chặn đường, MONSTER_WAKE_DIST ở monsters.
      const { rollAmbush, ambushOf } = await import("../../src/systems/ambush.js");
      const { MONSTER_WAKE_DIST } = await import("../../src/systems/monsters.js");
      // `query` trả Promise (danh sách phòng từ registry): PHẢI await trước khi duyệt.
      for (const listing of await matchMaker.query({})) {
        const room = matchMaker.getLocalRoomById(listing.roomId) as { world?: World } | undefined;
        const w = room?.world;
        if (!w || !w.ambush) continue; // phòng KHÔNG có chặn đường bật
        // Tìm sessionId của người chơi `name` trong phòng này.
        let sid: string | undefined;
        for (const [k, pl] of w.state.players as Map<string, { name: string }>) {
          if (pl.name === name) {
            sid = k;
            break;
          }
        }
        if (!sid) continue;
        const p = w.state.players.get(sid);
        const c = w.ctrl.get(sid);
        if (!p || !c) continue;
        // LÀM DỊU nhân vật trước khi buộc chặn đường: mọi rào cản ở đây là artefact của việc gieo nhân vật vào hoang (KHÔNG phải
        // điều kiện thử — forceAmbush chỉ kiểm luồng hộp thoại Chiến/Bỏ chạy thật). Khử theo đúng thứ tự nhánh của `ambushBlocked`:
        c.lastHitAt = 0; // (combat) không ai vừa đánh
        c.lastDealtAt = undefined; // (combat) không vừa đánh trả
        ambushOf(w, c).cooldownUntil = 0; // (cooldown) bỏ login-cooldown 3p + hồi (chỉ cho lần tung cưỡng bức; mở hộp thoại rồi `fight` đặt lại)
        for (const [id, mc] of w.mctrl) {
          if (mc.target === sid) mc.target = null; // (combat) quái ngừng nhắm người chơi
          // (boss) chỉ đụng trùm còn sống trong tầm — ĐÚNG điều kiện `bossNear` (`systems/ambush.ts`): trùm thế giới có `mc.boss`
          // đặt nhưng `mc.def.boss` KHÔNG true, nên phải xét cả hai (để trùm thế giới cũng bị đẩy ra).
          if (mc.boss === undefined && mc.def.boss !== true) continue;
          const m = w.state.monsters.get(id);
          if (!m || m.hp <= 0) continue;
          const dx = m.x - p.x;
          const dy = m.y - p.y;
          if (Math.hypot(dx, dy) > MONSTER_WAKE_DIST) continue; // (boss) trùm ngoài tầm đánh thức → không đụng
          // Đẩy trùm ra xa người chơi vượt MONSTER_WAKE_DIST: vị trí trùm sinh NGẪU NHIÊN mỗi phòng (trọng số danger), có thể lọt
          // vào tầm — KHÔNG phải điều kiện thử. Đặt CẢ homeX/homeY (quái đi về home khi vượt `RETURN_HOME_DIST`, `monsters.ts`)
          // cùng wanderX/wanderY để KHÔNG lang thang về lại; chỗ mới ngoài vùng nhìn nên client KHÔNG thấy, test chỉ kiểm hộp thoại.
          // (Cùng tinh thần bỏ hồi / bỏ xác suất / làm dịu giao chiến của force.)
          const want = MONSTER_WAKE_DIST + 240;
          let nx: number;
          let ny: number;
          if (dx > 1 || dx < -1 || dy > 1 || dy < -1) {
            const scale = want / Math.hypot(dx, dy);
            nx = p.x + dx * scale;
            ny = p.y + dy * scale;
          } else {
            nx = p.x + want;
            ny = p.y;
          }
          nx = Math.min(Math.max(nx, 96), w.map.worldW - 96);
          ny = Math.min(Math.max(ny, 96), w.map.worldH - 96);
          m.x = nx;
          m.y = ny;
          mc.homeX = nx;
          mc.homeY = ny;
          mc.wanderX = nx;
          mc.wanderY = ny;
        }
        // Full HP trước lần tung cưỡng bức: runner tắt newbie-guide nên quái quanh hạt giống có thể đã tụt máu dưới
        // `AMBUSH_MIN_HP_PCT` → nhánh `hp` của `ambushBlocked` trả lỗi. Đặt lại máu đầy để chỉ kiểm luồng hộp thoại thật.
        p.hp = p.maxHp;
        // Tung MỘT lần cưỡng bức: xúc xắc về 0 (dưới ngưỡng `ambushRollP(danger>0)` → luôn trúng). PlaytestServer dùng CHUNG
        // cho mọi bước của phiên nên PHẢI khôi phục `random` sau (try/finally) — ghi đè vĩnh viễn sẽ kẹt mọi bước sau ở random()===0.
        const prevRandom = w.ambush.random;
        w.ambush.random = () => 0;
        try {
          return rollAmbush(w, sid, p, c);
        } finally {
          w.ambush.random = prevRandom;
        }
      }
      return false;
    },
    async forceDeath(name) {
      // import động (sau khi DATA_DIR đặt + defineRooms nạp): hurtPlayer ở system chiến đấu, đi đúng đường chết thật → beginLimbo.
      const { hurtPlayer } = await import("../../src/systems/combat.js");
      for (const listing of await matchMaker.query({})) {
        const room = matchMaker.getLocalRoomById(listing.roomId) as { world?: World } | undefined;
        const w = room?.world;
        if (!w) continue;
        // Tìm sessionId của người chơi `name` trong phòng này.
        let sid: string | undefined;
        for (const [k, pl] of w.state.players as Map<string, { name: string }>) {
          if (pl.name === name) {
            sid = k;
            break;
          }
        }
        if (!sid) continue;
        const p = w.state.players.get(sid);
        const c = w.ctrl.get(sid);
        if (!p || !c) continue;
        // LÀM DỊU nhân vật trước khi buộc chết: mọi rào cản ở đây là artefact của việc gieo nhân vật vào hoang (KHÔNG phải điều kiện thử — forceDeath chỉ kiểm
        // luồng chết thật → Hoàng Tuyền → đầu thai). Bỏ hồi mục tiêu + reset đồng hồ im lặng để đòn kết liễu KHÔNG bị tha chết do mạng (`spareFromNetDeath`:
        // silent = 0 < NET_SPARE_SILENCE_MS → trả false); gỡ hộ thể nếu còn (spare trước đó cấp) để khiên KHÔNG hấp thụ cản đòn chết.
        c.lastHeardAt = w.now; // (net-guard) client "vừa nói" → KHÔNG tha chết do mạng
        c.lastHitAt = 0; // (combat) không ai vừa đánh (giống forceAmbush)
        w.shielded.delete(sid); // (combat) gỡ hộ thể nếu còn
        for (const mc of w.mctrl.values()) {
          if (mc.target === sid) mc.target = null; // quái ngừng nhắm người chơi (không để quái khác xen đòn)
        }
        p.hp = p.maxHp; // full HP trước đòn: đảm bảo đòn cực lớn là đòn duy nhất hạ
        // Đòn cực lớn: qua giáp + khiên vẫn chết (guard % giảm, dmg 1e9 vẫn vượt maxHp). `from.kind` phải là id quái hợp lệ để thông báo gục có tên.
        return hurtPlayer(w, sid, p, 1e9, { kind: "tho" }, "melee");
      }
      return false;
    },
    close: cleanup,
  };
}
