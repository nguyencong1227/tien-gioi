# Bộ nhớ texture của quái / trùm nhiều khung theo bậc đồ hoạ

Dự báo TRƯỚC khi người dùng tick hàng loạt tờ nhiều khung (QUYET_DINH_M3 mục 97; issue #2744, tiếp #2659). Công cụ: `npm run quai-khung:bo-nho -w server` (`client/scripts/motion-budget.ts`; `--md` in bảng Markdown). Test canh: `client/scripts/motion-budget.test.ts`. Không đổi mã trò chơi, không hạ chất lượng hình.

## Cách tính
- Mỗi loài đã vẽ (`QUAI_KHUNG` ở `client/scripts/quai-khung/gen-quai.mjs`) có `TONG_KHUNG` = 39 khung cỡ w x h. Texture trên GPU = 39 x w x h x 4 byte, nhân **hệ số đóng gói 1,15** (`MOTION_PACK_OVERHEAD`: lề / hàng thừa của tờ ghép; đo thật 25/12/2026 trên 103 loài: 0,698 nhờ cắt lề trong suốt, nguyên khung là 1,110; giữ 1,15 làm cận trên nên bảng dưới CAO hơn thật).
- "Hiện có" = ca xấu nhất của `check:budget` (tĩnh + gói + trang ghép ngoại hình), đúng số `npm run check:budget -w client` in ở mục 5. Loài đã nằm trong gói chuyển động thật (`MOTION_PACKS`) KHÔNG cộng lần nữa (đã nằm trong "Hiện có" qua manifest gói).
- Bậc Thấp giữ đường cũ hoàn toàn (không tải gói chuyển động): 0 byte.
- Hai cách cộng:
  - **Cộng dồn** (là hành vi hiện nay): client KHÔNG gỡ texture khi rời bản đồ (Phaser giữ texture cả phiên; `textures.remove` chỉ chạy khi gói hỏng), nên ca xấu nhất là người chơi đã đi qua mọi bản đồ: cộng MỌI loài. Giống cách `checkWorstCaseTextureMemoryByTier` đang cộng mọi gói `atlas`.
  - **Theo bản đồ**: nếu client gỡ gói chuyển động của bản đồ cũ khi sang bản đồ mới thì chỉ cần cộng các loài CÙNG MỘT bản đồ (loài có `monsterCapOf > 0`, gồm bản đồ thường / bí cảnh / đấu trường / vùng ẩn), lấy bản đồ nặng nhất.

## Số đo (24/12/2026, trên `main` lúc đó: T-01, T-02, T-05 đã vào; T-03, T-04, T-06..T-11 còn ở PR)
**84 loài đã vẽ** (35,41 MB thô, 40,72 MB sau hệ số đóng gói). Bản đồ nặng nhất: `u_hon_dien` (6 loài, 5,48 MB).

| Bậc | Ngân sách | Hiện có | + cộng dồn mọi loài | + theo bản đồ nặng nhất |
|---|---|---|---|---|
| Vừa | 80 MB | 43,33 MB | **84,05 MB, VƯỢT** | 48,81 MB, đạt |
| Cao | 256 MB | 49,68 MB | 90,40 MB, đạt | 55,16 MB, đạt |
| Rất cao | 512 MB | 62,38 MB | 103,10 MB, đạt | 67,86 MB, đạt |

**Nếu vẽ nốt 26 loài còn thiếu** (đều là trùm; ước theo cỡ khung trung bình của các trùm đã vẽ; 110 loài, 61,28 MB sau đóng gói), bản đồ nặng nhất `u_hon_dien` 7,06 MB:

| Bậc | Ngân sách | Hiện có | + cộng dồn mọi loài | + theo bản đồ nặng nhất |
|---|---|---|---|---|
| Vừa | 80 MB | 43,33 MB | **104,62 MB, VƯỢT (+25 MB)** | 50,39 MB, đạt |
| Cao | 256 MB | 49,68 MB | 110,97 MB, đạt | 56,74 MB, đạt |
| Rất cao | 512 MB | 62,38 MB | 123,67 MB, đạt | 69,44 MB, đạt |

## Số đo sau khi 110 loài vào game (25/12/2026, #2824)
28 gói (81 quái thường + 29 trùm), hệ số đóng gói thật 0,709, mọi gói <= 256 KB và <= 1024 px. Bản đồ nặng nhất về gói chuyển động: `kiem_trach` 8,06 MB (3 gói, 10 loài); kế đó `u_hon_dien` 6,64 MB, `arena_thien_mon_ha` 5,96 MB. "Đang dùng" lấy từ `check:budget`; không còn loài đã vẽ mà chưa vào gói (`npm run quai-khung:bo-nho -w server`: 0 loài chờ). Cột "Trước" là số đo lúc mới vào 73 quái (chưa có trùm).

| Bậc | Ngân sách | Đang dùng | Trước (73 loài) |
|---|---|---|---|
| Thấp | 48 MB | 40,17 MB | 40,17 MB (không tải gói chuyển động) |
| Vừa | 80 MB | 51,40 MB | 46,93 MB |
| Cao | 256 MB | 57,75 MB | 53,27 MB |
| Rất cao | 512 MB | 70,45 MB | 65,97 MB |

## Quyết định (A, 24/12, #2744)
Làm theo đề xuất B: **vào bản đồ khác thì gỡ gói chuyển động bản đồ cũ**; không nâng ngân sách bậc Vừa, không hạ hình. Đã làm ở client (`WorldScene.releaseMotionPacks`, xem `docs/QUAI_NHIEU_KHUNG.md` mục 5). Ba lưu ý của A: (1) texture nạp theo GÓI nên phải cộng nguyên gói theo `pack.maps`, gói nên chia theo bản đồ / họ; (2) `mapKinds` phải gồm quái con trùm triệu hồi (`summon`) và trùm thế giới (đã thêm ở `motion-budget.ts`); (3) khi gỡ phải huỷ sprite / `motion` quái bản đồ cũ trước `textures.remove` và quay lại bản đồ phải nạp lại được (đã làm: gỡ sau `clearEntities`, ca Chrome thật quay lại). Còn lại: chỉnh `checkWorstCaseTextureMemoryByTier` tính riêng gói chuyển động theo bản đồ khi có gói thật (nếu không `check:budget` vẫn cộng dồn mọi gói `atlas` và đỏ ở bậc Vừa).

## Kết luận và đề xuất cho A (A chốt)
- Bậc Cao và Rất cao đủ chỗ ở cả hai cách. **Bậc Vừa vượt ngân sách 80 MB nếu cộng dồn** (vượt từ ~84 MB khi gói hết 84 loài đã vẽ, tới ~105 MB khi vẽ đủ 110 loài), còn theo bản đồ thì còn thừa ~30 MB.
- Đề xuất B: **client gỡ gói chuyển động của bản đồ cũ khi vào bản đồ khác** (một thay đổi nhỏ ở `WorldScene` / `mon-motion-pack.ts`: `textures.remove` khoá `atlas-mot-<tên>` mà bản đồ mới không cần, xoá `motionOf` loài đó; vào lại thì nạp từ bộ nhớ đệm trình duyệt / service worker, mỗi gói <= 256 KB). Ca xấu nhất thành "theo bản đồ" (~50 MB ở bậc Vừa), không cần nâng ngân sách, không hạ chất lượng hình.
- Các hướng khác (không khuyên): nâng ngân sách bậc Vừa lên ~110 MB (điện thoại tầm trung là đúng nhóm bậc Vừa), hoặc bậc Vừa giữ đường cũ (mất tính năng ở nhóm máy đông nhất).
- Khi gói thật vào `client/public/packs/`, `check:budget` tính theo bản đồ nặng nhất (#2762 đã làm).

## Test canh
`client/scripts/motion-budget.test.ts` ĐỎ khi (a) một loài có bản nhiều khung mà không có trong `MONSTERS`, (b) một bản đồ ĐƠN LẺ đã làm vượt ngân sách ở bất kỳ bậc nào (kể cả khi vẽ nốt mọi loài, ước), (c) bậc Cao / Rất cao vượt khi cộng dồn. Bậc Vừa cộng dồn chỉ in cảnh báo (số ở trên), chờ A chốt.
