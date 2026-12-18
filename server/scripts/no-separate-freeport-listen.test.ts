import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Canh (#2030, mục 82; mở rộng #2150): cấm pattern `await freePort()` rồi `.listen(...)` ở HAI BƯỚC RỜI trong test cần server thật.
// `freePort()` trả cổng rồi ĐÓNG; hai tệp vitest chạy song song có thể giành cùng cổng giữa "tìm cổng" và "nghe"
// -> EADDRINUSE đỏ CI KHÔNG do mã (#376, #570, #2150). Cách đúng: `listenWithRetry(server)` (server/src/test-port.ts)
// hoặc xin cổng 0 từ hệ điều hành rồi đọc cổng thật qua `server.address()`. Mẫu: server/scripts/no-global-map-imports.test.ts.
//
// Phát hiện hai dạng:
//   (1) Dòng `X = await freePort(...)` mà trong `MAX_GAP_LINES` dòng kế tiếp có `.listen(X)` DÙNG TRỰC TIẾP cổng đó.
//   (2) Dòng `X = await freePort(...)` mà trong `MAX_INDIRECT_GAP_LINES` dòng kế tiếp truyền `X` vào hàm tạo đối tượng
//       `obj = fn(... X ...)` rồi gọi `obj.listen(...)` (kể cả `.listen()` không đối số, lỗi lọt lưới ở `tools/duyet-do-hoa/*.test.ts`, #2150).
// Chỗ hợp lệ KHÔNG bị bắt: (a) đã đổi qua `listenWithRetry` hoặc cổng 0 (không còn gọi freePort trong tệp); (b) cổng freePort
// dùng làm cổng chết để kiểm lỗi nối, hoặc đi qua hàm phụ tầm xa không có `obj.listen()`. Bảng trắng bên dưới cho ngoại lệ hợp lệ CÓ chú thích (hiện KHÔNG có).

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "..");
const rootDir = path.resolve(serverDir, "..");
const clientDir = path.resolve(rootDir, "client");
const sharedDir = path.resolve(rootDir, "shared");
const toolsDir = path.resolve(rootDir, "tools");

/** Tên tệp guard này: bỏ qua khi quét (nó chứa chuỗi mã xấu trong test đột biến). */
const GUARD_FILE = "no-separate-freeport-listen.test.ts";

/** Số dòng tối đa sau lời gọi freePort để vẫn coi `.listen(X)` là "nghe ngay" (cùng khối tìm-rồi-nghe). */
const MAX_GAP_LINES = 6;

/** Số dòng tối đa để theo dõi dạng truyền cổng vào tham số tạo server (`obj = createX({ port })`) rồi `obj.listen()` (#2150). */
const MAX_INDIRECT_GAP_LINES = 30;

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

/**
 * Che comment (`//`, `/* ... *\/`) và chuỗi (`'...'`, `"..."`, template literal `` `...` ``) bằng khoảng trắng,
 * GIỮ NGUYÊN mọi ký tự xuống dòng để số dòng báo lỗi luôn khớp tệp gốc.
 * Nhờ vậy guard không bắt nhầm mã giả lập nằm trong chuỗi (vd `writeFileSync(fakeScript, \`... server.listen(port) ...\`)` ở `e2e-chrome.test.ts`).
 */
function maskCommentsAndStrings(src: string): string {
  const out: string[] = [];
  let i = 0;
  const n = src.length;
  const pushBlank = (ch: string) => out.push(ch === "\n" || ch === "\r" ? ch : " ");
  // Ngăn xếp độ sâu ngoặc nhọn của các biểu thức `${...}` đang mở trong template literal
  const tplBraceStack: number[] = [];

  const scanTemplateTail = () => {
    while (i < n) {
      const ch = src[i];
      if (ch === "\\" && i + 1 < n) {
        pushBlank(src[i++]);
        pushBlank(src[i++]);
        continue;
      }
      if (ch === "$" && src[i + 1] === "{") {
        pushBlank(src[i++]);
        pushBlank(src[i++]);
        tplBraceStack.push(1);
        return;
      }
      pushBlank(src[i++]);
      if (ch === "`") return;
    }
  };

  while (i < n) {
    const ch = src[i];
    const next = src[i + 1];
    if (ch === "/" && next === "/") {
      while (i < n && src[i] !== "\n") pushBlank(src[i++]);
      continue;
    }
    if (ch === "/" && next === "*") {
      pushBlank(src[i++]);
      pushBlank(src[i++]);
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) pushBlank(src[i++]);
      if (i < n) pushBlank(src[i++]);
      if (i < n) pushBlank(src[i++]);
      continue;
    }
    if (ch === "'" || ch === '"') {
      const q = ch;
      pushBlank(src[i++]);
      while (i < n) {
        if (src[i] === "\\" && i + 1 < n) {
          pushBlank(src[i++]);
          pushBlank(src[i++]);
          continue;
        }
        const cur = src[i++];
        pushBlank(cur);
        if (cur === q) break;
      }
      continue;
    }
    if (ch === "`") {
      pushBlank(src[i++]);
      scanTemplateTail();
      continue;
    }
    if (tplBraceStack.length > 0) {
      if (ch === "{") {
        tplBraceStack[tplBraceStack.length - 1]++;
      } else if (ch === "}") {
        tplBraceStack[tplBraceStack.length - 1]--;
        if (tplBraceStack[tplBraceStack.length - 1] === 0) {
          tplBraceStack.pop();
          pushBlank(src[i++]);
          scanTemplateTail();
          continue;
        }
      }
    }
    out.push(src[i++]);
  }
  return out.join("");
}

/** Quét một tệp *.test.ts, trả danh sách vi phạm "freePort() rồi .listen(...) rời" (trực tiếp hoặc qua tham số tạo server). */
export function findSeparateFreePortListen(src: string): string[] {
  const lines = maskCommentsAndStrings(src).split(/\r?\n/);
  const violations: string[] = [];
  const declRe = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*await\s+freePort\s*\(/;
  const bareRe = /^\s*([A-Za-z_$][\w$]*)\s*=\s*await\s+freePort\s*\(/;
  const assignCallRe =
    /^\s*(?:(?:const|let|var)\s+)?([A-Za-z_$][\w$]*)\s*=\s*(?:await\s+)?(?:new\s+)?[A-Za-z_$][\w$.]*\s*\(/;

  for (let i = 0; i < lines.length; i++) {
    if (/^\s*\/\//.test(lines[i])) continue;
    const decl = declRe.exec(lines[i]);
    const bare = bareRe.exec(lines[i]);
    const varName = (decl ? decl[1] : bare ? bare[1] : null) ?? null;
    if (!varName) continue;

    // Dạng 1: `.listen(varName)` trực tiếp ngay sau `freePort()`.
    const listenRe = new RegExp(`\\.listen\\(\\s*${esc(varName)}\\b`);
    let matchedDirect = false;
    for (let j = i + 1; j <= Math.min(i + MAX_GAP_LINES, lines.length - 1); j++) {
      if (listenRe.test(lines[j])) {
        violations.push(
          `dòng ${i + 1} gọi freePort() -> .listen(${varName}) ở dòng ${j + 1} (rời); dùng listenWithRetry(server) thay vì freePort rồi listen`,
        );
        matchedDirect = true;
        break;
      }
    }
    if (matchedDirect) continue;

    // Dạng 2 (#2150): truyền `varName` vào hàm tạo đối tượng (`obj = createX({ ..., port, ... })`) rồi gọi `obj.listen()`.
    const varWordRe = new RegExp(`\\b${esc(varName)}\\b`);
    const searchEnd = Math.min(i + MAX_INDIRECT_GAP_LINES, lines.length - 1);
    for (let k = i + 1; k <= searchEnd; k++) {
      if (/^\s*\/\//.test(lines[k])) continue;
      const mCall = assignCallRe.exec(lines[k]);
      if (!mCall) continue;
      const objName = mCall[1];
      if (objName === varName) continue;

      // Gom khối lời gọi từ dấu `(` đầu tiên cho tới khi cân bằng ngoặc (tối đa MAX_INDIRECT_GAP_LINES dòng).
      const openIdx = lines[k].indexOf("(");
      let depth = 0;
      let callEnd = k;
      const chunk: string[] = [];
      const callLimit = Math.min(k + MAX_INDIRECT_GAP_LINES, lines.length - 1);
      for (let lineIdx = k; lineIdx <= callLimit; lineIdx++) {
        const segment = lineIdx === k ? lines[lineIdx].slice(openIdx) : lines[lineIdx];
        chunk.push(segment);
        for (const ch of segment) {
          if (ch === "(") depth++;
          else if (ch === ")") depth--;
        }
        callEnd = lineIdx;
        if (depth <= 0) break;
      }
      if (!varWordRe.test(chunk.join("\n"))) continue;

      const objListenRe = new RegExp(`\\b${esc(objName)}\\s*\\.\\s*listen\\s*\\(`);
      const listenLimit = Math.min(callEnd + MAX_INDIRECT_GAP_LINES, lines.length - 1);
      let matchedIndirect = false;
      for (let m = callEnd; m <= listenLimit; m++) {
        if (/^\s*\/\//.test(lines[m])) continue;
        if (objListenRe.test(lines[m])) {
          violations.push(
            `dòng ${i + 1} gọi freePort() -> truyền ${varName} vào ${objName} (dòng ${k + 1}) rồi ${objName}.listen() ở dòng ${m + 1} (rời); dùng listenWithRetry hoặc cổng 0 + server.address()`,
          );
          matchedIndirect = true;
          break;
        }
      }
      if (matchedIndirect) break;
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

describe("canh cấm freePort() rồi listen rời (EADDRINUSE đỏ CI, #376) — mục 82 #2030 / #2150", () => {
  it("không tệp test server/client/shared/tools nào xin cổng freePort rồi nghe rời (dùng listenWithRetry hoặc cổng 0)", () => {
    const files = [
      ...scanTestFiles(path.join(serverDir, "src")),
      ...scanTestFiles(path.join(serverDir, "scripts")),
      ...scanTestFiles(path.join(clientDir, "scripts")),
      ...scanTestFiles(path.join(sharedDir, "src")),
      ...scanTestFiles(toolsDir),
    ];
    // Đảm bảo quét đủ rộng (không vô tình bỏ thư mục, kể cả tools/).
    expect(files.length).toBeGreaterThan(100);
    expect(files.some((f) => path.relative(rootDir, f).startsWith(`tools${path.sep}`))).toBe(true);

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

    it("bắt vi phạm gán lại biến có thụt lề (`  port = await freePort(...)` rồi `.listen(port)`)", () => {
      const indentedBare = `
        let port: number;
        beforeAll(async () => {
          port = await freePort("127.0.0.1");
          await server.listen(port);
        });
      `;
      expect(findSeparateFreePortListen(indentedBare).length).toBe(1);
    });

    it("bắt vi phạm dạng truyền cổng vào tham số tạo server rồi gọi `.listen()` không đối số (#2150)", () => {
      const indirect = `
        beforeAll(async () => {
          port = await freePort("127.0.0.1");
          const mails: string[] = [];
          app = createDuyetServer({
            catalog,
            store,
            images,
            mailer,
            host: "127.0.0.1",
            port,
            allowLoopback: true,
          });
          await app.listen();
        });
      `;
      const found = findSeparateFreePortListen(indirect);
      expect(found.length).toBe(1);
      expect(found[0]).toContain("freePort()");
      expect(found[0]).toContain("app.listen()");
    });

    it("KHÔNG bắt khi đã truyền cổng 0 cho server tự xin cổng hệ điều hành (#2150)", () => {
      const ephemeral = `
        beforeAll(async () => {
          app = createDuyetServer({
            catalog,
            store,
            images,
            mailer,
            host: "127.0.0.1",
            port: 0,
            allowLoopback: true,
          });
          port = await app.listen();
        });
      `;
      expect(findSeparateFreePortListen(ephemeral)).toEqual([]);
    });

    it("KHÔNG bắt mã giả lập nằm trong chuỗi template literal (như script Chrome giả ở e2e-chrome.test.ts)", () => {
      const inString = [
        "const port = await freePort();",
        "writeFileSync(fakeScript, `",
        "  const port = Number(process.argv[2]);",
        "  const server = http.createServer((req, res) => res.end(String(port)));",
        "  server.listen(port, '127.0.0.1');",
        "`);",
      ].join("\n");
      expect(findSeparateFreePortListen(inString)).toEqual([]);
    });
  });
});
