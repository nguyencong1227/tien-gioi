import { describe, expect, it } from "vitest";
import {
  SCENE_DIAG_EXPR,
  createTail,
  formatSceneDiag,
  tailLineOfCdpEvent,
} from "./chrome-diag.mjs";

/** Chạy `SCENE_DIAG_EXPR` với `window` / `document` / `location` / `performance` giả (như trong trang) và trả đối tượng đã parse */
function runExpr(world: {
  scene?: unknown;
  readyState?: string;
  canvases?: number;
  nav?: { loadEventEnd: number } | null;
}) {
  const win = { __scene: world.scene };
  const doc = {
    readyState: world.readyState ?? "complete",
    querySelectorAll: () => ({ length: world.canvases ?? 0 }),
  };
  const loc = { href: "http://127.0.0.1:1234/?skills=mock&n=4&debug=1" };
  const perf = {
    now: () => 4321.6,
    getEntriesByType: () => (world.nav === null ? [] : [world.nav ?? { loadEventEnd: 900.4 }]),
  };
  const fn = new Function(
    "window",
    "document",
    "location",
    "performance",
    `return ${SCENE_DIAG_EXPR};`,
  );
  return JSON.parse(fn(win, doc, loc, perf) as string);
}

describe("chrome-diag: SCENE_DIAG_EXPR (chạy trong trang)", () => {
  it("không ném lỗi khi window.__scene CHƯA có (đúng ca TypeError ở run 47989724854) và báo scene=undefined", () => {
    const r = runExpr({ scene: undefined, readyState: "loading", nav: null });
    expect(r.scene).toBe("undefined");
    expect(r.me).toBe(false);
    expect(r.telegraphs).toBe(false);
    expect(r.readyState).toBe("loading");
    expect(r.loadEnd).toBe(-1);
    expect(r.url).toContain("skills=mock");
  });

  it("cảnh có nhưng me() chưa có / me() ném lỗi: không ném, báo me=false", () => {
    expect(runExpr({ scene: { me: () => null, telegraphs: {} } }).me).toBe(false);
    const boom = runExpr({
      scene: {
        me: () => {
          throw new Error("chưa dựng");
        },
      },
    });
    expect(boom.me).toBe(false);
    expect(boom.scene).toBe("object");
  });

  it("cảnh sẵn sàng: me / telegraphs = true, đọc loadEventEnd, số canvas, giờ trang làm tròn", () => {
    const r = runExpr({ scene: { me: () => ({}), telegraphs: {} }, canvases: 1 });
    expect(r).toMatchObject({ me: true, telegraphs: true, canvases: 1, loadEnd: 900, nowMs: 4322 });
  });
});

describe("chrome-diag: bộ đệm vòng createTail", () => {
  it("chỉ giữ `max` dòng GẦN NHẤT, theo thứ tự cũ -> mới, và lines() trả bản sao", () => {
    const t = createTail(3);
    for (const l of ["a", "b", "c", "d", "e"]) t.push(l);
    expect(t.lines()).toEqual(["c", "d", "e"]);
    t.lines().push("x");
    expect(t.lines()).toEqual(["c", "d", "e"]);
  });
});

describe("chrome-diag: tailLineOfCdpEvent (tin sự kiện CDP -> một dòng)", () => {
  it("pageerror: ưu tiên mô tả của exception, rồi tới text", () => {
    expect(
      tailLineOfCdpEvent({
        method: "Runtime.exceptionThrown",
        params: {
          exceptionDetails: {
            text: "Uncaught",
            exception: { description: "TypeError: x is undefined\n  at a.js:1" },
          },
        },
      }),
    ).toBe("pageerror: TypeError: x is undefined at a.js:1");
    expect(
      tailLineOfCdpEvent({
        method: "Runtime.exceptionThrown",
        params: { exceptionDetails: { text: "Uncaught" } },
      }),
    ).toBe("pageerror: Uncaught");
  });

  it("console: chỉ error / warning / assert (log / info bị bỏ cho đỡ nhiễu); nối các tham số", () => {
    const ev = (type: string) => ({
      method: "Runtime.consoleAPICalled",
      params: { type, args: [{ value: "tải lỗi" }, { description: "Error: 404" }] },
    });
    expect(tailLineOfCdpEvent(ev("error"))).toBe("console.error: tải lỗi Error: 404");
    expect(tailLineOfCdpEvent(ev("warning"))).toBe("console.warning: tải lỗi Error: 404");
    expect(tailLineOfCdpEvent(ev("log"))).toBeNull();
    expect(tailLineOfCdpEvent(ev("info"))).toBeNull();
  });

  it("Log.entryAdded: chỉ error / warning, kèm url (lỗi mạng / tài nguyên)", () => {
    const ev = (level: string) => ({
      method: "Log.entryAdded",
      params: {
        entry: { level, text: "Failed to load resource: 404", url: "http://127.0.0.1:1/a.png" },
      },
    });
    expect(tailLineOfCdpEvent(ev("error"))).toBe(
      "log.error: Failed to load resource: 404 (http://127.0.0.1:1/a.png)",
    );
    expect(tailLineOfCdpEvent(ev("info"))).toBeNull();
  });

  it("tin khác / thiếu params / dòng quá dài: null hoặc cắt ngắn", () => {
    expect(
      tailLineOfCdpEvent({ method: "Page.loadEventFired", params: { timestamp: 1 } }),
    ).toBeNull();
    expect(tailLineOfCdpEvent({ id: 5, result: {} })).toBeNull();
    expect(tailLineOfCdpEvent(null)).toBeNull();
    const long = tailLineOfCdpEvent({
      method: "Runtime.exceptionThrown",
      params: { exceptionDetails: { text: "x".repeat(1000) } },
    });
    expect(long!.length).toBeLessThan(260);
    expect(long!.endsWith("...")).toBe(true);
  });
});

describe("chrome-diag: formatSceneDiag (khối chữ in ra log CI)", () => {
  const base = { attempt: 6, quality: "low", waitedMs: 60000, tail: [] as string[], pageErrors: 0 };
  const okInfo = {
    readyState: "loading",
    url: "http://127.0.0.1:1234/?skills=mock",
    scene: "undefined",
    me: false,
    telegraphs: false,
    canvases: 0,
    loadEnd: -1,
    nowMs: 61000,
  };

  it("ghi rõ LẦN MỞ THỨ MẤY, hạn chờ, bậc; readyState, URL, __scene KHÔNG CÓ, chưa nạp xong", () => {
    const s = formatSceneDiag({ ...base, info: okInfo });
    expect(s).toContain("sau 60 s ở lần mở thứ 6 của vòng open() (bậc low)");
    expect(s).toContain("document.readyState=loading");
    expect(s).toContain("CHƯA xong");
    expect(s).toContain("url=http://127.0.0.1:1234/?skills=mock");
    expect(s).toContain("window.__scene: KHÔNG CÓ");
    expect(s).toContain("chưa ghi dòng console / pageerror / log nào");
  });

  it("giảm chuyển động hiện trong dòng đầu; cảnh có thì không ghi KHÔNG CÓ; nạp xong thì ghi đã nạp xong", () => {
    const s = formatSceneDiag({
      ...base,
      reduced: true,
      info: {
        ...okInfo,
        scene: "object",
        me: true,
        telegraphs: true,
        loadEnd: 800,
        readyState: "complete",
      },
    });
    expect(s).toContain("(bậc low, giảm chuyển động)");
    expect(s).toContain("window.__scene: object; me()=có; telegraphs=có");
    expect(s).toContain("đã nạp xong");
  });

  it("in các dòng gần nhất và tổng pageerror", () => {
    const s = formatSceneDiag({
      ...base,
      info: okInfo,
      pageErrors: 2,
      tail: ["pageerror: TypeError: a", "console.error: b"],
    });
    expect(s).toContain("pageerror tổng: 2; 2 dòng console / pageerror / log gần nhất:");
    expect(s).toContain("      - pageerror: TypeError: a");
    expect(s).toContain("      - console.error: b");
  });

  it("trang không trả lời (info = null) và biểu thức lỗi (info.error) đều có câu riêng, không ném", () => {
    expect(formatSceneDiag({ ...base, info: null })).toContain(
      "KHÔNG trả lời `Runtime.evaluate` trong 5 s",
    );
    expect(formatSceneDiag({ ...base, info: { error: "SyntaxError: lạ" } })).toContain(
      "không đọc được trạng thái trang: SyntaxError: lạ",
    );
  });
});
