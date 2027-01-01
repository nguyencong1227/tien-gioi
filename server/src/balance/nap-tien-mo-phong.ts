// Mô phỏng cân bằng nạp tiền (QUYET_DINH_M3 mục 142, issue #3713 — Dev D, CHỈ tài liệu).
//
// Đo ba số cốt lõi để thiết kế bảng giá / trần mua nhóm (d) "đồ mạnh":
//   A. Đóng góp trang bị vào chỉ số theo cảnh giới (atk / máu): đòn bẩy PK của "mặc đủ đồ tốt nhất".
//   B. Duel THẬT (duelOnce) ở Kim Đan: người mặc đủ bộ tốt nhất vs người chưa có bộ — khoảng cách sức PK thật.
//   C. Thu nhập Linh thạch / giờ khi săn quái tốt nhất mỗi cảnh giới: nền tính lạm phát khi bán LT trực tiếp.
//
// CHỈ đọc công thức / dữ liệu từ `shared/` và `simulate.ts` / `pk.ts`; KHÔNG đổi mã game.
// Chạy: `npm run nap-tien-mo-phong -w server` (ghi docs/NAP_TIEN_MO_PHONG.md; thêm `--stdout` để chỉ in).
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";
import {
  REALMS,
  WILD_MONSTERS,
  RECIPES,
  sellPrice,
  type MonsterKind,
  statsFor,
} from "@tien-gioi/shared";
import { bestGear, bestOption, monsterEconomy, simulate, minutesToFinish } from "./simulate";
import { summarizeDuels } from "./pk";

/** Cảnh giới đại diện để đo (bỏ Phàm Nhân — chưa có trang bị; bỏ các bậc quá cao chưa có nội dung). */
const DEMO_REALMS = [1, 2, 3, 4]; // Luyện Khí, Trúc Cơ, Kim Đan, Nguyên Anh

const MONSTER_INDEX = new Map<string, MonsterKind>(WILD_MONSTERS.map((m) => [m.id, m]));

/** Tầng đầu / giữa / cuối của một cảnh giới. */
function tiersOf(realm: number): number[] {
  const n = REALMS[realm].tiers.length;
  return [...new Set([0, Math.floor((n - 1) / 2), n - 1])];
}

/**
 * Tổng chi (Linh thạch) rèn bộ trang bị tốt nhất đủ cảnh giới (mọi ô công khai): phí `coin` + giá trị nguyên liệu
 * (nguyên liệu × giá bán). Đồ RÈN ở Thợ rèn (KHÔNG mua trực tiếp), nên chi = phí + nguyên liệu.
 */
function bestGearForgeCost(
  realm: number,
  tier: number,
): { fee: number; mat: number; total: number } {
  const eq = bestGear(realm, tier);
  let fee = 0;
  let mat = 0;
  for (const id of Object.values(eq)) {
    const recipe = RECIPES.find((r) => r.output.itemId === id);
    if (!recipe) continue;
    fee += recipe.coin ?? 0;
    for (const inp of recipe.inputs) mat += inp.qty * sellPrice(inp.itemId);
  }
  return { fee, mat, total: fee + mat };
}

interface GearRow {
  label: string;
  baseAtk: number;
  baseHp: number;
  gearAtk: number;
  gearHp: number;
  atkRatio: number;
  hpRatio: number;
  forgeFee: number;
  forgeMat: number;
  forgeCost: number;
  coinPerHour: number;
  /** Giờ săn quái tốt nhất để tự kiếm nổi chi rèn cả bộ (forgeCost / coinPerHour); Infinity nếu không săn được. */
  selfForgeHours: number;
}

/** A + C: đóng góp trang bị + thu nhập, từng bậc đại diện. */
function gearAndIncomeRows(): GearRow[] {
  const rows: GearRow[] = [];
  for (const realm of DEMO_REALMS) {
    for (const tier of tiersOf(realm)) {
      const base = statsFor(realm, tier);
      const full = statsFor(realm, tier, bestGear(realm, tier));
      const coinPerHour = (() => {
        const o = bestOption(realm, tier);
        if (o.source === "đả tọa") return 0; // đả tọa không rơi LT
        const eco = monsterEconomy(MONSTER_INDEX.get(o.source)!, realm, tier);
        return eco?.totalCoinPerHour ?? 0;
      })();
      const { fee: forgeFee, mat: forgeMat, total: forgeCost } = bestGearForgeCost(realm, tier);
      rows.push({
        label: `${REALMS[realm].name} ${REALMS[realm].tiers[tier] ?? ""}`.trim(),
        baseAtk: base.atk,
        baseHp: base.maxHp,
        gearAtk: full.atk - base.atk,
        gearHp: full.maxHp - base.maxHp,
        atkRatio: base.atk > 0 ? full.atk / base.atk : 1,
        hpRatio: base.maxHp > 0 ? full.maxHp / base.maxHp : 1,
        forgeFee,
        forgeMat,
        forgeCost,
        coinPerHour,
        selfForgeHours: coinPerHour > 0 ? forgeCost / coinPerHour : Number.POSITIVE_INFINITY,
      });
    }
  }
  return rows;
}

interface DuelAnchor {
  label: string;
  /** WinRate của người MẶC ĐỦ bộ tốt nhất trong trận với người KHÔNG có bộ Kim Đan (trung bình hai thứ tự). */
  fullVsNoneWinRate: number;
  /** Giây trận khi người mặc đủ bộ đánh người KHÔNG có bộ (≈ thời gian none sống trước full). */
  fullSeconds: number;
  noneSeconds: number;
}

/**
 * B: duel thật ở Kim Đan — mặc đủ bộ tốt nhất so với KHÔNG có bộ Kim Đan nào (gearUpTo 0).
 * Thêm baseline full-vs-full (hai người bằng đồ) ở sơ kỳ làm mốc 50 % để so.
 */
function kimDanDuelAnchors(): DuelAnchor[] {
  const out: DuelAnchor[] = [];
  for (const tier of tiersOf(3)) {
    const label = `${REALMS[3].name} ${REALMS[3].tiers[tier] ?? ""}`.trim();
    const full = { realm: 3, tier };
    const none = { realm: 3, tier, gearUpTo: 0 };
    const ab = summarizeDuels(full, none, 20); // full trước
    const ba = summarizeDuels(none, full, 20); // none trước
    const fullWinRate = (ab.winRate + (1 - ba.winRate)) / 2;
    out.push({
      label,
      fullVsNoneWinRate: fullWinRate,
      fullSeconds: ab.median,
      noneSeconds: ba.median,
    });
  }
  return out;
}

/** Baseline: hai người CÙNG mặc đủ bộ Kim Đan sơ kỳ — mốc công bằng (~50 %, PK_TARGET 25-45 s). */
function baselineDuel(): { winRate: number; seconds: number } {
  const s = summarizeDuels({ realm: 3, tier: 0 }, { realm: 3, tier: 0 }, 20);
  return { winRate: s.winRate, seconds: s.median };
}

function fmtHours(h: number): string {
  if (!Number.isFinite(h)) return "∞ (không săn được)";
  if (h < 1) return `${(h * 60).toFixed(0)} phút`;
  return `${h.toFixed(1)} giờ`;
}

function fmtTime(min: number): string {
  if (min < 60) return `${Math.round(min)} phút`;
  return `${(min / 60).toFixed(1)} giờ`;
}

function render(): string {
  const rows = gearAndIncomeRows();
  const anchors = kimDanDuelAnchors();
  const base = baselineDuel();
  const sim = simulate(4);
  const lines: string[] = [];
  lines.push("# Nạp tiền — số đo cân bằng (mục 142, issue #3713)");
  lines.push("");
  lines.push(
    "> Sinh từ `server/src/balance/nap-tien-mo-phong.ts`. Chỉ số / quái / thu nhập từ `shared/` + `simulate.ts` + `pk.ts`. File KHÔNG đổi mã game.",
  );
  lines.push("");
  lines.push(
    "## A. Đóng góp trang bị vào chỉ số + chi rèn bộ tốt nhất + thời gian tự kiếm nổi chi (solo săn quái tốt nhất)",
  );
  lines.push("");
  lines.push(
    "| Bậc | Máu gốc | Atk gốc | Máu từ đồ | Atk từ đồ | Atk nhân | Máu nhân | Phí rèn (LT) | LT nguyên liệu | Tổng chi bộ (LT) | LT/giờ săn | Giờ tự kiếm chi |",
  );
  lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
  for (const r of rows) {
    lines.push(
      `| ${r.label} | ${r.baseHp} | ${r.baseAtk} | ${r.gearHp} | ${r.gearAtk} | ${r.atkRatio.toFixed(2)}× | ${r.hpRatio.toFixed(2)}× | ${r.forgeFee} | ${r.forgeMat} | ${r.forgeCost} | ${r.coinPerHour.toFixed(0)} | ${fmtHours(r.selfForgeHours)} |`,
    );
  }
  lines.push("");
  lines.push("## B. Duel thật ở Kim Đan: mặc đủ bộ tốt nhất so với KHÔNG có bộ Kim Đan");
  lines.push("");
  lines.push(
    "| Bậc | WinRate người mặc đủ bộ | Giây trận (đủ bộ đánh không bộ) | Giây trận (không bộ đánh đủ bộ) |",
  );
  lines.push("|---|---:|---:|---:|");
  for (const a of anchors) {
    lines.push(
      `| ${a.label} | ${(a.fullVsNoneWinRate * 100).toFixed(0)}% | ${a.fullSeconds.toFixed(1)} | ${a.noneSeconds.toFixed(1)} |`,
    );
  }
  lines.push("");
  lines.push(
    `Baseline (hai người CÙNG mặc đủ bộ Kim Đan sơ kỳ): winRate **${(base.winRate * 100).toFixed(0)}%**, trận **${base.seconds.toFixed(1)} s** — mốc công bằng.`,
  );
  lines.push("");
  lines.push("## C. Thời gian lên cảnh giới (nền, KHÔNG nạp — từ `simulate`)");
  lines.push("");
  lines.push(`- Hết Luyện Khí: **${fmtTime(minutesToFinish(sim, 1))}**`);
  lines.push(`- Hết Trúc Cơ: **${fmtTime(minutesToFinish(sim, 2))}**`);
  lines.push(`- Hết Kim Đan: **${fmtTime(minutesToFinish(sim, 3))}**`);
  lines.push(`- Hết Nguyên Anh: **${fmtTime(minutesToFinish(sim, 4))}**`);
  lines.push("");
  return lines.join("\n");
}

function main(): void {
  const argv = process.argv;
  const here = dirname(fileURLToPath(import.meta.url));
  const out = argv.includes("--stdout")
    ? null
    : resolve(here, "../../../docs/NAP_TIEN_MO_PHONG.md");
  const md = render();
  if (out) {
    writeFileSync(out, md.endsWith("\n") ? md : md + "\n");
    console.log(`Đã ghi ${out} (${md.length} ký tự)`);
  } else {
    console.log(md);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
