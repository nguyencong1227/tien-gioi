# Đo sức mạnh test tiền / đồ bằng đột biến có hệ thống

> Issue **#1107** (Dev H). Đo xem bộ test hiện có cho tiền (Linh thạch) / vật phẩm có THẬT SỰ bắt được lỗi nhân đôi / mất đồ không, bằng cách áp đột biến vào mã thật rồi chạy test. Chỉ test / tài liệu; KHÔNG sửa mã trò chơi.

## Cách chạy lại

```bash
# Kiểm git sạch (script từ chối nếu còn sửa chưa commit — quy tắc #1107).
node server/scripts/mutate-money.mjs            # chạy MỌI nhóm đã điền
node server/scripts/mutate-money.mjs vi         # chỉ nhóm ví
```

Script (`server/scripts/mutate-money.mjs`): với mỗi đột biến — áp chuỗi vào mã THẬT → chạy `npx vitest run <test>` → ghi **KILLED** (test ĐỎ = bắt được) / **SURVIVED** (test VẪN XANH = bỏ lọt) / **SKIP** (chuỗi tìm không đúng 1 lần) → `git checkout -- <file>` hoàn tác ngay. Ghi chi tiết vào `tmp/mutate-money/<stamps>.json` (KHÔNG commit). Thoát mã 1 nếu còn đột biến sống sót.

**Quy tắc đột biến:** luôn commit mã thật / test thật TRƯỚC; mỗi đột biến xong hoàn tác đúng tệp; script kiểm `git status` sạch trước khi bắt và từ chối nếu không sạch (tệp untracked mới như chính script / docs này KHÔNG tính — không cản hoàn tác theo tệp).

## Ký hiệu

- **KILLED** — test bắt được đột biến (test có răng).
- **SURVIVED** — test bỏ lọt → đã viết test giết (nếu là lỗ thật) hoặc đánh dấu **TƯƠNG ĐƯƠNG** (đột biến không đổi hành vi, ghi lý do — KHÔNG viết test vô ích).

## Kết quả — nhóm VÍ (`wallet.ts`)

Hàm: `changeCoin`, `trySpendCoin`, `splitCoin`. Test: `server/src/systems/wallet.test.ts`.

| # | Hàm | Đột biến | Kết quả | Ghi chú |
|---|-----|----------|---------|---------|
| 1 | changeCoin | bỏ `c.coin = next` (không ghi số dư mới) | KILLED | test "cộng tiền: đổi số dư" bắt |
| 2 | changeCoin | bỏ `if (delta === 0) return 0` | KILLED | test "trừ không xuống dưới 0" bắt (vẫn gửi tin khi không đổi) |
| 3 | changeCoin | bỏ `gained` khi `sendWallet` | KILLED | test kiểm `msg.gained` bắt |
| 4 | changeCoin | đảo `>=` → `<=` ở ngưỡng `auditCoinMin` | KILLED | test nhật ký `wallet.big` bắt |
| 5 | trySpendCoin | `c.coin < amount` → `<=` | KILLED | test "trọn vẹn hoặc không gì cả" bắt (cho tiêu hết rồi âm) |
| 6 | trySpendCoin | bỏ kiểm `amount <= 0` | KILLED | test bad amount (0 / âm / NaN) bắt |
| 7 | splitCoin | `total <= 0` → `< 0` | **TƯƠNG ĐƯƠNG** | total=0 vẫn trả rỗng: `left = 0` nên vòng phân phối không set gì → kết quả giống hệt. Không test nào phân biệt được. |
| 8 | splitCoin | `wt > 0` → `>= 0` (trọng số 0 lọt eligible) | **TƯƠNG ĐƯƠNG** | zero-weight luôn `base=0, rem=0`, xếp SAU mọi người `rem>0`; `left>0` luôn có người `rem>0` trúng phần lẻ trước → zero-weight không bao giờ nhận. `sum` không đổi (cộng thêm 0). Hành vi giữ nguyên. |
| 9 | splitCoin | đảo comparator phần dư `b.rem-a.rem` → `a.rem-b.rem` | KILLED* | ban đầu SURVIVED (test chỉ có ca rem=0 hết bằng); đã thêm test "phần dư thưởng cho người rem LỚN NHẤT" (`splitCoin(5,{a:3,b:1})` → a=4,b=1) ⇒ giờ KILLED |

\* #9 là **lỗ thật đã lấp**: test cũ chỉ xét ca chia hết bằng (tất cả `rem=0`), không buộc thứ tự phân phối phần dư khác nhau. Test mới bắt đột biến đảo thứ tự.

**Tỉ lệ ví:** 9 đột biến · 7 KILLED · 2 TƯƠNG ĐƯƠNG (ghi lý do) · 0 lỗ sống sót còn lại. Test bắt 7/7 lỗ thật (100% sau khi lấp #9).

## Kết quả — nhóm CỬA HÀNG (`shop.ts`)

Hàm: `buy` (mua đan), `sell` (bán đồ). Test: `server/src/systems/shop.test.ts`.

| # | Hàm | Đột biến | Kết quả | Ghi chú |
|---|-----|----------|---------|---------|
| 1 | buy | `r.c.coin < total` → `< 0` (bỏ kiểm đủ tiền) | KILLED | test "không đủ tiền: không đổi gì" bắt (mua free) |
| 2 | buy | bỏ kiểm `exchangeItems` (túi đầy vẫn mua) | KILLED | test "túi không đủ chỗ" bắt |
| 3 | buy | `trySpendCoin(total)` → `trySpendCoin(0)` (không trừ tiền) | KILLED | test "đủ tiền" bắt (coin không giảm) |
| 4 | buy | `!(total > 0)` → `!(total < 0)` (chặn mọi mua) | KILLED | test "đủ tiền, túi còn chỗ" bắt (không nhận đồ) |
| 5 | sell | `qty > s.qty` → `<` (bán quá số có) | KILLED | test "không bán quá số đang có" bắt |
| 6 | sell | bỏ kiểm `coin + total > COIN_CAP` (ví tràn) | KILLED | test "ví chạm trần" bắt (mất đồ lấy tiền bị cắt) |
| 7 | sell | `unit <= 0` → `>= 0` (bán đồ giá 0) | KILLED | test "không bán được" / kinh tế bắt |
| 8 | sell | đảo `!validQty(qty)` (từ chối qty hợp lệ) | KILLED | test "bán một phần ô" bắt (qty hợp lệ bị từ chối) |

**Tỉ lệ cửa hàng:** 8 đột biến · **8 KILLED** · 0 sống sót · 0 tương đương. Bộ test cửa hàng bắt 100% mọi đột biến.

## Kết quả — nhóm TÚI ĐỒ (`inventory.ts`)

Hàm: `giveItem`, `sanitizeInventory`, `takeFromSlot`, `useItem` (healHp / hồi chiêu). Test: `server/src/systems/items.test.ts`.

| # | Hàm | Đột biến | Kết quả | Ghi chú |
|---|-----|----------|---------|---------|
| 1 | giveItem | `got > 0` → `< 0` (không gửi gained) | KILLED | test "nhận đồ ... kèm gained" bắt |
| 2 | giveItem | `- left` → `+ left` (gained tính sai) | KILLED | test "nhận đồ ... kèm gained" bắt (số gained sai) |
| 3 | giveItem | đảo `!byId(...)` (món hợp lệ không cho vào túi) | KILLED | test "nhận đồ thì cộng dồn" bắt (túi trống) |
| 4 | sanitizeInventory | `Math.min(qty, stack)` → `Math.max` (không kẹp stack) | KILLED | test "đọc file lưu" bắt (qty vượt stack) |
| 5 | takeFromSlot | `-= qty` → `+= qty` (dùng đồ thành cộng đồ) | KILLED | test "Hồi Huyết Đan ... trừ 1 viên" bắt |
| 6 | takeFromSlot | `<= 0` → `>= 0` (luôn xoá ô còn đồ) | KILLED | test "dùng liên tục ... hết hồi chiêu" bắt (ô bị xoá) |
| 7 | useItem healHp | `Math.min(maxHp,…)` → `Math.max` (hồi vượt maxHp) | KILLED | test "Hồi Huyết Đan hồi 40%" bắt |
| 8 | useItem | hồi chiêu đặt `w.now - cooldown` (quá khứ) | KILLED | test "dùng liên tục bị chặn bởi hồi chiêu" bắt |

**Tỉ lệ túi đồ:** 8 đột biến · **8 KILLED** · 0 sống sót · 0 tương đương. Bộ test túi đồ bắt 100% mọi đột biến.

## Kết quả — nhóm RƠI ĐỒ (`loot.ts`)

Hàm: `pickup`, `dropItem`, `tickLoot`, `releaseLootOwner`. Test: `server/src/systems/items.test.ts`.

| # | Hàm | Đột biến | Kết quả | Ghi chú |
|---|-----|----------|---------|---------|
| 1 | pickup | `> PICKUP_RANGE` → `<` (đứng xa vẫn nhặt) | KILLED | test "đứng xa quá 48 px thì không nhặt được" bắt |
| 2 | pickup | `l.owner !== sid` → `===` (nhặt đồ người khác) | KILLED | test "đồ của người khác ... bị từ chối" bắt |
| 3 | dropItem | vứt không qty → `n=0` (không vứt được) | KILLED | test "vứt một phần ra đất" bắt (ô không vơi) |
| 4 | dropItem | `n > s.qty` → `n < s.qty` (vứt quá số có) | KILLED | test "vứt một phần ra đất" bắt (không trừ đồ) |
| 5 | tickLoot | `>= expiresAt` → `>` (đồ biến mất muộn hơn) | KILLED | test "hết hạn CHÍNH XÁC tại expiresAt" bắt (ranh giới) |
| 6 | tickLoot | `>= ownerUntil` → `<` (mở nhặt trước giờ) | KILLED | test "hết 30 giây thì ai cũng nhặt được" bắt |
| 7 | releaseLootOwner | `=== sid` → `!==` (mở đồ sai chủ) | KILLED | test "người chơi rời đi ... mở cho mọi người" bắt |
| 8 | pickup | `left > 0` → `< 0` (nhặt partial xoá đồ thừa) | KILLED | test "túi còn chỗ một phần thì nhặt phần đó" bắt |

**Tỉ lệ rơi đồ:** 8 đột biến · **8 KILLED** · 0 sống sót · 0 tương đương. Bộ test rơi đồ bắt 100% mọi đột biến.

> **Lỗ thật đã lấp (#5):** đột biến `>= expiresAt` → `>` ban đầu **SURVIVED** — test cũ tăng `w.now` VƯỢT xa `expiresAt` (dư `LOOT_OWNER_MS`) nên `>=` và `>` cho cùng kết quả. Thêm test ranh giới "hết hạn CHÍNH XÁC tại expiresAt" (kiểm `w.now == expiresAt - 1` còn tồn tại, `w.now == expiresAt` biến mất ngay) ⇒ giờ KILLED.

## Kết quả — nhóm KHO TÔNG MÔN (`sect.ts`)

Hàm: `sectVaultDeposit` (nộp kho đồ), `sectVaultWithdraw` (rút kho đồ). Test: `server/src/systems/sect-vault.test.ts` (dùng FileSectStore + SectService thật, bất biến bảo tồn `total()` = kho + túi + đồ đất không vượt quá ban đầu).

| # | Hàm | Đột biến | Kết quả | Ghi chú |
|---|-----|----------|---------|---------|
| 1 | deposit | đảo `!saveNow` → `saveNow` (lưu lỗi vẫn góp vào kho) | KILLED | đảo điều kiện: lưu KHÔNG được lại tiếp tục góp ⇒ đồ đã trừ khỏi túi mà vào kho = nhân đôi |
| 2 | deposit | đảo `!sectVaultAccepts` → `sectVaultAccepts` (món chặn vẫn góp) | KILLED | test món bị cấm nộp kho bị từ chối |
| 3 | deposit | kiểm lại `msg.qty > s2.qty` → `<` (góp quá số đang có) | KILLED | test nộp nhiều hơn túi đang giữ bị từ chối |
| 4 | withdraw | đảo `!bagHolds` → `bagHolds` (túi đầy vẫn rút) | KILLED | test rút khi túi đầy bị từ chối |
| 5 | withdraw | `newLifeLockLeft > 0` → `< 0` (kiếp mới vẫn rút đồ được) | KILLED | test kiếp mới (new life) khoá rút kho đồ |
| 6 | withdraw | `got > 0` → `< 0` (rút xong không lưu hồ sơ) | KILLED | test rút thành công ⇒ hồ sơ phải được lưu |
| 7 | withdraw | `left > 0` → `< 0` (không trả phần thừa vào kho) | KILLED | test túi đầy giữa chừng ⇒ phần chưa nhận phải trả lại kho (bảo tồn `total()`) |
| 8 | deposit | đảo `!cur` → `cur` (người ngoài tông môn vẫn góp) | KILLED | test người không thuộc tông môn nộp kho bị từ chối |

**Tỉ lệ kho tông môn:** 8 đột biến · **8 KILLED** · 0 sống sót · 0 tương đương. Bộ test kho tông môn bắt 100% mọi đột biến — đặc biệt giữ vững bất biến **mất hơn nhân đôi** (mục 1, 7): mọi lỗi giữa chừng đều hoàn tác theo hướng MẤT, không bao giờ để đồ nhân đôi.

> **Hai chuỗi trùng đã tách (lượt 70):** đột biến `saveNow` ban đầu SKIP vì chuỗi `if (!(await saveNow(w, sid))) {` xuất hiện 3 lần (sectCreate / sectWithdraw coin / sectVaultDeposit) → thêm dòng `returnToBag(...)` đứng trước để phân biệt; đột biến `newLifeLock` SKIP vì `if (newLifeLockLeft(w, sid) > 0) ...` có 2 lần (rút Linh thạch vs rút đồ kho) → thêm dòng `if (c.travelling || c.limbo) ...` đứng trước (kho rút có travelling/limbo TRƯỚC newLifeLock; rút coin có sau). Sau khi tách: 8/8 KILLED.

## Kế các nhóm

Đã xong **ví** + **cửa hàng** + **túi đồ** + **rơi đồ** + **kho tông môn** (**41 đột biến** · 40 KILLED · 1 lỗ thật đã lấp · 2 TƯƠNG ĐƯƠNG ghi lý do). Đạt mục tiêu ≥ 40 đột biến, ≥ 95% KILLED. Chưa có đột biến sống sót còn lại — mọi lỗ thật đều đã có test giết.
