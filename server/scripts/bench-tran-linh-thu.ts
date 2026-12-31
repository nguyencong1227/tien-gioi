// Một lệnh chạy lại được để đo tải trận pháp + linh thú khi bật cờ so với cờ tắt (mục 121, #3639).
// Không đổi ca mặc định của `bench.ts` và không đụng `bench-baseline.json`.
// Chạy: npm run bench:tran-linh-thu -w server [-- --seconds 60] [--map=lac_ha]
import { fileURLToPath } from "node:url";
import path from "node:path";
import { DEFAULT_MAP_ID, getMap, type GameMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { runBench, type BenchMode, type BenchResult } from "../src/perf/bench";

/** Ngân sách từ AGENTS.md (giữ nguyên, không nới). */
export const BENCH_BUDGETS = {
  tickMs: 10,
  huntBytesPerTick100: 520,
  crowdBytesPerTick100: 600,
} as const;

export interface TranLinhThuRow {
  mode: BenchMode;
  players: number;
  off: BenchResult;
  on: BenchResult;
}

export interface BudgetCheck {
  label: string;
  actual: string;
  limit: string;
  passed: boolean;
}

export function evaluateTranLinhThuBudgets(rows: readonly TranLinhThuRow[]): BudgetCheck[] {
  const checks: BudgetCheck[] = [];
  for (const r of rows) {
    const modeLabel = r.mode === "crowd" ? "đông (--crowd)" : "rải (hunt)";
    const tzBytes = r.on.tranZones?.bytesPerTickPerClient ?? 0;
    const totalBytes = r.on.patchBytes + tzBytes;
    checks.push({
      label: `Tick TB / p95 (${r.players} người, ${modeLabel}, cờ bật)`,
      actual: `${r.on.avgMs.toFixed(3)} / ${r.on.p95Ms.toFixed(3)} ms`,
      limit: `< ${BENCH_BUDGETS.tickMs} ms`,
      passed: r.on.avgMs < BENCH_BUDGETS.tickMs && r.on.p95Ms < BENCH_BUDGETS.tickMs,
    });
    if (r.players === 100) {
      const lim =
        r.mode === "crowd" ? BENCH_BUDGETS.crowdBytesPerTick100 : BENCH_BUDGETS.huntBytesPerTick100;
      checks.push({
        label: `Patch state 100 người (${modeLabel}, cờ bật)`,
        actual: `${r.on.patchBytes.toFixed(1)} byte/tick`,
        limit: `< ${lim} byte/tick`,
        passed: r.on.patchBytes < lim,
      });
      checks.push({
        label: `Tổng patch + TRAN_PHAP_ZONES_MSG 100 người (${modeLabel}, cờ bật)`,
        actual: `${totalBytes.toFixed(1)} byte/tick (${r.on.patchBytes.toFixed(1)} + ${tzBytes.toFixed(1)})`,
        limit: `< ${lim} byte/tick`,
        passed: totalBytes < lim,
      });
    }
  }
  return checks;
}

export function runTranLinhThuMatrix(
  seconds = 60,
  seed = 1,
  counts: readonly number[] = [10, 50, 100],
  map: GameMap = getMap(DEFAULT_MAP_ID)!,
): TranLinhThuRow[] {
  const rows: TranLinhThuRow[] = [];
  for (const mode of ["hunt", "crowd"] as const) {
    for (const players of counts) {
      const off = runBench(players, seconds, seed, mode, map, false);
      const on = runBench(players, seconds, seed, mode, map, false, { tranLinhThu: true });
      rows.push({ mode, players, off, on });
    }
  }
  return rows;
}

export function formatTranLinhThuReport(
  rows: readonly TranLinhThuRow[],
  seconds: number,
  mapName: string,
  mapId: string,
): string {
  const lines: string[] = [];
  lines.push(
    `Đo tải TRAN_PHAP + LINH_THU (${seconds}s = ${seconds * 20} tick, bản đồ ${mapName} \`${mapId}\`, mỗi người 1 linh thú cấp 3 đang theo + 1 trận đặt lại khi hết hạn)\n`,
  );
  lines.push("### 1. So sánh cờ TẮT / BẬT (CPU tick & byte/tick mỗi client)");
  lines.push("");
  lines.push(
    "| Ca | Người | Cờ | Tick TB (ms) | p95 (ms) | Max (ms) | Patch (B/tick) | TranZones (B/tick) | Tổng/client (B/tick) | Tổng (KB/s) |",
  );
  lines.push("|---|---:|---|---:|---:|---:|---:|---:|---:|---:|");
  for (const r of rows) {
    const modeLabel = r.mode === "crowd" ? "Đông (`--crowd`)" : "Rải (`hunt`)";
    const offTotal = r.off.patchBytes;
    const tz = r.on.tranZones;
    const tzB = tz?.bytesPerTickPerClient ?? 0;
    const onTotal = r.on.patchBytes + tzB;
    lines.push(
      `| ${modeLabel} | ${r.players} | Tắt | ${r.off.avgMs.toFixed(3)} | ${r.off.p95Ms.toFixed(3)} | ${r.off.maxMs.toFixed(2)} | ${r.off.patchBytes.toFixed(1)} | 0.0 | ${offTotal.toFixed(1)} | ${((offTotal * 20) / 1024).toFixed(2)} |`,
    );
    lines.push(
      `| ${modeLabel} | ${r.players} | Bật | ${r.on.avgMs.toFixed(3)} | ${r.on.p95Ms.toFixed(3)} | ${r.on.maxMs.toFixed(2)} | ${r.on.patchBytes.toFixed(1)} | ${tzB.toFixed(1)} | ${onTotal.toFixed(1)} | ${((onTotal * 20) / 1024).toFixed(2)} |`,
    );
  }
  lines.push("");
  lines.push(
    "### 2. Đo riêng `TRAN_PHAP_ZONES_MSG` khi cờ BẬT (trạng thái ổn định, `durationS = 300 s`)",
  );
  lines.push("");
  lines.push(
    "| Ca | Người | Đặt lại (lần) | Broadcast cả phòng (lần) | Số trận TB/gói | Gói TB (byte) | Gói Max (byte) | Mỗi client (B/tick) | Mỗi client (KB/s) | Tổng egress phòng (KB/s) |",
  );
  lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
  for (const r of rows) {
    const tz = r.on.tranZones;
    if (!tz) continue;
    const modeLabel = r.mode === "crowd" ? "Đông (`--crowd`)" : "Rải (`hunt`)";
    lines.push(
      `| ${modeLabel} | ${r.players} | ${tz.replaces} | ${tz.broadcasts} | ${tz.avgZonesPerPacket.toFixed(1)} | ${Math.round(tz.avgPacketBytes)} | ${tz.maxPacketBytes} | ${tz.bytesPerTickPerClient.toFixed(1)} | ${tz.kbPerSecPerClient.toFixed(2)} | ${tz.serverEgressKbPerSec.toFixed(1)} |`,
    );
  }
  lines.push("");
  lines.push("### 3. Đối chiếu ngân sách AGENTS.md");
  lines.push("");
  lines.push("| Chỉ tiêu | Thực đo | Ngân sách | Kết luận |");
  lines.push("|---|---|---|---|");
  for (const c of evaluateTranLinhThuBudgets(rows)) {
    lines.push(`| ${c.label} | ${c.actual} | ${c.limit} | ${c.passed ? "ĐẠT" : "VƯỢT"} |`);
  }
  return lines.join("\n");
}

function argNum(name: string, def: number): number {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? Number(process.argv[i + 1]) : def;
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  adoptTiledMapFiles();
  const seconds = argNum("seconds", 60);
  const mapArg = process.argv.find((a) => a.startsWith("--map="));
  const mapId = mapArg ? mapArg.slice(6) : DEFAULT_MAP_ID;
  const map = getMap(mapId) ?? getMap(DEFAULT_MAP_ID)!;
  const rows = runTranLinhThuMatrix(seconds, 1, [10, 50, 100], map);
  console.log(formatTranLinhThuReport(rows, seconds, map.def.name, map.def.id));
}
