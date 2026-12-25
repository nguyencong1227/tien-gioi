# Vùng ẩn truyền thừa — phần G: khảo sát cách giấu / bố trí (nguồn VKTT) cho `docs/VUNG_AN.md` (#2655)

> **TRẠNG THÁI:** DRAFT (docs-only, Dev G — nội dung/dữ liệu). Phần khảo sát của G cho bước 1 của #2655 (yêu cầu #1: "nơi đặt truyền thừa được giấu và bố trí ra sao, cách vô tình đi vào, điều kiện vào, nguy hiểm bên trong"; chữ nguyên văn chỉ lấy từ Vạn Kiếp Tu Tiên, ghi nguồn ở `docs/NGUON_NOI_DUNG.md`). Đây là **phần G** để ghép vào `docs/VUNG_AN.md` (A chốt vùng mẫu, PR #2798) cùng **phần E** (`docs/VUNG_AN_E_DE_XUAT.md`, PR #2788). KHÔNG ghi đè `docs/VUNG_AN.md`; chờ A/E chốt gộp.
>
> **Căn cứ:** `QUYET_DINH_M3` mục 96.6 + 98.1; cơ chế kỹ thuật ở `docs/THIET_KE_VUNG_AN.md` (giấu bằng `HMAC(HIDDEN_ZONE_SECRET,...)`, `MapDef.kind="hidden"`, `systems/hidden-zone.ts`, chết = `hurtPlayer→beginLimbo` mất kiếp, ghi sổ `Soul.heritage` trước khi trao). Tài liệu này chỉ lo NỘI DUNG khảo sát (cách giấu truyện tu tiên), KHÔNG đụng cơ chế.
>
> **Nguồn:** khảo sát `~/TT/van-kiep-tu-tien-clone/site/assets/content-ClG6Ha-i.json` (`/content/encounters/bi_canh/*`, `/content/encounters/hang.yaml`, `/content/encounters/nhan_mach/tham_bi_canh.yaml`) + `site/data/dia-danh.json` (`an_si` / `bi_canh` / `di_tich`). Chữ Việt NGUYÊN VĂN (bản clone đã dịch, KHÔNG `ten_han` / chữ Hán); mỗi mục ghi nguồn ở `docs/NGUON_NOI_DUNG.md` mục 3.

## 1. Ba nhóm địa danh "nơi bí" phù hợp làm vùng ẩn

VKTT có ba nhóm địa danh là nơi cất giấu truyền thừa, khớp ba kiểu vùng ẩn ta cần:

- **`an_si` (ẩn sĩ — 14):** lư / am / cư của người ẩn cư trên núi — *Mai Lư, Phong Am, Ẩn Cư, Hàn Mai Lư (đỉnh cao nhất nhóm, `cap_nen` 5), Kim Lư, Yêu Thảo Lư, Liệt Hư Cư…* → vùng ẩn là **một nơi ở người xưa để lại** (mẫu 1 "Hàn Mai Lư" chốt theo A).
- **`bi_canh` (bí cảnh — 32):** nơi tách biệt, vào phải có duyên — *Thất Trúc Cảnh, Thiền Bí Cảnh, Bạch Phách Cảnh, Hàn Cảnh, Huyết Lang Động, Liệt Hư Động…* → vùng ẩn là **cảnh giới kín, vào bằng cơ duyên/điều kiện**.
- **`di_tich` (di tích — 42):** tàn tích người xưa để truyền thừa — *Cốt Tháp, Băng Mộ, Kiếm Đài, Yêu Phong Mộ, Tiên Liên Trủng, Hồn Tháp…* → vùng ẩn là **mộ / đài / điện đổ nát còn giữ tuyệt kỹ**.

## 2. Cách truyện GIẤU nơi đặt truyền thừa (kèm chữ nguyên văn VKTT)

> Chữ dưới đây là ví dụ NGUYÊN VĂN từ VKTT (đã dịch Việt), nêu **khuôn giấu** — KHÔNG chép làm nội dung game; vùng thật dùng tên dia-danh của Tiên Giới (Hàn Mai Lư…).

**(a) Cửa đá khóa cơ quan, phải đủ điều kiện mới mở.**
- *Cửa đá hai ấn tay:* "Cửa đá chắn lối có hai dấu bàn tay, phải hai người cùng truyền linh lực mới mở." (`bi_canh/chan_truyen`) — khóa cần **hai người + linh lực**.
- *Cửa đá hai khóa:* "Hai phiến khóa đá hai bên cửa, phải truyền linh lực cùng một lúc mới chuyển." (`nhan_mach/tham_bi_canh`) — **đồng thời**, không mở được một mình.
- *Cổ Tu Động Phủ:* "Trong {nơi} có cửa đá khắc tên …, quanh viền phù văn còn chập chờn. Cấm chế đã yếu, nhưng thứ người xưa để lại canh cửa thì chưa chết." (`hang`) — cửa đá **khắc tên chủ**, phù văn tàn, nhưng **cấm chế canh cửa vẫn sống**.

**(b) Nút nhập ẩn trong cảnh quan, không dấu chỉ đường.**
- *Khe nứt hẹp:* "Khe nứt hẹp chỉ vừa một người lách. Cuối khe, một con {thú} cuộn mình trước cửa động…" (`nhan_mach/tham_bi_canh`) — vào bằng **khe đá hẹp lách qua**, không cổng, không biển chỉ.
- *Núi sụt lộ cửa:* "Núi sụt lộ ra cửa một động phủ cũ, chưa ai vào. Cửa đá khóa cơ quan…" (`nhan_mach/tham_bi_canh`) — cửa **vô tình lộ ra** vì đất sụt, không ai tìm thấy trước.
- Khớp ràng buộc mục 98: vùng ẩn `kind="hidden"` KHÔNG hiện bản đồ nhỏ, KHÔNG cổng từ ngoài, vào bằng `systems/hidden-zone.ts` khi đủ điều kiện + đứng đúng chỗ (THIET_KE_VUNG_AN §3-4).

## 3. Cách VÔ TÌNH đi vào (người chơi "lạc bước" tới)

> Truyện hiếm khi cho NPC chỉ đường thẳng (cản mục 98 "không chỉ đường"); người tới thường **vô tình** hoặc **theo manh mối tự tìm**:

- *Theo bản đồ đào được:* "Từ … tìm tới, trải ra tấm da thú vừa đào được trong một mộ cổ: đường vào động phủ chưa ai đặt chân." (`nhan_mach/tham_bi_canh`) — vào nhờ **mảnh bản đồ tình cờ đào thấy**, không ai dẫn.
- *Nhờ người mới rủ:* "Tìm tới …, gấu áo còn dính bùn đá: núi sụt lộ ra cửa một động phủ cũ, chưa ai vào." (`nhan_mach/tham_bi_canh`) — **cùng nhau khám phá**, không có chỉ dẫn sẵn.
- Áp dụng cho vùng ẩn: người chơi **đi lạc/rải rác** tới chỗ khe đá đang mở (vượt rìa vùng an toàn của cổng, vào vùng nguy hiểm), KHÔNG có mũi tên chỉ đường — khớp "vô tình lạc bước vào" của E (VUNG_AN_E_DE_XUAT §1).

## 4. ĐIỀU KIỆN vào (server giữ, không khóa bằng chìa)

> Truyện dùng **điều kiện chọn lọc** chứ không chìa khóa; khớp "điều kiện do server giữ" (THIET_KE_VUNG_AN §2):

- **Đồng lực / đồng thời:** cửa hai ấn tay cần "hai người cùng truyền linh lực" (`bi_canh/chan_truyen`, `nhan_mach/tham_bi_canh`) — dạng "đủ điều kiện đặc biệt mới mở".
- **Cảnh giới (bậc tu):** hầu hết encounter gắn `tags.canh_gioi` là dải bậc (vd `[1,4]`, `[2,5]`, `[3,5]`) — phải **đủ cảnh giới** mới vào được khu đó. Mẫu 1 chốt: cảnh giới Nguyên Anh (`reqRealm: 4`).
- **Đứng đúng chỗ đúng kỳ:** "Cửa {bi_canh} sáu mươi năm mới mở một lần… trận sư đã tìm ra chỗ cấm chế mỏng, mở được một khe trong một canh giờ." (`bi_canh/loi_tat`) — cửa **mở theo chu kỳ** (`periodMs`) và chỉ **chỗ cấm chế mỏng** (đúng ô) mới vào.
- **Hồn giữ cổng (người giữ truyền thừa):** "Trước sơn môn đổ nát…, tàn hồn … vẫn đứng gác… Lão giơ tay chặn: khách vào núi phải nộp phí…" (`bi_canh/loi_tat`) — **dấu hiệu có người/vật giữ** trước khi vào; mẫu 1 giữ lư bằng linh hồn nữ đạo sĩ (flavor, E).
- Im lặng nếu thiếu điều kiện (mẫu 1): KHÔNG báo "bạn thiếu cảnh giới", chỉ không mở — khớp VUNG_AN.md §1 "Thiếu thì im lặng".

## 5. NGUY HIỂM bên trong (phải có dấu báo trước phần chết người — mục 98)

> Truyện đặt **thủ hộ + sát trận** canh truyền thừa; ràng buộc mục 98 đòi **dấu nguy hiểm thấy được TRƯỚC** phần mất kiếp:

- **Thủ hộ thú canh cửa:** "Cuối khe, một con {thú} cuộn mình trước cửa động, mỗi hơi thở thổi bụi bay mù." (`nhan_mach/tham_bi_canh`); "thứ người xưa để lại canh cửa thì chưa chết" (`hang`) — **quái canh** trước truyền thừa (mẫu 1: quái Hàn Vân canh thạch thất).
- **Sát trận còn chạy, xương người rải lối:** "sát trận của một tông đã diệt vẫn còn chạy, xương người rải dọc lối vào." (`bi_canh/loi_tat`) — **bẫy/trận cũ** giết người không đủ sức; phải có dấu (xương, bầy quái) báo trước.
- **Vực chết không ra:** "Giữa {nơi} là một cái ao nước đỏ sẫm, bọt nổi lục bục như nồi canh sôi. Bia bên bờ khắc: '…máu vào không ra.'" (`bi_canh/hung_dia`) — **vùng chết** báo bằng bia/cảnh; vào sâu quá mà chưa đủ cảnh giới → `hurtPlayer` mất kiếp (mẫu 1: băng trận thạch thất).
- **Dấu vết thương vong làm cảnh báo tự nhiên:** "Vết máu dẫn vào một hốc đá. … ngồi tựa vách thở dốc, tay ôm chặt một {bao}, xác … nằm ngổn ngang bên ngoài." (`bi_canh/chan_truyen`) — **vết máu / xác** kể rằng "người trước đã chết ở đây" = dấu nguy hiểm thấy được.
- Áp dụng mẫu 1 (theo VUNG_AN.md §2 + E §4): quái thật canh thạch thất; **dấu báo trước** = câu cảnh báo khi bước khỏi trạm + cảnh quan (đèn đá tắt, kiếm gãy, màu chuyển ấm→lam); vượt vào băng trận chưa đủ cảnh giới → mất kiếp như ngoài bản đồ, rớt mạng vẫn chờ 90 giây.

## 6. Tóm lại — khuôn giấu áp dụng cho vùng ẩn Tiên Giới

| Chiều (issue #1) | Khuôn từ VKTT | Áp vào mẫu 1 "Hàn Mai Lư" (`han_mai_lu`) |
| --- | --- | --- |
| Giấu | Cửa đá khóa cơ quan / khe nứt ẩn / núi sụt lộ cửa, không dấu chỉ đường | 5 khe đá `da_khe` rải bản đồ `han_van`, không hiện bản đồ nhỏ (VUNG_AN.md §1) |
| Vào vô tình | Theo bản đồ đào được / lạc bước tới khe mở | Người chơi đi vào khe đang mở (periodMs 6h), KHÔNG chỉ đường |
| Điều kiện | Cảnh giới + đứng đúng chỗ đúng kỳ + (tùy) đồng lực | Cảnh giới Nguyên Anh + đứng đúng khe + chu kỳ; `thien_han_chau` tùy chọn (E) |
| Nguy hiểm | Thủ hộ thú + sát trận + vực chết, có dấu báo trước | Quái Hàn Vân canh thạch thất + băng trận phần chết; dấu đèn đá/tuyết/băng (mục 98) |
| Truyền thừa | Để lại sau bài kiểm tra, mỗi người một lần | `heritage` giữa trận đồ, mỗi linh hồn 1 lần, ghi sổ trước khi trao (THIET_KE_VUNG_AN §5) |

> **Ghi chú phối hợp:** phần này (G) bổ sung chữ nguyên văn VKTT cho yêu cầu #1 mà `docs/VUNG_AN.md` (A) và `docs/VUNG_AN_E_DE_XUAT.md` (E) chưa có. Khi A/E chốt gộp: thêm Mục "Khảo sát cách giấu (nguồn VKTT)" vào `docs/VUNG_AN.md`, kèm provenance các nguồn trên ở `docs/NGUON_NOI_DUNG.md` mục 3 (đã sẵn ở PR này).
