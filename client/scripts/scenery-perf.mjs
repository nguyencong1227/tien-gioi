/**
 * Cổng CHÊNH LỆCH của cảnh quan cho `perf:mobile` (mục 84, #2156 việc 2 + 4; `docs/THIET_KE_CANH_DA_DANG.md` mục 6.2, quyết định D5 của A).
 *
 * Vì sao theo CHÊNH LỆCH: số tuyệt đối của JS p95 (~1 ms ở máy rảnh, 4-5 ms khi máy chung tải nặng, #2146) dao động nhiều hơn chi phí cần canh,
 * nên mỗi cặp kịch bản được đo CÙNG LƯỢT trên cùng máy: "nền" (đường vẽ hiện tại) và "ứng viên" (cùng kịch bản, bật thêm thứ cần canh), rồi
 * so hiệu `ứng viên - nền`. Nhiễu tải máy ảnh hưởng cả hai nửa như nhau và triệt tiêu.
 *
 * Hợp đồng với `measure-mobile-perf.mjs` (lát sau của #2156 nối kịch bản; module này không phụ thuộc cách đo): mỗi kết quả thuộc một cặp mang
 *  - `pair`: khoá cặp (chuỗi không rỗng, vd "kiem_trach-rung-day");
 *  - `role`: "base" (nền) hoặc "cand" (ứng viên);
 *  - `tier`, `cpu` (cặp chỉ so khi CÙNG bậc, CÙNG hệ số giảm CPU), `updateP95Ms`, `drawCallsP95`, `heapGcMb` (heap giữ SAU `HeapProfiler.collectGarbage`).
 *  - `ready` (tuỳ chọn): `false` = lượt đo CHƯA ở đúng đường vẽ cần đo (nền: lớp hình Tiled chưa dựng; ứng viên: cảnh quan chưa rải xong / rơi về cây mặc định `kept`);
 *    lượt đó là VI PHẠM và không vào trung vị (ứng viên rơi về cây mặc định cho hiệu ~ 0 là xanh giả); `readyNote` ghi lý do;
 *  - `loadAvg1` (tuỳ chọn): tải máy 1 phút lúc đo (`os.loadavg()[0]`), vào báo cáo; cao quá thì CẢNH BÁO (JS p95 nhiễu), không phải vi phạm.
 * Một nửa cặp có thể đo NHIỀU LƯỢT (xen kẽ để tải máy chia đều): lấy TRUNG VỊ từng chỉ số rồi mới trừ, một lượt ngoại lai không làm đỏ / xanh cổng.
 * Kết quả không có `pair` là kịch bản thường (cổng tuyệt đối `perf-gate.mjs` lo), module này bỏ qua.
 *
 * Nguyên tắc "không xanh giả" (như `perf-gate.mjs`): thiếu nửa cặp, thiếu / không hữu hạn số đo, `heapGcMb` = 0 (`collectGarbage` lỗi, không phải "đạt")
 * đều là VI PHẠM, không phải bỏ qua. Cổng chỉ chặn bằng các số tin được của harness; không chặn trên FPS (SwiftShader không phản ánh GPU thật).
 */

/**
 * Trần CHÊNH LỆCH (ứng viên - nền) theo bậc đồ hoạ, nguyên văn bảng "cổng" ở `docs/THIET_KE_CANH_DA_DANG.md` mục 6.2:
 * JS p95 (ms), draw call p95 (cái), heap giữ sau GC (MB). Chỉnh theo SỐ ĐO THẬT thì sửa ở đây VÀ ở bảng 6.2, ghi lý do (đừng nới cho xanh).
 */
export const SCENERY_DELTA_CAPS = {
  low: { jsP95Ms: 0.5, drawCalls: 1, heapGcMb: 3 },
  mid: { jsP95Ms: 0.7, drawCalls: 1, heapGcMb: 4 },
  high: { jsP95Ms: 1.0, drawCalls: 1, heapGcMb: 5 },
  ultra: { jsP95Ms: 1.0, drawCalls: 1, heapGcMb: 6 },
};

/** Ba chỉ số của cổng: khoá trong kết quả đo, nhãn, đơn vị, khoá trần, số chữ số thập phân làm tròn hiệu (chống 0,5000000001 > 0,5 của số thực). */
const METRICS = [
  { key: "updateP95Ms", label: "JS update p95", unit: "ms", cap: "jsP95Ms", digits: 2 },
  { key: "drawCallsP95", label: "Draw call p95", unit: "draw call", cap: "drawCalls", digits: 2 },
  { key: "heapGcMb", label: "Heap giữ sau GC", unit: "MB", cap: "heapGcMb", digits: 1 },
];

/**
 * Bản đồ / bậc của bộ cặp đo mặc định (#2156 việc 1): `kiem_trach` (2325 cây, ca nặng nhất, chưa có `scenery.json` nên rải bằng catalog tạm) và sáu bản đồ có gói THẬT
 * (`lac_ha`, `hac_phong`, `am_suong`, `han_van`, `lang_hoang`, `uy_van`; thêm bản đồ có gói thật mới thì thêm vào đây, test mốc buộc đo lại).
 */
export const SCENERY_PAIR_MAPS = [
  "kiem_trach",
  "lac_ha",
  "hac_phong",
  "am_suong",
  "han_van",
  "lang_hoang",
  "uy_van",
];
export const SCENERY_PAIR_TIERS = ["low", "mid", "high"];
/** Bản đồ có thêm ca CAMERA RỪNG DÀY (`treeCluster`: camera đặt lên cửa sổ 40 x 22 ô nhiều cây nhất, ca xấu của sprite hiển thị, `docs/THIET_KE_CANH_DA_DANG.md` mục 7.3). */
export const SCENERY_CLUSTER_MAPS = ["kiem_trach"];

/**
 * Bộ kịch bản cặp cho `measure-mobile-perf.mjs --scenery-pairs`: mỗi (bản đồ, bậc) hai kịch bản liền nhau, nền rồi ứng viên (đo xen kẽ để tải máy chia đều).
 * Nền = đường vẽ kiểu mới HIỆN TẠI: `visual=1` viết RÕ vì `?debug=1` của kịch bản tắt nó (`docs/THIET_KE_CANH_DA_DANG.md` mục 7); ứng viên = nền + `scenery=1`.
 * Cùng đám đông 50 bot + sương / thời tiết / nước bật như phép đo tay của B (mục 7.1). `optIn`: không nằm trong ma trận chính / nightly.
 * Ca CAMERA RỪNG DÀY (`clusterMaps`, khoá cặp `<bản đồ>-rung-day`, `treeCluster: true`): cùng cặp nền / ứng viên nhưng camera đặt lên cụm cây dày nhất (harness chờ cảnh sẵn sàng rồi mới đặt camera).
 * @param {{ maps?: string[], tiers?: string[], cpuRate?: number, clusterMaps?: string[] }} [opts]
 */
export function sceneryPairScenarios({
  maps = SCENERY_PAIR_MAPS,
  tiers = SCENERY_PAIR_TIERS,
  cpuRate = 4,
  clusterMaps = SCENERY_CLUSTER_MAPS,
} = {}) {
  const out = [];
  for (const map of maps) {
    for (const tier of tiers) {
      for (const role of ["base", "cand"]) {
        out.push({
          id: `canh-quan-${map}-${role}-${tier}-${cpuRate}x`,
          name: `Cảnh quan ${map} (${role === "base" ? "nền: đường kiểu mới" : "ứng viên: + ?scenery=1"})`,
          query: `map=${map}&crowd=50&debug=1&perf=1&weather=1&fog=1&water=1&visual=1${role === "cand" ? "&scenery=1" : ""}`,
          tier,
          cpuRate,
          optIn: true,
          pair: map,
          role,
        });
      }
    }
  }
  for (const map of clusterMaps) {
    for (const tier of tiers) {
      for (const role of ["base", "cand"]) {
        out.push({
          id: `canh-quan-${map}-rung-${role}-${tier}-${cpuRate}x`,
          name: `Cảnh quan ${map}, camera rừng dày (${role === "base" ? "nền: đường kiểu mới" : "ứng viên: + ?scenery=1"})`,
          query: `map=${map}&crowd=50&debug=1&perf=1&weather=1&fog=1&water=1&visual=1${role === "cand" ? "&scenery=1" : ""}`,
          tier,
          cpuRate,
          optIn: true,
          pair: `${map}-rung-day`,
          role,
          treeCluster: true,
        });
      }
    }
  }
  return out;
}

/**
 * Biểu thức chạy TRONG TRANG, trả JSON `{ ready, final, note }`: nửa cặp đã ở đúng đường vẽ cần đo chưa. `final: true` = không đợi thêm được nữa (ứng viên `kept`:
 * phủ chưa đủ nên giữ cây mặc định, hoặc rải ném lỗi).
 * @param {"base" | "cand"} role
 */
export function sceneryReadyJs(role) {
  if (role === "base") {
    return `(() => { const s = window.__scene; if (!s) return JSON.stringify({ ready: false, final: false, note: "chưa có cảnh" }); const ok = Boolean(s.visualMap && s.visualTrees && s.visualTrees.length > 0); return JSON.stringify({ ready: ok, final: false, note: ok ? "" : "lớp hình Tiled chưa dựng (visualMap / visualTrees)" }); })()`;
  }
  return `(() => { const s = window.__scene; const st = s && s.scenery; if (!st) return JSON.stringify({ ready: false, final: false, note: "chưa có window.__scene.scenery (cờ scenery=1 chưa nhận / chưa dựng bản đồ)" }); if (st.state === "kept") return JSON.stringify({ ready: false, final: true, note: "cảnh quan KHÔNG thay cây (kept): " + (st.error || "phủ chưa đủ ô cây, giữ cây mặc định") }); const drained = !s.retiringTrees || s.retiringTrees.length === 0; const ok = st.state === "done" && drained; return JSON.stringify({ ready: ok, final: false, note: ok ? "" : "đang rải (" + st.state + (drained ? "" : ", còn huỷ cây cũ") + ")" }); })()`;
}

/** Đọc đầu ra của `sceneryReadyJs`; rác thì chưa sẵn sàng (KHÔNG mặc định sẵn sàng). */
export function parseSceneryReady(raw) {
  try {
    const v = JSON.parse(String(raw));
    return { ready: v?.ready === true, final: v?.final === true, note: String(v?.note ?? "") };
  } catch {
    return { ready: false, final: false, note: "không đọc được trạng thái sẵn sàng" };
  }
}

/** Số lượt lặp tối đa của `--repeat` (mỗi lượt cả danh sách; 12 kịch bản x ~15 s x 9 lượt đã ~30 phút). */
export const MAX_REPEAT = 9;

/**
 * Đọc giá trị `--repeat` (chuỗi từ dòng lệnh, hoặc `null` khi không có cờ): số nguyên 1-`MAX_REPEAT`, viết toàn chữ số. Hàm thuần để test, KHÔNG test bằng cách chạy harness
 * (đột biến làm lọt giá trị xấu sẽ khởi động Chrome thật).
 * @param {string | null | undefined} raw
 * @returns {{ ok: true, value: number } | { ok: false, error: string }}
 */
export function parseRepeat(raw) {
  if (raw === null || raw === undefined) return { ok: true, value: 1 };
  const n = /^\d+$/.test(String(raw)) ? Number(raw) : Number.NaN;
  if (Number.isInteger(n) && n >= 1 && n <= MAX_REPEAT) return { ok: true, value: n };
  return { ok: false, error: `--repeat phải là số nguyên 1-${MAX_REPEAT} (nhận "${raw}")` };
}

/**
 * GHÉP kết quả đo MỘT PHẦN vào tệp mốc đã có (`--only` / `--tier` / `--cpu` / `--quick` cùng `--write`): bỏ khỏi tệp cũ MỌI lượt có `id` trùng một `id` vừa đo
 * (đo lại một kịch bản thì thay trọn các lượt của nó, không để lẫn lượt cũ với lượt mới trong cùng một trung vị), giữ nguyên phần còn lại, rồi nối kết quả mới.
 * Trước đây `--only ... --write` ghi đè tệp chỉ còn phần vừa đo (mất mốc của mọi bản đồ khác; A gặp ở #2193 / #2194 và phải ghép tay).
 * Hàm thuần để test. `existing` không phải mảng (tệp hỏng / chưa có) thì coi như rỗng; phần tử không có `id` chuỗi trong tệp cũ được GIỮ (không đoán là trùng).
 * @param {unknown} existing nội dung tệp mốc cũ (đã parse JSON)
 * @param {any[]} fresh các lượt vừa đo
 * @returns {any[]}
 */
export function mergeSceneryResults(existing, fresh) {
  const ids = new Set(fresh.map((r) => r?.id).filter((id) => typeof id === "string"));
  const kept = Array.isArray(existing)
    ? existing.filter((r) => !(typeof r?.id === "string" && ids.has(r.id)))
    : [];
  return [...kept, ...fresh];
}

/**
 * Quyết định nội dung tệp mốc khi có `--write`: đo MỘT PHẦN (`partial`) thì GHÉP vào tệp cũ (`mergeSceneryResults`), đo cả bộ thì ghi đè bằng kết quả mới.
 * Tệp cũ chưa có (`existingText` null) -> ghi phần vừa đo; tệp cũ không phải JSON mảng -> cũng ghi phần vừa đo nhưng kèm `warn` (KHÔNG im lặng: tệp mốc cũ hỏng
 * thì người chạy phải biết là mốc của các bản đồ khác đã mất, lấy lại bằng `git checkout`). Hàm thuần: `measure-mobile-perf.mjs` chỉ lo đọc / ghi tệp.
 * @param {{ partial: boolean, existingText: string | null | undefined, fresh: any[] }} p
 * @returns {{ out: any[], merged: boolean, kept: number, warn: string }}
 */
export function planSceneryWrite({ partial, existingText, fresh }) {
  const overwrite = (warn = "") => ({ out: fresh, merged: false, kept: 0, warn });
  if (!partial || existingText === null || existingText === undefined) return overwrite();
  let prev;
  try {
    prev = JSON.parse(existingText);
  } catch (e) {
    return overwrite(`Tệp mốc cũ không đọc được (${e.message}): ghi đè bằng phần vừa đo.`);
  }
  if (!Array.isArray(prev))
    return overwrite("Tệp mốc cũ không phải mảng JSON: ghi đè bằng phần vừa đo.");
  const out = mergeSceneryResults(prev, fresh);
  return { out, merged: true, kept: out.length - fresh.length, warn: "" };
}

/** Tải máy 1 phút (loadavg) trên mức này thì CẢNH BÁO: JS p95 nhiễu, đo lại khi máy rảnh (tài liệu mục 7: `uptime` < 2). */
export const SCENERY_LOAD_WARN = 4;

const isFiniteNum = (v) => typeof v === "number" && Number.isFinite(v);

/** Trung vị của mảng số hữu hạn (rỗng thì `null`); chẵn phần tử lấy trung bình hai số giữa. */
export function median(values) {
  const v = values.filter(isFiniteNum).sort((a, b) => a - b);
  if (v.length === 0) return null;
  const mid = v.length >> 1;
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

/**
 * Giá trị dùng được của một chỉ số trong một kết quả đo: số hữu hạn; riêng `heapGcMb` phải > 0 (0 = `collectGarbage` lỗi / không đọc được `performance.memory`).
 * @returns {number | null}
 */
function usable(metric, value) {
  if (!isFiniteNum(value)) return null;
  if (metric.key === "heapGcMb" && value <= 0) return null;
  return value;
}

/**
 * Gom kết quả theo cặp (`pair`, `tier`, `cpu`): mỗi nửa gồm các lượt đo.
 * @param {any[]} results mảng kết quả của measure-mobile-perf.mjs
 * @returns {{ groups: { pair: string, tier: string, cpu: string, base: any[], cand: any[] }[], malformed: { id: string, why: string }[] }}
 */
export function groupSceneryPairs(results) {
  const map = new Map();
  const malformed = [];
  for (const r of Array.isArray(results) ? results : []) {
    if (!r || r.pair === undefined || r.pair === null) continue;
    const id = String(r.id ?? "?");
    if (typeof r.pair !== "string" || r.pair === "") {
      malformed.push({ id, why: `khoá cặp không hợp lệ (${JSON.stringify(r.pair)})` });
      continue;
    }
    if (r.role !== "base" && r.role !== "cand") {
      malformed.push({
        id,
        why: `vai trò của cặp "${r.pair}" phải là base | cand (nhận ${JSON.stringify(r.role)})`,
      });
      continue;
    }
    const key = `${r.pair}\u0000${r.tier}\u0000${r.cpu}`;
    let g = map.get(key);
    if (!g) {
      g = { pair: r.pair, tier: String(r.tier), cpu: String(r.cpu), base: [], cand: [] };
      map.set(key, g);
    }
    g[r.role].push(r);
  }
  return { groups: [...map.values()], malformed };
}

/**
 * Đánh giá mọi cặp: hiệu trung vị `ứng viên - nền` của từng chỉ số so với trần của bậc.
 * @param {any[]} results
 * @param {{ caps?: typeof SCENERY_DELTA_CAPS, requirePairs?: boolean, strictJs?: boolean }} [opts] `requirePairs` (mặc định true): không có cặp nào là VI PHẠM
 * (cổng được bật mà harness không còn sinh cặp thì không được xanh); `strictJs` (mặc định false): true thì JS p95 vượt trần là vi phạm KỂ CẢ khi tải máy cao
 * (runner rảnh, `--strict-js`), false thì vượt trần lúc tải > `SCENERY_LOAD_WARN` chỉ là CẢNH BÁO (JS p95 là số duy nhất nhiễu theo tải máy)
 * @returns {{ ok: boolean, violations: { id: string, metric: string, actual: number | string, limit: number | string }[],
 *   rows: { pair: string, tier: string, cpu: string, runs: { base: number, cand: number }, load: number | null, deltas: Record<string, number | null>, caps: any, bad: string[] }[],
 *   warnings: string[] }}
 */
export function evaluateSceneryDelta(
  results,
  { caps = SCENERY_DELTA_CAPS, requirePairs = true, strictJs = false } = {},
) {
  const violations = [];
  const rows = [];
  const warnings = [];
  const { groups, malformed } = groupSceneryPairs(results);
  for (const m of malformed) {
    violations.push({
      id: m.id,
      metric: "cặp kịch bản",
      actual: m.why,
      limit: "pair + role hợp lệ",
    });
  }
  if (groups.length === 0 && requirePairs) {
    violations.push({
      id: "(tất cả)",
      metric: "cặp kịch bản",
      actual: "không có cặp nào",
      limit: ">= 1 cặp nền / ứng viên",
    });
  }
  for (const g of groups) {
    const id = `${g.pair} (${g.tier}, ${g.cpu})`;
    const cap = caps?.[g.tier];
    // Tải máy cao nhất trong các lượt của cặp (báo cáo + cảnh báo; không phải vi phạm)
    const loads = [...g.base, ...g.cand].map((r) => r.loadAvg1).filter(isFiniteNum);
    const load = loads.length > 0 ? Math.max(...loads) : null;
    // Lượt CHƯA sẵn sàng (`ready === false`): vi phạm, không vào trung vị (ứng viên rơi về cây mặc định cho hiệu ~ 0 là xanh giả)
    let notReady = 0;
    for (const role of /** @type {const} */ (["base", "cand"])) {
      for (const r of g[role].filter((x) => x.ready === false)) {
        notReady++;
        violations.push({
          id: String(r.id ?? id),
          metric: `lượt đo ${role === "base" ? "nền" : "ứng viên"} chưa sẵn sàng`,
          actual: String(r.readyNote || "ready = false"),
          limit: "ready",
        });
      }
      g[role] = g[role].filter((x) => x.ready !== false);
    }
    const row = {
      pair: g.pair,
      tier: g.tier,
      cpu: g.cpu,
      runs: { base: g.base.length, cand: g.cand.length },
      load,
      deltas: {},
      caps: cap ?? null,
      bad: notReady > 0 ? ["lượt chưa sẵn sàng"] : [],
    };
    rows.push(row);
    if (load !== null && load > SCENERY_LOAD_WARN) {
      warnings.push(
        `${id}: tải máy ${load} > ${SCENERY_LOAD_WARN} lúc đo, JS p95 có thể nhiễu; đo lại khi máy rảnh (uptime < 2)`,
      );
    }
    if (!cap) {
      violations.push({
        id,
        metric: "bậc đồ hoạ",
        actual: g.tier,
        limit: Object.keys(caps ?? {}).join(" | "),
      });
      row.bad.push("bậc");
      continue;
    }
    if (g.base.length === 0 || g.cand.length === 0) {
      const thieu = g.base.length === 0 ? "nền (base)" : "ứng viên (cand)";
      violations.push({
        id,
        metric: "nửa cặp",
        actual: `thiếu ${thieu}`,
        limit: "cả nền và ứng viên",
      });
      row.bad.push("thiếu nửa cặp");
      continue;
    }
    for (const metric of METRICS) {
      const limit = cap[metric.cap];
      if (!isFiniteNum(limit) || limit < 0) {
        // Trần thiếu khoá / sai kiểu: so `delta > undefined` luôn false => xanh giả
        violations.push({
          id,
          metric: `trần của ${metric.label}`,
          actual: String(limit),
          limit: "số >= 0",
        });
        row.bad.push(`trần ${metric.label}`);
        continue;
      }
      const baseVals = g.base.map((r) => usable(metric, r[metric.key])).filter((v) => v !== null);
      const candVals = g.cand.map((r) => usable(metric, r[metric.key])).filter((v) => v !== null);
      // Lượt có số đo hỏng bị bỏ khỏi trung vị: nói rõ còn dùng được bao nhiêu / tổng (nit của B ở #2175), để thấy khi trung vị chỉ còn từ một lượt
      if (baseVals.length < g.base.length || candVals.length < g.cand.length) {
        warnings.push(
          `${id}: ${metric.label}: dùng được ${baseVals.length}/${g.base.length} lượt nền, ${candVals.length}/${g.cand.length} lượt ứng viên (lượt đo hỏng bị bỏ khỏi trung vị)`,
        );
      }
      const base = median(baseVals);
      const cand = median(candVals);
      if (base === null || cand === null) {
        row.deltas[metric.key] = null;
        violations.push({
          id,
          metric: `${metric.label} (thiếu số đo ${base === null ? "nền" : "ứng viên"})`,
          actual: "không đọc được",
          limit: `chênh lệch <= +${limit} ${metric.unit}`,
        });
        row.bad.push(`thiếu số đo ${metric.label}`);
        continue;
      }
      const delta = Number((cand - base).toFixed(metric.digits));
      row.deltas[metric.key] = delta;
      if (delta > limit) {
        // JS p95 là số duy nhất NHIỄU theo tải máy (đo 18/12: hiệu -1,0 .. +1,6 ms theo cả hai chiều ở tải 10-17, trong khi draw call +0 và heap trong +-0,6 MB tất định).
        // Tải máy biết được và cao quá thì vượt trần chỉ CẢNH BÁO (nhiễu, không phải chi phí thật); `strictJs` (runner rảnh) hoặc tải không biết thì vẫn là vi phạm.
        if (
          metric.key === "updateP95Ms" &&
          !strictJs &&
          load !== null &&
          load > SCENERY_LOAD_WARN
        ) {
          warnings.push(
            `${id}: ${metric.label} thêm ${delta} ${metric.unit} vượt trần +${limit} nhưng tải máy ${load} > ${SCENERY_LOAD_WARN}: coi là NHIỄU, không tính vi phạm (đo lại khi máy rảnh hoặc dùng --strict-js)`,
          );
          row.noisy = true;
        } else {
          violations.push({
            id,
            metric: `${metric.label} thêm so với nền`,
            actual: delta,
            limit: `+${limit} ${metric.unit}`,
          });
          row.bad.push(metric.label);
        }
      }
    }
  }
  return { ok: violations.length === 0, violations, rows, warnings };
}

/** Bản tóm tắt Markdown của cổng chênh lệch (nối vào job summary của GitHub Actions cạnh bảng của `perf-gate.mjs`). */
export function formatSceneryDeltaSummary(evaluation) {
  const f = (v, d = "?") => (v === undefined || v === null ? d : String(v));
  const sign = (v) => (v === undefined || v === null ? "?" : v > 0 ? `+${v}` : String(v));
  const lines = [
    "### Cảnh quan: chênh lệch ứng viên so với nền, đo CÙNG LƯỢT (`docs/THIET_KE_CANH_DA_DANG.md` mục 6.2)",
    "",
    evaluation.ok
      ? "✅ Mọi cặp nằm trong trần chênh lệch."
      : `❌ ${evaluation.violations.length} vi phạm.`,
    "",
    "| Cặp | Bậc | CPU | Lượt (nền / ứng viên) | Tải máy | JS p95 thêm (ms) | Draw call thêm | Heap giữ thêm (MB) | |",
    "|---|---|---|---|---|---|---|---|---|",
  ];
  for (const r of evaluation.rows) {
    const c = r.caps ?? {};
    lines.push(
      `| \`${r.pair}\` | ${r.tier} | ${r.cpu} | ${r.runs.base} / ${r.runs.cand} | ${f(r.load)} | ${sign(r.deltas.updateP95Ms)} / +${f(c.jsP95Ms)} | ${sign(r.deltas.drawCallsP95)} / +${f(c.drawCalls)} | ${sign(r.deltas.heapGcMb)} / +${f(c.heapGcMb)} | ${r.bad.length ? "❌ " + r.bad.join(", ") : r.noisy ? "⚠️ JS nhiễu (tải cao)" : "✅"} |`,
    );
  }
  for (const w of evaluation.warnings ?? []) lines.push("", `⚠️ ${w}`);
  if (!evaluation.ok) {
    lines.push("", "**Vi phạm:**");
    for (const v of evaluation.violations) {
      lines.push(`- \`${v.id}\`: ${v.metric} = ${v.actual} (giới hạn ${v.limit})`);
    }
  }
  lines.push(
    "",
    "Mỗi nửa cặp lấy TRUNG VỊ các lượt đo rồi trừ. Cổng chỉ so chênh lệch; trần tuyệt đối của JS p95 / draw call vẫn do bảng kịch bản thường ở trên canh. Báo cáo kèm `uptime` / tải máy lúc đo.",
  );
  return lines.join("\n") + "\n";
}
