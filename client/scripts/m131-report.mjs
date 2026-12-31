// Hàm thuần cho mốc đo mục 131 điểm 6 (#3575): phân loại tài nguyên tải lần đầu, nhóm bộ nhớ texture VRAM,
// và định dạng bảng Markdown cho `docs/HIEU_NANG_DI_DONG.md` (không Chrome, không mạng, có test `m131-report.test.ts`).

/** Phân loại một yêu cầu mạng vào nhóm tải lần đầu (`js` / `css` / `image` / `json` / `font` / `other`). */
export function classifyAssetKind(url = "", mimeType = "") {
  const cleanUrl = String(url).split(/[?#]/)[0].toLowerCase();
  const mime = String(mimeType).toLowerCase();
  if (mime.includes("javascript") || /\.(m?js)$/.test(cleanUrl)) return "js";
  if (mime.includes("css") || cleanUrl.endsWith(".css")) return "css";
  if (mime.startsWith("image/") || /\.(png|webp|jpg|jpeg|gif|svg|ico)$/.test(cleanUrl))
    return "image";
  if (mime.includes("json") || /\.(json|webmanifest)$/.test(cleanUrl)) return "json";
  if (mime.includes("font") || /\.(woff2?|ttf|otf)$/.test(cleanUrl)) return "font";
  return "other";
}

/** Tổng hợp dung lượng tải lần đầu từ danh sách `{ url, mimeType, transferBytes }` đã hoàn tất. */
export function summarizeFirstLoad(entries) {
  const byType = {
    js: { count: 0, kb: 0, bytes: 0 },
    css: { count: 0, kb: 0, bytes: 0 },
    image: { count: 0, kb: 0, bytes: 0 },
    json: { count: 0, kb: 0, bytes: 0 },
    font: { count: 0, kb: 0, bytes: 0 },
    other: { count: 0, kb: 0, bytes: 0 },
  };
  let totalBytes = 0;
  let requests = 0;
  for (const e of entries ?? []) {
    const bytes = Number.isFinite(e?.transferBytes) && e.transferBytes > 0 ? e.transferBytes : 0;
    const kind = classifyAssetKind(e?.url, e?.mimeType);
    byType[kind].count++;
    byType[kind].bytes += bytes;
    totalBytes += bytes;
    requests++;
  }
  const cleanByType = {};
  for (const [k, v] of Object.entries(byType)) {
    cleanByType[k] = {
      count: v.count,
      kb: Number((v.bytes / 1024).toFixed(1)),
    };
  }
  return {
    requests,
    transferBytes: Math.round(totalBytes),
    transferKb: Number((totalBytes / 1024).toFixed(1)),
    transferMb: Number((totalBytes / 1048576).toFixed(2)),
    byType: cleanByType,
  };
}

/** Phân loại khóa texture Phaser để theo dõi nhóm nào phình lên khi mở rộng bản đồ (mục 131). */
export function classifyTextureGroup(key) {
  const k = String(key ?? "").toLowerCase();
  if (k.startsWith("avatar-page-")) return "avatarPages";
  if (k.startsWith("ground") || k.startsWith("gnd") || k.includes("tilemap")) return "ground";
  if (
    k.startsWith("decor") ||
    k.startsWith("scenery") ||
    k.startsWith("cay") ||
    k.startsWith("nha") ||
    k.startsWith("ky-canh") ||
    k.startsWith("khu-dan-cu") ||
    k.includes("canh-quan")
  )
    return "decorScenery";
  if (
    k.includes("atlas") ||
    k.includes("tileset") ||
    k.startsWith("quai") ||
    k.startsWith("npc") ||
    k.startsWith("trum") ||
    k.startsWith("mon") ||
    k.startsWith("avatar-")
  )
    return "atlasAndSprites";
  return "other";
}

/**
 * Biểu thức chạy trong trang web: quét `window.__scene.textures.list` để tính tổng số texture,
 * tổng byte VRAM ước tính (`width * height * 4`), và phân rã theo nhóm.
 */
export const TEXTURE_VRAM_JS = `(() => {
  const list = window.__scene && window.__scene.textures && window.__scene.textures.list;
  if (!list) return null;
  const rows = [];
  for (const [key, tex] of Object.entries(list)) {
    const sources = Array.isArray(tex && tex.source) ? tex.source : [];
    let bytes = 0;
    for (const s of sources) {
      if (s && s.width > 0 && s.height > 0) bytes += s.width * s.height * 4;
    }
    if (bytes === 0 && tex && tex.frames && tex.frames.__BASE__ && tex.frames.__BASE__.source) {
      const s = tex.frames.__BASE__.source;
      if (s.width > 0 && s.height > 0) bytes += s.width * s.height * 4;
    }
    rows.push({ key, bytes });
  }
  return JSON.stringify(rows);
})()`;

/** Tổng hợp kết quả `TEXTURE_VRAM_JS` thành `{ count, vramBytes, vramMb, byGroup }`. */
export function summarizeTextureVram(rawJson) {
  let rows;
  try {
    rows = JSON.parse(String(rawJson ?? "null"));
  } catch {
    return null;
  }
  if (!Array.isArray(rows)) return null;
  const groups = {
    avatarPages: { count: 0, bytes: 0 },
    ground: { count: 0, bytes: 0 },
    decorScenery: { count: 0, bytes: 0 },
    atlasAndSprites: { count: 0, bytes: 0 },
    other: { count: 0, bytes: 0 },
  };
  let totalBytes = 0;
  for (const r of rows) {
    const b = Number.isFinite(r?.bytes) && r.bytes > 0 ? r.bytes : 0;
    const g = classifyTextureGroup(r?.key);
    groups[g].count++;
    groups[g].bytes += b;
    totalBytes += b;
  }
  const byGroup = {};
  for (const [k, v] of Object.entries(groups)) {
    byGroup[k] = {
      count: v.count,
      vramMb: Number((v.bytes / 1048576).toFixed(2)),
    };
  }
  return {
    count: rows.length,
    vramBytes: totalBytes,
    vramMb: Number((totalBytes / 1048576).toFixed(2)),
    byGroup,
  };
}

/** Định dạng bảng Markdown hoàn chỉnh cho khối `PERF-M131` trong `docs/HIEU_NANG_DI_DONG.md`. */
export function formatM131Markdown(report) {
  const sv = report.server;
  const cl = report.client;
  const fl = cl.firstLoad;
  const tx = cl.textures;

  const lines = [
    `**Mốc đo TRƯỚC khi mở rộng bản đồ** (ghi lúc \`${report.timestamp}\`, commit \`${report.commit ?? "?"}\`; lệnh chạy lại duy nhất: \`npm run perf:m131 -- --write\`, dữ liệu thô: \`docs/perf-m131-baseline.json\`).`,
    "",
    "#### 1. Tải máy chủ: 20 bot mỗi bản đồ thường, mọi bản đồ chạy đồng thời (1 tiến trình Colyseus thật)",
    "",
    "| Chỉ số máy chủ | Mốc hiện tại (TRƯỚC mở rộng) | Ghi chú |",
    "|---|---|---|",
    `| Quy mô chạy thật | **${sv.mapCount} bản đồ × ${sv.botsPerMap} bot = ${sv.totalBots} bot** (${sv.totalMonsters} quái) | Cổng dev \`${sv.port}\`, cửa sổ đo ${sv.durationSec} s |`,
    `| Tick tổng tiến trình (gom theo cửa sổ 50 ms) | TB **${sv.tickProcessMs.avgMs} ms** / p95 **${sv.tickProcessMs.p95Ms} ms** / Max **${sv.tickProcessMs.maxMs} ms** | ${sv.tickProcessMs.count} cửa sổ; ngân sách \`< 10 ms\` |`,
    `| Tick từng phòng đơn lẻ | TB **${sv.tickPerRoomMs.avgMs} ms** / p95 **${sv.tickPerRoomMs.p95Ms} ms** / Max **${sv.tickPerRoomMs.maxMs} ms** | ${sv.tickPerRoomMs.count} mẫu \`WorldRoom.update\` |`,
    `| Byte patch mỗi client (TB toàn bộ ${sv.totalBots} bot) | **${sv.patchAvgBytesPerTick} byte/tick** (**${sv.rxAvgKbPerSec} KB/s**) | Đo trên byte WebSocket thực nhận |`,
    `| RAM tiến trình (RSS) | Cơ sở ${sv.ram.baseRssMb} MB → đủ phòng ${sv.ram.afterRoomsRssMb} MB → cuối đo **${sv.ram.endRssMb} MB** (+${sv.ram.deltaRssMb} MB, ~${sv.ram.mbPerRoom} MB/phòng) | V8 \`heapUsed\`: ${sv.ram.endHeapUsedMb} MB |`,
    "",
    "<details>",
    `<summary>Chi tiết từng bản đồ (${sv.rooms.length} bản đồ thường)</summary>`,
    "",
    "| Bản đồ | Cỡ hiện tại (ô) | Số bot | Quái | Patch TB (byte/tick) | RX (KB/s) |",
    "|---|---|---:|---:|---:|---:|",
    ...sv.rooms.map(
      (r) =>
        `| ${r.name} (\`${r.mapId}\`) | ${r.tilesW}×${r.tilesH} | ${r.players} | ${r.monsters} | ${r.patchBytesPerTick} | ${r.rxKbPerSec} |`,
    ),
    "",
    "</details>",
    "",
    "#### 2. Máy giả lập điện thoại bậc Thấp ở Lạc Hà Trấn với 20 bot",
    "",
    "| Chỉ số client (`lac_ha`, `low`, CPU `4x`, `390×844` DPR 2, tải lạnh) | Mốc hiện tại (TRƯỚC mở rộng) | Ghi chú |",
    "|---|---|---|",
    `| Bộ dựng hình & vào thế giới (TTG) | ${cl.rendererLabel} · TTG **${cl.ttgSec} s** | \`?map=lac_ha&crowd=20&looks=many&visual=1&weather=1&fog=1&water=1\` |`,
    `| JS update p95 | **${cl.jsP95Ms} ms** (ngân sách \`<= ${cl.jsBudgetMs} ms\`, FPS ${cl.fpsAvg}) | 20 bot đi lại / đổi hướng / chém 10 s |`,
    `| Draw call (TB / p95) | **${cl.drawCallsAvg ?? "?"} / ${cl.drawCallsP95 ?? "?"}** (trần bậc Thấp \`<= ${cl.drawCallBudget}\`) | ${cl.drawCallFrames} khung có vẽ |`,
    `| Bộ nhớ texture (VRAM ước tính) | **${tx.vramMb} MB** (${tx.count} texture) | \`atlas/sprite\` ${tx.byGroup.atlasAndSprites.vramMb} MB, \`ground\` ${tx.byGroup.ground.vramMb} MB, \`decor/scenery\` ${tx.byGroup.decorScenery.vramMb} MB, \`avatar-page\` ${tx.byGroup.avatarPages.vramMb} MB, \`other\` ${tx.byGroup.other.vramMb} MB |`,
    `| Dung lượng tải lần đầu (tải lạnh, nén gzip) | **${fl.transferKb} KB** (**${fl.transferMb} MB**, ${fl.requests} yêu cầu) | JS ${fl.byType.js.kb} KB (${fl.byType.js.count}), Ảnh ${fl.byType.image.kb} KB (${fl.byType.image.count}), JSON ${fl.byType.json.kb} KB (${fl.byType.json.count}), CSS ${fl.byType.css.kb} KB, Font ${fl.byType.font.kb} KB |`,
    `| JS Heap (trước / sau ép GC) | ${cl.heapMb} MB / **${cl.heapGcMb} MB** | ${cl.avatarStore ? `Kho lớp ${cl.avatarStore.ramMb}/${cl.avatarStore.capMb} MB (${cl.avatarStore.sheets} tờ, bỏ ${cl.avatarStore.totalEvicted})` : "—"} |`,
  ];
  return lines.join("\n");
}
