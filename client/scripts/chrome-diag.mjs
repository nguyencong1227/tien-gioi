// Chẩn đoán KHÔNG đổi hành vi cho các kịch bản `check-*.mjs` khi trang không dựng được cảnh trong hạn chờ (B, theo đề nghị của A 08/12 về `warn-bolt-fx` chập chờn).
// Ở run 47989724854 `check-warn-bolt-fx` lần 1 chết sau 133 s: `until(... __scene.me() ...)` hết 60 s rồi `evalJs` ném `TypeError` (`window.__scene` chưa có), lần thử lại qua 88 s;
// log CI không có gì để biết trang nạp chậm hay sập. Mô-đun này chỉ IN thêm: trạng thái trang, vài dòng console / pageerror / log gần nhất và lần thử thứ mấy; KHÔNG nạp lại trang, KHÔNG che lỗi (kịch bản vẫn đỏ như cũ).
// Chỉ gia cố (nạp lại trang...) khi chập chờn TÁI DIỄN (>= 2 lần ở các lượt schedule / dispatch) và đã đọc chẩn đoán.

/** Biểu thức chạy TRONG trang: trả chuỗi JSON mô tả vì sao cảnh chưa sẵn sàng (mọi truy cập đều được bọc, không ném lỗi). */
export const SCENE_DIAG_EXPR = `(() => {
  const safe = (f, d) => { try { return f(); } catch { return d; } };
  const sc = window.__scene;
  const nav = safe(() => performance.getEntriesByType("navigation")[0], null);
  return JSON.stringify({
    readyState: document.readyState,
    url: location.href,
    scene: typeof sc,
    me: safe(() => Boolean(sc && sc.me && sc.me()), false),
    telegraphs: safe(() => Boolean(sc && sc.telegraphs), false),
    canvases: document.querySelectorAll("canvas").length,
    loadEnd: nav ? Math.round(nav.loadEventEnd) : -1,
    nowMs: Math.round(performance.now()),
  });
})()`;

const cut = (s, n = 220) => {
  const t = String(s ?? "")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > n ? `${t.slice(0, n)}...` : t;
};

/** Bộ đệm vòng giữ `max` dòng gần nhất (console / pageerror / log của trang). */
export function createTail(max = 8) {
  const buf = [];
  return {
    push(line) {
      buf.push(line);
      if (buf.length > max) buf.shift();
    },
    lines: () => buf.slice(),
  };
}

/**
 * Đổi một tin sự kiện CDP (đã `JSON.parse`) thành MỘT dòng ngắn để đưa vào bộ đệm; trả `null` nếu không phải loại cần ghi.
 * Gồm `Runtime.consoleAPICalled` (error / warning / assert; bỏ log / info / debug cho đỡ nhiễu), `Runtime.exceptionThrown` (pageerror) và `Log.entryAdded` (lỗi mạng / tải tài nguyên).
 */
export function tailLineOfCdpEvent(msg) {
  const p = msg?.params;
  if (!p) return null;
  if (msg.method === "Runtime.exceptionThrown") {
    const d = p.exceptionDetails;
    return `pageerror: ${cut(d?.exception?.description || d?.text || "?")}`;
  }
  if (msg.method === "Runtime.consoleAPICalled") {
    if (!["error", "warning", "assert"].includes(p.type)) return null;
    const text = (p.args ?? []).map((a) => a?.value ?? a?.description ?? "").join(" ");
    return `console.${p.type}: ${cut(text)}`;
  }
  if (msg.method === "Log.entryAdded") {
    const e = p.entry;
    if (!e || !["error", "warning"].includes(e.level)) return null;
    return `log.${e.level}: ${cut(e.text)}${e.url ? ` (${cut(e.url, 90)})` : ""}`;
  }
  return null;
}

/**
 * Dựng khối chữ chẩn đoán. `info` là kết quả `SCENE_DIAG_EXPR` đã parse, hoặc `null` khi trang không trả lời kịp (treo), hoặc `{ error }` khi chạy biểu thức lỗi.
 */
export function formatSceneDiag({
  attempt,
  quality,
  reduced = false,
  waitedMs,
  info,
  tail = [],
  pageErrors = 0,
}) {
  const head = `  ⚠ chẩn đoán: cảnh mock KHÔNG sẵn sàng sau ${Math.round(waitedMs / 1000)} s ở lần mở thứ ${attempt} của vòng open() (bậc ${quality}${reduced ? ", giảm chuyển động" : ""})`;
  const lines = [head];
  if (info === null) {
    lines.push(
      "    trang KHÔNG trả lời `Runtime.evaluate` trong 5 s: luồng chính treo hoặc renderer sập",
    );
  } else if (info.error) {
    lines.push(`    không đọc được trạng thái trang: ${cut(info.error)}`);
  } else {
    lines.push(
      `    document.readyState=${info.readyState}; loadEventEnd=${info.loadEnd} (${info.loadEnd > 0 ? "đã nạp xong" : "CHƯA xong"}); performance.now()=${info.nowMs} ms; canvas=${info.canvases}`,
      `    url=${cut(info.url, 160)}`,
      `    window.__scene: ${info.scene === "undefined" ? "KHÔNG CÓ" : info.scene}; me()=${info.me ? "có" : "chưa"}; telegraphs=${info.telegraphs ? "có" : "chưa"}`,
    );
  }
  lines.push(
    `    pageerror tổng: ${pageErrors}; ${tail.length ? `${tail.length} dòng console / pageerror / log gần nhất:` : "chưa ghi dòng console / pageerror / log nào"}`,
  );
  for (const l of tail) lines.push(`      - ${l}`);
  return lines.join("\n");
}
