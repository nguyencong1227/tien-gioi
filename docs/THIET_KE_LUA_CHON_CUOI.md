# Thiết kế: ba lựa chọn cuối của truyện (chương 10, #1703 lát 10-E)

> Hợp đồng `shared/src/final-choice.ts` (PR RIÊNG chỉ sửa `shared/` + tài liệu, một dev khác xem trước khi máy chủ và client code tiếp: AGENTS.md "Đổi `shared/`"). Nguồn ý: `docs/COT_TRUYEN.md` mục 8, `docs/KICH_BAN_CHUONG_9_10.md` mục 5, QUYET_DINH_M3 mục 75. Phần MÁY CHỦ (PR sau, A) và CLIENT (hộp chọn, B) làm theo hợp đồng này.

## 1. Quyết định đã chốt (mặc định của `COT_TRUYEN.md` mục 10 câu 3)

- Ba lựa chọn, theo lời sấm: **Phong tiếp** (`phong_tiep`), **Mở ra** (`mo_ra`), **Đứng nhìn** (`dung_nhin`).
- KHÔNG khoá nội dung, KHÔNG đổi thế giới chung (không sự kiện toàn máy chủ: chỉ khi người dùng đồng ý, ghi `questions.md`). Lựa chọn chỉ đổi: danh hiệu, lời thoại một số NPC, và vật phẩm cốt truyện kỷ niệm.
- **Mỗi chân linh một lựa chọn HIỆN TẠI, mỗi KIẾP chọn một lần**: chọn ở kiếp này thì kiếp sau chọn lại được (đổi ý được), ghi đè lựa chọn hiện tại. `canFinalChoose(questDone, current, kiep)` là luật duy nhất (thuần, dùng chung máy chủ + client).
- Điều kiện chọn: đã TRẢ `thien_mon_ha_chan_tuong` ở kiếp hiện tại (`FINAL_CHOICE_QUEST_ID`; nhiệm vụ cuối chương 10, không có `next`).

## 2. Dữ liệu (hợp đồng, đã có trong PR này)

| Thứ | Chỗ | Ghi chú |
| --- | --- | --- |
| `FINAL_CHOICES`, `FinalChoiceId`, `FINAL_CHOICE_DEFS` (nút, mô tả, danh hiệu, thành tựu, bộ đếm) | `final-choice.ts` | id ổn định, vào file lưu và khoá bộ đếm |
| `Soul.finalChoice?: { choice, kiep, at }` + `sanitizeFinalChoice` (không tin file) | `reincarnation.ts` | tuỳ chọn: file cũ / chưa chọn = vắng; `sanitizeSoul` đọc |
| Họ bộ đếm `choice:<id>` (kiểu `max`) | `social-soul.ts` | máy chủ đặt = 1 khi chọn |
| Ba danh hiệu `fcp` / `fcm` / `fcd` ("Phong Thiên", "Khai Thiên", "Quan Thiên", nhóm `luan_hoi`) + ba thành tựu `fc_*` (chỉ danh hiệu, không Duyên) | `social.ts` | đi qua đường thành tựu có sẵn: `grantDue` cấp, `Player.title` / bảng xếp hạng dùng lại |
| `FINAL_CHOICE_MSG` (tên tin), `FinalChoiceMsg` (client -> server `finalChoice`), `FinalChoiceStateMsg` (server -> chủ `finalChoiceState`) | `final-choice.ts` | tin MỚI chỉ thêm: client cũ bỏ qua, KHÔNG tăng `PROTOCOL_VERSION` |
| `FINAL_CHOICE_NPC_LINES` + `finalChoiceLine(npcId, choice)` | `final-choice.ts` | bốn NPC Bến Cuối (Lão Đò, Ninh Tam Sinh, Phong chủ, Người đếm năm) x ba lựa chọn; Yến Bắc Quy chưa có NPC thật nên chưa có câu |

Danh hiệu theo thành tựu (không dùng đường riêng) vì: toàn bộ hạ tầng (`unlockedTitles`, `wornTitle`, chat, BXH, tab Thành tựu) đã chạy trên thành tựu; mỗi lựa chọn từng chọn mở danh hiệu của nó và GIỮ MÃI (kiếp sau đổi ý thì mở thêm cái mới, không mất cái cũ: danh hiệu là dấu vết hành trình, không phải trạng thái hiện tại).

## 3. Việc của MÁY CHỦ (PR sau, A)

1. `this.on<FinalChoiceMsg>("finalChoice", ...)` ở `WorldRoom` (có giới hạn tần suất, `rate-limit.ts`): kiểm `isFinalChoice(msg.choice)`; kiểm `canFinalChoose(` nhiệm vụ đã trả ở kiếp này `, soul.finalChoice, soul.kiep)`; sai thì toast từ chối, KHÔNG đổi gì. "Đã trả ở kiếp này": nhiệm vụ đã hoàn thành trong dữ liệu quest của nhân vật hiện tại (kiếp mới = nhân vật mới, quest xoá theo luân hồi: kiểm khi viết PR máy chủ).
2. Ghi trong MỘT `SoulStore.update` nguyên tử: `finalChoice = { choice, kiep, at }` + `socialTrack(choice:<id> = 1)` + `grantDue` (cấp thành tựu / danh hiệu) cùng một lần ghi, nên sập máy không cấp một nửa (cùng cách `WorldRoom.socialUpdate`).
3. Vật phẩm kỷ niệm (ba món cốt truyện cùng sức mạnh, khác hình, giá 0, `type: "material"`, không bán / không rèn; id và icon do PR máy chủ + B chốt): chỉ trao qua `grantRewards` (ghi sổ "đã nhận" TRƯỚC khi trao: ưu tiên mất hơn nhân đôi); một lần cho mỗi (linh hồn, lựa chọn), đổi ý ở kiếp sau không trao lại món đã nhận. **Dữ liệu XONG (30/11, A, PR shared riêng): `an_phong_tiep` (Ấn Phong Tiếp, đá xám), `an_mo_ra` (Ấn Mở Ra, đồng ám vàng), `an_dung_nhin` (Ấn Đứng Nhìn, đá xám ba bậc với một ngọn đèn nhỏ, theo hình của B); `FinalChoiceDef.keepsakeId` trỏ vào đó; `stack` 1, độ hiếm 3, `ITEM_VALUE` 0; icon của B (30/11, #1751: ấn thép quai khoá / ấn vàng nứt sáng / ấn đá ba bậc có đèn). Việc TRAO XONG (30/11, A, PR máy chủ kế): bộ đếm `choice:<id>` trong kho chân linh là sổ "đã nhận": đọc TRƯỚC khi ghi trong `update` (`keepsakeDue`: lần đầu chọn VÀ bộ đếm thật sự đã ghi, không thì không trao: ưu tiên mất hơn nhân đôi), trao SAU lần ghi bằng `grantKeepsake` (túi đầy thì rơi dưới chân, chỉ chủ nhặt trước), lưu ngay bằng `onSaveNow`, `audit` có trường `keepsake`; đổi ý sang lựa chọn khác ở kiếp sau thì trao món của lựa chọn MỚI, chọn lại đúng lựa chọn cũ thì không trao lại.**
4. `audit("story.final_choice", { soul, name, choice, kiep, map })` (tên dạng `nhóm.sự_kiện` như `achievement.grant`; không mật khẩu / token), test.
5. Gửi `finalChoiceState` cho chủ: lúc vào phòng, khi trả `thien_mon_ha_chan_tuong`, sau mỗi lần chọn, sau khi gục (`beginLimbo`) và sau đầu thai.
6. Lời thoại NPC: ở `systems/npc.ts` `talk` chèn `finalChoiceLine(npc.id, soul.finalChoice?.choice)` làm DÒNG ĐẦU của hộp thoại thường nếu có (không thay các dòng cũ; chưa chọn thì không chèn). **Làm: chèn TRƯỚC các dòng thoại thường của NPC (sau ghi chú "đã gặp" nếu có), vì ghi chú đó là dòng hệ thống chứ không phải lời NPC.**
7. Bot / công cụ không cần gửi `finalChoice`; E2E cần một kịch bản (nhân vật Độ Kiếp Hậu kỳ đã trả nhiệm vụ cuối, chọn, kiểm danh hiệu + câu NPC + từ chối chọn lần hai trong kiếp).

**Tiến độ máy chủ (30/11, A, PR "máy chủ 10-E bước 2", xếp chồng trên hợp đồng):** XONG mục 1, 2, 4, 5, 6: `systems/final-choice.ts` (trạng thái, luật, `applyFinalChoice` thuần, câu NPC), `WorldRoom.finalChoice` (tin `finalChoice` có giới hạn 1 / giây burst 3, tin sai kiểu bị bỏ im lặng, từ chối có lời + gửi lại trạng thái, ghi nguyên tử trong MỘT `SoulStore.update` kiểm lại `canFinalChoose` trên bản mới nhất và KHÔNG ghi khi người chơi vừa gục), `publishSoul` dùng chung với `socialUpdate` (cùng đường cấp thành tựu / danh hiệu), `finalChoiceState` gửi khi vào phòng / nối lại (CHỈ khi đã chọn hoặc được chọn), khi trả `thien_mon_ha_chan_tuong`, sau mỗi lần chọn và sau mỗi lần đầu thai (sổ nhiệm vụ dựng lại rỗng nên `canChoose` về `false`). Mục 3 (ba vật phẩm kỷ niệm: dữ liệu ở #1750, icon ở #1751, trao ở PR "trao kỷ niệm") và mục 7 (E2E Chrome với máy chủ THẬT: `npm run e2e:lua-chon-cuoi-that -w server`, B ở #1752, A thêm phép kiểm vật phẩm kỷ niệm ở PR trao) cũng XONG. Còn lại của 10-E: không có việc mã; chương 10 vẫn TẮT cho tới khi phát hành.

## 4. Việc của CLIENT (B)

- Khi `finalChoiceState.canChoose` chuyển sang `true`: mở hộp chọn ba nút (chữ `label`, dưới là `blurb`); gửi `{ type: "finalChoice", choice }`; đóng khi `finalChoiceState` mới có `canChoose = false`. Hộp chọn phải ĐÓNG ĐƯỢC mà không chọn ("Đứng nhìn" là một lựa chọn thật, đóng hộp thì không ghi gì và hộp chỉ TỰ MỞ đúng một lần mỗi phiên trang; nút HUD "Cánh cửa" mở lại được khi còn `canChoose`).
- Không đọc `x`, `y` của người khác; không tự quyết `canChoose` (chỉ dùng cờ máy chủ gửi).
- Danh hiệu mới hiện qua tab Thành tựu sẵn có (không cần giao diện riêng).

## 5. Chưa làm (cần người dùng quyết nếu muốn)

- Sự kiện / thay đổi TOÀN MÁY CHỦ theo lựa chọn (ví dụ tỉ lệ chọn của cả server quyết định một cảnh): mặc định KHÔNG làm.
- Lời thoại theo lựa chọn ở NPC ngoài Bến Cuối (Yến Bắc Quy cần NPC thật trước).
