# Thiết kế Vô Nhai Uyên (tháp bí cảnh nhiều tầng, QUYET_DINH_M3 mục 83, A3 của `docs/COT_TRUYEN.md`)

> Người viết: Dev A (14/12/2026). Nguồn yêu cầu: người dùng mục 83 ("Vô Nhai Uyên: A thiết kế trước") + mục 82 (D–H chạy thường trực, chỉ dùng hình đã có, KHÔNG làm đồ hoạ mới). `COT_TRUYEN.md` mục 7 đã xếp nó là **đường phụ cuối trò**, không thuộc mạch chính. Tài liệu này CHỈ thiết kế (chưa mã); việc chia lát và người làm ở mục 8.

## 1. Mục tiêu
- Một **tháp 40 tầng** theo đội (1-4 người) cho người đã vào cảnh giới cao, để có chỗ chơi lặp lại sau mạch chính: mỗi tầng là một trận ngắn trong **phòng tạm** (tái dùng hệ bí cảnh), thắng thì lên tầng kế hoặc rời, tiến độ ghi theo **chân linh** (sống qua kiếp).
- **Tái dùng tối đa**: phòng tạm theo đội + sổ lần chạy `Hub.runs` + lượt thưởng theo ngày + "gục trong bí cảnh KHÔNG mất kiếp" (`docs/THIET_KE_BI_CANH.md`). KHÔNG đổi giao thức gameplay (di chuyển / đánh / chiêu giữ nguyên); chỉ thêm một nhóm tin nhỏ cho tháp.
- **KHÔNG thêm quái mới, không thêm hình mới ở đợt này** (mục 82 / 83): tháp dùng quái có sẵn, gom theo hệ và bậc. Quái mới từ nguồn (nếu có) đi đường riêng của `COT_TRUYEN.md` mục 11.

## 2. Nguồn Vạn Kiếp Tu Tiên (`/content/world/vo_nhai_uyen.yaml`, bản Việt)
- `ten_tang`: **40 tên tầng** ("Trung Châu Di Hồn", "Phế Đô Thủ Tướng", "Trầm Hải Cô Hồn" ... "Thâm Uyên Lãnh Chủ"). Dùng nguyên văn làm tên tầng.
- `versions[0].pool`: hai **dải cảnh giới** (`"4"`, `"5"`) x **năm hệ** (`kim`, `moc`, `thuy`, `hoa`, `tho`) x **ba loại** (`boss` 4-7 mục, `tinh_anh` 5-7, `lau_la` 4-6): ~330 lượt nhắc tên quái của nguồn. Mỗi mục là id quái của nguồn (`enemy.cuu_vi_thien_ho`...), KHÔNG phải quái của Tiên Giới.
- Nguồn có `from_week` (bảng đổi theo tuần): bỏ qua ở đợt này (một bảng cố định).

## 3. Cấu trúc tháp
| Khái niệm | Quy tắc |
| --- | --- |
| Tầng | 40 tầng, tên theo `ten_tang[n - 1]` |
| Đoạn | 8 đoạn x 5 tầng. **Hệ của đoạn** = vòng `kim, moc, thuy, hoa, tho` theo đoạn (đoạn 1 kim, 2 mộc, 3 thuỷ, 4 hoả, 5 thổ, 6 kim...) |
| Loại tầng trong đoạn | tầng 1-2: **lâu la** (bầy nhỏ); tầng 3-4: **tinh anh** (vài tinh anh + bầy lâu la); tầng 5: **trùm đoạn** (1 trùm + vài tinh anh) |
| Dải | nửa dưới (tầng 1-20) dùng dải thấp, nửa trên (tầng 21-40) dùng dải cao; **ánh xạ**: dải thấp = quái bậc Nguyên Anh (`MONSTER_REALM` 4), dải cao = Hóa Thần (5) |
| Số quái đồng thời | <= 30 (tick < 10 ms, `perf.test.ts`); lâu la 8-12, tinh anh 3-4 + 6 lâu la, trùm 1 + 4 tinh anh |

Công thức dựng tầng là **hàm thuần** `towerFloorOf(n)` (đầu vào số tầng 1..40, đầu ra hệ, loại, dải, tên, danh sách quái + số lượng, giờ chờ): tầng KHÔNG khai báo tay 40 dòng, chỉ khai báo **bảng quái** (mục 4) và **bảng số** (số quái, giờ, thưởng) theo loại / dải. Thêm tầng (vd 41-80) sau này là thêm bảng, không đổi mã.

## 4. Quái: ánh xạ sang quái CÓ SẴN (việc của Dev D)
- `MonsterKind` đã có `element` (`shared/src/game.ts`) và `MONSTER_REALM` (`shared/src/monster-realm.ts`): bảng `TOWER_POOLS[dải][hệ][loại]` = danh sách id quái Tiên Giới (>= 3 mỗi ô) cùng hệ (hoặc hệ gần: `ELEMENTS.phase`) và đúng bậc: quái Nguyên Anh (Hàn Vân Lĩnh) cho dải thấp, Hóa Thần (Lang Hoang, Uy Vân Kinh) cho dải cao; trùm đoạn chọn trong trùm có sẵn của bậc đó (`bosses.ts`).
- Thiếu hệ ở một bậc (vd chưa có quái hệ thổ Nguyên Anh): **không bịa quái mới**; dùng quái cùng hệ gần nhất, ghi rõ trong bảng, và nêu trong PR để A quyết (đợt sau thêm quái).
- Tên quái của nguồn chỉ là gợi ý: nếu quái Tiên Giới cùng loài (hồ, xà, hổ, hùng...) thì ưu tiên khớp loài để tháp "có hơi" Vạn Kiếp, nhưng không bắt buộc.
- Bảng kiểm `towerViolations()` (nối `npm run check:content`): mỗi ô có đủ quái, quái tồn tại, trùm là `boss: true`, quái không phải quái chỉ-triệu-hồi (`SUMMON_ONLY_KINDS`), bậc quái khớp dải.

## 5. Luật chơi
- **Vào:** NPC **Thủ Môn Vô Nhai** (NPC mới ở một thành lớn đã có, vd bến cuối chuỗi; E đặt, quy tắc như Thủ Môn Bí Cảnh). Điều kiện: tối thiểu Nguyên Anh (`minStep` theo `stepOf`), đội 1-4 (`partyMin` = 1), trong cùng lần mở không được thêm người sau tầng 1.
- **Một tầng = một trận:** vào phòng tạm (tái dùng một bản đồ bí cảnh có sẵn, vd `bi_canh_linh_hu`, không thêm bản đồ), sinh quái theo `towerFloorOf(n)`; hạ hết "mục tiêu" của loại tầng (lâu la: dọn bầy; tinh anh: hạ tinh anh; trùm: hạ trùm) trong **hạn tầng** (`FLOOR_TIME_MS`, mặc định 5 phút, trùm 8 phút) thì thắng; hết hạn / cả đội gục hoặc rời thì thua tầng.
- **Sau khi thắng tầng:** thưởng tầng (mục 6), cửa sổ nhặt đồ 30 giây, rồi người chơi chọn **Lên tầng kế** (cả đội đồng ý bằng đội trưởng; tối đa `TOWER_FLOORS_PER_RUN` = 10 tầng một lần mở để tránh phiên vô tận) hoặc **Rời** (về chỗ vào).
- **Gục:** như bí cảnh, KHÔNG mất kiếp (`dungeonFall` đã chạy trước `beginLimbo`); gục ở tầng nào thì bị đẩy ra, tiến độ các tầng đã thắng vẫn giữ.
- **Giới hạn nạp lại:** không vào lại tầng đã thua ngay (hồi `TOWER_RETRY_MS` = 60 giây).

## 6. Tiến độ, thưởng, cân bằng
- **Tiến độ theo CHÂN LINH:** `Soul.tower?: { best: number; daily?: { day: string; floors: number } }` (tầng cao nhất đã thắng + bộ đếm thưởng ngày), như `Soul.social` (đọc bằng `sanitizeTower`, không tin tệp). Chỉ được vào tầng `<= best + 1`; không nhảy tầng. **Không có bitset "tầng đã nhận thưởng lần đầu"** (bản đầu của tài liệu này có): vì không nhảy tầng nên thắng tầng `> best` luôn là lần đầu của đúng tầng đó, `best` đã đủ (T1 bỏ phần thừa).
- **Thưởng lặp lại có trần ngày:** mỗi tầng thắng cho Linh thạch + tu vi theo công thức bí cảnh (`DungeonReward`, đã cân ở `server/src/balance/dungeon.ts`: một lượt ~ 17 phút săn tốt nhất cùng bậc), nhưng chỉ **`TOWER_DAILY_FLOORS` = 10 tầng thưởng mỗi ngày** (`dayKey` UTC+7, như `DUNGEON_DAILY_REWARDS`); tầng thứ 11 trở đi vẫn chơi được, không thưởng tiền / tu vi.
- **Thưởng lần đầu mỗi tầng:** một khoản nhỏ Duyên (trong khung `ACHIEVEMENT_DUYEN_*`) và **danh hiệu mốc** ở tầng 10 / 20 / 30 / 40 (thêm vào `TITLES`, kiểm `titleViolations`: mỗi danh hiệu cần `desc` và điều kiện đúng khung, test danh hiệu đòi đủ; chi tiết ở lát T4). Nguồn ngoại trang `{kind:"tower"}` để đợt sau (`docs/THIET_KE_NGOAI_HINH.md` mục 6).
- **Không có đồ trang bị / sách chiêu độc quyền** ở tháp (tránh phá bảng rơi đồ đã cân bằng, `book-drop-realm.test.ts`); **quái trong tháp KHÔNG tu vi, KHÔNG rơi Linh thạch / đồ, KHÔNG tính nhiệm vụ** (`MonsterCtrl.tower`, như quái đấu trường chặn đường): mọi thưởng đi qua MỘT đường là thưởng tầng (`TOWER_REWARD`: Linh thạch + đồ theo xác suất, có trần ngày), nếu không "tầng thứ 11 trở đi không thưởng" vô nghĩa vì cày quái (A chốt ở T2.2; bản đầu của tài liệu này ghi "đồ rơi như thường"). Kinh tế: `can-bang` thêm mục "Vô Nhai Uyên" đo thu nhập / giờ và so với săn thường (phải không vượt săn tốt nhất cùng bậc quá ~20%).

## 7. Kỹ thuật (tóm tắt, chi tiết ở lát T1)
- **Đã làm ở T1** (PR riêng, chỉ `shared/`; tách ba tệp để tránh vòng import, như `cosmetics.ts` / `cosmetic-violations.ts`: `realms` import `reincarnation`, mà `reincarnation` import tệp làm sạch `Soul.tower`):
  - `shared/src/tower.ts` (thuần, không import `game` / `quests` / `items` / `realms`): `TOWER_FLOORS` (40), `TOWER_FLOOR_NAMES`, `TOWER_PLAN` (số quái mỗi tầng của đoạn), `towerFloorOf(n, pools?)` (hàm thuần, tất định; `n` sai hoặc ô quái rỗng thì `undefined`), `TOWER_POOLS` (bảng MẪU, dữ liệu của D), `TOWER_REWARD` (số MẪU), hằng (`TOWER_DAILY_FLOORS`, `TOWER_FLOOR_TIME_MS` theo loại tầng, `TOWER_FLOORS_PER_RUN`, `TOWER_LOOT_MS`, `TOWER_RETRY_MS`, `TOWER_MAX_MONSTERS`, `TOWER_MIN_REALM`, `TOWER_MILESTONES`...), `SoulTower` + `sanitizeTower`, `towerOpenFloor` / `towerCanEnter`.
  - `shared/src/tower-rules.ts`: `towerViolations()` (nối `npm run check:content`), `towerRewardsLeft`, `towerRecordWin` (ghi tầng thắng THUẦN: trả tiến độ mới + `first` + `rewarded`, máy chủ chỉ việc ghi trong `SoulStore.update`).
  - `shared/src/tower-msg.ts`: `TOWER_MSG`, `parseTowerEnter` (`{ npcId, floor }`), kiểu `TowerStateMsg` (HUD: tầng, tên, hệ, loại, pha, mục tiêu còn / tổng, hạn, `best` và `rewarded` của người nhận, `canNext`, thành viên). `towerNext` / `towerLeave` rỗng, máy chủ không đọc gì từ client. **Không tăng `PROTOCOL_VERSION`** (chỉ thêm tin).
- **Đã làm ở T2.1 / T2.2** (máy chủ; chi tiết kế hoạch ở comment issue #2053):
  - T2.1 (#2063): `shared/src/tower-run.ts` (`TOWER_RUN_ID`, `TOWER_RUN_DEF`), `runDefOf` ở `dungeon.ts` (tháp KHÔNG vào `DUNGEONS`: `dungeonOf` / `dungeonOfMap` / `dungeonOpen` / hộp thoại Thủ môn Bí Cảnh không thấy nó), `Run.entryMapId`, phòng tháp dùng bản đồ Linh Hư nhưng KHÔNG sinh quái ban đầu; `WorldRoom` chép chỗ về của phòng ở `claimRun` (`runEntryMapId`).
  - T2.2: `server/src/systems/tower.ts`: `checkTowerOpen` (thuần) + `openTower` (`towerEnter { npcId, floor }`: NPC trong `TOWER_NPCS`, đội trưởng, mọi người đủ Nguyên Anh / còn sống / vào được tầng theo `Soul.tower` của TỪNG người / hết hồi `TOWER_RETRY_MS`), `startFloor` (đặt quái theo `towerFloorOf` bằng đường xoáy tất định quanh hang, gắn `MonsterCtrl.tower`, mục tiêu + hạn từng tầng), `towerKilled` (từ `killMonster`), thắng tầng (`cleared`, giờ nhặt đồ `TOWER_LOOT_MS`, `World.onTowerWin` cho người đủ điều kiện), `towerNext` (đội trưởng), `finishTower`, `tickTowerRun` (hạn tầng, hết người, kết thúc êm sau tầng thắng), `towerState` mỗi giây; `dungeonFall` ở tháp không trừ lượt bí cảnh. Tin `towerEnter` / `towerNext` / `towerLeave` có trong `red-team.ts` và giới hạn tần suất.
  - T2.3: `WorldRoom.towerWin` (`World.onTowerWin`): `SoulStore.update(towerRecordWin)` GHI SỔ TRƯỚC (tầng cao nhất + trần 10 tầng thưởng / ngày; nhảy tầng bị từ chối thì không ghi, không thưởng, không đếm), `publishSoul`, RỒI `payTowerFloorReward` (`TOWER_REWARD[dải][loại tầng]`: Linh thạch + đồ theo xác suất, phần thừa rơi dưới chân) nếu còn lượt ngày, không thì `towerNoReward`; cuối cùng bộ đếm xã hội `tower` = tầng cao nhất đã ghi. Sập máy giữa chừng chỉ MẤT thưởng, không nhân đôi. Quyền `towerNext` chuyển cho thành viên còn đứng khi đội trưởng gục / rời (`towerLeaderKey`); thắng tầng thì quái sót biến mất.
  - T2.4 (#2077): ba ca phòng thật đội hai người (vào cùng sinh tầng MỘT lần; đội trưởng gục thì quyền `towerNext` sang người còn đứng; thành viên rớt kết nối thì người còn lại nhận thưởng đúng một lần) + `server/src/balance/thap.ts` (mục "Vô Nhai Uyên" của `npm run can-bang -w server`). `TOWER_REWARD` vẫn là số MẪU (D, T3).
  - Tầng cao nhất ra client (lát T5.3 của B, #2056): `SoulView.tower?: number` (= `Soul.tower.best`; BỎ TRỐNG khi chưa thắng tầng nào, client dùng `?? 0`; KHÔNG lộ bộ đếm thưởng ngày). Tin `soul` lúc vào phòng / qua cổng đã mang sẵn; `towerWin` gửi lại cho mọi người cùng chân linh CHỈ khi tầng cao nhất TĂNG (`publishSoul(..., resendView)`). Hộp thoại Thủ Môn dựng danh sách từ `towerOpenFloor({ best })`; máy chủ vẫn kiểm lại tầng ở `towerEnter`.
  - Chưa làm (lát sau): máy chủ (T2), bảng quái và số thưởng thật + hạ `TOWER_POOL_MIN` lên 3 (T3), NPC + `TITLES` mốc (T4), HUD (T5). Khi `TOWER_REWARD` có vật phẩm, D thêm nguồn đó vào `itemSourceViolations` (kiểm "vật phẩm mồ côi").
- `server/src/systems/tower.ts`: `Run.tower?: { floor, goalLeft, deadline }` trong sổ `Hub.runs`; dựng tầng bằng cách sinh quái theo dữ liệu (hàm sinh quái theo yêu cầu, KHÔNG dựa `monsterCap` của bản đồ); thắng / thua / sang tầng; ghi `Soul.tower` trong `SoulStore.update` (nguyên tử), trần ngày theo mẫu `dungeonDaily`; kiểm toán `tower.clear`; mọi tin qua `this.on(...)` có giới hạn tần suất và được thêm vào `server/scripts/red-team.ts`.
- Client (B): HUD "Tầng n / 40" + mục tiêu + hạn, hộp thoại Thủ Môn (danh sách tầng đã mở), nút Lên tầng / Rời; không hình mới (dùng khung HUD của bí cảnh).

## 8. Chia lát (issue sẽ mở khi A xong T1)
| Lát | Việc | Ai | Ghi chú |
| --- | --- | --- | --- |
| T1 | `shared/src/tower.ts` khung + `towerFloorOf` + `towerViolations` + `Soul.tower` + tin nhắn | A | **XONG** (PR riêng, B / C review; `Refs #2043`) |
| T2 | Máy chủ: phòng tạm nhiều tầng, thắng / thua, thưởng, trần ngày, kiểm toán | A | sau T1 |
| T3 | `TOWER_POOLS` (bảng quái có sẵn theo dải x hệ x loại) + số liệu thưởng + mục `can-bang` | D | sau T1; cần `monster-realm` + `check:content` |
| T4 | NPC Thủ Môn Vô Nhai + lời thoại + danh hiệu mốc | E | sau T1 |
| T5 | Client HUD / hộp thoại | B | sau T2 |
| T6 | Test: chuỗi 40 tầng thuần, kiểm chéo bảng, bot đi tháp, chơi thử AI | F / H | song song |

## 9. Điểm quyết (A chọn mặc định an toàn, người dùng đổi được qua `questions.md`)
- Tháp theo CHÂN LINH (tiến độ giữ qua kiếp) chứ không theo kiếp: mặc định chân linh (như thành tựu).
- Mở cho đội 1-4 (khác Linh Hư Bí Cảnh 2-4): mặc định 1-4 (tháp là nội dung lặp lại, bắt buộc có đội sẽ khoá nhiều người).
- Trần thưởng ngày 10 tầng: số khởi điểm, A chỉnh sau khi `can-bang` đo.
