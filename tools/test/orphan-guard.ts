/** Hạn sống của tiến trình giả trong test */
export const ORPHAN_TTL_MS = 60_000;

/**
 * Gắn HẠN SỐNG vào mã của một tiến trình giả (Chrome giả...) trước khi ghi ra tệp. Tiến trình giả được dựng ở nhóm tiến trình riêng và sống mãi bằng `setInterval`;
 * nếu tiến trình test bị SIGKILL (hết RAM, bị giết tay) thì không bộ dọn nào chạy và nó mồ côi nhiều giờ. Bộ hẹn giờ `unref` nên không giữ sống tiến trình vốn tự thoát.
 * Hạn phải DÀI hơn mọi lần chờ của test, nếu không test "close() dọn cả nhóm" sẽ xanh dù không ai dọn.
 */
export function orphanGuard(source: string, ttlMs: number = ORPHAN_TTL_MS): string {
  const guard = `setTimeout(() => process.exit(0), ${ttlMs}).unref();\n`;
  if (!source.startsWith("#!")) return guard + source;
  const nl = source.indexOf("\n") + 1;
  return source.slice(0, nl) + guard + source.slice(nl);
}
