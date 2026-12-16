import http from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { START_WAIT_MS, waitPageTarget, waitUntilTrue } from "./chrome-wait.mjs";
import { freePort } from "./free-port.mjs";

const servers: http.Server[] = [];
afterEach(() => {
  for (const s of servers.splice(0)) s.close();
});

/**
 * Ngân sách chờ cho hai ca "page đến muộn" dưới đây. Dưới tải CI (taskset 1 lõi + nhiều worker), đồng hồ tường bị kéo dài
 * nhiều lần → ngân sách hẹp cũ (5000 ms) từng hết hạn trước khi `waitPageTarget` poll đủ lượt thấy page
 * (flake cpu-load đã ghi `docs/data/flaky-cpu-load.json`: ca "mở cổng MUỘN" fail 1/20, `expected undefined to be 'p'`;
 * CI run 49872959353). Nới lên 10000 ms (vẫn dưới testTimeout 15 s, dư đầu cho freePort/listen).
 * QUAN TRỌNG: hai ca này đợi theo SỐ LẦN poll (`calls`) — server ĐÃ lắng nghe từ đầu, chỉ trả `[]` tới lượt K —
 * nên KHÔNG phụ thuộc setTimeout wall-clock (gốc rễ flake: `setTimeout(400)` bị kéo > budget).
 */
const PAGE_LATE_BUDGET_MS = 10000;

/** Máy chủ /json giả của Chrome: trả `body()` mỗi lần được hỏi */
async function fakeCdp(port: number, body: () => unknown) {
  const server = http.createServer((req, res) => {
    if (req.url !== "/json") {
      res.statusCode = 404;
      res.end();
      return;
    }
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(body()));
  });
  servers.push(server);
  await new Promise<void>((r) => server.listen(port, "127.0.0.1", r));
}

describe("chrome-wait: chờ Chrome sẵn sàng cho check-*.mjs ở nightly (#1458)", () => {
  it("hạn chờ mặc định 60 s (mức A chốt ở #1389), không còn 6 s / 15 s của từng script", () => {
    expect(START_WAIT_MS).toBe(60000);
  });

  it("waitPageTarget: page đến MUỘN (lượt poll thứ 4) vẫn lấy được, và chọn đúng loại `page` (không phải background_page)", async () => {
    const port = await freePort();
    let calls = 0;
    // Server ĐÃ lắng nghe từ đầu (KHÔNG setTimeout wall-clock — gốc rễ flake cpu-load), chỉ trả [] tới lượt 4.
    // Nhiều target: `background_page` đứng TRƯỚC `page` để kiểm `find(type==="page")` chọn đúng, không lấy background_page.
    await fakeCdp(port, () =>
      ++calls >= 4
        ? [
            { type: "background_page", id: "b" },
            { type: "page", id: "p", webSocketDebuggerUrl: "ws://127.0.0.1:1/devtools/page/p" },
          ]
        : [],
    );
    // Đợi theo SỐ LẦN poll: page xuất hiện ở lượt gọi thứ 4 bất kể CI có trễ bao nhiêu; calls >= 4 chứng minh vòng thử lại chạy.
    const page = await waitPageTarget(port, PAGE_LATE_BUDGET_MS);
    expect(page?.id).toBe("p");
    expect(page?.type).toBe("page");
    expect(calls).toBeGreaterThanOrEqual(4);
  });

  it("waitPageTarget: cổng mở nhưng page xuất hiện sau (danh sách rỗng lúc đầu) vẫn đợi", async () => {
    const port = await freePort();
    let calls = 0;
    await fakeCdp(port, () =>
      ++calls < 4
        ? []
        : [{ type: "page", id: "p2", webSocketDebuggerUrl: "ws://127.0.0.1:1/devtools/page/p2" }],
    );
    // Đợi theo SỐ LẦN poll: page xuất hiện ở lượt gọi thứ 4 của fake server. Ngân sách rộng (PAGE_LATE_BUDGET_MS)
    // đủ để waitPageTarget poll thấy page dù sleep(150) bị kéo dài dưới tải CI — từng TIMEOUT hết hạn ở CI run 49872959353.
    const page = await waitPageTarget(port, PAGE_LATE_BUDGET_MS);
    expect(page?.id).toBe("p2");
    expect(calls).toBeGreaterThanOrEqual(4);
  });

  it("waitPageTarget: JSON hỏng / không phải mảng không làm sập, hết hạn thì trả null", async () => {
    const port = await freePort();
    await fakeCdp(port, () => ({ khong: "phai mang" }));
    expect(await waitPageTarget(port, 500)).toBeNull();
  });

  it("waitPageTarget: không có Chrome nào (cổng đóng) hết hạn thì trả null, không treo", async () => {
    const port = await freePort();
    const t0 = Date.now();
    expect(await waitPageTarget(port, 600)).toBeNull();
    expect(Date.now() - t0).toBeLessThan(3000);
  });

  it("waitUntilTrue: đợi tới khi điều kiện đúng; hết hạn trả giá trị giả cuối", async () => {
    let n = 0;
    expect(await waitUntilTrue(async () => ++n >= 3, 3000, 20)).toBe(true);
    expect(n).toBe(3);
    expect(await waitUntilTrue(async () => false, 150, 20)).toBe(false);
  });
});
