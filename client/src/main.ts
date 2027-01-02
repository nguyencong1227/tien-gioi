import { isMockAmbushEnabled, mockAmbushOutcome } from "./ambush-mock-flag";
import { applyGdVariant } from "./gd-variant";
import { applyMenuMoi } from "./menu-moi-flag";
import type { Client, Room } from "colyseus.js";
import {
  DEFAULT_GENDER,
  DEFAULT_MAP_ID,
  LINH_HU_MAP_ID,
  LOOK_MSG,
  TOWER_MSG,
  TRAVEL_JOIN_TIMEOUT_MS,
  JOIN_BAD_TOKEN,
  JOIN_NEED_CHARACTER,
  NET_BEAT_MS,
  NET_RECONNECT_GRACE_S,
  NPCS,
  NPC_BY_ID,
  ITEM_BY_ID,
  QUESTS,
  SKILLS_M7,
  getMap,
  isDungeonMap,
  type TravelToMsg,
  type LimboMsg,
  type SkillsMsg,
} from "@tien-gioi/shared";
import type { WorldScene } from "./scenes/WorldScene";
import {
  loadColyseus,
  loadGameModules,
  prefetchColyseus,
  prefetchGameModulesWhenIdle,
} from "./game-modules";
import { loadUiPanels, prefetchUiPanelsWhenIdle } from "./panels-loader";
import { reloadOnceForChunkError } from "./chunk-recover";
import { ui } from "./ui";
import { setBossCardOverride } from "./boss-card";
import { setMapCardOverride } from "./map-card";
import { setNpcPortraitOverride } from "./npc-portrait";
import {
  buildMockThuMonDialog,
  dungeonFallenDeathText,
  dungeonFallenSubText,
  isMockDungeonEnabled,
  isMockDungeonFallen,
  MOCK_DUNGEON_SAMPLES,
} from "./dungeon";
import { isMockDuelEnabled, MOCK_DUEL_SAMPLES } from "./duel";
import { isMockTowerEnabled, MOCK_TOWER_SAMPLES } from "./tower";
import { isMockSectEnabled, MOCK_SECT_SAMPLES } from "./sect";
import {
  isMockSkillsEnabled,
  mockAssign,
  mockCast,
  mockRealm,
  mockSkillCount,
  mockSkillsMsg,
} from "./skill-bar";
import { MOCK_SESSION_ID, mockSpawnOf, mockStartMapId, mockSyncsState } from "./mock-map";
import { mockLookOf, mockLooksManyOn } from "./mock-looks";
import { parseMockStatus } from "./status-badges";
import { questKind } from "./quest-log";
import { captureEarlyMessages } from "./early-messages";
import { dispatchMockMessage } from "./mock-dispatch";
import { joinWithRedirect, isClientOutdatedError } from "./connection";
import { clearPendingGender, readPendingGender } from "./gender-pick";
import { clearPendingLook, readPendingLook } from "./look-pick";
import { clearToken, getToken } from "./auth";
import { initAuthUi, switchAuthView } from "./auth-ui";
import { setupPwa, canReloadSafely, isNativeApp, type PwaGameState } from "./pwa";
import { setupNativeApp, getOutdatedUiConfig, getAppUpdateUrl } from "./native-app";
import { HeartbeatController } from "./heartbeat";
import { NET_BACK_TEXT, NetSlowMonitor } from "./net-slow";
import { limitReconnectPost, runReconnect } from "./reconnect";
import { sound } from "./audio";
import { initDisplay } from "./gfx/display";
import { setupHudCung } from "./hud-cung";
import { setupPressFeedback } from "./cham-nut";
import { initSheetSwipe } from "./gfx/sheet-swipe";
import { installTouchGuards } from "./touch";
import { initUiScale } from "./ui-scale";
import { getDisplay, onDisplayChange, setRenderScale } from "./gfx/display";
import {
  browserQualityEnv,
  getQuality,
  initQuality,
  onQualityChange,
  qualityFrame,
  refreshQuality,
  setQualityActive,
} from "./gfx/quality";
import {
  attachScale,
  canvasSizeFor,
  computeRenderScale,
  fpsLimitFor,
  type GameLike,
} from "./gfx/scale";
import { mountPerfOverlay } from "./gfx/perf-overlay";
import { browserPacksEnv, initPacks, packs } from "./gfx/packs";
import { bindHdGate, createHdGate } from "./gfx/hd-gate";
import { gameCanvasEl, isReducedMotion } from "./a11y";

// Lõi hiển thị M5 (#322): đặt data-form / data-orient / data-input và --safe-*, --vw, --vh lên <html> SỚM, trước khi dựng giao diện.
applyMenuMoi(document.documentElement); // bảng menu kiểu mới (mục 151): lớp `menu-moi` luôn bật (bảng cũ đã xoá)
applyGdVariant(document.documentElement, location.search); // giao diện bản tự làm (#1830) BẬT mặc định (mục 90); `?gd=cu` gỡ lớp quay về bản cũ
initDisplay();
setupHudCung(document, location.search);
setupPressFeedback(document);
// Chặn cử chỉ mặc định của trình duyệt trên cảm ứng (phóng to hai ngón / chạm đúp, trình đơn nhấn giữ) (#327)
installTouchGuards();
initUiScale(); // nối ô Cài đặt -> Cỡ chữ với display.ts (`setUiScale`); PHẢI sau initDisplay()
initSheetSwipe(); // vuốt tiêu đề tấm để đóng (điện thoại)

// Chất lượng đồ hoạ M5 (#323): hồ sơ Thấp / Vừa / Cao, Tự động + bộ điều tốc; SAU initDisplay (cần `form`)
initQuality(browserQualityEnv(() => getDisplay().form, isReducedMotion));
// Gói tải theo nhu cầu (#516): chỉ BỔ SUNG, thiếu gói trò chơi vẫn chạy. Gói `hd:*` (ảnh 2x) chỉ nạp khi `hdPacks` (bậc "Rất cao", không tiết kiệm pin)
// đã bật liên tục >= HD_STABLE_MS (`hd-gate.ts`); `hdPacks` tắt (hạ bậc, tiết kiệm pin) thì giải phóng mọi gói `hd:*` ngay (thiết kế mục 10.3).
const hdGate = createHdGate();
bindHdGate(
  hdGate,
  getQuality().hdPacks,
  (cb) => onQualityChange((p) => cb(p.hdPacks)),
  () => packs().releaseKind("hd"),
  {
    // tab ẩn thì không đếm thời gian ổn định (như bộ điều tốc: `setQualityActive(!document.hidden)` bên dưới)
    initial: !document.hidden,
    subscribe: (cb) => {
      const onVis = (): void => cb(!document.hidden);
      document.addEventListener("visibilitychange", onVis);
      return () => document.removeEventListener("visibilitychange", onVis);
    },
  },
);
initPacks(browserPacksEnv({ isNative: isNativeApp, hdAllowed: () => hdGate.allowed() }));
document.addEventListener("visibilitychange", () => setQualityActive(!document.hidden));
if (typeof window.matchMedia === "function") {
  // Hệ điều hành đổi "giảm chuyển động" lúc đang chơi: đồng bộ lại class của `body` (`reduced-motion` / `motion-ok`; trước đây chỉ làm mới hồ sơ chất lượng nên
  // class đặt lúc khởi động kẹt lại: tải lúc OS bật rồi tắt giữa chừng thì hoạt ảnh vẫn bị ép tới khi tải lại) VÀ ô "Giảm chuyển động" ở Cài đặt (`ui.syncReducedMotion`),
  // rồi mới đọc lại hồ sơ chất lượng
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", () => {
    ui.syncReducedMotion();
    refreshQuality();
  });
}

const NAME_KEY = "tien-gioi:name";
const SECRET_KEY = "tien-gioi:secret";

function createMockDungeonRoom(
  dead = false,
  spawn = mockSpawnOf(DEFAULT_MAP_ID),
  syncState = false,
  realm = 1,
): any {
  const handlers = new Map<string, ((msg: any) => void)[]>();
  return {
    sessionId: MOCK_SESSION_ID,
    reconnectionToken: "mock-token-01",
    onMessage: (type: string, fn: (msg: any) => void) => {
      if (!handlers.has(type)) handlers.set(type, []);
      handlers.get(type)!.push(fn);
      return () => {
        const list = handlers.get(type);
        if (list) {
          const idx = list.indexOf(fn);
          if (idx !== -1) list.splice(idx, 1);
        }
      };
    },
    // Giả lập máy chủ gửi tin `type` tới handler đã đăng ký của cảnh (script kiểm ở chế độ ?debug dùng để thử đúng đường tin nhắn, không gọi thẳng hàm)
    emit: (type: string, msg: unknown) => dispatchMockMessage(handlers, type, msg),
    // Máy chủ thật gọi lại ngay khi có state: cảnh lấy vị trí người chơi làm gốc (reconcile). Mock chỉ làm vậy khi `syncState` (xem mockSyncsState)
    onStateChange: (fn: () => void) => {
      if (syncState) setTimeout(fn, 0);
    },
    onLeave: () => {},
    send: (type: string, data: any) => {
      if (import.meta.env.DEV) console.log("[mock-dungeon-send]", type, data);
    },
    leave: () => {},
    state: {
      players: (() => {
        const pMap = new Map<string, any>([
          [
            MOCK_SESSION_ID,
            {
              name: "Tô Vân Hạc",
              realm,
              tier: 8,
              hp: dead ? 0 : 2500,
              maxHp: 2500,
              mp: dead ? 0 : 1200,
              maxMp: 1200,
              exp: 8000,
              expMax: 10000,
              x: spawn.x,
              y: spawn.y,
              lastSeq: 0,
              dead,
              meditating: false,
            },
          ],
        ]);
        if (typeof window !== "undefined" && new URLSearchParams(location.search).has("crowd")) {
          const rawCount = parseInt(new URLSearchParams(location.search).get("crowd") || "30", 10);
          const count = Math.max(1, Math.min(100, isNaN(rawCount) ? 30 : rawCount));
          const looksMany = mockLooksManyOn(location.search); // `looks=many`: mỗi người một ngoại hình khác nhau (đo ngoại hình theo lớp, `perf:mobile`)
          for (let i = 1; i <= count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const r = 30 + (i % 6) * 22;
            const px = Math.round(spawn.x + Math.cos(angle) * r);
            const py = Math.round(spawn.y + Math.sin(angle) * r);
            pMap.set(`mock-bot-${i}`, {
              name: `Đạo Hữu ${i}`,
              realm: (i % 4) + 1,
              tier: i % 9,
              hp: 2000,
              maxHp: 2000,
              mp: 1000,
              maxMp: 1000,
              exp: 500,
              expMax: 1000,
              x: px,
              y: py,
              px,
              py,
              angle,
              sect: i % 2 === 0 ? "Tiên" : undefined,
              duel: i % 4 === 0,
              weapon: i % 3 === 0 ? "lang_nha_kiem" : undefined,
              robe: i % 3 === 1 ? "tho_nhung_bao" : undefined,
              talisman: i % 3 === 2 ? "long_tho" : undefined,
              dead: false,
              meditating: i % 5 === 0,
              ...(looksMany ? mockLookOf(i - 1) : {}),
            });
          }
        }
        return pMap;
      })(),
      monsters: new Map(),
      loot: new Map(),
    },
  };
}

/**
 * `?skills=mock&n=0|1|2|4[&realm=N]` (M7.6, #507): máy chủ giả gửi `skills` mẫu (chiêu thật từ `SKILLS_M7`, ô đầu đang hồi chiêu 3 giây) và đáp `cast` bằng hồi chiêu
 * giả để thấy đủ trạng thái ô chiêu không cần máy chủ thật. Không đoán gì ngoài hồi chiêu: không trừ linh lực, không gây sát thương.
 */
function installMockSkills(room: any) {
  const n = mockSkillCount(location.search);
  const ids = SKILLS_M7.slice(0, 5).map((d) => d.id);
  const realm = mockRealm(location.search, n);
  let cur = mockSkillsMsg(ids, n, n > 0 ? 3000 : 0);
  /** mốc (performance.now) hết hồi chiêu của từng ô 2-5 */
  const until: Record<number, number> = { 2: performance.now() + cur.cd[0], 3: 0, 4: 0, 5: 0 };
  const origSend = room.send;
  room.send = (type: string, data: any) => {
    origSend(type, data);
    if (type === "skillSlot") {
      // gắn / gỡ ô bằng đúng `assignSlot` của shared; từ chối thì gửi lại sổ đúng + toast như máy chủ thật
      const next = mockAssign(cur, data?.slot, data?.skillId, realm);
      if (next) cur = next;
      else room.emit("toast", { text: "Không gắn được chiêu vào ô này.", tone: "bad" });
      room.emit("skills", cur);
      return;
    }
    if (type !== "cast" || typeof data?.slot !== "number") return;
    const left = Math.max(0, (until[data.slot] ?? 0) - performance.now());
    const next = mockCast(cur, data.slot, left);
    if (!next) return;
    const now = performance.now();
    until[data.slot] = now + next.cd[data.slot - 2];
    // hồi chiêu của MỌI ô tính lại từ mốc hết hạn (ô khác đang hồi không bị xoá)
    const cd = [2, 3, 4, 5].map((s) => Math.max(0, until[s] - now)) as SkillsMsg["cd"];
    cur = { ...next, cd };
    room.emit("skills", cur);
  };
  // gửi sau khi cảnh đã đăng ký xong các handler (`start` dựng cảnh bất đồng bộ)
  setTimeout(() => room.emit("skills", cur), 400);
  (window as any).__mockSkills = { emit: () => room.emit("skills", cur) };
  // Huy hiệu trạng thái (M7.7 bước 3a, #508): `&status=burn:5,haste:8:0.3` (id:giây[:cường độ]) gửi tin `status` như máy chủ; script kiểm bơm danh sách khác qua `__mockStatus`
  const st = parseMockStatus(location.search);
  if (st.length > 0) setTimeout(() => room.emit("status", { list: st }), 500);
  (window as any).__mockStatus = {
    emit: (list: unknown) => room.emit("status", { list }),
  };
}

function serverUrl() {
  const env = import.meta.env.VITE_SERVER_URL as string | undefined;
  if (env) return env;
  const proto = location.protocol === "https:" ? "wss" : "ws";
  // Dev: client chạy ở Vite, server ở cổng PORT (.env.local; 2567 dành riêng cho bản chạy thật). Production: cùng một địa chỉ.
  return import.meta.env.DEV
    ? `${proto}://${location.hostname}:${__SERVER_PORT__}`
    : `${proto}://${location.host}`;
}

/** Mã bí mật giữ tên nhân vật, lưu trong máy (bản thử, chưa có tài khoản thật). */
function secret() {
  let s = localStorage.getItem(SECRET_KEY);
  if (!s) {
    s = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    localStorage.setItem(SECRET_KEY, s);
  }
  return s;
}

const nameInput = document.getElementById("login-name") as HTMLInputElement | null;
if (nameInput) nameInput.value = localStorage.getItem(NAME_KEY) ?? "";

let activeClient: Client | null = null;
let activeScene: WorldScene | null = null;
let activeToken: string | null = null;
let activeRoom: Room | null = null;
let activeHeartbeat: HeartbeatController | null = null;
/** Chip "Mạng chậm" của phòng đang chơi (báo sớm hơn nhịp tim 8 giây, `net-slow.ts`); sống và chết cùng nhịp tim. */
let activeNetSlow: NetSlowMonitor | null = null;

/** Dừng nhịp tim và chip "Mạng chậm" của phòng hiện tại (rớt mạng, đổi phòng, nối lại, thoát). */
function stopLiveness() {
  activeHeartbeat?.stop();
  activeHeartbeat = null;
  activeNetSlow?.stop();
  activeNetSlow = null;
}
let isReconnecting = false;
let isTraveling = false;

/** Dọn sạch bộ nhớ cache của Service Worker (nếu có) và tải lại trang để nạp client mới nhất (M4 2.5). */
async function handleOutdatedReload() {
  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        if (reg.waiting) {
          reg.waiting.postMessage({ type: "SKIP_WAITING" });
        }
        await reg.unregister();
      }
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // Bỏ qua lỗi dọn cache ngoại tuyến
    }
  }
  window.location.reload();
}

/** Hiển thị modal phiên bản quá cũ phù hợp với môi trường (Web hoặc Android Native, M4.2b #301). */
function showOutdatedModal(minVersion: number) {
  const isNative = isNativeApp();
  const cfg = getOutdatedUiConfig(minVersion, isNative, handleOutdatedReload, getAppUpdateUrl());
  ui.showClientOutdated(minVersion, cfg.onAction, {
    message: cfg.message,
    buttonLabel: cfg.buttonLabel,
  });
}

// Khởi tạo điều khiển phím Back và vòng đời ứng dụng Android Native (M4.2b).
// PHẢI nạp plugin thật `@capacitor/app` ở đây: bridge native KHÔNG tự điền `window.Capacitor.Plugins.App`,
// chỉ `registerPlugin("App")` (chạy khi gói JS này được import) mới điền. Thiếu import thì `setupNativeApp`
// không có plugin để gắn, phím Back không bao giờ được bắt và `appStateChange` không tới (A đo bằng
// @capacitor/core thật, review #314). Nạp động để bản web không tải thêm gói này.
if (isNativeApp()) {
  void import("@capacitor/app")
    .then(({ App }) =>
      setupNativeApp({
        isOutdatedOpen: () => ui.isOutdatedModalOpen(),
        isLoginOpen: () => {
          const loginEl = document.getElementById("login");
          return Boolean(loginEl && !loginEl.hidden);
        },
        handleEscape: () => ui.handleEscape(),
        showToast: (t) => ui.toast(t),
        getHeartbeat: () => activeHeartbeat,
        sound,
        capacitorApp: App,
      }),
    )
    .catch((e) => console.error("Không nạp được @capacitor/app (Back / vòng đời native tắt):", e));
}

/** Ngoại hình khởi tạo đang chờ gửi (#2000), đã làm sạch theo giới đang chờ (mặc định nam, như máy chủ); `undefined` nếu người chơi chưa chọn gì. */
function pendingLook(): string | undefined {
  return readPendingLook(localStorage, readPendingGender(localStorage) ?? DEFAULT_GENDER);
}

// `colyseus.js` KHÔNG nằm trong gói khởi động (#2383, ứng viên 1): bắt đầu tải ngay lúc dựng màn đăng nhập, chunk nhỏ về xong trước khi người chơi kịp bấm Vào
prefetchColyseus();

initAuthUi({
  onTokenAuth: async (token, charName) => {
    const { Client: ColyseusClient } = await loadColyseus();
    const client = limitReconnectPost(new ColyseusClient(serverUrl()));
    activeClient = client;
    sound.setJoining(true); // sau khi có thư viện: tải nó hỏng thì ném lỗi ra ngoài `try`, nhạc đăng nhập không được im luôn
    try {
      const { room, mapId } = await joinWithRedirect({
        client,
        storage: localStorage,
        token,
        name: charName,
        gender: readPendingGender(localStorage),
        look: pendingLook(),
      });
      clearPendingGender(localStorage); // vào phòng thành công: từ đây giới tính do hồ sơ trên máy chủ quyết định
      clearPendingLook(localStorage); // ... và ngoại hình khởi tạo (#2000)
      if (charName) localStorage.setItem(NAME_KEY, charName);
      await start(room, mapId);
    } catch (e: any) {
      sound.setJoining(false);
      if (isClientOutdatedError(e)) {
        showOutdatedModal(e.minVersion);
        return;
      }
      if (e?.code === JOIN_BAD_TOKEN) {
        clearToken();
        switchAuthView("login");
      } else if (e?.code === JOIN_NEED_CHARACTER) {
        switchAuthView("character");
      }
      throw e;
    }
  },
  onLegacyAuth: async (name) => {
    const { Client: ColyseusClient } = await loadColyseus();
    const client = limitReconnectPost(new ColyseusClient(serverUrl()));
    activeClient = client;
    sound.setJoining(true); // sau khi có thư viện: tải nó hỏng thì ném lỗi ra ngoài `try`, nhạc đăng nhập không được im luôn
    try {
      const { room, mapId } = await joinWithRedirect({
        client,
        storage: localStorage,
        name,
        secret: secret(),
        gender: readPendingGender(localStorage),
        look: pendingLook(),
      });
      clearPendingGender(localStorage);
      clearPendingLook(localStorage);
      localStorage.setItem(NAME_KEY, name);
      await start(room, mapId);
    } catch (e: any) {
      sound.setJoining(false);
      if (isClientOutdatedError(e)) {
        showOutdatedModal(e.minVersion);
        return;
      }
      throw e;
    }
  },
});

// Màn đăng nhập đã dựng xong: tải sẵn Phaser + cảnh thế giới lúc rảnh để bấm Vào không phải chờ (#1097)
prefetchGameModulesWhenIdle();
// Chunk các bảng UI nạp lười (`ui-panels-*.js`, #1702 P2): tải sẵn lúc rảnh để lần mở đầu của bảng không phải chờ
prefetchUiPanelsWhenIdle();

// Trang nghe thử âm thanh theo mã (mục 111.5)
if (new URLSearchParams(location.search).has("nghe"))
  void import("./am-thanh/nghe").then((m) => m.openNghe());

// Giả lập hiển thị modal phiên bản quá cũ khi có cờ ?outdated=N (phục vụ kiểm thử và nghiệm thu giao diện, M4 2.5)
if (
  typeof window !== "undefined" &&
  (import.meta.env.DEV || new URLSearchParams(location.search).has("debug"))
) {
  const outdatedParam = new URLSearchParams(location.search).get("outdated");
  if (outdatedParam !== null) {
    const minV = Number(outdatedParam) || 2;
    showOutdatedModal(minV);
  }
  (window as any).__showClientOutdated = (minV = 2) => showOutdatedModal(minV);
}

// Chế độ máy chủ giả lập (?dungeon=mock, ?dungeon=fallen, ?duel=mock hoặc ?sect=mock) để thử nghiệm và chụp ảnh không cần server thật
if (
  typeof window !== "undefined" &&
  (isMockDungeonEnabled() ||
    isMockDungeonFallen() ||
    isMockTowerEnabled() ||
    isMockDuelEnabled() ||
    isMockSectEnabled() ||
    isMockSkillsEnabled() ||
    isMockAmbushEnabled() ||
    new URLSearchParams(location.search).has("crowd"))
) {
  const isFallen = isMockDungeonFallen();
  // `?map=<id>` (chỉ ở DEV / ?debug): mock khởi đầu ở bản đồ khác để harness đo đi qua Hắc Phong / Âm Sương (#408 bước 4)
  const startMapId = isFallen ? LINH_HU_MAP_ID : mockStartMapId();
  // Bí cảnh "gục" giữ điểm đứng cũ (ảnh chụp sẵn có); các bản đồ ngoài đứng giữa trấn của bản đồ đó
  const mockRoom = createMockDungeonRoom(
    isFallen,
    mockSpawnOf(isFallen ? DEFAULT_MAP_ID : startMapId),
    !isFallen && mockSyncsState(),
    isMockSkillsEnabled() ? mockRealm(location.search, mockSkillCount(location.search)) : 1,
  );
  if (isMockSkillsEnabled()) installMockSkills(mockRoom);
  // `?ambush=mock`: máy chủ giả chạy trọn luồng chặn đường (hộp thoại -> đấu trường -> kết quả) qua `room.emit`, đi ĐÚNG đường nhận tin của cảnh.
  // Phần dựng máy chủ giả (`ambush-mock.ts`) nằm ở chunk mã gỡ lỗi `ui-debug-mock` (#2516; trước đó ở `ui-panels`, #2383 ứng viên 5): chỉ tải khi cờ bật, KHÔNG prefetch; `__ambushMock` có mặt TRƯỚC khi `start` chạy như trước
  const ambushMockLoading = isMockAmbushEnabled()
    ? import("./ui-debug-mock").then((m) =>
        m.ambushMock.installMockAmbush(mockRoom, {
          onTravel: () => ui.hideAmbush(),
          outcome: mockAmbushOutcome(),
          // chết thật (`?ambush=mock&die=1`): màn Hoàng Tuyền mẫu ngay sau `ambushEnd`, như tin `limbo` của máy chủ thật
          onDied: () => (window as any).__debugLimbo?.(),
        }),
      )
    : Promise.resolve(null);
  ambushMockLoading
    .then((ambushMock) => {
      if (ambushMock) (window as any).__ambushMock = ambushMock;
      return start(mockRoom, startMapId).then(() => {
        if (ambushMock) setTimeout(() => ambushMock.begin(), 600);
        if (isFallen) {
          setTimeout(() => {
            (window as any).__mockDungeon?.showFallen?.();
          }, 150);
        } else if (isMockSectEnabled()) {
          setTimeout(() => {
            (window as any).__mockSect?.showLeader?.();
          }, 150);
        }
      });
    })
    .catch((err) => {
      console.error("Lỗi khởi động máy chủ giả lập:", err);
    });
}

if (
  typeof window !== "undefined" &&
  (import.meta.env.DEV || new URLSearchParams(location.search).has("debug"))
) {
  (window as any).__switchAuthView = switchAuthView;
}

const FAIL_TEXT = "Mất kết nối với Tiên Giới. Tải lại trang để vào lại.";

/** Không nối lại được: chặn điều khiển, giữ banner cố định kèm nút "Tải lại trang". */
function showDisconnected() {
  stopLiveness();
  activeScene?.setReconnecting(true);
  ui.showReconnectFailed(FAIL_TEXT);
}

/** Bắt đầu vòng lặp thử nối lại khi rớt mạng hoặc khi nhịp tim phát hiện chết (M4.2b). */
async function startReconnect(codeOrReason?: number | string) {
  // Nếu đang trong quá trình chuyển phòng, bỏ qua xử lý rớt mạng
  if (isTraveling) return;

  // Dừng nhịp tim của phòng cũ ngay khi bắt đầu nối lại
  stopLiveness();

  // 1000: đóng bình thường; 4000-4999: mã của ứng dụng (4000 chủ động thoát, 4429 bị ngắt vì spam)
  if (typeof codeOrReason === "number") {
    if (codeOrReason === 1000 || (codeOrReason >= 4000 && codeOrReason <= 4999)) {
      if (codeOrReason !== 1000) showDisconnected();
      return;
    }
  }

  // Nếu rớt mạng trong phòng bí cảnh: rời run ngay (không có allowReconnection), không cố nối lại
  if (activeScene && isDungeonMap(activeScene.map.def.id)) {
    showDisconnected();
    return;
  }

  // Các mã khác (1006 rớt mạng, 1001 đi khỏi, heartbeat...): tự động thử nối lại trong tối đa 20s
  if (!activeToken || !activeClient || isReconnecting) return;
  isReconnecting = true;
  activeScene?.setReconnecting(true);

  // Đóng socket cũ êm nếu socket vẫn còn mở (tránh onLeave kích hoạt vòng nối lại lần 2)
  try {
    if ((activeRoom as any)?.connection?.isOpen) {
      (activeRoom as any).connection.close();
    }
  } catch {
    // Bỏ qua lỗi đóng socket cũ
  }

  const token = activeToken;
  const client = activeClient;
  // Giữ chỗ phía máy chủ `NET_RECONNECT_GRACE_S` giây (mục 33: rớt mạng tới 25 giây + nối lại): client cố nối lại đúng chừng đó, banner đếm ngược theo đó
  const GRACE_SECONDS = NET_RECONNECT_GRACE_S;
  const RETRY_INTERVAL_MS = 1500;
  // Một lần thử chưa có kết quả sau chừng này thì mở thêm lần song song: `client.reconnect()` có thể TREO MÃI khi Chrome dùng lại một
  // socket keep-alive đã chết (sau đổi mạng / socket nửa mở), `reconnect.ts`. 2 s dư cho nối lại bình thường (một POST + một WebSocket).
  const STALL_MS = 2000;

  const reconnectedRoom: Room | null = await runReconnect<Room>({
    attempt: () => client.reconnect(token),
    deadlineMs: GRACE_SECONDS * 1000,
    stallMs: STALL_MS,
    retryMs: RETRY_INTERVAL_MS,
    // Dừng sớm nếu server trả lỗi dứt khoát: phòng không tồn tại hoặc token hết hạn
    isFatal: (err: any) => {
      const msg = String(err?.message ?? "");
      return msg.includes("not found") || msg.includes("expired") || err?.code === 4212;
    },
    onAttempt: (remainingSec) =>
      ui.showReconnectNotice(`Mất kết nối, đang nối lại... (còn ${remainingSec} giây)`),
    // Phòng về muộn khi vòng đã xong (đã có phòng thắng hoặc hết hạn): đóng, không để lại kết nối thừa
    onLate: (room) => {
      void room.leave(false).catch(() => {});
    },
  });

  if (reconnectedRoom) {
    activeToken = reconnectedRoom.reconnectionToken;
    activeScene?.attachRoom(reconnectedRoom);
    activeScene?.setReconnecting(false);
    isReconnecting = false;
    ui.toast({ text: "Đã kết nối lại.", tone: "good" });
    setupRoomLifecycle(reconnectedRoom);
  } else {
    // Thất bại hẳn (hết thời gian giữ chỗ / token hết hạn): KHÔNG ẩn banner, vẫn chặn điều khiển
    isReconnecting = false;
    showDisconnected();
  }
}

function setupRoomLifecycle(room: Room) {
  activeRoom = room;
  activeToken = room.reconnectionToken;

  // Dọn dẹp bộ điều khiển nhịp tim của phòng trước (nếu có)
  stopLiveness();

  // Chip "Mạng chậm": báo khi chờ phản hồi (pong, patch sau input) quá ~2,5 giây, SỚM hơn nhịp tim 8 giây; không đổi giao thức. Khởi động TRƯỚC nhịp tim vì nó bọc
  // `room.send` để đếm ping / input đã gửi, mà nhịp tim gửi ping đầu ngay trong `start()`.
  activeNetSlow = new NetSlowMonitor({
    room,
    onChange: (slow, resumed) => {
      ui.setNetSlow(slow);
      // tín hiệu về lại mà không phải nối lại socket: báo ngay (nối lại socket có toast riêng ở `startReconnect`)
      if (resumed) ui.toast({ text: NET_BACK_TEXT, tone: "good" });
    },
  });
  activeNetSlow.start();

  // Khởi động nhịp tim (M4.2b: cả trong bí cảnh, chết sẽ gọi startReconnect -> showDisconnected)
  activeHeartbeat = new HeartbeatController({
    room,
    sound,
    intervalMs: NET_BEAT_MS, // ping mỗi 1 giây ở tiền cảnh kể cả khi đứng yên (mục 33)
    onDead: () => {
      startReconnect("heartbeat");
    },
  });
  activeHeartbeat.start();
  if (
    typeof window !== "undefined" &&
    (import.meta.env.DEV || new URLSearchParams(location.search).has("debug"))
  ) {
    (window as any).__heartbeat = activeHeartbeat;
    (window as any).__netSlow = activeNetSlow;
  }

  // Lắng nghe sự kiện đi qua cổng chuyển phòng (M3 bước 1)
  room.onMessage("travelTo", async (msg: TravelToMsg) => {
    if (!msg?.mapId || !activeClient || isTraveling) return;
    const targetMap = getMap(msg.mapId);
    if (!targetMap) return;

    isTraveling = true;
    stopLiveness();
    // chặn điều khiển như lúc nối lại, nhưng KHÔNG báo "Mất kết nối": đổi phòng là chủ động
    activeScene?.setReconnecting(true, true);
    activeScene?.playPortalIn(targetMap);
    // chọn Chiến ở hộp thoại chặn đường: máy chủ KHÔNG gửi `ambushEnd` lúc bắt đầu trận, hộp thoại ("Đang xử lý…") còn mở tới lúc đổi phòng -> đóng ngay, không để nó đè lên màn chuyển cảnh và phòng mới
    ui.hideAmbush();
    ui.showTransition(targetMap.def.name, msg.mapId);

    try {
      // Chờ màn chuyển cảnh khép (mống mắt 400 ms, giảm chuyển động: mờ 300 ms); bấm / gõ phím thì bỏ qua (gfx/scene-transition.ts)
      await ui.transitionHold();

      // Chủ động rời phòng cũ (không kích hoạt luồng reconnect)
      room.leave(true);

      // Chờ gói bản đồ đích TRƯỚC khi vào phòng mới (B review #541, S1): lúc này nhân vật không ở phòng nào. Nếu chờ SAU khi vào, máy chủ đã dựng
      // nhân vật ở điểm xuất hiện (nhiều cổng nằm ngoài trấn, vùng nguy hiểm, không có bảo hộ lúc vào) và quái đánh trong tối đa 8 s trong khi
      // client ở màn chuyển cảnh không điều khiển được: chết do quái là mất kiếp. Gói đã bắt đầu tải từ lúc gửi `travel` (WorldScene.travelPortal),
      // giờ chờ tính từ đó; `takeMapWait` luôn resolve (quá 8 s / bí cảnh 3 s là `failed`: vẫn qua cổng, việc tải không bị huỷ) và KHÔNG nằm
      // trong `TRAVEL_JOIN_TIMEOUT_MS`.
      await packs().takeMapWait(msg.mapId);

      const token = getToken();
      const name = nameInput?.value.trim() || (localStorage.getItem(NAME_KEY) ?? "");
      const joinPromise = joinWithRedirect({
        client: activeClient,
        storage: localStorage,
        token: token || undefined,
        name: name || undefined,
        secret: token ? undefined : secret(),
        suggestedMapId: msg.mapId,
        roomId: msg.roomId,
      });

      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error("Quá thời gian chuyển bản đồ.")),
          TRAVEL_JOIN_TIMEOUT_MS,
        );
      });

      const {
        room: newRoom,
        mapId: finalMapId,
        expiredDungeonFallback,
      } = await Promise.race([joinPromise, timeoutPromise]).finally(() => {
        if (timeoutId) clearTimeout(timeoutId);
      });
      // NGAY sau khi vào phòng: server gửi inv / quests / skills / wallet / soul... lúc vào, colyseus.js bỏ tin không có handler (early-messages.ts)
      captureEarlyMessages(newRoom);
      const finalMap = getMap(finalMapId)!;

      // Cập nhật scene sang phòng mới và bản đồ mới
      activeScene?.changeMap(newRoom, finalMap);
      activeScene?.setReconnecting(false);
      isTraveling = false;

      // Thiết lập vòng đời mới cho phòng vừa vào
      setupRoomLifecycle(newRoom);

      await activeScene?.choCanh();
      // lại đang qua cổng khác: màn chuyển cảnh thuộc lần đó. Chỉ xét cờ này: nối lại mạng cũng đổi `activeRoom`, bỏ qua ở đây thì màn che mãi
      if (isTraveling) return;

      // Sáng dần và thông báo kết quả
      ui.hideTransition();
      if (expiredDungeonFallback) {
        ui.toast({ text: "Bí cảnh đã hết hạn, đã đưa về Lạc Hà Trấn.", tone: "bad" });
      } else {
        ui.toast({ text: `Đã tiến nhập ${finalMap.def.name}.`, tone: "good" });
      }
    } catch (err: any) {
      isTraveling = false;
      ui.hideTransition();
      activeScene?.setReconnecting(false);
      if (isClientOutdatedError(err)) {
        showOutdatedModal(err.minVersion);
        return;
      }
      ui.toast({
        text: `Không thể chuyển bản đồ: ${err?.message || "lỗi kết nối"}. Vui lòng đăng nhập lại để vào bản đồ mới.`,
        tone: "bad",
      });
      showDisconnected();
    }
  });

  room.onLeave(async (code) => {
    // Sự kiện đóng MUỘN của phòng CŨ (vd socket nửa mở bị `close()` lúc nhịp tim phát hiện chết, nhưng chỉ thật sự đóng rất lâu sau,
    // khi mạng về hoặc hệ điều hành bỏ cuộc) KHÔNG được chạy lại vòng nối lại: nó dừng nhịp tim của phòng MỚI, chặn điều khiển và
    // thử nối lại bằng token mới (A bắt được khi review #310: E2E `onLeave.invoke(1006)` của phòng cũ làm banner "đang nối lại" hiện lại)
    if (room !== activeRoom) return;
    await startReconnect(code);
  });
}

async function start(room: Room, mapId: string) {
  captureEarlyMessages(room); // trước mọi await: tin lúc vào phòng tới trước khi cảnh đăng ký handler
  // Phaser + WorldScene ở chunk riêng (#1097): thường đã được tải sẵn lúc người chơi còn ở màn đăng nhập; chưa thì tải song song với chờ phông. Lỗi tải gói thành `null` ngay
  // (không để lời hứa bị từ chối khi chưa ai chờ) rồi báo bên dưới. LỖI GỐC được giữ (`console.error` + `cause` của lỗi ném ra, #2425): nightly 22/12 `e2e:warn-bolt-fx` chập chờn mà
  // chỉ còn câu "Không tải được gói..." nên không biết vì sao tải hỏng. Người chơi vẫn thấy đúng câu cũ.
  let modulesLoadError: unknown;
  const modulesLoading = loadGameModules().then(
    (m) => m,
    (err: unknown) => {
      modulesLoadError = err;
      console.error("Không tải được gói trò chơi:", err);
      return null;
    },
  );
  // Chờ font tiếng Việt tải xong trước khi Phaser vẽ Text lên canvas lần đầu
  await Promise.race([
    document.fonts.load('16px "Noto Serif"', "Tiếng Việt"),
    new Promise((r) => setTimeout(r, 3000)),
  ]);
  const modules = await modulesLoading;
  if (!modules) {
    // mất mạng / gói trò chơi không tải được: rời phòng vừa vào (không để nhân vật đứng ngoài đó) rồi báo người chơi bấm Vào lại
    room.leave?.();
    // #2674: trình duyệt nhớ lần `import()` hỏng trong cả tài liệu, nên tải lại trang một lần trước khi báo người chơi
    const reloading = reloadOnceForChunkError({
      storage: () => sessionStorage,
      online: navigator.onLine,
      now: Date.now(),
      reload: () => location.reload(),
    });
    if (reloading) return;
    throw new Error("Không tải được gói trò chơi. Kiểm tra mạng rồi bấm Vào lại.", {
      cause: modulesLoadError,
    });
  }
  const { Phaser, WorldScene } = modules;
  // Tin MẪU cho script kiểm (`?debug=1`) nằm ở chunk UI nạp lười (`panels/debug-samples.ts`): chờ chunk TRƯỚC khi dựng cảnh để `window.__sample` có mặt cùng lúc với `window.__ui`
  const debugOn =
    import.meta.env.DEV ||
    (typeof location !== "undefined" && new URLSearchParams(location.search).has("debug"));
  const debugModules = debugOn
    ? await Promise.all([loadUiPanels(), import("./ui-debug-mock")]).then(
        ([panels, dbg]) => ({
          samples: dbg.debugSamples,
          recipes: panels.shopForge.RECIPES,
          shops: panels.shopForge.SHOPS,
        }),
        () => null,
      )
    : null;
  const debugSamples = debugModules?.samples ?? null;
  ui.show();
  ui.setCurrentMapId(mapId);
  const currentMap = getMap(mapId) || getMap(DEFAULT_MAP_ID)!;
  activeScene = new WorldScene(room, currentMap);
  // RTT cho độ bù vùng cảnh báo (#873): đọc từ nhịp tim của phòng ĐANG nối (đổi mỗi lần nối lại / qua cổng), `null` khi chưa đủ mẫu
  activeScene.rttSource = () => activeHeartbeat?.lastRttMs ?? null;
  if (
    typeof window !== "undefined" &&
    (import.meta.env.DEV || new URLSearchParams(location.search).has("debug"))
  ) {
    (window as any).__ui = ui;
    // Cho `check-map-card.mjs`: thử thẻ minh hoạ của màn chuyển cảnh với ảnh thế chỗ (bản chạy thật không có mục ghi đè)
    (window as any).__mapCardOverride = setMapCardOverride;
    // Cho `check-boss-card.mjs`: thử thẻ trùm trên thanh máu với gói giả (bản chạy thật không có mục ghi đè)
    (window as any).__bossCardOverride = setBossCardOverride;
    // Cho `check-npc-portrait.mjs`: thử chân dung NPC ở hộp thoại với gói giả (bản chạy thật không có mục ghi đè)
    (window as any).__npcPortraitOverride = setNpcPortraitOverride;
    // Cho `check-quest-log.mjs` (#409): id mọi nhiệm vụ chính tuyến / lặp THẬT của game để nạp vào sổ nhiệm vụ
    // Cho `check-forge-shop.mjs` (#409): công thức rèn + cửa hàng THẬT của game (nguyên liệu, phí) để nạp túi / ví đúng ca "đủ" / "thiếu"
    // Cho `check-craft-ui.mjs` (#769): đối tượng dữ liệu DÙNG CHUNG để script chèn NPC / đan / công thức THỬ (nghề nhỏ chưa có dữ liệu thật: D làm ở #763) rồi dọn
    // Bảng công thức / cửa hàng của móc gỡ lỗi đọc qua `shopForge` của `ui-panels` (nạp lười), KHÔNG import tĩnh từ shared (nếu không `recipes.ts` bị neo ở gói khởi động, #2488) và KHÔNG qua `debug-samples` (sẽ kéo `recipes.ts` ra chunk chung, #2516).
    // `debugRecipes` là CHÍNH mảng `RECIPES` của shared (cùng tham chiếu) nên `check-craft-ui.mjs` chèn / dọn công thức thử vẫn thấy ở bảng Rèn.
    const debugRecipes = debugModules?.recipes ?? [];
    const debugShops = debugModules?.shops ?? [];
    (window as any).__craftData = { NPC_BY_ID, ITEM_BY_ID, RECIPES: debugRecipes };
    // Cho `check-sect-hall.mjs` (M8.6, #843): ảnh chụp "Nội vụ" MẪU khớp kiểu thật (`sampleSectHall` của `shared/`) để nạp vào bảng Tông môn
    if (debugSamples) (window as any).__sampleSectHall = debugSamples.sampleSectHall;
    // Cho `check-social-shell.mjs` (M9): tin MẪU khớp kiểu thật (`shared/src/social.ts`) để nạp vào bảng Xã hội khi chưa có máy chủ M9
    if (debugSamples)
      (window as any).__sample = {
        boards: debugSamples.sampleBoards,
        worldBoss: debugSamples.sampleWorldBossEvent,
        achievements: debugSamples.sampleAchievements,
      };
    (window as any).__catalog = () => ({
      recipes: debugRecipes.map((r) => ({
        id: r.id,
        npcId: r.npcId,
        inputs: r.inputs,
        coin: r.coin ?? 0,
      })),
      shops: debugShops.map((sh) => ({ npcId: sh.npcId, itemIds: sh.itemIds })),
      // Toạ độ NPC: bảng Rèn / Cửa hàng TỰ ĐÓNG khi không có NPC nào trong tầm nói chuyện (WorldScene), nên script phải đứng cạnh NPC
      npcs: NPCS.map((n) => ({ id: n.id, x: n.x, y: n.y, mapId: n.mapId ?? DEFAULT_MAP_ID })),
    });
    (window as any).__questIds = () => ({
      main: QUESTS.filter((q) => questKind(q) === "main").map((q) => q.id),
      side: QUESTS.filter((q) => questKind(q) === "side").map((q) => q.id),
      daily: QUESTS.filter((q) => q.daily).map((q) => q.id),
    });
    (window as any).__scene = activeScene;
    (window as any).__debugLimbo = (mockData?: LimboMsg) => {
      const mock: LimboMsg = mockData || {
        summary: {
          kiep: 1,
          realm: 1,
          tier: 4,
          minutes: 42,
          kills: 68,
          bossKills: 1,
          gain: 16,
        },
        soul: {
          kiep: 1,
          duyen: 28,
          unlocks: { du_am: 1, khac: 1 },
          origins: [],
          engraved: ["ung_trao"],
        },
        keepable: ["lang_nha_kiem", "tho_nhung_bao", "long_tho"],
        // M7.2c: chiêu đã học ở kiếp vừa rồi (+ chiêu đang khắc) để thử bộ chọn "Khắc chân linh"
        engravable: ["ung_trao", "hoa_van_kiem", "me_tung_bo"],
      };
      ui.showLimbo(mock, {
        onBuy: (id) => {
          if (mock.soul.duyen >= 10) {
            mock.soul.duyen -= 10;
            if (id.startsWith("xuat_than:")) mock.soul.origins.push(id.slice(10));
            else mock.soul.unlocks[id] = (mock.soul.unlocks[id] || 0) + 1;
            ui.updateSoul(mock.soul);
          }
        },
        onRebirth: (choice) => {
          // script kiểm đọc đúng tin sẽ gửi (`engrave` vắng = giữ nguyên chiêu đã khắc)
          (window.__rebirthChoices ??= []).push(choice);
          // `window.__limboRefuse` = lý do: giả lập máy chủ TỪ CHỐI (toast, vẫn ở Hoàng Tuyền) cho script kiểm (lỗi gấp mục 58)
          // `window.__limboHold = true`: máy chủ IM LẶNG (không đầu thai, không toast): kiểm dòng "chưa phản hồi" sau hết giờ chờ
          if ((window as unknown as { __limboHold?: unknown }).__limboHold === true) return;
          const refuse = (window as unknown as { __limboRefuse?: unknown }).__limboRefuse;
          if (typeof refuse === "string") {
            ui.toast({ text: refuse, tone: "bad" });
            return;
          }
          ui.showReborn(mock.summary.kiep + 1);
        },
      });
    };
    (window as any).__mockDungeon = {
      openThuMonOk: () => ui.onDialog(buildMockThuMonDialog({ canOpen: true })),
      openThuMonFail: () =>
        ui.onDialog(
          buildMockThuMonDialog({
            canOpen: false,
            failReason: "member_low",
            failWho: "Mạc Khinh Trần",
          }),
        ),
      showInvite: () => ui.onDungeonInvite(MOCK_DUNGEON_SAMPLES.invite()),
      enterBossFight: () => {
        const dMap = getMap(LINH_HU_MAP_ID)!;
        if (activeScene) {
          activeScene.changeMap(room, dMap);
          (activeScene as any).predX = dMap.lairPx ? dMap.lairPx.x : dMap.townPx.x;
          (activeScene as any).predY = dMap.lairPx ? dMap.lairPx.y + 70 : dMap.townPx.y;
          if (room?.state?.monsters) {
            room.state.monsters.set("boss_yeu_vuong", {
              kind: "yeu_vuong",
              x: dMap.lairPx ? dMap.lairPx.x : 512,
              y: dMap.lairPx ? dMap.lairPx.y : 150,
              hp: 68000,
              maxHp: 100000,
              angle: Math.PI / 2,
            });
          }
        }
        ui.onDungeonState(MOCK_DUNGEON_SAMPLES.stateBossFight());
      },
      showWon: () => {
        ui.onDungeonState(MOCK_DUNGEON_SAMPLES.stateLoot());
        ui.onDungeonEnd(MOCK_DUNGEON_SAMPLES.endWon());
      },
      showLost: () => {
        ui.onDungeonEnd(MOCK_DUNGEON_SAMPLES.endLost());
      },
      showFallen: (rewardsLeft = 2, exitInMs = 3000) => {
        const msg = MOCK_DUNGEON_SAMPLES.fallen(rewardsLeft, exitInMs);
        if (activeScene) {
          (activeScene as any).dungeonFallUntil = (activeScene as any).time?.now
            ? (activeScene as any).time.now + exitInMs
            : performance.now() + exitInMs;
        }
        ui.onDungeonFallen(msg);
        ui.onDungeonState(MOCK_DUNGEON_SAMPLES.stateBossFight());
        const remSec = Math.max(1, Math.ceil(exitInMs / 1000));
        ui.death(remSec, dungeonFallenDeathText(remSec, rewardsLeft), dungeonFallenSubText());
      },
    };
    // Vô Nhai Uyên (T5, `?tower=mock`): bơm `towerState` mẫu đúng đường tin nhắn của cảnh (`room.emit` của phòng giả, như máy chủ thật gửi); `raw` cho script kiểm thử tin hỏng
    const mockTowerEmit = (msg: unknown) => {
      const r = room as unknown as { emit?: (type: string, m: unknown) => void };
      if (typeof r.emit === "function") r.emit(TOWER_MSG.state, msg);
      else ui.onTowerState(msg);
    };
    (window as any).__mockTower = {
      show: (name: keyof typeof MOCK_TOWER_SAMPLES = "fighting") =>
        mockTowerEmit(MOCK_TOWER_SAMPLES[name]()),
      raw: mockTowerEmit,
      // Hộp chọn tầng (T5 lát 3): gửi tin `soul` mang tầng cao nhất `best` qua đường tin của cảnh rồi mở hộp ở Thủ Môn giả
      openGate: (best = 0) => {
        const r = room as unknown as { emit?: (type: string, m: unknown) => void };
        r.emit?.("soul", {
          kiep: 1,
          duyen: 0,
          unlocks: {},
          origins: [],
          ...(best > 0 ? { tower: best } : {}),
        });
        ui.openTowerGate("thu_mon");
      },
    };
    if (isMockTowerEnabled()) (window as any).__mockTower.show("fighting");
    // Bảng Ngoại trang (#2000 lát 3b): bảng thật chưa có y phục / mũ / áo choàng, nên script kiểm đặt bảng mẫu vào panel (nạp lười) qua đây
    (window as any).__mockWardrobe = {
      useTable: (t: unknown) => loadUiPanels().then((p) => p.wardrobe.setTable(t as never)),
    };
    // Hộp thoại Thợ Tóc (#2000 L5 phần 3 lát 2): `COSMETIC_NPCS` rỗng tới khi E thêm NPC thật, nên phòng giả mở hộp qua đây. `open` gửi tin `wardrobe` mẫu (kho + bảng giá) và ví đúng đường tin
    // của cảnh (`room.emit`, như máy chủ thật gửi) rồi mở hộp ở Thợ Tóc giả `tho_toc`; `useTable` đặt bảng ngoại trang mẫu (bảng thật chưa có đủ kiểu mặt / tóc để thử mọi nhánh).
    (window as any).__mockSalon = {
      open: (o: { owned?: string[]; free?: boolean; fee?: number; coin?: number } = {}) => {
        const r = room as unknown as { emit?: (type: string, m: unknown) => void };
        r.emit?.(LOOK_MSG.wardrobe, {
          owned: o.owned ?? [],
          salonFree: o.free ?? true,
          salonFee: o.fee ?? 200,
        });
        if (o.coin !== undefined) ui.onWallet({ coin: o.coin });
        ui.openSalon("tho_toc");
      },
      useTable: (t: unknown) => loadUiPanels().then((p) => p.salon.setTable(t as never)),
    };
    // Hộp thoại cửa hàng phục sức (#2658 d): phòng giả mở hộp ở người bán giả `tiem_y_phuc` (không cần NPC thật ở `COSMETIC_NPCS`). `open` gửi tin `wardrobe` mẫu (kho) + ví đúng đường tin của cảnh
    // rồi mở hộp; `useTable` đặt bảng ngoại trang mẫu (bảng thật có thể chưa có mục `shop`). Máy chủ giả KHÔNG đáp `lookBuy` (script kiểm ghi lại tin và tự gửi `wardrobe` / ví mới như máy chủ thật).
    (window as any).__mockCosShop = {
      open: (o: { owned?: string[]; coin?: number } = {}) => {
        const r = room as unknown as { emit?: (type: string, m: unknown) => void };
        r.emit?.(LOOK_MSG.wardrobe, { owned: o.owned ?? [], salonFree: true, salonFee: 200 });
        if (o.coin !== undefined) ui.onWallet({ coin: o.coin });
        ui.openCosShop("tiem_y_phuc");
      },
      useTable: (t: unknown) => loadUiPanels().then((p) => p.cosShop.setTable(t as never)),
    };
    (window as any).__mockDuel = {
      showInvite: (from = "Ngô Tử Khiêm") => ui.onDuelInvited(MOCK_DUEL_SAMPLES.invited(from)),
      showCountdown: (opponent = "Ngô Tử Khiêm") =>
        ui.onDuelState(MOCK_DUEL_SAMPLES.stateCountdown(opponent)),
      showFighting: (opponent = "Ngô Tử Khiêm") =>
        ui.onDuelState(MOCK_DUEL_SAMPLES.stateFighting(opponent)),
      updateOpponentHp: (hp: number, maxHp: number) => ui.updateDuelOpponentHp(hp, maxHp),
      showWon: (opponent = "Ngô Tử Khiêm") => ui.onDuelEnd(MOCK_DUEL_SAMPLES.endWon(opponent)),
      showLost: (opponent = "Ngô Tử Khiêm") => ui.onDuelEnd(MOCK_DUEL_SAMPLES.endLost(opponent)),
      showDraw: () => ui.onDuelEnd(MOCK_DUEL_SAMPLES.endDraw()),
      hide: () => {
        ui.hideDuelHud();
        ui.closeDuelEndModal();
      },
    };
    (window as any).__mockSect = {
      showNone: () => {
        ui.onSect({ sect: null });
        ui.toggleSectModal(true);
      },
      showLeader: () => {
        ui.onSect({ sect: MOCK_SECT_SAMPLES.leaderView() });
        ui.onSectPresence(MOCK_SECT_SAMPLES.presence());
        ui.toggleSectModal(true);
      },
      showElder: () => {
        ui.onSect({ sect: MOCK_SECT_SAMPLES.elderView() });
        ui.onSectPresence(MOCK_SECT_SAMPLES.presence());
        ui.toggleSectModal(true);
      },
      showMember: () => {
        ui.onSect({ sect: MOCK_SECT_SAMPLES.memberView() });
        ui.onSectPresence(MOCK_SECT_SAMPLES.presence());
        ui.toggleSectModal(true);
      },
      showInvite: () => {
        ui.onSectInvited(MOCK_SECT_SAMPLES.invited());
      },
      switchTab: (tab: "overview" | "members" | "treasury") => {
        ui.switchSectTab(tab);
      },
      openModal: () => ui.toggleSectModal(true),
      closeModal: () => ui.toggleSectModal(false),
    };

    if (isMockSectEnabled()) {
      (window as any).__mockSect.showLeader();
    }
  }
  // Scale Manager + DPR (#324): canvas = khung nhìn logic (CSS px) x renderScale, hiển thị bằng zoom = 1 / renderScale
  // (spike Chrome thật: `RESIZE` giữ canvas = CSS px nên mờ ở DPR 2-3, `RESIZE + zoom` bị bỏ qua; `NONE` + zoom đúng và
  // toạ độ chạm sai số 0). `attachScale` giữ khớp khi đổi kích thước / chất lượng và đổi giới hạn FPS lúc chạy.
  // Phông chữ bay (gfx/fx) được vẽ từ canvas bằng Noto Serif: đợi phông nạp xong (tối đa 1,5 s; ngoại tuyến thì dùng phông
  // dự phòng) để glyph đúng hình ngay từ đầu
  await Promise.race([
    document.fonts?.load?.('bold 38px "Noto Serif"', "Bạo!0123456789") ?? Promise.resolve(),
    new Promise((r) => setTimeout(r, 1500)),
  ]).catch(() => {});
  const d0 = getDisplay();
  const q0 = getQuality();
  const rs0 = computeRenderScale(d0.cssW, d0.cssH, d0.dpr, q0);
  setRenderScale(rs0); // trước khi cảnh tạo camera (camera zoom = fitZoom * renderScale)
  const size0 = canvasSizeFor(d0.cssW, d0.cssH, rs0);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    backgroundColor: "#2b2620",
    render: { batchSize: 8192 },
    // Không dùng PreFX / PostFX của Phaser: tắt sớm để không cấp phát hàng chục RenderTarget và không biên dịch 14 shader FX lúc boot (#3388)
    disablePreFX: true,
    disablePostFX: true,
    scale: { mode: Phaser.Scale.NONE, width: size0.width, height: size0.height, zoom: 1 / rs0 },
    input: { activePointers: 3, keyboard: false }, // phím đi qua DOM (`move-keys.ts`); bản build bỏ `KeyboardManager` (#3096, #3388)
    audio: { noAudio: true }, // âm thanh do `audio.ts` lo; bản build còn bỏ hẳn bộ Sound của Phaser (`build/phaser-slim.ts`)
    // Tiết kiệm pin = ~30 FPS: ngưỡng 31 (ngưỡng 30 ra ~21 FPS ở 60 Hz: đo thật), đổi được lúc chạy bởi attachScale
    fps: { limit: fpsLimitFor(q0.targetFps) },
    scene: [activeScene],
  });
  // Canvas focus được bằng mã (`tabindex="-1"`): `returnFocus` trả focus về đây sau khi đóng hộp mở từ NPC (nợ (c) của #2000). Phaser dựng canvas lúc boot nên làm cả khi sẵn sàng.
  gameCanvasEl();
  game.events.once(Phaser.Core.Events.READY, () => void gameCanvasEl());
  attachScale(game as unknown as GameLike, {
    getDisplay,
    onDisplayChange: (cb) => onDisplayChange(() => cb()),
    getQuality,
    onQualityChange: (cb) => onQualityChange(() => cb()),
    setRenderScale,
  });
  // Cấp thời gian khung (thô, không làm mượt) cho bộ điều tốc chất lượng và lớp phủ ?perf=1
  game.events.on(Phaser.Core.Events.POST_STEP, () => qualityFrame(game.loop.rawDelta));
  if (new URLSearchParams(location.search).has("perf")) mountPerfOverlay();
  setupRoomLifecycle(room);
}

// Quản lý PWA và cập nhật an toàn: chỉ kích hoạt Service Worker ở production (hoặc khi test có ?pwa=1)
function getPwaGameState(): PwaGameState {
  const me = activeScene?.me();
  return {
    inDuel: ui.isDuelActive(),
    inDungeon: ui.isDungeonActive() || (activeScene ? isDungeonMap(activeScene.map.def.id) : false),
    isDungeonMap: activeScene ? isDungeonMap(activeScene.map.def.id) : false,
    inLimbo: ui.isLimboOpen(),
    isDead: Boolean(me?.dead),
    isTravelling: isTraveling,
    inCombat: activeScene ? activeScene.isInCombat() : false,
  };
}

let pendingPwaUpdate: (() => void) | null = null;

// Quản lý PWA và cập nhật an toàn: chỉ kích hoạt Service Worker ở web production (không bật khi build native)
if (!isNativeApp() && (import.meta.env.PROD || new URLSearchParams(location.search).has("pwa"))) {
  const pwa = setupPwa({
    getGameState: getPwaGameState,
    onUpdateReady: (applyUpdate, isSafe) => {
      pendingPwaUpdate = applyUpdate;
      if (isSafe) {
        ui.toast({ text: "Có bản cập nhật mới. Đang làm mới...", tone: "info" });
        setTimeout(() => {
          if (canReloadSafely(getPwaGameState())) {
            applyUpdate();
          }
        }, 1500);
      } else {
        ui.toast({ text: "Có bản cập nhật mới (sẽ áp dụng khi an toàn).", tone: "info" });
      }
    },
    onOfflineChange: (online) => {
      if (!online) {
        ui.toast({ text: "Đã ngắt kết nối mạng (chế độ ngoại tuyến).", tone: "bad" });
      } else {
        ui.toast({ text: "Đã có kết nối mạng trở lại.", tone: "good" });
      }
    },
  });

  if (typeof window !== "undefined") {
    (window as any).__pwa = {
      ...pwa,
      getGameState: getPwaGameState,
      getPendingUpdate: () => pendingPwaUpdate,
    };
  }
}
