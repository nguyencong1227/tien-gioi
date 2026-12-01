// Test cho `server-spawn.ts` (bộ chơi thử AI #1194, mục 60.1): dựng server Colyseus thật in-process.
// Chạy trong CI KHÔNG cần build client (dist thường thiếu) → răng của ca "báo lỗi khi dist thiếu"
// được chứng minh đúng môi trường đó; môi trường đã build thì ca đó tự bỏ qua (đã smoke test thật
// dựng+đóng server — xem ghi chú Dev F).
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { clientDist, currentHeadSha, spawnPlaytestServer, waitDirSettled } from "./server-spawn";

describe("server-spawn", () => {
  it("currentHeadSha trả SHA ngắn (>= 7 ký tự) hoặc 'unknown'", () => {
    const sha = currentHeadSha();
    expect(sha === "unknown" || sha.length >= 7).toBe(true);
  });

  it("báo lỗi rõ khi client/dist chưa build (KHÔNG ngầm phục vụ mã sai)", async () => {
    // CI / máy chưa build: dist thiếu → phải ném lỗi hướng dẫn build, KHÔNG tiến tới import WorldRoom / bind cổng.
    if (existsSync(path.join(clientDist, "index.html"))) return; // môi trường đã build → bỏ qua ca này
    await expect(spawnPlaytestServer({ pickPort: () => 39900 })).rejects.toThrow(
      /client\/dist chưa có/,
    );
  });
});

describe("waitDirSettled: đợi thư mục dữ liệu lặng trước khi xoá (#1780)", () => {
  const tmpDir = () => mkdtempSync(path.join(os.tmpdir(), "tg-settle-test-"));

  it("thư mục lặng sẵn: trả true sau ĐÚNG khoảng lặng (không về ngay)", async () => {
    const dir = tmpDir();
    try {
      const t0 = Date.now();
      expect(await waitDirSettled(dir, { quietMs: 200, maxMs: 3000 })).toBe(true);
      expect(Date.now() - t0).toBeGreaterThanOrEqual(190);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("còn người ghi tệp: chỉ trả true SAU khi người ghi dừng", async () => {
    const dir = tmpDir();
    try {
      let writerDoneAt = Infinity;
      const writer = (async () => {
        for (let i = 0; i < 6; i++) {
          writeFileSync(path.join(dir, `p${i}.json`), "x".repeat(i + 1));
          await new Promise((r) => setTimeout(r, 70));
        }
        writerDoneAt = Date.now();
      })();
      expect(await waitDirSettled(dir, { quietMs: 200, maxMs: 5000 })).toBe(true);
      const doneAt = Date.now();
      await writer;
      expect(doneAt).toBeGreaterThanOrEqual(writerDoneAt);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("tệp .tmp còn đó (ghi dở): KHÔNG coi là lặng, hết hạn thì trả false", async () => {
    const dir = tmpDir();
    try {
      writeFileSync(path.join(dir, "a.json.tmp"), "dở");
      const t0 = Date.now();
      expect(await waitDirSettled(dir, { quietMs: 100, maxMs: 500 })).toBe(false);
      expect(Date.now() - t0).toBeGreaterThanOrEqual(480);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("thư mục không tồn tại: coi là rỗng, lặng (không ném)", async () => {
    expect(await waitDirSettled("/tmp/tg-khong-ton-tai-xyz", { quietMs: 100, maxMs: 1000 })).toBe(
      true,
    );
  });
});
