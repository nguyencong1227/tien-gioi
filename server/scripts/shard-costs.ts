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
  "e2e:ambush": 139, // 29/12 trung vị 3 lượt CI đầy đủ (52301948574 / 52287187946 / 52188808428): 198 -> 139 (138,3 s)
  "e2e:sect-hall": 165, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 200 -> 165 (165,0 s)
  "e2e:inv-select": 192, // 01/01 trung vị 3 lượt 9-shard (53067884837 / 52874395464 / 52652818479): 159 -> 192 (191,7 s)
  "e2e:sect-vault": 214, // trung vị CI 213,4 s (4 lượt 06-08/12; 166 là số cũ)
  "e2e:chuyen-canh": 191, // 29/12 trung vị 3 lượt CI đầy đủ (52301948574 / 52287187946 / 52188808428): 308 -> 191 (190,5 s)
  "e2e:ban-phim": 105, // 29/12 trung vị 3 lượt CI đầy đủ: 142 -> 105 (104,1 s)
  "e2e:move-keys": 130,
  "e2e:text-size": 209, // đo CI trung vị 08/12 (170 -> 209; trung vị CI 208.8 s (3 lượt))
  "e2e:skill-touch": 141, // 11/12 trung vị 3 lượt 7 shard: 120 -> 141
  "e2e:hud-cung": 294, // 02/01/2027 trung vị 5 lượt CI only=hud-cung no_retry, có đổi bên nút + ba cỡ nút (#4002): 271,6 / 293,2 / 294,0 / 313,7 / 414,1 s (trước đó 245)
  "e2e:sell-confirm": 98, // trung vị CI 97,5 s (4 lượt)
  "e2e:shop-qty": 111, // 01/01 trung vị 3 lượt 9-shard: 152 -> 111 (110,1 s)
  "e2e:limbo-confirm": 132, // đo CI trung vị 08/12 (109 -> 132; trung vị CI 132 s (3 lượt))
  "e2e:boss-bar": 121, // đo CI trung vị 08/12 (98 -> 121; trung vị CI 120.5 s (3 lượt))
  "e2e:nhip-tim": 111, // 29/12 trung vị 3 lượt CI đầy đủ: 95 -> 111 (110,4 s)
  "e2e:map-card": 105, // trung vị CI 104,8 s (4 lượt)
  "e2e:elite-badge": 84, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 63 -> 84 (83,3 s)
  "e2e:map-style": 59, // 01/01 trung vị 3 lượt 9-shard: 89 -> 59 (58,8 s)
  "e2e:map": 82, // 01/01 trung vị 3 lượt 9-shard: 98 -> 82 (81,8 s)
  "e2e:chuot-thap": 129, // đo CI trung vị 08/12 (81 -> 129; trung vị CI 128.5 s (3 lượt))
  "e2e:xa-hoi": 103, // 18/12 trung vị 5 lượt nightly: 88 -> 103 (102,4 s)
  "e2e:hud": 93, // đo CI trung vị 08/12 (76 -> 93; trung vị CI 92.3 s (3 lượt))
  "e2e:skill-book": 43, // 18/12 trung vị 5 lượt nightly: 55 -> 43 (42,7 s)
  "e2e:chan-duong": 65,
  "e2e:look": 120, // ƯỚC ban đầu (2 tab Chrome + 3 login + ca 1/ca 3); cập nhật bằng trung vị CI >=5 lượt khi nối nightly
  "e2e:doc-duoc": 82, // 18/12 trung vị 4 lượt nightly XANH: 64 -> 82 (81,7 s)
  "e2e:dan-duong": 90, // ước (B, 02/01/2027, mục 152): ~40 s cục bộ x ~2,3 (hai khung); thay bằng trung vị CI của >= 5 lượt only=e2e:dan-duong
  "e2e:thanh-the": 80, // 02/01/2027 trung vị 5 lượt CI only=thanh-the no_retry: 74,5 / 79,2 / 80,3 / 82,7 / 99,7 s (ước cũ 90)
  "e2e:cong-phap-moi": 129, // 02/01/2027 trung vị 5 lượt CI only=cong-phap-moi no_retry: 118,1 / 119,3 / 128,9 / 130,9 / 143,7 s (ước cũ 180)
  "e2e:dao-the-moi": 118, // 02/01/2027 trung vị 5 lượt CI only=... no_retry: 117,8 / 102,4 / 116,5 / 135,7 / 117,9 s (ước cũ 160; đo trước khi thêm mục khoá món / Trả N nhiệm vụ vào kịch bản)
  "e2e:tui-moi": 74, // 02/01/2027 trung vị 5 lượt CI only=... no_retry: 78,1 / 74,3 / 69,5 / 73,6 / 106,4 s (ước cũ 115; đo trước khi thêm mục khoá món / Trả N nhiệm vụ vào kịch bản)
  "e2e:ban-do-thua": 90, // ƯỚC (B, 02/01/2027, #3883): ~60-90 s cục bộ (năm khung, Vite tự dựng); thay bằng trung vị CI của >= 5 lượt `only=ban-do-thua` `no_retry` khi nối nightly
  "e2e:nhiem-vu-moi": 58, // 02/01/2027 trung vị 5 lượt CI only=... no_retry: 53,6 / 63,2 / 54,4 / 65,2 / 58,4 s (ước cũ 90; đo trước khi thêm mục khoá món / Trả N nhiệm vụ vào kịch bản)
  "e2e:menu-moi": 52, // 02/01/2027 trung vị 5 lượt CI only=... no_retry: 58,6 / 51,9 / 44,1 / 48,1 / 51,7 s (ước cũ 90; đo trước khi thêm mục khoá món / Trả N nhiệm vụ vào kịch bản)
  "e2e:act-confirm": 64, // 01/01 trung vị 3 lượt 9-shard: 76 -> 64 (63,4 s)
  "e2e:giao-dien": 59,
  "e2e:tap-hold": 104, // đo CI trung vị 08/12 (50 -> 104; trung vị CI 103.5 s (3 lượt))
  "e2e:craft-ui": 61, // 01/01 trung vị 3 lượt 9-shard: 47 -> 61 (60,4 s)
  "e2e:chieu": 57, // 09/12 trung vị 5 lượt: 46 -> 57
  "e2e:dpr": 36, // đo CI trung vị 08/12 (46 -> 36; trung vị CI 35.5 s (3 lượt))
  "e2e:goi-tai": 46,
  "e2e:bang-nap-luoi": 22, // 24/12 (#2576: thêm pha [0] tải trang thứ hai): trung vị 5 lượt CI no_retry XANH 21,8 s (19,3 / 20,0 / 21,8 / 25,9 / 30,6); trước đó 7
  "e2e:monster-status": 31, // 29/12 trung vị 3 lượt CI đầy đủ: 80 -> 31 (30,7 s)
  "e2e:aim-cursor": 39, // 01/01 trung vị 3 lượt 9-shard: 51 -> 39 (38,4 s)
  "e2e:aim-mode": 46, // 29/12 trung vị 3 lượt CI đầy đủ: 35 -> 46 (45,6 s)
  "e2e:map-visual": 56, // 01/01 trung vị 3 lượt 9-shard: 45 -> 56 (55,8 s)
  "e2e:status-badges": 80, // 29/12 trung vị 3 lượt CI đầy đủ: 64 -> 80 (79,2 s)
  "e2e:move-stop": 33, // 01/01 trung vị 3 lượt 9-shard: 45 -> 33 (32,5 s)
  "e2e:anim": 20, // ước (chưa có số đo CI đầy đủ)
  "e2e:cast-fx": 102, // 01/01 trung vị 3 lượt 9-shard: 86 -> 102 (101,1 s)
  "e2e:transition": 25, // 29/12 trung vị 3 lượt CI đầy đủ: 35 -> 25 (24,6 s)
  "e2e:sheet-swipe": 385, // 01/01 trung vị 3 lượt 9-shard: 328 -> 385 (384,7 s)
  "e2e:ai-playtest-khung": 211, // 01/01 trung vị 3 lượt 9-shard: 183 -> 211 (210,5 s)
  "e2e:ai-playtest-chuong": 150, // TB 5 lượt: 137-166 s
  "e2e:ai-playtest-touch": 17, // 19/12 trung vị 5 lượt nightly `only=ai-playtest-touch` trên nhánh (runs 50419645163 / 50425904614 / 50426197778 / 50426411285 / 50426416959): 90 -> 17 (16,9 s); 5 lượt: 16,0 / 16,0 / 16,9 / 21,6 / 27,2 s (lượt đầu 27,2 s là khởi động lạnh)
  "e2e:ai-playtest-ambush": 15, // 1 bước × 1 khung + action chặn đường (chờ hộp thoại + ARM 700ms + bỏ chạy + đóng). 19-20/12: 5 lượt CI `only=ai-playtest-ambush no_retry=true` trên `0cb124f0` (runs 50526677869 / 50526953127 / 50527240346 / 50527525472 / 50527863496) đều XANH; thời gian script trên CI (dòng `[1/1] e2e:ai-playtest-ambush ... XANH (Ns)` trong log shard) = 10,3 / 9,5 / 10,5 / 22,8 / 10,6 s → trung vị 10,5 s (giảm 40 -> 15, như touch 90->17); wall-time job 118 s là của toàn 7 shard song song, KHÔNG dùng để đặt chi phí script
  "e2e:ai-playtest-rebirth": 15, // ước (chưa có số đo CI đầy đủ): 1 bước × 1 khung + action tái sinh (chờ Hoàng Tuyền + bấm Đầu thai + ARM chống click ma + chờ Mạnh Bà + end-state). Tương đương ambush (~10-15 s script); đo lại khi có lượt CI đầu
  "e2e:skill-fx": 27, // 18/12 trung vị 5 lượt nightly: 38 -> 27 (26,5 s)
  "e2e:pbolt-fx": 48, // 01/01 trung vị 3 lượt 9-shard: 34 -> 48 (47,3 s)
  "e2e:forge-shop": 39,
  "e2e:limbo-dream": 28, // đo CI trung vị 08/12 (38 -> 28; trung vị CI 27.7 s (3 lượt))
  "e2e:chieu-dau": 31, // đo CI trung vị 08/12 (32 -> 46; trung vị CI 45.7 s (3 lượt)); 09/12 trung vị 5 lượt: 46 -> 31
  "e2e:boss-card": 29,
  "e2e:chieu-moi": 29,
  "e2e:chieu-bang-phong": 25, // 29/12 trung vị 3 lượt CI đầy đủ: 40 -> 25 (25,0 s)
  "e2e:khac-nguon": 27, // 01/01 trung vị 3 lượt 9-shard: 40 -> 27 (26,9 s)
  "e2e:net-shield": 26,
  "e2e:tai-khoan": 11, // đo CI trung vị 08/12 (26 -> 11; trung vị CI 10.8 s (3 lượt))
  "e2e:skill-bar": 61, // 02/01/2027 một lượt CI 60,8 s sau khi thêm ca hỏi gắn ô (#3884); trước đó 30
  "e2e:bi-canh": 14, // đo CI trung vị 08/12 (24 -> 14; trung vị CI 13.8 s (3 lượt))
  "e2e:limbo-engrave": 38, // đo CI trung vị 08/12 (24 -> 38; trung vị CI 37.2 s (3 lượt))
  "e2e:map-zoom": 23,
  "e2e:fx": 21,
  "e2e:npc-portrait": 21,
  "e2e:chan-dung-npc": 32, // 01/01 trung vị 3 lượt 9-shard: 20 -> 32 (32,0 s)
  "e2e:than-nu": 29, // đo CI trung vị 08/12 (47 -> 29; trung vị CI 28.4 s (3 lượt))
  "e2e:quest-reward": 20,
  "e2e:tong-mon": 30, // đo CI trung vị 08/12 (19 -> 30; trung vị CI 29.9 s (3 lượt))
  "e2e:bi-canh-nga": 18, // 18/12 trung vị 5 lượt nightly: 28 -> 18 (18 s)
  e2e: 17,
  "e2e:book-bag": 30, // đo CI trung vị 08/12 (17 -> 30; trung vị CI 29.1 s (3 lượt))
  "e2e:noi-lai": 17,
  "e2e:status-speed": 16,
  "e2e:tro-nang": 21, // 29/12 trung vị 3 lượt CI đầy đủ: 31 -> 21 (20,8 s)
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
  "e2e:sfx": 57, // 29/12 trung vị 3 lượt CI đầy đủ: 80 -> 57 (56,3 s)
  "e2e:nhac": 80, // 26/12 (#3248: thêm ca bấm đủ 106 tệp): 28 -> 80, ba lượt CI 79 / 78 / 78 s (51933913957); trước đó trung vị 5 lượt CI 22,9 s (51901165437 / 51902236981 / 51903511606 / 51908121210 / 51908645488: 13,3 / 20,8 / 23,2 / 29,9 / 22,9), cộng ~5 s cho ca tiếng quái (#3173)
  "e2e:lod": 36, // 11/12 trung vị 3 lượt 7 shard: 50 -> 36
  "e2e:khu-dan-cu": 102, // 01/01 trung vị 3 lượt 9-shard: 86 -> 102 (101,9 s)
  "e2e:tween": 35, // 29/12 trung vị 3 lượt CI đầy đủ: 19 -> 35 (34,8 s)
  "e2e:windup-fx": 63, // 01/01 trung vị 3 lượt 9-shard: 84 -> 63 (62,4 s)
  "e2e:world-fx": 109, // 01/01 trung vị 3 lượt 9-shard: 132 -> 109 (108,6 s)
  "e2e:ct2-fx": 71, // 01/01 trung vị 3 lượt 9-shard: 58 -> 71 (70,3 s)
  "e2e:cultivation-fx": 81, // 01/01 trung vị 3 lượt 9-shard: 101 -> 81 (80,9 s)
  "e2e:persist-fx": 49, // 29/12 trung vị 3 lượt CI đầy đủ: 72 -> 49 (48,3 s)
  "e2e:combat-fx": 145, // 29/12 trung vị 3 lượt CI đầy đủ: 184 -> 145 (144,7 s)
  "e2e:warn-bolt-fx": 179, // 01/01 trung vị 3 lượt 9-shard: 137 -> 179 (179,0 s)
  "e2e:forced-colors": 73, // 01/01 trung vị 3 lượt 9-shard: 108 -> 73 (72,4 s)
  "e2e:prefers-contrast": 10, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 21 -> 10 (9,6 s)
  "e2e:dialog-focus": 21, // đo CI trung vị 08/12 (37 -> 21; trung vị CI 20.5 s (1 lượt))
  "e2e:reduced-motion": 18, // đo CI trung vị 08/12 (29 -> 18; trung vị CI 17.6 s (1 lượt))
  "e2e:party-panel": 17, // trung vị CI (5 lượt only=<8 tên> no_retry, 07/12, runs 47749449892 / 47749476374 / 47750066511 / 47750810801 / 47751500791): 14,5 / 16,3 / 16,8 / 20,1 / 21,1 s
  "e2e:player-menu": 10, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 7,6 / 8,4 / 9,6 / 10,7 / 14,4 s
  "e2e:duel-hud-ngang": 10, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 9,1 / 9,7 / 10,3 / 10,9 / 12,9 s
  "e2e:modal-ket-thuc-ngang": 35, // 01/01 trung vị 3 lượt 9-shard: 45 -> 35 (34,6 s)
  "e2e:moi-nam-ngang": 26, // đo CI trung vị 08/12 (44 -> 26; trung vị CI 25.9 s (1 lượt))
  "e2e:sect-confirm-touch": 142, // 21/12 runner Chrome 159, trung vị 3 lượt CI: 171 -> 142 (141,6 s)
  "e2e:dhud-thu-gon": 31, // đo CI trung vị 08/12 (51 -> 31; trung vị CI 30.6 s (1 lượt))
  "e2e:thap-hud": 55, // 29/12 trung vị 3 lượt CI đầy đủ: 72 -> 55 (54,4 s)
  "e2e:thu-mon-thap": 33, // 01/01 trung vị 3 lượt 9-shard: 45 -> 33 (32,1 s)
  "e2e:tao-nv": 22, // đo CI trung vị 17/12 (ước 90 -> 22; trung vị CI 21,7 s (5 lượt `no_retry` XANH: 14,5 / 20,1 / 21,7 / 26,9 / 30,0 s))
  "e2e:ngoai-hinh-lop": 62, // 29/12 trung vị 3 lượt CI đầy đủ: 26 -> 62 (61,1 s)
  "e2e:salon": 44, // đo CI trung vị 17/12 (ước 15 -> 44; trung vị CI 44,4 s (5 lượt `no_retry` XANH: 17,2 / 43,9 / 44,4 / 45,3 / 49,1 s; 3 x lớn nhất = 147 s < 300 nên không cần hạn riêng))
  "e2e:phuc-suc": 53, // 01/01 trung vị 3 lượt 9-shard: 39 -> 53 (52,4 s)
  "e2e:tu-do": 188, // 01/01 trung vị 3 lượt 9-shard: 159 -> 188 (187,8 s)
  "e2e:hide-ghost-click-a": 116, // 01/01 trung vị 3 lượt 9-shard: 160 -> 116 (115,2 s)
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
  "e2e:dao-bay": 44, // 01/01 trung vị 3 lượt 9-shard: 140 (ước) -> 44 (43,5 s)
  "e2e:lua-chon-cuoi-that": 12, // đo CI trung vị 08/12 (mới; trung vị CI 11.1 s (3 lượt))
  "e2e:canh-quan": 179, // 01/01 trung vị 3 lượt 9-shard: 218 -> 179 (178,3 s)
  "e2e:canh-quan-goi-1": 91, // 01/01 trung vị 3 lượt 9-shard: 179 -> 91 (90,8 s)
  "e2e:canh-quan-goi-2": 102, // 01/01 trung vị 3 lượt 9-shard: 221 -> 102 (102,0 s)
  "e2e:mo-che-nguoi": 16, // 18/12 đo CI nightly 50182878933 (16 s; trước đó dispatch 23-26 s)
  "e2e:ke-phim-dau-ban": 12, // 18/12 trung vị 2 lượt nightly (11,8 s)
  "e2e:snap-touch": 31, // #2740: trung vị 5 lượt CI only=snap-touch,snap-sheet,leak-test no_retry (51638362921 / 51638805215 / 51639300214 / 51640039964 / 51640640887): 28,6-37,0 s
  "e2e:snap-sheet": 55, // 01/01 trung vị 3 lượt 9-shard: 66 -> 55 (54,5 s)
  "e2e:leak-test": 35, // cùng 5 lượt: 24,2-36,9 s
  "e2e:quai-khung": 102, // #2744 phần 2: trung vị 5 lượt CI only=quai-khung no_retry (51656274410 / 51656807681 / 51657308116 / 51657972573 / 51658643422): 79,1-129,3 s (79,1 / 84,5 / 102,1 / 122,0 / 129,3)
  "e2e:hu-fx": 105, // 29/12 trung vị 3 lượt CI đầy đủ: 41 -> 105 (104,4 s)
  "e2e:quai-cay": 8, // cùng 5 lượt: 2,7-13,4 s
  "e2e:canvas2d": 15, // 28/12 mở rộng thêm Phần 2 máy chủ thật (#3392; cục bộ ~9 s, ước CI ~15 s)
  "e2e:avatar8": 68, // #3147: trung vị 5 lượt CI only=avatar8,ct,npc-dt no_retry (51871761029 / 51872173509 / 51872537241 / 51872905251 / 51873266841): 67,3 s
  "e2e:ct": 34, // cùng 5 lượt: 33,8 s
  "e2e:npc-dt": 30, // cùng 5 lượt: 29,4 s
  "e2e:dong-phu": 21, // #3580: trung vị 5 lượt CI only=dong-phu no_retry XANH (52892296360 / 52892318045 / 52894054102 / 52894073908 / 52895646014): 14,2 / 19,8 / 21,0 / 22,8 / 24,0 s (3 x lớn nhất = 72 s < 300)
  "e2e:linh-thu": 14, // #3637: trung vị 5 lượt CI only=linh-thu no_retry XANH (53098813356 / 53099252501 / 53099566697 / 53099834777 / 53100168085): 13,9 / 19,0 / 15,6 / 11,9 / 11,5 s (trung vị 13,9 s; 3 x lớn nhất = 57,0 s < 300)
  "e2e:gm-bang": 25, // ƯỚC (B, #3707: đo cục bộ ~40 s ở tải thấp gồm cả dựng client; runner CI chậm hơn): thay bằng trung vị CI >= 5 lượt only=gm-bang no_retry sau khi vào main
  "e2e:quay-le": 18, // #3596: trung vị 5 lượt CI only=quay-le no_retry XANH (53018378249 / 53018476987 / 53020684012 / 53020773289 / 53023068803): 15,2 / 16,1 / 17,5 / 20,2 / 57,6 s (3 x lớn nhất = 172,8 s < 300)
  "e2e:tran-phap": 24, // #3633: trung vị 5 lượt CI only=tran-phap no_retry XANH (53034977383 / 53034991326 / 53037035985 / 53037048463 / 53039163988): 14,6 / 22,1 / 24,0 / 24,2 / 45,0 s (3 x lớn nhất = 135,0 s < 300)
  "e2e:ngu-kiem": 27, // #3845: trung vị 5 lượt CI only=ngu-kiem no_retry XANH (53240974219 / 53241003429 / 53241177540 / 53241345313 / 53241539563): 21,5 / 25,4 / 27,4 / 29,3 / 30,3 s (3 x lớn nhất = 91 s < 300)
};

/** Chi phí giả định (giây) cho kịch bản chưa có dòng trong `SCRIPT_COST_SEC`. */
export const DEFAULT_SCRIPT_COST_SEC = 60;

/** Chi phí ước tính của một kịch bản. Tra bằng `hasOwnProperty` (tên script đến từ package.json, không tin `constructor`). */
export function costSecFor(script: string): number {
  return Object.prototype.hasOwnProperty.call(SCRIPT_COST_SEC, script)
    ? SCRIPT_COST_SEC[script]
    : DEFAULT_SCRIPT_COST_SEC;
}
