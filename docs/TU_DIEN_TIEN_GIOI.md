# Từ điển Tiên Giới

> Nguồn chung máy đọc được về thuật ngữ, địa danh và tên chính của Tiên Giới, làm
> chuẩn nhất quán cho mọi người viết nội dung (nhiệm vụ / NPC / hội thoại / vật
> phẩm / chiêu thức...) và cho công cụ kiểm (`npm run check:content`, do Dev F xây,
> mục 61.2). Dữ liệu gốc là hợp đồng `shared/src/glossary.ts` (`GLOSSARY` +
> `glossaryViolations`) — **bảng dưới đây sinh từ đó, viết tay khớp**; thêm thuật
> ngữ thì thêm dòng trong `glossary.ts` rồi cập nhật bảng này. Issue #1198.

## Cách đọc bảng

- **Thuật ngữ chuẩn**: cách viết ĐÚNG (đúng hoa / thường) — luôn dùng cái này.
- **Biến thể sai**: cách viết hay nhầm bị công cụ bắt (thiếu dấu, sai hoa / thường).
  Công cụ khớp **CHÍNH XÁC** — **từ** (ranh giới chữ hai bên) + **phân biệt dấu
  thanh** + **phân biệt hoa / thường**. Nên: "Trúc Cơ" đúng KHÔNG bị báo, "trúc cơ"
  viết thường thì báo, "Truc Co" thiếu dấu thì báo (vì được **liệt kê tường minh**
  trong `wrong`, KHÔNG phải do bỏ qua dấu). Dạng đủ dấu nhưng khác dấu thanh (vd
  "Móc" so với hệ "Moc") KHÔNG bị báo oan.
- **Ghi chú**: lưu ý dễ lẫn (vd "Đại Thừa" — "Thừa" KHÔNG phải "Thăng").
- Vì khớp CHÍNH XÁC (không bóc dấu) nên KHÔNG nhập nhằng: "Lối" (con đường) ≠ "Lôi"
  (hệ), "Móc" ≠ "Moc" — đây là lý do có thể thêm đủ các hệ còn lại. Hỏa / Thổ / Băng
  / Âm / Lôi **sẽ thêm các lượt sau**: mỗi hệ cần quét chữ hiển thị thật để chắc biến
  thể thiếu dấu của nó KHÔNG bám vào chữ trần hợp lệ đang có (vd wrong "Hoa" của Hỏa
  sẽ bám "Hoa" trong "Băng Hoa Loạn"). Hoa / thường của mọi hệ để Dev G chốt ở #1199.

---

## Thuật ngữ chuẩn

### Cảnh giới (và tầng)

| Thuật ngữ chuẩn | Biến thể sai | Ghi chú |
|---|---|---|
| Phàm Nhân | Pham Nhan, pham nhan | |
| Luyện Khí | Luyen Khi, luyen khi | |
| Trúc Cơ | Truc Co, truc co | |
| Kim Đan | Kim Dan, kim dan | |
| Nguyên Anh | Nguyen Anh, nguyen anh | |
| Hóa Thần | Hoa Than, hoa than | |
| Luyện Hư | Luyen Hu, luyen hu | |
| Hợp Thể | Hop The, hop the | |
| Đại Thừa | Dai Thua, dai thua | "Thừa" KHÔNG phải "Thăng". |
| Độ Kiếp | Do Kiep, do kiep | |

### Hệ (ngũ hành mở rộng)

| Thuật ngữ chuẩn | Biến thể sai | Ghi chú |
|---|---|---|
| Mộc | Moc | |
| Thủy | Thuy | |
| Vô sắc | Vo sac | Hệ id `none` (không khắc / không bị khắc); KHÔNG phải chữ "vô sắc" thường. |

> Hỏa / Thổ / Băng / Âm / Lôi chưa đưa vào — sẽ thêm các lượt sau khi quét chữ hiển
> thị thật (xem phần "Cách đọc bảng": khớp CHÍNH XÁC nên không còn nhập nhằng do bóc
> dấu, nhưng biến thể thiếu dấu vẫn phải tránh bám chữ trần hợp lệ). Kim / Phong
> không dấu nên không có biến thể thiếu dấu.

### Phẩm cấp

| Thuật ngữ chuẩn | Biến thể sai | Ghi chú |
|---|---|---|
| Phàm phẩm | Pham pham | |
| Linh phẩm | Linh pham | |
| Bảo phẩm | Bao pham | |
| Tiên phẩm | Tien pham | |
| Thần phẩm | Than pham | |

### Tiền tệ

| Thuật ngữ chuẩn | Biến thể sai | Ghi chú |
|---|---|---|
| Linh thạch | linh thạch, Linh Thạch, LINH THẠCH, Linh thach, linh thach | Chỉ chữ cái đầu "L" hoa, "thạch" thường. Viết thường hết / hoa cả hai / in hoa hết / thiếu dấu đều sai. |

### Khái niệm

| Thuật ngữ chuẩn | Biến thể sai | Ghi chú |
|---|---|---|
| Hoàng Tuyền | Hoang Tuyen, hoang tuyen | Chết thật (mất kiếp); KHÔNG thiếu dấu ("hoang tuyen") hay dính chữ "Hoànguyền". |
| Tam Sinh Thạch | Tam Sinh Thach, tam sinh thach | Bảng mở khóa lợi ích vĩnh viễn của luân hồi. |
| chân linh | chan linh | Linh hồn đầu thai qua kiếp; viết thường, KHÔNG thiếu dấu. (Chưa thêm "Duyên": "cơ duyên" dễ báo oan — để khi có cơ chế khử nhập nhằng.) |
| Đạo tâm | Dao tam, dao tam | Một trong hai chỉ số đoạt xá (mục 6, `docs/THIET_KE_THO_NGUYEN.md`); cộng cơ hội bế tử quan. |
| Đoạt xá | Doat xa, doat xa | Kỳ ngộ đấu Thần thức / Đạo tâm trong Thức hải (mục 6); thua KHÔNG mất kiếp. |
| Thức hải | Thuc hai, thuc hai | Nơi diễn ra đoạt xá (đấu Thần thức); phòng riêng, KHÔNG đụng máu / công / PK. |
| Thiên Môn | Thien Mon, thien mon | Cửa trời ngăn Nhân giới và Linh giới (mục 75, `docs/COT_TRUYEN.md`). |
| Đoạn Thiên | Doan Thien, doan thien | Ngày Ngũ Tổ chém Yêu Hoàng rồi phong Thiên Môn; chiến trường Kiếm Trạch. |
| Tầm Thiên Hội | Tam Thien Hoi, tam thien hoi | Hội kín muốn mở lại Thiên Môn (phe phản diện). |
| Vong Xuyên | Vong Xuyen, vong xuyen | Bến đò Hoàng Tuyền (nơi Lão Đò chở hồn). |

---

## Địa danh

| Thuật ngữ chuẩn | Biến thể sai | Ghi chú |
|---|---|---|
| Lạc Hà Trấn | Lac Ha Tran, lac ha tran | Trấn trung tâm, bản đồ mặc định. |
| Hắc Phong Cốc | Hac Phong Coc, hac phong coc | |
| Âm Sương Trạch | Am Suong Trach, am suong trach | |
| Hàn Vân Lĩnh | Han Van Linh, han van linh | |
| Vĩnh Triều Hải | Vinh Trieu Hai, vinh trieu hai | Biển có triều rút lộ Triều Khư (chương 7). |
| Lang Hoang |  | Bản đồ chương 5 (Hóa Thần), lãnh địa Lang tộc; không dấu nên không có biến thể sai. |
| Uy Vân Kinh | Uy Van Kinh, uy van kinh | Kinh đô Lương Quốc, bản đồ chương 6. |
| Tuyết Đao Quan | Tuyet Dao Quan, tuyet dao quan | Cửa ải trước Lang Hoang (Lương Quốc). |
| Triều Khư | Trieu Khu, trieu khu | Đáy Vĩnh Triều Hải lộ ra khi triều rút, bản đồ chương 7. |
| U Hồn Điện | U Hon Dien, u hon dien | Di tích sa mạc Hạt tộc, bản đồ chương 8. |
| Vọng Quan | Vong Quan, vong quan | Trạm ở U Hồn Điện (chương 8); KHÔNG lẫn bến 'Vong Xuyên'. |
| Kiếm Trạch | Kiem Trach, kiem trach | Chiến trường Đoạn Thiên, bản đồ chương 9. |
| Tiểu Phong Quan | Tieu Phong Quan, tieu phong quan | Trạm ở Kiếm Trạch (chương 9). |
| Thiên Môn Hạ | Thien Mon Ha, thien mon ha | Dưới chân cửa trời, bản đồ chương 10. |
| Bến Cuối | Ben Cuoi, ben cuoi | Trạm ở Thiên Môn Hạ (chương 10), chỗ cuối của Lão Đò; KHÔNG lẫn 'Bến Vong Xuyên'. |
| Đại Ung | Dai Ung, dai ung | Nước trung nguyên, phía nam (quốc gia, mục 75). |
| Bắc Minh | Bac Minh, bac minh | Nước phía bắc và giữa (quốc gia, mục 75); KHÔNG lẫn chữ 'minh' riêng lẻ. |
| Lương Quốc | Luong Quoc, luong quoc | Nước phía tây, vùng biên ải (quốc gia, mục 75). |
| Viêm Quốc | Viem Quoc, viem quoc | Nước đông nam (quốc gia, mục 75). |
| Thịnh Quốc | Thinh Quoc, thinh quoc | Nước buôn phía đông (quốc gia, mục 75). |
| Hồ Lâm Hải | Ho Lam Hai, ho lam hai | Bản đồ yêu tộc Hồ (Trúc Cơ - Kim Đan), nhánh phụ của Hắc Phong Cốc. |
| Mị Ảnh Trạm | Mi Anh Tram, mi anh tram | Trạm của Hồ Lâm Hải. |
| Vọng Hồ Quan | Vong Ho Quan, vong ho quan | Cổng phụ ở rìa đông Hắc Phong Cốc, lối vào Hồ Lâm Hải; KHÔNG lẫn 'Vọng Quan' (chương 8). |
| Hồi Cốc Quan | Hoi Coc Quan, hoi coc quan | Cổng về Hắc Phong Cốc của Hồ Lâm Hải. |
| Ma Xà Hoang | Ma Xa Hoang, ma xa hoang | Bản đồ yêu tộc Xà (Kim Đan), nhánh phụ của Âm Sương Trạch. |
| Hương Hỏa Trạm | Huong Hoa Tram, huong hoa tram | Trạm của Ma Xà Hoang. |
| Vọng Xà Quan | Vong Xa Quan, vong xa quan | Cổng phụ ở rìa tây Âm Sương Trạch, lối vào Ma Xà Hoang; KHÔNG lẫn 'Vọng Quan' (chương 8). |
| Hồi Hoang Quan | Hoi Hoang Quan, hoi hoang quan | Cổng về Âm Sương Trạch của Ma Xà Hoang. |
| U Hùng Lĩnh | U Hung Linh, u hung linh | Bản đồ yêu tộc Hùng (Nguyên Anh), nhánh phụ của Hàn Vân Lĩnh. |
| Thệ Ấn Trạm | The An Tram, the an tram | Trạm của U Hùng Lĩnh. |
| Vọng Hùng Quan | Vong Hung Quan, vong hung quan | Cổng phụ ở rìa tây Hàn Vân Lĩnh, lối vào U Hùng Lĩnh; KHÔNG lẫn 'Vọng Quan' (chương 8). |
| Hồi Lĩnh Quan | Hoi Linh Quan, hoi linh quan | Cổng về Hàn Vân Lĩnh của U Hùng Lĩnh. |
| Liệt Hổ Hoang | Liet Ho Hoang, liet ho hoang | Bản đồ yêu tộc Hổ (Hóa Thần), nhánh phụ của Lang Hoang. |
| Tranh Cường Trạm | Tranh Cuong Tram, tranh cuong tram | Trạm của Liệt Hổ Hoang. |
| Vọng Liệt Quan | Vong Liet Quan, vong liet quan | Cổng phụ ở rìa đông Lang Hoang, lối vào Liệt Hổ Hoang; KHÔNG lẫn 'Vọng Hồ Quan' (Hồ Lâm Hải: khác dấu, nên cổng Hổ đặt tên 'Liệt') hay 'Vọng Quan' (chương 8). |
| Hồi Đao Quan | Hoi Dao Quan, hoi dao quan | Cổng về Lang Hoang của Liệt Hổ Hoang. |
| Linh Viên Sơn | Linh Vien Son, linh vien son | Bản đồ yêu tộc Viên (Hóa Thần - Luyện Hư), nhánh phụ của Uy Vân Kinh. |
| Thính Kinh Trạm | Thinh Kinh Tram, thinh kinh tram | Trạm của Linh Viên Sơn. |
| Vọng Viên Quan | Vong Vien Quan, vong vien quan | Cổng phụ ở rìa đông Uy Vân Kinh, lối vào Linh Viên Sơn; KHÔNG lẫn 'Vọng Quan' (chương 8). |
| Hồi Vân Quan | Hoi Van Quan, hoi van quan | Cổng về Uy Vân Kinh của Linh Viên Sơn. |
| Vô Nhai Uyên | Vo Nhai Uyen, vo nhai uyen | Ngọn tháp bốn mươi tầng dưới vực sâu (issue #2055); thủ môn Diêu Không ở Lạc Hà Trấn mở cổng. |
| Hàn Giao Lĩnh | Han Giao Linh, han giao linh | Bản đồ nhánh phụ yêu tộc Giao (Luyện Hư), nối từ Triều Khư chương 7 (`docs/KICH_BAN_HAN_GIAO.md`; nguồn VKTT Asset nguồn 3). |
| Băng Ổ Trạm | Bang O Tram, bang o tram | Trạm an toàn (townName) giữa Hàn Giao Lĩnh; bốn NPC đứng trong này. |
| Mộ Rồng | Mo Rong, mo rong | Khu tây bắc hồ Hàn Đàm (Hàn Giao Lĩnh), địa danh nhiệm vụ chính 'Mộ rồng'; KHÔNG lẫn 'mộ rồng' (danh từ chung). |
| Đàn tế giữa hồ | Dan te giua ho, dan te giua ho | Đàn tế giữa hồ Hàn Đàm (Hàn Giao Lĩnh), địa danh nhiệm vụ chính 2. |
| Cao nguyên Gọi Triều | Cao nguyen Goi Trieu, cao nguyen goi trieu | Cao nguyên ven hồ Hàn Đàm (Hàn Giao Lĩnh). |
| Đầm Sen Lạnh | Dam Sen Lanh, dam sen lanh | Đầm ven hồ Hàn Đàm (Hàn Giao Lĩnh), phía tây (sửa theo đối chiếu bản đồ J #3538). |
| Bãi Neo Đắm | Bai Neo Dam, bai neo dam | Bãi tây nam hồ Hàn Đàm (Hàn Giao Lĩnh), nơi kẻ buôn neo thuyền (sửa theo J #3538; KHÔNG phải bờ đông). |

---

## Tên chính

Tên trùm (boss-level, có chữ "Vương") và nhân vật / nhóm nhân vật của mạch truyện mục 75
(Ngũ Tổ, Yêu Hoàng, Lão Đò), thêm trùm và NPC chương 5-6 (Lang Hoang, Uy Vân Kinh) và chương 7-8 (Triều Khư, U Hồn Điện: trùm Giao / Hạt, thợ rèn, và bảy nhân vật gốc của `docs/KICH_BAN_CHUONG_7_8.md`), thêm bốn NPC + hai giao con Hàn Giao Lĩnh (Hàn Lão Cô, Đỗ Tam, Liên Châu, Mạc Hải, Thanh Lân Giao, Tiểu Hàn Giao — `docs/KICH_BAN_HAN_GIAO.md` mục 9.2) — quái thường và NPC các chương khác để bổ sung sau.

| Thuật ngữ chuẩn | Biến thể sai | Ghi chú |
|---|---|---|
| Thiên Hàn Vương | Thien Han Vuong, thien han vuong | Trùm Nguyên Anh, rơi Thiên Hàn châu. |
| Linh Hư Yêu Vương | Linh Hu Yeu Vuong, linh hu yeu vuong | Trùm bí cảnh Linh Hư. |
| Phân Thân Yêu Vương | Phan Than Yeu Vuong, phan than yeu vuong | |
| Ngũ Tổ | Ngu To | Năm vị tổ sư nhân tộc; CHỈ biến thể 'Ngu To' hoa chữ đầu (thường 'ngu to' có thể là 'ngu' + 'to' hợp lệ). |
| Yêu Hoàng | Yeu Hoang, yeu hoang | Vua yêu bị Ngũ Tổ chém ngày Đoạn Thiên. |
| Lão Đò | Lao Do | Người dẫn hồn ở bến Vong Xuyên; CHỈ biến thể 'Lao Do' hoa chữ đầu (thường 'lao do' dễ trùng chữ hợp lệ). |
| Thiên Lang Vương | Thien Lang Vuong, thien lang vuong | Trùm chương 5 (Lang Hoang), Hóa Thần, đội 3-4 người. |
| Lang Vương | Lang Vuong, lang vuong | Trùm nhỏ Lang Hoang, Hóa Thần; KHÔNG lẫn 'Thiên Lang Vương'. |
| Huyết Ma Hộ Pháp | Huyet Ma Ho Phap, huyet ma ho phap | Trùm chương 6 (Uy Vân Kinh), Hóa Thần, đội 3-4 người. |
| Huyết Hải Lão Ma | Huyet Hai Lao Ma, huyet hai lao ma | Trùm nhỏ Uy Vân Kinh, hệ âm. |
| Ngô Cự | Ngo Cu, ngo cu | Quan úy Tuyết Đao Quan (nhân vật gốc Tiên Giới, chương 5). |
| Chu Bách Lượng | Chu Bach Luong, chu bach luong | Lái buôn qua ải Tuyết Đao Quan (nhân vật gốc, chương 5). |
| Đồng Lão Thiết | Dong Lao Thiet, dong lao thiet | Thợ rèn Tuyết Đao Quan, rèn đồ Hóa Thần (nhân vật gốc, chương 5). |
| Đoan Mộc Thu | Doan Moc Thu, doan moc thu | Người xem cờ ở Tuyết Đao Quan (nhân vật nguồn, chương 5). |
| Lạc Thanh Sơn | Lac Thanh Son, lac thanh son | Lão tiều phu, 'gánh thử một lần' (nhân vật nguồn, chương 5). |
| Đỗ Thập Tam Nương | Do Thap Tam Nuong, do thap tam nuong | Tán tu con nhà thợ săn (nhân vật nguồn, chương 5). |
| Lỗ Trọng | Lo Trong, lo trong | Đô úy giữ cổng Uy Vân Kinh (nhân vật gốc, chương 6). |
| Đàm bà | Dam ba, dam ba, Đàm Bà | Bà bán đèn đỏ ở cổng Uy Vân Kinh (nhân vật gốc, chương 6); 'bà' viết thường như 'Hà lão'. |
| Thanh Tố | Thanh To, thanh to | Đạo cô dò tin ở Uy Vân Kinh (nhân vật gốc, chương 6). |
| Tạ Hoài Chu | Ta Hoai Chu, ta hoai chu | Phong chủ ghi sổ huyết trận (nhân vật gốc, chương 6). |
| Mặc Lão Thiết | Mac Lao Thiet, mac lao thiet | Thợ rèn Uy Vân Kinh, rèn hài và ngọc bội Hóa Thần từ nguyên liệu ma vật (nhân vật gốc, chương 6). |
| Cố Tẫn | Co Tan, co tan | Lính mài đao ở Uy Vân Kinh, mơ thấy mặt trời cháy (nhân vật nguồn, chương 5-6). |
| Phong chủ | Phong chu, Phong Chu, phong chu, Phong Chủ | Chức danh người ghi sổ huyết trận (chương 6); 'chủ' viết thường. |
| Hải Lão Thiết | Hai Lao Thiet, hai lao thiet | Thợ rèn Bến Vong Xuyên (Triều Khư), rèn bộ đồ Luyện Hư (nhân vật gốc, chương 7). |
| Sa Lão Thiết | Sa Lao Thiet, sa lao thiet | Thợ rèn Vọng Quan (U Hồn Điện), rèn bộ đồ Hợp Thể (nhân vật gốc, chương 8). |
| Minh Độ | Minh Do | Tăng nhân hiền, tay áo còn vảy rắn (nhân vật nguồn, chương 3 và 7); CHỈ biến thể 'Minh Do' hoa chữ đầu. |
| Bằng Thất | Bang That | Thanh niên Bằng tộc, hồn Yêu Hoàng nhập dần (nhân vật nguồn, chương 4 và 8); CHỈ biến thể 'Bang That' hoa chữ đầu. |
| Lý Triều Sinh | Ly Trieu Sinh, ly trieu sinh | Ông chài ở Bến Vong Xuyên, kể đêm triều rút (nhân vật gốc, chương 7). |
| Quy Trầm | Quy Tram | Lão Quy tộc nhớ ngày đất sụp (nhân vật gốc, chương 7); CHỈ biến thể 'Quy Tram' hoa chữ đầu. |
| Tào Đăng | Tao Dang | Người giữ đèn cuối bến Vong Xuyên (nhân vật gốc, chương 7); CHỈ biến thể 'Tao Dang' hoa chữ đầu. |
| Phương Hộ | Phuong Ho | Quan úy giữ ải Vọng Quan (nhân vật gốc, chương 8); CHỈ biến thể 'Phuong Ho' hoa chữ đầu. |
| Hồ Tam Chỉ | Ho Tam Chi, ho tam chi | Kẻ trộm mộ trốn trong trạm Vọng Quan (nhân vật gốc, chương 8). |
| Mạc Thanh | Mac Thanh | Lái buôn cạn nước ở Vọng Quan (nhân vật gốc, chương 8); CHỈ biến thể 'Mac Thanh' hoa chữ đầu. |
| Thạch Thủ | Thach Thu | Lão giữ bia Hạt tộc hóa hình ở Vọng Quan (nhân vật gốc, chương 8); CHỈ biến thể 'Thach Thu' hoa chữ đầu. |
| Giao Hoàng | Giao Hoang, giao hoang | Trùm chương 7 (Triều Khư), Luyện Hư, đội 3-4 người; KHÔNG lẫn 'Yêu Hoàng'. |
| Trầm Uyên Lão Giao | Tram Uyen Lao Giao, tram uyen lao giao | Trùm nhỏ Triều Khư, Luyện Hư. |
| Long Huyết Giao Vương | Long Huyet Giao Vuong, long huyet giao vuong | Trùm nhỏ Triều Khư, Luyện Hư, biết hồi máu. |
| Tử Sa Hạt Vương | Tu Sa Hat Vuong, tu sa hat vuong | Trùm nhỏ U Hồn Điện, Hợp Thể. |
| Hạt Hoàng Thủ Lăng | Hat Hoang Thu Lang, hat hoang thu lang | Trùm chương 8 (U Hồn Điện), Hợp Thể, đội 3-4 người; KHÔNG lẫn 'Yêu Hoàng'. |
| Ngũ Tổ Tàn Trận | Ngu To Tan Tran, ngu to tan tran | Trùm chương 9 (Kiếm Trạch), Đại Thừa, đội 3-4 người; trận nhãn còn sót của đại trận Ngũ Tổ (nguồn). |
| Vạn Kiếm Oán Hồn | Van Kiem Oan Hon, van kiem oan hon | Trùm lớn Kiếm Trạch, Đại Thừa; oán khí vạn kiếm tu chết ngày Đoạn Thiên (nguồn). |
| Đoạn Thiên Chiến Hồn | Doan Thien Chien Hon, doan thien chien hon | Trùm vừa Kiếm Trạch, Đại Thừa; hồn tướng cầm cờ của liên quân trên Kiếm Đài (nguồn). |
| Cổ Chiến Khôi Tướng | Co Chien Khoi Tuong, co chien khoi tuong | Trùm nhỏ Kiếm Trạch, Đại Thừa; khôi lỗi đội trưởng thời Đoạn Thiên (nguồn). |
| Hổ Hoàng Tàn Hồn | Ho Hoang Tan Hon, ho hoang tan hon | Trùm lớn Thiên Môn Hạ, Độ Kiếp; hồn Hổ Hoàng từng theo Yêu Hoàng (nguồn); KHÔNG lẫn 'Yêu Hoàng'. |
| Tàn Bằng Lão Tổ | Tan Bang Lao To, tan bang lao to | Trùm vừa Thiên Môn Hạ, Độ Kiếp; đời cuối còn sống từng thấy Yêu Hoàng (nguồn). |
| Tàn hồn Yêu Hoàng | Tan hon Yeu Hoang, Tàn Hồn Yêu Hoàng | Trùm chương 10 (Thiên Môn Hạ), Độ Kiếp, đội 3-4 người (nhân vật gốc từ nguồn nhắc); viết 'hồn' thường, KHÔNG lẫn 'Hổ Hoàng Tàn Hồn'. |
| Tàn Ảnh Âm Binh | Tan Anh Am Binh, tan anh am binh | Quái thường Thiên Môn Hạ, Độ Kiếp; bóng lính chết trận (tàn ảnh gom từ quái các bản đồ trước, chương 10); KHÔNG lẫn 'Âm Binh' của Kiếm Trạch. |
| Tàn Ảnh Giao | Tan Anh Giao, tan anh giao | Quái thường Thiên Môn Hạ, Độ Kiếp; bóng Giao tộc bị khoá dưới cửa trời. |
| Tàn Ảnh Lang | Tan Anh Lang, tan anh lang | Quái thường Thiên Môn Hạ, Độ Kiếp; bóng sói đen chạy ngược gió. |
| Tàn Ảnh Hạt | Tan Anh Hat, tan anh hat | Quái thường Thiên Môn Hạ, Độ Kiếp; bóng Hạt tộc bò lên từ cát đã nguội. |
| Hào Quang Linh | Hao Quang Linh, hao quang linh | Quái thường Thiên Môn Hạ, Độ Kiếp (nhân vật gốc, theo `COT_TRUYEN.md` mục 6.6); linh thể kết từ hào quang quanh cửa trời. |
| Xích Ảnh Thủ | Xich Anh Thu, xich anh thu | Quái thường Thiên Môn Hạ, Độ Kiếp (nhân vật gốc, theo `COT_TRUYEN.md` mục 6.6); dây xích của phong ấn kết thành hình người canh lối. |
| Thích Không | Thich Khong, thich khong | Tên thật của Lão Đò, thiền sư một trong Ngũ Tổ (nguồn, chương 10); CHƯA lộ trước chương 10. |
| Ninh Tam Sinh |  | Nữ tu hồn không chịu tan, hiện thân ở Bến Cuối (nguồn, chương 3 và 10); không dấu nên không có biến thể sai. |
| Đoạn Lão Thiết | Doan Lao Thiet, doan lao thiet | Thợ rèn Tiểu Phong Quan (Kiếm Trạch), rèn bộ đồ Đại Thừa (nhân vật gốc, chương 9). |
| Băng Lão Thiết | Bang Lao Thiet, bang lao thiet | Thợ rèn Bến Cuối (Thiên Môn Hạ), rèn bộ đồ Độ Kiếp (nhân vật gốc, chương 10). |
| Chu Kiếm | Chu Kiem | Quan thủ ải Tiểu Phong Quan (nhân vật gốc, chương 9); CHỈ biến thể 'Chu Kiem' hoa chữ đầu. |
| Mạc Quy | Mac Quy | Kiếm nô già nhặt kiếm gãy ở đầm Kiếm Trạch (nhân vật gốc, chương 9); CHỈ biến thể 'Mac Quy' hoa chữ đầu; KHÔNG lẫn 'Quy Trầm'. |
| Vô Ngôn | Vo Ngon | Sa di Kim Cương Tự giữ tàn bia ở Kiếm Trạch (nhân vật gốc, chương 9); CHỈ biến thể 'Vo Ngon' hoa chữ đầu. |
| Hạ Tòng | Ha Tong | Đội trưởng tuần Tiểu Phong Quan (nhân vật gốc, chương 9); CHỈ biến thể 'Ha Tong' hoa chữ đầu. |
| Liệt Dương Tông | Liet Duong Tong, liet duong tong | Tông phái tử chiến ở Huyết Lương chi biến (nguồn, chương 5-6): tên tông trong truyện, KHÔNG phải tông môn của người chơi. |
| Huyết Sát Tông | Huyet Sat Tong, huyet sat tong | Tông phái dựng huyết trận giữ Uy Vân Kinh (nguồn, chương 6): tên tông trong truyện, KHÔNG phải tông môn của người chơi. |
| Vạn Tướng Hồ Vương | Van Tuong Ho Vuong, van tuong ho vuong | Trùm chương của Hồ Lâm Hải, Kim Đan, đội 3-4 người (lát Hồ-A2, #2038). |
| Ngọc Diện Hồ Cơ | Ngoc Dien Ho Co, ngoc dien ho co | Trùm nhỏ của Hồ Lâm Hải, Kim Đan (lát Hồ-A2, #2038). |
| Diêu Không | Dieu Khong, dieu khong | Thủ môn Vô Nhai Uyên, NPC mở cổng tháp 40 tầng ở Lạc Hà Trấn (issue #2055). |
| Hàn Lão Cô | Han Lao Co, han lao co | Trưởng trại Băng Ổ Trạm, biết luật cổ Giao (NPC Hàn Giao Lĩnh, chương 7; `docs/KICH_BAN_HAN_GIAO.md`; nguồn VKTT Asset nguồn 3). |
| Đỗ Tam | Do Tam, do tam | Thợ săn phường giao (NPC Hàn Giao Lĩnh, chương 7). |
| Liên Châu | Lien Chau, lien chau | Giao nhân bị xích, khóc ra ngọc lam (NPC Hàn Giao Lĩnh, chương 7). |
| Mạc Hải | Mac Hai, mac hai | Lái buôn neo thuyền ở Bãi Neo Đắm (NPC Hàn Giao Lĩnh, chương 7). |
| Thanh Lân Giao | Thanh Lan Giao, thanh lan giao | Giao con ven hồ Hàn Đàm (Hàn Giao Lĩnh); việc phụ 'Giao con thức dậy'. |
| Tiểu Hàn Giao | Tieu Han Giao, tieu han giao | Giao con ven hồ Hàn Đàm (Hàn Giao Lĩnh); việc phụ 'Giao con thức dậy'. |
| Ngư Nhân Thống Lĩnh | Ngu Nhan Thong Linh, ngu nhan thong linh | Trùm chương Hàn Giao Lĩnh (HG-01), Luyện Hư, thủ lĩnh Ngư Nhân, hệ thủy+kim; gọi Ngư Nhân Liệp Thủ (mục 121, #3478). |
| Trấn Uyên Giao | Tran Uyen Giao, tran uyen giao | Trùm chương Hàn Giao Lĩnh (HG-02), Luyện Hư, giao tinh anh, hệ băng+thủy; choáng Giao Long Ngâm (mục 121, #3478). |
| Hải Ca Ngư Cơ | Hai Ca Ngu Co, hai ca ngu co | Trùm chương Hàn Giao Lĩnh (HG-03), Luyện Hư, Ngư Nhân, hệ thủy+băng; Hải Ca Mê Hồn mê (mục 121, #3478). |
| Phúc Hải Giao | Phuc Hai Giao, phuc hai giao | Trùm chương Hàn Giao Lĩnh (HG-04), Luyện Hư, VUA Giao tộc, hệ thủy+băng; 'vảy tổ tiên rồng' phòng thủ (mục 121, #3478). |
| Giao Thủ Mộ | Giao Thu Mo, giao thu mo | Trùm chương Hàn Giao Lĩnh (HG-05), Luyện Hư, giao canh Mộ Rồng, hệ băng+thủy; tên do A chốt (mục 121, #3478). |
| Cát Lão | Cat Lao, cat lao | Lái buôn sa mạc ở Sa Ổ Trạm (Mê Hạt Hoang); râu bạc, gùi tre chuột cát, gậy chuông lạc đà (NPC gốc, #3871). |
| Cam Nhi | Cam Nhi | Người giữ giếng / ốc đảo ở Sa Ổ Trạm (Mê Hạt Hoang); khăn voan san hô, rót nước xuống cát thì mầm mọc (NPC gốc, #3871). |
| Đào Lăng | Dao Lang, dao lang | Kẻ đào mộ cải táng ở Sa Ổ Trạm (Mê Hạt Hoang); nam gầy bịt mặt, bản đồ da dê, xẻng (NPC gốc, #3871). |

---

## Thuật ngữ tham khảo (nguồn Vạn Kiếp Tu Tiên)

> **Tham khảo, KHÔNG enforce.** Phần này ghi cách gọi thuật ngữ của Vạn Kiếp Tu Tiên
> (nguồn `site/assets/content-ClG6Ha-i.json`, khoá `/content/meta/thuat_ngu.yaml`, 94
> thuật ngữ, bản Việt) tương ứng với Tiên Giới, giúp nhất quán khi viết nội dung (nhiệm
> vụ / NPC / mô tả). **KHÔNG** thêm vào `shared/src/glossary.ts` — nên KHÔNG bị test
> đồng bộ 2 chiều `glossary.test.ts` quét (câu đó chỉ kiểm các bảng 3 cột "Thuật ngữ
> chuẩn" / "Địa danh" / "Tên chính"). Chữ hiển thị vẫn tuân "Quy ước đặt tên" phía dưới.
> Mỗi thuật ngữ: cách gọi Tiên Giới · nghĩa · ví dụ câu · chú thích (khi cách gọi của
> Vạn Kiếp khác, hoặc lưu ý dễ lẫn). Ghi nguồn ở `docs/NGUON_NOI_DUNG.md` mục 3. Issue #2029.
>
> **Đợt 1: Nền tảng tu luyện** (cảnh giới, thân thể, tâm thức — 27 thuật). **Đợt 2:
> Tông môn & đệ tử** (chức danh, bậc đệ tử, cơ sở tông — 21 thuật). **Đợt 3: Đan dược
> & Phù lục** (7). **Đợt 4: Chiến đấu & Pháp bảo** (17). **Đợt 5: Yêu tộc & Thế cục**
> (9). **Đợt 6: Không gian & Luân hồi** (7). **Đợt 7: Tiền tệ & Vật phẩm** (4). **Đợt
> 8: Phường thị** (1) — đủ 94 thuật. Bốn cảnh giới Luyện Khí / Trúc Cơ / Nguyên Anh /
> Hóa Thần đã có ở bảng "Cảnh giới" (mục Thuật ngữ chuẩn); VKTT "Kết Đan" = hàng
> "Kim Đan"; VKTT "chưởng môn" = hàng "Tông chủ".

| Thuật ngữ Tiên Giới | Nghĩa | Ví dụ câu | Chú thích |
|---|---|---|---|
| cảnh giới | Bậc tu luyện; càng cao càng mạnh, càng thọ. | "Đây mới là bước đầu của cảnh giới tu tiên." | Nguồn chỉ liệt tới Hóa Thần; Tiên Giới có đủ 10 bậc tới Độ Kiếp. |
| tu vi | Công lực tích luỹ được; đầy thanh thì đột phá. | "Tu vi đầy, chỉ còn chờ đột phá." | |
| thọ nguyên | Số năm được sống; hết thì chết (tọa hóa). | "Hết thọ nguyên, ngồi mà hóa." | Lên cảnh giới cao thì thọ tăng. |
| bế quan | Đóng cửa ngồi tu một thời gian để tăng tu vi. | "Ở lại động phủ bế quan ba năm." | |
| lịch luyện | Kinh nghiệm ngoài đời (trận mạc, đường xa); bế quan tiêu dần. | "Ra hành tẩu tích luỹ lịch luyện." | |
| ngưng trệ | Tu vi bế quan không tiến (còn chừng ba phần mười); ra trận / đi xa thì hồi. | "Ngồi mãi một chỗ sẽ ngưng trệ." | |
| phúc phận | Lợi lộc từ miếu, trà lâu, thỉnh giáo… có trần mỗi đại cảnh giới. | "Phúc phận mỗi cảnh giới có hạn." | |
| đột phá | Vượt lên cảnh giới cao hơn khi tu vi đã đầy; có thể thất bại. | "Đột phá Trúc Cơ có thể thất bại." | |
| bình cảnh | Chỗ tắc trước đại cảnh giới, nuốt bớt tỉ lệ đột phá. | "Bình cảnh Kim Đan khắt khe hơn Trúc Cơ." | |
| linh khí | Khí trời đất mà người tu hút vào để tu luyện. | "Hút linh khí vào đan điền." | |
| linh lực | Sức mạnh trong người tu sĩ, dùng để ra chiêu. | "Chiêu thức tiêu tốn linh lực." | |
| đan điền | Chỗ dưới rốn, nơi linh lực tụ lại. | "Linh lực tụ ở đan điền." | |
| kinh mạch | Đường dẫn linh lực trong người. | "Kinh mạch thông thì tu nhanh." | |
| linh căn | Tư chất bẩm sinh để tu tiên; tốt thì tu nhanh. | "Linh căn tốt, một năm bằng người thường mười." | |
| căn cốt | Thể chất, xương cốt trời cho; ảnh hưởng tốc độ tu luyện. | "Căn cốt cường kiện, chịu đựng tốt." | |
| thể chất | Kiểu thân thể đặc biệt. | "Thể chất hiếm gặp." | Nguồn: quyết định hình lưới kinh mạch. |
| đạo cơ | Nền móng xây lúc Trúc Cơ; tốt thì đường sau dễ đi. | "Đạo cơ vững, đường sau dễ đi." | |
| tâm ma | Ma chướng sinh từ lòng, hiện ra lúc đột phá lớn. | "Đấu tâm ma khi đột phá." | |
| ngộ đạo | Bỗng hiểu ra lẽ trời đất; cần để lên Hóa Thần. | "Ngộ đạo mới bước vào Hóa Thần." | |
| cơ duyên | Dịp may hiếm có (gặp bảo vật, cao nhân, bí kíp). | "Gặp cao nhân chỉ điểm là cơ duyên." | |
| nhân quả | Việc mình làm sẽ quay lại với mình, sớm hay muộn. | "Nhân quả tuần hoàn." | |
| tọa hóa | Người tu chết khi hết thọ (ngồi mà mất). | "Lão sư thúc tọa hóa trong động." | |
| nhập định | Ngồi yên, thu tâm vận công. | "Nhập định vận công." | |
| cấm chế | Lớp phép bày quanh một chỗ (cửa động, hòm đồ, bí cảnh) để ngăn người lạ vào hoặc báo động. | "Cấm chế che miệng động." | |
| thần thức | Giác quan tinh thần của tu sĩ, dò được người và vật quanh; cảnh giới cao nhìn thấu kẻ thấp. | "Thần thức trải rộng cả trấn." | |
| khí huyết | Máu, sức sống; về 0 là thua trận. | "Khí huyết cạn dần." | |
| Kim Đan | Bậc thứ ba; linh lực ngưng thành viên kim đan trong bụng. | "Linh lực ngưng thành kim đan." | Vạn Kiếp gọi "Kết Đan"; Tiên Giới dùng "Kim Đan". |
| tông môn | Nhóm tu sĩ có thầy trò, cấp bậc, đất riêng; vào tông có chỗ học, chỗ dựa. | "Rời nhà tới lập tông môn từ một thầy." | VKTT có cách gọi khác "sơn môn" / "môn phái"; Tiên Giới dùng "tông môn" (`shared/src/sect.ts`). |
| tán tu | Tu sĩ tu luyện một mình, không thuộc tông môn nào. | "Gặp một tán tu lang thang giữa đường." | |
| đồng môn | Người cùng tông môn (cùng thầy, cùng phái). | "Lễ phép chào đồng môn khi vào đường." | |
| Tạp dịch | Bậc thấp nhất trong tông, làm việc vặt. | "Mới vào tông, phong Tạp dịch làm việc vặt." | Game chỉ có ba chức (Tông chủ / Trưởng lão / Đệ tử); đây là bậc chi tiết của nguồn. |
| Ngoại môn | Đệ tử vòng ngoài của tông. | "Ngoại môn đệ tử học nghề trước khi chính danh." | |
| Nội môn | Đệ tử chính thức, được học nhiều hơn ngoại môn. | "Thăng nội môn, được truyền tâm pháp." | |
| Chân truyền | Đệ tử được thầy truyền hết nghề, người kế thừa của tông. | "Là chân truyền, hắn nắm hết bí quyết phái." | |
| Chấp sự | Người lo việc vặt hằng ngày của tông (giao việc, ghi công). | "Chấp sự ghi công tích cho từng đệ tử." | |
| Chấp pháp | Người giữ luật trong tông, bắt kẻ phạm tội. | "Chấp pháp xử kẻ phá luật." | |
| Khách khanh | Người ngoài được tông mời làm khách, có lương, không phải đệ tử. | "Mời cao nhân làm khách khanh trợ giúp." | |
| Trưởng lão | Người có tiếng nói lớn trong tông, chỉ dưới Tông chủ. | "Trưởng lão phân công đệ tử trừ yêu." | Game rank (`truong_lao` trong `shared/src/sect.ts`). |
| Tông chủ | Người đứng đầu tông môn. | "Tông chủ mở kho đồ chia thưởng." | VKTT gọi "chưởng môn"; Tiên Giới dùng "Tông chủ" (rank `chu` trong `shared/src/sect.ts`). |
| cống hiến | Điểm làm việc cho tông, đổi đồ ở bảo khố / Tàng Kinh Các; tiêu thì mất. | "Cống hiến tích được đổi một quyển công pháp." | Game: kiếm từ nhiệm vụ tông, có trần ngày. |
| công tích | Thành tích tích lũy với tông, dùng xét thăng cấp; KHÔNG mất khi tiêu cống hiến. | "Công tích tăng, được thăng chức." | Game M8: `Player.sect.points`. |
| đại bỉ | Kỳ thi đấu võ lớn giữa các đệ tử trong tông, vài năm một lần; thắng được thưởng và tiếng tăm. | "Đến kỳ đại bỉ, đệ tử các đường tranh giải." | |
| Tàng Kinh Các | Thư viện của tông, nơi đổi công pháp. | "Vào Tàng Kinh Các đổi một quyển đấu pháp." | |
| bảo khố | Kho báu của tông, đổi đồ bằng cống hiến. | "Rút một pháp bảo từ bảo khố." | Game nội bộ gọi "kho đồ" (`shared/src/sect.ts`). |
| động phủ | Hang hoặc nhà riêng của tu sĩ để tu luyện. | "Về động phủ bế quan ba năm." | |
| linh mạch | Mạch đất có linh khí đậm, tu luyện ở đó nhanh hơn. | "Đứng gần linh mạch, tu vi tăng nhanh." | |
| phản môn | Bỏ tông môn trái luật; bị coi là phản đồ và truy bắt. | "Phản môn là phản đồ, cả thiên hạ truy nã." | |
| truy nã | Bị truy bắt (trên bảng truy nã). | "Tên trên bảng truy nã, ai bắt được có thưởng." | |

**Đợt 3: Đan dược & Phù lục** (luyện đan, phù bùa — 7 thuật).

| Thuật ngữ Tiên Giới | Nghĩa | Ví dụ câu | Chú thích |
|---|---|---|---|
| linh dược | Cây thuốc có linh khí, nguyên liệu luyện đan. | "Vào rừng tìm linh dược luyện đan." | |
| yêu tài | Nguyên liệu lấy từ xác yêu thú (da, nanh, xương…). | "Da hổ, nanh sói đều là yêu tài." | Danh từ chung (nguyên liệu), chữ đầu thường theo quy ước đặt tên. |
| yêu đan | Viên đan trong bụng yêu thú tu luyện lâu năm, rất quý. | "Bắt được yêu đan là trúng mánh." | |
| bí phương | Công thức luyện đan (cần gì, bao nhiêu, lửa thế nào). | "Mỗi lò giữ riêng bí phương." | VKTT còn viết "đan phương"; Tiên Giới dùng "bí phương". |
| hỏa hầu | Cách giữ lửa khi luyện đan: lửa văn (nhỏ đều), lửa vũ (lớn mạnh). | "Luyện đan hỏng vì sai hỏa hầu." | |
| đan phòng | Phòng luyện đan trong tông môn. | "Đóng đan phòng ba ngày liên tục." | |
| phù lục | Bùa vẽ bằng chu sa có phép. | "Túi phù lục phòng thân." | |

**Đợt 4: Chiến đấu & Pháp bảo** (chiến đấu, đồ phép — 17 thuật; 14 mới, 3 lặp Đợt 1: khí huyết / linh lực / linh khí, kèm góc nhìn cơ chế game).

| Thuật ngữ Tiên Giới | Nghĩa | Ví dụ câu | Chú thích |
|---|---|---|---|
| khí huyết | Máu, sức sống; về 0 là thua trận. | "Khí huyết cạn dần, cần hồi ngay." | Game: HP. |
| linh lực | Sức mạnh trong người tu sĩ, dùng để ra chiêu. | "Ra chiêu là tốn linh lực." | Game: MP; VKTT còn viết "chân khí". |
| linh khí | Khí trời đất hút vào để tu luyện. | "Đứng gần linh khí dày, tu nhanh." | Trừu tượng hơn "linh lực"; Đợt 1 đã có. |
| pháp khí | Đồ vật có phép (kiếm, ấn, chuông…) dùng đánh hoặc đỡ. | "Rút pháp khí ra nghênh chiến." | Trang bị phép nói chung. |
| pháp bảo | Pháp khí cấp cao, mạnh hơn hẳn. | "Pháp bảo bảo phẩm hiếm khi gặp." | Cấp cao hơn pháp khí. |
| công pháp | Bí kíp dạy cách tu luyện. | "Mỗi tông giữ riêng công pháp." | VKTT: `cong_phap` (khoá nguồn; KHÔNG phải id game). |
| tâm pháp | Công pháp tu luyện bên trong, tăng chỉ số. | "Tâm pháp tăng tu vi mỗi ngày." | VKTT: `tam_phap` (khoá nguồn; KHÔNG phải id game). |
| đấu pháp | Công pháp dùng để đánh, cho thêm chiêu trong trận. | "Học đấu pháp mới mở thêm chiêu." | VKTT: `dau_phap` (khoá nguồn; KHÔNG phải id game). |
| thần thông | Phép lạ của tu sĩ cao cấp. | "Cảnh giới cao mới dùng được thần thông." | |
| phản phệ | Linh lực đi ngược, tự làm mình bị thương. | "Dùng sai thủ đoạn sẽ bị phản phệ." | |
| hộ thuẫn | Lớp chắn đỡ đòn trước khí huyết, tới lượt kế thì tan. | "Giữ hộ thuẫn qua đòn này." | Game: khiên; có chiêu giữ vài lượt. |
| huyết độn | Đốt thọ nguyên để chạy thoát chắc chắn. | "Bị dồn quá mức, đành huyết độn." | Chạy đã giao chiến thì mang thêm một bậc thương. |
| thiêu đốt thọ nguyên | Đổi năm sống lấy sức mạnh bùng bốn lượt: linh lực đầy, đòn nặng gấp đôi. | "Thiêu đốt thọ nguyên, bùng sức mạnh." | VKTT mô tả dài; Tiên Giới gọi gọn "thiêu đốt". |
| quyền cước | Đánh tay chân không tốn linh lực; lượt nào chưa ra đòn thì kết lượt tự đánh. | "Không còn linh lực, đánh quyền cước." | Đòn thường mặc định. |
| lôi đài | Đài đấu võ. | "Thách đấu trên lôi đài." | |
| trận pháp | Phép bày bằng cờ, đá, bùa để bảo vệ hoặc vây hãm. | "Vào trận pháp là khó thoát." | |
| uy áp | Khí thế cảnh giới cao đè người dưới; từ Nguyên Anh, chênh cảnh giới làm bên thấp gây ít sát thương hơn và chịu nhiều hơn. | "Uy áp Nguyên Anh đè xuống." | VKTT: hệ số trên thẻ địch (chênh cảnh giới); KHÔNG có ở Tiên Giới. |

**Đợt 5: Yêu tộc & Thế cục** (phe phái, quan hệ xã hội — 9 thuật).

| Thuật ngữ Tiên Giới | Nghĩa | Ví dụ câu | Chú thích |
|---|---|---|---|
| yêu tộc | Loài yêu (thú tu luyện thành tinh) và đất của chúng. | "Yêu tộc Hồ Lâm Hải gây rối biên cương." | Game: các bản đồ yêu tộc (Hồ / Xà / Hùng…). |
| chính đạo | Phe tu tiên theo lẽ phải. | "Chính đạo liên thủ trừ ma." | |
| ma đạo | Phe tu tiên dùng cách tà ác (hút máu, luyện hồn…) để mạnh nhanh. | "Ma đạo hại người để tu." | VKTT còn viết "tà tu"; Tiên Giới dùng "ma đạo". |
| thế gia | Dòng họ tu tiên lâu đời, có thế lực ở một vùng. | "Thế gia Bắc Minh thế lực lớn." | |
| thế cục | Chuyện lớn đang xảy ra ở một nơi (chiến tranh, hội chợ…), có hạn ngày. | "Thế cục ở Uy Vân Kinh đang nóng." | VKTT: bảng Thế cục; KHÔNG có ở Tiên Giới. |
| nhân mạch | Những người mình quen: bạn, thù, thầy. | "Cứu người hôm nay, nhân mạch rộng thêm." | VKTT: bảng Nhân mạch; KHÔNG có ở Tiên Giới. |
| thiên kiêu | Thiên tài trẻ tuổi nổi danh một thời. | "Thiên kiêu trẻ tuổi, một đời phong vân." | |
| đạo lữ | Vợ chồng cùng tu tiên. | "Cùng đạo lữ hành tẩu giang hồ." | |
| song tu | Hai người cùng tu luyện, giúp nhau tiến bộ. | "Song tu tăng tiến nhanh hơn." | |

**Đợt 6: Không gian & Luân hồi** (địa điểm đặc biệt, vòng đời — 7 thuật).

| Thuật ngữ Tiên Giới | Nghĩa | Ví dụ câu | Chú thích |
|---|---|---|---|
| bí cảnh | Vùng đất kín có kho báu và nguy hiểm, lâu lâu mới mở. | "Bí cảnh mở, vào tranh thủ." | Game: bí cảnh (thưởng + lượt ngày). |
| di tích | Chỗ còn sót lại của người xưa. | "Di tích cổ đầy bẫy." | |
| tử địa | Nơi quá nguy hiểm so với cảnh giới hiện tại; vào dễ chết. | "Vào tử địa là mười chín chết." | |
| linh áp | Sức ép của linh khí ở một vùng hay từ người cảnh giới cao; kẻ yếu không chịu nổi. | "Linh áp nơi đây đè nặng." | VKTT: trong trận xem "uy áp" (hệ số chênh cảnh giới); KHÔNG có ở Tiên Giới. |
| luân hồi | Chết rồi đầu thai sang kiếp mới. | "Luân hồi mở lại từ kiếp trước." | Game: chơi lại với điểm mở khóa từ kiếp trước. |
| Vong Xuyên | Con sông ở cõi chết, nơi linh hồn qua trước khi đầu thai. | "Qua Vong Xuyên mới đầu thai." | Tên riêng Tiên Giới; bảng thuật ngữ chuẩn đã có (bến đò Hoàng Tuyền). |
| tiên lộ | Con đường tu thành tiên; trong nguồn là danh sách thành tựu qua các kiếp. | "Tiên lộ dài đằng đẵng." | VKTT: danh sách thành tựu qua các kiếp; KHÔNG có ở Tiên Giới. |

**Đợt 7: Tiền tệ & Vật phẩm** (tiền, cơ chế đan, phẩm đặc biệt — 4 thuật; yêu tài / yêu đan / linh dược đã ở Đợt 3, KHÔNG lặp).

| Thuật ngữ Tiên Giới | Nghĩa | Ví dụ câu | Chú thích |
|---|---|---|---|
| linh thạch | Đá chứa linh khí, là tiền của giới tu tiên. | "Trả ba mươi linh thạch mua một quyển." | Game: ví Linh thạch (`wallet`). |
| dược kháng | Dùng mãi một loại thuốc thì dược lực yếu dần; đổi loại khác thì thấm lại. | "Đổi đan khác tránh dược kháng." | VKTT: đan cùng công dụng chung mức nhờn, viên sau chỉ còn chừng sáu phần mười; KHÔNG có ở Tiên Giới. |
| tâm đã lặng | Trà, hương, đan an thần hạ tâm ma; dùng dồn một loại thì lần sau chỉ còn sáu phần mười tác dụng. | "Uống trà tâm đã lặng để tĩnh tâm." | VKTT: để tâm động lại, cứ hai năm mức lặng vơi một nửa; KHÔNG có ở Tiên Giới. |
| nghịch thiên | Phẩm cao nhất của vật phẩm, trái ý trời; có thể theo người qua kiếp sau. | "Bảo vật nghịch thiên nghìn năm một kẻ." | Phẩm cấp đặc biệt, không nằm trong thang Phàm/Linh/Bảo/Tiên/Thần phẩm. |

**Đợt 8: Phường thị** (chợ búa — 1 thuật).

| Thuật ngữ Tiên Giới | Nghĩa | Ví dụ câu | Chú thích |
|---|---|---|---|
| phường thị | Chợ của người tu tiên, mua bán linh thạch, đan dược, pháp khí. | "Ra phường thị bán yêu tài." | Ở Tiên Giới tương ứng chợ trấn / mua bán với NPC bán hàng. |

---

## Quy ước đặt tên

> Lấy mẫu từ dữ liệu hiện có (`shared/src/items.ts`, `skills-*.ts`, `game.ts` quái,
> `npcs.ts`); quy tắc dưới là cái mọi người **đang theo**, KHÔNG bịa. Thêm loại tên
> mới thì thêm mục ở đây. Issue #1199.

### Hoa / thường

- **Thuật ngữ, chiêu, đan, phù, trang bị, quái, NPC, địa danh** — viết hoa chữ cái
  đầu MỌI từ (title case): "Hồi Huyết Đan", "Liệt Diễm Chưởng", "Xích Mãng Kiếm",
  "Hắc Hổ", "Lâm Thanh Tùng", "Hắc Phong Cốc".
- **Nguyên liệu (vật liệu thường)** — danh từ chung, chữ đầu **thường**, chỉ chữ chỉ
  loài đôi khi hoa: "Lông thỏ", "Nanh sói", "Da hổ", "Vảy mãng", "Sương mao",
  "Quy giáp", "Độc nang". (Khác đan: đan luôn title case vì là danh từ riêng của
  một loại thuốc.)
- **`id` luôn `snake_case` roman hoá KHÔNG dấu** — `hoi_huyet_dan`, `nanh_soi`,
  `liet_diem_chuong`. `id` KHÔNG hiển thị, nhưng giữ nhất quán để tra bảng dễ.

### Hậu tố chiêu thức (theo phong cách võ học)

Tên chiêu = [biểu tượng / nguyên tố] + [dáng] + **hậu tố chỉ loại hình**. Dùng đúng
một hậu tố chuẩn, đừng mô tả dài thay thế. Các hậu tố đã có trong dữ liệu:

> Bảng 2 cột (KHÔNG quét bởi test đồng bộ GLOSSARY — chỉ quét bảng 3 cột thuật
> ngữ): hậu tố ghi kèm nghĩa trong ngoặc.

| Hậu tố (nghĩa) | Ví dụ |
|---|---|
| Kiếm (kiếm) | Thanh Vân Kiếm Khí, Thu Thủy Kiếm Ảnh, Vạn Kiếm Quy Tông |
| Quyền (đấm) | Liệt Địa Nhất Quyền |
| Chưởng (bàn tay) | Liệt Diễm Chưởng, Thiết Sa Chưởng, Hàn Băng Nhất Chưởng, Hồi Phong Liên Chưởng |
| Chỉ (ngón tay) | Huyết Ảnh Chỉ, Đoạn Trường Chỉ Pháp |
| Ấn (triệu hồi / áp) | Hộ Thân Ấn, Xích Diễm Ấn, Hàn Băng Ấn (thường là pháp bảo) |
| Phù (phù) | Xích Tước Phù, Hỏa Đạn Phù |
| Thuật (thuật) | Phi Thoa Thuật |
| Tán (vũ khí nhỏ) | Thực Giáp Tán |
| Công (khẩu quyết) | Bàn Thạch Hộ Thể Công, Ngũ Chướng Huyền Công, Huyết Trảo Công |
| Quyết (kinh quyển) | Thanh Vân Kiếm Quyết, Điện Mâu Quyết, Phượng Cầu Hoàng Quyết |
| Lục (sách ghi) | Xích Tước Phù Lục |
| Pháp (phương pháp) | Nhiếp Hồn Đại Pháp, Hóa Huyết Đại Pháp, Chấn Hồn Lôi Pháp |
| Kinh (sách) | Độc Đằng Phục Kinh, Liên Châu Lôi Kinh |
| Đồ (biểu đồ) | Liệt Diễm Trận Đồ |
| Trận (thành trận) | Liệt Diễm Trận, Thiên La Lôi Trận |
| Hống (tiếng kêu) | Sư Tử Hống |
| Thủ (tay pháp) | Cầm Long Thủ, Triền Xà Thủ |
| Kình (lực đấm) | Hủ Thủy Kình |
| Kích (đòn đánh) | Phá Sơn Nhất Kích |
| Trảm (chém) | Phân Nhạc Trảm |

> **Kinh quyển (`bookName`)** thường = tên chiêu + hậu tố `Kinh / Quyết / Công /
> Pháp / Lục / Đồ` (vd chiêu "Xích Tước Phù" → quyển "Xích Tước Phù Lục"; chiêu
> "Phá Sơn Nhất Kích" → quyển "Phá Sơn Quyền Kinh").

### Quái

2–4 từ, [đặc điểm màu / loại] + [loài]: "Linh Thố", "Hôi Lang", "Hắc Hổ", "Xích
Mãng", "Sương Hồ", "Thạch Quy", "Độc Thiềm", "Hắc Giao", "Hàn Lang", "Phong Nha",
"Cốt Tượng", "Độc Tước". **Trùm** thêm danh xưng "Vương": "Thiên Hàn Vương",
"Linh Hư Yêu Vương", "Phân Thân Yêu Vương".

### Độ dài hiển thị tối đa (đo từ dữ liệu thật)

Số chữ hiển thị (đã trừ dấu thanh). Đây là hướng dẫn **mềm** theo bố cục hiện tại
(thanh chiêu, tooltip túi, tag quái, danh xưng NPC) — CHƯA có test bắt cứng:

| Loại | Độ dài (dài nhất hiện có; nên giữ) |
|---|---|
| Đan / phù / trang bị (túi, tooltip) | dài nhất 20 ("Thượng Hồi Huyết Đan"); giữ ≤ ~20 |
| Chiêu (thanh chiêu, tooltip) | dài nhất 21 ("Phượng Minh Cầu Hoàng", "Hồi Phong Liên Chưởng"); ≤ ~24, ưu tiên ≤ 20 |
| Kinh quyển (`bookName`) | dài nhất 24; ≤ ~24 |
| Tên / danh xưng NPC | dài nhất 22 ("Trạm trưởng Vọng Sương"); ≤ ~22 |
| Quái (tag trên đầu, tooltip) | dài nhất 19 ("Phân Thân Yêu Vương"); ≤ ~20 |

> Vượt ~24 thì rút gọn (bỏ tính từ thừa) thay vì để tràn tooltip.

### Ví dụ đúng / sai

| Loại | Đúng | Sai | Vì sao |
|---|---|---|---|
| Đan | Hồi Huyết Đan | hồi huyết đan | đan là thuật ngữ, title case |
| Nguyên liệu | Nanh sói | Nanh Sói | vật liệu là danh từ chung, chữ đầu thường |
| `id` đan | `hoi_huyet_dan` | `HồiHuyetDan` / `hoi_huyết_đan` | `id` snake_case KHÔNG dấu, KHÔNG hiển thị |
| Chiêu | Liệt Diễm Chưởng | Liệt Diễm chiêu lửa | dùng hậu tố chuẩn "Chưởng", KHÔNG mô tả dài |
| Chiêu `id` | `liet_diem_chuong` | `LiệtDiemChuong` | snake_case KHÔNG dấu |
| Quái | Xích Mãng | xích mãng | quái viết title case |
| Trùm | Thiên Hàn Vương | Thiên Hàn vua | "Vương" là danh xưng cố định, KHÔNG dịch |

---

## Văn phong

> Giọng chung: văn mạch tu tiên kinh điển — gọn, hàm súc, KHÔNG hiện đại, KHÔNG
> hoa mỹ rườm rà. Lời thoại NPC ngắn (mỗi NPC ~5 dòng), mỗi câu một ý. Mô tả sự
> kiện (dữ liệu `ambush-data.ts`) ngôi ba, có chữ "ngươi", KHÔNG đặt tên nhân vật
> phụ. Issue #1199.

### Xưng hô theo loại nhân vật

| Loại nhân vật | Tự xưng | Gọi người chơi | Giọng | Ví dụ (thật / viết mới hợp phong cách) |
|---|---|---|---|---|
| **Trưởng trấn / Trạm trưởng / Trưởng lão** (người đứng đầu, giữ gìn) | "ta" (già thì "lão phu") | "đạo hữu" (tôn trọng) hoặc "ngươi" (khi dặn việc) | điềm tĩnh, che chở | *"Có việc gì cứ tới tìm ta."* (Trưởng trấn Lâm Thanh Tùng) — *"Kim Đan mới dám đi sâu... Có việc thì nói với ta."* (Trạm trưởng Vọng Sương) |
| **Lão dược sư / Lão đan sư / Lão phù sư** (thợ cả, hiền) | "lão phu" / "ta" (**Hà lão là NỮ** từ 21/12/2026, QUYET_DINH_M3 mục 89: "lão thân" / "ta", người khác gọi "bà ấy"; KHÔNG "lão phu", "ông ấy") | "ngươi" (bề trên dạy dỗ) xen "đạo hữu" | từ tốn, nhắc nhở | *"Mang da lông yêu thú tới, lão thân luyện cho ngươi vài viên."* (Hà lão, dược sư nữ) — *"Mang nguyên liệu yêu thú tới, ta sẽ nấu cho ngươi viên hộ đạo đúng cảnh giới của mình."* (Lão đan sư Mộc Diên) |
| **Thợ rèn** | "ta" | "ngươi" | cứng cỏi, thực dụng | *"Lò đã đỏ lửa. Mang nanh, da, vảy yêu thú tới đây, ta rèn cho ngươi món ra hồn."* (Thiết Ngưu) |
| **Lái buôn** | "ta" | "ngươi" / "đạo hữu" | tính toán, trả giá; nhắc đối thủ bằng "hắn / hắn ta" | *"Thu được gì cứ bán cho ta... ta trả giá công bằng."* (Phó Quang) — *"Xuống Âm Sương thì tìm Phó Quang, hắn mua bán dưới đầm giỏi không kém ta."* |
| **Đệ tử** (tu sĩ trẻ, tông môn) | "ta" / "tiểu hữu" / "tại hạ" | "trưởng lão" / "đạo hữu" | kính cẩn, xông pha | *"Trưởng lão giao tiểu hữu ra trừ hổ, tiểu hữu dám nhận."* (viết mới — danh vị Tông chủ / Trưởng lão / Đệ tử, `sect.ts`) |
| **Tán tu** (tu sĩ lang thang) | "ta" | "đạo hữu" | tự do, từng trải | *"Gặp đạo hữu giữa đường là duyên, lấy hết đan dược ta còn lại chia đôi đi."* (viết mới) |
| **Tà tu / Ma tu** (phản diện) | "ta" (kẻ khác gọi "hắn") | "đồng đạo" (giả tạo) hoặc "ngươi" (khinh thường) | đe doạ, tàn nhẫn, mỉa mai | *"Đồng đạo cứ chọn một đứa, coi như quà gặp mặt."* (Ma tu tế huyết trì) — *"Đường này qua lại phải nộp mạng, hoặc nộp tiền."* (Trại chủ sơn trại) — *"Qua ải nộp hai mươi linh thạch. Không có thì ở lại giữ tường một đêm."* (thủ ải) |
| **Yêu thú biết nói** (quái cổ xưa) | "ta" / không xưng | "kẻ sống" / "ngươi" | giọng cũ, ngắn, lạnh | *"Dưới này là mộ, kẻ sống không được qua."* (Giao thủ mộ, `ambush-data.ts`) |

### Giọng mô tả vật phẩm (`desc`)

Gọn, chức năng, nêu rõ **tác dụng + số**; KHÔNG kể chuyện, KHÔNG hoa mỹ.

- Đan / phù / trang bị: *"Hồi 40% khí huyết."*, *"Hồi 50% linh lực."*, *"Tăng 5%
  thanh tu vi của bậc hiện tại (tối đa 300 tu vi mỗi viên)."*
- Nguyên liệu: một câu nêu nguồn / gốc: *"Lông mềm của Linh Thố."*

### Ví dụ đúng / sai (văn phong)

| Sai | Đúng — và vì sao |
|---|---|
| "Ok đạo hữu, ta cho ngươi đồ tốt nè!" | "Đồ tốt ta có sẵn, đạo hữu cần thì nói." — "ok" là từ hiện đại (xem Từ cấm), giọng điềm tĩnh |
| "Item này level cao lắm bro" | "Đồ này bảo phẩm, cảnh giới cao mới dùng được." — KHÔNG "item" / "level" / "bro"; dùng "phẩm cấp" / "cảnh giới" |
| "Ta là boss ở đây đấy" | "Ta giữ trạm này bao năm." — KHÔNG gọi mình là "boss"; xưng "ta" + chức danh |
| "Mang đồ tới ta cho ngươi rất nhiều kinh nghiệm wow" | "Mang nguyên liệu yêu thú tới, ta luyện cho ngươi đan." — KHÔNG "wow" / cảm thán hiện đại; gọn, nêu rõ trao đổi |

## Từ cấm

> Khác ba bảng trên (thuật ngữ **chuẩn** cần viết ĐÚNG): đây là danh sách chữ **cấm tuyệt đối**
> trong NỘI DUNG GAME — KHÔNG có dạng viết nào hợp lệ. Máy đọc được ở `shared/src/glossary-banned.ts`
> (`BANNED_TERMS` + `bannedViolations(text)`); bảng dưới viết tay khớp, thêm chữ cấm thì thêm dòng trong
> module đó rồi cập nhật bảng này. Issue #1199.

**Phạm vi áp dụng (quan trọng — tránh dương tính giả):** CHỈ áp cho NỘI DUNG GAME (hội thoại NPC, tên
vật phẩm / chiêu / quái / NPC / trùm, mô tả, lời nhiệm vụ...). **KHÔNG** áp cho chú thích tác quyền,
`CREDITS.md`, `docs/NGUON_NOI_DUNG.md`, hay chính các tệp test (nơi nêu tên cấm để cấm / kiểm chúng —
ví dụ `no-foreign-names.test.ts` và `glossary-banned.test.ts` được loại khỏi bộ quét tên ngoại lai).
Dev F nối `bannedViolations` vào `npm run check:content` (Phần 3 #1200) chỉ quét chữ hiển thị game theo phạm vi này.

### Tên riêng của truyện / game khác (cấm)

> Thế giới Tiên Giới giữ nguyên; KHÔNG mượn nhân vật, tông phái, quốc gia của truyện / game KHÁC làm của
> Tiên Giới (AGENTS.md "Asset nguồn 3"). **Từ 25/11/2026 (QUYET_DINH_M3 mục 75, #1462) tên của Vạn Kiếp Tu Tiên
> (Thanh Vân Môn, Bắc Minh, Huyền Vũ Môn, Kim Đạo Tự, Đan Hà Cốc... cùng cốt truyện, địa danh, nhân vật, quốc gia)
> ĐƯỢC dùng và KHÔNG còn nằm trong bảng cấm**; chúng có mặt ở các bảng thuật ngữ chuẩn phía trên khi đã vào mạch
> truyện (`docs/COT_TRUYEN.md`). Vẫn cấm tên của game / truyện KHÁC: ví dụ người dùng trong issue #1199 và danh sách
> `FOREIGN_NAMES` ở `client/src/no-foreign-names.test.ts`.

| Chữ cấm | Lý do |
|---|---|
| Hàn Lập | nhân vật của tiên hiệp khác (Phàm Nhân Tu Tiên) |

> CHƯA phủ hết — gặp rò rỉ mới (tên nhân vật / tông phái truyện khác) thì THÊM dòng vào `BANNED_TERMS`,
> đừng bịa danh sách rộng không có bằng chứng. Matcher KHÔNG phân biệt hoa / thường nên mọi cách viết đều bị bắt.

> **Chiêu thức giữ lối nói trung tính:** bộ chiêu ở `skills-*.ts` không dùng tên riêng của Vạn Kiếp (test
> `skills-kim-tho.test.ts` canh bằng `VKTT_PROPER`, KHÔNG sửa theo mục 75). Chiêu `thanh_van_kiem_khi` (`Thanh Vân Kiếm Khí` /
> `Thanh Vân Kiếm Quyết` / `Thanh Vân Vạn Kiếm Quyết`, đã vào hồ sơ lưu) giữ nguyên tên hiển thị; đổi chỉ khi người
> dùng yêu cầu (Dev A, PR #1408).

### Từ hiện đại lạc văn phong (cấm, nhất là trong lời thoại)

| Chữ cấm | Nên dùng thay |
|---|---|
| ok | được / vâng / phải vậy |
| level | cấp / cảnh giới |
| boss | trùm |

> Matcher khớp ranh giới từ nên KHÔNG báo oan chữ hợp lệ chứa chuỗi con (vd "ok" KHÔNG bám "book";
> "hàn" / "lập" riêng lẻ KHÔNG bám "Hàn Lập").

**Chữ Hán / CJK KHÔNG liệt kê ở đây:** đã bị `ngon-ngu.test.ts` (quy tắc a) chặn trên TẤT CẢ chữ hiển thị
game — nối trùng chỉ dư thừa. Bộ từ cấm này chỉ lo tên riêng Latinh + từ hiện đại.
