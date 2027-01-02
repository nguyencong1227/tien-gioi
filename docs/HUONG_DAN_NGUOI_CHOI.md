# Hướng dẫn người chơi — Tiên Giới

> Tài liệu này viết cho **người chơi**, không phải cho người phát triển. Mọi con số đều lấy từ dữ liệu thật của trò chơi (không bịa). Nếu thấy số nào sai so với bản trong game, đó là lỗi tài liệu — báo lại để sửa.

Tiên Giới là một game tu tiên 2D, chiến đấu thời gian thực, chơi trên trình duyệt. Bạn bắt đầu là một phàm nhân tới Lạc Hà Trấn, luyện khí thành tiên, dần vượt qua các cảnh giới, săn yêu thú và trùm, lập tông môn, và nếu tử trận trước yêu thú thì đầu thai luân hồi mang theo duyên phận.

Mục lục:

- [Tạo nhân vật: đạo hiệu và giới tính Nam / Nữ](#tạo-nhân-vật-đạo-hiệu-và-giới-tính-nam--nữ)
- [Bắt đầu và điều khiển](#bắt-đầu-và-điều-khiển)
- [Chiến đấu: đánh, chiêu, ô chiêu](#chiến-đấu-đánh-chiêu-ô-chiêu)
- [Cảnh giới và thanh tu vi](#cảnh-giới-và-thanh-tu-vi)
- [Túi đồ, trang bị, đan dược](#túi-đồ-trang-bị-đan-dược)
- [Nhiệm vụ](#nhiệm-vụ)
- [Cửa hàng, rèn, đổi đồ](#cửa-hàng-rèn-đổi-đồ)
- [Tổ đội](#tổ-đội)
- [Bí cảnh](#bí-cảnh)
- [Trùm nhiều chiêu: học né](#trùm-nhiều-chiêu-học-né)
- [Gặp chặn đường (đang thử nghiệm)](#gặp-chặn-đường-đang-thử-nghiệm)
- [Luân hồi và Hoàng Tuyền](#luân-hồi-và-hoàng-tuyền)
- [PK thách đấu](#pk-thách-đấu)
- [Tông môn](#tông-môn)
- [Xã hội: xếp hạng, thành tựu, trùm thế giới](#xã-hội-xếp-hạng-thành-tựu-trùm-thế-giới)
- [Ba lựa chọn cuối: cánh cửa trời](#ba-lựa-chọn-cuối-cánh-cửa-trời)
- [Đợt 5: kỳ ngộ, thế cục, động phủ, linh thú, trận pháp](#đợt-5-kỳ-ngộ-thế-cục-động-phủ-linh-thú-trận-pháp)
- [Phụ lục: quái theo bậc và bản đồ](#phụ-lục-quái-theo-bậc-và-bản-đồ)

---

## Tạo nhân vật: đạo hiệu và giới tính Nam / Nữ

Lần đầu vào game bạn đặt **đạo hiệu** (2-16 ký tự) và chọn **giới tính** của nhân vật: **Nam** hoặc **Nữ**. Mỗi ô chọn có ảnh xem trước nhỏ đúng dáng bạn sẽ thấy trong game; nếu máy chưa tải được ảnh thì ô chỉ hiện chữ Nam / Nữ, vẫn chọn bình thường.

**Chọn ở đâu**

- **Đăng nhập bằng tài khoản:** sau khi đăng ký hoặc đăng nhập, nếu tài khoản chưa có nhân vật thì hiện màn **Khởi Tạo Đạo Hiệu**. Dưới ô đạo hiệu có hai ô Nam / Nữ, kèm dòng "chọn một lần, không đổi được sau này". Bấm **Nhập Thế** để vào game.
- **Chế độ cũ (chỉ đặt đạo hiệu, không đăng nhập tài khoản; trình duyệt tự giữ mã bí mật của nhân vật, bạn không phải gõ):** hai ô Nam / Nữ nằm ngay dưới ô đạo hiệu ở màn vào game, kèm dòng "chỉ áp dụng khi tạo nhân vật mới". Nếu đạo hiệu đó **đã có nhân vật** thì lựa chọn bị bỏ qua: không ai đổi dáng nhân vật cũ bằng cách chọn lại ở màn này.
- Ô **Nam** được chọn sẵn; bạn không chạm vào thì nhân vật là Nam. Lỡ tải lại trang giữa lúc đặt đạo hiệu và lần vào đầu tiên thì lựa chọn của bạn vẫn được giữ cho tới khi vào được game.

**Đổi được sau không?** **Không.** Giới tính chọn **một lần lúc tạo nhân vật** rồi cố định; bản này không có cách đổi lại (không có vật phẩm, NPC hay nút nào làm việc đó). Nhân vật tạo từ **trước khi có tính năng này** mặc định là **Nam**, hình không đổi gì so với trước.

**Luân hồi có giữ không?** **Có.** Giới tính thuộc về nhân vật, không thuộc về kiếp: khi chết do yêu thú rồi đầu thai (xem [Luân hồi và Hoàng Tuyền](#luân-hồi-và-hoàng-tuyền)), hay khi qua cổng sang bản đồ khác, bạn vẫn giữ nguyên giới tính và đạo hiệu. Thứ mất theo kiếp (túi đồ, ví, chiêu chưa khắc) không liên quan tới việc này.

**Chỉ khác về hình ảnh.** Nam hay Nữ **không** đổi chỉ số, tốc độ tu luyện, đồ rơi, giá cả hay độ khó. Lời thoại NPC cũng **không** xưng hô theo giới tính.

**Nhân vật Nữ hiển thị thế nào**

- Dáng nữ vẽ riêng theo kiểu tu tiên nhìn ngang (nguồn ảnh ghi ở `CREDITS.md`), cao hơn dáng nam một chút. Khi đi **lên / xuống**, dáng nữ dùng chung khung nhìn ngang.
- Dáng nam giữ nguyên như trước (chibi). Bản thân nam kiểu Xianxia đã có trong mã nhưng **chưa bật** cho người chơi.
- **Cả mười hai pháp bào** đều có bản vẽ riêng cho dáng nữ (**Thố Nhung Bào**, **Hắc Hổ Bào**, **Xích Lân Bào**, **Sương Hồ Bào**, **Quy Giáp Bào**, **Giao Lân Bào**, **Hàn Lang Bào**, **Bào Huyết Nguyệt**, **Bào Lân Giao**, **Bào Sa Giáp**, **Bào Khôi Giáp**, **Bào Hào Quang**): mặc áo nào thì nhân vật nữ hiện đúng áo đó, không bị nhuộm màu. Hình áo tải theo nhu cầu khi có người chơi nữ mặc nó; hình chưa về thì tạm hiện thân nữ gốc (áo đỏ), không đổi màu theo pháp bào.
- Người chơi khác thấy đúng dáng bạn đã chọn (giới tính là thông tin công khai của nhân vật).
- Hình dáng nữ được tải theo nhu cầu khi bạn vào phòng. Nếu mạng chậm hoặc lỗi, nhân vật nữ tạm hiện dáng nam cũ cho tới khi hình thân về, rồi tới thân nữ gốc cho tới khi hình áo về; giới tính vẫn là Nữ, chỉ hình ảnh tạm khác.

Chi tiết thiết kế: [docs/THIET_KE_GIOI_TINH_NHAN_VAT.md](THIET_KE_GIOI_TINH_NHAN_VAT.md) và [docs/THIET_KE_THAN_XIANXIA.md](THIET_KE_THAN_XIANXIA.md).

---

## Bắt đầu và điều khiển

Bạn điều khiển nhân vật bằng bàn phím. Mặc định:

| Hành động | Phím |
| --- | --- |
| Di chuyển | **W A S D** hoặc **← ↑ ↓ →** |
| Kiếm chém (đánh thường) | **J** (hoặc **Cách**) |
| Kiếm khí ( chiêu tầm xa) | **K** (hoặc phím **3**) |
| Ô chiêu thức 2 / 3 / 4 / 5 | **L / U / I / O** |
| Đả tọa (ngồi thiền) | **Z** (hoặc phím **4**) |
| Đột phá cảnh giới | **V** |
| Uống đan dược ô 1 / ô 2 | **1 / 2** |
| Nhặt đồ / nói chuyện / qua cổng | **F** |
| Chọn mục tiêu / mục tiêu kế | **Tab** (hoặc **T**) |
| Mục tiêu trước | **Shift + Tab** |
| Đổi chế độ nhắm (tự động / thủ công) | **`** (phím dấu ngã) |
| Menu đồng đạo gần nhất (mời đội / thách đấu / mời tông môn) | **P** |
| Nhận lời mời / đồng ý | **Y** |
| Từ chối lời mời / huỷ xác nhận | **X** |
| Rời bí cảnh / đầu hàng quyết đấu | **R** |
| Túi đồ | **B** |
| Đạo thể (mặc trang bị) | **C** |
| Nhiệm vụ | **N** (hoặc **Q**) |
| Tông môn | **G** |
| Công pháp (gắn / gỡ chiêu vào ô) | **Shift + K** |
| Xã hội (xếp hạng, thành tựu, sự kiện) | **Shift + G** |
| Bản đồ lớn | **M** |
| Bật / tắt bản đồ nhỏ | **Shift + M** |
| Cài đặt và phím tắt | **E** |
| Mở ô chat | **Enter** |
| Bật / tắt âm thanh | **0** |
| Ẩn / hiện giao diện | **H** |
| Đóng bảng / bỏ chọn / thoát ô chat | **Esc** |

Khi nói chuyện với NPC, bấm **1 – 9** để chọn dòng trả lời. Mọi phím đều đổi được ở màn **Cài đặt và phím tắt (E)**; chỉ có **Esc** là cố định.

**Cảnh bản đồ kiểu mới:** 16 bản đồ được vẽ lại bằng hình pixel art (đất, cỏ, cây, nước, đường). Hình mới bật sẵn; nếu máy yếu hoặc thấy giật, tắt ô **"Cảnh bản đồ kiểu mới"** ở Cài đặt (E), cảnh đổi về kiểu cũ ngay, không cần tải lại. Chỉ là hình ảnh: đường đi, va chạm, vùng quái và cổng không đổi.

> **Mẹo:** Tay trái giữ **WASD** di chuyển, tay phải dùng cụm **J K L U I O** để đánh và ra chiêu — đừng bỏ tay khỏi vị trí này khi giao chiến.

Chi tiết thiết kế bàn phím: [docs/THIET_KE_BAN_PHIM.md](THIET_KE_BAN_PHIM.md).

---

## Chiến đấu: đánh, chiêu, ô chiêu

Trò chơi có hai đòn mặc định và các ô chiêu thức bạn tự gắn:

- **Kiếm chém** (J): đòn cận chiến nhanh, không tốn linh lực. Dùng để xử lý quái yếu và duy trì áp lực.
- **Kiếm khí** (K): nhát kiếm tầm xa, mạnh hơn, tốn linh lực và có thời gian hồi chiêu. Dùng để đánh từ xa hoặc bổ sung sát thương.
- **Ô chiêu thức 2–5** (L / U / I / O): bốn ô bạn gắn chiêu đã học. Mở bảng **Công pháp (Shift + K)** để gắn hoặc gỡ chiêu vào ô. Ô còn trống thì bấm sẽ báo lý do, không làm gì.

**Đòn chạm hình thì trúng:** một đòn chỉ trúng khi mục tiêu đứng trong *hình* của đòn — đúng với cả đòn của bạn lẫn đòn của quái. Kiếm chém quét một **quạt trước mặt** (tầm 64 px ≈ 2 ô, góc mở 108° — nhỏ hơn nửa vòng); Kiếm khí là **luồng thẳng** (tầm 260 px ≈ 8 ô, hẹp). Quái **cận chiến** chỉ đánh trúng bạn khi vào tới tầm với của nó; quái **tầm xa** thì bắn đạn bay tới. Đòn có chạm hình cũng chưa chắc gây hại: bạn **miễn nhiễm** khi hồn lìa xác chờ nối lại, khi đang **hộ thể** (miễn nhiễm ngắn sau khi nối lại / được tha do mạng), khi đang thách đấu (chỉ miễn trước **quái**, không phải trước người chơi khác), hoặc khi đang né — những lúc đó đòn trượt qua người.

> **Sổ tay chiêu thức:** danh sách đầy đủ **134 chiêu** học được — hệ, cảnh giới yêu cầu, phẩm, hình đòn, hồi chiêu, hiệu ứng và **cách có được** (bán ở cửa hàng nào và giá Linh thạch; rơi từ quái nào, tỉ lệ %; đổi ở Tàng Kinh Các tông môn; hoặc thưởng nhiệm vụ nào), kèm ma trận độ phủ hệ × cảnh giới: xem [`docs/SO_TAY_CHIEU_THUC.md`](SO_TAY_CHIEU_THUC.md).

### Hệ (ngũ hành) và tương khắc

Chiêu và yêu thú mang một trong mười hệ: **Kim, Mộc, Thủy, Hỏa, Thổ, Băng, Phong, Lôi, Âm, Vô sắc**. Tương khắc theo ngũ hành:

**Kim → Mộc → Thổ → Thủy → Hỏa → Kim** (mũi tên chỉ chiều "khắc").

- Đánh trúng quái **bị** hệ mình khắc: sát thương **x1,3**.
- Đánh trúng quái **khắc** hệ mình: sát thương **x0,8**.
- Cùng hệ hoặc Vô sắc: không nhân thêm.

> **Mẹo:** Trước khi đánh một con quái, nhìn hệ của nó mà chọn chiêu khắc. Một đòn khắc hệ có thể rút nửa thanh máu nhanh hơn nhiều so với đòn thường.

### Trạng thái

Chiêu có thể gắn các trạng thái: **Bỏng, Độc, Chảy máu** (sát thương theo thời gian), **Tê cóng** (chậm), **Vỡ giáp** (nhận thêm sát thương), **Choáng** (không làm gì được), và các buff **Hộ thể, Tăng tốc, Hồi phục**. Mỗi mục tiêu tối đa 4 trạng thái; cùng loại thì làm mới, không cộng dồn. Một số bộ phù và phù tốc chiêu có thể tăng sát thương chiêu hoặc giảm hồi chiêu.

### Hình đòn của chiêu

Bảng **Công pháp (Shift + K)** ghi **kiểu đánh** của từng chiêu. Ngoài các hình quen thuộc (**quạt trước mặt, tia thẳng, toả nhiều tia, vòng nổ quanh mình, vùng đặt xuống đất, lao tới né đòn, hộ thể quanh mình**), bản 0.5.0 thêm sáu hình mới:

| Hình | Cách hoạt động |
|---|---|
| **Sét lan** | Đánh trúng một mục tiêu rồi nhảy sang mục tiêu gần đó. |
| **Đạn bay** | Bắn một hoặc nhiều viên bay thẳng; có viên xuyên qua kẻ địch, có viên nảy. |
| **Vùng duy trì** | Đặt một vùng dưới đất, tác dụng theo nhịp lên những gì đứng trong đó cho tới khi tan. |
| **Bẫy** | Đặt xuống đất, nằm im; quái bước vào thì bẫy mới kích hoạt. |
| **Hào quang quanh thân** | Bám theo bạn và tác dụng theo nhịp quanh bạn. |
| **Tượng triệu hồi** | Dựng một bức tượng đứng yên, tác dụng theo nhịp quanh nó. |

Vùng, bẫy, hào quang và tượng gọi chung là **vật thể bền**; chúng tan sau một thời gian. Giới hạn: mỗi người tối đa **3 vùng, 3 bẫy, 1 hào quang, 2 tượng** và **4 vật thể cùng lúc**; đặt thêm thì vật thể **cũ nhất** tan trước. Vật thể bền **không đặt được trong khu an toàn** (trấn) và tan khi chủ chết, rời phòng, qua cổng hoặc vào bí cảnh.

> **Ví dụ:** Phi Kiếm Tam Liên (đạn bay, ba viên hình quạt hẹp), Độc Đằng Phục (bẫy), Liệt Diễm Trận (vùng), Liên Châu Lôi (sét lan), Hồn Phiên Tượng (tượng).

### Chiêu vận

Một số chiêu phải **vận khí** một lúc rồi mới đáp (ví dụ **Phá Sơn Nhất Kích**, vận 1,2 giây). Khi đang vận:

- Linh lực bị trừ và hồi chiêu bắt đầu tính **ngay lúc bắt đầu vận**; có vòng tụ khí quanh người để mọi người thấy.
- Bạn đi **chậm một nửa** và **không dùng được chiêu khác**.
- Chiêu đáp ở **vị trí bạn đang đứng lúc đáp**, theo hướng lúc bắt đầu vận.
- Vận bị **huỷ, không đáp và không hoàn linh lực** nếu bạn bị **choáng**, **ngã xuống**, hồn lìa xác, vào Hoàng Tuyền, hoặc có một trận **thách đấu bắt đầu** trong lúc vận. Vì vậy hãy vận khi quái chưa kịp áp sát.

### Phẩm, tầng và luyện chiêu

Mỗi chiêu có **phẩm cấp**: **Hoàng, Huyền, Địa, Thiên** (từ thấp tới cao). Phẩm quyết định **tầng tối đa** của chiêu:

| Phẩm | Hoàng | Huyền | Địa | Thiên |
|---|---|---|---|---|
| Tầng tối đa | 3 | 4 | 5 | 6 |

**18 chiêu cũ** (có từ trước đợt chiêu mới) chưa khai phẩm riêng nên **luôn tối đa tầng 3**, dù bảng Công pháp có thể hiện phẩm suy từ độ hiếm của kinh quyển; tầng 4-6 chỉ dành cho chiêu mới có phẩm Huyền, Địa hoặc Thiên.

Có hai cách lên tầng:

- **Đọc thêm kinh quyển trùng** (nhặt được khi hạ quái, bán và mua được): mỗi quyển trùng nâng một tầng, tới tầng tối đa.
- **Luyện chiêu:** mỗi lần dùng chiêu **trúng ít nhất một mục tiêu** được **1 điểm luyện** (tối đa **60 điểm mỗi phút**, nên đứng đánh bù nhìn không cày nhanh được). Đủ điểm thì chiêu tự lên tầng: tầng 1 lên 2 cần **60** điểm, tầng 2 lên 3 cần **150**, tầng 3 lên 4 cần **300**, tầng 4 lên 5 cần **600**. Luyện chỉ đưa chiêu tới **tầng tối đa trừ một**; **tầng cuối chỉ có bằng kinh quyển trùng**. Bảng Công pháp có thanh luyện và chấm tầng cho từng chiêu.

Tầng cao hơn thì sát thương mạnh hơn và hồi chiêu ngắn hơn. Lên tầng bằng kinh quyển thì **điểm luyện dở dang của tầng cũ mất** (luyện lại từ 0 ở tầng mới). Khi luân hồi, chiêu của kiếp cũ mất theo kiếp; chỉ chiêu đã **khắc vào chân linh** trở lại, ở **tầng 1** và với điểm luyện trắng.

---

## Cảnh giới và thanh tu vi

Thang cảnh giới (từ thấp đến cao):

| Cảnh giới | Các bậc nhỏ |
| --- | --- |
| Phàm Nhân | (đầu vào) |
| Luyện Khí | Tầng 1 → Tầng 9 |
| Trúc Cơ | Sơ kỳ – Trung kỳ – Hậu kỳ |
| Kim Đan | Sơ kỳ – Trung kỳ – Hậu kỳ |
| Nguyên Anh | Sơ kỳ – Trung kỳ – Hậu kỳ |
| Hóa Thần | Sơ – Trung – Hậu kỳ |
| Luyện Hư | Sơ – Trung – Hậu kỳ |
| Hợp Thể | Sơ – Trung – Hậu kỳ |
| Đại Thừa | Sơ – Trung – Hậu kỳ |
| Độ Kiếp | Sơ – Trung – Hậu kỳ |

Hiện tại nội dung chơi được đi tới **Độ Kiếp**: bản đồ Lang Hoang có quái Hóa Thần, thợ rèn đồ Hóa Thần, việc phụ và chuỗi nhiệm vụ chính chương 5 (chiêu thức Hóa Thần mới có sáu chiêu: ba rơi ở Lang Hoang, ba rơi ở Uy Vân Kinh); bản đồ Uy Vân Kinh có quái và trùm Hóa Thần, NPC, thợ rèn hài và ngọc bội Hóa Thần (Mặc Lão Thiết) và chuỗi nhiệm vụ chính chương 6; bản đồ Triều Khư có quái và trùm Luyện Hư (Giao tộc và hồn nước), thợ rèn bộ đồ Luyện Hư (Hải Lão Thiết) và bốn chiêu Luyện Hư, cùng chuỗi nhiệm vụ chính chương 7 (nối tiếp từ Uy Vân Kinh) và ba việc phụ; bản đồ U Hồn Điện có quái và trùm Hợp Thể (Hạt tộc), thợ rèn bộ đồ Hợp Thể (Sa Lão Thiết), ba chiêu Hợp Thể, chuỗi nhiệm vụ chính chương 8 (nối tiếp từ Triều Khư) và ba việc phụ; bản đồ Kiếm Trạch có quái và trùm Đại Thừa (khôi lỗi, âm binh, kiếm linh, chiến hồn) và thợ rèn bộ đồ Đại Thừa (Đoạn Lão Thiết), ba chiêu Đại Thừa (Vạn Kiếm Quy Phong, Khôi Lỗi Hộ Pháp, Âm Binh Khóa Trận; sách rơi từ quái và trùm Kiếm Trạch), chuỗi nhiệm vụ chính chương 9 (nối tiếp từ U Hồn Điện) và ba việc phụ; bản đồ Thiên Môn Hạ có quái và trùm Độ Kiếp (tàn ảnh, hào quang, xích phong ấn; Tàn Bằng Lão Tổ, Hổ Hoàng Tàn Hồn, Tàn hồn Yêu Hoàng) và thợ rèn bộ đồ Độ Kiếp (Băng Lão Thiết); ba chiêu Độ Kiếp (Xích Phong Ấn Tỏa, Hào Quang Chiếu Thế, Lôi Kiếp Giáng Thế; sách rơi từ quái và trùm Thiên Môn Hạ). **Độ Kiếp** là cảnh giới cuối của thang (đỉnh tiên đồ), sau đó thanh tu vi chỉ để tích.

### Thanh tu vi

Bạn tích **tu vi** để lên bậc. Thanh đầy thì tới bước **Đột phá**. Thời gian tu vi cần tăng dần rất nhanh theo cảnh giới:

| Cảnh giới | Tu vi bậc đầu | Thời gian cày ước tính (solo) |
| --- | --- | --- |
| Luyện Khí (đủ 9 tầng) | 280 – 600 / tầng | ~51 phút hết Luyện Khí |
| Trúc Cơ | 4.400 – 5.819 | ~2 giờ 47 phút |
| Kim Đan | 48.000 – 63.480 | ~3,9 giờ |

(Phàm Nhân chỉ cần 40 tu vi để vào Luyện Khí.) Số liệu cân bằng đầy đủ ở [docs/CAN_BANG.md](CAN_BANG.md).

### Đả tọa (ngồi thiền)

Bấm **Z** để đả tọa: khí huyết và linh lực hồi nhanh, đồng thời tu vi tự tăng. **Động thân (bất kỳ hành động nào) sẽ ngắt nhịp hồi phục — phải ngồi lại để tiếp tục hồi nhanh.** Lưu ý: số giây bạn đã ngồi **không mất** — nếu một nhiệm vụ đòi ngồi đả tọa, thời gian đã ngồi vẫn được đếm và ngồi tiếp sẽ cộng dồn, không phải ngồi lại từ đầu. Đả tọa chậm hơn săn quái cùng cấp — dùng nó để nghỉ, hồi phục và cày tu vi khi không có quái.

**Tốc độ hồi phục:** dưới Luyện Khí tầng 5, đả tọa hồi 6 % khí huyết và 10 % linh lực mỗi giây, trong trấn hồi 8 % khí huyết mỗi giây. **Từ Luyện Khí tầng 5:** đả tọa hồi 5 % khí huyết, 5 % linh lực, chỉ sau **8 giây** không giao chiến (vẫn ngồi và tích tu vi được ngay); đứng trong trấn hồi 2 % khí huyết, chỉ sau **10 giây**. Giao chiến là đánh trúng quái / người hoặc bị đánh; màn hình ghi còn bao lâu nữa. Đan dược hồi như cũ.

### Đột phá cảnh giới lớn

Khi ở **tầng cuối** của một cảnh giới và thanh tu vi **đầy**, bấm **V** để thử đột phá lên cảnh giới kế. Đột phá **có thể thất bại**: thất bại mất **30% tu vi** đã tích, nhưng không mất cảnh giới. Xác suất thành công giảm dần theo cảnh giới (xấp xỉ):

| Từ → tới | Xác suất thành công (không có hỗ trợ) |
| --- | --- |
| Phàm Nhân → Luyện Khí | ~85% |
| Luyện Khí → Trúc Cơ | ~77% |
| Trúc Cơ → Kim Đan | ~69% |
| Kim Đan → Nguyên Anh | ~61% |

Dùng **đan hộ đạo** trước khi đột phá sẽ cộng thêm phần trăm (tối đa lên ~95%).

> **Mẹo:** Đừng đột phá khi thanh chưa đầy hoặc khi đang bị thương. Mang đủ đan hồi máu và chọn nơi an toàn (trong trấn / gần cổng) để thử — nếu thất bại bạn vẫn còn cảnh giới, chỉ mất một phần tu vi.

---

## Túi đồ, trang bị, đan dược

### Túi đồ

- Túi đồ có **24 ô**.
- Đi gần đồ rơi trong bán kính nhỏ thì **F** để nhặt; đồ rơi tự biến sau **90 giây**, nên nhặt nhanh.
- **Vứt đồ:** chọn ô rồi bấm **Vứt 1** hoặc **Vứt hết**; luôn có hộp xác nhận ghi rõ tên món và số lượng, và nút được chọn sẵn là **Giữ lại** (lỡ bấm Enter cũng không vứt). Khi ô có từ **2 cái** trở lên, hộp có **ô nhập số lượng** để vứt đúng số bạn muốn (gõ số, **− / +**, **×10 / ×100**, **Tối đa**); số trống hoặc sai thì **không vứt** và hộp vẫn mở. Từ **Bảo phẩm** trở lên hộp có thêm dòng nhắc "Đồ quý". Đồ vứt rơi xuống chân bạn, **ai cũng nhặt được ngay** và tự biến sau 90 giây như đồ rơi khác.

### Trang bị (6 ô)

| Ô | Công khai? | Mở từ |
| --- | --- | --- |
| Vũ khí | Có | Đầu game |
| Áo bào | Có | Đầu game |
| Hộ phù | Có | Đầu game |
| Hài | Riêng chủ | Đầu game |
| Ngọc bội | Riêng chủ | Đầu game |
| Pháp bảo | Riêng chủ | **Kim Đan** |

Ba ô đầu (Vũ khí, Áo bào, Hộ phù) ảnh hưởng ngoại hình và hiển thị công khai. Ba ô sau (Hài, Ngọc bội, Pháp bảo) là riêng của bạn; **Pháp bảo** chỉ mở từ cảnh giới Kim Đan. Đồ có 5 bậc hiếm: **Phàm phẩm, Linh phẩm, Bảo phẩm, Tiên phẩm, Thần phẩm** (càng cao càng mạnh).

### Đan dược

- **Hồi máu:** Hồi Huyết Đan (hồi 40%), Đại Hồi Huyết Đan (70%), Thượng Hồi Huyết Đan (90%).
- **Hồi linh lực:** Hồi Linh Đan (50%), Đại Hồi Linh Đan (70%), Thượng Hồi Linh Đan (90%).
- **Tăng tu vi / hỗ trợ đột phá:** Tụ Khí Đan (tăng nhẹ thanh tu vi), Đột Phá Đan (đỉnh Luyện Khí), Kinh Chỉ Đan (đỉnh Trúc Cơ), Dưỡng Anh Đan (đỉnh Kim Đan, hiệu lực có hạn).

> **Mẹo:** Luôn mang theo đan hồi máu khi ra khỏi trấn. Với quái mạnh (Hắc Hổ, Độc Thiềm, các trùm), uống đan **trước khi** khí huyết xuống nửa thay vì để kiệt rồi mới uống.

---

## Nhiệm vụ

Trên đầu NPC (và trên bản đồ) có hai dấu: **!** là NPC có nhiệm vụ mới để bạn **nhận**; **?** màu **vàng**, to hơn, là NPC đang chờ bạn **trả nhiệm vụ** (bạn đã làm đủ mục tiêu). Bảng **Nhiệm vụ** mở bằng **N**.

- **Bảng Nhiệm vụ** có hai thẻ **Đang làm** và **Đã hoàn thành**. Mỗi nhiệm vụ đang làm là một **thẻ** có khuôn mặt người giao, hình mục tiêu và thanh tiến độ; bấm nút **Dẫn đường** trên thẻ là hiện mũi tên chỉ hướng tới mục tiêu — **nhân vật KHÔNG tự đi**, bạn vẫn phải tự điều khiển (**W A S D**) tới đó (mục 152).

- **Chuỗi chính** dẫn bạn từ Phàm Nhân qua Luyện Khí, Trúc Cơ, Kim Đan, Nguyên Anh tới tận Độ Kiếp: mười chương, mỗi chương ở một vùng đất mới (Lạc Hà Trấn → Hắc Phong Cốc → Âm Sương Trạch → Hàn Vân Lĩnh → Lang Hoang → Uy Vân Kinh → Triều Khư → U Hồn Điện → Kiếm Trạch → Thiên Môn Hạ). Mấy chương đầu dạy lần lượt: đánh quái, nhặt đồ, đột phá, đả tọa, đổi đồ, dùng đan.
- **Việc phụ** (không bắt buộc): thường là hạ một con trùm (Xích Mãng, Hắc Giao…) — **nên đi theo đội**. Ở **Mị Ảnh Trạm** (Hồ Lâm Hải, nhánh phụ phía đông Hắc Phong Cốc) có **ba việc phụ săn hồ, độc lập theo bậc (không nối tiếp)**: trạm trưởng **Cung Vọng Nguyệt** giao "Tiếng cười dưới trăng" (Trúc Cơ) và "Mật Hồ khử mị khí" (Kim Đan); chủ quán trà **Bà Diệp** giao "Lời của người đeo mặt" (Kim Đan trung kỳ). Săn hồ lấy Da Hồ Lâm Hải / Mật Hồ / Châu Mị Hồ. Chi tiết xem [Phụ lục: quái theo bậc và bản đồ](#phụ-lục-quái-theo-bậc-và-bản-đồ).
- **Nhiệm vụ hằng ngày** ở Bảng cáo thị: làm lặp lại mỗi ngày để có thêm phần thưởng.

Các bước nhiệm vụ gồm: hạ quái, thu thập vật phẩm, nói chuyện với NPC, đạt cảnh giới, hoặc **ngồi đả tọa đủ giây**. Ví dụ nhiệm vụ chính chương 1 **Tĩnh tọa dưỡng khí** đòi hai bước: ngồi đả tọa đủ ba mươi giây (thời gian ngồi **cộng dồn**, không mất khi đứng dậy giữa chừng) rồi đạt Luyện Khí tầng ba. Thưởng là tu vi và đan dược (đôi khi có Linh thạch hoặc kinh quyển). Thưởng tu vi của nhiệm vụ chính và việc phụ chỉ nhận **một lần**; mỗi nhiệm vụ chính cho khoảng 5 % thanh tu vi của bậc nhận trở lên, mỗi việc phụ khoảng 2 % trở lên.

### Nhận, làm, rồi quay về TRẢ

Thưởng chỉ tới khi bạn **trả** nhiệm vụ, không phải lúc vừa làm xong mục tiêu:

1. **Nhận:** ở NPC giao nhiệm vụ, ngay dưới dòng "Nhận nhiệm vụ" có dòng **Thưởng (gốc)** cho biết sẽ được gì. Số tu vi thật có thể nhiều hơn số gốc nếu bạn có buff tông môn.
2. **Làm đủ mục tiêu:** thẻ theo dõi và sổ nhiệm vụ đổi sang **"ĐÃ ĐỦ — về gặp (tên NPC) ở (bản đồ) để trả nhiệm vụ"**, game báo một lần, và NPC đó hiện dấu **?** vàng. Nếu đã đủ mục tiêu mà lỡ vứt, bán hay dùng mất vật phẩm thu thập thì thẻ ghi "Cần đủ (vật phẩm): có / cần để trả nhiệm vụ" cho tới khi bạn có đủ lại.
3. **Trả:** về gặp NPC giao, chọn **Trả nhiệm vụ: (tên)**. Một bảng **"Hoàn thành: (tên)"** hiện ra, liệt kê đúng những gì bạn vừa nhận: **+N tu vi** (số thật, đã nhân buff tông môn nếu có), từng vật phẩm kèm số lượng, và Linh thạch nếu có. Bảng ở lại vài giây, không chặn thao tác.

- **Túi đồ đầy** thì chưa nhận được thưởng và nhiệm vụ vẫn còn nguyên: dọn bớt túi rồi trả lại.
- Tu vi đã đầy ở bậc cuối của cảnh giới thì bảng ghi "Tu vi đã đầy: cần Đột phá để tích luỹ tiếp" (xem [Đột phá cảnh giới lớn](#đột-phá-cảnh-giới-lớn)).

> **Mẹo:** Làm chuỗi chính song song với việc hằng ngày — vừa có định hướng vừa cày thêm tu vi và Linh thạch.

---

## Cửa hàng, rèn, đổi đồ

Có ba trạm chế tạo:

- **Lò Rèn** — rèn đồ.
- **Lò Đan** — luyện đan.
- **Bàn Phù** — chế phù.

**Cửa hàng** (NPC bán hàng) hiện chỉ bán **đan hồi phục và kinh quyển chiêu cơ bản**, giá mua gấp đôi, bán lại được 50% giá trị. Cửa hàng **cố ý không bán** Tụ Khí Đan và trang bị — những thứ đó bạn tự luyện hoặc kiếm từ quái. Tiền tệ là **Linh thạch** (tối đa ~1 tỷ), kiếm được từ rơi đồ và bán vật phẩm.

> **Công thức thay thế bằng nguyên liệu yêu tộc:** Lò Rèn có thêm công thức **thay thế** cho phép đổi một phần nguyên liệu sói sang **nguyên liệu riêng của yêu tộc** — **cùng đầu ra, cùng phí, vẫn cần một phần nguyên liệu sói**. Công thức **thay thế cho trang bị Hóa Thần** (rèn tại **Tuyết Đao Quan**, Lang Hoang) dùng nguyên liệu **Hổ tộc** (Hổ Bì / Hổ Nha / Hổ Cốt, Liệt Hổ Hoang) hoặc **Viên tộc** (Viên Mao / Viên Tâm Huyết / Xuyên Bích Giác, Linh Viên Sơn); công thức **thay thế cho trang bị Nguyên Anh** (rèn tại **Hàn Vân Trạm**) dùng nguyên liệu **Hùng tộc** (Tuyết Hùng Bì / Hùng Đảm / Hùng Chưởng / Thái Nhạc Hùng Đởm, U Hùng Lĩnh). Bàn Phù cũng có công thức **thay thế** bốn phù Hồ tộc (Da Hồ Lâm Hải / Mật Hồ / Châu Mị Hồ / Vân Tương Hồ Điệp, Hồ Lâm Hải) và bốn phù Xà tộc (Xà Thuế / Xà Đảm / Linh Xà Châu / Xà Quân Nghịch Lân, Ma Xà Hoang). Cách rèn này chỉ dành cho ai đã săn được nguyên liệu tộc đó; nguyên liệu thường vẫn dùng được như cũ.

> **Mẹo:** Đừng bán đồ ngay — tích nguyên liệu để luyện đan và chế phù sẽ tiết kiệm hơn nhiều so với mua lại.

---

## Tổ đội

- Đội tối đa **4 người** (kể cả đội trưởng).
- Mỗi thành viên có mặt ngoài người đầu cộng **+15% tổng tu vi** của đội, rồi chia đều — nên đánh đội vẫn nhanh hơn đánh một mình.
- Chỉ người đứng gần chỗ quái chết (trong tầm chia) mới được nhận tu vi.
- Mời bằng cách mở **menu đồng đạo (P)** → mời, hoặc bấm nhận lời mời khi có người rủ. Lời mời hết hạn sau 30 giây.

> **Mẹo:** Với trùm (Xích Mãng, Hắc Giao, Thiên Hàn Vương…), đội 3–4 người là gần như bắt buộc. Phân công một hai người chịu đòn, người còn lại đánh từ xa.

---

## Bí cảnh

Chỉ có một bí cảnh hiện nay: **Linh Hư Bí Cảnh**.

- Vào qua **Thủ môn ở Lạc Hà Trấn**, cần đội **2–4 người**.
- Mở cho người từ **Luyện Khí Tầng 9** đến **Trúc Cơ Hậu kỳ**.
- Mỗi lượt giới hạn **12 phút**; hôm nay nhận thưởng hoàn thành tối đa **3 lượt**.
- Trong trận: một trùm và nhiều quái con. Hoàn thành cho Linh thạch và đan dược, đồ rơi nhặt trong 60 giây.
- **Gục trong bí cảnh KHÔNG mất kiếp:** bạn hồi về cổng sau vài giây với 30% máu và mất một lượt thưởng trong ngày. Chết do quái ở bản đồ thường, hoặc thua trong đấu trường của Gặp chặn đường, mới vào Hoàng Tuyền (xem bên dưới).

> **Mẹo:** Bí cảnh là "bao máu" — trận dài, sát thương nhẹ nhưng liên tục. Mang đủ đan và đánh đều, đừng tham đuổi quái xa khỏi đội.

Chi tiết thiết kế: [docs/THIET_KE_BI_CANH.md](THIET_KE_BI_CANH.md).

---

## Trùm nhiều chiêu: học né

Hiện có 34 con trùm có **bộ chiêu** riêng (bốn con từ bản 0.4.0: **Xích Mãng**, **Hắc Giao**, **Thiên Hàn Vương**, **Linh Hư Yêu Vương** ở bí cảnh; thêm **Thanh Xà**, kẻ cầm đầu bầy chặn đường ở Lạc Hà; hai trùm Lang Hoang: **Lang Vương** (trùm nhỏ) và **Thiên Lang Vương**; hai trùm Uy Vân Kinh: **Huyết Hải Lão Ma** (trùm nhỏ) và **Huyết Ma Hộ Pháp**; và ba trùm Giao của Triều Khư (chương 7): **Giao Hoàng**, **Long Huyết Giao Vương** (trùm nhỏ, có chiêu hồi máu cắt được) và **Trầm Uyên Lão Giao** (trùm nhỏ); và hai trùm Hạt của U Hồn Điện (chương 8): **Tử Sa Hạt Vương** (trùm nhỏ) và **Hạt Hoàng Thủ Lăng**; và bốn trùm của Kiếm Trạch (chương 9): **Cổ Chiến Khôi Tướng** (trùm nhỏ), **Đoạn Thiên Chiến Hồn**, **Vạn Kiếm Oán Hồn** và **Ngũ Tổ Tàn Trận**; và ba trùm của Thiên Môn Hạ (chương 10): **Tàn Bằng Lão Tổ** (trùm nhỏ), **Hổ Hoàng Tàn Hồn** và **Tàn hồn Yêu Hoàng**); và hai trùm Hồ tộc của Hồ Lâm Hải (nhánh phụ của Hắc Phong Cốc, đã có quái sinh ở sâu trong rừng và ba việc phụ săn hồ ở Mị Ảnh Trạm): **Ngọc Diện Hồ Cơ** (trùm nhỏ) và **Vạn Tướng Hồ Vương** (có chiêu hồi máu cắt được); và hai trùm Xà tộc của Ma Xà Hoang (nhánh phụ phía tây Âm Sương Trạch, đã có quái sinh ở sâu trong bãi, hai NPC trạm để trò chuyện và một việc phụ tẩy uế xà miếu do sứ giả Huệ Nghiêm giao): **Huyền Lân Xà Quân** (trùm nhỏ) và **Bách Miếu Xà Vương** (ba giai đoạn: Lột xác từ nửa máu gọi hai Thanh Lân Mãng, cuồng nộ từ 25% máu); và hai trùm Viên tộc của Linh Viên Sơn (nhánh phụ của Uy Vân Kinh, đã có quái và hai trùm sinh ở sâu trong núi nhưng CHƯA có NPC nhiệm vụ): **Đại Thánh Viên** (trùm nhỏ) và **Thính Pháp Viên Vương** (có chiêu hồi máu cắt được): không còn chỉ đứng đánh, mỗi con ra chiêu có báo trước và nhiều con đổi chiêu theo thanh máu. Chết do trùm ở bản đồ thường vẫn là **mất một kiếp**, nên đây là phần cần học kỹ. Trùm chương Hổ tộc **Bạch Sát Hổ Vương** (Liệt Hổ Hoang, Hóa Thần) đã xuất hiện ở sâu trong rừng (một con, hồi sinh như trùm ngoài hoang): cần đội 3-4 người. Trùm chương Hùng tộc **U Hùng Vương** (U Hùng Lĩnh, Nguyên Anh) đứng ở sâu trong núi: vừa lao vừa đập đất vòng lớn, có giáp giảm sát thương, hồi máu cắt được, gọi Hắc Hùng từ nửa máu và cuồng nộ từ 25% máu; nên đi theo đội. Năm trùm của Hàn Giao Lĩnh (Luyện Hư) đã có bộ chiêu nhưng bản đồ CHƯA mở nên chưa gặp được: **Ngư Nhân Thống Lĩnh**, **Trấn Uyên Giao**, **Hải Ca Ngư Cơ**, **Phúc Hải Giao** và **Giao Thủ Mộ**.

### Đọc vùng cảnh báo

- Trước MỌI đòn có sát thương, trên đất hiện **vùng cảnh báo** (có viền, nền mờ, vòng thời gian co lại). Thời gian báo trước **ít nhất 0,8 giây**: bước ra khỏi vùng trước khi đòn đáp là **không bị trúng**. Cuồng nộ cũng không rút ngắn thời gian báo trước.
- Hình vùng cho biết cách né:
  - **Vòng tròn** (đập đất, đòn nhắm vào người): bước ra ngoài vòng.
  - **Nón** (quất đuôi): bước sang **bên**, đừng lùi thẳng ra sau.
  - **Đường** (sóng nước, lao tới): bước **ngang**, không chạy dọc theo đường.
  - **Vành khuyên** (vòng nổ, hàn khí): **lỗ ở giữa** vành và **phía ngoài rìa** đều an toàn; dải vành nằm giữa hai vòng mới là trúng. Chạy vào lỗ giữa hoặc ra ngoài rìa, đứng gần cái nào hơn thì chạy về cái đó.
  - **Mưa**: nhiều vòng rơi **lần lượt**, mỗi vòng có báo trước riêng; di chuyển liên tục, đừng đứng một chỗ.
  - **Vũng**: để lại vũng gây sát thương mỗi giây (có thể kèm độc hoặc tê cóng); đừng đứng lại trong vũng.
  - **Vực xoáy**: kéo bạn vào giữa rồi nổ; chạy ra khỏi tầm nổ ngay sau khi bị kéo.
- Trên thanh máu trùm (đầu màn hình) có **tên chiêu đang vận**, **vạch giai đoạn** và, khi có, **chỉ báo cuồng nộ**. Đang vận chiêu thì trùm đứng yên một nhịp: đó là lúc đánh trả.
- Mạng chậm không sao: màn hình tự rút ngắn vòng đếm theo độ trễ của bạn để vòng đầy đúng lúc bạn còn né kịp (mạng quá chậm trên khoảng 190 ms vẫn thiệt thòi, hãy chơi gần đường truyền tốt).

### Chín trùm

| Trùm | Chiêu chính | Khi máu xuống thấp |
| --- | --- | --- |
| **Xích Mãng** (Trúc Cơ, nên đi đội) | Quất đuôi (nón), Phun độc bủa vũng, Cuộn mình lao tới | Dưới 50% máu: gọi hai **Rắn Con**, nhanh hơn |
| **Hắc Giao** (Kim Đan, đội 3-4) | Sóng nước (đường), Vực xoáy (kéo rồi nổ), **Vảy giáp** (giảm 40% sát thương nhận trong 4 giây: có vầng giáp thấy được, đợi hết giáp rồi dồn sát thương) | Dưới 40% máu: cuồng nộ nhẹ (đánh mạnh hơn, ra chiêu dày hơn) |
| **Thiên Hàn Vương** (Nguyên Anh, đội 3-4) | Đập đất, Hàn long lao tới, **Mưa băng**, Vùng băng giá (làm chậm) | Dưới 50%: **hàn khí** quanh thân gây tê cóng; dưới 25%: triệu hai **Hàn Lang** |
| **Linh Hư Yêu Vương** (bí cảnh) | Vòng nổ yêu khí, Truy kích kẻ đứng **xa nhất**, Dịch chuyển chớp | Dưới 70%: dịch chuyển chớp; dưới 35%: **phân thân**; sau **5 phút**: cuồng nộ (đòn nặng hơn, nhanh hơn) |
| **Thanh Xà** (Luyện Khí, chỉ gặp khi cầm đầu bầy chặn đường ở Lạc Hà) | Quật đuôi (nón), Xà xung lao tới (đường) | Chỉ một giai đoạn: không triệu hồi, không cuồng nộ; hai chiêu đều có báo trước đủ để né |
| **Lang Vương** (Hóa Thần, trùm nhỏ ở Lang Hoang, đội 2–4 người) | Xé nát (nón), Lang Vương lao tới (đường), Tiếng hú (vành khuyên) | Chỉ một giai đoạn; sau **5 phút**: cuồng nộ |
| **Thiên Lang Vương** (Hóa Thần, trùm chương 5, đội 3–4 người) | Xé nát (nón), Phệ nguyệt (đường, chảy máu), Thiên Lang Khiếu (vành khuyên, choáng ngắn), Vũng huyết nguyệt | Dưới 60%: **Mưa vuốt trăng** và **Yêu huyết tái sinh** (hồi máu, cắt được: xem dưới bảng); dưới 35%: gọi hai **Ngân Nguyệt Lang**, nhanh và mạnh hơn; sau **5 phút**: cuồng nộ |
| **Huyết Hải Lão Ma** (Hóa Thần, trùm nhỏ ở Uy Vân Kinh, đội 2–4 người) | Huyết ảnh đoạt mệnh (đường), Thần thức trấn áp (vành khuyên, choáng ngắn), Vũng huyết tế (vũng chảy máu), **Huyết tế** (hồi máu, cắt được: xem dưới bảng) | Chỉ một giai đoạn; sau **5 phút**: cuồng nộ |
| **Huyết Ma Hộ Pháp** (Hóa Thần, trùm chương 6, đội 3–4 người) | Phế huyết trảo (nón, chảy máu), Hộ Pháp lao tới (đường), Huyết ảnh đoạt mệnh (vành khuyên nặng), Huyết trì (vũng chảy máu) | Dưới 60%: **Huyết vũ phiêu linh**; dưới 35%: gọi hai **Ngạ Quỷ**, nhanh và mạnh hơn; sau **5 phút**: cuồng nộ |

- **Trùm hồi máu: CẮT được.** Thiên Lang Vương (**Yêu huyết tái sinh**) và Huyết Hải Lão Ma (**Huyết tế**) có chiêu hồi máu: trùm đứng yên **vận công 3 giây** (thanh trùm hiện tên chiêu, thanh gồng và dòng chữ xanh "Trùm đang hồi máu: dồn sát thương để CẮT (N%)", N là phần đội đã dồn được). Trong 3 giây đó mà cả đội **dồn đủ sát thương** (Thiên Lang Vương: 4% khí huyết tối đa của trùm; Huyết Hải Lão Ma: 3%) thì chiêu **bị cắt**, trùm không hồi gì; không thì trùm hồi một phần máu (6% / 5%). Mỗi trùm nghỉ 30 giây giữa hai lần hồi, và **tổng hồi cả trận không quá 30%** khí huyết tối đa nên không bao giờ đánh mãi không hạ được. Chiêu này không có vùng cảnh báo trên đất (không có gì để né): đó là lúc **đánh dồn**, đừng né ra xa.
- **Quái con** do trùm gọi (Rắn Con, Hàn Lang, phân thân) **không rơi đồ, không cho tu vi**: hạ chúng để bớt sát thương, đừng cày chúng.
- **Linh Hư Yêu Vương** đánh nhẹ nhưng trận dài: đội 4 người vẫn hạ được khi trúng vài đòn; đội 3 người nên **né** gần như mọi đòn. Mang đủ đan hồi máu.
- Thứ tự an toàn: **quan sát vùng, bước ra, rồi đánh**. Đừng tham thêm một đòn trong lúc vùng đã hiện.

> **Mẹo:** Cả đội đứng sát nhau thì một vòng tròn trúng cả đội. Chia nhau ra vừa phải: một người chịu mục tiêu của trùm, người còn lại đứng nghiêng ra ngoài vùng của đòn quét.

---

## Gặp chặn đường (đang thử nghiệm)

> **Tính năng này ĐANG BẬT ở bản chạy thật từ 05/12/2026 (v0.6.0)**, nhưng vẫn gọi là "đang thử nghiệm" vì các con số có thể được chỉnh thêm (xem `docs/THIET_KE_CHAN_DUONG.md`). Nó chỉ chạy với bản trò chơi mới (giao thức từ 6): nếu thấy trang cũ, tải lại trang. Máy chủ chỉ bật khi quản trị đặt cờ, nên chơi trên máy chủ khác (hay bản thử) có thể không có.

- **Khi nào gặp:** đi bộ ngoài vùng hoang, **thỉnh thoảng** có kẻ chặn đường. Cứ đi được khoảng 1200 px ngoài vùng hoang thì máy chủ tung một lần "xúc xắc": xác suất 2% ở rìa trấn, tăng dần tới 5% sâu trong vùng hoang (vùng càng nguy hiểm càng dễ gặp), tức là đi bộ liên tục thì chừng 2-6 phút mới trúng một lần (ước tính theo tốc độ đi bộ khoảng 170 px mỗi giây). Có **thời gian hồi** (khoảng 8 phút sau một lần, tính từ lúc lần trước kết thúc; thêm 3 phút đầu sau khi vào game, đăng nhập lại không xoá hồi), nên hai lần gặp thường cách nhau khoảng 10-20 phút chơi ở vùng hoang (trung bình chừng 15 phút); và **trần mỗi ngày** (12 lần) cho mỗi nhân vật (ngày tính theo giờ Việt Nam, đủ lại lúc 0 giờ). Chỉ **đi bộ thật** mới tính; dịch chuyển tức thời (vào phòng, hồi sinh, qua cổng) không tính. Kẻ chặn đường là **quái của vùng** (sói, hổ, rắn, cương thi, âm binh... tuỳ bản đồ và cảnh giới của bạn); cả mười bản đồ thường đều có.
- **Sẽ KHÔNG bị chặn khi:** đang ở trấn / khu an toàn (kể cả quanh cổng bản đồ), trong bí cảnh hay đấu trường, đang thách đấu PK, vừa qua cổng (3 giây), đã gục / đang ở Hoàng Tuyền, vừa đầu thai (60 giây), đang rớt mạng chờ nối lại, khí huyết dưới 30%, vừa đánh nhau hoặc bị đánh (8 giây) hay đang có quái nhắm vào bạn, có đồng đội trong khoảng 700 px đang giao chiến, có trùm còn sống ở gần (trong khoảng 900 px), có sự kiện trùm thế giới đang diễn ra trong bản đồ (khi tính năng đó bật), đang có một hộp thoại chặn đường, còn hồi hoặc đã hết trần ngày. Số đan trong túi **không** giúp bạn tránh được (máy chủ hiện không loại ai theo số đan: người không có đan vẫn có thể bị chặn).
- **Hộp thoại (10 giây):** nhân vật đứng yên, không ai đánh được. Có ba nút: **Chiến** (phím Enter hoặc Y; bỏ chạy không có phím tắt để khỏi bấm nhầm khi đang đánh), **Bỏ chạy: trả Linh thạch**, **Bỏ chạy: trả tu vi**. **Giá hiện ngay trên nút và đúng bằng số bị trừ**; cả hai giá đều đo bằng **phút săn quái** ở bậc của bạn: **2 phút săn** (tu vi hoặc Linh thạch) ở hộp thoại, 3 phút giữa trận. Giá tu vi **không bao giờ làm rớt cảnh giới** (không trừ quá số tu vi bạn đang có trong thanh; thanh trống thì nút tu vi khoá, chỉ còn nút Linh thạch); giá Linh thạch có sàn 5, nút mờ (vẫn hiện giá) khi ví không đủ. Hết 10 giây không bấm thì tính là **Chiến**; các lựa chọn đến trong 0,7 giây đầu bị bỏ qua (tránh bấm nhầm), và nếu trang không hiển thị (hộp thoại không được xác nhận đã thấy trong 4 giây) thì hộp thoại tự huỷ **không phạt**. Bỏ chạy ở hộp thoại: trả giá rồi đi tiếp như chưa có gì.
- **Chiến:** bạn vào một đấu trường nhỏ **một mình** với kẻ chặn đường (đồng đội không vào được), có đồng hồ 2 phút. Hạ hết kẻ chặn đường là **thắng**: nhận **tu vi và Linh thạch** theo cùng thước phút săn quái ở bậc của bạn: 4 phút với kẻ chặn đường thường, 6 phút với tinh anh, 10 phút với kẻ cầm đầu (thưởng không phụ thuộc bạn chọn gì ở hộp thoại). **Chưa có đồ rơi và sách chiêu** (sẽ có sau khi chốt cân bằng). Bạn xem kết quả 4 giây rồi về **đúng chỗ cũ** và được bảo hộ 5 giây.
- **Bỏ chạy giữa trận** luôn bấm được (kể cả khi bị khống chế) nhưng phải **vận 1 giây** mới thoát, và giá **cao hơn** giá ở hộp thoại (cả Linh thạch lẫn tu vi là 3 phút săn thay vì 2 phút). Nếu cách trả bạn chọn không đủ thì tự chuyển sang cách còn lại, và nếu cả hai đều không đủ thì vẫn thoát được. Bị hạ giữa lúc vận thì tính là thua.
- **Thua là CHẾT THẬT:** bị hạ khi đang đánh trong đấu trường giống như chết ở bản đồ thường: bạn vào **Hoàng Tuyền và mất kiếp** (xem mục Luân hồi bên dưới), không trừ thêm giá. Để việc này công bằng: kẻ chặn đường **không mạnh vượt cảnh giới** của bạn, và **Bỏ chạy luôn là một lựa chọn**.
- **Hết giờ (2 phút), rời phòng, thoát chủ động:** trả giá giữa trận bằng tu vi (không thể né giá bằng cách thoát; vẫn không bao giờ làm rớt cảnh giới). Hết giờ không phải là chết.
- **Rớt mạng:** trò chơi **chờ nối lại 90 giây**, đồng hồ hộp thoại / trận **đóng băng** và kẻ địch bỏ mục tiêu; nối lại kịp thì mọi thứ còn nguyên. Chỉ khi quá hạn mới tính giá. Không ai bị phạt oan vì mạng chập chờn.
- **Đội:** người trong đội gặp chặn đường vẫn đấu **một mình** (đấu trường chỉ nhận đúng một người, đồng đội không vào giúp được).

> **Mẹo:** Hộp thoại có giá ngay trên nút, nên hãy quyết định theo khí huyết và đan còn lại. Nếu khí huyết đầy và bạn quen đánh bậc này thì **Chiến** là cách duy nhất để nhận thưởng; chưa chắc thì **Bỏ chạy** bằng Linh thạch cho khỏi tốn tu vi (thua trận là mất kiếp, nên đừng liều). **Hãy luôn mang theo ít nhất 2 Hồi Huyết Đan** (hộp thoại sẽ **nhắc** bằng một dòng vàng dưới nút Chiến khi túi có ít hơn 2 viên đan hồi huyết, tính cả đan Đại và Thượng; chỉ là lời nhắc, không khoá nút. Hộp thoại chỉ có 10 giây nên dòng nhắc nói thẳng việc nên làm: túi không có đan thì **"nên bỏ chạy"**; gặp kẻ **Cầm đầu** mà túi còn dưới 2 đan thì cũng **"nên bỏ chạy"**; còn 1 đan trước kẻ thường hay tinh anh thì chỉ nhắc mang đủ 2; nếu bạn không trả nổi giá bỏ chạy nào thì dòng chỉ nhắc mang đan, vì khi đó bỏ chạy không làm được) và mặc đồ đúng bậc: đo thử cho thấy chiến với 2 đan gần như không chết, nhưng chiến khi không có đan có thể chết cứ sáu bảy lần một lần. Các con số trong mục này (xác suất, hồi, giá, thưởng) **có thể chỉnh** sau khi cân bằng.

Chi tiết thiết kế: [docs/THIET_KE_CHAN_DUONG.md](THIET_KE_CHAN_DUONG.md).

---

## Luân hồi và Hoàng Tuyền

Đây là cơ chế quan trọng nhất cần hiểu rõ:

> **CHẾT DO YÊU THÚ = MẤT MỘT KIẾP.** Khi nhân vật bị quái giết, chân linh của bạn đầu thai sang kiếp mới. **Chết do quái ở bản đồ thường, hoặc thua trong đấu trường của Gặp chặn đường (xem mục Gặp chặn đường ở trên), đều tính là mất kiếp** — chết trong bí cảnh hay trong quyết đấu **không** tính.

Khi đầu thai:

- **Túi đồ và ví bị trống.** Bạn chỉ giữ những gì mở khóa bởi cây **Tam Sinh Thạch** (giữ trang bị, mang theo Linh thạch, sẵn đan hồi…).
- Bạn mang theo **Duyên** — điểm tích luỹ từ cảnh giới đạt được, thời gian sống và số trùm hạ. Duyên mở khóa các nhánh vĩnh viễn ở Tam Sinh Thạch: tăng tốc tu luyện, mang Linh thạch qua kiếp, sẵn đan hồi cho kiếp mới, giữ trang bị, khắc công pháp.
- Bạn chọn lại **xuất thân** (gia thế thường, kiếm khách, thể tu, linh tu), mỗi loại cho một chỉ số ban đầu khác nhau.
- **Đạo hiệu và giới tính nhân vật không đổi** qua các kiếp (xem [Tạo nhân vật](#tạo-nhân-vật-đạo-hiệu-và-giới-tính-nam--nữ)).

> **Mẹo bảo mạng (rất quan trọng):**
> - **Giữ kết nối.** Rớt mạng bất thường, nhân vật vẫn được giữ lại khoảng **90 giây** để nối lại — đừng hoảng, hãy thử nối lại ngay. Thoát chủ động hoặc ngắt vì spam thì không được giữ.
> - **Dải "Mất kết nối — nhân vật đang được bảo vệ" (chip Mạng chậm):** nếu máy chủ không phản hồi quá **2 giây**, dải này hiện lên, sớm hơn lúc game coi là rớt mạng (8 giây). Từ lúc đó máy chủ không để nhân vật chết vì mạng; có tin về lại thì dải tắt và game báo "Đã kết nối lại.".
> - Đừng lao vào quái mạnh hơn cảnh giới của bạn. Quái càng xa trấn càng mạnh.
> - Luôn mang đan hồi máu; uống trước khi máu xuống nửa.
> - Với trùm, đi đội. Một người thường không hạ nổi.

Chi tiết thiết kế luân hồi: [docs/THIET_KE_LUAN_HOI.md](THIET_KE_LUAN_HOI.md).

---

## PK thách đấu

- Thách đấu là **hai bên đồng ý**: dùng **menu đồng đạo (P)** để thách, đối phương bấm **Y** nhận / **X** từ chối. Lời mời hết hạn sau 20 giây.
- Điều kiện: cùng khu vực, **ngoài khu an toàn**, cả hai đang sống, đứng gần nhau, và không trong bí cảnh.
- Trận đếm ngược 3 giây rồi bắt đầu, tối đa **3 phút**; hết giờ mà không ai thua là **hoà**.
- Trong trận: **không uống đan, không hồi máu, không đả tọa.** Sát thương PK bị giảm mạnh nên trận thường kéo dài — đây là thử thách kỹ năng thuần túy. Bấm **R** để đầu hàng.
- **Chết trong quyết đấu KHÔNG mất kiếp** — bạn hồi lại với 30% máu.

> **Mẹo:** Thách đấu là cách thử trình độ với đồng đạo, không rủi ro mất kiếp. Hãy thách ai đó ngang cấp để công bằng.

Chi tiết thiết kế: [docs/THIET_KE_PK.md](THIET_KE_PK.md).

---

## Tông môn

- **Lập tông:** tốn **1.000 Linh thạch**, đặt tên (2–16 ký tự) và biệt hiệu (2–4 ký tự). Bạn trở thành **Tông chủ**.
- **Chức vụ:** Tông chủ, Trưởng lão, Đệ tử. Tông chủ có thể phong Trưởng lão / Đệ tử và chuyển ngôi.
- **Mời thành viên:** qua menu đồng đạo; lời mời hết hạn 30 giây. Rời rồi gia nhập lại phải chờ 10 phút.
- **Kho đồ chung:** các thành viên góp / rút đồ. Số ô kho mở rộng theo cấp tông (từ 40 ô lên tới 80 ô); Đệ tử rút có hạn mỗi ngày.
- **Cống hiến và cấp tông:** bạn kiếm **cống hiến** bằng ba nguồn: **nhiệm vụ tông môn** hằng ngày, **góp Linh thạch / đồ vào kho** (tối đa 30 cống hiến mỗi ngày từ nguồn này) và **hoàn thành bí cảnh cùng nhóm có ít nhất hai thành viên cùng tông** (20 cống hiến mỗi người, một lần mỗi ngày). **Tối đa 140 cống hiến mỗi ngày mỗi người** (nhiệm vụ 90 + góp 30 + bí cảnh 20). Chỉ kiếm được khi bạn đã vào tông **từ trước hôm nay**. Cống hiến của bạn cũng cộng vào **điểm tông**; điểm tông không bao giờ giảm và quyết định **cấp tông**.
- **Nội vụ (mở tab "Nội vụ" ở bảng Tông môn, phím G):**
  - **Ba nhiệm vụ mỗi ngày** (độ khó 20 / 30 / 40 cống hiến), theo bậc của bạn: hạ quái, nộp nguyên liệu... Mỗi mẫu nhiệm vụ chỉ trả một lần mỗi ngày; hết ngày thì làm mới.
  - **Cửa hàng tông môn** (28 món, hai gian): **Bảo khố** (đan, nguyên liệu, đồ) và **Tàng Kinh Các** (kinh quyển chiêu thức). Mua bằng cống hiến; món mở dần theo cấp tông (nhóm "Mở ở cấp tông N" gập lại ở những cấp bạn chưa tới); mỗi món có **hạn mức mua mỗi ngày**; kinh quyển đã học thì khoá. Cống hiến mua hàng bị trừ nhưng **không làm tông hạ cấp**.
  - Ảnh chụp bảng luôn là số của máy chủ; thấy lệch thì mở lại bảng.
- **Cấp tông** có 5 bậc theo điểm tông: **Sơ Lập** (0), **Tiểu Thành** (1.000), **Trung Hưng** (4.000), **Hưng Vượng** (12.000), **Đỉnh Thịnh** (30.000); lên cấp thì thêm chỗ thành viên, thêm ô kho và mở thêm hàng ở cửa hàng. **Buff cho mọi thành viên đang trực tuyến**: tu vi +2% / +3% / +4% / +5% (cấp 2-5), cơ hội rơi đồ +3% / +5% / +5% (cấp 3-5), hồi phục ngoài đả tọa +10% / +15% (cấp 4-5). Tông 3 người làm đủ trần mỗi ngày lên cấp 5 trong khoảng 10 tuần; làm chỉ nhiệm vụ thì khoảng 16 tuần.
- **Gõ số lượng trực tiếp:** khi góp / rút đồ ở kho tông, góp / rút Linh thạch ở quỹ, đổi nhiều món ở cửa hàng tông (nút **Nhiều…** cạnh **Đổi**), mua / bán ở cửa hàng NPC (mỗi thẻ **Mua** / **Bán** có ô riêng) và vứt đồ ở túi (ô có từ 2 cái), bạn có một **ô nhập số** (điện thoại hiện bàn phím số) cùng nút **− / +**, **×10 / ×100** (nhân số đang có), **Tối đa** và giữ nút để tăng nhanh dần. Gõ quá giới hạn thì ô tự kẹp về mức tối đa và báo rõ; chỉ nhận số nguyên dương viết liền hoặc có dấu nghìn đúng kiểu (`1.000`), gõ `2.5` là sai chứ không bị đoán thành số khác. **Enter** xác nhận, **Esc** huỷ; đang gõ trong ô thì phím không điều khiển nhân vật. Ở cửa hàng NPC, **Mua** kẹp theo số Linh thạch bạn có (không đủ cả một cái thì nút mờ kèm "Thiếu N") và **Bán** kẹp theo số đang có, tối đa **99 mỗi lần** (ngăn xếp lớn hơn thì bán từng đợt); đồ quý vẫn có hộp xác nhận nêu đúng số lượng.
- **Rời tông thì MẤT cống hiến** của bạn (hộp xác nhận hiện đúng số sẽ mất). Cống hiến gắn với **linh hồn**: qua đầu thai vẫn còn, nhưng nhảy sang tông khác để lấy lại trần ngày là không được.

> **Mẹo:** Tham gia tông môn mang lại buff vĩnh viễn cho mọi hoạt động cày cuốc. Góp đồ vào kho chung để cả tông mạnh lên — đó cũng là cách tích cống hiến của riêng bạn.

Chi tiết thiết kế: [docs/THIET_KE_TONG_MON.md](THIET_KE_TONG_MON.md).

Chat trong tông môn: gõ **`/s`** rồi nội dung. Chat đội: gõ **`/p`** rồi nội dung (đi theo đội, kể cả khi thành viên sang bản đồ khác). Chat thường (không tiền tố) gửi cho cả server.

---

## Xã hội: xếp hạng, thành tựu, trùm thế giới

Bấm nút **Xã hội** trên HUD (điện thoại: trong menu ☰) hoặc phím **Shift + G** để mở bảng ba tab; **Esc** đóng.

- **Xếp hạng:** bốn bảng **Tu vi**, **Linh hồn**, **Tông môn**, **Thách đấu**. Dòng của bạn được tô sáng; nếu bạn ngoài top, dòng của bạn hiện ở cuối kèm số liệu. Không có hạng thì bảng nói lý do (tài khoản thử nghiệm, chưa đủ số trận thách đấu, chưa thuộc tông môn nào...). Bảng làm mới định kỳ nên con số có thể chậm vài phút; ô "tuổi bản chụp" cho biết số liệu cũ đến đâu.
- **Thành tựu:** sổ theo nhóm (luân hồi, trùm, bản đồ...) với thanh tiến độ và phần thưởng bằng chữ. Hoàn thành thành tựu có thể mở **danh hiệu**: chọn **đeo** hoặc **gỡ** ở đầu tab; danh hiệu hiện cạnh tên trên đầu nhân vật và trong chat. Thành tựu mới có dấu **Mới** và một chấm nhỏ trên nút Xã hội cho tới khi bạn mở tab. Thành tựu và danh hiệu thuộc về **linh hồn** nên giữ nguyên qua các kiếp.
- **Sự kiện:** lịch **trùm thế giới** (giờ Việt Nam). Trước giờ trùm xuất hiện có báo trước; khi trùm đang ở bản đồ đích, đầu màn hình hiện **banner** đếm ngược, máu trùm, phần đóng góp của bạn và danh sách người đóng góp nhiều nhất (bấm để mở / thu gọn). Cần đóng góp đủ ngưỡng mới nhận thưởng; banner cho biết bạn đã đủ điều kiện chưa. Hết sự kiện, banner đổi thành kết quả ít giây.

Nếu bảng Xã hội gặp lỗi ở máy bạn, thêm `?social=0` vào cuối địa chỉ trang để tắt tạm (nút, phím tắt, banner và danh hiệu cùng ẩn) rồi báo cho nhóm.

## Ba lựa chọn cuối: cánh cửa trời

> **Chỉ có khi bạn đã đi tới cuối chương 10** (Độ Kiếp, Thiên Môn Hạ; chương này có trong bản chạy thật từ v0.6.0). Nếu bạn chưa thấy nút **Cánh cửa** ở HUD thì đó là lẽ thường, không phải lỗi: nút chỉ hiện khi bạn đã trả nhiệm vụ cuối chương 10 ở kiếp hiện tại và chưa chọn (xem "Khi nào chọn được" bên dưới).

Cuối chương 10, lời sấm của cánh cửa trời hỏi người đời sau: **phong tiếp, mở ra, hay đứng nhìn kẻ khác chọn**. Đây là một lựa chọn **của riêng bạn**: nó **không khoá nội dung nào** và **không đổi thế giới chung** (người khác không thấy bản đồ hay quái đổi vì bạn chọn).

### Khi nào chọn được

Bạn chọn được khi đã **TRẢ nhiệm vụ cuối chương 10, "Dưới chân cửa"**, ở **kiếp hiện tại**:

1. Sau nhiệm vụ chính **"Tầm Thiên Hội ra mặt"** (Ninh Tam Sinh), nhận **"Dưới chân cửa"** ở **Lão Đò** (người chở đò Bến Cuối, bản đồ Thiên Môn Hạ). Nhiệm vụ này cần cảnh giới **Độ Kiếp Hậu kỳ**.
2. Hạ **Tàn Bằng Lão Tổ** rồi **Tàn hồn Yêu Hoàng** dưới chân cửa trời (nên đi đội 3-4 người), rồi quay lại nói chuyện với Lão Đò.
3. **Trả** nhiệm vụ cho Lão Đò (xem [Nhận, làm, rồi quay về TRẢ](#nhận-làm-rồi-quay-về-trả)).

Ngay khi trả xong, nút **Cánh cửa** hiện trên HUD (điện thoại: trong menu ☰) và hộp **Cánh cửa trời** tự mở **một lần**. Nếu lúc đó bạn đang đọc hộp thoại với NPC, đang ở màn Hoàng Tuyền hoặc đang có hộp chặn đường thì hộp chờ tới khi không còn gì che mới mở.

### Hộp chọn

Hộp có ba nút, mỗi nút kèm một câu tả:

| Nút | Câu tả |
| --- | --- |
| **Phong tiếp** | Giữ cánh cửa trời đóng như Ngũ Tổ đã làm: hồn vẫn quay vòng, nhưng Nhân giới còn nguyên linh khí. |
| **Mở ra** | Đứng về phía Tầm Thiên Hội: cửa mở thì hồn lên được, không phải quay vòng nữa, và linh khí Nhân giới chảy theo. |
| **Đứng nhìn** | Không chọn thay ai: để kẻ khác chọn, và chấp nhận cánh cửa ra sao thì ra vậy. |

- **Đóng hộp mà không chọn thì KHÔNG ghi gì.** Bấm **✕**, **Để sau (chưa chọn gì)** hoặc phím **Esc**. "Đứng nhìn" là một lựa chọn thật, còn đóng hộp chỉ là chưa chọn.
- Hộp **chỉ tự mở một lần mỗi lần mở trang**. Muốn mở lại, bấm nút **Cánh cửa** trên HUD: nút còn đó chừng nào bạn còn được chọn.
- Chọn xong, game báo "Lựa chọn của ngươi đã được ghi lại.", hộp đóng và nút **Cánh cửa** biến mất.

### Mỗi kiếp chọn một lần

- **Mỗi kiếp chỉ chọn được MỘT lần.** Bấm chọn lần nữa trong cùng kiếp sẽ bị từ chối ("Kiếp này ngươi đã chọn rồi; hẹn kiếp sau."). Đang ở Hoàng Tuyền cũng chưa chọn được.
- Lựa chọn được **lưu vào chân linh**, nên **qua kiếp vẫn còn**: NPC vẫn nhớ, danh hiệu vẫn giữ. Chết do quái (mất kiếp) **không làm mất** lựa chọn.
- **Đổi ý ở kiếp sau:** sau đầu thai, sổ nhiệm vụ làm lại từ đầu, nên muốn chọn lại bạn phải đi lại tới lúc trả "Dưới chân cửa" ở kiếp mới. Khi đó chọn khác (hoặc chọn lại như cũ) sẽ **ghi đè** lựa chọn hiện tại.

### Phần thưởng

Mỗi lựa chọn cho **một danh hiệu (qua một thành tựu)** và **một Ấn kỷ niệm**:

| Lựa chọn | Thành tựu | Danh hiệu | Ấn kỷ niệm |
| --- | --- | --- | --- |
| **Phong tiếp** | Người Giữ Cửa | Phong Thiên | **Ấn Phong Tiếp** (ấn đá xám khắc ổ khoá còn khép) |
| **Mở ra** | Người Mở Cửa | Khai Thiên | **Ấn Mở Ra** (ấn đồng ám vàng khắc cánh cửa hé một khe sáng) |
| **Đứng nhìn** | Người Đứng Nhìn | Quan Thiên | **Ấn Đứng Nhìn** (ấn đá dựng ba bậc, trên cùng một ngọn đèn nhỏ) |

- **Danh hiệu** mở trong tab **Thành tựu** của bảng Xã hội (nhóm luân hồi), đeo như danh hiệu khác. Thành tựu này **chỉ cho danh hiệu**, không cộng Duyên. Danh hiệu **giữ mãi**: đổi ý ở kiếp sau thì mở thêm danh hiệu mới, không mất cái cũ.
- **Ấn kỷ niệm** là vật phẩm cốt truyện để lưu niệm: **không có sức mạnh**, không bán, không rèn, không rơi từ quái (xếp chồng 1). Bạn nhận **MỘT Ấn cho mỗi lựa chọn, ở LẦN ĐẦU bạn chọn lựa chọn đó**: đổi ý sang lựa chọn khác ở kiếp sau thì nhận Ấn của lựa chọn **mới**, còn chọn lại đúng lựa chọn cũ thì **không nhận lại**. Túi đầy thì Ấn **rơi dưới chân bạn** và chỉ bạn nhặt được trước. Ấn nằm trong túi nên theo **luật túi đồ khi đầu thai** (túi trống, xem [Luân hồi và Hoàng Tuyền](#luân-hồi-và-hoàng-tuyền)); danh hiệu và việc "đã nhận Ấn" thì còn.

### NPC nói khác theo lựa chọn

Bốn NPC ở Bến Cuối (Thiên Môn Hạ) **nhớ lựa chọn hiện tại của bạn**: **Lão Đò**, **Ninh Tam Sinh**, **Phong chủ** (lãnh tụ Tầm Thiên Hội) và **Người đếm năm**. Mỗi người có một câu riêng cho từng lựa chọn, hiện ở **dòng đầu** của hộp thoại thường khi bạn nói chuyện. Chưa chọn thì không có câu này. Các NPC khác chưa phản ứng theo lựa chọn.

Chi tiết thiết kế: [docs/THIET_KE_LUA_CHON_CUOI.md](THIET_KE_LUA_CHON_CUOI.md).

---

## Đợt 5: kỳ ngộ, thế cục, động phủ, linh thú, trận pháp

> **Năm tính năng này CHỈ có khi máy chủ bật.** Mỗi tính năng có một cờ riêng của quản trị (`KY_NGO`, `THE_CUC`, `DONG_PHU`, `LINH_THU`, `TRAN_PHAP`), mặc định **TẮT**; nếu bạn không thấy chúng thì đó là vì máy chủ chưa bật, không phải lỗi. Đây là nội dung mới đang mở dần, nên một số chi tiết (đặc biệt là **nguồn lấy vật phẩm**) có thể được chỉnh sau.

### Kỳ ngộ dọc đường

- **Là gì:** khi ở ngoài vùng hoang, thỉnh thoảng máy chủ cho bạn gặp một sự kiện nhỏ — một nhân vật, một tình huống — hỏi bạn chọn cách ứng xử.
- **Khi nào gặp:** **ở ngoài hoang** (không trong trấn / khu an toàn) và **rảnh** (không đang đánh, trong bí cảnh, thách đấu, bị chặn đường…) — **không cần đang đi bộ**. Cứ mỗi **30 phút THỜI GIAN CHƠI** (không phải thời gian thật — **đăng nhập lại không rút ngắn** hồi) máy chủ xét; **nếu đến hạn mà bạn đang bận thì xét lại sau 30 giây**; gặp rồi thì chờ thêm 30 phút mới gặp lại, và mỗi sự kiện còn có hồi riêng (60–120 phút thời gian chơi).
- **Hộp kỳ ngộ:** hiện trong **60 giây**, **không khoá** bạn — vẫn di chuyển và đánh được; hết giờ, bị đánh, hoặc chết thì hộp đóng. Bấm một lựa chọn, hoặc **Để sau** để bỏ.
- **Lựa chọn:** có loại cho thẳng **tu vi / Linh thạch / vật phẩm**; có loại mở một **trận đánh một-một** với một con quái riêng sinh ra cạnh bạn (chỉ bạn đánh được nó, nó chỉ nhắm bạn). Trận có đồng hồ **2 phút**: **thắng** thì nhận phần thưởng đầy đủ của lựa chọn; **thua / bỏ chạy / hết giờ** thì nhận **kết cục thua** của lựa chọn (thường ít hoặc không thưởng) — **máu và đồ giữ nguyên, KHÔNG mất gì, KHÔNG mất kiếp**. Chỉ khi đang đánh mà **sắp chết**, đòn chí tử sẽ **giữ bạn ở 30% máu + hộ thể ngắn** rồi mới kết thúc trận.
- **Thương thế:** vài kết cục xấu làm bạn **suy yếu** tối đa 10 phút chơi: sát thương gây lên quái giảm **20%** (thách đấu không bị giảm). Thoát game không làm thời gian này trôi; sang kiếp mới thì hết.
- **Giới hạn thưởng:** mỗi sự kiện tối đa **+2% thanh tu vi**, **20 Linh thạch**; tổng Linh thạch từ kỳ ngộ **100 mỗi ngày** (ngày tính theo giờ Việt Nam).
- Chỉ có khi cờ `KY_NGO` bật. **Đoạt xá** là một biến thể dùng chung khung này, chỉ xuất hiện khi cờ `DOAT_XA` bật (độc lập với kỳ ngộ — hai cờ bật riêng rẽ).

### Thế cục và quầy lễ

- **Là gì:** sự kiện quy mô toàn server, được báo cho mọi người khi tới gần, diễn ra trên một bản đồ cố định.
- **Năm thế cục đầu:** **Huyết nguyệt** (Hắc Phong Cốc, 30 phút), **Thú triều** (Lạc Hà, 25 phút), **Bảo vật xuất thế** (Âm Sương Trạch, 20 phút), **Lễ Tế Quan** (Uy Vân Kinh, 20 phút), **Hội Rước Thần** (Lạc Hà, 20 phút).
- **Báo:** chat hệ thống báo "Thế cục sắp tới", rồi "bắt đầu!", và "đã tan" khi kết thúc.
- **Hiệu ứng Huyết nguyệt:** trong bản đồ của sự kiện, quái **không phải trùm** đánh **đau hơn** và **rơi đồ nhiều hơn**; trùm giữ nguyên.
- **Thú triều / Bảo vật xuất thế:** sinh thêm quái / bảo vật trong thời gian diễn ra.
- **Lễ hội** (Lễ Tế Quan, Hội Rước Thần): mở một **quầy tạm** ở một NPC có sẵn; mỗi người mua mỗi món có **hạn mức mỗi lượt lễ** — hết lượt (khi thế cục bắt đầu lại, quầy mở mới) thì hạn mức được cấp lại.
- Chỉ có khi cờ `THE_CUC` bật.

### Động phủ

- **Là gì:** một khu vườn riêng để trồng linh dược.
- **Mở:** đạt **Trúc Cơ**, đứng trong **trấn**, trả **5.000 Linh thạch** (một lần). Có **4 luống**.
- **Trồng:** chọn hạt cho một luống trống, trả giá hạt (**5 / 15 / 40 / 80 Linh thạch** theo loại), rồi chờ **giờ THẬT** (2 / 4 / 8 / 12 giờ) cho chín, bấm **Thu**.
- **Bốn linh dược:** nấm chi đỏ, sâm, lan băng, cúc vàng — **không bán được cho NPC** (giá bán 0), **không quái nào rơi**; mỗi loại là nguyên liệu của một công thức luyện **đan hồi** ở Lò Đan.
- **Giới hạn:** tối đa **8 luống thu mỗi ngày**.
- Nút **Động phủ** ở menu HUD. Chỉ có khi cờ `DONG_PHU` bật.

### Linh thú

- **Là gì:** một vật nuôi đồng hành.
- **Sáu loài:** ấp **trứng** theo **giờ thật** (**6–20 giờ**); **trứng nở xong phải bấm đón** mới nhận thú.
- **Nuôi:** **cho ăn** **sâm** hoặc **nấm chi đỏ** (tùy loài — hai thứ này **trồng ở Động phủ**, nên **cần có Động phủ** mới nuôi lớn được) để lớn (tối đa **cấp 3**; mỗi ngày cho ăn **2 lần** tổng cho mọi con, nên lên cấp 3 mất ít nhất 9 ngày), rồi chọn **một con đi theo**. Cờ **`LINH_THU`** (linh thú) và **`DONG_PHU`** (Động phủ) **bật độc lập**: **`LINH_THU` bật mà `DONG_PHU` tắt** vẫn **ấp trứng, đón con cấp 1** cho đi theo, nhưng **chưa có thức ăn nên không nuôi lớn** được lên cấp 2–3.
- **Tác dụng:** chỉ **giúp nhặt đồ** hoặc một **buff nhỏ** (tối đa **3%** ở cấp tối đa) cho tu vi / hồi phục / rơi đồ; **không đụng sát thương**, **không tính** trong thách đấu / chặn đường / PK.
- **Lấy trứng:** **Bạch Linh Hồ** (rẻ nhất) **mua ở quầy Dược sư** (trấn Lạc Hà) hay **quầy Lái buôn** (Hắc Phong Cốc), giá **300 Linh thạch**, hoặc **rơi rất hiếm** (~0,15%) từ **Linh Thố**; **Kim Mao Thử** chỉ **rơi hiếm** (~0,1%) từ **Hôi Lang**; **Ngân Nguyệt Ấu Lang** **mua ở quầy Lái buôn** (Hắc Phong Cốc), giá **2.000 Linh thạch**, hoặc **rơi hiếm** (~0,08%) từ **Hôi Lang**; **Bạch Văn Ấu Hổ** **rơi hiếm** (~0,1%) từ **Hắc Hổ** (Trúc Cơ); **Thanh Ngọc Linh Xà** **rơi hiếm** (~0,5%) từ **Xích Mãng** (trùm Trúc Cơ). **Năm trứng LT-01..05 đều bán được** cho NPC thu mua (từ **75** đến **3.750** Linh thạch theo loài); **Bạch Hạc Linh** **chưa có nguồn** — chỉ kỳ ngộ / sự kiện (chưa làm), nên **không bán được**.
- Nút **Linh thú** ở menu HUD. Chỉ có khi cờ `LINH_THU` bật.

### Trận pháp

- **Là gì:** đặt một trận bàn ngoài trời để tăng phúc cho nhóm.
- **Ba trận:** **Tụ Linh Trận** (+5% tu vi), **Hộ Trận** (giảm tối đa 10% sát thương từ quái), **Khốn Trận** (làm chậm quái tối đa 30%); bán kính vùng tròn 88 px, hết hạn sau **10 phút**. Chỉ **Khốn Trận** là **không làm chậm được trùm**; **Hộ Trận** (giảm sát thương) và **Tụ Linh** (cộng tu vi) vẫn tác dụng với trùm.
- **Trận bàn:** **chế ở Bàn phù** (cần nguyên liệu + Linh thạch); **không rơi từ quái, không bán được**.
- **Đặt:** mở **túi**, chọn một **trận bàn**, bấm **Đặt trận** — mỗi người chỉ giữ **một trận** (đặt trận mới thì trận cũ **mất, kèm trận bàn đã tiêu**); trận **biến khi máy chủ khởi động lại hoặc phòng đóng**. Trận hiện thành **hình vẽ trên mặt đất**, mỗi loại một hình; còn khoảng **8 giây** thì nhấp nháy báo sắp hết hạn. **Không đặt** trong trấn, bí cảnh / đấu trường / tháp, quá gần cổng dịch chuyển, khi đang thách đấu hoặc bị chặn đường.
- **Ai hưởng:** **Tụ Linh Trận** (+tu vi) và **Hộ Trận** (giảm sát thương) chỉ tác dụng cho **chủ trận, đồng đội và đồng môn**; **Khốn Trận** (giảm tốc) thì **làm chậm mọi quái thường trong vùng** cho tất cả ai đứng gần.
- Chỉ có khi cờ `TRAN_PHAP` bật.

> **Mẹo:** Năm tính năng này đều do quản trị máy chủ bật/tắt riêng. Thấy thiếu không phải lỗi client — hãy hỏi quản trị xem cờ nào đang bật trước khi tưởng game hỏng.

Chi tiết thiết kế: [docs/THIET_KE_DOT_5.md](THIET_KE_DOT_5.md).

## Phụ lục: quái theo bậc và bản đồ

> **Sổ tay quái và bảng rơi đồ:** đầy đủ mọi quái (bậc, máu, công, tu vi, Linh thạch rơi, xuất hiện ở bản đồ nào), bảng "vật phẩm rơi từ quái nào" và nơi rơi của từng sách chiêu: xem [`docs/SO_TAY_QUAI_VA_ROI.md`](SO_TAY_QUAI_VA_ROI.md).

### Quái tiêu biểu theo vùng (sắp theo độ mạnh tăng dần)

| Quái | Vùng | Đặc điểm |
| --- | --- | --- |
| Linh Thố | Vân Mộng Sơn (gần trấn) | Không hung, tập sự |
| Hôi Lang | Cỏ cao ngoài trấn | Lao tới, đi bầy |
| Hắc Hổ | Rừng xa | Đòn nặng, chảy máu nhẹ |
| Xích Mãng (trùm) | Hang sâu Vân Mộng | Trùm Trúc Cơ, nên đi đội |
| Sương Hồ | Đầm Âm Sương | Đứng xa bắn đạn băng |
| Thạch Quy | Đầm Âm Sương | Máu dày, chậm |
| Độc Thiềm | Đầm Âm Sương (sâu) | Nhổ đạn độc |
| Hắc Giao (trùm) | Hang sâu đầm | Trùm Kim Đan, đội 3–4 người |
| Hàn Lang | Băng nguyên Hàn Vân | Lao thẳng |
| Phong Nha | Băng nguyên Hàn Vân | Bắn đạn kim từ xa |
| Cốt Tượng | Băng nguyên Hàn Vân | Máu rất dày, đập đất |
| Độc Tước | Băng nguyên Hàn Vân (sâu) | Đạn độc, công cao máu mỏng |
| Thiên Hàn Vương (trùm) | Đỉnh băng | Trùm Nguyên Anh, đội 3–4 người |
| Dã Lang | Thảo nguyên Lang Hoang | Lao thẳng, đi bầy |
| Hắc Phong Lang | Thảo nguyên Lang Hoang | Phóng đao gió từ xa |
| Huyết Nguyệt Lang | Thảo nguyên Lang Hoang | Lao nhanh, trán có vệt trăng đỏ |
| Xích Diễm Lang | Thảo nguyên Lang Hoang (sâu) | Đòn nặng, công cao |
| Thương Nguyệt Lang | Thảo nguyên Lang Hoang (sâu) | Máu rất dày, chậm, đập đất |
| Ngân Nguyệt Lang | Thảo nguyên Lang Hoang (sâu nhất) | Đòn nặng, công cao nhất bãi |
| Ngạ Quỷ | Huyết Trận Uy Vân | Lao nhanh, đi đàn, máu thấp |
| Luyện Huyết Đệ Tử | Huyết Trận Uy Vân | Cận chiến, gồng rồi lao |
| Huyết Ảnh | Huyết Trận Uy Vân (sâu) | Phóng đạn từ xa |
| Cương Thi | Huyết Trận Uy Vân (sâu) | Máu rất dày, chậm |
| Huyết Mị | Huyết Trận Uy Vân (sâu) | Nhổ đạn độc, công cao |
| Huyết Sát Chân Truyền | Huyết Trận Uy Vân (sâu nhất) | Nhổ đạn độc, công cao nhất bãi |
| Lang Vương (trùm nhỏ) | Thảo nguyên Lang Hoang (sâu) | Trùm nhỏ Hóa Thần, đội 2–4 người |
| Thiên Lang Vương (trùm) | Sâu nhất Lang Hoang | Trùm Hóa Thần, đội 3–4 người |
| Huyết Hải Lão Ma (trùm nhỏ) | Huyết Trận Uy Vân (sâu) | Trùm nhỏ Hóa Thần, đội 2–4 người |
| Huyết Ma Hộ Pháp (trùm) | Sâu nhất Uy Vân Kinh | Trùm Hóa Thần, đội 3–4 người |
| Hàn Giao Ấu | Triều Khư | Lao thẳng, nhanh, máu thấp |
| Nịch Hồn | Triều Khư | Hồn nước, lao rất nhanh, máu thấp |
| Thủy Thi | Triều Khư (sâu) | Máu rất dày, chậm, công thấp |
| Hải U Linh | Triều Khư (sâu) | Bắn đạn hồn từ xa, công cao máu mỏng |
| Huyền Băng Giao | Triều Khư (sâu) | Giao băng, lao thẳng, đòn nặng |
| Hàn Giao Hộ Vệ | Triều Khư (sâu nhất) | Máu rất dày, chậm, công thấp |
| Sa Hạt | U Hồn Điện | Bọ cạp cát, gồng rồi lao |
| Mê Hạt Vệ | U Hồn Điện | Gồng lao, máu khá dày |
| Thiết Giáp Hạt | U Hồn Điện (sâu) | Máu rất dày, chậm, công thấp |
| Huyết Vĩ Hạt | U Hồn Điện (sâu) | Gồng lao, đòn nặng |
| Cửu Tiết Hạt | U Hồn Điện (sâu) | Máu rất dày, chậm, đập đất vòng rộng (gồng kịp tránh) |
| Thiên Độc Hạt | U Hồn Điện (sâu nhất) | Gồng lao, đòn nặng, công cao nhất bãi |
| Trầm Uyên Lão Giao (trùm nhỏ) | Triều Khư (sâu) | Trùm nhỏ Luyện Hư, đội 2–4 người |
| Long Huyết Giao Vương (trùm nhỏ) | Triều Khư (sâu) | Trùm nhỏ Luyện Hư, biết hồi máu, đội 2–4 người |
| Giao Hoàng (trùm) | Sâu nhất Triều Khư | Trùm Luyện Hư, đội 3–4 người |
| Tử Sa Hạt Vương (trùm nhỏ) | U Hồn Điện (sâu) | Trùm nhỏ Hợp Thể, đội 2–4 người |
| Hạt Hoàng Thủ Lăng (trùm) | Sâu nhất U Hồn Điện | Trùm Hợp Thể, đội 3–4 người |
| Âm Binh | Kiếm Trạch | Lính hồn, lao thẳng, nhanh, máu thấp |
| Cổ Chiến Khôi Binh | Kiếm Trạch | Khôi lỗi cổ chiến trường, gồng rồi lao |
| Kiếm Linh | Kiếm Trạch | Bắn kiếm khí từ xa, công cao máu mỏng |
| Thiết Giáp Âm Binh | Kiếm Trạch (sâu) | Máu rất dày, chậm, công thấp |
| Âm Tướng | Kiếm Trạch (sâu) | Tướng hồn lao thẳng, đòn nặng |
| Cổ Chiến Khôi Lỗi | Kiếm Trạch (sâu nhất) | Máu rất dày, chậm, đập đất vòng rộng (gồng kịp tránh) |
| Cổ Chiến Khôi Tướng (trùm nhỏ) | Kiếm Trạch (sâu) | Trùm nhỏ Đại Thừa, đội 2–4 người |
| Đoạn Thiên Chiến Hồn (trùm nhỏ) | Kiếm Trạch (sâu) | Trùm nhỏ Đại Thừa, cuồng bạo khi còn nửa máu, đội 2–4 người |
| Vạn Kiếm Oán Hồn (trùm nhỏ) | Kiếm Trạch (sâu) | Trùm nhỏ Đại Thừa, sóng kiếm và vành khuyên, hai giai đoạn, đội 2–4 người |
| Ngũ Tổ Tàn Trận (trùm) | Sâu nhất Kiếm Trạch | Trùm Đại Thừa, ba giai đoạn, đội 3–4 người |
| Tàn Ảnh Âm Binh | Thiên Môn Hạ | Bóng lính chết trận, gồng rồi lao, chậm hơn Âm Binh |
| Tàn Ảnh Giao | Thiên Môn Hạ | Bóng Giao tộc, gồng rồi lao |
| Tàn Ảnh Lang | Thiên Môn Hạ (sâu) | Bóng sói, đứng xa bắn đạn |
| Hào Quang Linh | Thiên Môn Hạ (sâu) | Linh thể sáng, bắn đạn sáng chậm báo trước dài |
| Xích Ảnh Thủ | Thiên Môn Hạ (sâu) | Máu rất dày, chậm, công thấp |
| Tàn Ảnh Hạt | Thiên Môn Hạ (sâu nhất) | Bóng Hạt tộc, gồng lâu rồi lao, đòn nặng nhất bãi |
| Tàn Bằng Lão Tổ (trùm nhỏ) | Thiên Môn Hạ (sâu) | Trùm nhỏ Độ Kiếp, biết hồi máu, đội 2–4 người |
| Hổ Hoàng Tàn Hồn (trùm lớn) | Thiên Môn Hạ (sâu) | Trùm Độ Kiếp, vũng lửa, biết hồi máu, cuồng bạo khi gần hết máu, đội 3–4 người |
| Tàn hồn Yêu Hoàng (trùm) | Sâu nhất Thiên Môn Hạ | Trùm Độ Kiếp, ba giai đoạn, biết hồi máu, đội 3–4 người |
| Ngân Hồ | Hồ Lâm Hải (rìa) | Cáo bạc Trúc Cơ, gồng ngắn rồi lao, hay đi đôi |
| Nhị Vĩ Linh Hồ | Hồ Lâm Hải (rìa) | Hồ trắng hai đuôi Trúc Cơ, khó chọc, nhanh, gồng lao hơi lâu |
| Hồng Diệp Hồ | Hồ Lâm Hải (giữa) | Cáo lông đỏ, đòn nặng, máu dày hơn các hồ ngoài rìa |
| Huyễn Hồ | Hồ Lâm Hải (giữa, sâu) | Kim Đan, đứng xa bắn ảnh mị, chạy nhanh |
| Ngũ Vĩ Yêu Hồ | Hồ Lâm Hải (sâu) | Kim Đan, đòn nặng, máu dày |
| Cửu Vĩ Thiên Hồ | Hồ Lâm Hải (sâu nhất) | Kim Đan, đòn nặng nhất bãi, chín đuôi |
| Ngọc Diện Hồ Cơ (trùm nhỏ) | Hồ Lâm Hải (sâu) | Trùm nhỏ Kim Đan, vành khuyên + nón choáng + dịch chớp, đội 3–4 người |
| Vạn Tướng Hồ Vương (trùm) | Sâu nhất Hồ Lâm Hải | Trùm Kim Đan, ba giai đoạn, gọi Ngân Hồ, biết hồi máu, đội 3–4 người |
| Thanh Lân Mãng | Ma Xà Hoang (rìa) | Rắn xanh Kim Đan, gồng ngắn rồi lao quấn, hay đi đôi |
| Miếu Xà | Ma Xà Hoang (quanh xà miếu) | Rắn thần làng Kim Đan, đòn nặng, thân to bằng cột đình |
| Thanh Lân Xà | Ma Xà Hoang (đầm nước) | Kim Đan, đứng xa bắn làn sương lạnh |
| Bích Lân Xà | Ma Xà Hoang (giữa) | Kim Đan, đòn nặng, cuộn trên xà miếu bỏ hoang |
| Ma Xà Thủ | Ma Xà Hoang (giữa, sâu) | Kim Đan, vảy đen bóng, đòn nặng, máu dày |
| Kim Lân Mãng | Ma Xà Hoang (sâu) | Kim Đan, mãng xà vảy vàng, đòn nặng nhất bãi |
| Huyền Lân Xà Quân (trùm nhỏ) | Ma Xà Hoang (sâu) | Trùm nhỏ Kim Đan, quấn siết + phun độc bủa vũng + giáp hương hỏa, đội 3–4 người |
| Bách Miếu Xà Vương (trùm) | Sâu nhất Ma Xà Hoang | Trùm Kim Đan, ba giai đoạn, gọi Thanh Lân Mãng khi lột xác, cuồng nộ khi gần hết máu, đội 3–4 người |
| Hùng Ấu | U Hùng Lĩnh (rìa) | Gấu con Nguyên Anh, gồng ngắn rồi lao |
| Hắc Hùng | U Hùng Lĩnh (rìa) | Gấu đen, lao vào người |
| Thiết Bì Hùng | U Hùng Lĩnh (giữa) | Gấu da sắt, máu rất dày |
| Bàn Sơn Hùng | U Hùng Lĩnh (giữa) | Gấu lớn, chậm và trâu |
| U Lĩnh Hùng (tinh anh) | U Hùng Lĩnh (sâu) | Gấu tinh anh hệ Băng, lao rất xa, nên chuẩn bị đan |
| Kim Bối Hùng | U Hùng Lĩnh (sâu) | Gấu lưng vàng, máu dày |
| Thái Nhạc Hùng | U Hùng Lĩnh (sâu nhất) | Gấu to như ngọn đồi, hệ Băng, máu dày nhất vùng |
| U Hùng Vương (trùm) | U Hùng Lĩnh (sâu nhất) | Trùm Hùng tộc Nguyên Anh, đội đi cùng |
| Hổ Ấu | Liệt Hổ Hoang (rìa) | Hổ con Hóa Thần, gồng ngắn rồi lao |
| Bạch Văn Thiếu Hổ | Liệt Hổ Hoang (rìa) | Hổ trắng choai Hóa Thần, rình rồi lao |
| Ban Văn Hổ | Liệt Hổ Hoang (cỏ sắc) | Hóa Thần, lao thẳng |
| Kim Trảo Hổ | Liệt Hổ Hoang (giữa) | Hóa Thần, đòn nặng |
| Bạch Văn Mãnh Hổ | Liệt Hổ Hoang (sâu) | Hóa Thần, đòn nặng, máu dày |
| Liệt Hổ Tướng (tinh anh) | Liệt Hổ Hoang (sâu) | Tướng hổ Hóa Thần, gồng rồi lao |
| Bạch Ngạch Hổ | Liệt Hổ Hoang (sâu nhất) | Hóa Thần, đòn nặng nhất bầy |
| Bạch Sát Hổ Vương (trùm) | Liệt Hổ Hoang (sâu nhất) | Trùm Hóa Thần hệ kim, cần đội 3-4 người |
| Dã Viên | Linh Viên Sơn (rìa) | Vượn hoang Hóa Thần, gồng ngắn rồi lao |
| Bạch Viên | Linh Viên Sơn (rìa) | Vượn trắng Hóa Thần, gồng rồi lao |
| Linh Viên | Linh Viên Sơn (rừng) | Hóa Thần, bắn đạn |
| Thông Tý Viên | Linh Viên Sơn (giữa) | Vượn tay dài Hóa Thần, bắn đạn |
| Kim Cương Viên (tinh anh) | Linh Viên Sơn (sâu) | Vượn thân đồng Hóa Thần, đòn nặng |
| Thính Kinh Bạch Viên | Linh Viên Sơn (sâu) | Hóa Thần, bắn đạn |
| Bạch Mi Viên Tôn | Linh Viên Sơn (sâu nhất) | Hóa Thần, đòn nặng, máu dày nhất bầy |
| Đại Thánh Viên (trùm nhỏ) | Linh Viên Sơn (sâu) | Trùm Hóa Thần, không gọi quái, cuồng nộ khi máu thấp, đội 3–4 người |
| Thính Pháp Viên Vương (trùm) | Sâu nhất Linh Viên Sơn | Trùm Hóa Thần, gọi Thính Kinh Bạch Viên từ nửa máu, hồi máu cắt được, cuồng nộ khi gần hết máu, đội 3–4 người |

### Bản đồ

| Bản đồ | Kích thước | Điểm mốc |
| --- | --- | --- |
| Lạc Hà Trấn | 160 × 160 | Trấn an toàn ở tây bắc; Vườn Đào Trăm Gốc, Hồ Sen Hạ Nguồn (đông), Đồi Đá Vân Mộng, Cổ Miếu Hoang, Rừng Hoè Già (nam) |
| Hắc Phong Cốc | 192 × 168 | Thanh Lộ Trạm (nam) |
| Âm Sương Trạch | 192 × 168 | Vọng Sương Trạm |
| Hàn Vân Lĩnh | 128 × 128 | Hàn Vân Trạm |
| Lang Hoang | 128 × 112 | Tuyết Đao Quan (nam), thợ rèn đồ Hóa Thần, nhiệm vụ chương 5 |
| Uy Vân Kinh | 128 × 112 | Uy Vân Kinh (nam), quái và trùm Hóa Thần, thợ rèn hài / ngọc bội Hóa Thần, nhiệm vụ chương 6 |
| Triều Khư | 128 × 112 | Bến Vong Xuyên (nam), bãi ngập đáy Vĩnh Triều Hải, quái và trùm Luyện Hư, thợ rèn đồ Luyện Hư |
| U Hồn Điện | 128 × 112 | Vọng Quan (nam), sa mạc tàn tích điện, quái và trùm Hợp Thể, thợ rèn đồ Hợp Thể |
| Kiếm Trạch | 128 × 112 | Tiểu Phong Quan (nam), chiến trường Đoạn Thiên, đất xám và kiếm cắm thành rừng, quái và trùm Đại Thừa, thợ rèn đồ Đại Thừa |
| Thiên Môn Hạ | 128 × 112 | Bến Cuối (nam), dưới chân cửa trời, băng trắng và dây xích phong ấn, quái và trùm Độ Kiếp, thợ rèn đồ Độ Kiếp |
| Hồ Lâm Hải | 128 × 112 | Mị Ảnh Trạm (nam), rừng của Hồ tộc, nhánh phụ phía đông Hắc Phong Cốc, quái và hai trùm Hồ tộc (Trúc Cơ → Kim Đan), hai NPC trạm giao ba việc phụ |
| Ma Xà Hoang | 128 × 112 | Hương Hỏa Trạm (nam), bãi hoang của Xà tộc, nhánh phụ phía tây Âm Sương Trạch, quái, hai trùm Xà tộc (Kim Đan), ba NPC ở trạm (trạm trưởng Trầm Thạch, người giữ miếu Chu Bảo, sứ giả Huệ Nghiêm) và một việc phụ |
| U Hùng Lĩnh | 128 × 112 | Thệ Ấn Trạm (nam), sơn mạch tuyết của Hùng tộc, nhánh phụ phía tây Hàn Vân Lĩnh, quái và một trùm Hùng tộc (Nguyên Anh), hai NPC trạm để trò chuyện (chưa có nhiệm vụ) |
| Liệt Hổ Hoang | 128 × 112 | Tranh Cường Trạm (nam), rừng cỏ sắc của Hổ tộc, nhánh phụ phía đông Lang Hoang, quái Hổ tộc (Hóa Thần) và một trùm, hai NPC ở trạm và một việc phụ |
| Linh Viên Sơn | 128 × 112 | Thính Kinh Trạm (nam), sơn mạch chùa của Viên tộc, nhánh phụ phía đông Uy Vân Kinh, quái Viên tộc (Hóa Thần), hai NPC trạm để trò chuyện (chưa có nhiệm vụ) |
| Linh Hư Bí Cảnh | 64 × 64 | Bí cảnh (vào qua Thủ môn) |

Khu an toàn là trong trấn hoặc trong bán kính quanh cổng. Càng ra xa trấn, yêu thú càng mạnh và càng nguy hiểm.

### Chuỗi cổng truyền tống liên thông các vùng đất

Các bản đồ ngoài hoang được kết nối liên tục thành một chuỗi hai chiều:
1. **Lạc Hà Trấn** (Bắc Môn Quan) ↔ **Hắc Phong Cốc** (Nam Môn Quan)
2. **Hắc Phong Cốc** (Vọng Trạch Quan) ↔ **Âm Sương Trạch** (Hồi Phong Quan)
3. **Âm Sương Trạch** (Lăng Hàn Quan) ↔ **Hàn Vân Lĩnh** (Hồi Sương Quan)
4. **Hàn Vân Lĩnh** (Vọng Lang Quan) ↔ **Lang Hoang** (Hồi Tuyết Quan)
5. **Lang Hoang** (Vọng Kinh Quan) ↔ **Uy Vân Kinh** (Hồi Lang Quan)
6. **Uy Vân Kinh** (Vọng Khư Quan) ↔ **Triều Khư** (Hồi Kinh Quan)
7. **Triều Khư** (Vọng Điện Quan) ↔ **U Hồn Điện** (Hồi Khư Quan)
8. **U Hồn Điện** (Vọng Kiếm Quan) ↔ **Kiếm Trạch** (Hồi Điện Quan)
9. **Kiếm Trạch** (Vọng Môn Quan) ↔ **Thiên Môn Hạ** (Hồi Trạch Quan)
10. **Hắc Phong Cốc** (Vọng Hồ Quan) ↔ **Hồ Lâm Hải** (Hồi Cốc Quan): nhánh phụ ở rìa đông Hắc Phong Cốc, ngoài mạch chính
11. **Âm Sương Trạch** (Vọng Xà Quan) ↔ **Ma Xà Hoang** (Hồi Hoang Quan): nhánh phụ ở rìa tây Âm Sương Trạch, ngoài mạch chính
12. **Hàn Vân Lĩnh** (Vọng Hùng Quan) ↔ **U Hùng Lĩnh** (Hồi Lĩnh Quan): nhánh phụ ở rìa tây Hàn Vân Lĩnh, ngoài mạch chính
13. **Lang Hoang** (Vọng Liệt Quan) ↔ **Liệt Hổ Hoang** (Hồi Đao Quan): nhánh phụ ở rìa đông Lang Hoang, ngoài mạch chính
14. **Uy Vân Kinh** (Vọng Viên Quan) ↔ **Linh Viên Sơn** (Hồi Vân Quan): nhánh phụ ở rìa đông Uy Vân Kinh, ngoài mạch chính

> **Lưu ý:** **Lang Hoang** đã có quái Hóa Thần (sáu loài sói và hai trùm), thợ rèn và NPC nhiệm vụ ở Tuyết Đao Quan. **Uy Vân Kinh** đã có sáu loài quái Hóa Thần, hai trùm, năm NPC ở trạm, thợ rèn Mặc Lão Thiết (rèn hài Huyết Ảnh Ngoa và ngọc bội Huyết Tinh Bội từ Huyết Ảnh Tinh của Huyết Ảnh / Huyết Mị và Tủy Phi Cương của Cương Thi / Huyết Sát Chân Truyền) và chuỗi nhiệm vụ chính chương 6 (đi tiếp từ Tuyết Đao Quan). Lang Hoang và Uy Vân Kinh nguy hiểm cho người dưới Hóa Thần: loài ở đây mạnh hơn mọi loài Hàn Vân, đừng vào sâu khi chưa đủ cảnh giới và đồ. **Triều Khư** (chương 7, Luyện Hư) có sáu loài quái Giao tộc / hồn nước, ba trùm Giao (Trầm Uyên Lão Giao, Long Huyết Giao Vương, Giao Hoàng), thợ rèn Hải Lão Thiết ở Bến Vong Xuyên và bốn chiêu Luyện Hư rơi từ quái; **U Hồn Điện** (chương 8, Hợp Thể) có sáu loài quái Hạt tộc, hai trùm Hạt (Tử Sa Hạt Vương, Hạt Hoàng Thủ Lăng), thợ rèn Sa Lão Thiết ở Vọng Quan và ba chiêu Hợp Thể rơi từ quái. Chuỗi nhiệm vụ chính của hai chương này nối tiếp chương 6 (Lão Đò chở người từ Bến Vong Xuyên sang Vọng Quan); cả hai bản đồ rất nguy hiểm cho người dưới Luyện Hư / Hợp Thể, đừng vào sâu khi chưa đủ cảnh giới và đồ. **Kiếm Trạch** (chương 9, Đại Thừa) có sáu loài quái (khôi lỗi, âm binh, kiếm linh), bốn trùm (Cổ Chiến Khôi Tướng, Đoạn Thiên Chiến Hồn, Vạn Kiếm Oán Hồn, Ngũ Tổ Tàn Trận) thợ rèn Đoạn Lão Thiết cùng bốn NPC nhiệm vụ ở Tiểu Phong Quan (quan thủ Chu Kiếm, kiếm nô Mạc Quy, sa di Vô Ngôn, đội trưởng Hạ Tòng), chuỗi nhiệm vụ chính chương 9 (nhận từ Quan úy Phương Hộ ở Vọng Quan khi đạt Đại Thừa) và ba việc phụ; rất nguy hiểm cho người dưới Đại Thừa, đừng vào sâu khi chưa đủ cảnh giới và đồ. **Thiên Môn Hạ** (chương 10, Độ Kiếp) có sáu loài quái (tàn ảnh Âm Binh / Giao / Lang / Hạt, Hào Quang Linh, Xích Ảnh Thủ), ba trùm (Tàn Bằng Lão Tổ, Hổ Hoàng Tàn Hồn, Tàn hồn Yêu Hoàng) và thợ rèn Băng Lão Thiết ở Bến Cuối (rèn bộ đồ Độ Kiếp từ vật rơi của tàn ảnh, xích phong ấn, hào quang và hai trùm cũ); cùng bốn NPC nhiệm vụ ở Bến Cuối (Lão Đò, nữ tu Ninh Tam Sinh, Phong chủ của Tầm Thiên Hội, Người đếm năm), chuỗi nhiệm vụ chính chương 10 (nhận từ Quan thủ Chu Kiếm ở Tiểu Phong Quan khi đạt Độ Kiếp) và ba việc phụ. Rất nguy hiểm cho người dưới Độ Kiếp, đừng vào sâu khi chưa đủ cảnh giới và đồ. **Hồ Lâm Hải** (bản đồ của Hồ tộc, nhánh phụ ở rìa đông Hắc Phong Cốc) đã có sáu loài quái Trúc Cơ / Kim Đan, hai trùm Hồ (Ngọc Diện Hồ Cơ, Vạn Tướng Hồ Vương) và hai NPC ở Mị Ảnh Trạm (trạm trưởng Cung Vọng Nguyệt, chủ quán trà Bà Diệp) giao ba việc phụ săn hồ lấy nguyên liệu; đi vào sâu thì nguy hiểm cho người dưới Kim Đan. **Ma Xà Hoang** (bản đồ của Xà tộc, nhánh phụ ở rìa tây Âm Sương Trạch) đã có sáu loài quái Kim Đan, hai trùm Xà (Huyền Lân Xà Quân, Bách Miếu Xà Vương) và ba NPC ở Hương Hỏa Trạm (trạm trưởng Trầm Thạch, người giữ miếu Chu Bảo, sứ giả Huệ Nghiêm) giao một việc phụ tẩy uế xà miếu; đi vào sâu thì nguy hiểm cho người dưới Kim Đan. **Liệt Hổ Hoang** (bản đồ của Hổ tộc, nhánh phụ ở rìa đông Lang Hoang) đã có bảy loài quái Hổ Hóa Thần (rơi Hổ Bì, Hổ Nha, Hổ Cốt, dùng rèn đồ Hóa Thần theo cách thay thế ở thợ rèn Tuyết Đao Quan) và một trùm (Bạch Sát Hổ Vương; nên đi theo đội), hai NPC ở Tranh Cường Trạm (trạm trưởng Hoắc Thiết Sơn, thợ săn già Vệ Lão Què) giao một việc phụ; nguy hiểm cho người dưới Hóa Thần. **Linh Viên Sơn** (bản đồ của Viên tộc, nhánh phụ ở rìa đông Uy Vân Kinh) đã có bảy loài quái Viên Hóa Thần (rơi Viên Mao, Viên Tâm Huyết, Xuyên Bích Giác, dùng rèn đồ Hóa Thần theo cách thay thế ở thợ rèn Tuyết Đao Quan) và hai trùm (Đại Thánh Viên, Thính Pháp Viên Vương; nên đi theo đội); ở Thính Kinh Trạm có Tạ Thanh Lam và Tô Mặc để trò chuyện nhưng CHƯA có NPC nhiệm vụ; nguy hiểm cho người dưới Hóa Thần. **U Hùng Lĩnh** (bản đồ của Hùng tộc, nhánh phụ ở rìa tây Hàn Vân Lĩnh) đã có bảy loài quái Hùng Nguyên Anh, một trùm (U Hùng Vương; nên đi theo đội) và hai NPC ở Thệ Ấn Trạm (Phùng Trọng Thạch, Sầm Tam Cô) để trò chuyện, nhưng CHƯA có nhiệm vụ; gấu máu rất dày, đi vào sâu thì nguy hiểm cho người dưới Nguyên Anh.

---

*Cập nhật từ dữ liệu thật trong `shared/`. Nếu phát hiện số sai, hãy báo để sửa — tài liệu này không được phép bịa số.*
