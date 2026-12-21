# So sánh Fable | Opus (QUYET_DINH_M3 mục 88, #2369)

Bản thử: Dev I vẽ lại bằng **Claude Opus 5.5** các món đại diện đã có bản **Claude Fable 5.2**, từ CÙNG đặc tả, cùng cỡ ô / khung / neo, để người dùng chấm xem Opus có đủ tốt cho đồ hoạ (tiết kiệm token) hay không. **KHÔNG vào game**: không tệp nào ở đây hay ở `client/scripts/so-sanh-opus/` được nạp vào client.

## Cách đọc tờ

Mỗi tờ có hai nửa, cách nhau bởi một vạch đen dọc: **BÊN TRÁI là Fable** (tệp đang có trong repo), **BÊN PHẢI là Opus**. Hai nửa cùng nền, cùng thứ tự món. Mỗi tờ có hai cỡ: `-1x.png` (cỡ thật trong game) và `-4x.png` (phóng to để xem từng điểm ảnh).

| Tờ | Món (trái sang phải) | Cỡ ô | Bản Fable lấy từ |
| --- | --- | --- | --- |
| `canh-quan-ho-lam-hai` | phong đỏ đuôi cáo, tre cáo, cổ thụ hồ ly rêu phủ, hoa đuôi cáo, nấm cam, đá hổ phách (Hồ Lâm Hải) | 32x48, 32x48, 64x64, 16x16 x3 | `docs/art/tu-lam/canh-quan/to-ho_lam_hai.png` |
| `hoi-lang-di` | Hôi Lang, hai nhịp đi | 40x40 x2 | `docs/art/tu-lam/Q-02/T.png` |
| `icon-vp` | VP-001 đan, VP-011 phù hoả, VP-258 kinh quyển phong, VP-079 kiếm gỗ nanh sói | 24x24 | `docs/art/tu-lam/<mã>/T.png` |
| `fx-01-vet-chem` | vệt chém FX-01: cột = 5 khung, hàng = xuống / phải / lên | ô 60x72 quanh thân 40x52 | `docs/art/ngoai-hinh/fx/40x52/slash.png` |

Ở tờ FX-01, thân nhân vật (lớp L0 nam, `composeFrame`) giống hệt hai bên, chỉ VỆT là phần so sánh. Vệt nhuộm màu mẫu `#9fdcff` như thẻ FX-01 ở trang duyệt. Vệt Opus đọc mũi kiếm từng khung (`mui_kiem`), khung có vệt (`co_vet`), ô, lề và ba sắc từ `slash.json` đang có, nên vẫn khớp bộ đọc của client.

## Opus đã vẽ thế nào

- Mã vẽ: `client/scripts/so-sanh-opus/` (`ve.mjs` là bộ nét vẽ riêng của Opus: elip, đa giác, viền chọn lọc, bóng, thang màu). Chỉ dùng lại `Surface` (mặt vẽ + mã hoá PNG) và, cho tờ FX, thân L0 để ghép. KHÔNG gọi mã vẽ của bản Fable.
- Sinh lại tờ: `node client/scripts/so-sanh-opus/to-so-sanh.mjs`.

| Món | Thời gian (giờ máy 21/12) | Số lượt vẽ | Lượt sau sửa gì |
| --- | --- | --- | --- |
| 4 icon | 16:36-16:38, thêm 16:46 | 4 | v1 vân đan nhiễu, dấu kinh quyển giống chữ, kiếm mảnh; v2-v3 khối cầu lưỡi liềm + vệt cầu lửa; v4 (16:46) dấu kinh quyển vẫn đọc ra "US" nên đổi thành chiếc lá bay |
| Cảnh quan (6 món) | 16:39-16:41 | 2 | v1 hoa trông như lửa, tán cổ thụ phồng như gối, rêu ô vuông; v2 bông đuôi cáo rủ, tán bớt viền, rêu loang |
| Hôi Lang | 16:41-16:42 | 2 | v1 chân que, tai cao; v2 chân dày, tai thấp |
| FX-01 | 16:43-16:45 | 2 | v1 hướng phải: đuôi khung 3 tách xa thân, khung 4 thành vệt kim dài; v2 rút ngắn |

Tổng: khoảng 12 phút giờ máy cho bốn món, mỗi món 2-4 lượt vẽ, xem từng lượt ở cỡ phóng to cạnh bản Fable.

## Opus tự nhận xét (để người dùng đối chiếu, không thay việc chấm)

- **Cảnh quan:** bản Opus đậm và bão hoà hơn, nhiều chi tiết hơn (rễ, hốc cây, rêu leo, đốm sáng trên tán). Phong đỏ và cổ thụ có dáng "cụm mây" hoạt hình, ít tự nhiên hơn khối tán của Fable. Hoa / nấm / đá của Opus to và rõ hơn ở cỡ 16x16, nhưng có thể nổi quá so với nền.
- **Hôi Lang:** dáng sói của Opus dài và thấp hơn, đuôi xù rõ, hai nhịp chân đổi chéo nhau. Bản Fable mõm và bờm gáy rõ hơn, màu tương phản lưng / bụng mạnh hơn.
- **Icon:** gần ngang nhau. Kiếm Opus mảnh và màu gỗ (đúng "kiếm gỗ" hơn), kiếm Fable lưỡi thép rộng, dễ đọc hơn ở 24x24. Đan của Fable bóng sạch hơn.
- **FX-01:** hướng xuống / lên gần giống. Hướng phải: cung Opus vươn cao qua đầu hơn, khung tàn (4) còn vệt dài hơn.
