// LƯU Ý TÊN TỆP: KHÔNG đặt tên `e2e-*.ts` (đã từng là `e2e-costs.ts`): `e2e-cdp-wait.test.ts` bắt MỌI `server/scripts/e2e*.ts` phải import `launchChrome` (#1432), mà tệp này chỉ là bảng số.
// Chi phí ƯỚC TÍNH (giây) của từng kịch bản `e2e:*` trên runner CI (ubuntu-latest, Chrome SwiftShader không GPU), CHỈ để CHIA SHARD cho cân
// (`shardScripts` trong `e2e-all.ts`); KHÔNG dùng để đặt hạn chờ (hạn chờ riêng là `SCRIPT_TIMEOUT_SEC`). Cùng khuôn với `TEST_WEIGHTS` của `vitest.sequencer.ts` (#1380).
//
// Vì sao có: chia vòng tròn theo thứ tự (`idx % N`) để Shard 3 gom nhiều kịch bản nặng (sect-hall, sect-confirm, inv-select, chuyen-canh, ban-phim...): ở nightly
// 46209511732 (29/11/2026, run `schedule` đầu tiên có boss-bar / ambush / monster-status / status-badges / atlas-hoa-than / net-shield) tổng thời gian kịch bản
// của bốn shard là 652 / 1119 / 1564 / 900 s, Shard 3 vượt `timeout-minutes: 30` ở kịch bản thứ 19 / 20 (job bị HUỶ, `ambush` và `skill-book` không chạy);
// mô phỏng trên 81 kịch bản cho round-robin 674 / 1157 / 1816 / 965 s, chia theo chi phí 1152 / 1152 / 1156 / 1153 s. Chèn một kịch bản ở GIỮA danh sách còn làm
// round-robin đổi shard của mọi kịch bản phía sau.
//
// Cách làm tươi: số đo là thời gian ở cột "Thời gian" của bảng kết quả `e2e:all` (log job CI, dòng `[i/n] e2e:<tên> ... ✓ XANH (<giây>s)`). Thêm kịch bản mới thì thêm
// MỘT dòng ở đây theo số đo CI đầu tiên (chưa có thì dùng `DEFAULT_SCRIPT_COST_SEC`, test `e2e-all.test.ts` sẽ báo khi bảng tải dự đoán sắp chạm trần shard).
// Đo lại khi một kịch bản đổi chi phí đáng kể (> 30 s); lệch nhỏ không cần vì chia theo chi phí chịu được sai số cỡ chục phần trăm.
export const SCRIPT_COST_SEC: Readonly<Record<string, number>> = {
  "e2e:social-shell": 335,
  "e2e:sect-confirm": 270, // ước: 208 s ở CI + khung 568x320 + khối thành viên / giải tán (B, 06/12; đo cục bộ 198 s); thay bằng số đo CI của nightly kế
  "e2e:ambush": 198, // 21/12 runner 20261214.36.1 + Chrome 159, trung vị 3 lượt CI (50772654192 / 50729153384 / 50480140922): 129 -> 198 (197,8 s)
  "e2e:sect-hall": 165, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 200 -> 165 (165,0 s)
  "e2e:inv-select": 159, // đo CI trung vị 08/12 (191 -> 159; trung vị CI 158.5 s (3 lượt))
  "e2e:sect-vault": 214, // trung vị CI 213,4 s (4 lượt 06-08/12; 166 là số cũ)
  "e2e:chuyen-canh": 308, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 200 -> 308 (307,1 s)
  "e2e:ban-phim": 142, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 98 -> 142 (141,7 s)
  "e2e:move-keys": 130,
  "e2e:text-size": 209, // đo CI trung vị 08/12 (170 -> 209; trung vị CI 208.8 s (3 lượt))
  "e2e:skill-touch": 141, // 11/12 trung vị 3 lượt 7 shard: 120 -> 141
  "e2e:sell-confirm": 98, // trung vị CI 97,5 s (4 lượt)
  "e2e:shop-qty": 96, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 115 -> 96 (95,5 s)
  "e2e:limbo-confirm": 132, // đo CI trung vị 08/12 (109 -> 132; trung vị CI 132 s (3 lượt))
  "e2e:boss-bar": 121, // đo CI trung vị 08/12 (98 -> 121; trung vị CI 120.5 s (3 lượt))
  "e2e:nhip-tim": 95,
  "e2e:map-card": 105, // trung vị CI 104,8 s (4 lượt)
  "e2e:elite-badge": 84, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 63 -> 84 (83,3 s)
  "e2e:map-style": 56, // 18/12 trung vị 5 lượt nightly: 68 -> 56 (55,5 s)
  "e2e:map": 98, // 18/12 trung vị 5 lượt nightly: 127 -> 98 (97,1 s)
  "e2e:chuot-thap": 129, // đo CI trung vị 08/12 (81 -> 129; trung vị CI 128.5 s (3 lượt))
  "e2e:xa-hoi": 103, // 18/12 trung vị 5 lượt nightly: 88 -> 103 (102,4 s)
  "e2e:hud": 93, // đo CI trung vị 08/12 (76 -> 93; trung vị CI 92.3 s (3 lượt))
  "e2e:skill-book": 43, // 18/12 trung vị 5 lượt nightly: 55 -> 43 (42,7 s)
  "e2e:chan-duong": 65,
  "e2e:look": 120, // ƯỚC ban đầu (2 tab Chrome + 3 login + ca 1/ca 3); cập nhật bằng trung vị CI >=5 lượt khi nối nightly
  "e2e:doc-duoc": 82, // 18/12 trung vị 4 lượt nightly XANH: 64 -> 82 (81,7 s)
  "e2e:skills-panel": 71, // đo CI trung vị 08/12 (61 -> 96; trung vị CI 95.1 s (3 lượt)); 11/12 trung vị 3 lượt 7 shard: 96 -> 71
  "e2e:act-confirm": 76, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 60 -> 76 (76,0 s)
  "e2e:giao-dien": 59,
  "e2e:equip-six": 70, // đo CI trung vị 08/12 (52 -> 70; trung vị CI 69.6 s (3 lượt))
  "e2e:tap-hold": 104, // đo CI trung vị 08/12 (50 -> 104; trung vị CI 103.5 s (3 lượt))
  "e2e:craft-ui": 47,
  "e2e:chieu": 57, // 09/12 trung vị 5 lượt: 46 -> 57
  "e2e:dpr": 36, // đo CI trung vị 08/12 (46 -> 36; trung vị CI 35.5 s (3 lượt))
  "e2e:goi-tai": 46,
  "e2e:bang-nap-luoi": 22, // 24/12 (#2576: thêm pha [0] tải trang thứ hai): trung vị 5 lượt CI no_retry XANH 21,8 s (19,3 / 20,0 / 21,8 / 25,9 / 30,6); trước đó 7
  "e2e:monster-status": 80, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 48 -> 80 (79,8 s)
  "e2e:aim-cursor": 40, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 50 -> 40 (39,9 s)
  "e2e:aim-mode": 35,
  "e2e:map-visual": 45,
  "e2e:status-badges": 64, // 18/12 trung vị 5 lượt nightly: 80 -> 64 (63,8 s)
  "e2e:move-stop": 45, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 31 -> 45 (44,6 s)
  "e2e:anim": 20, // ước (chưa có số đo CI đầy đủ)
  "e2e:cast-fx": 51, // 18/12 trung vị 5 lượt nightly: 110 -> 51 (50,6 s)
  "e2e:transition": 35, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 23 -> 35 (34,3 s)
  "e2e:sheet-swipe": 478, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 307 -> 478 (477,7 s)
  "e2e:ai-playtest-khung": 183, // 19/12 sau #2281 thêm `sect`: trung vị 5 lượt CI `only=ai-playtest-khung no_retry=true` trên `ff0486cc` (runs 50451883956 / 50452616125 / 50454500476 / 50455607637 / 50457019238): 160 -> 183 (183,4 s; dải 169,6-222,1 s, TB 189,8 s)
  "e2e:ai-playtest-chuong": 150, // TB 5 lượt: 137-166 s
  "e2e:ai-playtest-touch": 17, // 19/12 trung vị 5 lượt nightly `only=ai-playtest-touch` trên nhánh (runs 50419645163 / 50425904614 / 50426197778 / 50426411285 / 50426416959): 90 -> 17 (16,9 s); 5 lượt: 16,0 / 16,0 / 16,9 / 21,6 / 27,2 s (lượt đầu 27,2 s là khởi động lạnh)
  "e2e:ai-playtest-ambush": 15, // 1 bước × 1 khung + action chặn đường (chờ hộp thoại + ARM 700ms + bỏ chạy + đóng). 19-20/12: 5 lượt CI `only=ai-playtest-ambush no_retry=true` trên `0cb124f0` (runs 50526677869 / 50526953127 / 50527240346 / 50527525472 / 50527863496) đều XANH; thời gian script trên CI (dòng `[1/1] e2e:ai-playtest-ambush ... XANH (Ns)` trong log shard) = 10,3 / 9,5 / 10,5 / 22,8 / 10,6 s → trung vị 10,5 s (giảm 40 -> 15, như touch 90->17); wall-time job 118 s là của toàn 7 shard song song, KHÔNG dùng để đặt chi phí script
  "e2e:ai-playtest-rebirth": 15, // ước (chưa có số đo CI đầy đủ): 1 bước × 1 khung + action tái sinh (chờ Hoàng Tuyền + bấm Đầu thai + ARM chống click ma + chờ Mạnh Bà + end-state). Tương đương ambush (~10-15 s script); đo lại khi có lượt CI đầu
  "e2e:skill-fx": 27, // 18/12 trung vị 5 lượt nightly: 38 -> 27 (26,5 s)
  "e2e:pbolt-fx": 34, // đo CI trung vị 08/12 (44 -> 63; trung vị CI 62.4 s (3 lượt)); 09/12 trung vị 5 lượt: 63 -> 47; 11/12 trung vị 3 lượt 7 shard: 47 -> 34
  "e2e:forge-shop": 39,
  "e2e:limbo-dream": 28, // đo CI trung vị 08/12 (38 -> 28; trung vị CI 27.7 s (3 lượt))
  "e2e:chieu-dau": 31, // đo CI trung vị 08/12 (32 -> 46; trung vị CI 45.7 s (3 lượt)); 09/12 trung vị 5 lượt: 46 -> 31
  "e2e:boss-card": 29,
  "e2e:chieu-moi": 29,
  "e2e:chieu-bang-phong": 40, // ước (chưa có số đo CI đầy đủ): 4 dạng mới (bẫy/vùng/hào quang/đạn bay) server thật + Chrome; tương đương chieu-moi (29) + một ca, đo lại khi có lượt CI đầu
  "e2e:khac-nguon": 40, // đo CI trung vị 08/12 (27 -> 40; trung vị CI 39.6 s (3 lượt))
  "e2e:net-shield": 26,
  "e2e:tai-khoan": 11, // đo CI trung vị 08/12 (26 -> 11; trung vị CI 10.8 s (3 lượt))
  "e2e:skill-bar": 30, // 18/12 trung vị 5 lượt nightly: 43 -> 30 (29,7 s)
  "e2e:bi-canh": 14, // đo CI trung vị 08/12 (24 -> 14; trung vị CI 13.8 s (3 lượt))
  "e2e:limbo-engrave": 38, // đo CI trung vị 08/12 (24 -> 38; trung vị CI 37.2 s (3 lượt))
  "e2e:map-zoom": 23,
  "e2e:fx": 21,
  "e2e:npc-portrait": 21,
  "e2e:chan-dung-npc": 20, // ước từ 9 s của bản 7 NPC / 2 khung; nay 27 NPC / 3 khung, đo lại ở CI
  "e2e:than-nu": 29, // đo CI trung vị 08/12 (47 -> 29; trung vị CI 28.4 s (3 lượt))
  "e2e:quest-reward": 20,
  "e2e:tong-mon": 30, // đo CI trung vị 08/12 (19 -> 30; trung vị CI 29.9 s (3 lượt))
  "e2e:bi-canh-nga": 18, // 18/12 trung vị 5 lượt nightly: 28 -> 18 (18 s)
  e2e: 17,
  "e2e:book-bag": 30, // đo CI trung vị 08/12 (17 -> 30; trung vị CI 29.1 s (3 lượt))
  "e2e:noi-lai": 17,
  "e2e:status-speed": 16,
  "e2e:tro-nang": 31, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 18 -> 31 (30,1 s)
  "e2e:nguoi-moi": 15,
  "e2e:atlas-hoa-than": 38, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 27 -> 38 (37,7 s)
  "e2e:kiep-moi": 13,
  "e2e:net-slow": 13,
  "e2e:tra-nhiem-vu": 13,
  "e2e:bag-names": 12,
  "e2e:chieu-vo-sac": 12,
  "e2e:quick-labels": 12,
  "e2e:keycap": 5, // 23/12 trung vị 5 lượt CI only=keycap no_retry (51353451093 / 51354221258 / 51354737161 / 51355248652 / 51355761295: 10,2 / 3,1 / 4,2 / 5,0 / 3,3 s): 15 (ước) -> 5 (4,2 s)
  "e2e:chat-luong": 22, // 11/12 trung vị 3 lượt 7 shard: 11 -> 22
  "e2e:sfx": 80, // 26/12: 30 -> 80 sau khi thêm ca tiếng riêng từng chiêu (#3171); hai lượt CI 80,5 / 77,2 s (51908645488 / 51910731062)
  "e2e:nhac": 80, // 26/12 (#3248: thêm ca bấm đủ 106 tệp): 28 -> 80, ba lượt CI 79 / 78 / 78 s (51933913957); trước đó trung vị 5 lượt CI 22,9 s (51901165437 / 51902236981 / 51903511606 / 51908121210 / 51908645488: 13,3 / 20,8 / 23,2 / 29,9 / 22,9), cộng ~5 s cho ca tiếng quái (#3173)
  "e2e:lod": 36, // 11/12 trung vị 3 lượt 7 shard: 50 -> 36
  "e2e:khu-dan-cu": 30, // ước từ ~15 s trên máy; đo lại bằng shard-costs-suggest khi có 3 lượt CI
  "e2e:tween": 19, // đo CI trung vị 08/12 (46 -> 30; trung vị CI 29.9 s (3 lượt)); 11/12 trung vị 3 lượt 7 shard: 30 -> 19
  "e2e:windup-fx": 58, // trung vị CI 75,6 s (4 lượt); 11/12 trung vị 3 lượt 7 shard: 76 -> 58
  "e2e:world-fx": 132, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 90 -> 132 (131,8 s; 50772654192 đo 145,2 s)
  "e2e:ct2-fx": 70, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 55 -> 70 (69,4 s)
  "e2e:cultivation-fx": 62, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 42 -> 62 (62,0 s)
  "e2e:persist-fx": 72, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 53 -> 72 (71,8 s)
  "e2e:combat-fx": 184, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 124 -> 184 (183,6 s)
  "e2e:warn-bolt-fx": 137, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 98 -> 137 (137,0 s)
  "e2e:forced-colors": 79, // 18/12 trung vị 5 lượt nightly: 96 -> 79 (78,5 s)
  "e2e:prefers-contrast": 10, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 21 -> 10 (9,6 s)
  "e2e:dialog-focus": 21, // đo CI trung vị 08/12 (37 -> 21; trung vị CI 20.5 s (1 lượt))
  "e2e:reduced-motion": 18, // đo CI trung vị 08/12 (29 -> 18; trung vị CI 17.6 s (1 lượt))
  "e2e:party-panel": 17, // trung vị CI (5 lượt only=<8 tên> no_retry, 07/12, runs 47749449892 / 47749476374 / 47750066511 / 47750810801 / 47751500791): 14,5 / 16,3 / 16,8 / 20,1 / 21,1 s
  "e2e:player-menu": 10, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 7,6 / 8,4 / 9,6 / 10,7 / 14,4 s
  "e2e:duel-hud-ngang": 10, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 9,1 / 9,7 / 10,3 / 10,9 / 12,9 s
  "e2e:modal-ket-thuc-ngang": 28, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 41 -> 28 (27,7 s)
  "e2e:moi-nam-ngang": 26, // đo CI trung vị 08/12 (44 -> 26; trung vị CI 25.9 s (1 lượt))
  "e2e:sect-confirm-touch": 142, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 171 -> 142 (141,6 s)
  "e2e:dhud-thu-gon": 31, // đo CI trung vị 08/12 (51 -> 31; trung vị CI 30.6 s (1 lượt))
  "e2e:thap-hud": 72, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 58 -> 72 (71,5 s)
  "e2e:thu-mon-thap": 59, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 45 -> 59 (58,9 s)
  "e2e:tao-nv": 22, // đo CI trung vị 17/12 (ước 90 -> 22; trung vị CI 21,7 s (5 lượt `no_retry` XANH: 14,5 / 20,1 / 21,7 / 26,9 / 30,0 s))
  "e2e:ngoai-hinh-lop": 26, // đo CI trung vị 17/12 (ước 25 -> 26; trung vị CI 25,7 s (5 lượt `no_retry` XANH trên đầu 3b274844: 7,4 / 25,3 / 25,7 / 31,6 / 42,6 s; 5 lượt trước trên đầu b07d1c71, trước khi đổi tên mô-đun: 15,8 / 17,7 / 25,2 / 40,4 / 50,6 s); 3 x lớn nhất = 152 s < 300 nên không cần hạn riêng))
  "e2e:salon": 44, // đo CI trung vị 17/12 (ước 15 -> 44; trung vị CI 44,4 s (5 lượt `no_retry` XANH: 17,2 / 43,9 / 44,4 / 45,3 / 49,1 s; 3 x lớn nhất = 147 s < 300 nên không cần hạn riêng))
  "e2e:phuc-suc": 51, // đo CI trung vị 25/12 (ước 60 -> 51; trung vị CI 51,4 s (5 lượt `no_retry` XANH liền nhau trên đầu 08987dc4, runs 51725603494 / 51726858123 / 51728749032 / 51729494191 / 51730228573: 43,2 / 47,6 / 51,4 / 55,7 / 77,5 s; 3 x lớn nhất = 233 s < 300 nên không cần hạn riêng))
  "e2e:tu-do": 125, // đo CI trung vị 17/12 (ước 60 -> 125; trung vị CI 125,0 s (5 lượt `no_retry` XANH: 68,8 / 109,9 / 125,0 / 137,5 / 182,2 s))
  "e2e:hide-ghost-click-a": 120, // 18/12 trung vị 5 lượt nightly: 143 -> 120 (119,1 s)
  "e2e:hide-ghost-click-b": 144, // trung vị CI 144,0 s (cùng 5 lượt: 119,4 / 132,5 / 144,0 / 156,5 / 164,6 s; 3 x lớn nhất = 494 s > 300 nên có sàn 540)
  "e2e:dau-thai-moi": 9,
  "e2e:quest-log": 9,
  "e2e:chat-title": 8,
  "e2e:newbie-guide": 25, // đo CI trung vị 08/12 (8 -> 25; trung vị CI 24.6 s (2 lượt))
  "e2e:quest-ready": 8,
  "e2e:limbo-fx": 7,
  "e2e:pk": 9, // đo CI trung vị 08/12 (7 -> 19; trung vị CI 18.8 s (3 lượt)); 09/12 trung vị 5 lượt: 19 -> 9
  "e2e:phien-ban": 7, // 18/12 trung vị 5 lượt nightly: 18 -> 7 (6,3 s)
  "e2e:rarity": 6,
  "e2e:ban-do-trong": 5,
  "e2e:minimap-zone": 4,
  "e2e:pwa": 2,
  "e2e:lua-chon-cuoi": 31, // đo CI trung vị 08/12 (mới; trung vị CI 31 s (3 lượt))
  "e2e:dao-bay": 140, // 25/12 (J, #2964): chưa có trung vị CI; ba lượt ghim một lõi ở máy 139-172 s
  "e2e:lua-chon-cuoi-that": 12, // đo CI trung vị 08/12 (mới; trung vị CI 11.1 s (3 lượt))
  "e2e:canh-quan": 163, // 27/12 chia ba (bản nguyên > 600 s): trung vị 5 lượt CI `only=<3 phần> no_retry` (runs 52032445827 / 52033230695 / 52033700933 / 52034290848 / 52034691914): 117,1-197,8 s
  "e2e:canh-quan-goi-1": 101, // cùng 5 lượt: 79,2-172,0 s
  "e2e:canh-quan-goi-2": 132, // cùng 5 lượt: 108,8-265,1 s
  "e2e:mo-che-nguoi": 16, // 18/12 đo CI nightly 50182878933 (16 s; trước đó dispatch 23-26 s)
  "e2e:ke-phim-dau-ban": 12, // 18/12 trung vị 2 lượt nightly (11,8 s)
  "e2e:snap-touch": 31, // #2740: trung vị 5 lượt CI only=snap-touch,snap-sheet,leak-test no_retry (51638362921 / 51638805215 / 51639300214 / 51640039964 / 51640640887): 28,6-37,0 s
  "e2e:snap-sheet": 66, // cùng 5 lượt: 57,7-66,9 s
  "e2e:leak-test": 35, // cùng 5 lượt: 24,2-36,9 s
  "e2e:quai-khung": 102, // #2744 phần 2: trung vị 5 lượt CI only=quai-khung no_retry (51656274410 / 51656807681 / 51657308116 / 51657972573 / 51658643422): 79,1-129,3 s (79,1 / 84,5 / 102,1 / 122,0 / 129,3)
  "e2e:hu-fx": 41, // #2953: trung vị 5 lượt CI only=hu-fx,quai-cay no_retry (51763628433 / 51764171957 / 51764501723 / 51764932221 / 51765227050): 34,5-57,9 s
  "e2e:quai-cay": 8, // cùng 5 lượt: 2,7-13,4 s
  "e2e:canvas2d": 15, // 28/12 mở rộng thêm Phần 2 máy chủ thật (#3392; cục bộ ~9 s, ước CI ~15 s)
  "e2e:avatar8": 68, // #3147: trung vị 5 lượt CI only=avatar8,ct,npc-dt no_retry (51871761029 / 51872173509 / 51872537241 / 51872905251 / 51873266841): 67,3 s
  "e2e:ct": 34, // cùng 5 lượt: 33,8 s
  "e2e:npc-dt": 30, // cùng 5 lượt: 29,4 s
};

/** Chi phí giả định (giây) cho kịch bản chưa có dòng trong `SCRIPT_COST_SEC`. */
export const DEFAULT_SCRIPT_COST_SEC = 60;

/** Chi phí ước tính của một kịch bản. Tra bằng `hasOwnProperty` (tên script đến từ package.json, không tin `constructor`). */
export function costSecFor(script: string): number {
  return Object.prototype.hasOwnProperty.call(SCRIPT_COST_SEC, script)
    ? SCRIPT_COST_SEC[script]
    : DEFAULT_SCRIPT_COST_SEC;
}
