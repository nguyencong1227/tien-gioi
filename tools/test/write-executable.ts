import { execFileSync } from "node:child_process";

/**
 * Ghi một tập lệnh giả (quyền 0755) mà test sẽ CHẠY NGAY. Ghi qua TIẾN TRÌNH CON: nếu chính tiến trình test mở tệp để ghi
 * thì luồng test khác (vitest `pool: "threads"`) fork đúng lúc đó giữ ké bộ mô tả ghi, và `execve` ngay sau bị ETXTBSY (#2603).
 */
export function writeExecutable(file: string, content: string): void {
  execFileSync("/bin/sh", ["-c", 'cat > "$1" && chmod 755 "$1"', "sh", file], { input: content });
}
