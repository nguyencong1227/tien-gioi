// Công cụ thử tải tổng quát cho MỘT bản đồ (đặc biệt bản đồ yêu tộc / bản đồ mới, Issue #2435).
// Mỗi lần chỉ dựng 1 server Colyseus thật trên cổng ngẫu nhiên (`freePort`, KHÔNG 2567) + <= 10 bot
// (trần RAM mục 92: mỗi dev <= 3 GB, cả nhóm <= 8 GB), dữ liệu tạm ở `/tmp`, tắt server + dọn sạch khi xong.
// KHÔNG nối vào CI nightly (chạy tay khi có bản đồ mới / đợt nội dung mới).
//
// Cách dùng:
//   npm run soak:map -w server -- --map=ma_xa_hoang [--bots=10] [--secs=60] [--ambush] [--out=/tmp/out.json]
import { execSync, spawn, type ChildProcess } from "node:child_process";
import crypto from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { Client, type Room } from "colyseus.js";
import {
  AMBUSH_ARM_MS,
  AMBUSH_MSG,
  MONSTER_BY_ID,
  PLAYER_RADIUS,
  PROTOCOL_VERSION,
  SKILLS,
  getMap,
  isArenaMap,
  realmLabel,
  roomNameOf,
  type AmbushChoice,
  type AmbushChooseMsg,
  type AmbushEndMsg,
  type AmbushOfferMsg,
  type AmbushSeenMsg,
  type GameMap,
  type InvMsg,
  type Inventory,
  type SkillBook,
  type TravelToMsg,
} from "@tien-gioi/shared";
import { hashSecret, type SavedPlayer } from "../src/store";
import { freePort } from "../src/test-port";
import { auditSavesDirectory } from "./audit-saves";
import {
  applySkillsMsg,
  emptySkillCaster,
  readServerRssMb,
  tryCastLearnedSkill,
  type SkillCaster,
} from "./bots";
import { buildBotKit, buildFullBestGear } from "./quest-walk";
import { classifyServerLogLine } from "./soak-analysis";
import {
  allocateSoakMapRoles,
  ambushEvadeDist,
  buildBotInventory,
  evaluateSoakMap,
  findItemSlot,
  formatSoakMapMarkdown,
  inspectMapMonsters,
  nextAmbushRetreatState,
  parseSoakMapArgs,
  summarizeTickSamples,
  type SoakMapMetricsInput,
  type SoakMapRole,
} from "./soak-map-lib";

// Lọc cảnh báo decoder không cần thiết của @colyseus/schema khi nhiều bot cùng tiến trình
const origConsoleWarn = console.warn;
console.warn = (...args: unknown[]) => {
  if (typeof args[0] === "string" && args[0].includes('"refId" not found')) return;
  origConsoleWarn(...args);
};

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "..");
const repoRoot = path.resolve(serverDir, "..");
const tsxCli = path.resolve(repoRoot, "node_modules/tsx/dist/cli.mjs");

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function currentCommit(): string {
  try {
    return execSync("git rev-parse --short HEAD", { cwd: repoRoot, encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

function todayLabel(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

async function fetchJson(url: string, token?: string): Promise<Record<string, unknown>> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} cho ${url}`);
  return (await res.json()) as Record<string, unknown>;
}

/** Tạo lưới điểm tuần tra đi được rải đều khắp bản đồ (ngoài khu an toàn) để bot hunt phủ mọi vùng `danger`. */
function buildPatrolPoints(map: GameMap): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  const cols = 4;
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = ((c + 0.5) / cols) * map.worldW;
      const cy = ((r + 0.5) / rows) * map.worldH;
      // Quét xoắn ốc nhỏ quanh tâm ô lưới để tìm vị trí đi được ngoài khu an toàn
      let chosen: { x: number; y: number } | null = null;
      for (let rad = 0; rad <= 256 && !chosen; rad += 32) {
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const x = Math.round(cx + Math.cos(a) * rad);
          const y = Math.round(cy + Math.sin(a) * rad);
          if (
            x > 96 &&
            x < map.worldW - 96 &&
            y > 96 &&
            y < map.worldH - 96 &&
            !map.circleBlocked(x, y, PLAYER_RADIUS) &&
            !map.inSafe(x, y)
          ) {
            chosen = { x, y };
            break;
          }
        }
      }
      if (chosen) pts.push(chosen);
    }
  }
  return pts;
}

function seedMapBotSave(
  playersDir: string,
  name: string,
  secret: string,
  mapId: string,
  x: number,
  y: number,
  realm: number,
  tier: number,
  skills: SkillBook,
  hpPotionId: string,
  mpPotionId: string,
): Inventory {
  mkdirSync(playersDir, { recursive: true });
  const key = crypto.createHash("sha1").update(name.normalize("NFC").toLowerCase()).digest("hex");
  const inventory = buildBotInventory(hpPotionId, mpPotionId);
  const equipment = buildFullBestGear(realm, tier);
  const now = new Date().toISOString();
  const saved: SavedPlayer = {
    name,
    secretHash: hashSecret(secret),
    realm,
    tier,
    exp: 15_000,
    coin: 5_000,
    mapId,
    x: Math.round(x),
    y: Math.round(y),
    inventory,
    equipment,
    skills,
    createdAt: now,
    updatedAt: now,
  };
  writeFileSync(path.join(playersDir, `${key}.json`), JSON.stringify(saved, null, 1));
  return inventory;
}

interface TrackedMonster {
  kind: string;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  lastDamagedAt: number;
}

interface BotState {
  index: number;
  name: string;
  secret: string;
  role: SoakMapRole;
  room: Room;
  mapId: string;
  inArena: boolean;
  travelling: boolean;
  retreating: boolean;
  inv: Inventory;
  patrolIdx: number;
  wanderAngle: number;
  nextTurnAt: number;
  nextSlashAt: number;
  nextSwordAt: number;
  nextHealAt: number;
  nextMpAt: number;
  caster: SkillCaster;
  tracked: Map<string, TrackedMonster>;
  bytesIn: number;
  attacks: number;
  casts: number;
  pickups: number;
  rebornCount: number;
  offers: number;
  arenaEntries: number;
  diedInArena: number;
  choices: Record<string, number>;
  results: Record<string, number>;
  offerScenes: Record<string, number>;
  offerFoes: Record<string, number>;
  errors: number;
}

async function runSoakMap(): Promise<number> {
  const args = parseSoakMapArgs(process.argv.slice(2));
  const map = getMap(args.mapId)!;
  const profile = inspectMapMonsters(map.def);

  if (profile.isEmpty) {
    console.log(
      `[soak:map] Bản đồ '${profile.mapId}' (${profile.mapName}) hiện chưa khai quái (monsterCap rỗng, 0 quái) -> bỏ qua dựng server, thoát 0.`,
    );
    return 0;
  }

  const port = args.port > 0 ? args.port : await freePort();
  const token = crypto.randomBytes(16).toString("hex");
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tg-soak-map-"));
  const playersDir = path.join(dataDir, "players");
  const roles = allocateSoakMapRoles(args.bots, args.ambush);
  const huntCount = roles.filter((r) => r === "hunt").length;
  const ambushCount = roles.filter((r) => r === "ambush").length;
  const botKit = buildBotKit(profile.recommendedRealm, profile.recommendedTier);
  const patrolPoints = buildPatrolPoints(map);
  const normalSet = new Set(profile.normalKinds);
  const evadeDist = ambushEvadeDist(profile.expectedCap);

  console.log(
    `=== SOAK:MAP ${profile.mapName} (${profile.mapId}) | ${args.secs}s | ${args.bots} bot (${huntCount} hunt + ${ambushCount} ambush, ${realmLabel(profile.recommendedRealm, profile.recommendedTier)}) | ambush=${args.ambush ? "on" : "off"} | port=${port} ===`,
  );

  const serverErrors: string[] = [];
  const serverWarns: string[] = [];
  let serverReady = false;

  const child: ChildProcess = spawn(process.execPath, [tsxCli, "src/index.ts"], {
    cwd: serverDir,
    env: {
      ...process.env,
      PORT: String(port),
      DATA_DIR: playersDir,
      AMBUSH: args.ambush ? "on" : "off",
      AMBUSH_BOTS: args.ambush ? "on" : "off",
      BOSS_MOVES: "on",
      SECTS: "on",
      METRICS_TOKEN: token,
      ORIGIN_CHECK: "off",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  const handleServerChunk = (chunk: Buffer) => {
    for (const raw of chunk.toString("utf8").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line) continue;
      const cls = classifyServerLogLine(line, serverReady);
      if (cls === "error") serverErrors.push(line);
      else if (cls === "monitorAlert" || cls === "startupWarning") serverWarns.push(line);
    }
  };
  child.stdout?.on("data", handleServerChunk);
  child.stderr?.on("data", handleServerChunk);

  const bots: BotState[] = [];
  let botTimer: NodeJS.Timeout | null = null;
  let metricsTimer: NodeJS.Timeout | null = null;
  let stopped = false;

  const stopAll = async () => {
    if (stopped) return;
    stopped = true;
    if (botTimer) clearInterval(botTimer);
    if (metricsTimer) clearInterval(metricsTimer);
    for (const b of bots) {
      try {
        await b.room?.leave(true);
      } catch {
        // bỏ qua lỗi đóng kết nối
      }
    }
    if (child.exitCode === null && !child.killed) {
      child.kill("SIGTERM");
      const dead = await Promise.race([
        new Promise<boolean>((r) => child.once("exit", () => r(true))),
        sleep(3000).then(() => false),
      ]);
      if (!dead && child.exitCode === null) {
        child.kill("SIGKILL");
        await sleep(300);
      }
    }
  };

  const onSig = async (code: number) => {
    await stopAll();
    if (existsSync(dataDir)) rmSync(dataDir, { recursive: true, force: true });
    process.exit(code);
  };
  process.on("SIGINT", () => void onSig(130));
  process.on("SIGTERM", () => void onSig(143));

  try {
    const httpBase = `http://127.0.0.1:${port}`;
    const wsUrl = `ws://127.0.0.1:${port}`;
    let up = false;
    for (let i = 0; i < 60; i++) {
      try {
        const h = await fetchJson(`${httpBase}/health`);
        if (h.ok === true) {
          up = true;
          break;
        }
      } catch {
        // chờ server lên
      }
      await sleep(250);
    }
    if (!up) throw new Error("Server tạm không lên sau 15 giây.");
    serverReady = true;

    const seenKinds = new Set<string>();
    const killedByKind: Record<string, number> = {};
    const countedDeadIds = new Set<string>();
    const recordKill = (id: string, kind: string) => {
      if (!kind || countedDeadIds.has(id)) return;
      countedDeadIds.add(id);
      killedByKind[kind] = (killedByKind[kind] ?? 0) + 1;
    };

    const bindRoom = (b: BotState, room: Room, mapId: string) => {
      b.room = room;
      b.caster.room = room;
      b.mapId = mapId;
      b.inArena = isArenaMap(mapId);
      b.tracked.clear();
      if (b.inArena) b.arenaEntries++;

      const ws = (room.connection as unknown as { transport?: { ws?: EventTarget } })?.transport
        ?.ws;
      if (ws && typeof ws.addEventListener === "function") {
        ws.addEventListener("message", (ev: Event) => {
          const d = (ev as MessageEvent).data;
          if (typeof d === "string") b.bytesIn += Buffer.byteLength(d);
          else if (d instanceof ArrayBuffer) b.bytesIn += d.byteLength;
          else if (ArrayBuffer.isView(d)) b.bytesIn += d.byteLength;
        });
      }

      room.onMessage("skills", (m) => applySkillsMsg(b.caster, m));
      room.onMessage("inv", (m: InvMsg) => {
        if (m && Array.isArray(m.slots)) b.inv = m.slots;
      });
      for (const quiet of [
        "wallet",
        "sys",
        "fx",
        "dmg",
        "quests",
        "party",
        "sect",
        "social",
        "soul",
        "wardrobe",
        "worldBoss",
        "toast",
        "chat",
        "reborn",
        "finalChoiceState",
        "status",
        AMBUSH_MSG.state,
      ]) {
        room.onMessage(quiet, () => {});
      }
      room.onMessage("limbo", () => {
        b.rebornCount++;
        setTimeout(() => {
          try {
            b.room.send("rebirth", {});
          } catch {
            // bỏ qua
          }
        }, 400);
      });

      room.onMessage(AMBUSH_MSG.offer, (msg: AmbushOfferMsg) => {
        b.offers++;
        b.offerScenes[msg.scene] = (b.offerScenes[msg.scene] ?? 0) + 1;
        const foeKey = `${msg.foe.name} (${msg.foe.tier})`;
        b.offerFoes[foeKey] = (b.offerFoes[foeKey] ?? 0) + 1;
        room.send(AMBUSH_MSG.seen, { id: msg.id } satisfies AmbushSeenMsg);
        const idx = b.offers + b.index;
        const choice: AmbushChoice =
          idx % 7 === 0 ? "flee_coin" : idx % 7 === 1 ? "flee_exp" : "fight";
        b.choices[choice] = (b.choices[choice] ?? 0) + 1;
        setTimeout(() => {
          try {
            b.room.send(AMBUSH_MSG.choose, { id: msg.id, choice } satisfies AmbushChooseMsg);
          } catch {
            // bỏ qua
          }
        }, AMBUSH_ARM_MS + 180);
      });

      room.onMessage(AMBUSH_MSG.end, (msg: AmbushEndMsg) => {
        b.results[msg.result] = (b.results[msg.result] ?? 0) + 1;
        if (msg.died) b.diedInArena++;
      });

      room.onMessage("travelTo", async (msg: TravelToMsg) => {
        if (b.travelling) return;
        b.travelling = true;
        try {
          try {
            await room.leave(true);
          } catch {
            // bỏ qua
          }
          const c = new Client(wsUrl);
          const opts = { name: b.name, secret: b.secret, v: PROTOCOL_VERSION };
          const nextRoom = msg.roomId
            ? await c.joinById(msg.roomId, opts)
            : await c.joinOrCreate(roomNameOf(msg.mapId), opts);
          bindRoom(b, nextRoom, msg.mapId);
        } catch (err) {
          b.errors++;
          console.error(`[${b.name}] lỗi travelTo ${msg.mapId}:`, err);
        } finally {
          b.travelling = false;
        }
      });

      room.onError((code, msg) => {
        b.errors++;
        console.error(`[${b.name}] room error ${code}: ${msg}`);
      });
    };

    // Gieo và kết nối <= 10 bot; chụp số quái ban đầu ngay sau khi bot đầu tiên mở phòng
    let actualInitialMonsters = 0;
    for (let i = 0; i < args.bots; i++) {
      const role = roles[i]!;
      const name = `Bot ${String(i + 1).padStart(3, "0")}`;
      const secret = `bot_secret_soak_map_${String(i + 1).padStart(3, "0")}_loadtest`;
      const startPt =
        role === "hunt" && patrolPoints.length > 0
          ? patrolPoints[
              (i * Math.max(1, Math.floor(patrolPoints.length / Math.max(1, huntCount)))) %
                patrolPoints.length
            ]!
          : { x: map.townPx.x, y: Math.max(128, map.townPx.y - map.townPx.r - 160) };
      let sx = startPt.x;
      let sy = startPt.y;
      if (map.circleBlocked(sx, sy, PLAYER_RADIUS) || map.inSafe(sx, sy)) {
        const fallback = patrolPoints[i % Math.max(1, patrolPoints.length)];
        if (fallback) {
          sx = fallback.x;
          sy = fallback.y;
        }
      }

      const initialInv = seedMapBotSave(
        playersDir,
        name,
        secret,
        profile.mapId,
        sx,
        sy,
        profile.recommendedRealm,
        profile.recommendedTier,
        botKit.book,
        profile.hpPotionId,
        profile.mpPotionId,
      );
      const client = new Client(wsUrl);
      const room = await client.joinOrCreate(roomNameOf(profile.mapId), {
        name,
        secret,
        v: PROTOCOL_VERSION,
      });
      const b: BotState = {
        index: i + 1,
        name,
        secret,
        role,
        room,
        mapId: profile.mapId,
        inArena: false,
        travelling: false,
        retreating: false,
        inv: initialInv,
        patrolIdx: i % Math.max(1, patrolPoints.length),
        wanderAngle: (i / Math.max(1, args.bots)) * Math.PI * 2,
        nextTurnAt: 0,
        nextSlashAt: 0,
        nextSwordAt: 0,
        nextHealAt: 0,
        nextMpAt: 0,
        caster: { room, ...emptySkillCaster(true) },
        tracked: new Map(),
        bytesIn: 0,
        attacks: 0,
        casts: 0,
        pickups: 0,
        rebornCount: 0,
        offers: 0,
        arenaEntries: 0,
        diedInArena: 0,
        choices: {},
        results: {},
        offerScenes: {},
        offerFoes: {},
        errors: 0,
      };
      bindRoom(b, room, profile.mapId);
      bots.push(b);

      if (i === 0) {
        await sleep(500);
        const initM = (await fetchJson(`${httpBase}/metrics?format=json`, token)) as {
          rooms?: Array<{ map: string; monsters: number }>;
        };
        const r = (initM.rooms ?? []).find((x) => x.map === profile.mapId);
        actualInitialMonsters = r?.monsters ?? 0;
        console.log(
          `[INIT] Phòng world_${profile.mapId}: monsters=${actualInitialMonsters} (monsterCap=${profile.expectedTotal})`,
        );
      }
    }

    // Lấy mẫu vận hành định kỳ
    let minMonstersSeen = actualInitialMonsters;
    let maxMonstersSeen = actualInitialMonsters;
    let maxArenaRoomsSimultaneous = 0;
    const samples: Array<{
      t: number;
      rssMb: number;
      loopLagP99Ms: number;
      tickP95: number;
      tickMax: number;
      overrun: number;
      monsters: number;
      writesFailed: number;
    }> = [];

    const takeSample = async (elapsedSec: number) => {
      try {
        const m = (await fetchJson(`${httpBase}/metrics?format=json`, token)) as {
          process?: { rssBytes?: number; loopLagP99Ms?: number };
          writes?: { failed?: number };
          rooms?: Array<{
            map: string;
            monsters: number;
            tick?: { p95?: number; max?: number; overrun?: number };
          }>;
        };
        const roomM = (m.rooms ?? []).find((x) => x.map === profile.mapId);
        const arenas = (m.rooms ?? []).filter((x) => isArenaMap(x.map));
        if (arenas.length > maxArenaRoomsSimultaneous) maxArenaRoomsSimultaneous = arenas.length;
        const mon = roomM?.monsters ?? 0;
        if (mon > 0 && (minMonstersSeen === 0 || mon < minMonstersSeen)) minMonstersSeen = mon;
        if (mon > maxMonstersSeen) maxMonstersSeen = mon;
        const rssMb =
          readServerRssMb(child.pid ?? 0) ?? Math.round((m.process?.rssBytes ?? 0) / 1048576);
        const s = {
          t: elapsedSec,
          rssMb: Number(rssMb.toFixed(1)),
          loopLagP99Ms: Number((m.process?.loopLagP99Ms ?? 0).toFixed(2)),
          tickP95: Number((roomM?.tick?.p95 ?? 0).toFixed(2)),
          tickMax: Number((roomM?.tick?.max ?? 0).toFixed(2)),
          overrun: roomM?.tick?.overrun ?? 0,
          monsters: mon,
          writesFailed: m.writes?.failed ?? 0,
        };
        samples.push(s);
        const killedNormal = profile.normalKinds.filter((k) => (killedByKind[k] ?? 0) >= 1).length;
        const onMap = bots.filter((x) => x.mapId === profile.mapId || x.inArena).length;
        const offersSoFar = bots.reduce((acc, x) => acc + x.offers, 0);
        const ambushSuffix = args.ambush ? ` offers=${offersSoFar}` : "";
        console.log(
          `[t=${String(elapsedSec).padStart(3)}s] RSS=${s.rssMb}MB tickP95=${s.tickP95}ms overrun=${s.overrun} mon=${s.monsters} onMap=${onMap}/${args.bots} killedNormal=${killedNormal}/${profile.normalKinds.length}${ambushSuffix} wFail=${s.writesFailed}`,
        );
      } catch (err) {
        console.warn("[soak:map] Lỗi đọc /metrics:", err);
      }
    };

    const startedAt = performance.now();
    await takeSample(0);
    metricsTimer = setInterval(() => {
      const el = Math.round((performance.now() - startedAt) / 1000);
      void takeSample(el);
    }, args.sampleIntervalSec * 1000);

    // Vòng điều khiển bot 10 Hz
    let seq = 1;
    botTimer = setInterval(() => {
      const now = performance.now();
      const missingNormalsExist = profile.normalKinds.some((k) => (killedByKind[k] ?? 0) < 1);

      for (const b of bots) {
        if (b.travelling || !b.room?.state) continue;
        const st = b.room.state as any;
        const me = st.players?.get(b.room.sessionId);
        if (!me) continue;

        // Cập nhật quái trong tầm nhìn & phát hiện quái bị hạ
        const presentIds = new Set<string>();
        let bestTarget: any = null;
        let bestDist = Infinity;
        let bestIsMissingNormal = false;
        let nearestAny: any = null;
        let nearestAnyDist = Infinity;

        st.monsters?.forEach((mon: any, id: string) => {
          presentIds.add(id);
          const kind = String(mon.kind ?? "");
          if (kind && b.mapId === profile.mapId) seenKinds.add(kind);
          const prev = b.tracked.get(id);
          const hp = Number(mon.hp ?? 0);
          const maxHp = Number(mon.maxHp ?? hp);
          const damaged = prev ? hp < prev.hp : hp < maxHp;
          b.tracked.set(id, {
            kind,
            hp,
            maxHp,
            x: Number(mon.x ?? 0),
            y: Number(mon.y ?? 0),
            lastDamagedAt: damaged ? now : (prev?.lastDamagedAt ?? 0),
          });
          if (hp <= 0 && b.mapId === profile.mapId) {
            recordKill(id, kind);
            return;
          }
          const d = Math.hypot(Number(mon.x) - me.x, Number(mon.y) - me.y);
          if (d < nearestAnyDist) {
            nearestAnyDist = d;
            nearestAny = mon;
          }
          if (b.inArena) {
            if (d < bestDist) {
              bestDist = d;
              bestTarget = mon;
            }
          } else if (b.role === "hunt" && b.mapId === profile.mapId) {
            // Chỉ ưu tiên quái thường trong monsterCap (tránh đứng chém trùm lâu không phủ hết loài thường)
            const isBoss = MONSTER_BY_ID[kind]?.boss === true;
            if (isBoss && missingNormalsExist) return;
            const isMissingNormal = normalSet.has(kind) && (killedByKind[kind] ?? 0) < 1;
            if (isMissingNormal && !bestIsMissingNormal) {
              bestIsMissingNormal = true;
              bestTarget = mon;
              bestDist = d;
            } else if (isMissingNormal === bestIsMissingNormal && d < bestDist) {
              bestTarget = mon;
              bestDist = d;
            }
          }
        });

        // Kiểm tra các quái vừa biến mất ngay sau khi nhận sát thương trong tầm gần -> đã bị hạ
        for (const [id, prev] of b.tracked) {
          if (presentIds.has(id)) continue;
          const distToBot = Math.hypot(prev.x - me.x, prev.y - me.y);
          if (
            b.mapId === profile.mapId &&
            distToBot < 360 &&
            (prev.hp < prev.maxHp || now - prev.lastDamagedAt < 2500)
          ) {
            recordKill(id, prev.kind);
          }
          b.tracked.delete(id);
        }

        // Uống đan hồi huyết / hồi linh theo ô còn đan trong túi (tự chuyển chồng khi cạn ô 0)
        if (me.hp > 0 && me.maxHp > 0 && me.hp / me.maxHp < 0.7 && now >= b.nextHealAt) {
          const slot = findItemSlot(b.inv, profile.hpPotionId);
          if (slot >= 0) {
            try {
              b.room.send("useItem", { slot });
              b.nextHealAt = now + 2000;
            } catch {
              // bỏ qua
            }
          }
        }
        if (me.mp >= 0 && me.maxMp > 0 && me.mp / me.maxMp < 0.3 && now >= b.nextMpAt) {
          const slot = findItemSlot(b.inv, profile.mpPotionId);
          if (slot >= 0) {
            try {
              b.room.send("useItem", { slot });
              b.nextMpAt = now + 2500;
            } catch {
              // bỏ qua
            }
          }
        }

        let dx = 0;
        let dy = 0;

        if (b.inArena) {
          if (bestTarget) {
            const angle = Math.atan2(bestTarget.y - me.y, bestTarget.x - me.x);
            if (bestDist > 38) {
              dx = Math.cos(angle);
              dy = Math.sin(angle);
            }
            if (bestDist <= SKILLS.slash.range + 15 && now >= b.nextSlashAt) {
              b.room.send("attack", { angle });
              b.attacks++;
              b.nextSlashAt = now + SKILLS.slash.cooldown + 50;
            }
            if (bestDist <= SKILLS.sword.range && now >= b.nextSwordAt) {
              b.room.send("skill", { id: "sword", angle });
              b.casts++;
              b.nextSwordAt = now + SKILLS.sword.cooldown + 80;
            }
            if (tryCastLearnedSkill(b.caster, me, bestDist, angle, now, true)) b.casts++;
          }
        } else if (b.role === "hunt") {
          // Nhặt đồ rơi gần (khớp `PickupMsg`: `{ lootId }`)
          st.loot?.forEach((l: any, id: string) => {
            if (Math.hypot(l.x - me.x, l.y - me.y) < 64) {
              try {
                b.room.send("pickup", { lootId: id });
                b.pickups++;
              } catch {
                // bỏ qua
              }
            }
          });
          // Nếu máu xuống thấp (< 45%) khi đan còn hồi -> tạm lùi tránh bị quái bậc cao vây đánh chết
          if (me.maxHp > 0 && me.hp / me.maxHp < 0.45 && nearestAny && nearestAnyDist < 180) {
            const away = Math.atan2(me.y - nearestAny.y, me.x - nearestAny.x);
            dx = Math.cos(away);
            dy = Math.sin(away);
          } else {
            // Nếu còn loài thường chưa bị hạ mà quanh đây không thấy loài thiếu nào -> tuần tra tiếp qua lưới bản đồ
            const shouldEngage =
              bestTarget !== null &&
              (bestIsMissingNormal || !missingNormalsExist || bestDist < 120);
            if (shouldEngage && bestTarget) {
              const angle = Math.atan2(bestTarget.y - me.y, bestTarget.x - me.x);
              if (bestDist > 42) {
                dx = Math.cos(angle);
                dy = Math.sin(angle);
              }
              if (bestDist <= SKILLS.slash.range + 15 && now >= b.nextSlashAt) {
                b.room.send("attack", { angle });
                b.attacks++;
                b.nextSlashAt = now + SKILLS.slash.cooldown + 50;
              }
              if (bestDist <= SKILLS.sword.range && now >= b.nextSwordAt) {
                b.room.send("skill", { id: "sword", angle });
                b.casts++;
                b.nextSwordAt = now + SKILLS.sword.cooldown + 80;
              }
              if (tryCastLearnedSkill(b.caster, me, bestDist, angle, now, true)) b.casts++;
            } else if (patrolPoints.length > 0) {
              const pt = patrolPoints[b.patrolIdx % patrolPoints.length]!;
              const distPt = Math.hypot(pt.x - me.x, pt.y - me.y);
              if (distPt < 96 || now >= b.nextTurnAt) {
                b.patrolIdx = (b.patrolIdx + 1) % patrolPoints.length;
                b.nextTurnAt = now + 9000;
              }
              const nextPt = patrolPoints[b.patrolIdx % patrolPoints.length]!;
              const angle = Math.atan2(nextPt.y - me.y, nextPt.x - me.x);
              dx = Math.cos(angle);
              dy = Math.sin(angle);
            }
          }
        } else {
          // Vai ambush: đi hoang liên tục ngoài khu an toàn, né quái ngoài tầm aggro tối đa của bản đồ,
          // và rút về khu an toàn cắt aggro / hồi máu khi hp < 70% (tránh bị rượt chết đầu thai sang Lạc Hà).
          const town = map.townPx;
          const distTown = Math.hypot(me.x - town.x, me.y - town.y);
          b.retreating = nextAmbushRetreatState(b.retreating, me.hp, me.maxHp);
          if (b.retreating) {
            if (distTown > town.r * 0.5) {
              const toTown = Math.atan2(town.y - me.y, town.x - me.x);
              dx = Math.cos(toTown);
              dy = Math.sin(toTown);
            }
          } else {
            if (nearestAny && nearestAnyDist < evadeDist) {
              b.wanderAngle = Math.atan2(me.y - nearestAny.y, me.x - nearestAny.x);
              b.nextTurnAt = now + 1000;
            } else if (now >= b.nextTurnAt) {
              b.wanderAngle += (Math.random() - 0.5) * 1.1;
              b.nextTurnAt = now + 1400 + Math.random() * 1400;
            }
            if (distTown < town.r + 180) {
              b.wanderAngle = Math.atan2(me.y - town.y, me.x - town.x);
            } else if (
              distTown > town.r + 1800 ||
              me.x < 160 ||
              me.x > map.worldW - 160 ||
              me.y < 160 ||
              me.y > map.worldH - 160
            ) {
              b.wanderAngle = Math.atan2(town.y - 360 - me.y, town.x - me.x);
            }
            dx = Math.cos(b.wanderAngle);
            dy = Math.sin(b.wanderAngle);
          }
        }

        try {
          b.room.send("input", { seq: seq++, dx, dy });
        } catch {
          // bỏ qua
        }
      }
    }, 100);

    await sleep(args.secs * 1000);
    await takeSample(args.secs);

    const endMetrics = (await fetchJson(`${httpBase}/metrics?format=json`, token)) as {
      rooms?: Array<{ map: string }>;
    };
    const activeArenasAtEnd = (endMetrics.rooms ?? []).filter((r) => isArenaMap(r.map)).length;

    await stopAll();

    const audit = auditSavesDirectory(playersDir);

    const choices: Record<string, number> = {};
    const results: Record<string, number> = {};
    const offerScenes: Record<string, number> = {};
    const offerFoes: Record<string, number> = {};
    let totalOffers = 0;
    let totalArenaEntries = 0;
    let totalDiedInArena = 0;
    let totalBytes = 0;
    let totalAttacks = 0;
    let totalCasts = 0;
    let totalPickups = 0;
    let totalReborn = 0;
    let totalBotErrors = 0;

    for (const b of bots) {
      totalOffers += b.offers;
      totalArenaEntries += b.arenaEntries;
      totalDiedInArena += b.diedInArena;
      totalBytes += b.bytesIn;
      totalAttacks += b.attacks;
      totalCasts += b.casts;
      totalPickups += b.pickups;
      totalReborn += b.rebornCount;
      totalBotErrors += b.errors;
      for (const [k, v] of Object.entries(b.choices)) choices[k] = (choices[k] ?? 0) + v;
      for (const [k, v] of Object.entries(b.results)) results[k] = (results[k] ?? 0) + v;
      for (const [k, v] of Object.entries(b.offerScenes))
        offerScenes[k] = (offerScenes[k] ?? 0) + v;
      for (const [k, v] of Object.entries(b.offerFoes)) offerFoes[k] = (offerFoes[k] ?? 0) + v;
    }

    const tickSummary = summarizeTickSamples(samples);
    const metricsInput: SoakMapMetricsInput = {
      mapId: profile.mapId,
      mapName: profile.mapName,
      commit: currentCommit(),
      dateStr: todayLabel(),
      durationSec: args.secs,
      bots: args.bots,
      huntBots: huntCount,
      ambushBots: ambushCount,
      realmLabel: realmLabel(profile.recommendedRealm, profile.recommendedTier),
      expectedCap: profile.expectedCap,
      actualInitialMonsters,
      minMonstersSeen,
      maxMonstersSeen,
      killedByKind,
      seenKinds,
      totalAttacks,
      totalCasts,
      totalPickups,
      rebornCount: totalReborn,
      avgKbPerSecPerBot: Number((totalBytes / 1024 / args.secs / args.bots).toFixed(2)),
      rssStartMb: samples[0]?.rssMb ?? 0,
      rssEndMb: samples[samples.length - 1]?.rssMb ?? 0,
      rssMaxMb: Math.max(...samples.map((s) => s.rssMb), 0),
      maxTickP95Ms: tickSummary.steadyMaxTickP95Ms ?? Math.max(...samples.map((s) => s.tickP95), 0),
      maxTickMs: tickSummary.steadyMaxTickMs ?? Math.max(...samples.map((s) => s.tickMax), 0),
      tickSamples: samples,
      totalOverruns: samples[samples.length - 1]?.overrun ?? 0,
      maxLoopLagP99Ms: Math.max(...samples.map((s) => s.loopLagP99Ms), 0),
      writesFailed: samples[samples.length - 1]?.writesFailed ?? 0,
      serverErrors,
      serverWarns,
      totalBotErrors,
      audit,
      ambush: {
        enabled: args.ambush,
        offers: totalOffers,
        arenaEntries: totalArenaEntries,
        diedInArena: totalDiedInArena,
        maxArenaRoomsSimultaneous,
        activeArenasAtEnd,
        choices,
        results,
        offerScenes,
        offerFoes,
      },
    };

    const evaluation = evaluateSoakMap(metricsInput);
    const md = formatSoakMapMarkdown(metricsInput, evaluation);
    console.log("\n" + md + "\n");

    if (args.outJsonPath) {
      writeFileSync(
        args.outJsonPath,
        JSON.stringify(
          {
            ...metricsInput,
            seenKinds: [...metricsInput.seenKinds].sort(),
            evaluation,
            samples,
          },
          null,
          2,
        ),
      );
    }

    return evaluation.pass ? 0 : 1;
  } finally {
    await stopAll();
    if (existsSync(dataDir)) {
      rmSync(dataDir, { recursive: true, force: true });
    }
  }
}

const isDirectCli =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectCli) {
  runSoakMap()
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error("[soak:map] LỖI:", err instanceof Error ? err.message : err);
      process.exit(2);
    });
}
