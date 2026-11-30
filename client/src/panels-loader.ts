/**
 * Nạp LƯỜI các bảng giao diện ít dùng tách khỏi `ui.ts` (#1702 P2, `docs/BAO_CAO_NGAN_SACH_GOI_TAI.md` mục 4 P2).
 *
 * Mỗi bảng là một module ở `client/src/panels/`, gom qua `client/src/ui-panels.ts`: Vite đặt tên chunk theo tệp đầu vào nên ra `ui-panels-<băm>.js` (`check:budget` nhận theo
 * `LAZY_UI_CHUNK_RE`: không tính vào gói KHỞI ĐỘNG và trần TỔNG, có trần RIÊNG `lazyUiGzipKb`). Chunk được tải SẴN lúc rảnh sau khi giao diện dựng xong (`prefetchUiPanelsWhenIdle`, cùng cách
 * `game-modules.ts`), nên lần mở đầu của một bảng thường không phải chờ; nếu người chơi mở trước khi chunk về thì `load()` chờ cùng một lời hứa (không tải hai lần).
 *
 * Quy tắc cho mã trong gói khởi động: KHÔNG `import` tĩnh `./ui-panels` hay `./panels/*` (chỉ `import type`), nếu không Rollup kéo cả chúng về gói khởi động và `check:budget` đỏ.
 * `panels-loader.test.ts` canh điều này. Ngược lại mã trong `panels/*` chỉ import module LÁ (`a11y`, `keybinds`, `ui-util`...), KHÔNG import `ui.ts` (vòng phụ thuộc): thứ cần từ `ui.ts`
 * thì nhận qua tham số lúc `init` (xem `panels/keys-modal.ts`).
 */
import type * as UiPanels from "./ui-panels";
import { schedulePrefetch, type PrefetchEnv } from "./game-modules";

export interface PanelLoader<T> {
  /** Lời hứa dùng chung: lần đầu bắt đầu tải, các lần sau trả lại cùng lời hứa; tải LỖI thì lần gọi sau THỬ LẠI. */
  load: () => Promise<T>;
  /** Module đã tải xong (đồng bộ) hay `null`: bảng đã nạp thì mở / đóng KHÔNG qua microtask, hành vi y như khi còn nằm trong `ui.ts`. */
  peek: () => T | null;
  /** Hẹn tải mà không chờ kết quả và nuốt lỗi (lúc mở bảng `load()` tải lại và báo lỗi cho người chơi). */
  prefetch: () => void;
}

export function createPanelLoader<T>(importer: () => Promise<T>): PanelLoader<T> {
  let loading: Promise<T> | null = null;
  let loaded: T | null = null;
  const load = (): Promise<T> => {
    if (!loading) {
      const p = importer().then((m) => {
        loaded = m;
        return m;
      });
      loading = p;
      p.catch(() => {
        if (loading === p) loading = null;
      });
    }
    return loading;
  };
  return { load, peek: () => loaded, prefetch: () => void load().catch(() => {}) };
}

const loader = createPanelLoader<typeof UiPanels>(() => import("./ui-panels"));
export const loadUiPanels = loader.load;
export const peekUiPanels = loader.peek;
export const prefetchUiPanels = loader.prefetch;

/** Hẹn tải sẵn chunk bảng lúc trình duyệt rảnh (bỏ qua khi bật "Tiết kiệm dữ liệu": khi đó chỉ tải lúc người chơi mở bảng). Trả về `true` nếu đã hẹn. */
export function prefetchUiPanelsWhenIdle(prefetch: () => void = prefetchUiPanels): boolean {
  const g = globalThis as {
    navigator?: { connection?: { saveData?: boolean } };
    requestIdleCallback?: PrefetchEnv["requestIdleCallback"];
  };
  return schedulePrefetch(prefetch, {
    saveData: g.navigator?.connection?.saveData === true,
    requestIdleCallback: g.requestIdleCallback?.bind(globalThis),
    setTimeout: (cb, ms) => setTimeout(cb, ms),
  });
}
