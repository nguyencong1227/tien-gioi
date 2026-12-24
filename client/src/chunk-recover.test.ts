import { describe, expect, it, vi } from "vitest";
import {
  CHUNK_RELOAD_GAP_MS,
  CHUNK_RELOAD_KEY,
  reloadOnceForChunkError,
  type ReloadEnv,
} from "./chunk-recover";

function env(over: Partial<ReloadEnv> = {}) {
  const data = new Map<string, string>();
  const reload = vi.fn();
  const base: ReloadEnv = {
    storage: () => ({
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => void data.set(k, v),
    }),
    online: true,
    now: 1_000_000,
    reload,
    ...over,
  };
  return { base, data, reload };
}

describe("reloadOnceForChunkError (#2674)", () => {
  it("lần đầu tải lại và nhớ giờ; lần sau trong khoảng chặn thì không", () => {
    const { base, data, reload } = env();
    expect(reloadOnceForChunkError(base)).toBe(true);
    expect(data.get(CHUNK_RELOAD_KEY)).toBe("1000000");
    expect(reloadOnceForChunkError({ ...base, now: base.now + CHUNK_RELOAD_GAP_MS - 1 })).toBe(
      false,
    );
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("hết khoảng chặn thì được tải lại lần nữa", () => {
    const { base, reload } = env();
    reloadOnceForChunkError(base);
    expect(reloadOnceForChunkError({ ...base, now: base.now + CHUNK_RELOAD_GAP_MS })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("ngoại tuyến thì không tải lại", () => {
    const { base, reload } = env({ online: false });
    expect(reloadOnceForChunkError(base)).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it("sessionStorage bị chặn (đọc / ghi ném lỗi) thì không tải lại, không ném", () => {
    for (const storage of [
      () => {
        throw new Error("SecurityError");
      },
      () => ({
        getItem: () => null,
        setItem: () => {
          throw new Error("QuotaExceededError");
        },
      }),
    ] as ReloadEnv["storage"][]) {
      const { base, reload } = env({ storage });
      expect(reloadOnceForChunkError(base)).toBe(false);
      expect(reload).not.toHaveBeenCalled();
    }
  });
});
