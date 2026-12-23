# Kim Cương Tự — lô 2 (#2036): dữ liệu đề xuất sứ giả (chờ A chốt vị trí)

> Lưu trữ dữ liệu **chưa đưa vào `shared/src/npcs.ts`** vì còn chờ A chốt lựa chọn vị trí đặt sứ giả (a)/(b)/(c) — xem comment issue #2036 (E, 22/12). Ràng buộc: **KHÔNG thêm NPC / việc phụ vào `main` khi chưa có quyết định**, vì thêm việc phụ ở bất kỳ cảnh giới nào trong dải canon đều đụng cửa "phải hỏi A" (`server/src/balance/quest-reward.test.ts`), và vị trí đặt NPC phải theo A chốt.
>
> **Phần dưới chỉ là LÕI CHUNG của lô 2 — NPC sứ giả — cần trong mọi kịch bản "tiến hành" (a) và (b).** Khi A chốt vị trí, E đưa NPC này vào `shared/src/npcs.ts` (theo khuôn `uy_tri_han` — sứ giả Huyền Vũ lô 1) + dựng việc phụ + chạy full kiểm, mở PR (A review).

## Bối cảnh + trạng thái

- **#2036 lô 2** = điểm đến tông môn **Kim Cương Tự** (Viêm Quốc, `the_luc: viem`): sứ giả + việc phụ. Lô 1 (Huyền Vũ Môn) đã merge (#2414, `uy_tri_han` ở Hàn Vân).
- **Trần thưởng việc phụ** đã nới 4 % → **5 %** (#2399 merge). E đo lại bằng mã thật (main @ b1e864e3): Trúc Cơ (Hắc Phong) side-cap ĐẦY (room 54); Kim Đan (Âm Sương) gần max (room 184/351); Nguyên Anh (Hàn Vân) còn số (room 16920/7226) NHƯNG `quest-reward.test.ts` ghi "KHÔNG thêm việc phụ Nguyên Anh nếu chưa hỏi A".
- **Xung đột địa lý:** Kim Cương Tự = Viêm; bản đồ hợp Viêm duy nhất (Ma Xà Hoang "Hương Hỏa Trạm") TRỐNG quái (#2104 của G còn mở); bản đồ r2–r4 KHÔNG hợp Viêm; U Hồn Điện/Vọng Quan (giáp Viêm, đã có `minh_do` = tiểu tăng Kim Cương Tự) lại r7 Hợp Thể, sai canon Trúc Cơ–Nguyên Anh.
- **Ba lựa chọn cho A** (E báo ở issue #2036, 22/12): **(a)** đặt sứ giả + việc phụ ở Hàn Vân (Nguyên Anh r4, tiền lệ lô 1); **(b)** chờ G xong quái Ma Xà Hoang (#2104) rồi đặt ở Hương Hỏa Trạm; **(c)** trì tiếp. **Sứ giả dưới đây dùng được cho (a) lẫn (b) — chỉ khác vị trí đặt.**

## Sứ giả Kim Cương Tự (NPC — lõi chung)

> Chọn **Huệ Nghiêm** (`npc.hue_nghiem`, cảnh giới 4 = Nguyên Anh) — khớp canon "phương trượng Huệ Nghiêm `canh_gioi [4,4]` Nguyên Anh" của tông (issue #2036). Là sứ giả đại tông đóng ở biên ải, tiền lệ thẳng với Úy Trì Hàn (Huyền Vũ). Hệ kim+thổ, Phật môn chính đạo, giọng "đều như mõ", chất vấn thí chủ.

| Trường | Giá trị đề xuất |
|--------|-----------------|
| `id` | `hue_nghiem` (tra `su_mon.yaml`; KHÔNG trùng NPC nào — kiểm `npc-dialogue.test` / `data-integrity`) |
| `name` | "Huệ Nghiêm" |
| `title` | "Sứ giả Kim Cương" |
| `mapId` | **(a)** `HAN_VAN_ID` (Hàn Vân, Nguyên Anh r4 — khuyến nghị nếu mở ngay); **(b)** `MA_XA_HOANG_ID` / trạm Hương Hỏa (khi G xong quái, hợp Viêm nhất) — **chờ A chốt** |
| `x` / `y` | theo vị trí A chốt; ô đi được, trong trấn, cách NPC khác > 64 px, KHÔNG đè điểm hồi sinh `townPx` (theo nit Tầm Thủy / khuôn `uy_tri_han`) |
| `color` | `0xc9a227` (vàng kim — hệ kim, Phật môn; phân biệt với `uy_tri_han` 0x3a6a7a) |

**Lời thoại** (dòng đầu = giới thiệu, giữ nguyên khi mở rộng; nguồn = `loi_gap` `npc.hue_nghiem` + viết lại giọng Tiên Giới, KHÔNG chữ Hán):
1. "Ta Huệ Nghiêm, sứ giả Kim Cương Tự. Đại tự sai ta đóng ở đây quan sát biên sự — thí chủ đến vì Phật hay vì chùa, cứ nói thật." *(gốc: "Kẻ ăn hương hỏa là kẻ cướp. Thí chủ đến đây vì Phật hay vì chùa?")*
2. "Kim Cương Tự đứng đầu Viêm Quốc, hệ kim và thổ, trừ ma hộ nước bao đời. Ngươi muốn quy y? Được, nhưng đi đâu làm gì, ta phải biết."
3. "Biên ải ngoài kia ma khí nặng. Hạ yêu thú, mang nguyên liệu về, ta nhìn được năng lực thật. Làm tròn thì ta có phần thưởng cho ngươi."
4. "Phật pháp không phải để nói, là để trừ. Ngươi lập uy ở đây, ta dẫn ngươi gặp bậc cao hơn tự môn." *(gốc: "Phật pháp không phải để nói. Là để trừ." — Huệ Chân, gộp giọng)*

> **Khác biệt theo vị trí (A chốt):** ca (a) Hàn Vân — dòng 3 đổi "ma khí nặng" → "gió bắc khắc nghiệt" cho hợp băng nguyên (lệch hệ Lửa, ghi lý do như lô 1 ghi "hợp địa lý + cảnh giới"); ca (b) Hương Hỏa Trạm — giữ nguyên "ma khí nặng"/viêm cảnh. E chỉnh 1 dòng khi dựng.

## Việc phụ (chờ A chốt ngân sách + vị trí)

> **KHÔNG soạn chi tiết** vì đụng cửa "phải hỏi A" (`quest-reward.test.ts`) và phụ thuộc vị trí. Gợi ý khung (theo lô 1 + sổ lore Kim Cương Tự `SO_LORE_DOT_4.md` mục 6):
> - **Nguồn lore** (đã duyệt #2034): 3 ý tưởng việc phụ hợp điểm đến — (1) đọc bia tổ sư "dòng cuối bia đã bị đục, khắc lại hai lần" (đố/tìm vật, móc chân tướng); (2) theo Minh Pháp đi trừ tà (kill loài ma cảnh giới 1–4); (3) ghi danh Trừ Ma Lệnh (chiến đấu + danh hiệu).
> - **Cảnh giới:** canon Trúc Cơ–Nguyên Anh; đặt ở đâu thì thưởng việc phụ phải đo lại bằng `questRewardSummary` + `expToNext`, đảm bảo <= trần 5 % và KHÔNG đụng comment "phải hỏi A".
> - **Nếu hết room exp** (Trúc Cơ/Kim Đan gần đầy): thưởng Linh thạch / vật phẩm thay exp (theo chốt A cho lô 1 Huyền Vũ — "giữ ở exp SÀN").

## Nguồn (Asset nguồn 3 — VKTT, đã duyệt #2034)

| Mục | Khoá nguồn | id |
|-----|-----------|-----|
| Địa danh tự môn | `site/data/dia-danh.json` | `tong_mon:viem:dai_tong_mon:1` |
| NPC sứ giả Huệ Nghiêm | `/content/npc/su_mon.yaml` | `npc.hue_nghiem` |
| NPC Huệ Chân (giọng trừ ma) | `/content/npc/su_mon.yaml` | `npc.hue_chan` |
| Bia tổ sư (việc phụ 1) | `/content/encounters/chuyen_xua.yaml` | `ev.cx_bia_kim_cuong` |
| Trừ ma ở miếu (việc phụ 2) | `/content/encounters/bien_co/tru_ma.yaml` | `ev.tru_ma_mieu_chuc_go_chuong` |
| Trừ Ma Lệnh (việc phụ 3) | `/content/encounters/noi_chon.yaml` | `ev.tru_ma_lenh` |

> Ghi nguồn vào `docs/NGUON_NOI_DUNG.md` mục 3 + `CREDITS.md` khi đưa NPC vào mã (theo quy tắc Asset nguồn 3). Chữ Hán / `ten_han` KHÔNG đưa vào; giữ tên Kim Cương Tự / Huệ Nghiêm làm địa danh + NPC truyện (mục 75).
