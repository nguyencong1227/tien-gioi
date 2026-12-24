# Kim Cương Tự — lô 2 (#2036): dữ liệu đề xuất sứ giả (A chốt (b) Ma Xà Hoang)

> **CẬP NHẬT (24/12, lượt E 200):** Xác nhận lại chỗ đặt `(2144, 3232)` **vẫn hợp lệ trên `origin/main` hiện tại** — `git log 2fbb5e7c..origin/main -- 'shared/maps/ma_xa_hoang*' 'shared/src/map*.ts' 'shared/src/game.ts'` TRỐNG (dữ liệu bản đồ Ma Xà Hoang + trấn Hương Hỏa KHÔNG đổi qua 88 commit kể từ branch point). Nên khi trần Kim Đan nới, E dựng lô ii NGAY KHÔNG cần quét lại; chỉ cần quét lại nếu 2 NPC trạm dời (theo ghi chú dòng bảng).
>
> **CẬP NHẬT (24/12, lượt E 198):** E quét lưới tìm chỗ đặt sứ giả `hue_nghiem` ở Hương Hỏa Trạm (theo ràng buộc `ma-xa-hoang.test.ts`: trong trấn, ô đi được, `circleBlocked(14)` không chạm, cách tâm >48, cách 2 NPC trạm >64) — **53 ứng viên hợp**; DỰ KIẾN `(2144, 3232)` (nam-đông tâm trấn, giữa trấn không sát rìa, cách Trầm Thạch 244 / Chu Bảo 226 px), ghi vào bảng thiết kế. **Là prep cho lô ii, KHÔNG mở PR** (lô ii vẫn cần trần Kim Đan nới để thêm việc phụ có exp; E KHÔNG tự sửa hằng số). Trạng thái chính KHÔNG đổi: vẫn CHỜ người dùng trả lời nới trần Kim Đan.
>
> **CẬP NHẬT (24/12):** #2543 (rà lời thoại + tên năm bản đồ yêu tộc Hồ/Xà/Hùng/Hổ/Viên) **ĐÃ XONG** — Dev E rà `shared/src/ambush-data.ts` / `game.ts` / `items.ts`, KHÔNG có gì cần sửa, đóng issue kèm danh sách đã rà; Ma Xà Hoang (địa điểm lô 2) qua rà, chữ khớp Từ điển. **Trạng thái chính KHÔNG đổi:** vẫn CHỜ người dùng trả lời nới trần Kim Đan (A đã hỏi, chưa trả) thì E mới làm lô ii (Huệ Nghiêm + việc phụ); các issue dev-e nội dung khác vẫn chặn bên ngoài.
>
> **CẬP NHẬT (23/12, lượt E 186):** A đã chốt **(b) Ma Xà Hoang** (Hương Hỏa Trạm) — KHÔNG chọn (a) Hàn Vân (trái mục 90 'h合 địa lý'). **LÔ (i) ĐÃ XONG + MỞ PR #2462:** 2 NPC trạm Hương Hỏa (`huong_hoa_tram_truong` Trầm Thạch + `huong_hoa_mi_dien` Chu Bảo) — CHỈ lời thoại + móc truyện, KHÔNG việc phụ / exp. **CÒN CHỜ trần Kim Đan việc phụ nới** (A đã hỏi người dùng, chưa trả): xong thì E đưa sứ giả Huệ Nghiêm + việc phụ (lô ii) vào `shared/src/npcs.ts` + `quests.ts`, chạy full kiểm, mở PR (A review).
>
> **Ràng buộc còn nguyên:** thêm việc phụ ở bất kỳ cảnh giới nào trong dải canon đều đụng cửa "phải hỏi A" (`server/src/balance/quest-reward.test.ts`); vị trí đặt NPC theo A chốt. Phần dưới là LÕI CHUNG của lô 2 — NPC sứ giả — đã chốt vị trí (b).

## Bối cảnh + trạng thái

- **#2036 lô 2** = điểm đến tông môn **Kim Cương Tự** (Viêm Quốc, `the_luc: viem`): sứ giả + việc phụ. Lô 1 (Huyền Vũ Môn) đã merge (#2414, `uy_tri_han` ở Hàn Vân).
- **Trần thưởng việc phụ** đã nới 4 % → **5 %** (#2399 merge). E đo lại bằng mã thật (main @ b1e864e3): Trúc Cơ (Hắc Phong) side-cap ĐẦY (room 54); Kim Đan (Âm Sương) gần max (room 184/351); Nguyên Anh (Hàn Vân) còn số (room 16920/7226) NHƯNG `quest-reward.test.ts` ghi "KHÔNG thêm việc phụ Nguyên Anh nếu chưa hỏi A". **Trần Kim Đan hết → A hỏi người dùng nới (chưa trả).**
- **A chốt (b) Ma Xà Hoang** (Hương Hỏa Trạm): quái Xà tộc đã có (#2407, số E trước cũ); nguyên liệu (#2409). Bản đồ hợp Viêm nhất, đúng canon.
- **Trạng thái lô 2:** (i) 2 NPC trạm Hương Hỏa — **XONG, PR #2462** (chỉ lời thoại); (ii) sứ giả Huệ Nghiêm + việc phụ — **CHỜ trần nới**; (iii) #1464 móc truyện ch.1-4 — chặn trần + sprite.

## Sứ giả Kim Cương Tự (NPC — lõi chung)

> Chọn **Huệ Nghiêm** (`npc.hue_nghiem`, cảnh giới 4 = Nguyên Anh) — khớp canon "phương trượng Huệ Nghiêm `canh_gioi [4,4]` Nguyên Anh" của tông (issue #2036). Là sứ giả đại tông đóng ở biên ải, tiền lệ thẳng với Úy Trì Hàn (Huyền Vũ). Hệ kim+thổ, Phật môn chính đạo, giọng "đều như mõ", chất vấn thí chủ.

| Trường | Giá trị đề xuất |
|--------|-----------------|
| `id` | `hue_nghiem` (tra `su_mon.yaml`; KHÔNG trùng NPC nào — kiểm `npc-dialogue.test` / `data-integrity`) |
| `name` | "Huệ Nghiêm" |
| `title` | "Sứ giả Kim Cương" |
| `mapId` | **(b) CHỐT:** `MA_XA_HOANG_ID` / trạm Hương Hỏa (hợp Viêm nhất, quái Xà đã có #2407). Đặt cùng NPC với 2 trạm đã dựng ở PR #2462, ô đi được, cách NPC khác > 64 px, KHÔNG đè `townPx`. |
| `x` / `y` | ô đi được, trong trấn, cách NPC khác > 64 px, KHÔNG đè điểm hồi sinh `townPx` (theo nit Tầm Thủy / khuôn `uy_tri_han`). **DỰ KIẾN (quét lưới lượt E 198): `(2144, 3232)`** — nam-đông tâm trấn `townPx` (2048,3136) ~136 px (trong bán kính trấn 160, KHÔNG đè tâm), cách Trầm Thạch 244 px + cách Chu Bảo 226 px (cả hai > 64); cân bằng với 2 NPC trạm đang ở bắc / bắc-tây. Quét 53 ứng viên hợp ràng buộc (`inTown` + `!isBlockedPx` + `!circleBlocked(.,.,14)` + cách tâm >48 + cách 2 NPC cũ >64); tọa độ này chọn ở giữa trấn, không sát rìa. XÁC NHẬN lại khi dựng thật (quét lại nếu 2 NPC trạm dời). |
| `color` | `0xc9a227` (vàng kim — hệ kim, Phật môn; phân biệt với `uy_tri_han` 0x3a6a7a) |

**Lời thoại** (dòng đầu = giới thiệu, giữ nguyên khi mở rộng; nguồn = `loi_gap` `npc.hue_nghiem` + viết lại giọng Tiên Giới, KHÔNG chữ Hán):
1. "Ta Huệ Nghiêm, sứ giả Kim Cương Tự. Đại tự sai ta đóng ở đây quan sát biên sự — thí chủ đến vì Phật hay vì chùa, cứ nói thật." *(gốc: "Kẻ ăn hương hỏa là kẻ cướp. Thí chủ đến đây vì Phật hay vì chùa?")*
2. "Kim Cương Tự đứng đầu Viêm Quốc, hệ kim và thổ, trừ ma hộ nước bao đời. Ngươi muốn quy y? Được, nhưng đi đâu làm gì, ta phải biết."
3. "Biên ải ngoài kia ma khí nặng. Hạ yêu thú, mang nguyên liệu về, ta nhìn được năng lực thật. Làm tròn thì ta có phần thưởng cho ngươi."
4. "Phật pháp không phải để nói, là để trừ. Ngươi lập uy ở đây, ta dẫn ngươi gặp bậc cao hơn tự môn." *(gốc: "Phật pháp không phải để nói. Là để trừ." — Huệ Chân, gộp giọng)*

> **Vị trí đã chốt (b) Hương Hỏa Trạm (viêm cảnh):** lời thoại dòng 3 giữ nguyên "ma khí nặng" cho hợp viêm cảnh — KHÔNG cần đổi như ca Hàn Vân. Dựng nguyên văn khi trần nới.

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
