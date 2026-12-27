# Đối chiếu mã đồ hoạ đã duyệt với game (27/12/2026)

Mỗi mã người dùng đã tick trong `DUYET_DO_HOA.json` (1372 mã) đang hiện ở đâu trong game, mã nào chưa và vì sao. Đo trên `main` ở `be8cb227c`. Bảng ghi hiện trạng ngày đo, không tự cập nhật.

## Kết quả

| Tình trạng | Số mã |
| --- | --- |
| Đang hiện trong game | 962 |
| Ngoại hình người chơi mặc được | 91 |
| Ngoại hình đã có hình trong gói, **chưa mặc được**: thiếu dữ liệu `COSMETICS` | 253 |
| Đang chờ merge (#3321, #3324 của N) | 16 |
| **Chưa nối**, chờ người dùng tick bản U (HU-09) | 1 |
| Đã được bộ hình duyệt sau thay (NV-01, 02; CAY, DA, BUI) | 32 |
| Thẻ mẫu, không phải hình dùng trong game (DM, HM) | 4 |
| Người dùng chọn giữ hình cũ (NEN) | 13 |

- **Không có mã nào chỉ thiếu phần hình.**
- **Không có mã nào cần thêm mã client** ngoài hai PR của N. HU-09 có tick thì đóng gói lại tờ và sửa một ca kiểm.
- Việc còn lớn nhất là dữ liệu: 253 món ở bảng dưới, cùng 16 đôi hài HAI-04..19 (duyệt chung ở mục 115 nên không có tick riêng). Theo dõi ở #2999 và #3314; #3316 đang nối MAT-13..42.

## Ngoại hình người chơi

Mọi mã đều có hình đủ năm hướng vẽ ở gói bản 1 và bản 2. TOC-45.., MAT-43.., MU-21.., YP-37.., AC-13.., PK-27.., VK-32.. và 16 đôi hài đã được mặc thử trong game thật ngày 27/12 với dữ liệu tạm: món nào cũng hiện, không lỗi tải.

| Nhóm | Mặc được | Có hình, chưa có trong `COSMETICS` | Số chưa |
| --- | --- | --- | --- |
| TOC (kiểu tóc) | 09..14 | 15..75 | 61 |
| MAT (khuôn mặt) | 07..12 | 13..70 | 58 |
| MU (mũ) | 05..20 | 21, 23..25, 27, 30..34, 36 | 11 |
| YP (y phục) | 06..36 | 37..55 | 19 |
| AC (áo choàng) | 04..12 | 13..34 | 22 |
| PK (phụ kiện) | 07..26 | 27..60 | 34 |
| VK (ngoại hình vũ khí) | 05..07 | 08..55 | 48 |
| HAI (hài) | | 04..19 | 16 |

## Các nhóm còn lại

| Mã | Số | Hiện ở đâu | Tình trạng |
| --- | --- | --- | --- |
| Q-01..81 | 81 | Quái thường nhiều khung: gói `client/public/packs/atlas-mot_*`; loài nào cũng có ở ít nhất một bản đồ | Hiện |
| T-01..29 | 29 | Trùm nhiều khung, cùng các gói trên | Hiện |
| CT-01..123 | 123 | Hình chiêu trùm: `assets/fx-ct/`; mỗi tờ khớp một chiêu có thật trong `BOSSES` | Hiện |
| KT-01..36 | 36 | Trùm xuất hiện, chuyển pha, gục: `assets/boss-moment/`, từ bậc Vừa | Hiện |
| DQ-01..08, VQ-01..07 | 15 | Đạn và vệt đòn gần của quái: `assets/mon-fx/`, từ bậc Vừa | Hiện |
| BD-01..04 | 4 | Vùng báo trước đòn: `gfx/fx/warn-art.ts`, từ bậc Vừa | Hiện |
| HU-01..08, 10..128 | 127 | Hiệu ứng chiêu của người chơi: `assets/fx-hu/`. Đã xem từng chiêu trong Chrome, bậc Cao, đánh phải và trái | Hiện |
| HU-09 | 1 | Không hiện, người chơi thấy đạn cũ | **Chưa nối.** Bản T vẽ ba kiếm chung khung, chiêu bắn ba viên rời nên không gắn được. Bản U gắn được, chờ người dùng tick |
| BC-01..16 | 16 | Trận dưới chân và vòng đáp đòn theo bậc chiêu: `assets/fx-bac/` (10 hệ) + `gfx/fx/spectacle.ts`, từ bậc Cao. BC-11..16 là cách phối, không có tờ riêng | Hiện |
| KK-01, HAT-01 | 2 | Kiếm khí của Ngự Kiếm; bốn khung hạt chung (atlas) | Hiện |
| FX-01..06 | 6 | Vệt chém, đâm, bổ, quét và quầng tay: `assets/avatar-fx/`, `avatar-v2-fx/` | Hiện |
| TR-01..07 | 7 | Dấu trạng thái có hại: `assets/fx-tr/`, từ bậc Vừa | Hiện |
| TR-08..16 | 9 | Dấu trạng thái có lợi, phù và dấu hệ | Chờ merge #3324 (N) |
| KN-01..05 | 5 | Lên tầng, đột phá, thất bại, gục, hồi sinh: `assets/kn/`, từ bậc Vừa | Hiện |
| KN-06..12 | 7 | Đầu thai, qua cổng, nhặt đồ hiếm, nhận / trả nhiệm vụ | Chờ merge #3321 (N) |
| NV-05, 09..29 | 22 | Nhân vật theo lớp, động tác, tám hướng, đột phá: `assets/avatar/`, `avatar-v2/` | Hiện |
| NV-04 | 1 | Chém năm khung, ở gói bản 1 | Hiện khi ngoại hình còn ở bản 1; bản 2 dùng NV-09 duyệt sau |
| NV-03, AO-04..12 | 10 | Mười hai áo bào vẽ theo tên món: tờ `outfit-*` của món trong `robe-items.json` | Hiện |
| NV-01, NV-02 | 2 | Không dùng | Đã thay: thân chibi 32x40 nhường chỗ cho nhân vật theo lớp 40x52 (mục 81) |
| MDA-01..04 | 4 | Bốn tông da thêm: `gfx/avatar/palettes.ts`, chọn được ở thợ tóc | Hiện |
| NPC-01..67, NT-01, NT-02 | 69 | Hình đứng của NPC (atlas và gói bản đồ) | Hiện |
| NPC-..-DT, NT-..-DT | 68 | NPC nhiều khung: `assets/npc-dt/`, lớp `gfx/npc/npc-dt-layer.ts`. NPC-04 là bảng cáo thị nên không có bản này | Hiện |
| VP-001..273 | 273 | Icon vật phẩm: `assets/items/`; đã so từng điểm ảnh với thẻ | Hiện |
| UI-01..10 | 10 | Khung bảng, nút, thanh, con trỏ (máy có chuột), ô tích, huy hiệu trạng thái: `gd-tulam.css`, `assets/cursor/`, `assets/status/` | Hiện |
| VT-01..14 | 14 | Cổng dịch chuyển, cửa bí cảnh, dấu nhiệm vụ, quầng đồ rơi: `assets/cong/`, `cua/`, `dau/` | Hiện |
| DH-01..16, NUOC-01 | 17 | Nền tự nhiên của 16 vùng, nước động (từ bậc Vừa): `gfx/ground/` | Hiện |
| KC-01..06, KC-22 | 7 | Kỳ cảnh của bảy bản đồ: `assets/ky-canh/`, từ bậc Vừa | Hiện |
| SV-01..10 | 10 | Sinh vật nền: `assets/sinh-vat/`, từ bậc Vừa | Hiện |
| TT-01..06 | 6 | Tuyết (Hàn Vân), gió tuyết (U Hùng Lĩnh), lá sắc (Liệt Hổ Hoang), cỏ khô (Lang Hoang), hoa đào (Lạc Hà), mưa (Âm Sương): `gfx/weather-art/` | Hiện |
| CAY, DA, BUI-01..10 | 30 | Vẫn nằm trong `tileset_world.png` nhưng không còn thấy khi chơi | Đã thay: bộ cảnh quan từng vùng duyệt sau (mục 96, 104) phủ hết cây, đá, bụi ở cả mười bản đồ. Chỉ hiện khi cảnh quan chưa rải xong hoặc tắt bằng `?scenery=0` |
| DM-01, DM-02, HM-01, HM-02 | 4 | Không vào game | Thẻ mẫu để chốt kiểu vẽ; bản dùng thật là các chiêu rồng / rắn và HAI-04..19 |
| NEN-01..13 | 13 | Không dùng | Người dùng chọn giữ hình cũ (`GIU`), không phải mã duyệt để vào game |

Bậc đồ hoạ Thấp cố ý không tải nhiều nhóm hình (ghi "từ bậc Vừa / Cao") để giữ bộ nhớ; ở đó người chơi thấy cách vẽ cũ.

## Đã kiểm thế nào

- **Từng mã, bằng dữ liệu:** quái và trùm có trong gói, trong `MONSTERS` và ở ít nhất một bản đồ; chiêu trùm khớp `BOSSES`; chiêu người chơi khớp `LEARNABLE_SKILLS` cả về hình chiêu; 273 icon giống thẻ từng điểm ảnh; KT, KN, DQ, VQ, VT giống thẻ từng byte; ngoại hình có trong bảng kê, gói bản 2 và `COSMETICS`.
- **Trong Chrome:** 128 chiêu HU; 169 món ngoại hình và 16 đôi hài; cây, đá, bụi cũ còn lại sau khi rải cảnh quan ở mười bản đồ, bậc Cao và Thấp.
- **Chỉ đọc mã và cờ mặc định, không mở game xem lại từng mã:** BC, BD, SV, TT, DH, NUOC, KC, UI, FX, NV, KN, TR, VT, NPC nhiều khung.

## Thấy thêm khi đo

Bậc Thấp, Thiên Môn Hạ: 40 ô đá DA-10 giống hệt nhau xếp thành lưới trên hồ. Đây là cách vẽ dự phòng của vách đảo bay khi không tải ảnh đảo (`skyPatches`, #2989), không phải lỗi rải cảnh quan, nhưng trông thô. Đã báo Dev J.
