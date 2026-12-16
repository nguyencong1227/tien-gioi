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
  // ── TÚI ĐỒ (inventory.ts) — nhận / dùng / đọc lưu ───────────────────────────
  {
    grp: "tui",
    file: "server/src/systems/inventory.ts",
    find: "if (got > 0) sendInv(w, sid, [{ itemId, qty: got }]);",
    replace: "if (got < 0) sendInv(w, sid, [{ itemId, qty: got }]);", // không bao giờ báo gained
    test: "server/src/systems/items.test.ts",
    note: "giveItem: `got > 0` → `< 0` (không gửi gained)",
  },
  {
    grp: "tui",
    file: "server/src/systems/inventory.ts",
    find: "const got = Math.floor(qty) - left;",
    replace: "const got = Math.floor(qty) + left;", // tính sai số đã nhận
    test: "server/src/systems/items.test.ts",
    note: "giveItem: `- left` → `+ left` (gained tính sai)",
  },
  {
    grp: "tui",
    file: "server/src/systems/inventory.ts",
    find: "if (!c || !byId(ITEM_BY_ID, itemId)) return qty;",
    replace: "if (!c || byId(ITEM_BY_ID, itemId)) return qty;", // đảo guard: món hợp lệ lại trả về ngay
    test: "server/src/systems/items.test.ts",
    note: "giveItem: đảo `!byId(...)` (món hợp lệ không cho vào túi)",
  },
  {
    grp: "tui",
    file: "server/src/systems/inventory.ts",
    find: "qty: Math.min(qty, def.stack)",
    replace: "qty: Math.max(qty, def.stack)", // bỏ kẹp trần stack → số lượng vượt stack
    test: "server/src/systems/items.test.ts",
    note: "sanitizeInventory: `Math.min` → `Math.max` (không kẹp stack)",
  },
  {
    grp: "tui",
    file: "server/src/systems/inventory.ts",
    find: "  s.qty -= qty;",
    replace: "  s.qty += qty;", // dùng đồ lại THÀNH cộng đồ
    test: "server/src/systems/items.test.ts",
    note: "takeFromSlot: `-= qty` → `+= qty` (dùng đồ thành cộng đồ)",
  },
  {
    grp: "tui",
    file: "server/src/systems/inventory.ts",
    find: "  if (s.qty <= 0) inv[i] = null;",
    replace: "  if (s.qty >= 0) inv[i] = null;", // luôn xoá ô (kể cả còn đồ)
    test: "server/src/systems/items.test.ts",
    note: "takeFromSlot: `<= 0` → `>= 0` (luôn xoá ô còn đồ)",
  },
  {
    grp: "tui",
    file: "server/src/systems/inventory.ts",
    find: "p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * e.pct));",
    replace: "p.hp = Math.max(p.maxHp, p.hp + Math.round(p.maxHp * e.pct));", // tràn trên maxHp
    test: "server/src/systems/items.test.ts",
    note: "useItem healHp: `Math.min` → `Math.max` (hồi vượt maxHp)",
  },
  {
    grp: "tui",
    file: "server/src/systems/inventory.ts",
    find: "if (def.cooldown) c.itemCd.set(def.id, w.now + def.cooldown);",
    replace: "if (def.cooldown) c.itemCd.set(def.id, w.now - def.cooldown);", // hồi chiêu về quá khứ → không chặn
    test: "server/src/systems/items.test.ts",
    note: "useItem: hồi chiêu đặt quá khứ (không chặn dùng lại)",
  },
  // ── RƠI ĐỒ (loot.ts) — rơi / nhặt / vứt / hết hạn ──────────────────────────
  {
    grp: "loot",
    file: "server/src/systems/loot.ts",
    find: "if (Math.hypot(l.x - p.x, l.y - p.y) > PICKUP_RANGE) return;",
    replace: "if (Math.hypot(l.x - p.x, l.y - p.y) < PICKUP_RANGE) return;", // đảo điều kiện tầm nhặt
    test: "server/src/systems/items.test.ts",
    note: "pickup: `> PICKUP_RANGE` → `<` (đứng xa vẫn nhặt được)",
  },
  {
    grp: "loot",
    file: "server/src/systems/loot.ts",
    find: "if (l.owner && l.owner !== sid && !sameParty(w, l.owner, sid))",
    replace: "if (l.owner && l.owner === sid && !sameParty(w, l.owner, sid))", // bỏ kiểm chủ đồ
    test: "server/src/systems/items.test.ts",
    note: "pickup: `l.owner !== sid` → `===` (nhặt đồ người khác trong thời gian giữ quyền)",
  },
  {
    grp: "loot",
    file: "server/src/systems/loot.ts",
    find: "const n = qty === undefined ? s.qty :",
    replace: "const n = qty === undefined ? 0 :", // vứt không rõ số lượng → vứt 0 (vô hiệu)
    test: "server/src/systems/items.test.ts",
    note: "dropItem: vứt không qty → n=0 (không vứt được)",
  },
  {
    grp: "loot",
    file: "server/src/systems/loot.ts",
    find: "if (n < 1 || n > s.qty) return;",
    replace: "if (n < 1 || n < s.qty) return;", // cho vứt nhiều hơn đang có
    test: "server/src/systems/items.test.ts",
    note: "dropItem: `n > s.qty` → `n < s.qty` (vứt quá số có)",
  },
  {
    grp: "loot",
    file: "server/src/systems/loot.ts",
    find: "if (w.now >= lc.expiresAt) {",
    replace: "if (w.now > lc.expiresAt) {", // đồ hết hạn muộn hơn 1 tick → tồn tại lâu hơn
    test: "server/src/systems/items.test.ts",
    note: "tickLoot: `>= expiresAt` → `>` (đồ biến mất muộn hơn)",
  },
  {
    grp: "loot",
    file: "server/src/systems/loot.ts",
    find: "if (l?.owner && w.now >= lc.ownerUntil) l.owner = \"\";",
    replace: "if (l?.owner && w.now < lc.ownerUntil) l.owner = \"\";", // mở quyền nhặt trước khi hết hạn
    test: "server/src/systems/items.test.ts",
    note: "tickLoot: `>= ownerUntil` → `<` (mở nhặt trước giờ)",
  },
  {
    grp: "loot",
    file: "server/src/systems/loot.ts",
    find: "if (l.owner === sid) l.owner = \"\";",
    replace: "if (l.owner !== sid) l.owner = \"\";", // mở đồ của NGƯỜI KHÁC, giữ đồ của chính họ
    test: "server/src/systems/items.test.ts",
    note: "releaseLootOwner: `=== sid` → `!==` (mở đồ sai chủ)",
  },
  {
    grp: "loot",
    file: "server/src/systems/loot.ts",
    find: "if (left > 0) {\n    l.qty = left;",
    replace: "if (left < 0) {\n    l.qty = left;", // nhặt partial: luôn xoá đồ thay vì giữ phần thừa
    test: "server/src/systems/items.test.ts",
    note: "pickup: `left > 0` → `< 0` (nhặt partial xoá đồ thừa)",
  },
  // ── KHO TÔNG MÔN (sect.ts — góp/rút kho đồ) ─────────────────────────────────
  {
    grp: "sect",
    file: "server/src/systems/sect.ts",
    find: "    if (!(await saveNow(w, sid))) {\n      returnToBag(w, sid, a.soulKey, itemId, msg.qty);",
    replace: "    if (await saveNow(w, sid)) {\n      returnToBag(w, sid, a.soulKey, itemId, msg.qty);", // ngược: lưu KHÔNG được lại tiếp tục góp (nhân đôi)
    test: "server/src/systems/sect-vault.test.ts",
    note: "deposit: đảo `!saveNow` (lưu lỗi vẫn góp vào kho)",
  },
  {
    grp: "sect",
    file: "server/src/systems/sect.ts",
    find: "if (!sectVaultAccepts(itemId)) return toastFail(w, sid, \"vault_denied\");",
    replace: "if (sectVaultAccepts(itemId)) return toastFail(w, sid, \"vault_denied\");", // đảo: món bị chặn lại được góp
    test: "server/src/systems/sect-vault.test.ts",
    note: "deposit: đảo `!sectVaultAccepts` (món chặn vẫn góp)",
  },
  {
    grp: "sect",
    file: "server/src/systems/sect.ts",
    find: "if (!s2 || s2.itemId !== itemId || msg.qty > s2.qty) return toastFail(w, sid, \"item_invalid\");",
    replace: "if (!s2 || s2.itemId !== itemId || msg.qty < s2.qty) return toastFail(w, sid, \"item_invalid\");", // bỏ kiểm lại số lượng
    test: "server/src/systems/sect-vault.test.ts",
    note: "deposit: kiểm lại `msg.qty > s2.qty` → `<` (góp quá số đang có)",
  },
  {
    grp: "sect",
    file: "server/src/systems/sect.ts",
    find: "if (!bagHolds(c.inv, msg.itemId, msg.qty)) return toastFail(w, sid, \"bag_full\");",
    replace: "if (bagHolds(c.inv, msg.itemId, msg.qty)) return toastFail(w, sid, \"bag_full\");", // đảo: túi đầy vẫn rút
    test: "server/src/systems/sect-vault.test.ts",
    note: "withdraw: đảo `!bagHolds` (túi đầy vẫn rút)",
  },
  {
    grp: "sect",
    file: "server/src/systems/sect.ts",
    find: "  if (c.travelling || c.limbo) return toastFail(w, sid, \"error\");\n  if (newLifeLockLeft(w, sid) > 0) return toastFail(w, sid, \"vault_locked\");",
    replace: "  if (c.travelling || c.limbo) return toastFail(w, sid, \"error\");\n  if (newLifeLockLeft(w, sid) < 0) return toastFail(w, sid, \"vault_locked\");", // khoá kiếp mới không còn hiệu lực (chỉ nhánh rút đồ, KHÔNG rút Linh thạch)
    test: "server/src/systems/sect-vault.test.ts",
    note: "withdraw: `newLifeLockLeft > 0` → `< 0` (kiếp mới vẫn rút đồ được)",
  },
  {
    grp: "sect",
    file: "server/src/systems/sect.ts",
    find: "if (got > 0) await saveNow(w, sid);",
    replace: "if (got < 0) await saveNow(w, sid);", // rút thành công lại KHÔNG lưu hồ sơ
    test: "server/src/systems/sect-vault.test.ts",
    note: "withdraw: `got > 0` → `< 0` (rút xong không lưu)",
  },
  {
    grp: "sect",
    file: "server/src/systems/sect.ts",
    find: "    if (left > 0) {\n      // trả phần chưa nhận được vào kho",
    replace: "    if (left < 0) {\n      // trả phần chưa nhận được vào kho", // túi đầy giữa chừng lại KHÔNG trả thừa vào kho (mất đồ)
    test: "server/src/systems/sect-vault.test.ts",
    note: "withdraw: `left > 0` → `< 0` (không trả phần thừa vào kho)",
  },
  {
    grp: "sect",
    file: "server/src/systems/sect.ts",
    find: "if (!cur) return toastFail(w, sid, \"not_in_sect\"); // khỏi trừ rồi hoàn",
    replace: "if (cur) return toastFail(w, sid, \"not_in_sect\"); // khỏi trừ rồi hoàn", // đảo: người ngoài tông môn vẫn góp
    test: "server/src/systems/sect-vault.test.ts",
    note: "deposit: đảo `!cur` (người ngoài tông môn vẫn góp)",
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
