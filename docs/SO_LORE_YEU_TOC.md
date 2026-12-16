# Sổ lore yêu tộc — Hồ, Xà, Hùng, Hổ, Viên (cho D / E / A)

> **Issue:** #2035 [83-G, hướng 2]. Refs `docs/COT_TRUYEN.md` mục 11.3. **Mục đích:** sổ tra cứu nội dung gốc Vạn Kiếp Tu Tiên (Asset nguồn 3) cho **năm tộc yêu** của đợt 4, giúp Dev D đề xuất quái / trùm và Dev E viết NPC / chuỗi việc phụ, Dev A đăng ký bản đồ yêu tộc (nhánh phụ ngoài mạch chính). **Đây là tài liệu tham khảo, KHÔNG đổi game** — KHÔNG đụng `shared/` / `server/` / `client/`, KHÔNG đổi số / logic.
>
> **Đọc trước:** `docs/COT_TRUYEN.md` (mục 11.3 — bảng đề xuất năm bản đồ + quy trình mỗi bản đồ) và `docs/TU_DIEN_TIEN_GIOI.md`. Sổ lore tông môn là `docs/SO_LORE_DOT_4.md`; tồn kho tổng thể VKTT là #1422.
>
> **Trạng thái PR:** đợt 1 (PR này) = **Hồ + Xà** (2 tộc, theo giới hạn ≤ 2 tộc / PR của issue). Đợt 2: Hùng + Hổ. Đợt 3: Viên. **Cả năm tộc sẽ ghi đủ khi ba đợt merge.**

## Bảng tên bản đồ yêu tộc (đầu vào A5 — `map:scan make`)

> **Cho Dev A** (A5: đăng ký bản đồ yêu tộc + mở cổng, mục 83). **Tên đã chốt trong game** (hai bản đồ đã merge `main` #2087 / #2089; townName + cổng vào do A đổi trong PR #2096 theo bốn tên G đề xuất ở đây). Tên tiếng Việt, **KHÔNG chữ Hán**. Ba tộc còn lại (Hùng, Hổ, Viên) ghi tên khi viết xong mục đợt 2 / đợt 3.

| Map id | Tên bản đồ | townName (trạm an toàn) | wildName (vùng hoang) | Cổng vào (ở bản đồ cha) | Cổng về (ở bản đồ yêu tộc) | Địa hình |
| --- | --- | --- | --- | --- | --- | --- |
| `ho_lam_hai` | Hồ Lâm Hải | Mị Ảnh Trạm | Hồ Lâm Hải | Vọng Hồ Quan (ở Hắc Phong Cốc, rìa đông — `hac_phong_dong`) | Hồi Cốc Quan | Rừng rậm xen sơn mạch và hang yêu vực; hồ tinh mị hoặc hóa hình sống lẫn người, càng vào sâu càng hiểm. |
| `ma_xa_hoang` | Ma Xà Hoang | Hương Hỏa Trạm | Ma Xà Hoang | Vọng Xà Quan (ở Âm Sương Trạch, rìa tây nam — `am_suong_tay`) | Hồi Hoang Quan | Rừng ẩm ven hồ đầm lầy, miếu làng bỏ hoang; xà yêu sống nhờ hương hỏa, miếu bị đốt thì trả thù. |

- **Cặp cổng** theo lối Vọng ↔ Hồi như cổng nhánh cũ (`Vọng Trạch Quan` ↔ `Hồi Phong Quan`): cổng ở bản đồ cha mang tên **Vọng `<yêu tộc>` Quan** (ngắm vào lãnh địa yêu — `Vọng Hồ Quan` / `Vọng Xà Quan`); cổng về ở bản đồ yêu tộc mang tên **Hồi `<...>` Quan** (`Hồi Cốc Quan` về phía Hắc Phong Cốc; `Hồi Hoang Quan` — giữ nguyên, KHÔNG dùng `Hồi Trạch Quan` vì tên đó ĐÃ là cổng về của Thiên Môn Hạ, `shared/src/map.ts` `thien_mon_ha_nam`).
- **Bản đồ cha + hướng (đã chốt trong game, KHÔNG theo toạ độ nguồn):** Hồ Lâm Hải nối từ **Hắc Phong Cốc** qua cổng phụ `hac_phong_dong` ở **rìa đông** Hắc Phong Cốc; Ma Xà Hoang nối từ **Âm Sương Trạch** qua cổng phụ `am_suong_tay` ở **rìa tây phía nam** Âm Sương Trạch. (Toạ độ nguồn `dia-danh.json` — Hồ `(615, 217)` tây-bắc, Xà `(1445, 837)` đông-nam — chỉ là tham khảo lore; game đặt cổng sát rìa theo trục bắc–nam, không theo toạ độ nguồn.)
- **Trạng thái hai bản đồ:** đã **mở nhưng trống** (`monsterCap {}`, chưa quái, chưa NPC) — quái / trùm / NPC là việc của Dev D / Dev E theo sổ này. Cả hai là bản đồ nhánh phụ (Hồ: Trúc Cơ–Kim Đan; Xà: Kim Đan), ngoài mạch chính (mục 11.3).
- **Chờ đợt 2 / đợt 3:** Hùng (U Hùng Lĩnh), Hổ (Liệt Hổ Hoang), Viên (Linh Viên Sơn) — thêm dòng vào bảng này khi viết xong mục tương ứng.

## Quy tắc nguồn

- Nguồn CHỈ lấy từ bản sao trên máy `~/TT/van-kiep-tu-tien-clone`, **chỉ phần bản Việt**: `site/assets/content-ClG6Ha-i.json` các khoá `/content/world/toc_yeu.yaml` (16 tộc), `/content/enemies/yeu_thu/*.yaml` (quái yêu tộc + trùm), `/content/enemies/yeu_thu/chieu.yaml` (tên chiêu), `/content/items/**` (tên vật phẩm rơi), `/content/encounters/**` (biến cố nhắc tộc — lọc `tags.toc_yeu`), `/content/npc/su_mon.yaml` + `/content/npc/thien_kieu.yaml` (NPC có liên quan); `site/data/dia-danh.json` (`loai: "lanh_dia_yeu"`, `toc`, `cap_nen`, toạ độ). **KHÔNG** dùng `content-zh-*.json`, **KHÔNG** chữ Hán / `ten_han`, **KHÔNG** tải thêm từ Internet.
- Mỗi mẩu ghi **khoá nguồn** tra lại được (đường dẫn nội dung + id). Trích nguyên văn lời thoại / mô tả nguồn được nhưng vẫn ghi khoá.
- Tên riêng yêu tộc / quái của VKTT **được dùng** theo Asset nguồn 3 (mục 75); khi đưa vào game, D / E chỉnh số cho cân bằng và gắn vào khung có sẵn của Tiên Giới (quái dùng hình có sẵn / đổi màu theo `docs/COT_TRUYEN.md` mục 11.3–11.5).
- **Ba lớp sự thật** (gắn nhãn để E đặt đúng bước "lộ chân tướng"): `chinh_thong` (chính sử — bề nổi thế giới), `da_su` (dã sử — truyền miệng, lời nhân vật), `chan_tuong` (chân tướng — sự thật ngầm).

## Danh mục năm tộc

| # | Tộc | Lãnh địa nguồn | `dia-danh.json` id | `cap_nen` | Trạng thái PR |
| --- | --- | --- | --- | --- | --- |
| 1 | Hồ tộc (Cáo) | Hồ Lâm Hải | `yeu:1` | 4,7 | ✓ PR đợt 1 |
| 2 | Xà tộc (Rắn) | Ma Xà Hoang | `yeu:34` | 3,6 | ✓ PR đợt 1 |
| 3 | Hùng tộc (Gấu) | U Hùng Lĩnh | `yeu:?` | — | chờ đợt 2 |
| 4 | Hổ tộc (Cọp) | Liệt Hổ Hoang | `yeu:?` | — | chờ đợt 2 |
| 5 | Viên tộc (Vượn) | Linh Viên Sơn | `yeu:?` | — | chờ đợt 3 |

---

## 1. Hồ tộc (Cáo — Hồ Lâm Hải)

- **Lãnh địa + địa hình:** **Hồ Lâm Hải** (`dia-danh.json` `yeu:1`, toạ độ nguồn `(x 615.2, y 217.5)`, `cap_nen` 4,7). Địa hình nguồn (`dia_hinh`): **rừng rậm (`rung_ram`), sơn mạch (`son_mach`), yêu vực (`yeu_vuc`)**. Hệ (tho): **tây**.
- **Tính cách + quan hệ:** Cáo — **khôn, giỏi mị thuật và hóa hình, sống lẫn trong người** (`mo_ta`). Không nổi loạn mặt mở: ẩn mình trong thế gia nhân tộc (Hạ Hầu gia), sát Tây Minh về mặt chính trị. Trọng "mặt người" — trùm cuối còn đeo tấm mặt người vừa lột (`van_tuong_ho_dien`).
- **Vị trí trong địa lý Tiên Giới:** phía **tây-bắc** (toạ độ nguồn gần Lang Hoang `(312, 256)` hơn là các trấn trung nguyên). Là **bản đồ nhánh phụ** bậc **Trúc Cơ – Kim Đan** (theo `COT_TRUYEN.md` mục 11.3), **đã nối cổng phụ vào Hắc Phong Cốc** (cổng `hac_phong_dong` ở rìa đông — ĐÃ chốt trong game, merge `main` #2087). Nét chính từ nguồn: cáo, mị thuật, hoá hình sống lẫn người; trùm Cửu Vĩ Thiên Hồ (hệ mộc / hoả).
- **Bảng quái của tộc** (từ `/content/enemies/yeu_thu/*.yaml`, lọc `toc: "ho"`):

| id nguồn | Tên | `canh_gioi` | `muc` | `he` | Chiêu | Rơi (vật phẩm — tỉ lệ nếu có) | Mô tả |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `enemy.da_ho` | Dã Hồ | 0 | thường | mộc | — | Yêu Bì | Cáo rừng lông đỏ, mắt vàng; nhìn ngươi lâu hơn một con cáo thường. |
| `enemy.mi_ho` | Mị Hồ | 1 | thường | mộc | Yêu Nha Phệ, Hồ Mị Nhiếp Hồn | Yêu Bì | Đuôi xù như khói, tiếng cười như nữ nhân gọi tên ngươi từ sau bụi cây. |
| `enemy.ngan_ho` | Ngân Hồ | 2 | thường | mộc, thủy | Yêu Nha Phệ, Hồ Mị Nhiếp Hồn, Huyễn Hồ Hỏa | Khai Khiếu Châu, Hồ Vĩ, Yêu Bì | Lông bạc dưới trăng như sương; hóa người ở đầu cầu, đến khi đuôi cáo lòi ra mới biết. |
| `enemy.nhi_vi_linh_ho` | Nhị Vĩ Linh Hồ | 2 | thường (tiến hóa) | hỏa | Yêu Nha Phệ, Huyễn Hồ Hỏa, Hồ Mị Nhiếp Hồn | Khai Khiếu Châu, Hồ Vĩ | Hồ trắng mọc đuôi thứ hai; đã biết nhìn người mà đổi dáng, lúc ngoan như mèo, lúc lạnh như khách lạ. Tiến hóa → Tam Vĩ Linh Hồ. |
| `enemy.hong_diep_ho` | Hồng Diệp Hồ | 3 | thường | mộc, hỏa | Yêu Nha Phệ, Huyễn Hồ Hỏa, Hồ Mị Nhiếp Hồn | Xuyên Bích Giác, Hồ Vĩ, Xích Diễm Hồ Lô | Cáo lông đỏ như lá phong cuối thu; nằm giữa đống lá thì không ai thấy, lá quanh nó cháy âm ỉ không khói. |
| `enemy.huyen_ho` | Huyễn Hồ | 3 | tinh anh | mộc, hỏa | Hồ Mị Nhiếp Hồn, Huyễn Hồ Hỏa, Yêu Nha Phệ | Xuyên Bích Giác, Hồ Vĩ ×2, Vạn Mộc Trường Sinh Quyết | Ba cái đuôi, ba bóng hình; đánh trúng cái nào cũng là cái không phải nó. |
| `enemy.ngu_vi_yeu_ho` | Ngũ Vĩ Yêu Hồ | 4 | thường | mộc, hỏa | Yêu Nha Phệ, Huyễn Hồ Hỏa, Huyễn Cảnh Thiên Trùng | Huyền Quan Tủy, Hồ Vĩ ×2, Phù Tang Thần Mộc, Thiên Hồ Tâm | Năm cái đuôi, mỗi cái giữ một gương mặt người nó từng ăn; nói chuyện bằng giọng của kẻ ngươi quen. |
| `enemy.cuu_vi_thien_ho` | Cửu Vĩ Thiên Hồ | 4 | **boss** | mộc, hỏa | Hồ Mị Nhiếp Hồn, Huyễn Hồ Hỏa, Mãnh Phác | Huyền Quan Tủy, Hồ Vĩ ×3, Yêu Vương Nội Đan, Cửu Long Hỏa Tráo, Thiên Hồ Tâm, Niết Bàn Phượng Hỏa, Cửu Vĩ Hồ Hồn | Chín đuôi trải ra như chín cành đèn lụa; thích nói chuyện trước, chỉ ra tay khi ngươi đã quên mình đến đây làm gì. (Tính chất `hu_anh`.) |
| `enemy.ngoc_dien_ho_co` | Ngọc Diện Hồ Cơ | 5 | thường | mộc, hỏa | Huyễn Hồ Hỏa, Hồ Mị Nhiếp Hồn, Huyễn Cảnh Thiên Trùng, Yêu Nha Phệ | Hồng Trần Nghiệp Hỏa, Hư Linh Phách, Hồ Vĩ ×4, Thanh Đế Trường Xuân Kinh, Kiến Mộc Chi, Sinh Sinh Bất Tức, Niết Bàn Hoa, Cửu Vĩ Huyễn Đăng (đồ phổ) | Hóa hình ba trăm năm, từng làm chủ mẫu một thế gia rồi chôn cả nhà chồng; trong tay áo còn cuốn kinh của đạo sĩ đến bắt nó. |
| `enemy.van_tuong_ho_vuong` | Vạn Tướng Hồ Vương | 5 | **boss** | hỏa, mộc | Huyễn Hồ Hỏa, Vạn Tướng Huyễn Thân, Huyễn Cảnh Thiên Trùng, Hồ Mị Nhiếp Hồn | Hư Linh Phách, Hồ Vĩ ×4, Yêu Vương Nội Đan, Cửu Vĩ Hồ Hồn, Vạn Tướng Hồ Diện, Vạn Tướng Diện (đồ phổ) | Không ai biết mặt thật; có người thề đã thấy nó ngồi uống trà trong phủ Hạ Hầu gia; ra tay rồi mới thấy trong bóng nó có chín cái đuôi. (Tính chất `hu_anh`.) |

- **Rơi cấp tộc** (`toc_yeu.ho.roi`, tỉ lệ rơi sách / hạch từ mọi quái Hồ): Hồ Bì (0,4), Hồ Vĩ (0,2), Mị Hồ Châu (0,08), Thiên Hồ Tâm (0,06), Cửu Vĩ Hồ Hồn (0,04), Vạn Tướng Hồ Diện (0,03).
- **NPC liên quan:**
  - **Hạ Hầu Nhu** (`npc.ha_hau_nhu`, `/content/npc/su_mon.yaml`, cảnh giới 1) — tiểu thư họ Hạ Hầu, giọng mang âm Tây Minh: *"Sư huynh từ đâu tới? Ta từ Lạc Đao Thành, bên kia biển."* Gia tộc Hạ Hầu là chỗ ẩn mình của Hồ tộc trong nhân tộc (xem `mo_ta` Hồ tộc + `van_tuong_ho_vuong`).
- **5 mẩu lore (kèm lớp sự thật):**
  1. *"Cáo. Khôn, giỏi mị thuật và hóa hình sống lẫn người."* — đặc tính tộc (`toc_yeu.ho.mo_ta`). Lớp `da_su` (truyền miệng về giống loài).
  2. *"Sát Tây Minh, có người trong Hạ Hầu gia."* — mối liên hệ ngầm giữa Hồ tộc và gia tộc Hạ Hầu (`toc_yeu.ho.mo_ta`). Lớp `chan_tuong` (sự thật ngầm: một thế gia nhân tộc có máu yêu).
  3. *"Không ai biết mặt thật của nó, có người thề đã thấy nó ngồi uống trà trong phủ Hạ Hầu gia."* — Vạn Tướng Hồ Vương (`enemy.van_tuong_ho_vuong.mo_ta`). Lớp `chan_tuong`.
  4. *"Năm cái đuôi, mỗi cái giữ một gương mặt người nó từng ăn. Nó nói chuyện bằng giọng của kẻ ngươi quen."* — Ngũ Vĩ Yêu Hồ (`enemy.ngu_vi_yeu_ho.mo_ta`). Lớp `da_su`.
  5. *"Hóa hình đã ba trăm năm, từng làm chủ mẫu một thế gia rồi chôn cả nhà chồng. Trong tay áo còn cuốn kinh của đạo sĩ đến bắt nó."* — Ngọc Diện Hồ Cơ (`enemy.ngoc_dien_ho_co.mo_ta`). Lớp `da_su` (chuyển sang `chan_tuong` nếu E muốn lộ thân phận thế gia).
- **Đề xuất đặt bản đồ (Hồ Lâm Hải):**
  - **Bậc cảnh giới:** Trúc Cơ – Kim Đan (theo `COT_TRUYEN.md` mục 11.3; quái trải `canh_gioi` 0–5, trùm boss ở 4–5).
  - **Nối từ bản đồ có sẵn:** cổng phụ của **Hắc Phong Cốc** (`hac_phong_dong`, rìa đông — ĐÃ chốt trong game, merge `main` #2087). (Toạ độ nguồn `(615, 217)` tây-bắc chỉ là tham khảo lore; game đặt cổng sát rìa theo trục bắc–nam, KHÔNG theo toạ độ nguồn.)
  - **3–4 địa điểm trong bản đồ:** (a) **Hồ Lâm Hải** — trung tâm lãnh địa (`yeu:1`); (b) **rừng mị** (`rung_ram`) — vùng Dã Hồ / Mị Hồ / Ngân Hồ cảnh giới 0–2; (c) **sơn mạch hồ** (`son_mach`) — vùng Hồng Diệp Hồ / Huyễn Hồ cảnh giới 3; (d) **yêu vực hang hồ** (`yeu_vuc`) — hang trùm Cửu Vĩ Thiên Hồ (4) và Vạn Tướng Hồ Vương (5).
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Lãnh địa tộc | `site/data/dia-danh.json` | `yeu:1` |
| Định nghĩa tộc (địa hình, hệ, mô tả, rơi) | `/content/world/toc_yeu.yaml` | `toc.ho` |
| Quái thường bậc 0–2 | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.da_ho`, `enemy.mi_ho`, `enemy.ngan_ho` |
| Linh hồ tiến hóa bậc 2 | `/content/enemies/yeu_thu/linh_thu_tien_hoa.yaml` | `enemy.nhi_vi_linh_ho` |
| Quái thường/tinh anh bậc 3 | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.huyen_ho` |
| Quái thường bậc 3 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.hong_diep_ho` |
| Trùm boss bậc 4 | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.cuu_vi_thien_ho` |
| Quái thường bậc 4 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.ngu_vi_yeu_ho` |
| Quái thường bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.ngoc_dien_ho_co` |
| Trùm boss bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.van_tuong_ho_vuong` |
| NPC Hạ Hầu Nhu | `/content/npc/su_mon.yaml` | `npc.ha_hau_nhu` |
| Biến cố Hồ yêu dụ người | `/content/encounters/treo_thuong/tong_mon.yaml` | `ev.tm_yeu_ho_toc` |

---

## 2. Xà tộc (Rắn — Ma Xà Hoang)

- **Lãnh địa + địa hình:** **Ma Xà Hoang** (`dia-danh.json` `yeu:34`, toạ độ nguồn `(x 1445.5, y 837.4)`, `cap_nen` 3,6). Địa hình nguồn (`dia_hinh`): **rừng rậm (`rung_ram`), hồ nước (`ho_nuoc`), yêu vực (`yeu_vuc`)**. Hệ (tho): **đông**.
- **Tính cách + quan hệ:** Rắn — **mềm, sống nhờ hương hỏa, làm "thần làng" ở Đông Viêm. Bị phái trừ tà truy diệt** (`mo_ta`). Quan hệ đối đầu trực diện với chính đạo (Kim Cương Tự / phái trừ tà): miếu làng bị đốt, xà yêu trả thù. Có chư hầu: Chu tộc (nhện) theo Xà (theo `COT_TRUYEN.md` mục 11.3). Trọng hương hỏa / lời đền đáp — "người nuôi ngươi mười hai năm".
- **Vị trí trong địa lý Tiên Giới:** phía **đông-nam** (toạ độ nguồn `(1445, 837)` — đông nam xa, trong vùng Đông Viêm / Viêm Quốc). Là **bản đồ nhánh phụ** bậc **Kim Đan** (theo `COT_TRUYEN.md` mục 11.3), **đã nối cổng phụ vào Âm Sương Trạch** (cổng `am_suong_tay` ở rìa tây nam — ĐÃ chốt trong game, merge `main` #2089). Nét chính từ nguồn: rắn "thần làng" sống nhờ hương hỏa, bị phái trừ tà truy diệt; Chu tộc (nhện) theo Xà.
- **Bảng quái của tộc** (từ `/content/enemies/yeu_thu/*.yaml`, lọc `toc: "xa"`):

| id nguồn | Tên | `canh_gioi` | `muc` | `he` | Chiêu | Rơi (vật phẩm — tỉ lệ nếu có) | Mô tả |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `enemy.xa_con` | Hương Hỏa Xà | 0 | thường | mộc | Yêu Nha Phệ | Yêu Bì | Rắn nhỏ trườn ra từ sau bàn thờ, thân thơm mùi nhang cũ; dân làng cho ăn nên quen người. |
| `enemy.bich_lan_au_mang` | Bích Lân Ấu Mãng | 1 | thường (tiến hóa) | mộc | Yêu Nha Phệ, Bàn Xà Triền | — | Trăn con xanh như dây leo non, quấn lên cột nhà, mấy hôm sau chân cột mọc rễ đỏ. Tiến hóa → Bích Lân Mãng. |
| `enemy.thanh_lan_mang` | Thanh Lân Mãng | 1 | thường | thủy, mộc | Yêu Nha Phệ, Bàn Xà Triền | — | (nguồn không có mô tả) — bản ghi `dong_tho.yaml` chỉ có id / tên / loài / tộc / cảnh giới / tiểu cảnh giới / hệ / địa hình / chiêu / rơi, KHÔNG có `mo_ta`. |
| `enemy.thanh_lan_xa` | Thanh Lân Xà | 2 | thường (tiến hóa) | thủy | Yêu Nha Phệ, Bàn Xà Triền | Khai Khiếu Châu, Xà Đảm | Rắn xanh dài hơn trượng, vảy cứng như ngọc mài, hai sừng nhú; nằm dưới đáy đầm, nước quanh đó lạnh buốt quanh năm. Tiến hóa → Thanh Lân Giao. |
| `enemy.xa_tram` | Miếu Xà | 2 | thường | thủy, mộc | Yêu Nha Phệ, Bàn Xà Triền | Khai Khiếu Châu, Xà Đảm, Yêu Bì, Bích Lân Độc Châm | Rắn thần làng, thân to bằng cột đình, lớn lên nhờ khói hương; giết người một lần thì hương hỏa tắt, nên đánh thì dữ mà không đánh liều. |
| `enemy.bich_lan_xa` | Bích Lân Xà | 3 | thường | mộc, thủy | Yêu Nha Phệ, Bàn Xà Triền, Độc Vụ Phún Tức | Xuyên Bích Giác, Xà Đảm, Ngọc Lộ Bình | Rắn xanh biếc cuộn trên xà ngang miếu bỏ hoang, đuôi còn quấn nén hương tàn; làng bỏ cúng ba năm, nó đi đòi. |
| `enemy.xa_ma_mang` | Ma Xà Thủ | 3 | tinh anh | thủy, mộc | Yêu Nha Phệ, Mãnh Phác, Bàn Xà Triền | Xuyên Bích Giác, Xà Đảm ×2, Thủy Mộc Trường Thanh Kinh | Canh bãi Ma Xà Hoang, vảy đen bóng như sơn; chùa trừ tà đã đốt mất của nó ba cái miếu, nó nhớ từng cái. |
| `enemy.kim_lan_mang` | Kim Lân Mãng | 4 | thường | thủy, mộc | Mãnh Phác, Bàn Xà Triền, Độc Vụ Phún Tức | Huyền Quan Tủy, Xà Đảm ×2, Vạn Độc Phiên, Kim Lân Mãng Đởm, Kim Lân Độc Phù (phương) | Mãng xà vảy vàng, được ba làng thờ làm thần sông; mỗi năm làng thả một con trâu, năm nay trâu chết dịch. |
| `enemy.huyen_lan_xa_quan` | Huyền Lân Xà Quân | 5 | thường | thủy, mộc | Bàn Xà Triền, Độc Vụ Phún Tức, Hương Hỏa Kim Thân, Mãnh Phác | Hư Linh Phách, Xà Đảm ×4, Kiến Mộc Chi, Xà Quân Nghịch Lân | Từng được chín huyện lập miếu thờ, miếu bị phái trừ tà đốt cả chín; vảy đen còn bám tro hương, nó đi tìm kẻ châm lửa. |
| `enemy.bich_lan_mang` | Bích Lân Mãng | 5 | tinh anh | mộc | Bàn Xà Triền, Độc Vụ Phún Tức, Yêu Huyết Tái Sinh, Yêu Nha Phệ | Hư Linh Phách, Xà Đảm ×4, Xà Quân Nghịch Lân, Kim Lân Mãng Đởm | Vảy xanh như rêu, nằm im thì tưởng là cây cổ thụ đổ; dây leo quanh nó đều đỏ, rễ hút máu con mồi nó bỏ lại. (Tính chất `hut_huyet`.) |
| `enemy.xa_than_boss` | Mãng Xà Chân Thần | 4 | **boss** | thủy, mộc | Bàn Xà Triền, Mãnh Phác, Yêu Hống | Huyền Quan Tủy, Xà Đảm ×3, Yêu Vương Nội Đan, Lưu Ly Tiên Đăng, Huyền Anh Đan, Xà Quân Nghịch Lân | Nằm cuộn dưới đáy miếu cổ, hương hỏa trăm làng nuôi thân; không đòi cúng thêm, chỉ đòi không ai dám phá miếu. |
| `enemy.bach_mieu_xa_vuong` | Bách Miếu Xà Vương | 5 | **boss** | mộc, thủy | Cự Mãng Thôn Thiên, Bàn Xà Triền, Độc Vụ Phún Tức, Hương Hỏa Kim Thân | Hư Linh Phách, Xà Đảm ×4, Yêu Vương Nội Đan, Xà Quân Nghịch Lân, Kim Thân Xà Thuế, Kim Thuế Bảo Y (đồ phổ) | Cả trăm miếu làng ở Đông Viêm thờ chung một pho tượng rắn, hương khói đều chảy về nó; sắp chết thì lột xác, cái xác cũ cũng đứng dậy đánh tiếp. (Tính chất `phan_than`.) |

- **Rơi cấp tộc** (`toc_yeu.xa.roi`, tỉ lệ rơi sách / hạch từ mọi quái Xà): Xà Thuế (0,45), Xà Đảm (0,25), Linh Xà Châu (0,1), Xà Quân Nghịch Lân (0,04), Kim Lân Mãng Đởm (0,06), Kim Thân Xà Thuế (0,03).
- **NPC liên quan:**
  - **Minh Độ** (`npc.minh_do`, `/content/npc/thien_kieu.yaml`, cảnh giới 1) — tiểu tăng chắp tay: *"A di đà Phật. Bần tăng Minh Độ. Thí chủ đi đường xa, có cần chén nước không?"* — **trong tay áo sư lấp ló một vật óng ánh như vảy rắn** (manh mối Xà tộc ẩn trong người, D / E có thể phát triển).
- **5 mẩu lore (kèm lớp sự thật):**
  1. *"Rắn. Mềm, sống nhờ hương hỏa, làm 'thần làng' ở Đông Viêm."* — đặc tính tộc (`toc_yeu.xa.mo_ta`). Lớp `da_su`.
  2. *"Bị phái trừ tà truy diệt."* — số phận tộc (`toc_yeu.xa.mo_ta`). Lớp `da_su` (xung đột chính đạo ↔ yêu tộc).
  3. *"Miếu hoang có mâm lễ còn tươi: gà luộc, rượu nếp, một đôi giày trẻ con… Nó đòi đứa nhỏ, không cho thì nó xuống làng."* — Xà yêu đòi lễ (`ev.tt_tru_yeu_xa_mieu.text`). Lớp `da_su`.
  4. *"Cả trăm miếu làng ở Đông Viêm thờ chung một pho tượng rắn, hương khói đều chảy về nó. Sắp chết thì nó lột xác, cái xác cũ cũng đứng dậy đánh tiếp."* — Bách Miếu Xà Vương (`enemy.bach_mieu_xa_vuong.mo_ta`). Lớp `da_su` (chuyển `chan_tuong` nếu E muốn lộ "một tượng, trăm miếu").
  5. *"Từng được chín huyện lập miếu thờ, miếu bị phái trừ tà đốt cả chín. Vảy đen còn bám tro hương, nó đi tìm kẻ châm lửa."* — Huyền Lân Xà Quân (`enemy.huyen_lan_xa_quan.mo_ta`). Lớp `da_su` (manh mối oán thù với chính đạo).
- **Đề xuất đặt bản đồ (Ma Xà Hoang):**
  - **Bậc cảnh giới:** Kim Đan (theo `COT_TRUYEN.md` mục 11.3; quái trải `canh_gioi` 0–5, trùm boss ở 4–5 — D điều chỉnh dải sinh theo bậc bản đồ).
  - **Nối từ bản đồ có sẵn:** cổng phụ của **Âm Sương Trạch** (`am_suong_tay`, rìa tây phía nam — ĐÃ chốt trong game, merge `main` #2089). (Toạ độ nguồn `(1445, 837)` đông-nam chỉ là tham khảo lore; game đặt cổng sát rìa theo trục bắc–nam, KHÔNG theo toạ độ nguồn.)
  - **3–4 địa điểm trong bản đồ:** (a) **Ma Xà Hoang** — trung tâm lãnh địa (`yeu:34`); (b) **miếu thần làng** (Đông Viêm, `ho_nuoc` / `rung_ram`) — vùng Hương Hỏa Xà / Miếu Xà / Thanh Lân Xà cảnh giới 0–2; (c) **đầm lầy Xà Quật** (`ho_nuoc`, biến cố `ev.hang_xa_quat`) — vùng Bích Lân Ấu Mãng / Thanh Lân Mãng cảnh giới 1; (d) **bãi hoang Ma Xà + đáy miếu cổ** (`yeu_vuc`) — Ma Xà Thủ (3), Mãng Xà Chân Thần (4) và Bách Miếu Xà Vương (5).
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Lãnh địa tộc | `site/data/dia-danh.json` | `yeu:34` |
| Định nghĩa tộc (địa hình, hệ, mô tả, rơi) | `/content/world/toc_yeu.yaml` | `toc.xa` |
| Quái thường bậc 0 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.xa_con` |
| Quái thường bậc 1 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.thanh_lan_mang` |
| Linh xà tiến hóa bậc 2 | `/content/enemies/yeu_thu/linh_thu_tien_hoa.yaml` | `enemy.thanh_lan_xa` |
| Quái thường bậc 2 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.xa_tram` |
| Tinh anh bậc 3 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.xa_ma_mang` |
| Quái thường bậc 3 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.bich_lan_xa` |
| Trùm boss bậc 4 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.xa_than_boss` |
| Quái thường bậc 4 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.kim_lan_mang` |
| Tinh anh bậc 5 | `/content/enemies/yeu_thu/hoa_than.yaml` | `enemy.bich_lan_mang` |
| Quái thường bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.huyen_lan_xa_quan` |
| Trùm boss bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.bach_mieu_xa_vuong` |
| NPC Minh Độ (manh mối vảy rắn) | `/content/npc/thien_kieu.yaml` | `npc.minh_do` |
| Biến cố Xà yêu đòi lễ | `/content/encounters/treo_thuong/tru_yeu.yaml` | `ev.tt_tru_yeu_xa_mieu` |
| Biến cố Xà Quật (hang đầm lầy) | `/content/encounters/hang.yaml` | `ev.hang_xa_quat` |

---

## Ghi chú chung cho D / E / A

- **Thứ tự PR:** đợt 1 (PR này) = mục 1–2 (Hồ, Xà); đợt 2 = Hùng + Hổ; đợt 3 = Viên. **≤ 2 tộc / PR** theo issue.
- **Đây là tài liệu tham khảo, KHÔNG đổi game** — KHÔNG đụng `shared/` / `server/` / `client/`, KHÔNG đổi số / logic. Quái yêu tộc vào game dùng **hình có sẵn / đổi màu** (khung bí danh `mon-<kind>`, `docs/COT_TRUYEN.md` mục 11.5); mỗi bản đồ ≤ 6 trùm sinh sẵn, tổng quái < ~70 (mục 11.3).
- **Dùng cho Dev D:** sổ này là đầu vào để D **đề xuất quái + trùm** thành tài liệu (mẫu `docs/QUAI_HOA_THAN_DE_XUAT.md`); bảng quái trên đã liệt kê đủ id nguồn / `canh_gioi` / `muc` / `he` / chiêu / rơi để D cân bằng (`can-bang`).
- **Dùng cho Dev E:** NPC + 5 mẩu lore / tộc + biến cố (`ev.*`) là nguyên liệu viết chuỗi việc phụ + kỳ ngộ (mục 11.4).
- **Dùng cho Dev A:** bảng "Đề xuất đặt bản đồ" + `COT_TRUYEN.md` mục 11.3 là đầu vào A5 (đăng ký bản đồ + cổng phụ, mở nhưng trống `monsterCap {}`). A chốt id bản đồ / kích thước / toạ độ cổng phụ.
- **Ràng buộc:** không tên riêng của truyện / game khác (`FOREIGN_NAMES`); không chữ Hán. Mỗi mục ghi một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (loại `du_lieu`, mô tả "sổ lore yêu tộc") khi đưa vào game.
