import { afterEach, describe, expect, it } from "vitest";
import { makeCentre, makeFrames, makeSettle } from "./chrome-frames.mjs";

type G = { requestAnimationFrame?: (cb: () => void) => number };
const g = globalThis as unknown as G;
const saved = g.requestAnimationFrame;
afterEach(() => {
  g.requestAnimationFrame = saved;
});

/** `evalJs` giả: chạy biểu thức NGAY TRONG Node với `requestAnimationFrame` giả (mỗi lần gọi xếp vào hàng, `tick()` bắn hết hàng một lượt = một khung). */
function fakeBrowser() {
  const queue: Array<() => void> = [];
  let ticks = 0;
  g.requestAnimationFrame = (cb) => queue.push(cb);
  const tick = () => {
    ticks++;
    for (const cb of queue.splice(0)) cb();
  };
  const evalJs = (expr: string) => Promise.resolve((0, eval)(expr));
  return { evalJs, tick, ticks: () => ticks };
}

describe("makeFrames", () => {
  it("chờ ĐÚNG n khung đã vẽ rồi mới xong (không sớm, không muộn)", async () => {
    for (const n of [1, 3, 7]) {
      const b = fakeBrowser();
      const frames = makeFrames(b.evalJs);
      let done = false;
      const p = frames(n).then(() => (done = true));
      for (let i = 1; i < n; i++) {
        b.tick();
        await Promise.resolve();
        expect(done, `sớm sau ${i} / ${n} khung`).toBe(false);
      }
      b.tick();
      await p;
      expect(done).toBe(true);
      expect(b.ticks()).toBe(n);
    }
  });

  it("n lạ (NaN, chuỗi có mã, âm, 0, phân số) KHÔNG tiêm mã và KHÔNG treo: chờ ít nhất một khung rồi xong", async () => {
    const injected = "1); alert(1";
    for (const bad of [Number.NaN, injected, -3, 0, 0.4, undefined, null]) {
      const b = fakeBrowser();
      const seen: string[] = [];
      const frames = makeFrames(async (e) => {
        seen.push(e);
        return b.evalJs(e);
      });
      let done = false;
      const p = frames(bad as unknown as number).then(() => (done = true));
      await Promise.resolve();
      expect(done, `không được xong trước khi có khung: ${String(bad)}`).toBe(false);
      b.tick(); // MỘT khung là đủ cho n lạ
      await p;
      expect(done, `treo với n = ${String(bad)}`).toBe(true);
      expect(seen[0]).toContain("let k = 1;");
      expect(seen[0]).not.toContain("alert");
    }
  });

  it("n hợp lệ không nguyên được cắt phần thập phân (2,9 -> 2 khung), số lớn giữ nguyên", async () => {
    const seen: string[] = [];
    const frames = makeFrames(async (e) => {
      seen.push(e);
    });
    await frames(2.9);
    await frames(60);
    expect(seen[0]).toContain("let k = 2;");
    expect(seen[1]).toContain("let k = 60;");
  });
});

describe("makeCentre", () => {
  /** Tâm giả: dãy các toạ độ lần lượt trả về cho mỗi lần đo; `hit` quyết định phần tử có trúng điểm giữa không. */
  function scene(positions: Array<{ x: number; y: number } | null>, hits: boolean[]) {
    let i = 0;
    let h = 0;
    const measured: Array<{ x: number; y: number } | null> = [];
    const J = async (js: string) => {
      expect(js).toContain("scrollIntoView");
      const p = positions[Math.min(i++, positions.length - 1)];
      measured.push(p);
      return p;
    };
    const evalJs = async (js: string) => {
      expect(js).toContain("elementFromPoint");
      return hits[Math.min(h++, hits.length - 1)];
    };
    return { J, evalJs, measured, hitCalls: () => h };
  }
  const frames = async () => 1;

  it("phần tử đang DỊCH (tâm đổi qua các lần đo): chờ tới khi hai lần đo liên tiếp trùng nhau rồi mới trả tâm cuối", async () => {
    const s = scene(
      [
        { x: 10, y: 400 },
        { x: 10, y: 300 },
        { x: 10, y: 200 },
        { x: 10, y: 200 },
        { x: 10, y: 200 },
      ],
      [true],
    );
    const c = await makeCentre({ J: s.J, evalJs: s.evalJs, frames })("#x");
    expect(c).toEqual({ x: 10, y: 200 });
    // chỉ hỏi `elementFromPoint` khi ĐÃ đứng yên (không hỏi lúc còn dịch)
    expect(s.hitCalls()).toBe(1);
  });

  it("đứng yên mà điểm giữa bị che (hit = false): chờ tới khi trúng đúng phần tử", async () => {
    const s = scene([{ x: 5, y: 5 }], [false, false, true]);
    const c = await makeCentre({ J: s.J, evalJs: s.evalJs, frames })("#x");
    expect(c).toEqual({ x: 5, y: 5 });
    expect(s.hitCalls()).toBe(3);
  });

  it("hết hạn mà vẫn bị che: KHÔNG ném lỗi, trả toạ độ đo cuối (ca kiểm báo đỏ ở chỗ nó kiểm)", async () => {
    const s = scene([{ x: 7, y: 9 }], [false]);
    const c = await makeCentre({ J: s.J, evalJs: s.evalJs, frames, timeoutMs: 80 })("#x");
    expect(c).toEqual({ x: 7, y: 9 });
  });

  it("phần tử chưa có trong trang (đo ra null): chờ tới khi có, không trả sớm", async () => {
    const s = scene([null, null, { x: 1, y: 2 }, { x: 1, y: 2 }], [true]);
    const c = await makeCentre({ J: s.J, evalJs: s.evalJs, frames })("#x");
    expect(c).toEqual({ x: 1, y: 2 });
  });

  it("chọn phần tử bằng chuỗi selector đã thoát (JSON.stringify): ký tự lạ không phá biểu thức", async () => {
    const seen: string[] = [];
    const c = makeCentre({
      J: async (js) => {
        seen.push(js);
        return { x: 1, y: 1 };
      },
      evalJs: async (js) => {
        seen.push(js);
        return true;
      },
      frames,
    });
    await c(`#a"]); alert(1); ([`);
    expect(seen[0]).toContain(JSON.stringify(`#a"]); alert(1); ([`));
    expect(seen[0]).not.toContain(`querySelector(#a"`);
  });
});

describe("makeSettle", () => {
  const frames = async () => 1;
  /** `evalJs` giả trả dãy giá trị `y` (số) cho mỗi lần đo; -2 = chưa hiện. */
  const ys = (seq: number[]) => {
    let i = 0;
    const calls: string[] = [];
    return {
      evalJs: async (js: string) => {
        calls.push(js);
        return seq[Math.min(i++, seq.length - 1)];
      },
      calls,
    };
  };

  it("tấm đang TRƯỢT (y đổi giữa hai lần đo): chờ tới khi hai lần đo liên tiếp trùng nhau", async () => {
    const e = ys([800, 500, 300, 120, 120]);
    expect(await makeSettle({ evalJs: e.evalJs, frames })("m")).toBe(true);
    // các cặp (800,500) (300,120) KHÁC nhau nên chưa xong; cặp (120,120) xong
    expect(e.calls.length).toBe(6); // 5 lần đo ở trên + lần cuối lặp lại 120 để đủ cặp
  });

  it("giữa hai lần đo PHẢI chờ vài KHUNG (không đo liền nhau: hai lần đo liền nhau cùng rơi vào lúc tấm chưa bắt đầu trượt là 'đứng yên' oan, CI lượt 4 của thu-mon-thap)", async () => {
    const log: string[] = [];
    const evalJs = async () => {
      log.push("y");
      return 100;
    };
    const f = async (n: number) => {
      log.push(`f${n}`);
      return 1;
    };
    expect(await makeSettle({ evalJs, frames: f })("m")).toBe(true);
    expect(log).toEqual(["y", "f4", "y"]);
  });

  it("chưa hiện (-2) thì không tính là đứng yên, dù hai lần đo bằng nhau", async () => {
    const e = ys([-2, -2, -2, 40, 40]);
    expect(await makeSettle({ evalJs: e.evalJs, frames })("m")).toBe(true);
    expect(e.calls.length).toBeGreaterThanOrEqual(6);
  });

  it("hết hạn mà vẫn đang trượt: trả false (không ném), kịch bản tự quyết", async () => {
    let n = 0;
    const evalJs = async () => ++n;
    expect(await makeSettle({ evalJs, frames, timeoutMs: 60 })("m")).toBe(false);
  });

  it("id có ký tự lạ được thoát (JSON.stringify), không phá biểu thức", async () => {
    const e = ys([1, 1]);
    await makeSettle({ evalJs: e.evalJs, frames })(`m"); alert(1); ("`);
    expect(e.calls[0]).toContain(JSON.stringify(`m"); alert(1); ("`));
  });
});
