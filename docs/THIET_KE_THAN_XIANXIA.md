# Thiết kế: thân người chơi Xianxia (NV-01 nam, NV-02 nữ, NV-04 chém)

> Người viết: Dev B (1/12/2026). Căn cứ: người dùng duyệt ngày 1/12 (`~/TT/orchestra/DUYET_DO_HOA.json`): **NV-01 -> C** (nam: Xianxia Pixel Pack, swordsman), **NV-02 -> A** (nữ: Xianxia Pixel Pack, heroine), **NV-04 -> C** (chém: Xianxia, attack), **NV-03 -> GIỮ** hình hiện tại, ghi chú "vẽ lại hình hiện tại cho đẹp hơn, nhiều hiệu ứng hơn, hợp dáng nhân vật, họa tiết theo tên trang bị". Phần hợp đồng giới tính + luồng chọn là của Dev A (`docs/THIET_KE_GIOI_TINH_NHAN_VAT.md`, nhánh `a/thiet-ke-gioi-tinh`); tài liệu này chỉ nói PHẦN VẼ.
> Nguồn hình: **Xianxia Pixel Pack 2.1 (willYEE), CC0 1.0** (vào repo được; nguồn 1 của quy tắc Asset trong `AGENTS.md`). Không dùng gói riêng nào.

## 1. Hình thật (đã dựng thử, ảnh `docs/art/huong-moi/nv-xianxia-so-sanh.png`)
- Hai thân cùng bộ hoạt ảnh: **idle 2, walk 4, attack 4, hurt 2, death 4** (nhìn NGANG, quay phải, ô gốc 111x81 nam / 105x81 nữ, chân cách đáy 3 px, người cao 72-74 px).
- Game đang vẽ nhân vật 32x40 (chibi, đầu to). Xianxia là tỉ lệ người thật, **cao gần gấp đôi** nếu giữ 1:1. Thu về 40 px cao bằng Lanczos thì **nhoè** (ảnh so sánh, hai ô giữa); giữ 1:1 thì sắc nét nhưng người chơi cao gần gấp đôi NPC / quái hiện tại (cũng chibi).
- Đã nói trước ở `DUYET_TUNG_PHAN.md` ("Phong cách thống nhất", "Góc nhìn"): người dùng đã đọc và vẫn chọn Xianxia cho NV-01 / NV-02, nên mục tiêu là **làm cho nó đẹp**, không hỏi lại chọn gì.

## 2. Quyết định đề xuất (B chốt hướng an toàn; đổi được)
1. **Thu về cỡ game bằng đường "dọn điểm ảnh"**, không Lanczos trần: thu theo diện tích, nén bảng màu về đúng các màu của gói gốc, ngưỡng độ đục (viền sắc, không răng cưa mờ). Chiều cao đích **44-48 px** (thử cả 40 / 44 / 48 / 56 và chọn bằng mắt trên khung 360x640 và 1366x768 trước khi gộp). Lý do chọn ~44-48 chứ không 40: Xianxia dày chi tiết, thấp quá thì mất mặt / kiếm.
2. **Một chân đứng, hai hướng nướng sẵn:** phải = nguyên bản, trái = lật gương NƯỚNG VÀO khung (`WorldScene.updatePlayerAnim` đặt `setFlipX(false)` khi có hoạt ảnh, nên không lật lúc chạy). Lên / xuống **dùng chung khung ngang** (đúng như "nhiều game top-down chấp nhận" ở `DUYET_TUNG_PHAN.md`): đi xuống = nhìn phải, đi lên = nhìn trái (đổi hướng nhìn theo hướng ngang cuối cùng là việc tinh chỉnh sau, cần thêm một trường nhớ hướng ở client).
3. **Khung ô và neo:** ô cao bằng nhau, rộng đủ cho kiếm vung (tính bao hộp hợp mọi khung rồi làm tròn lên bội của 4), thân căn giữa theo `body_x` của `pack.json`, chân sát đáy. Sprite người chơi đặt ở `(0, -12)` giữa ô (xem `WorldScene.makeEntity`): ô cao 44-48 thì dời lên cho chân vẫn chạm bóng; kiểm bằng ảnh chụp.
4. **Hoạt ảnh:** idle 2 khung (hiện 1), hurt 2 (hiện 1), slash 4 (hiện 3): `textures.ts` đang gắn cứng khung (`[0, 1, 2]` cho chém, một khung cho idle / hurt) nên phải tổng quát hoá theo số khung có trong atlas (test mới, đột biến). Chết 4 khung (`PLAYER_DIE_FRAMES`) khớp.
5. **Nơi chứa ảnh:** thân nữ + thân nam Xianxia vào **gói tải theo nhu cầu** `packs/than-xianxia/` (như `atlas-hoa-than`, `map-*`; cơ chế gói ở `client/src/gfx/packs.ts` + `client/scripts/build-packs.mjs`, ngân sách ở `client/perf-budget.json` và `docs/BAO_CAO_NGAN_SACH_GOI_TAI.md`), KHÔNG vào atlas chính (đang 1024 x 1264 px, trần 2048; không thêm khung). Ước lượng: mỗi thân 28 khung (idle 2 + walk 4 + slash 4 + hurt 2 = 12 x hai hướng + chết 4) x ~30 x 46 px ≈ 39 k điểm ảnh, hai thân (me / other) x hai giới tính ≈ 160 k điểm ảnh ≈ 25-40 KB PNG. Gói nạp khi vào phòng (như gói bản đồ), thiếu thì **lùi về dáng chibi cũ** (client phải chạy đủ khi thiếu tệp).
6. **Tệp dẫn xuất CC0**: dựng bằng script tất định `client/scripts/art/dung-than-xianxia.py` (cùng kiểu `dung-tileset-world.py`, mục 2b của `CREDITS.md`: có dòng + SHA-256 từng tệp trong gói, test đối chiếu); nguồn gốc ở `/mnt/data/assets-src/xianxia-pixel-pack-willyee/`. Không ghi `docs/NGUON_NOI_DUNG.md` (chỉ cho nội dung Vạn Kiếp Tu Tiên; gói này là nguồn 1, CC0).

## 3. Thứ tự làm (mỗi lát một PR nhỏ, nữ TRƯỚC vì không đổi hình ai đang chơi)
| Lát | Việc | Phụ thuộc | Hình ai đổi |
|---|---|---|---|
| 1 | Script dựng + gói `than-xianxia` chỉ có **thân nữ** (`me-nu`, `other-nu`), tải gói, hoạt ảnh tổng quát hoá, `playerLook` đã có (lùi về nam khi thiếu) | PR shared + máy chủ của A (`Player.gender`); giao diện chọn của B (nhánh `b/gioi-tinh-client`) | chỉ người chơi chọn Nữ |
| 2 | **Thân nam Xianxia** (NV-01 C): thay `me` / `other` | lát 1 | MỌI người chơi hiện tại (đổi hình hàng loạt: báo người dùng trước khi bật) |
| 3 | Áo theo trang bị (NV-03 GIỮ + ghi chú): vẽ lại ba bộ (thổ nhung / hắc hổ / xích lân) trên thân mới, họa tiết theo TÊN trang bị, hiệu ứng nhẹ; trong lúc chờ, áo = nhuộm màu thân (đường lùi sẵn có `applyPlayerEquip`) | lát 2 | người mặc áo |
| 4 | Chém (NV-04 C): 4 khung Xianxia (ở lát 1-2 đã dùng cho `slash`; lát này chỉnh hiệu ứng `slashFx` / thanh kiếm đeo lưng `weaponVisual` cho khớp thân mới, vì kiếm đã nằm trên thân vẽ sẵn) | lát 2 | tất cả |

### Trạng thái (cập nhật 2/12 chiều)
- **Nền đã vào `main`:** hợp đồng giới tính (#1787), máy chủ `Player.gender` (#1788), ô chọn Nam / Nữ + `tg.pendingGender` (#1791). Lát 1-4 dưới đây ở **PR #1792** (đang chờ review); ca `e2e:tai-khoan` [3e] kiểm cả chuỗi thật (chọn Nữ -> hồ sơ -> `Player.gender = 1` -> client vẽ `me-nu`).
- **Lát 1 (thân nữ): XONG** (gói `atlas:than_xianxia` ~44 KB, `client/src/gfx/body-pack.ts`, `check-than-nu.mjs`), trong PR #1792.
- **Lát 2 (thân nam): XONG SAU CỜ MẶC ĐỊNH TẮT** (`?than_nam=1` xem thử; `XIANXIA_MALE_DEFAULT = false`, đổi MỘT dòng khi người dùng nhắn đồng ý; câu hỏi ở `questions.md`). Gói riêng `atlas:than_xianxia_nam`, chỉ xin khi cờ bật.
- **Lát 3 (áo, NV-03): XONG cho thân NỮ** (gói tải lười `atlas:ao_xianxia`: thổ nhung / hắc hổ / xích lân đổi màu + họa tiết + viền, ~126 KB) **và cho thân NAM sau cùng cờ `?than_nam`** (lát 3b, 1/12 tối: gói tải lười `atlas:ao_xianxia_nam`, 512x488 ~93 KB, bộ `robe-<id>-nam`). Cách dựng chung một script: `dung-than-xianxia.py --robes` đổi phần áo của thân theo bảng dốc màu + họa tiết + viền cổ / gấu; phần áo nhận theo dải màu của từng nhân vật (`TUNIC_HUE`: nữ đỏ tươi, nam xanh chàm; tóc / quần / giày tối giữ nguyên). Atlas áo nam rộng 512 (ở 256 cao 1084 vượt ngân sách 1024 vì khung chém nam rộng 84). `robePackFor(robe, gender, maleOn)` chỉ xin gói áo nam khi cờ bật: cờ tắt thì người nam vẫn chibi và không tải thêm byte nào. Hiệu ứng động (ánh kim...) chưa làm.
- **Lát 3c (chín áo còn lại của thân NỮ, 2/12 chiều, nit A ở #1792): XONG.** Trước đó chỉ 3 / 12 áo có bản vẽ; người nữ mặc chín áo khác hiện thân gốc ĐỎ (không nhuộm vì nhân màu lên nền đỏ làm tối / lệch, không ra xanh / lục) nên mất dấu hiệu áo cao cấp. Dựng thêm chín áo từ MỘT màu dữ liệu trang bị (tối 0,55 lần, sáng pha 45 % trắng) + viền theo bậc + hoạ tiết theo TÊN (sương giá, mai rùa, vảy, lông sói, chấm huyết nguyệt, hạt cát, giáp tấm, lưới hào quang), ba gói tải lười `atlas:ao_xianxia_2` / `_3` / `_4` (mỗi gói ba áo theo bậc cảnh giới, ~97 KB, atlas 256x920). THÂN NAM chưa có chín áo này (còn sau cờ `?than_nam`; khi người dùng bật cờ thì làm tương tự, thêm ba gói áo nam nữa). Hai áo xám Khôi Giáp / Hào Quang có màu dữ liệu gần nhau (0x8a919c, 0x7f8a9c) nên khác nhau chủ yếu ở viền + hoạ tiết.
- **Lát 4 (chém, NV-04): không cần mã riêng** ở lát này: khung chém Xianxia (4 khung, 18 khung / giây = 222 ms ≈ `SLASH_MS` 220) đã nằm trong gói; hiệu ứng `fxSlash` / `fxSword` vẽ theo toạ độ thế giới + góc, không phụ thuộc cỡ sprite. Còn việc xem lại ảnh chụp khung chém ở 360x640 và 1366x768.
- Điều chỉnh so với bản thiết kế đầu: khung gục tự dựng (khung "tan thành chấm" của gói không còn thấy xác); cao 46 px (chọn bằng mắt giữa 44-48); thanh máu dời lên 6 px, chân giữ y +8.

## 4. Rủi ro / việc phải đo
- **Mọi chỗ giả định ô 32x40:** thanh máu, nhãn tên, vòng hộ phù, `weaponVisual`, bóng, vùng bấm chọn, gấp đôi cho điện thoại. Kiểm bằng ảnh chụp `capture-viewports` và `check-anim.mjs`.
- **Hiệu năng:** gói nhỏ, nhưng thêm texture: đo `perf-budget.json` (khung hình, byte gói); `npm run bench` không đổi (client thuần).
- **Hai người chơi khác giới ở cùng chỗ:** tải gói MỘT lần, chọn bộ theo `Player.gender` (đã có `playerLook`).
- **Chân dung nhân vật (hộp nhân vật, bảng tông môn...):** nếu có chỗ dùng ảnh nhân vật to, dùng khung idle phóng nguyên số, không thu.

## 5. Điều hỏi người dùng (không chặn lát 1)
- Cao 44-48 px (to hơn NPC chibi một chút, rõ nét) hay phải đúng 40 px (đồng cỡ NPC, mờ hơn)? B chọn 44-48 nếu không ai nói gì.
- Lên / xuống dùng khung ngang: người dùng đã biết (`DUYET_TUNG_PHAN.md`), nếu thấy khó coi sau lát 1 thì cân nhắc vẽ khung trước / sau (ngoài gói Xianxia, cần ảnh AI hoặc vẽ tay: ngoài phạm vi).
