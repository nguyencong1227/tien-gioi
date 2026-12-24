// Lỗi nạp gói trò chơi (Phaser + WorldScene) không còn bị nuốt (#2425 việc 1; C phát hiện ở nightly 22/12: `e2e:warn-bolt-fx` chập chờn mà chỉ còn câu "Không tải được gói trò chơi..."). `start()` của
// `main.ts` cần phòng Colyseus thật nên canh bằng ĐỌC MÃ (mẫu các `*-wiring.test.ts`): nhánh từ chối giữ lỗi gốc, `console.error` nó, và lỗi ném ra mang nó trong `cause`; hành vi với người chơi
// (rời phòng rồi báo CÙNG MỘT câu) giữ nguyên.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const main = fs.readFileSync(fileURLToPath(new URL("./main.ts", import.meta.url)), "utf-8");
const a = main.indexOf("const modulesLoading = loadGameModules().then(");
const b = main.indexOf("const { Phaser, WorldScene } = modules;");
const block = main.slice(a, b);

describe("main.ts: lỗi nạp gói trò chơi không bị nuốt", () => {
  it("bộ đọc tìm đúng khối (từ lời gọi `loadGameModules()` tới chỗ lấy Phaser / WorldScene)", () => {
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
  });

  it("nhánh từ chối nhận `err`, cất vào `modulesLoadError`, `console.error` kèm `err`, rồi vẫn trả null (không để lời hứa bị từ chối khi chưa ai chờ)", () => {
    expect(block).toMatch(/\(err: unknown\) => \{/);
    expect(block).toContain("modulesLoadError = err;");
    expect(block).toMatch(/console\.error\("Không tải được gói trò chơi:", err\);\s*return null;/);
    // không còn nhánh từ chối trống `() => null`
    expect(block).not.toMatch(/\(\)\s*=>\s*null/);
  });

  it("lỗi ném ra mang lỗi gốc trong `cause`; người chơi vẫn rời phòng TRƯỚC rồi thấy đúng câu cũ", () => {
    expect(block).toMatch(/room\.leave\?\.\(\);/);
    expect(block).toMatch(
      /throw new Error\("Không tải được gói trò chơi\. Kiểm tra mạng rồi bấm Vào lại\.", \{\s*cause: modulesLoadError,\s*\}\);/,
    );
  });

  it("#2674: rời phòng -> tải lại trang một lần -> chỉ báo lỗi khi không tải lại", () => {
    expect(block).toMatch(
      /room\.leave\?\.\(\);[\s\S]*reloadOnceForChunkError\([\s\S]*reload: \(\) => location\.reload\(\)[\s\S]*if \(reloading\) return;\s*throw new Error/,
    );
  });

  it("`modulesLoadError` khai báo TRƯỚC lời hứa nạp gói (không dùng trước khi gán)", () => {
    const decl = main.indexOf("let modulesLoadError: unknown;");
    expect(decl).toBeGreaterThan(0);
    expect(decl).toBeLessThan(a);
  });
});
