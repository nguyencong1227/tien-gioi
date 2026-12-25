// E2E THẬT bốn chiêu HÌNH MỚI của CT9 lát 2 (Băng + Phong, #1054, Dev G): server Colyseus thật + Chrome headless + client đã build, điều khiển bằng PHÍM THẬT.
// Kiểm MỖI dạng mới của đợt 2 chạy hết chu trình render + hết hạn trên Chrome thật (khác `e2e-chieu-moi.ts` — đó là lát 1, sáu chiêu GỐC):
//   1. Hàn Tiêm Phục (Băng, bẫy): `fx trap` -> vật thể bền hiện, CHƯA kích hoạt (armMs 600); quái bước vào bán kính -> máy chủ `fxEnd pop`: gỡ vật thể + hạt nổ, quái mất máu.
//   2. Hàn Thi Tỏa Mạch (Băng, vùng): `fx zone` -> vật thể bền; quái trong vòng mất máu NHIỀU lần theo nhịp; hết durationMs TỰ TẮT, KHÔNG cần `fxEnd`.
//   3. Phong Huyền Hào (Phong, hào quang): `fx aura` -> vật thể bền Bám theo người (tâm theo chỗ người đứng lúc này); quái gần chỗ MỚI trúng theo nhịp, quái chỗ cũ KHÔNG; hết hạn tự tắt.
//   4. Cuồng Phong Vũ (Phong, đạn bay): ba `fx bolt` (count 3), quái trên đường bay mất máu (xuyên pierce).
// Mọi kết quả (sát thương, nổ bẫy, hết hạn) do máy chủ quyết định; client KHÔNG mô phỏng. 0 lỗi console là điều kiện đạt. Thoát 0 khi đạt, 1 khi sai.
// Chạy: `npm run build -w client && npm run e2e:chieu-bang-phong -w server` (cần google-chrome). Mất ~1 phút.
import { execSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { DEFAULT_MAP_ID, skillOf } from "@tien-gioi/shared";
import { Tab, sleep, listenWithRetry, removeTmpDirs, killChrome } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const out = (m: string) => console.log(m);

/** Phím thật qua CDP (nhấn rồi nhả). Ô 2..5 của thanh chiêu = L U I O. */
const KEYS = {
  2: { key: "l", code: "KeyL", vk: 76 },
  3: { key: "u", code: "KeyU", vk: 85 },
  4: { key: "i", code: "KeyI", vk: 73 },
  5: { key: "o", code: "KeyO", vk: 79 },
} as const;
async function press(tab: Tab, slot: 2 | 3 | 4 | 5) {
  const k = KEYS[slot];
  const base = {
    key: k.key,
    code: k.code,
    windowsVirtualKeyCode: k.vk,
    nativeVirtualKeyCode: k.vk,
  };
  await tab.send("Input.dispatchKeyEvent", {
    ...base,
    type: "keyDown",
    text: k.key,
    unmodifiedText: k.key,
  });
  await tab.send("Input.dispatchKeyEvent", { ...base, type: "keyUp" });
}

// Bốn chiêu HÌNH MỚI của CT9 lát 2 (Băng + Phong, #1054): bẫy / vùng / hào quang / đạn bay.
const TRAP = "han_tiem_phuc";
const ZONE = "han_thi_chuong";
const AURA = "phong_huyen_hao";
const BOLT = "cuong_phong_vu";
const BIG_HP = 1_000_000;

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out(
    "=== E2E THẬT bốn chiêu HÌNH MỚI CT9 lát 2 (Băng + Phong, #1054): server thật + Chrome headless ===",
  );
  if (!existsSync(path.join(clientDist, "index.html"))) {
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  for (const id of [TRAP, ZONE, AURA, BOLT])
    if (!skillOf(id)) throw new Error(`Chiêu ${id} chưa có trong shared`);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-bangphong-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-bangphong-chrome-"));
  process.env.DATA_DIR = dataDir; // `store.ts` đọc DATA_DIR lúc nạp module: nạp SAU khi đặt
  const { defineRooms } = await import("../src/rooms/WorldRoom.js");
  const { savePlayer, hashSecret } = await import("../src/store.js");
  const { syncPublicPos } = await import("../src/systems/movement.js");
  const { applyMonsterStatus } = await import("../src/systems/status.js");

  const app = express();
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
  const httpServer = http.createServer(app);
  const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
  defineRooms(gameServer);
  try {
    PORT = await listenWithRetry(httpServer, PORT, {
      explicit: false,
      pick: () => 40000 + Math.floor(Math.random() * 2000),
    });
  } catch (err) {
    await removeTmpDirs(dataDir, chromeDir);
    throw err;
  }
  out(`- Server E2E: http://127.0.0.1:${PORT} (dữ liệu tạm ${dataDir})`);

  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  let failed: string | null = null;
  let serverDiag: () => string = () => "";
  const ok = (m: string) => out(`  ✓ ${m}`);
  const must = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(msg);
  };
  /** Chờ điều kiện ở máy chủ (cùng tiến trình) tới `ms`; hết giờ thì thôi (câu `must` sau đó báo lỗi cụ thể). */
  const waitCond = async (cond: () => boolean, ms: number) => {
    const end = Date.now() + ms;
    while (!cond() && Date.now() < end) await sleep(50);
  };
  const SECRET = "e2e_secret_bangphong_2222222";
  const QUALITY = process.env.E2E_QUALITY ?? "high";
  const NAME = "Bang Phong Moi";

  try {
    // Nguyên Anh (realm 4): mở đủ bốn ô; đã học đủ bốn chiêu hình mới ở tầng 1; gắn sẵn ô 2..5
    await savePlayer({
      name: NAME,
      secretHash: hashSecret(SECRET),
      realm: 4,
      tier: 0,
      exp: 0,
      coin: 0,
      mapId: DEFAULT_MAP_ID,
      skills: {
        learned: Object.fromEntries([TRAP, ZONE, AURA, BOLT].map((id) => [id, 1])),
        slots: [TRAP, ZONE, AURA, BOLT],
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const launched = await launchChrome({
      cdpPort: CDP,
      userDataDir: chromeDir,
      extraFlags: [
        // máy tính có chuột: headless không có chuột nên `pointer` là `none` và thanh chiêu L U I O (chỉ hiện ở `(pointer: fine)`) bị ẩn
        "--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2",
      ],
      log: out,
    });
    chrome = launched.chrome;
    tab = await Tab.open("T", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (e: string) => T.ev(e);

    // Đăng nhập bằng form thật
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_newbie_guide_dismissed", "1"); localStorage.setItem("tg_quality", ${JSON.stringify(QUALITY)}); localStorage.setItem("tien-gioi:name", ${JSON.stringify(NAME)}); localStorage.setItem("tien-gioi:secret", ${JSON.stringify(SECRET)});`,
    });
    await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1` });
    await T.waitFor(
      `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
      "form đăng nhập",
    );
    await ev(
      `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(NAME)}; document.getElementById('login-form').requestSubmit(); 1`,
    );
    await T.waitFor(
      `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!window.__fx`,
      "vào game thành công",
      20000,
    );

    const roomId = (await ev(`window.__scene.room.roomId`)) as string;
    const world = (matchMaker.getLocalRoomById(roomId) as any)
      .world as import("../src/world.js").World;
    must(!!world, "lấy được World của phòng thật qua matchMaker");
    const sid = (await ev(`window.__scene.room.sessionId`)) as string;
    const me = world.state.players.get(sid)!;
    must(me.realm === 4, `nhân vật ở Nguyên Anh (realm ${me.realm})`);

    // Linh Thố (quái hiền): chọn con ở chỗ THOÁNG NHẤT theo hướng bắn (đạn bay không đâm tường), làm bao cát + choáng dài để đứng yên.
    const clearLen = (x: number, y: number, ang: number, max: number) => {
      let l = 0;
      for (; l < max; l += 20)
        if (world.map.circleBlocked(x + Math.cos(ang) * l, y + Math.sin(ang) * l, 12)) break;
      return l;
    };
    let monId = "";
    let monXY = { x: 0, y: 0 };
    let bestScore = -1;
    world.state.monsters.forEach((m, id) => {
      if (m.kind !== "tho") return;
      const sx = m.x - 90;
      if (world.map.inTown(sx, m.y) || world.map.circleBlocked(sx, m.y, 20)) return;
      const lens = [0].map((ang) => clearLen(sx, m.y, ang, 420));
      const score = lens[0]! >= 200 ? lens[0]! : -1;
      if (score > bestScore) {
        bestScore = score;
        monId = id;
        monXY = { x: m.x, y: m.y };
      }
    });
    must(bestScore > 0, "có Linh Thố ở chỗ thoáng theo hướng bắn (>= 200 px thông thoáng)");
    must(monId !== "", "có Linh Thố ở chỗ thoáng trong phòng");
    const mon = world.state.monsters.get(monId)!;
    // Các quái KHÁC cất vào góc xa bản đồ (ngủ vì không ai ở gần): tránh quái lạ bước vào bán kính bẫy / vùng giữa chừng.
    const stashOthers = () =>
      world.state.monsters.forEach((m, id) => {
        if (id === monId) return;
        m.x = world.map.worldW - 150;
        m.y = world.map.worldH - 150;
      });
    stashOthers();
    const stand = { x: monXY.x - 90, y: monXY.y };
    const place = async (x: number, y: number) => {
      me.x = x;
      me.y = y;
      syncPublicPos(me);
      await ev(
        `(() => { const s = window.__scene; s.predX = ${x}; s.predY = ${y}; s.facing = 0; return 1; })()`,
      );
    };
    const putMon = (x: number, y: number) => {
      mon.x = x;
      mon.y = y;
    };
    /** Đưa người về chỗ đứng, quái về trước mặt 90 px, đầy máu + đầy linh lực (mỗi ca đo từ đầu) */
    const reset = async () => {
      stashOthers();
      await place(stand.x, stand.y);
      putMon(monXY.x, monXY.y);
      mon.hp = BIG_HP;
      // bao cát CHOÁNG dài: quái bị đánh sẽ trả đòn / lao, trúng người thì HUỶ chiêu; choáng thì đứng yên và không đánh
      applyMonsterStatus(world, monId, { status: "stun", ms: 30_000, ratio: 0, chance: 1 }, 0, "");
      me.mp = me.maxMp;
      me.hp = me.maxHp;
      await ev(`(() => {
        const s = window.__scene;
        s.cursorPos = null;
        s.facing = 0;
        return 1;
      })()`);
      await sleep(250);
    };
    serverDiag = () => {
      const near: string[] = [];
      world.state.monsters.forEach((m, id) => {
        const d = Math.hypot(m.x - me.x, m.y - me.y);
        if (d < 700) near.push(`${m.kind}@${Math.round(d)}${id === monId ? "*" : ""} hp ${m.hp}`);
      });
      return `người: hp ${me.hp}/${me.maxHp} mp ${me.mp} dead ${me.dead}; quái gần: ${near.join("; ")}`;
    };
    await place(stand.x, stand.y);
    await T.waitFor(
      `!!window.__scene.monsterPips(${JSON.stringify(monId)})`,
      "client thấy Linh Thố (vùng nhìn đã cập nhật)",
      15000,
    );
    // Ghi lại MỌI tin `fx` thật client nhận (bọc `onFx`) kèm số điểm hạt + snapshot vật thể bền NGAY lúc nhận
    await ev(`(() => {
      const sc = window.__scene; window.__fxLog = []; window.__pts = [];
      const origPts = sc.playFxPoints.bind(sc);
      sc.playFxPoints = (pts) => { window.__pts.push(Array.isArray(pts) ? pts.length : -1); return origPts(pts); };
      const orig = sc.onFx.bind(sc);
      sc.onFx = (m) => {
        const before = window.__pts.length;
        const r = orig(m);
        window.__fxLog.push({ kind: m?.kind, skill: m?.skill, id: m?.id, why: m?.why, x: m?.x, y: m?.y, r: m?.r, ms: m?.ms,
          drawn: window.__pts.slice(before).reduce((a, b) => a + b, 0),
          persist: sc.persists.snapshot(sc.time.now) });
        return r;
      };
      return 1;
    })()`);
    const fxLog = async (kind: string, skill?: string) =>
      (await ev(
        `JSON.stringify(window.__fxLog.filter((e) => e.kind === ${JSON.stringify(kind)}${skill ? ` && e.skill === ${JSON.stringify(skill)}` : ""}))`,
      ).then((v) => JSON.parse(v as string))) as Array<{
        kind: string;
        skill?: string;
        id?: number;
        why?: string;
        x?: number;
        y?: number;
        r?: number;
        ms?: number;
        drawn: number;
        persist: Array<{
          id: number;
          kind: string;
          mine: boolean;
          armed: boolean;
          x: number;
          y: number;
        }>;
      }>;
    const waitLog = (
      kind: string,
      skill: string | undefined,
      count: number,
      why: string,
      ms = 6000,
    ) =>
      T.waitFor(
        skill === undefined
          ? `window.__fxLog.filter((e) => e.kind === ${JSON.stringify(kind)}).length >= ${count}`
          : `window.__fxLog.filter((e) => e.kind === ${JSON.stringify(kind)} && e.skill === ${JSON.stringify(skill)}).length >= ${count}`,
        why,
        ms,
      );
    const persistsNow = async () =>
      (await ev(`JSON.stringify(window.__scene.persists.snapshot(window.__scene.time.now))`).then(
        (v) => JSON.parse(v as string),
      )) as Array<{
        id: number;
        kind: string;
        mine: boolean;
        armed: boolean;
        ending: string | null;
      }>;
    const hpDrop = () => BIG_HP - (mon.hp as number);
    /** Chờ ô `slot` sẵn sàng VÀ client đã thấy đủ linh lực (state của chủ tới sau một nhịp), rồi bấm phím thật */
    const cast = async (slot: 2 | 3 | 4 | 5) => {
      await T.waitFor(
        `(document.getElementById('sk-slot${slot}')?.getAttribute('aria-label') ?? '').includes('sẵn sàng') && window.__scene.me().mp >= window.__scene.me().maxMp * 0.95 && window.__scene.me().hp > 0`,
        `ô ${slot} sẵn sàng và đủ linh lực`,
        9000,
      );
      await press(T, slot);
    };
    const barReady = (slot: number, skillId: string, why: string) =>
      T.waitFor(
        `(document.getElementById('sk-slot${slot}')?.getAttribute('aria-label') ?? '').includes(${JSON.stringify(skillOf(skillId)!.name)})`,
        why,
      );
    for (const [slot, id] of [
      [2, TRAP],
      [3, ZONE],
      [4, AURA],
      [5, BOLT],
    ] as const)
      await barReady(slot, id, `thanh chiêu ô ${slot} có ${skillOf(id)!.name}`);
    const bar = (await ev(
      `JSON.stringify([2, 3, 4, 5].map((n) => { const b = document.getElementById('sk-slot' + n).getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height), b.right <= innerWidth && b.bottom <= innerHeight && b.width > 0]; }))`,
    ).then((v) => JSON.parse(v as string))) as Array<[number, number, boolean]>;
    must(
      bar.every(([w, h, inside]) => inside && w >= 44 && h >= 44),
      `thanh chiêu hiện đủ bốn ô >= 44 px (${JSON.stringify(bar)})`,
    );
    ok("vào game bằng form thật; bốn chiêu hình mới gắn đúng ô 2..5");

    // ---------- 1. BẪY (Hàn Tiêm Phục) ----------
    await reset();
    putMon(stand.x + 350, stand.y); // quái ĐỨNG XA (vượt bán kính bẫy): đang trong tầm thì bẫy nổ ngay khi kích hoạt, không thấy giai đoạn "chưa kích hoạt"
    await cast(2);
    await waitLog("trap", TRAP, 1, "client nhận `fx trap` của Hàn Tiêm Phục");
    const trap = (await fxLog("trap", TRAP))[0]!;
    const trapPersist = trap.persist[0];
    must(
      trap.persist.length === 1 && trapPersist?.kind === "trap" && trapPersist?.mine,
      `lớp vật thể bền giữ MỘT bẫy của mình ngay khi nhận tin (${JSON.stringify(trap.persist)})`,
    );
    must(trapPersist!.armed === false, "bẫy mới đặt CHƯA kích hoạt (armMs 600 ms)");
    // Chờ THEO ĐIỀU KIỆN (không sleep cố định — chờ cố định làm đỏ nightly #2822): poll tới khi vật thể bẫy `armed`
    await T.waitFor(
      `window.__scene.persists.snapshot(window.__scene.time.now).some((p) => p.kind === "trap" && p.mine && p.armed === true)`,
      "qua armMs thì bẫy KÍCH HOẠT (armed)",
      6000,
    );
    const armed = (await persistsNow())[0];
    must(
      !!armed && armed.armed === true,
      `qua armMs thì bẫy KÍCH HOẠT: ${JSON.stringify(await persistsNow())}`,
    );
    putMon(trapPersist!.x, trapPersist!.y); // quái bước vào bán kính bẫy: máy chủ quét theo nhịp rồi nổ
    await waitLog("fxEnd", undefined, 1, "máy chủ gửi `fxEnd` khi quái chạm bẫy", 6000);
    const pop = (await fxLog("fxEnd"))[0]!;
    must(
      pop.why === "pop" && pop.id === trap.id,
      `bẫy NỔ (why=${pop.why}, id ${pop.id} khớp ${trap.id})`,
    );
    await T.waitFor(`window.__scene.persists.stats().alive === 0`, "vật thể bẫy được gỡ");
    must(pop.drawn >= 1, `bẫy nổ: CHÍNH tin fxEnd vẽ vòng nổ + bụi (${pop.drawn} điểm hạt)`);
    must(hpDrop() > 0, `quái mất máu vì bẫy (-${hpDrop()})`);
    ok(
      `bẫy: hiện chưa kích hoạt -> kích hoạt sau armMs -> quái chạm NỔ (fxEnd pop), gỡ vật thể, quái -${hpDrop()} máu`,
    );

    // ---------- 2. VÙNG (Hàn Thi Tỏa Mạch) ----------
    await reset();
    await cast(3);
    await waitLog("zone", ZONE, 1, "client nhận `fx zone` của Hàn Thi Tỏa Mạch");
    const zoneLog = await fxLog("zone", ZONE);
    const zone = zoneLog[0]!;
    must(
      zone.persist.some((p) => p.kind === "zone" && p.mine),
      "lớp vật thể bền giữ vùng của mình",
    );
    const zoneFxEndBefore = (await ev(
      `window.__fxLog.filter((e) => e.kind === "fxEnd").length`,
    )) as number; // đếm fxEnd CHỈ sinh ra SAU lúc vùng nhận (bỏ fxEnd "pop" còn sót từ ca bẫy trước)
    putMon(zone.x!, zone.y!);
    await waitCond(() => hpDrop() > 0, 4000);
    const z1 = hpDrop();
    await waitCond(() => hpDrop() > z1, 3000);
    const z2 = hpDrop();
    must(z1 > 0 && z2 > z1, `quái trong vòng mất máu NHIỀU lần theo nhịp (${z1} -> ${z2})`);
    await T.waitFor(
      `window.__scene.persists.stats().alive === 0`,
      "vùng TỰ TẮT khi hết durationMs",
      7000,
    );
    must(
      (await ev(`window.__fxLog.filter((e) => e.kind === "fxEnd").length`)) === zoneFxEndBefore,
      "hết hạn TỰ NHIÊN: KHÔNG có `fxEnd` mới sinh ra (vùng tự tắt theo ms)",
    );
    ok(`vùng: quái mất máu theo nhịp (${z1} -> ${z2}); hết hạn TỰ TẮT, không cần fxEnd`);

    // ---------- 3. HÀO QUANG (Phong Huyền Hào) ----------
    await reset();
    await cast(4);
    await waitLog("aura", AURA, 1, "client nhận `fx aura` của Phong Huyền Hào");
    const aura = (await fxLog("aura", AURA))[0]!;
    must(
      aura.persist.some((p) => p.kind === "aura" && p.mine),
      "lớp vật thể bền giữ hào quang của mình",
    );
    // Người đi chỗ khác TRƯỚC nhịp đầu: hào quang bám theo -> tâm theo chỗ MỚI.
    const newX = stand.x + 260;
    me.x = newX;
    me.y = stand.y;
    syncPublicPos(me);
    await ev(
      `(() => { const s = window.__scene; s.predX = ${newX}; s.predY = ${stand.y}; s.facing = 0; return 1; })()`,
    );
    const auraFxEndBefore = (await ev(
      `window.__fxLog.filter((e) => e.kind === "fxEnd").length`,
    )) as number; // đếm fxEnd CHỈ sinh ra SAU lúc hào quang nhận (bỏ fxEnd "pop" còn sót từ ca bẫy trước)
    putMon(newX + 25, stand.y); // quái gần chỗ MỚI (trong bán kính 50)
    await waitCond(() => hpDrop() > 0, 5000);
    must(hpDrop() > 0, "hào quang bám theo người MỚI: quái gần chỗ mới mất máu");
    await T.waitFor(
      `window.__scene.persists.stats().alive === 0`,
      "hào quang TỰ TẮT khi hết durationMs",
      8000,
    );
    must(
      (await ev(`window.__fxLog.filter((e) => e.kind === "fxEnd").length`)) === auraFxEndBefore,
      "hết hạn TỰ NHIÊN: KHÔNG có `fxEnd` mới sinh ra (hào quang tự tắt theo ms)",
    );
    ok(`hào quang: bám theo người, quái gần chỗ mới mất máu (-${hpDrop()}); hết hạn TỰ TẮT`);

    // ---------- 4. ĐẠN BAY (Cuồng Phong Vũ) ----------
    // Đạn bay dùng tin `pbolt` (như Phi Kiếm Tam Liên lát 1): lớp PBoltLayer đếm `spawned`.
    const BOLT_FX = "pbolt";
    await reset();
    await cast(5);
    await waitLog(BOLT_FX, BOLT, 3, "client nhận ba `fx pbolt` của Cuồng Phong Vũ");
    const bolts = await fxLog(BOLT_FX, BOLT);
    must(bolts.length === 3, `ba viên đạn (pbolt): nhận được ${bolts.length}`);
    putMon(stand.x + 160, stand.y); // quái trước mặt, trong tầm đạn (360) + đã kiểm thoáng
    const t4 = Date.now();
    while (hpDrop() === 0 && Date.now() - t4 < 3000) await sleep(100);
    must(hpDrop() > 0, `quái trúng đạn (mất máu -${hpDrop()})`);
    ok(`đạn bay: ba viên (fx bolt), quái trên đường bay -${hpDrop()} máu`);

    must(T.errors.length === 0, `lỗi console: ${JSON.stringify(T.errors)}`);
    ok("0 lỗi console / exception");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    try {
      const diag = await tab?.ev(
        `JSON.stringify({ fx: (window.__fxLog ?? []).map((e) => [e.kind, e.skill, e.id, e.why]), toasts: [...document.querySelectorAll('#toast p')].map((p) => p.textContent) })`,
      );
      console.error(`  chẩn đoán: ${diag}`);
      console.error(`  máy chủ: ${serverDiag()}`);
    } catch {
      /* tab đã đóng */
    }
    await tab?.shot("chieu-bangphong-that-bai", { onFailure: true });
  } finally {
    tab?.close();
    killChrome(chrome);
    try {
      await gameServer.gracefullyShutdown(false);
    } catch {
      /* bỏ qua */
    }
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(dataDir, chromeDir);
  }
  if (failed) process.exit(1);
  out("\n=== E2E BỐN CHIÊU HÌNH MỚI CT9 LÁT 2 ĐẠT ===");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
