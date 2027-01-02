/**
 * Nạp LƯỜI các bảng giao diện ít dùng tách khỏi `ui.ts` (#1702 P2, `docs/BAO_CAO_NGAN_SACH_GOI_TAI.md` mục 4 P2).
 *
 * Mỗi bảng là một module ở `client/src/panels/`, gom qua `client/src/ui-panels.ts`: Vite đặt tên chunk theo tệp đầu vào nên ra `ui-panels-<băm>.js` (`check:budget` nhận theo
 * `LAZY_UI_CHUNK_RE`: không tính vào gói KHỞI ĐỘNG và trần TỔNG, có trần RIÊNG `lazyUiGzipKb`). Chunk được tải SẴN lúc rảnh sau khi giao diện dựng xong (`prefetchUiPanelsWhenIdle`, cùng cách
 * `game-modules.ts`), nên lần mở đầu của một bảng thường không phải chờ; nếu người chơi mở trước khi chunk về thì `load()` chờ cùng một lời hứa (không tải hai lần).
 *
 * Ngoài `ui-panels` còn MỘT chunk nạp THEO NHU CẦU: `ui-sect-panel` (hai tab Kho đồ / Nội vụ của Tông môn, #2576): chỉ người ĐÃ vào tông môn dùng nên KHÔNG tải sẵn cho mọi người; chỉ hẹn tải
 * sẵn lúc rảnh khi biết người chơi có tông môn (`prefetchSectPanelWhenIdle`, gọi ở `onSect` của `ui.ts`). Trần RIÊNG theo tên ở `static.lazyOnDemand` (`check:budget`).
 *
 * Quy tắc cho mã trong gói khởi động: KHÔNG `import` tĩnh `./ui-panels` hay `./panels/*` (chỉ `import type`), nếu không Rollup kéo cả chúng về gói khởi động và `check:budget` đỏ.
 * `panels-loader.test.ts` canh điều này. Ngược lại mã trong `panels/*` chỉ import module LÁ (`a11y`, `keybinds`, `ui-util`...), KHÔNG import `ui.ts` (vòng phụ thuộc): thứ cần từ `ui.ts`
 * thì nhận qua tham số lúc `init` (xem `panels/keys-modal.ts`).
 */
import type * as UiPanels from "./ui-panels";
import type * as UiSectPanel from "./ui-sect-panel";
import type * as MenuMoiKhung from "./menu-moi-khung";
import type * as MenuMoiCongPhap from "./menu-moi-cong-phap";
import type * as MenuMoiDaoThe from "./menu-moi-dao-the";
import type * as MenuMoiNhiemVu from "./menu-moi-nhiem-vu";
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

export interface RunOptions {
  /** `false` = việc dọn dẹp, không đáng để kéo chunk về: chỉ chạy nếu chunk đã nạp hoặc đang có lời gọi chờ. Mặc định `true`. */
  load?: boolean;
  /** Gọi khi tải chunk LỖI (lời gọi bị bỏ; lần sau thử tải lại). */
  onFail?: () => void;
}

export interface PanelRunner<T> {
  /**
   * Chạy `fn` với module. Chunk đã nạp và không có lời gọi nào đang chờ thì chạy ĐỒNG BỘ (hành vi y như khi bảng còn nằm trong `ui.ts`); chưa nạp thì chờ chunk rồi chạy.
   * Lời gọi đến sau lời gọi đang chờ cũng phải chờ (giữ NGUYÊN THỨ TỰ gọi: tin cũ không được đè tin mới, "không còn tông môn" không bị đảo trước ảnh chụp cũ).
   */
  run: (fn: (m: T) => void, opts?: RunOptions) => void;
}

/** Bộ chạy lời gọi vào một module nạp lười, có hàng đợi theo thứ tự. `prepare` chạy trước MỖI lời gọi (nên là hàm idempotent, ví dụ `init` có cờ đã gắn). */
export function createPanelRunner<T>(
  loader: Pick<PanelLoader<T>, "load" | "peek">,
  prepare?: (m: T) => void,
): PanelRunner<T> {
  let pending: Promise<void> | null = null;
  const run = (fn: (m: T) => void, opts: RunOptions = {}): void => {
    const ready = loader.peek();
    if (ready && !pending) {
      prepare?.(ready);
      fn(ready);
      return;
    }
    if (!ready && !pending && opts.load === false) return;
    const step = () =>
      loader.load().then(
        (m) => {
          prepare?.(m);
          fn(m);
        },
        () => opts.onFail?.(),
      );
    const p: Promise<void> = (pending ?? Promise.resolve()).then(step);
    pending = p;
    void p.then(() => {
      if (pending === p) pending = null;
    });
  };
  return { run };
}

const loader = createPanelLoader<typeof UiPanels>(() => import("./ui-panels"));
export const loadUiPanels = loader.load;
export const peekUiPanels = loader.peek;
export const prefetchUiPanels = loader.prefetch;
/** Bộ chạy dùng chung cho chunk `ui-panels`: các bảng gọi `uiPanelsRunner.run(...)` (xem `ui.ts`). */
export const uiPanelsLoader: PanelLoader<typeof UiPanels> = loader;

const sectLoader = createPanelLoader<typeof UiSectPanel>(() => import("./ui-sect-panel"));
export const loadSectPanel = sectLoader.load;
export const peekSectPanel = sectLoader.peek;
export const prefetchSectPanel = sectLoader.prefetch;
/**
 * Chunk hai tab Kho đồ / Nội vụ của Tông môn (`ui-sect-panel`, #2576): NẠP THEO NHU CẦU, tách khỏi `ui-panels` vì chỉ người đã vào tông môn dùng. KHÔNG nằm trong `prefetchUiPanelsWhenIdle`;
 * chỉ `prefetchSectPanelWhenIdle` (gọi khi biết người chơi CÓ tông môn). Người chưa vào tông môn không bao giờ tải nó trừ khi tự mở một tab đó.
 */
export const sectPanelLoader: PanelLoader<typeof UiSectPanel> = sectLoader;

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

/** Như `prefetchUiPanelsWhenIdle` nhưng cho chunk Tông môn: gọi khi người chơi CÓ tông môn (idempotent: `prefetch` dùng chung một lời hứa). Bỏ qua khi bật "Tiết kiệm dữ liệu". */
export function prefetchSectPanelWhenIdle(prefetch: () => void = prefetchSectPanel): boolean {
  return prefetchUiPanelsWhenIdle(prefetch);
}

const menuMoiKhungLoader = createPanelLoader<typeof MenuMoiKhung>(() => import("./menu-moi-khung"));
/**
 * Chunk thanh thẻ dưới đáy của bảng KIỂU MỚI (`menu-moi-khung`, #3879): NẠP THEO NHU CẦU, chỉ khi cờ `?menu=moi` bật và người chơi mở một bảng chính. KHÔNG có `prefetch...WhenIdle`
 * (cờ tắt thì không ai tải nó). Trần RIÊNG theo tên ở `static.lazyOnDemand` (A chốt: KHÔNG nâng `lazyUiGzipKb`).
 */
export const menuMoiKhung: PanelLoader<typeof MenuMoiKhung> = menuMoiKhungLoader;

const menuMoiCongPhapLoader = createPanelLoader<typeof MenuMoiCongPhap>(
  () => import("./menu-moi-cong-phap"),
);
/** Chunk bảng Công pháp KIỂU MỚI (`menu-moi-cong-phap`, #3879): NẠP THEO NHU CẦU như `menuMoiKhung`, trần riêng ở `static.lazyOnDemand`. */
export const menuMoiCongPhap: PanelLoader<typeof MenuMoiCongPhap> = menuMoiCongPhapLoader;

const menuMoiDaoTheLoader = createPanelLoader<typeof MenuMoiDaoThe>(
  () => import("./menu-moi-dao-the"),
);
/** Chunk bảng Đạo thể KIỂU MỚI (`menu-moi-dao-the`, #3880): NẠP THEO NHU CẦU như `menuMoiKhung`, trần riêng ở `static.lazyOnDemand`. */
export const menuMoiDaoThe: PanelLoader<typeof MenuMoiDaoThe> = menuMoiDaoTheLoader;

const menuMoiNhiemVuLoader = createPanelLoader<typeof MenuMoiNhiemVu>(
  () => import("./menu-moi-nhiem-vu"),
);
/** Chunk bảng Nhiệm vụ KIỂU MỚI (`menu-moi-nhiem-vu`, #3881): NẠP THEO NHU CẦU như `menuMoiKhung`, trần riêng ở `static.lazyOnDemand`. */
export const menuMoiNhiemVu: PanelLoader<typeof MenuMoiNhiemVu> = menuMoiNhiemVuLoader;
