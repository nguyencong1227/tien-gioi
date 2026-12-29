// `docs/CAN_BANG.md` là tệp SINH TỰ ĐỘNG (`npm run can-bang -w server`). Test này buộc nó khớp bản sinh hiện tại: sửa số liệu ở
// `shared/` hoặc mô hình mà quên chạy lại lệnh thì CI đỏ ngay (trước đây mỗi PR phải kiểm tay "sinh lại y hệt", nit của B ở #440).
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "../..");
const doc = path.resolve(here, "../../../docs/CAN_BANG.md");

describe("docs/CAN_BANG.md khớp bản sinh", () => {
  it("chạy can-bang.ts --out <tạm> sinh ra ĐÚNG nội dung tệp tài liệu (nếu đỏ: chạy `npm run can-bang -w server` rồi commit tài liệu)", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tien-gioi-can-bang-"));
    try {
      const out = path.join(dir, "CAN_BANG.md");
      // BẤT ĐỒNG BỘ: `execFileSync` giữ luồng worker hàng trăm giây, vitest ném `Timeout calling "onTaskUpdate"` dù test qua (#3104)
      const chay = promisify(execFile);
      // Heap mặc định co theo RAM cấp cho tiến trình (~1,36 GB khi bị giới hạn 3 GB) không còn đủ: cùng trần với script `can-bang`
      const args = ["--max-old-space-size=2048", "--import", "tsx", "src/balance/can-bang.ts"];
      await chay(process.execPath, [...args, "--out", out], {
        cwd: serverDir,
        maxBuffer: 64 * 1024 * 1024,
        // `can-bang.ts` chạy ~45-70 giây trên máy dev, CI chậm 2-3 lần: trần 120 s từng đỏ ở #1124 (ETIMEDOUT, không do nội dung tài liệu lệch)
        timeout: 300_000,
      });
      const generated = readFileSync(out, "utf8");
      const committed = readFileSync(doc, "utf8");
      expect(generated.length).toBeGreaterThan(10_000);
      // so từng dòng để thông báo lỗi chỉ ra dòng đầu tiên lệch thay vì in cả tệp
      const g = generated.split("\n");
      const c = committed.split("\n");
      const first = g.findIndex((line, i) => line !== c[i]);
      expect(
        first === -1 && g.length === c.length
          ? "khớp"
          : `lệch ở dòng ${(first === -1 ? Math.min(g.length, c.length) : first) + 1}`,
      ).toBe("khớp");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 330_000);
});
