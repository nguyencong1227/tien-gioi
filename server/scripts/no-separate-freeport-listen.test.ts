import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Canh (#2030, mục 82): cấm pattern `await freePort()` rồi `.listen(port)` ở HAI BƯỚC RỜI trong test cần server thật.
// `freePort()` trả cổng rồi ĐÓNG; hai tệp vitest chạy song song có thể giành cùng cổng giữa "tìm cổng" và "nghe"
// -> EADDRINUSE đỏ CI KHÔNG do mã (#376, #570). Cách đúng: `listenWithRetry(server)` (server/src/test-port.ts):
// tự xin cổng MỚI và thử lại khi vấp EADDRINUSE. Mẫu: server/scripts/no-global-map-imports.test.ts.
//
// Phát hiện: một dòng `X = await freePort(...)` mà trong vài dòng kế tiếp có `.listen(X)` DÙNG TRỰC TIẾP cổng đó.
// Chỗ hợp lệ KHÔNG bị bắt: (a) đã đổi qua `listenWithRetry` (không còn gọi freePort trong tệp); (b) cổng freePort
// đi qua hàm phụ trung gian (vd `tryBind(port)` / `fakeCdp(port)`) rồi mới `.listen` ở tầm xa — không có khoảng hở
// "tìm rồi nghe" trong cùng khối. Bảng trắng bên dưới cho ngoại lệ hợp lệ CÓ chú thích (hiện KHÔNG có).

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "..");
const rootDir = path.resolve(serverDir, "..");
const clientDir = path.resolve(rootDir, "client");
const sharedDir = path.resolve(rootDir, "shared");

/** Tên tệp guard này: bỏ qua khi quét (nó chứa chuỗi mã xấu trong test đột biến). */
const GUARD_FILE = "no-separate-freeport-listen.test.ts";

/** Số dòng tối đa sau lời gọi freePort để vẫn coi `.listen(X)` là "nghe ngay" (cùng khối tìm- rồi -nghe). */
const MAX_GAP_LINES = 6;

/**
 * Ngoại lệ hợp lệ: tệp + lý do tại sao `freePort()` rồi `.listen()` rời là chấp nhận được.
 * Thêm MỘT dòng mỗi chỗ, ghi rõ lý do; đừng whitelisting cho chỗ chỉ là lười đổi sang listenWithRetry.
 * Hiện rỗng: mọi test server/client/shared đều đã dùng listenWithRetry hoặc nghe qua hàm phụ.
 */
const EXCEPTIONS: Record<string, string> = {
  // ví dụ: "server/src/test-port.test.ts": "test của chính freePort: cố tình bind lại cổng freePort cấp để kiểm tra có bind được không",
};

function esc(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Quét một tệp *.test.ts, trả danh sách vi phạm "freePort() rồi .listen(X) rời". */
export function findSeparateFreePortListen(src: string): string[] {
  const lines = src.split(/\r?\n/);
  const violations: string[] = [];
  const declRe = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*await\s+freePort\s*\(/;
  const bareRe = /^([A-Za-z_$][\w$]*)\s*=\s*await\s+freePort\s*\(/;

  for (let i = 0; i < lines.length; i++) {
    const decl = declRe.exec(lines[i]);
    const bare = bareRe.exec(lines[i]);
    const varName = (decl ? decl[1] : bare ? bare[1] : null) ?? null;
    if (!varName) continue;
    const listenRe = new RegExp(`\\.listen\\(\\s*${esc(varName)}\\b`);
    for (let j = i + 1; j <= Math.min(i + MAX_GAP_LINES, lines.length - 1); j++) {
      if (listenRe.test(lines[j])) {
        violations.push(
          `dòng ${i + 1} gọi freePort() -> .listen(${varName}) ở dòng ${j + 1} (rời); dùng listenWithRetry(server) thay vì freePort rồi listen`,
        );
        break;
      }
    }
  }
  return violations;
}

/** Duyệt cây, trả mọi tệp *.test.ts (bỏ node_modules/dist và chính guard). */
function scanTestFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const st = statSync(fullPath);
    if (st.isDirectory()) {
      if (entry === "node_modules" || entry === "dist") continue;
      results.push(...scanTestFiles(fullPath));
    } else if (entry.endsWith(".test.ts") && entry !== GUARD_FILE) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("canh cấm freePort() rồi listen rời (EADDRINUSE đỏ CI, #376) — mục 82 #2030", () => {
  it("không tệp test server/client/shared nào xin cổng freePort rồi nghe trực tiếp (dùng listenWithRetry)", () => {
    const files = [
      ...scanTestFiles(path.join(serverDir, "src")),
      ...scanTestFiles(path.join(serverDir, "scripts")),
      ...scanTestFiles(path.join(clientDir, "scripts")),
      ...scanTestFiles(path.join(sharedDir, "src")),
    ];
    // Đảm bảo quét đủ rộng (không vô tình bỏ thư mục).
    expect(files.length).toBeGreaterThan(100);

    const violations: { file: string; reasons: string[] }[] = [];
    for (const file of files) {
      const rel = path.relative(rootDir, file);
      if (rel in EXCEPTIONS) continue;
      const found = findSeparateFreePortListen(readFileSync(file, "utf8"));
      if (found.length > 0) violations.push({ file: rel, reasons: found });
    }

    expect(
      violations,
      violations.map((v) => `${v.file}: ${v.reasons.join(" | ")}`).join("; "),
    ).toEqual([]);
  });

  describe("test đột biến: guard phải ĐỎ khi có freePort rồi listen rời", () => {
    it("bắt pattern vi phạm `const port = await freePort(); ... server.listen(port)`", () => {
      const bad = `
        const port = await freePort();
        assertNotProd(port, "x");
        await server.listen(port);
      `;
      const found = findSeparateFreePortListen(bad);
      expect(found.length).toBe(1);
      expect(found[0]).toContain("freePort()");
      expect(found[0]).toContain("listenWithRetry");
    });

    it("KHÔNG bắt khi đã dùng listenWithRetry (không còn gọi freePort trong tệp)", () => {
      const good = `
        const port = await listenWithRetry({
          listen: (p) => { assertNotProd(p, "x"); return server.listen(p); },
        });
      `;
      expect(findSeparateFreePortListen(good)).toEqual([]);
    });

    it("KHÔNG bắt khi cổng freePort đi qua hàm phụ rồi mới listen ở tầm xa (không có khoảng hở tìm-nghe)", () => {
      const helperIndirect = `
        async function bindOn(p: number) {
          await server.listen(p);
        }
        it("ca", async () => {
          const port = await freePort();
          const client = new Client(\`ws://127.0.0.1:\${port}\`);
          await bindOn(port);
        });
      `;
      // .listen(p) ở đây dùng tham số p của hàm, KHÔNG phải var port gần đó -> không báo.
      expect(findSeparateFreePortListen(helperIndirect)).toEqual([]);
    });

    it("bắt vi phạm dù có dòng chèn assertNotProd giữa freePort và listen", () => {
      const withInterleave = `
        const port = await freePort();
        assertNotProd(port, "quest-walk");
        await server.listen(port);
      `;
      expect(findSeparateFreePortListen(withInterleave).length).toBe(1);
    });
  });
});
