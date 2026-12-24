import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HAS_ASSETS_TIMEOUT_MS,
  canReloadSafely,
  isNativeApp,
  pageAssetPaths,
  setupPwa,
  type PwaGameState,
} from "./pwa";

describe("canReloadSafely (logic cập nhật an toàn, #251)", () => {
  it("trả về true khi trạng thái an toàn (ở trấn, không PK, không bí cảnh, không giao chiến)", () => {
    const safeState: PwaGameState = {
      inDuel: false,
      inDungeon: false,
      isDungeonMap: false,
      inLimbo: false,
      isDead: false,
      isTravelling: false,
      inCombat: false,
    };
    expect(canReloadSafely(safeState)).toBe(true);
    expect(canReloadSafely({})).toBe(true);
  });

  it("trả về false khi đang thách đấu PK (inDuel)", () => {
    expect(canReloadSafely({ inDuel: true })).toBe(false);
  });

  it("trả về false khi đang ở trong bí cảnh (inDungeon hoặc isDungeonMap)", () => {
    expect(canReloadSafely({ inDungeon: true })).toBe(false);
    expect(canReloadSafely({ isDungeonMap: true })).toBe(false);
  });

  it("trả về false khi đang ở Hoàng Tuyền / chọn Tam Sinh Thạch (inLimbo)", () => {
    expect(canReloadSafely({ inLimbo: true })).toBe(false);
  });

  it("trả về false khi đang gục ngã (isDead)", () => {
    expect(canReloadSafely({ isDead: true })).toBe(false);
  });

  it("trả về false khi đang chuyển bản đồ qua cổng truyền tống (isTravelling)", () => {
    expect(canReloadSafely({ isTravelling: true })).toBe(false);
  });

  it("trả về false khi đang giao chiến (inCombat)", () => {
    expect(canReloadSafely({ inCombat: true })).toBe(false);
  });

  it("ưu tiên chặn tải lại khi kết hợp nhiều trạng thái căng thẳng", () => {
    expect(
      canReloadSafely({
        inDuel: true,
        inCombat: true,
        isDead: true,
      }),
    ).toBe(false);
  });
});

describe("isNativeApp (phát hiện chế độ đóng gói native, M4.2a #300)", () => {
  it("trả về true khi VITE_NATIVE là '1', true hoặc 'true'", () => {
    expect(isNativeApp({ VITE_NATIVE: "1" })).toBe(true);
    expect(isNativeApp({ VITE_NATIVE: true })).toBe(true);
    expect(isNativeApp({ VITE_NATIVE: "true" })).toBe(true);
  });

  it("trả về false khi VITE_NATIVE là '0', false, undefined hoặc rỗng", () => {
    expect(isNativeApp({ VITE_NATIVE: "0" })).toBe(false);
    expect(isNativeApp({ VITE_NATIVE: false })).toBe(false);
    expect(isNativeApp({ VITE_NATIVE: "" })).toBe(false);
    expect(isNativeApp({})).toBe(false);
    expect(isNativeApp(undefined as any)).toBe(false);
  });

  it("nhánh quyết định kích hoạt PWA: bản native không bao giờ bật PWA", () => {
    const shouldEnablePwa = (env: Record<string, any>) =>
      !isNativeApp(env) && Boolean(env.PROD || env.pwa);

    // Ở web production hoặc test ?pwa: bật
    expect(shouldEnablePwa({ PROD: true })).toBe(true);
    expect(shouldEnablePwa({ pwa: "1" })).toBe(true);

    // Khi build native (VITE_NATIVE=1): KHÔNG BAO GIỜ bật kể cả khi PROD=true
    expect(shouldEnablePwa({ PROD: true, VITE_NATIVE: "1" })).toBe(false);
    expect(shouldEnablePwa({ PROD: true, VITE_NATIVE: true })).toBe(false);
    expect(shouldEnablePwa({ pwa: "1", VITE_NATIVE: "1" })).toBe(false);
  });
});

const ORIGIN = "https://x.test";
const el = (attr: string, value: string) => ({
  getAttribute: (n: string) => (n === attr ? value : null),
});

/** Worker giả: `precache` là danh sách của bản SW đó; `null` = SW đời cũ, không trả lời `HAS_ASSETS`. */
function fakeWorker(precache: string[] | null) {
  const sent: string[] = [];
  return {
    sent,
    state: "installed",
    addEventListener() {},
    postMessage(msg: { type: string; urls?: string[] }, ports?: MessagePort[]) {
      sent.push(msg.type);
      if (msg.type === "HAS_ASSETS" && precache)
        ports![0]!.postMessage(msg.urls!.every((u) => precache.includes(u)));
    },
  };
}

/** Chạy `setupPwa` với trang đang nạp `page`, đã có SW cũ kiểm soát, và một worker mới đang chờ. */
async function boot(page: string[], waiting: ReturnType<typeof fakeWorker>) {
  const on: Record<string, () => unknown> = {};
  const reload = vi.fn();
  const sw = {
    controller: fakeWorker([]) as unknown,
    addEventListener: (t: string, f: () => unknown) => (on[t] = f),
    register: async () => ({ waiting, addEventListener() {} }),
  };
  vi.stubGlobal("navigator", { serviceWorker: sw });
  vi.stubGlobal("window", {
    location: { origin: ORIGIN, reload },
    addEventListener: (t: string, f: () => unknown) => (on[t] = f),
  });
  vi.stubGlobal("document", { querySelectorAll: () => page.map((p) => el("src", p)) });
  const onUpdateReady = vi.fn();
  setupPwa({ getGameState: () => ({}), onUpdateReady });
  await on.load!();
  const activate = async () => {
    sw.controller = waiting;
    await on.controllerchange!();
  };
  return { onUpdateReady, reload, activate };
}

describe("setupPwa: trang đã chạy bản mới thì không tải lại (#2719)", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("worker mới precache đúng tệp trang đang chạy: kích hoạt ngầm, không báo, đổi controller không tải lại", async () => {
    const waiting = fakeWorker(["/assets/index-moi.js"]);
    const t = await boot(["/assets/index-moi.js"], waiting);
    expect(waiting.sent).toContain("SKIP_WAITING");
    expect(t.onUpdateReady).not.toHaveBeenCalled();
    await t.activate();
    expect(t.reload).not.toHaveBeenCalled();
  });

  it("trang còn chạy gói cũ: báo cập nhật như trước và đổi controller thì tải lại", async () => {
    const waiting = fakeWorker(["/assets/index-moi.js"]);
    const t = await boot(["/assets/index-cu.js"], waiting);
    expect(waiting.sent).not.toContain("SKIP_WAITING");
    expect(t.onUpdateReady).toHaveBeenCalledWith(expect.any(Function), true);
    await t.activate();
    expect(t.reload).toHaveBeenCalledTimes(1);
  });

  it("worker không trả lời (đời cũ, khi lùi bản): quá hạn thì theo đường cập nhật cũ", async () => {
    vi.useFakeTimers();
    const waiting = fakeWorker(null);
    const booting = boot(["/assets/index-moi.js"], waiting);
    await vi.advanceTimersByTimeAsync(HAS_ASSETS_TIMEOUT_MS);
    const t = await booting;
    expect(t.onUpdateReady).toHaveBeenCalledTimes(1);
  });

  it("pageAssetPaths chỉ lấy tệp `/assets/` cùng nguồn, không lặp", () => {
    const doc = {
      querySelectorAll: () => [
        el("src", "/assets/a-1.js"),
        el("href", `${ORIGIN}/assets/a-1.js`),
        el("href", "/assets/b-2.css"),
        el("href", "/manifest.webmanifest"),
        el("src", "https://khac.test/assets/c.js"),
      ],
    } as unknown as Document;
    expect(pageAssetPaths(doc, ORIGIN)).toEqual(["/assets/a-1.js", "/assets/b-2.css"]);
  });
});
