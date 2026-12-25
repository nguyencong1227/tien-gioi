# Thang hào nhoáng của chiêu (mục 102.6, #2842)

Quy tắc của người dùng: chiêu ở cấp càng cao, hoặc học được ở tu vi càng cao, thì càng hào nhoáng. Tài liệu này là hợp đồng giữa A (dữ liệu, tin nhắn), B (lớp hiệu ứng, #2840) và I (hình). Số dưới đây là **số khởi điểm**: đo rồi chỉnh, giữ nguyên thứ tự tăng dần.

Làm SAU khi 93 hình HU đã vào game (#2840). **Tiến độ (25/12):** lát 1 `spectacleOf` (#2928) và lát 2 nối vào đường dùng chiêu (#2945: cỡ hạt theo bậc + tầng, rung màn bậc 4 trở lên, chỉ chiêu của mình) ĐÃ vào `main`. Người dùng đã duyệt `BC-01..16`. Lát 3a: quầng chân + vành + vành tầng (`client/src/gfx/fx/aura.ts`). Lát 3b: chớp tại chỗ (đạn bay chưa chớp: client chưa biết chỗ chạm thật). Lát 3c: dư ảnh của hình chiêu tức thời (`ghosts` ở `hu-layer.ts`; đạn bay chưa có). Lát 3d: hoa văn trận dưới chân (`client/public/assets/fx-bac/`, chỉ bậc Cao trở lên). Còn đáp đòn. Lát 3e nối ĐÁP ĐÒN THỨ HAI vào game (`dapPlanOf` ở `gfx/fx/aura.ts`; đạn bay chưa có vì client chưa biết chỗ chạm).

## 1. Bậc theo cảnh giới học

Bậc chỉ suy từ `SkillDef.reqRealm`, không thêm trường dữ liệu. Số chiêu đo trên `LEARNABLE_SKILLS` ngày 25/12 (128 chiêu).

| Bậc | `reqRealm` | Số chiêu | Cảm giác |
| --- | --- | --- | --- |
| 1 | 1 (Luyện Khí) | 23 | gọn, một lớp |
| 2 | 2 (Trúc Cơ) | 25 | rõ nét, thêm quầng |
| 3 | 3-4 (Kim Đan, Nguyên Anh) | 45 | nhiều lớp, có dư ảnh |
| 4 | 5-6 (Hóa Thần, Luyện Hư) | 23 | lớn, sáng, rung nhẹ |
| 5 | 7-9 (Hợp Thể trở lên) | 12 | hoành tráng |

## 2. Thông số mỗi bậc

| Bậc | Cỡ hạt / hình | Lớp | Hạt tối đa của các LỚP MỚI: Thấp / Vừa / Cao trở lên | Ánh sáng | Dư ảnh | Rung màn (chỉ chiêu của mình) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1,00 | hạt | 6 / 10 / 12 | không | không | không |
| 2 | 1,10 | hạt + quầng | 8 / 14 / 18 | quầng nhỏ | không | không |
| 3 | 1,25 | hạt + quầng + vành | 10 / 20 / 26 | quầng | 1 | không |
| 4 | 1,40 | hạt + quầng + vành + hoa văn trận | 14 / 28 / 36 | chớp tại chỗ | 2 | 120 ms, 0,002 |
| 5 | 1,60 | như bậc 4 + lớp đáp đòn thứ hai | 18 / 38 / 48 | chớp tại chỗ lớn | 3 | 200 ms, 0,004 |

**Nghĩa của cột "Hạt tối đa" (A chốt ở #2945, 25/12):** là TRẦN số hạt do các LỚP MỚI của thang sinh ra (quầng, vành, dư ảnh, hoa văn trận, chớp, đáp đòn), không phải số hạt của cả lần dùng chiêu. Hạt của công thức hiện có (mỗi điểm phát một emitter, một lần dùng chiêu phát tới ~60 hạt ở bậc Cao và 10 ở bậc Thấp) GIỮ NGUYÊN và KHÔNG nhân thêm hệ số bậc; chỉ cỡ hạt (cột "Cỡ hạt / hình") và rung màn đã áp lên hạt hiện có. Mọi lớp mới vẫn đi qua `FxBudget` và bỏ lớp phụ trước khi thiếu ngân sách (mục 4).

## 3. Cấp chiêu (tầng 1-6)

Cấp cộng thêm TRONG bậc, không nhảy bậc: cỡ x (1 + 0,04 x (tầng - 1)), số hạt x (1 + 0,08 x (tầng - 1)), làm tròn xuống. Từ tầng 4 thêm một vành quanh người dùng.

Tin `fx` `cast` mang tầng ở trường TUỲ CHỌN `lv?: number` (1..`SKILL_TIER_MAX`; ĐÃ CÓ từ #2887 / #2898 / #2899, tương thích ngược, không tăng `PROTOCOL_VERSION`, server điền ở `systems/cast.ts`). Client (`spectacleLevelOf`, `client/src/gfx/fx/spectacle.ts`) coi thiếu / hỏng (không phải số nguyên hữu hạn) là 1 và kẹp vào khoảng; chiêu vận giữ `lv` thô qua lúc vận (`WindupPlan.lv`) để lúc đáp vẫn đúng tầng.

## 4. Ràng buộc bắt buộc

- **Hình không được nói dối về tầm đánh:** vùng tô / vành đánh dấu đòn không vượt `range` / `radius` máy chủ tính. Hệ số cỡ chỉ áp lên hạt, quầng và trang trí.
- **Không che báo trước đòn** (`warn`): mọi lớp mới vẽ dưới lớp cảnh báo, độ đục của lớp phủ diện rộng <= 0,45.
- **Ngân sách:** mọi lớp CÓ HẠT / EMITTER đi qua `FxBudget` (`gfx/fx/budget.ts`); quầng và vành vẽ bằng `Graphics` nên có trần riêng theo bậc chất lượng (`AURA_CAP`, A chốt ở lát 3a), không nâng `particleBudget` / `emitterBudget` / trần gói JS. Khi thiếu ngân sách, bỏ lớp phụ trước (dư ảnh, hoa văn, quầng), giữ hạt chính.
- **Máy yếu (bậc Thấp):** bớt hạt và lớp, nhưng cỡ vẫn tăng theo bậc và bậc 2 trở lên còn ít nhất một quầng (A chốt 25/12), để vẫn thấy hơn kém.
- **Giảm chuyển động / tắt chớp:** theo `getQuality().shake`, `.flashes`, `.reducedMotion`.
- **Đông người:** chiêu của người khác không rung, không chớp, hạt nhân 0,7.

## 5. Tiêu chí xong

- Hàm thuần `spectacleOf(def, level, profile)` trả thông số; test trên MỌI chiêu: bậc cao hơn hoặc tầng cao hơn không bao giờ cho cỡ / hạt / số lớp nhỏ hơn, ở cả bốn hồ sơ chất lượng.
- Đo trước / sau khung giữa và khung chậm nhất ở bậc 5, hồ sơ Thấp và Cao, 10 người cùng dùng chiêu (`fx-driver.mjs` `burst-cast`).
- Ảnh cạnh nhau bậc 1-5 cùng hệ cho người dùng xem.

## 6. Phần hình (I, CHỜ người dùng duyệt ở thẻ `BC-01..16`)

Mã vẽ: `client/scripts/hieu-ung/thang-bac.mjs`; chạy thẳng tệp này để sinh lại. Ảnh so: `docs/screenshots/tu-lam/BC-thang-bac.webp` (hồ sơ Cao, mười hệ), `BC-thang-bac-ho-so-thap.webp` (hồ sơ Thấp), `BC-sau-hinh.webp` (sáu hình chiêu khác hình quạt). Số lấy đúng bảng mục 2 và 3, `client/src/thang-bac.test.ts` đỏ nếu lệch.

Hình riêng của chiêu giữ nguyên cỡ vì đó là tầm đánh thật; bậc chỉ thêm lớp:

| Lớp | Từ bậc | Cách vẽ trong game | Tệp |
| --- | --- | --- | --- |
| Quầng chân | 2, ở mọi hồ sơ | elip dẹt 0,62 dưới nhân vật, bán kính 27 px x cỡ, độ đục <= 0,45 | vẽ bằng mã, theo `veQuang` |
| Vành | 3 | nở từ 0,7 tới 1,12 lần bán kính quầng rồi nhạt | vẽ bằng mã, theo `veVanh` |
| Dư ảnh | 3 | vẽ lại chính các khung trước của tờ HU, độ đục 0,33 / 0,24 / 0,15 | không cần tệp |
| Hoa văn trận | 4 | dưới nhân vật, trên quầng | `docs/art/hieu-ung-bac/tran-<hệ>.png`, 96x62, bán kính 43 px |
| Chớp tại chỗ | 4 | sao tám tia ở chỗ trúng, hai khung | vẽ bằng mã, theo `veChop` |
| Đáp đòn thứ hai | 5 | ở chỗ trúng, bán kính theo bảng dưới | `docs/art/hieu-ung-bac/dap-<hệ>.png`, 5 khung 100x100, bán kính 42 px |
| Vành tầng | tầng 4 của chiêu | vành mảnh 1,16 lần bán kính quầng | như Vành |

- Mỗi hệ có hoạ tiết riêng (lửa, kiếm, lá, giọt nước, đá, tinh thể băng, móc gió, sét, trăng khuyết, khí), số cánh và sao giữa trận riêng. Hạt bay ra cũng dùng hoạ tiết đó.
- Mọi lớp ở chỗ trúng nằm trong tầm của hình chiêu (test canh).
- Quầng, vành và trận luôn ở chân người dùng. Chớp, đáp đòn và hạt ở chỗ trúng, đặt theo nhóm hình (`NHOM_HINH`, `boCuc`):

| Nhóm | `shape` | Chỗ trúng | Bán kính đáp đòn | Thẻ thử |
| --- | --- | --- | --- | --- |
| hướng | cone, fan, line, dash, chain | 0,58 tầm phía trước | 0,36 tầm, không quá 0,8 nửa bề ngang của hình (tia hẹp thì nhỏ theo) | BC-01..10, BC-12 |
| thân | self, aura | dưới chân, vẽ DƯỚI nhân vật, dẹt 0,62, không có chớp để khỏi che mặt | 0,86 tầm | BC-11 |
| vùng | ground, zone, trap, totem, nova | tâm vùng | 0,7 cạnh gần nhất của hình | BC-14, BC-15, BC-16 |
| bay | bolt | chỗ đạn chạm, chỉ từ lúc chạm; dư ảnh nằm trên đường bay | 0,7 cạnh gần nhất của hình | BC-13 |

- Bộ nhớ ảnh nếu nạp cả hai tệp: khoảng 0,22 MB một hệ, 2,2 MB đủ mười hệ. Nạp theo hệ khi có chiêu bậc 4 trở lên, và CHỈ ở bậc đồ hoạ Cao trở lên: bậc Vừa đã sát trần 80 MB (A chốt 25/12); hồ sơ Vừa / Thấp không có trận, đáp đòn.
