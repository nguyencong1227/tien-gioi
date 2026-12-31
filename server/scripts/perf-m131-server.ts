// Đo tải máy chủ mốc mục 131 điểm 6 (#3575): 20 bot MỖI bản đồ thường, chạy đồng thời mọi bản đồ trong
// MỘT tiến trình Colyseus thật trên cổng của dev (đọc PORT từ .env.local / biến môi trường / --port; cấm cổng 2567).
// Đo: thời gian tick tổng của tiến trình theo cửa sổ 50 ms (TB / p95 / max) + tick từng phòng,
// byte patch WebSocket thực nhận mỗi client mỗi tick (và KB/s), và RAM tiến trình (RSS + heapUsed).
//
// Chạy trực tiếp:
//   npx tsx server/scripts/perf-m131-server.ts [--bots 20] [--seconds 15] [--port 2587] [--json <tệp>]
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { WebSocketTransport } from "@colyseus/ws-transport";
import {
  MAPS,
  PROTOCOL_VERSION,
  TICK_MS,
  getMap,
  isDungeonMap,
  roomNameOf,
  type GameMap,
} from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { Client, type Room } from "colyseus.js";
import { Server, matchMaker } from "colyseus";
import { assertNotProd } from "./assert-not-prod";
import { WorldRoom, defineRooms } from "../src/rooms/WorldRoom";
import { hashSecret, savePlayer } from "../src/store";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

/** Cổng mặc định của Dev C nếu `.env.local` không khai báo `PORT`. */
export const DEFAULT_DEV_C_PORT = 2587;

/** Số bot mặc định mỗi bản đồ thường theo mục 131 điểm 6. */
export const DEFAULT_BOTS_PER_MAP = 20;

/** Ngân sách tổng thời gian tick tiến trình (ms) cho 1 nhịp 50 ms (giữ nguyên như bench --multi). */
export const PROCESS_TICK_BUDGET_MS = 10;

export interface TickSample {
  roomId: string;
  /** Thời điểm kết thúc tick tương đối (ms kể từ lúc bắt đầu pha đo). */
  atMs: number;
  /** Thời lượng thực thi `WorldRoom.update` của phòng này (ms). */
  ms: number;
}

export interface TickStats {
  avgMs: number;
  p95Ms: number;
  maxMs: number;
  count: number;
}

export interface ServerM131RoomReport {
  mapId: string;
  name: string;
  tilesW: number;
  tilesH: number;
  players: number;
  monsters: number;
  patchBytesPerTick: number;
  rxKbPerSec: number;
}

export interface ServerM131Report {
  timestamp: string;
  port: number;
  mapCount: number;
  botsPerMap: number;
  totalBots: number;
  totalMonsters: number;
  durationSec: number;
  ram: {
    baseRssMb: number;
    afterRoomsRssMb: number;
    endRssMb: number;
    endHeapUsedMb: number;
    deltaRssMb: number;
    mbPerRoom: number;
  };
  /** Tổng thời gian `WorldRoom.update` của MỌI phòng gom theo từng cửa sổ tick 50 ms (bỏ cửa sổ đầu/cuối cụt). */
  tickProcessMs: TickStats;
  /** Thời gian từng lần gọi `WorldRoom.update` của một phòng đơn lẻ. */
  tickPerRoomMs: TickStats;
  /** Byte patch trung bình mỗi client mỗi tick (trung bình trên toàn bộ bot mọi bản đồ). */
  patchAvgBytesPerTick: number;
  /** Băng thông nhận trung bình mỗi client (KB/s). */
  rxAvgKbPerSec: number;
  rooms: ServerM131RoomReport[];
}

/** Đọc giá trị `PORT=` từ nội dung `.env.local` (trả `null` nếu không có hoặc không hợp lệ). */
export function parseEnvLocalPort(text: string | null | undefined): number | null {
  if (!text) return null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const m = /^PORT\s*=\s*(\d+)$/.exec(line);
    if (m) {
      const n = Number(m[1]);
      if (Number.isInteger(n) && n > 0 && n <= 65535) return n;
    }
  }
  return null;
}

/**
 * Xác định cổng chạy thử tải của dev: ưu tiên `--port` > `envPort` > `.env.local` > `DEFAULT_DEV_C_PORT` (2587).
 * Luôn đi qua hàng rào `assertNotProd` để cấm tuyệt đối cổng bản chạy thật 2567.
 */
export function resolveDevPort(opts: {
  cliPort?: number | null;
  envPort?: string | number | null;
  envLocalText?: string | null;
}): number {
  const pick = (v: unknown): number | null => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n <= 0 || n > 65535) {
      throw new Error(`Cổng không hợp lệ: "${String(v)}" (cần số nguyên 1..65535)`);
    }
    return n;
  };
  const port =
    pick(opts.cliPort) ??
    pick(opts.envPort) ??
    parseEnvLocalPort(opts.envLocalText) ??
    DEFAULT_DEV_C_PORT;
  assertNotProd(port, "perf-m131-server");
  return port;
}

/** Danh sách mọi bản đồ thế giới thường đang đăng ký (không gồm bí cảnh / đấu trường). */
export function normalWorldMapIds(): string[] {
  return MAPS.filter((d) => !isDungeonMap(d.id)).map((d) => d.id);
}

/** Tính TB / p95 / max (làm tròn 2 chữ số thập phân) từ mảng số không âm. */
export function summarizeMs(values: readonly number[]): TickStats {
  if (values.length === 0) return { avgMs: 0, p95Ms: 0, maxMs: 0, count: 0 };
  const sorted = [...values].sort((a, b) => a - b);
  const avg = sorted.reduce((s, x) => s + x, 0) / sorted.length;
  const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
  return {
    avgMs: Number(avg.toFixed(2)),
    p95Ms: Number(sorted[p95Idx]!.toFixed(2)),
    maxMs: Number(sorted[sorted.length - 1]!.toFixed(2)),
    count: sorted.length,
  };
}

/**
 * Tổng hợp mẫu đo `WorldRoom.update`:
 * - `perRoom`: thống kê trên từng lần gọi `update` của một phòng đơn lẻ.
 * - `process`: gom tổng `ms` của TẤT CẢ các phòng theo từng cửa sổ `tickMs` (50 ms) để phản ánh tải CPU tổng
 *   của cả tiến trình đơn luồng trong một nhịp tick; bỏ bucket đầu và cuối khi có >= 3 bucket để tránh méo rìa.
 */
export function aggregateProcessTicks(
  samples: readonly TickSample[],
  tickMs = TICK_MS,
): { process: TickStats; perRoom: TickStats } {
  const perRoom = summarizeMs(samples.map((s) => s.ms));
  if (samples.length === 0) return { process: summarizeMs([]), perRoom };

  const buckets = new Map<number, number>();
  for (const s of samples) {
    const b = Math.floor(Math.max(0, s.atMs) / tickMs);
    buckets.set(b, (buckets.get(b) ?? 0) + s.ms);
  }
  const orderedKeys = [...buckets.keys()].sort((a, b) => a - b);
  const trimmedKeys = orderedKeys.length >= 3 ? orderedKeys.slice(1, -1) : orderedKeys;
  const bucketTotals = trimmedKeys.map((k) => buckets.get(k)!);
  return { process: summarizeMs(bucketTotals), perRoom };
}

/**
 * Sinh `count` vị trí hợp lệ trên bản đồ cho bot: `townCount` bot đầu đứng rải trong trấn, phần còn lại
 * rải đều nhiều góc / bán kính ngoài vùng an toàn (tránh ô chặn và mép bản đồ).
 */
export function spawnSpotsForMap(
  map: GameMap,
  count: number,
  townCount = Math.min(4, Math.floor(count / 5)),
): { x: number; y: number; inTown: boolean }[] {
  const spots: { x: number; y: number; inTown: boolean }[] = [];
  const { x: tx, y: ty, r: tr } = map.townPx;

  for (let i = 0; i < townCount && spots.length < count; i++) {
    const angle = (i / Math.max(1, townCount)) * Math.PI * 2;
    const rad = Math.min(tr * 0.55, 110);
    const x = Math.round(tx + Math.cos(angle) * rad);
    const y = Math.round(ty + Math.sin(angle) * rad);
    if (!map.circleBlocked(x, y, 12)) spots.push({ x, y, inTown: true });
    else spots.push({ x: tx, y: ty, inTown: true });
  }

  const wildNeed = count - spots.length;
  const maxR = Math.min(map.worldW, map.worldH) * 0.42;
  const minR = Math.max(tr + 120, 320);
  const radii = [minR, minR + (maxR - minR) * 0.35, minR + (maxR - minR) * 0.7, maxR, minR + 80];
  const angles = 24;
  for (let i = 0; i < wildNeed; i++) {
    let chosen: { x: number; y: number } | null = null;
    for (let attempt = 0; attempt < angles * radii.length && !chosen; attempt++) {
      const aIdx = (i * 5 + attempt) % angles;
      const rIdx = Math.floor((i + attempt) / angles) % radii.length;
      const a = (aIdx / angles) * Math.PI * 2;
      const r = radii[rIdx]!;
      const x = Math.round(tx + Math.cos(a) * r);
      const y = Math.round(ty + Math.sin(a) * r);
      if (x < 96 || y < 96 || x > map.worldW - 96 || y > map.worldH - 96) continue;
      if (map.inTown(x, y) || map.circleBlocked(x, y, 14)) continue;
      chosen = { x, y };
    }
    spots.push(chosen ? { ...chosen, inTown: false } : { x: tx, y: ty, inTown: true });
  }
  return spots;
}

function byteLengthOf(data: unknown): number {
  if (data instanceof ArrayBuffer) return data.byteLength;
  if (ArrayBuffer.isView(data)) return data.byteLength;
  if (typeof (data as { size?: unknown })?.size === "number")
    return (data as { size: number }).size;
  if (typeof (data as { byteLength?: unknown })?.byteLength === "number")
    return (data as { byteLength: number }).byteLength;
  if (typeof data === "string") return Buffer.byteLength(data);
  return 0;
}

interface BotHandle {
  mapId: string;
  inTown: boolean;
  room: Room;
  receivedBytes: number;
  angle: number;
  seq: number;
}

function hookBotBytes(room: Room, mapId: string, inTown: boolean, angle: number): BotHandle {
  const h: BotHandle = { mapId, inTown, room, receivedBytes: 0, angle, seq: 0 };
  const conn = room.connection as unknown as {
    transport?: { ws?: { on?: (ev: string, fn: (d: unknown) => void) => void; onmessage?: any } };
    ws?: { on?: (ev: string, fn: (d: unknown) => void) => void; onmessage?: any };
  };
  const ws = conn?.transport?.ws ?? conn?.ws;
  if (ws) {
    if (typeof ws.on === "function") {
      ws.on("message", (d: unknown) => {
        h.receivedBytes += byteLengthOf(d);
      });
    } else if ("onmessage" in ws) {
      const orig = ws.onmessage;
      ws.onmessage = (ev: { data: unknown }) => {
        h.receivedBytes += byteLengthOf(ev.data);
        if (orig) orig.call(ws, ev);
      };
    }
  }
  return h;
}

export async function runM131ServerLoad(opts?: {
  botsPerMap?: number;
  durationSec?: number;
  port?: number;
}): Promise<ServerM131Report> {
  const botsPerMap = opts?.botsPerMap ?? DEFAULT_BOTS_PER_MAP;
  const durationSec = opts?.durationSec ?? 15;
  const envLocalPath = path.join(REPO_ROOT, ".env.local");
  const envLocalText = existsSync(envLocalPath) ? readFileSync(envLocalPath, "utf8") : null;
  const port = resolveDevPort({
    cliPort: opts?.port ?? null,
    envPort: process.env.PORT ?? null,
    envLocalText,
  });

  adoptTiledMapFiles();
  const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-m131-"));
  const prevDataDir = process.env.DATA_DIR;
  process.env.DATA_DIR = dataDir;

  const samples: TickSample[] = [];
  let measuring = false;
  let measureStart = 0;

  const proto = WorldRoom.prototype as unknown as {
    update: (this: { roomId: string }, dtMs: number) => unknown;
  };
  const origUpdate = proto.update;
  proto.update = function (dtMs: number) {
    const t0 = performance.now();
    try {
      return origUpdate.call(this, dtMs);
    } finally {
      if (measuring) {
        const now = performance.now();
        samples.push({ roomId: this.roomId, atMs: now - measureStart, ms: now - t0 });
      }
    }
  };

  const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  defineRooms(server);
  await server.listen(port);

  const mbOf = (b: number) => Number((b / 1048576).toFixed(1));
  const baseRssMb = mbOf(process.memoryUsage().rss);
  const worldMapIds = normalWorldMapIds();
  console.log(
    `[M131 Server] Khởi động trên cổng ${port} (${worldMapIds.length} bản đồ thường x ${botsPerMap} bot = ${worldMapIds.length * botsPerMap} bot; RAM cơ sở ${baseRssMb} MB)`,
  );

  const client = new Client(`ws://127.0.0.1:${port}`);
  const bots: BotHandle[] = [];

  try {
    for (let mIdx = 0; mIdx < worldMapIds.length; mIdx++) {
      const mapId = worldMapIds[mIdx]!;
      const gm = getMap(mapId)!;
      const spots = spawnSpotsForMap(gm, botsPerMap);
      const rName = roomNameOf(mapId);

      // Tạo hồ sơ lưu trước rồi nối 20 bot của bản đồ này song song (tránh chờ tuần tự 300 lượt)
      const joined = await Promise.all(
        spots.map(async (sp, bIdx) => {
          const botName = `M${String(mIdx + 1).padStart(2, "0")}B${String(bIdx + 1).padStart(2, "0")}`;
          const secret = `m131_secret_${botName}`;
          await savePlayer({
            name: botName,
            secretHash: hashSecret(secret),
            realm: 1,
            tier: 3,
            exp: 0,
            mapId,
            x: sp.x,
            y: sp.y,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          const room = await client.joinOrCreate(rName, {
            v: PROTOCOL_VERSION,
            name: botName,
            secret,
          });
          // Chặn cảnh báo spam `onMessage() not registered` của colyseus.js làm nhiễu CPU & stdout tiến trình đo
          room.onMessage("*", () => {});
          return hookBotBytes(room, mapId, sp.inTown, (bIdx / botsPerMap) * Math.PI * 2);
        }),
      );
      bots.push(...joined);
      console.log(`  ✓ ${gm.def.name} (${mapId}, ${gm.def.w}x${gm.def.h} ô): ${joined.length} bot`);
    }

    // Ổn định 2 giây để state ban đầu đồng bộ xong
    await sleep(2000);
    const afterRoomsRssMb = mbOf(process.memoryUsage().rss);
    console.log(
      `[M131 Server] Đủ ${worldMapIds.length} phòng / ${bots.length} bot. RSS: ${afterRoomsRssMb} MB (+${(afterRoomsRssMb - baseRssMb).toFixed(1)} MB). Bắt đầu đo ${durationSec}s...`,
    );

    for (const b of bots) b.receivedBytes = 0;
    samples.length = 0;
    measureStart = performance.now();
    measuring = true;

    const stepMs = 250;
    const steps = Math.max(1, Math.round((durationSec * 1000) / stepMs));
    for (let s = 0; s < steps; s++) {
      for (let i = 0; i < bots.length; i++) {
        const b = bots[i]!;
        if (!b.room.connection.isOpen) continue;
        if (s % 8 === 0) b.angle += 0.9;
        b.room.send("input", {
          seq: ++b.seq,
          dx: Number(Math.cos(b.angle).toFixed(3)),
          dy: Number(Math.sin(b.angle).toFixed(3)),
        });
        if (!b.inTown && s % 4 === i % 4) {
          b.room.send("attack", { angle: Number(b.angle.toFixed(3)) });
        }
      }
      await sleep(stepMs);
    }
    measuring = false;
    const elapsedSec = (performance.now() - measureStart) / 1000;

    const memEnd = process.memoryUsage();
    const endRssMb = mbOf(memEnd.rss);
    const endHeapUsedMb = mbOf(memEnd.heapUsed);
    const { process: tickProcessMs, perRoom: tickPerRoomMs } = aggregateProcessTicks(
      samples,
      TICK_MS,
    );

    // Đọc số quái thật của từng phòng
    const listings = await matchMaker.query({});
    const monstersByMap = new Map<string, number>();
    for (const l of listings) {
      const lr = matchMaker.getLocalRoomById(l.roomId) as unknown as {
        world?: { map: GameMap; state: { monsters: { size: number } } };
      };
      if (lr?.world) {
        monstersByMap.set(lr.world.map.def.id, lr.world.state.monsters.size);
      }
    }

    const ticksElapsed = Math.max(1, elapsedSec * (1000 / TICK_MS));
    const rooms: ServerM131RoomReport[] = worldMapIds.map((mapId) => {
      const gm = getMap(mapId)!;
      const roomBots = bots.filter((b) => b.mapId === mapId);
      const totalBytes = roomBots.reduce((acc, b) => acc + b.receivedBytes, 0);
      const patchBytesPerTick =
        roomBots.length > 0 ? Math.round(totalBytes / roomBots.length / ticksElapsed) : 0;
      const rxKbPerSec =
        roomBots.length > 0 && elapsedSec > 0
          ? Number((totalBytes / roomBots.length / elapsedSec / 1024).toFixed(2))
          : 0;
      return {
        mapId,
        name: gm.def.name,
        tilesW: gm.def.w,
        tilesH: gm.def.h,
        players: roomBots.length,
        monsters: monstersByMap.get(mapId) ?? 0,
        patchBytesPerTick,
        rxKbPerSec,
      };
    });

    const totalBytesAll = bots.reduce((acc, b) => acc + b.receivedBytes, 0);
    const patchAvgBytesPerTick =
      bots.length > 0 ? Math.round(totalBytesAll / bots.length / ticksElapsed) : 0;
    const rxAvgKbPerSec =
      bots.length > 0 && elapsedSec > 0
        ? Number((totalBytesAll / bots.length / elapsedSec / 1024).toFixed(2))
        : 0;
    const totalMonsters = rooms.reduce((s, r) => s + r.monsters, 0);
    const deltaRssMb = Number((endRssMb - baseRssMb).toFixed(1));
    const mbPerRoom =
      worldMapIds.length > 0 ? Number((deltaRssMb / worldMapIds.length).toFixed(1)) : 0;

    return {
      timestamp: new Date().toISOString(),
      port,
      mapCount: worldMapIds.length,
      botsPerMap,
      totalBots: bots.length,
      totalMonsters,
      durationSec: Number(elapsedSec.toFixed(1)),
      ram: {
        baseRssMb,
        afterRoomsRssMb,
        endRssMb,
        endHeapUsedMb,
        deltaRssMb,
        mbPerRoom,
      },
      tickProcessMs,
      tickPerRoomMs,
      patchAvgBytesPerTick,
      rxAvgKbPerSec,
      rooms,
    };
  } finally {
    proto.update = origUpdate;
    await Promise.allSettled(
      bots.map((b) => (b.room.connection.isOpen ? b.room.leave(true) : null)),
    );
    await server.gracefullyShutdown(false);
    if (prevDataDir === undefined) delete process.env.DATA_DIR;
    else process.env.DATA_DIR = prevDataDir;
    rmSync(dataDir, { recursive: true, force: true });
  }
}

function readCliNumber(argv: readonly string[], name: string): number | null {
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === `--${name}` && argv[i + 1]) return Number(argv[i + 1]);
    if (a.startsWith(`--${name}=`)) return Number(a.slice(name.length + 3));
  }
  return null;
}

function readCliString(argv: readonly string[], name: string): string | null {
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === `--${name}` && argv[i + 1]) return argv[i + 1]!;
    if (a.startsWith(`--${name}=`)) return a.slice(name.length + 3);
  }
  return null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const botsPerMap = readCliNumber(process.argv, "bots") ?? DEFAULT_BOTS_PER_MAP;
  const durationSec = readCliNumber(process.argv, "seconds") ?? 15;
  const cliPort = readCliNumber(process.argv, "port");
  const jsonOut = readCliString(process.argv, "json");

  runM131ServerLoad({
    botsPerMap,
    durationSec,
    port: cliPort ?? undefined,
  })
    .then((rep) => {
      console.log("\n=== MỐC ĐO MÁY CHỦ MỤC 131 (20 BOT x MỌI BẢN ĐỒ THƯỜNG) ===");
      console.log(
        `Cổng: ${rep.port} | Bản đồ: ${rep.mapCount} | Tổng bot: ${rep.totalBots} | Tổng quái: ${rep.totalMonsters} | Đo: ${rep.durationSec}s`,
      );
      console.log(
        `Tick tổng tiến trình (/50 ms): TB ${rep.tickProcessMs.avgMs} ms | p95 ${rep.tickProcessMs.p95Ms} ms | Max ${rep.tickProcessMs.maxMs} ms (${rep.tickProcessMs.count} cửa sổ, ngân sách < ${PROCESS_TICK_BUDGET_MS} ms)`,
      );
      console.log(
        `Tick mỗi phòng đơn lẻ:        TB ${rep.tickPerRoomMs.avgMs} ms | p95 ${rep.tickPerRoomMs.p95Ms} ms | Max ${rep.tickPerRoomMs.maxMs} ms (${rep.tickPerRoomMs.count} mẫu)`,
      );
      console.log(
        `Patch TB toàn bộ client:      ${rep.patchAvgBytesPerTick} byte/tick (${rep.rxAvgKbPerSec} KB/s)`,
      );
      console.log(
        `RAM tiến trình (RSS):         cơ sở ${rep.ram.baseRssMb} MB -> đủ phòng ${rep.ram.afterRoomsRssMb} MB -> cuối đo ${rep.ram.endRssMb} MB (+${rep.ram.deltaRssMb} MB, ~${rep.ram.mbPerRoom} MB/phòng; heapUsed ${rep.ram.endHeapUsedMb} MB)`,
      );
      if (jsonOut) {
        writeFileSync(jsonOut, JSON.stringify(rep, null, 2) + "\n", "utf8");
        console.log(`Đã ghi JSON máy chủ: ${jsonOut}`);
      }
      process.exit(0);
    })
    .catch((err) => {
      console.error("[M131 Server] Lỗi:", err);
      process.exit(1);
    });
}
