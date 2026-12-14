// ĐỘT BIẾN CÓ HỆ THỐNG các hàm tiền (Linh thạch) / đồ: đo xem bộ test có REAL sự bắt được lỗi không.
// CHỈ chạy tay (KHÔNG vào npm test / CI). Quy tắc (issue #1107):
//   - Kiểm `git status` SẠCH trước khi bắt; từ chối chạy nếu còn sửa chưa commit.
//   - Mỗi đột biến: áp vào mã THẬT → chạy test liên quan → ghi KẾT QUẢ (bị giết / sống sót) → `git checkout -- <file>` hoàn tác.
//   - "Bị giết" = test ĐỎ (bắt được lỗi). "Sống sót" = test VẪN XANH (test bỏ lọt) → phải viết test giết nó.
// Chạy:  node server/scripts/mutate-money.mjs [tên-nhóm-tùy-chọn]   (không đối số = chạy MỌI nhóm)
// Kết quả in ra STDOUT + ghi tệp `tmp/mutate-money/<stamps>.json` (tệp sinh ra, KHÔNG commit).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const REL = (p) => p; // đường dẫn tương đối repo (script chạy từ gốc)

/** Đột biến: thay chuỗi `find` (xuất hiện ĐÚNG một lần trong `file`) bằng `replace`, rồi chạy `test` (pattern vitest). */
const MUTATIONS = [
  // ── VÍ (wallet.ts) — ưu tiên rủi ro cao nhất ────────────────────────────────
  {
    grp: "vi",
    file: "server/src/systems/wallet.ts",
    find: "  c.coin = next;\n  sendWallet(w, sid, delta);",
    replace: "  sendWallet(w, sid, delta);", // QUÊN ghi số dư mới → số dư không đổi
    test: "server/src/systems/wallet.test.ts",
    note: "changeCoin: bỏ `c.coin = next` (không ghi số dư)",
  },
  {
    grp: "vi",
    file: "server/src/systems/wallet.ts",
    find: "  if (delta === 0) return 0;\n  c.coin = next;",
    replace: "  c.coin = next;", // bỏ sớm khi không đổi → vẫn gửi tin gained=0 vô nghĩa
    test: "server/src/systems/wallet.test.ts",
    note: "changeCoin: bỏ `if (delta === 0) return 0` (vẫn gửi tin khi không đổi)",
  },
  {
    grp: "vi",
    file: "server/src/systems/wallet.ts",
    find: "  sendWallet(w, sid, delta);",
    replace: "  sendWallet(w, sid);", // quên `gained` → tin đồng bộ thiếu phần vừa đổi
    test: "server/src/systems/wallet.test.ts",
    note: "changeCoin: bỏ `gained` khi gửi wallet",
  },
  {
    grp: "vi",
    file: "server/src/systems/wallet.ts",
    find: "Math.abs(delta) >= w.auditCoinMin",
    replace: "Math.abs(delta) <= w.auditCoinMin", // đảo chiều ngưỡng kiểm toán
    test: "server/src/systems/wallet.test.ts",
    note: "changeCoin: đảo `>=` thành `<=` ở ngưỡng audit",
  },
  {
    grp: "vi",
    file: "server/src/systems/wallet.ts",
    find: "if (!c || !Number.isInteger(amount) || amount <= 0 || c.coin < amount) return false;",
    replace:
      "if (!c || !Number.isInteger(amount) || amount <= 0 || c.coin <= amount) return false;", // `<=` cho phép tiêu hết rồi âm
    test: "server/src/systems/wallet.test.ts",
    note: "trySpendCoin: `c.coin < amount` → `<=` (cho tiêu hết sai)",
  },
  {
    grp: "vi",
    file: "server/src/systems/wallet.ts",
    find: "!Number.isInteger(amount) || amount <= 0 || c.coin < amount",
    replace: "!Number.isInteger(amount) || c.coin < amount", // bỏ kiểm `amount <= 0` → tiêu số âm / 0
    test: "server/src/systems/wallet.test.ts",
    note: "trySpendCoin: bỏ kiểm `amount <= 0`",
  },
  {
    grp: "vi",
    file: "server/src/systems/wallet.ts",
    find: "  if (!Number.isInteger(total) || total <= 0) return out;",
    replace: "  if (!Number.isInteger(total) || total < 0) return out;", // 0 không còn bị từ chối
    test: "server/src/systems/wallet.test.ts",
    note: "splitCoin: `total <= 0` → `< 0` (khoản 0 không rỗng)",
  },
  {
    grp: "vi",
    file: "server/src/systems/wallet.ts",
    find: "const eligible = [...weights].filter(([, wt]) => Number.isFinite(wt) && wt > 0);",
    replace: "const eligible = [...weights].filter(([, wt]) => Number.isFinite(wt) && wt >= 0);", // trọng số 0 lọt vào
    test: "server/src/systems/wallet.test.ts",
    note: "splitCoin: `wt > 0` → `>= 0` (trọng số 0 lọt)",
  },
  {
    grp: "vi",
    file: "server/src/systems/wallet.ts",
    find: "  parts.sort((a, b) => b.rem - a.rem || a.tie - b.tie);",
    replace: "  parts.sort((a, b) => a.rem - b.rem || a.tie - b.tie);", // đảo thứ tự phần dư → người đầu luôn trúng phần lẻ
    test: "server/src/systems/wallet.test.ts",
    note: "splitCoin: đảo comparator phần dư (người đầu luôn trúng lẻ)",
  },
  // ── CỬA HÀNG (shop.ts) — ưu tiên rủi ro cao thứ 2 ────────────────────────────
  {
    grp: "shop",
    file: "server/src/systems/shop.ts",
    find: "if (r.c.coin < total) return toast",
    replace: "if (r.c.coin < 0) return toast", // kiểm đủ tiền bị vô hiệu → mua free khi thiếu tiền
    test: "server/src/systems/shop.test.ts",
    note: "buy: `r.c.coin < total` → `< 0` (bỏ kiểm đủ tiền)",
  },
  {
    grp: "shop",
    file: "server/src/systems/shop.ts",
    find: "!exchangeItems(r.c.inv, [], [{ itemId, qty }])",
    replace: "false", // bỏ kiểm túi đầy → mua khi túi đầy
    test: "server/src/systems/shop.test.ts",
    note: "buy: bỏ kiểm `exchangeItems` (túi đầy vẫn mua)",
  },
  {
    grp: "shop",
    file: "server/src/systems/shop.ts",
    find: "trySpendCoin(w, sid, total)",
    replace: "trySpendCoin(w, sid, 0)", // trừ 0 thay total → nhận đồ free
    test: "server/src/systems/shop.test.ts",
    note: "buy: `trySpendCoin(total)` → `trySpendCoin(0)` (không trừ tiền)",
  },
  {
    grp: "shop",
    file: "server/src/systems/shop.ts",
    find: "if (!(total > 0)) return;",
    replace: "if (!(total < 0)) return;", // total luôn >0 → luôn return, không bao giờ mua được
    test: "server/src/systems/shop.test.ts",
    note: "buy: `!(total > 0)` → `!(total < 0)` (chặn mọi mua)",
  },
  {
    grp: "shop",
    file: "server/src/systems/shop.ts",
    find: "if (qty > s.qty)",
    replace: "if (qty < s.qty)", // đảo: bán nhiều hơn đang có
    test: "server/src/systems/shop.test.ts",
    note: "sell: `qty > s.qty` → `<` (bán quá số có)",
  },
  {
    grp: "shop",
    file: "server/src/systems/shop.ts",
    find: "if (r.c.coin + total > COIN_CAP)",
    replace: "if (r.c.coin + total < 0)", // bỏ kiểm ví tràn → bán mất đồ lấy tiền bị cắt
    test: "server/src/systems/shop.test.ts",
    note: "sell: bỏ kiểm `coin + total > COIN_CAP` (ví tràn)",
  },
  {
    grp: "shop",
    file: "server/src/systems/shop.ts",
    find: "if (unit <= 0)",
    replace: "if (unit >= 0)", // đảo: bán được đồ không bán được (giá 0)
    test: "server/src/systems/shop.test.ts",
    note: "sell: `unit <= 0` → `>= 0` (bán đồ giá 0)",
  },
  {
    grp: "shop",
    file: "server/src/systems/shop.ts",
    find: "if (!s || !validQty(qty)) return;",
    replace: "if (!s || validQty(qty)) return;", // đảo validQty: từ chối số lượng hợp lệ
    test: "server/src/systems/shop.test.ts",
    note: "sell: đảo `!validQty(qty)` (từ chối qty hợp lệ)",
  },
];

// ── phần chạy ────────────────────────────────────────────────────────────────
function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
}

// "Sạch" = KHÔNG có tệp TRACKED nào bị sửa/chưa commit (để `git checkout -- <file>` hoàn tác đột biến an toàn).
// Tệp untracked mới (chính script, docs kết quả) KHÔNG tính — chúng không cản hoàn tác theo tệp.
function dirty() {
  return (
    git(["status", "--porcelain"])
      .split("\n")
      .filter((l) => l.trim() && !l.startsWith("??")).length > 0
  );
}

function runVitest(pattern) {
  try {
    execFileSync("npx", ["vitest", "run", pattern], {
      cwd: ROOT,
      stdio: "pipe",
      encoding: "utf8",
    });
    return { passed: true };
  } catch (e) {
    return { passed: false, out: (e.stdout || "") + (e.stderr || "") };
  }
}

function main() {
  if (dirty()) {
    console.error(
      "❌ git status KHÔNG sạch — commit / stash hết sửa trước khi đột biến (quy tắc #1107).",
    );
    process.exit(2);
  }
  const only = process.argv[2];
  const groups = MUTATIONS.map((m) => m.grp);
  const selected = MUTATIONS.filter((m) => !only || m.grp === only);
  if (selected.length === 0) {
    console.error(
      `Không có đột biến nào cho nhóm "${only}". Có: ${[...new Set(groups)].join(", ")}`,
    );
    process.exit(2);
  }

  const rows = [];
  for (const m of selected) {
    const abs = join(ROOT, m.file);
    const src = readFileSync(abs, "utf8");
    const hits = src.split(m.find).length - 1;
    if (hits !== 1) {
      console.log(`⚠️  BỎ LOẠI ${m.note}: chuỗi tìm thấy ${hits} lần (cần đúng 1) — KHÔNG áp.`);
      rows.push({ ...m, result: "SKIP", reason: `find xuất hiện ${hits} lần` });
      continue;
    }
    writeFileSync(abs, src.replace(m.find, m.replace));
    const r = runVitest(m.test);
    // Hoàn tác ĐÚNG tệp này ngay sau mỗi đột biến (đừng để lại sửa chưa commit).
    git(["checkout", "--", m.file]);
    // mutation bị "giết" khi test ĐỎ (passed=false); "sống sót" khi test VẪN XANH.
    const result = r.passed ? "SURVIVED" : "KILLED";
    console.log(`${result.padEnd(9)} [${m.grp}] ${m.note}`);
    rows.push({ ...m, result });
  }

  const killed = rows.filter((r) => r.result === "KILLED").length;
  const survived = rows.filter((r) => r.result === "SURVIVED").length;
  const skipped = rows.filter((r) => r.result === "SKIP").length;
  console.log("\n=== TÓM TẮT ===");
  console.log(
    `Đã chạy: ${rows.length} | Bị giết: ${killed} | Sống sót: ${survived} | Bỏ loại: ${skipped}`,
  );
  if (survived > 0)
    console.log(`→ ${survived} đột biến sống sót cần viết test giết (xem danh sách dưới).`);
  for (const r of rows.filter((r) => r.result === "SURVIVED"))
    console.log(`   ⚠️  ${r.note} — ${r.test}`);

  // Ghi tệp kết quả (KHÔNG commit).
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const outDir = join(ROOT, "tmp", "mutate-money");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, `${stamp}.json`), JSON.stringify(rows, null, 2));
  console.log(`\nGhi chi tiết: ${join("tmp/mutate-money", `${stamp}.json`)}`);

  // Thoát mã khác 0 nếu còn đột biến sống sót (để script có thể báo trong log).
  process.exit(survived > 0 ? 1 : 0);
}

main();
