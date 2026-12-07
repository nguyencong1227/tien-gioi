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
  "e2e:ambush": 200, // ước (chưa có số đo CI đầy đủ)
  "e2e:sect-hall": 200,
  "e2e:inv-select": 191,
  "e2e:sect-vault": 166,
  "e2e:chuyen-canh": 158,
  "e2e:ban-phim": 144,
  "e2e:move-keys": 130,
  "e2e:text-size": 170, // ước: thêm 640x360 + 568x320 ở #1927 (A đo ~165 s, B đo 167 s cục bộ); thay bằng số đo CI của nightly kế
  "e2e:skill-touch": 120,
  "e2e:sell-confirm": 115,
  "e2e:shop-qty": 115,
  "e2e:limbo-confirm": 109,
  "e2e:boss-bar": 98,
  "e2e:nhip-tim": 95,
  "e2e:map-card": 91,
  "e2e:elite-badge": 90, // ước (chưa có số đo CI đầy đủ)
  "e2e:map-style": 85,
  "e2e:map": 82,
  "e2e:chuot-thap": 81,
  "e2e:xa-hoi": 79,
  "e2e:hud": 76,
  "e2e:skill-book": 70, // ước (chưa có số đo CI đầy đủ)
  "e2e:chan-duong": 65,
  "e2e:doc-duoc": 63,
  "e2e:skills-panel": 61,
  "e2e:act-confirm": 60,
  "e2e:giao-dien": 59,
  "e2e:equip-six": 52,
  "e2e:tap-hold": 50,
  "e2e:craft-ui": 47,
  "e2e:chieu": 46,
  "e2e:dpr": 46,
  "e2e:goi-tai": 46,
  "e2e:bang-nap-luoi": 40, // ước (chưa có số đo CI)
  "e2e:monster-status": 46,
  "e2e:aim-cursor": 50,
  "e2e:aim-mode": 35,
  "e2e:map-visual": 45,
  "e2e:status-badges": 40,
  "e2e:move-stop": 45,
  "e2e:anim": 20, // ước (chưa có số đo CI đầy đủ)
  "e2e:cast-fx": 56,
  "e2e:transition": 20,
  "e2e:sheet-swipe": 300,
  "e2e:ai-playtest-khung": 160, // TB 5 lượt CI no_retry trên nhánh (runs 46562559432 ... 46564297539): 137-171 s
  "e2e:ai-playtest-chuong": 150, // TB 5 lượt: 137-166 s
  "e2e:skill-fx": 39,
  "e2e:pbolt-fx": 44, // CI: 43,2 s (5 lượt bản trước) và 48,7 s (5 lượt bản cuối), chi-phi-shard không báo lệch
  "e2e:forge-shop": 39,
  "e2e:limbo-dream": 38,
  "e2e:chieu-dau": 32,
  "e2e:boss-card": 29,
  "e2e:chieu-moi": 29,
  "e2e:khac-nguon": 27,
  "e2e:net-shield": 26,
  "e2e:tai-khoan": 26,
  "e2e:skill-bar": 25,
  "e2e:bi-canh": 24,
  "e2e:limbo-engrave": 24,
  "e2e:map-zoom": 23,
  "e2e:fx": 21,
  "e2e:npc-portrait": 21,
  "e2e:chan-dung-xianxia": 19, // 17,3-19,0 s ở 5 lượt CI no_retry (#1796)
  "e2e:than-nu": 47, // 22,3-47,1 s (TB 34,7) ở 5 lượt CI no_retry; lấy số lớn nhất làm chi phí
  "e2e:quest-reward": 20,
  "e2e:tong-mon": 19,
  "e2e:bi-canh-nga": 18,
  e2e: 17,
  "e2e:book-bag": 17,
  "e2e:noi-lai": 17,
  "e2e:status-speed": 16,
  "e2e:tro-nang": 16,
  "e2e:nguoi-moi": 15,
  "e2e:atlas-hoa-than": 14,
  "e2e:kiep-moi": 13,
  "e2e:net-slow": 13,
  "e2e:tra-nhiem-vu": 13,
  "e2e:bag-names": 12,
  "e2e:chieu-vo-sac": 12,
  "e2e:quick-labels": 12,
  "e2e:chat-luong": 11,
  "e2e:sfx": 40,
  "e2e:lod": 50,
  "e2e:tween": 46,
  "e2e:windup-fx": 65,
  "e2e:world-fx": 128,
  "e2e:ct2-fx": 69,
  "e2e:cultivation-fx": 58,
  "e2e:persist-fx": 77, // trung vị CI 76,6 s (5 lượt, chi-phi-shard)
  "e2e:combat-fx": 164, // trung vị CI 164 s (4 lượt, chi-phi-shard)
  "e2e:warn-bolt-fx": 129, // trung vị CI 128,3 s (5 lượt, chi-phi-shard)
  "e2e:forced-colors": 96, // trung vị CI 96,4 s (5 lượt only=forced-colors no_retry, 07/12, sau #1969 của I chạy thêm ?gd=tulam: 85,4 / 95,1 / 96,4 / 111,6 / 121,9 s; trước #1969 ~53 s)
  "e2e:prefers-contrast": 21, // trung vị CI 20,9 s (5 lượt only=prefers-contrast no_retry, 07/12: 14,1 / 16,7 / 20,9 / 21,6 / 25,7 s; 3 x lớn nhất = 77 s < 300 nên không cần sàn ở SCRIPT_TIMEOUT_SEC)
  "e2e:dialog-focus": 37, // trung vị CI 36,5 s (5 lượt only=dialog-focus no_retry, 07/12: 19,3 / 29,2 / 36,5 / 36,6 / 40,2 s; 3 x lớn nhất = 121 s < 300 nên không cần sàn ở SCRIPT_TIMEOUT_SEC)
  "e2e:reduced-motion": 29, // trung vị CI 29,0 s (5 lượt only=reduced-motion no_retry, 07/12: 19,1 / 27,2 / 29,0 / 32,6 / 40,6 s; 3 x lớn nhất = 122 s < 300 nên không cần sàn ở SCRIPT_TIMEOUT_SEC)
  "e2e:party-panel": 17, // trung vị CI (5 lượt only=<8 tên> no_retry, 07/12, runs 47749449892 / 47749476374 / 47750066511 / 47750810801 / 47751500791): 14,5 / 16,3 / 16,8 / 20,1 / 21,1 s
  "e2e:player-menu": 10, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 7,6 / 8,4 / 9,6 / 10,7 / 14,4 s
  "e2e:duel-hud-ngang": 10, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 9,1 / 9,7 / 10,3 / 10,9 / 12,9 s
  "e2e:modal-ket-thuc-ngang": 41, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 35,0 / 36,3 / 41,0 / 50,1 / 54,5 s
  "e2e:moi-nam-ngang": 44, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 34,4 / 41,2 / 43,7 / 44,8 / 44,9 s
  "e2e:sect-confirm-touch": 171, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 151,5 / 169,9 / 170,9 / 175,9 / 199,4 s; 3 x lớn nhất = 598 s > 300 nên có sàn ở SCRIPT_TIMEOUT_SEC
  "e2e:dhud-thu-gon": 51, // trung vị CI (5 lượt cùng đầu 8fd4f01d): 31,1 / 38,8 / 51,2 / 53,3 / 53,6 s
  "e2e:hide-ghost-click-a": 143, // trung vị CI 143,4 s (5 lượt only=hide-ghost-click-a,hide-ghost-click-b no_retry đầu 5d05d6ef, 07/12: 113,0 / 133,2 / 143,4 / 153,2 / 161,2 s; 3 x lớn nhất = 484 s > 300 nên có sàn 540 ở SCRIPT_TIMEOUT_SEC)
  "e2e:hide-ghost-click-b": 144, // trung vị CI 144,0 s (cùng 5 lượt: 119,4 / 132,5 / 144,0 / 156,5 / 164,6 s; 3 x lớn nhất = 494 s > 300 nên có sàn 540)
  "e2e:dau-thai-moi": 9,
  "e2e:quest-log": 9,
  "e2e:chat-title": 8,
  "e2e:newbie-guide": 8,
  "e2e:quest-ready": 8,
  "e2e:limbo-fx": 7,
  "e2e:pk": 7,
  "e2e:phien-ban": 6,
  "e2e:rarity": 6,
  "e2e:ban-do-trong": 5,
  "e2e:minimap-zone": 4,
  "e2e:pwa": 2,
};

/** Chi phí giả định (giây) cho kịch bản chưa có dòng trong `SCRIPT_COST_SEC`. */
export const DEFAULT_SCRIPT_COST_SEC = 60;

/** Chi phí ước tính của một kịch bản. Tra bằng `hasOwnProperty` (tên script đến từ package.json, không tin `constructor`). */
export function costSecFor(script: string): number {
  return Object.prototype.hasOwnProperty.call(SCRIPT_COST_SEC, script)
    ? SCRIPT_COST_SEC[script]
    : DEFAULT_SCRIPT_COST_SEC;
}
