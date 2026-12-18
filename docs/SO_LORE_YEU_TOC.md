# Sổ lore yêu tộc — Hồ, Xà, Hùng, Hổ, Viên (cho D / E / A)

> **Issue:** #2035 [83-G, hướng 2]. Refs `docs/COT_TRUYEN.md` mục 11.3. **Mục đích:** sổ tra cứu nội dung gốc Vạn Kiếp Tu Tiên (Asset nguồn 3) cho **năm tộc yêu** của đợt 4, giúp Dev D đề xuất quái / trùm và Dev E viết NPC / chuỗi việc phụ, Dev A đăng ký bản đồ yêu tộc (nhánh phụ ngoài mạch chính). **Đây là tài liệu tham khảo, KHÔNG đổi game** — KHÔNG đụng `shared/` / `server/` / `client/`, KHÔNG đổi số / logic.
>
> **Đọc trước:** `docs/COT_TRUYEN.md` (mục 11.3 — bảng đề xuất năm bản đồ + quy trình mỗi bản đồ) và `docs/TU_DIEN_TIEN_GIOI.md`. Sổ lore tông môn là `docs/SO_LORE_DOT_4.md`; tồn kho tổng thể VKTT là #1422.
>
> **Trạng thái PR:** đợt 1 (đã merge) = Hồ + Xà; đợt 2 (đã merge) = Hùng + Hổ; **đợt 3 (PR này) = Viên** (1 tộc, docs-only). **Cả năm tộc đã ghi đủ khi ba đợt merge.**

## Bảng tên bản đồ yêu tộc (đầu vào A5 — `map:scan make`)

> **Cho Dev A** (A5: đăng ký bản đồ yêu tộc + mở cổng, mục 83). **Tên đã chốt trong game** (hai bản đồ đã merge `main` #2087 / #2089; townName + cổng vào do A đổi trong PR #2096 theo bốn tên G đề xuất ở đây). Tên tiếng Việt, **KHÔNG chữ Hán**. **Hùng (U Hùng Lĩnh) + Hổ (Liệt Hổ Hoang) đã thêm ở đợt 2** — id bản đồ + địa hình đã chốt theo `COT_TRUYEN.md` mục 11.3; **tên trạm / cổng phụ chờ A5 chốt** (id cổng phải khớp `PORTALS` bản đồ cha). **Viên (Linh Viên Sơn) đã thêm ở đợt 3 (PR này)** — id bản đồ + địa hình chốt theo `COT_TRUYEN.md` mục 11.3; tên trạm / cổng phụ chờ A5 chốt.

| Map id | Tên bản đồ | townName (trạm an toàn) | wildName (vùng hoang) | Cổng vào (ở bản đồ cha) | Cổng về (ở bản đồ yêu tộc) | Địa hình |
| --- | --- | --- | --- | --- | --- | --- |
| `ho_lam_hai` | Hồ Lâm Hải | Mị Ảnh Trạm | Hồ Lâm Hải | Vọng Hồ Quan (ở Hắc Phong Cốc, rìa đông — `hac_phong_dong`) | Hồi Cốc Quan | Rừng rậm xen sơn mạch và hang yêu vực; hồ tinh mị hoặc hóa hình sống lẫn người, càng vào sâu càng hiểm. |
| `ma_xa_hoang` | Ma Xà Hoang | Hương Hỏa Trạm | Ma Xà Hoang | Vọng Xà Quan (ở Âm Sương Trạch, rìa tây nam — `am_suong_tay`) | Hồi Hoang Quan | Rừng ẩm ven hồ đầm lầy, miếu làng bỏ hoang; xà yêu sống nhờ hương hỏa, miếu bị đốt thì trả thù. |
| `u_hung_linh` | U Hùng Lĩnh | *(chờ A5)* | U Hùng Lĩnh | Cổng phụ Hàn Vân Lĩnh *(chờ A5 chốt id + toạ độ)* | *(chờ A5 — đề xuất theo lối Vọng/Hồi)* | Sơn mạch tuyết xen rừng rậm và hoang nguyên; càng vào sâu là yêu vực hang gấu, trùm U Hùng Vương ngủ giữa mắt linh mạch. |
| `liet_ho_hoang` | Liệt Hổ Hoang | *(chờ A5)* | Liệt Hổ Hoang | Cổng phụ Lang Hoang *(chờ A5 chốt id + toạ độ)* | *(chờ A5 — đề xuất theo lối Vọng/Hồi)* | Rừng rậm và sơn mạch hoang; cọp hiếu chiến canh từng lối, trùm Bạch Sát Hổ Vương nằm giữa rừng cỏ mọc sắc như lưỡi dao. |
| `linh_vien_son` | Linh Viên Sơn | *(chờ A5)* | Linh Viên Sơn | Cổng phụ *(chờ A5 chốt id + toạ độ bản đồ cha)* | *(chờ A5 — đề xuất theo lối Vọng/Hồi)* | Sơn mạch xen rừng rậm và hang yêu vực; vượn hiếu học bắt chước người, tương truyền nghe kinh dưới chùa Kim Cương, càng vào sâu càng hiểm. |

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
| 3 | Hùng tộc (Gấu) | U Hùng Lĩnh | `yeu:7` | 3,7 | ✓ PR đợt 2 |
| 4 | Hổ tộc (Cọp) | Liệt Hổ Hoang | `yeu:20` | 3,7 | ✓ PR đợt 2 |
| 5 | Viên tộc (Vượn) | Linh Viên Sơn | `yeu:29` | 3 | ✓ PR đợt 3 |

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

## 3. Hùng tộc (Gấu — U Hùng Lĩnh)

- **Lãnh địa + địa hình:** **U Hùng Lĩnh** (`dia-danh.json` `yeu:7`, toạ độ nguồn `(x 1304.2, y 256.6)`, `cap_nen` 3,7). Địa hình nguồn (`dia_hinh`): **sơn mạch (`son_mach`), rừng rậm (`rung_ram`), hoang nguyên (`hoang_nguyen`), yêu vực (`yeu_vuc`)**. Hệ (tho): **đông**.
- **Tính cách + quan hệ:** Gấu — **chậm, lì, trọng lời thề. Chư hầu của Tuyết Bằng** (`mo_ta`). Trọng lời thề hơn mạng: lão Hùng già sẵn sàng chết trước hang con mình còn hơn phá lời thề (`ev.hd_yeu_hung_loi_the`); con nào cũng "thề giữ" một ngọn núi, một lối hẹp, giữ đến khi chết (`enemy.hung_u_lanh`, `enemy.kim_boi_hung`). Chư hầu của Tuyết Bằng tộc — vết thệ ấn của Bằng khắc trên ngực U Hùng Vương từ đời ông nó (`enemy.u_hung_vuong`).
- **Vị trí trong địa lý Tiên Giới:** toạ độ nguồn `(1304, 257)` — phía tây, rìa bắc (vùng sơn mạch tuyết). Là **bản đồ nhánh phụ** bậc **Nguyên Anh** (theo `COT_TRUYEN.md` mục 11.3), **đề xuất nối cổng phụ từ Hàn Vân Lĩnh** (chuỗi chương 4 Bằng tộc — cổng bắc Hàn Vân Lĩnh hiện là cuối chuỗi, cần A chốt cổng phụ mới). Nét chính từ nguồn: gấu chậm lì, trọng lời thề, chư hầu Tuyết Bằng; trùm U Hùng Vương mang vết thệ ấn của Bằng.
- **Bảng quái của tộc** (từ `/content/enemies/yeu_thu/*.yaml`, lọc `toc: "hung"`):

| id nguồn | Tên | `canh_gioi` | `muc` | `he` | Chiêu | Rơi (vật phẩm — tỉ lệ nếu có) | Mô tả |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `enemy.hung_au` | Hùng Ấu | 0 | thường | thổ | — | Yêu Bì | Gấu non lông đen còn xù, lạc mẹ giữa tuyết. Nó gầm như mèo, nhưng cào thì không như mèo. |
| `enemy.hung_non` | Hắc Hùng | 1 | thường | thổ | Can Xé, Thiết Bì Hộ Thể | Hàn Thiết | Gấu đen đứng dậy giữa tuyết, thở ra khói. Nó không vội, vì nó biết ngươi chạy không xa. |
| `enemy.thiet_bi_hung` | Thiết Bì Hùng | 2 | thường | thổ, kim | Can Xé, Mãnh Phác, Thiết Bì Hộ Thể | Khai Khiếu Châu (0,12), Hàn Thiết | (nguồn không có mô tả) — bản ghi `tay_tho.yaml` chỉ có id / tên / loài / tộc / cảnh giới / tiểu cảnh giới / hệ / địa hình / chiêu / rơi, KHÔNG có `mo_ta`. |
| `enemy.ban_son_hung` | Bàn Sơn Hùng | 3 (tiểu 1) | thường | thổ | Can Xé, Hùng Chưởng Chấn Địa, Thiết Bì Hộ Thể | Xuyên Bích Giác (0,12), Địa Mạch Linh Châu | Gấu lớn bằng ngôi miếu, quen lấy tảng đá chặn cửa hang. Nó đẩy đá ra là để đi ăn. |
| `enemy.hung_u_lanh` | U Lĩnh Hùng | 3 | tinh anh | thổ, băng | Can Xé, Mãnh Phác, Thiết Bì Hộ Thể | Xuyên Bích Giác (0,25), Liệt Địa Quyền, Bất Động Phù | Hùng tộc trọng lời thề; con này đã thề giữ lối hẹp trên U Hùng Lĩnh, giữ đến khi chết. Móng ghim vào đá như vào bùn. |
| `enemy.kim_boi_hung` | Kim Bối Hùng | 4 | thường | thổ, kim | Mãnh Phác, Hùng Chưởng Chấn Địa, Thiết Bì Hộ Thể | Huyền Quan Tủy (0,12), Bàn Sơn Ấn, Kim Bối Hùng Bì | Lưng phủ lớp lông cứng ánh vàng như đồng đúc, phi kiếm chém vào tóe lửa. Nó thề giữ ngọn núi này với ai đó đã chết từ lâu. |
| `enemy.thai_nhac_hung` | Thái Nhạc Hùng | 5 | thường | thổ, băng | Mãnh Phác, Hùng Chưởng Chấn Địa, Thiết Bì Hộ Thể, Yêu Huyết Tái Sinh | Hư Linh Phách (0,12), Linh Lung Trấn Nhạc Tháp, Hậu Thổ Thần Bi, Thái Nhạc Hùng Đởm, Ngũ Sắc Thần Thạch | Nằm ngủ trên sườn núi lâu đến mức cây mọc trên lưng. Nó thức dậy thì núi lở nửa bên. |
| `enemy.u_hung_vuong` | U Hùng Vương | 5 | **boss** | thổ, kim | Hám Sơn Trọng Chưởng, Hùng Chưởng Chấn Địa, Thiết Bì Hộ Thể, Yêu Huyết Tái Sinh | Hư Linh Phách (0,4), Thái Nhạc Hùng Đởm, Thiết Thệ Hùng Tâm, Hùng Tâm Kính (đồ phổ) | Trên ngực nó còn vết thệ ấn của Tuyết Bằng, khắc từ đời ông nó. Nó đứng dậy chậm, nhưng đã đứng dậy thì chưa từng lùi một bước. |

- **Rơi cấp tộc** (`toc_yeu.hung.roi`, tỉ lệ rơi sách / hạch từ mọi quái Hùng): Yêu Bì (0,45), Hùng Đảm (0,3), Hùng Chưởng (0,25), Huyền Hùng Huyết (0,1), Kim Bối Hùng Bì (0,06), Thái Nhạc Hùng Đởm (0,04), Thiết Thệ Hùng Tâm (0,03).
- **NPC liên quan:** KHÔNG có NPC ẩn trong nhân tộc gắn tộc Hùng (khác Hồ có Hạ Hầu Nhu, Xà có Minh Độ) — Hùng/Hổ là tộc đối đầu trực diện, không ẩn mình trong thế gia nhân tộc.
- **Chuỗi biến cố + kỳ ngộ** (`/content/encounters/**`):
  - **Lời thề Hùng tộc** (`chain.hd_yeu_hung_loi_the` / `ev.hd_yeu_hung_loi_the`, `/content/encounters/hoang_da/yeu_vuc.yaml`, `tags.toc_yeu: [hung]`, cảnh giới 1–4, nhân quả + kỳ ngộ) — lão nhân vai rộng, tai gấu lộ sau mái tóc bạc, chắn lối: *"Ba đứa nhỏ ta còn ở hang sau núi. Ngươi thề không giết Hùng nào ở lĩnh này, ta cho ngươi một vật."* Giơ tay thề → được **Hùng Đảm**, đạo tâm +1, danh vọng yêu tộc +5; từ chối → lão tránh đường ("Hùng tộc không ép ai thề"); ra tay → phải chiến + gieo oán hận.
  - **Hùng Ấu Báo Ân** (`ev.hd_yeu_hung_tra_loi`, bước 1 của chuỗi trên) — thiếu niên gấu con (con lão năm xưa) cúi đầu ba lần: *"Ta là ..., con lão Hùng tộc năm xưa. Cha dặn, kẻ giữ lời thì cho mượn móng."* Cùng đánh thợ săn / quát thợ săn / mua họ rời núi / chỉ nhận bọc lá — đều nối chuỗi.
  - **Gấu ngủ Vân Sơn** (`ev.di_bao_van_son`, `/content/encounters/di_bao.yaml`, cảnh giới 4–5, kỳ ngộ + nguy hiểm) — *"Sườn bắc Vân Sơn có một quả đồi tuyết phập phồng như đang thở, tùng mọc kín trên lưng. Thái Nhạc Hùng ngủ đó nghìn năm, đè lên mắt linh mạch, giữa hai chân trước ôm một hạt châu tỏa hơi lạnh."* Manh mối trùm Thái Nhạc Hùng (boss ẩn trong di bảo).
  - **Gấu ngủ đông thức giấc** (`ev.bc_hd_gau_thuc_giac`, `/content/encounters/bien_co/hoang_da.yaml`, `tags.toc_yeu: [hung]`, cảnh giới 0–3, nguy hiểm) — *"Cái hang ngươi chọn để tĩnh tọa ấm lạ thường. Góc tối bỗng thở ra một hơi nặng mùi mật ong: một con {gau} ngủ đông vừa mở mắt."*
- **5 mẩu lore (kèm lớp sự thật):**
  1. *"Gấu. Chậm, lì, trọng lời thề. Chư hầu của Tuyết Bằng."* — đặc tính tộc (`toc_yeu.hung.mo_ta`). Lớp `da_su`.
  2. *"Hùng tộc trọng lời thề; con này đã thề giữ lối hẹp trên U Hùng Lĩnh, giữ đến khi chết. Móng ghim vào đá như vào bùn."* — U Lĩnh Hùng (`enemy.hung_u_lanh.mo_ta`). Lớp `da_su`.
  3. *"Ba đứa nhỏ ta còn ở hang sau núi. Ngươi thề không giết Hùng nào ở lĩnh này, ta cho ngươi một vật."* — Lời thề Hùng tộc (`ev.hd_yeu_hung_loi_the.text`). Lớp `da_su`.
  4. *"Trên ngực nó còn vết thệ ấn của Tuyết Bằng, khắc từ đời ông nó. Nó đứng dậy chậm, nhưng đã đứng dậy thì chưa từng lùi một bước."* — U Hùng Vương (`enemy.u_hung_vuong.mo_ta`). Lớp `chan_tuong` (manh mối chư hầu / liên minh ngầm với Bằng tộc).
  5. *"Nằm ngủ trên sườn núi lâu đến mức cây mọc trên lưng. Nó thức dậy thì núi lở nửa bên."* — Thái Nhạc Hùng (`enemy.thai_nhac_hung.mo_ta`). Lớp `da_su` (chuyển `chan_tuong` nếu E gắn với di bảo Vân Sơn).
- **Đề xuất đặt bản đồ (U Hùng Lĩnh):**
  - **Bậc cảnh giới:** Nguyên Anh (theo `COT_TRUYEN.md` mục 11.3; quái trải `canh_gioi` 0–5, trùm boss ở 5 — D điều chỉnh dải sinh theo bậc bản đồ).
  - **Nối từ bản đồ có sẵn:** cổng phụ của **Hàn Vân Lĩnh** (chuỗi chương 4 Bằng tộc — cổng bắc Hàn Vân Lĩnh hiện là cuối chuỗi, cần A chốt cổng phụ mới; toạ độ nguồn `(1304, 257)` chỉ là tham khảo lore).
  - **3–4 địa điểm trong bản đồ:** (a) **U Hùng Lĩnh** — trung tâm lãnh địa (`yeu:7`); (b) **hoang nguyên tuyết** (`hoang_nguyen`) — vùng Hùng Ấu / Hắc Hùng cảnh giới 0–1; (c) **sơn mạch + rừng rậm** (`son_mach` / `rung_ram`) — vùng Thiết Bì Hùng / Bàn Sơn Hùng / U Lĩnh Hùng cảnh giới 2–3; (d) **yêu vực hang núi** (`yeu_vuc`) — Kim Bối Hùng (4), Thái Nhạc Hùng (5) và U Hùng Vương (5).
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Lãnh địa tộc | `site/data/dia-danh.json` | `yeu:7` |
| Định nghĩa tộc (địa hình, hệ, mô tả, rơi) | `/content/world/toc_yeu.yaml` | `toc.hung` |
| Quái thường bậc 0 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.hung_au` |
| Quái thường bậc 1 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.hung_non` |
| Quái thường bậc 2 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.thiet_bi_hung` |
| Quái thường bậc 3 (tiểu 1) | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.ban_son_hung` |
| Tinh anh bậc 3 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.hung_u_lanh` |
| Quái thường bậc 4 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.kim_boi_hung` |
| Quái thường bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.thai_nhac_hung` |
| Trùm boss bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.u_hung_vuong` |
| Biến cố Lời thề Hùng tộc | `/content/encounters/hoang_da/yeu_vuc.yaml` | `chain.hd_yeu_hung_loi_the` / `ev.hd_yeu_hung_loi_the` |
| Biến cố Hùng Ấu Báo Ân | `/content/encounters/hoang_da/yeu_vuc.yaml` | `ev.hd_yeu_hung_tra_loi` |
| Biến cố Gấu ngủ Vân Sơn | `/content/encounters/di_bao.yaml` | `ev.di_bao_van_son` |
| Biến cố Gấu ngủ đông thức giấc | `/content/encounters/bien_co/hoang_da.yaml` | `ev.bc_hd_gau_thuc_giac` |

---

## 4. Hổ tộc (Cọp — Liệt Hổ Hoang)

- **Lãnh địa + địa hình:** **Liệt Hổ Hoang** (`dia-danh.json` `yeu:20`, toạ độ nguồn `(x 1238.8, y 445.4)`, `cap_nen` 3,7). Địa hình nguồn (`dia_hinh`): **rừng rậm (`rung_ram`), sơn mạch (`son_mach`), yêu vực (`yeu_vuc`)**. Hệ (tho): **đông**.
- **Tính cách + quan hệ:** Cọp — **hiếu chiến, tôn kẻ mạnh. Tranh ngôi đầu yêu tộc với Tuyết Bằng** (`mo_ta`). Không ẩn mình, không trọng lời thề như Hùng: Hổ tộc tôn sùng sức mạnh thuần tuý, con nào cũng "mang oán khí của kẻ chưa thắng" (`enemy.ho_kim_cuong`), tướng không gầm vì "kẻ mạnh không cần gầm" (`enemy.ho_liet_vuong`). Cạnh tranh trực diện với Tuyết Bằng tộc — Tùng Phong Hổ Tôn "đã thắng Tuyết Bằng một trận, giờ đi tìm trận thứ hai" (`enemy.tung_phong_ho_ton`).
- **Vị trí trong địa lý Tiên Giới:** toạ độ nguồn `(1239, 445)` — phía tây-nam, trong vùng Lang Hoang (chương 5, Hóa Thần). Là **bản đồ nhánh phụ** bậc **Hóa Thần** (theo `COT_TRUYEN.md` mục 11.3), **đề xuất nối cổng phụ từ Lang Hoang**. Nét chính từ nguồn: cọp hiếu chiến, tôn kẻ mạnh, tranh ngôi đầu yêu tộc với Tuyết Bằng; trùm Bạch Sát Hổ Vương có Bạch Hổ huyết.
- **Bảng quái của tộc** (từ `/content/enemies/yeu_thu/*.yaml`, lọc `toc: "ho_cop"`):

| id nguồn | Tên | `canh_gioi` | `muc` | `he` | Chiêu | Rơi (vật phẩm — tỉ lệ nếu có) | Mô tả |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `enemy.ho_au` | Hổ Ấu | 0 | thường | kim | — | Yêu Bì | Hổ con mới thay răng, vằn còn mờ. Mẹ nó đi săn chưa về; nếu nghe tiếng gầm sau lưng thì đã muộn. |
| `enemy.phan_son_au_ho` | Phần Sơn Ấu Hổ | 1 | thường | hỏa, thổ | Hỏa Toan Phún, Can Xé | — | Hổ con lông đỏ vằn đen, ngáp một cái là phả ra hơi nóng như miệng lò. Chỗ nó nằm ngủ, rơm xém thành một vòng tròn. |
| `enemy.ho_van` | Ban Văn Hổ | 1 (tiểu 2) | thường | kim | Can Xé, Mãnh Phác, Hổ Khiếu Sơn Lâm | Yêu Bì | Vằn đen vàng lẫn trong lau sậy. Hổ tộc tôn kẻ mạnh, nó đánh để thử xem ngươi có đáng sống không. |
| `enemy.bach_van_thieu_ho` | Bạch Văn Thiếu Hổ | 1 | thường (tiến hóa) | kim | Can Xé, Mãnh Hổ Phác Sát | Hổ Nha | Hổ trắng choai bằng con chó săn, vằn đen đã rõ nét. Nó rình mồi cả buổi, vồ hụt thì làm như chưa từng vồ. |
| `enemy.ho_kim_cuong` | Kim Trảo Hổ | 2 | thường | kim, hỏa | Can Xé, Hổ Khiếu Sơn Lâm, Mãnh Hổ Phác Sát | Khai Khiếu Châu (0,12), Hổ Cốt | Tiếng gầm làm lá rụng ngược. Hổ tộc tranh ngôi đầu với Tuyết Bằng, con nào cũng mang oán khí của kẻ chưa thắng. |
| `enemy.huyet_nha_bao` | Huyết Nha Báo | 3 | thường | hỏa | Can Xé, Mãnh Hổ Phác Sát, Hổ Khiếu Sơn Lâm | Xuyên Bích Giác (0,12), Xích Long Quả | (nguồn không có mô tả) — bản ghi `dong_tho.yaml` chỉ có id / tên / loài / tộc / cảnh giới / tiểu cảnh giới / hệ / địa hình / chiêu / rơi, KHÔNG có `mo_ta`. |
| `enemy.ho_liet_vuong` | Liệt Hổ Tướng | 3 | tinh anh | kim, hỏa | Mãnh Phác, Hổ Khiếu Sơn Lâm, Mãnh Hổ Phác Sát | Xuyên Bích Giác (0,25), Hổ Cốt ×2, Tử Kim Phi Kiếm, Long Hổ Đan (cảnh 3) | Tướng của Liệt Hổ Hoang, trên trán một vết đao cũ. Nó không gầm, vì kẻ mạnh không cần gầm. |
| `enemy.bach_van_manh_ho` | Bạch Văn Mãnh Hổ | 3 | thường | kim | Can Xé, Mãnh Hổ Phác Sát, Hổ Khiếu Sơn Lâm | Xuyên Bích Giác (0,12), Hổ Cốt ×2 | Hổ trắng lớn như con trâu, vằn đen giữa trán đang tụ lại thành nét ngang. Nó gầm một tiếng, chim cả cánh rừng bay hết. |
| `enemy.bach_ngach_ho` | Bạch Ngạch Hổ | 4 | thường | kim | Can Xé, Mãnh Hổ Phác Sát, Hổ Khiếu Sơn Lâm | Huyền Quan Tủy (0,12), Hổ Cốt ×2, Kim Giao Tiễn, Canh Kim Tinh | Trán trắng có vằn như chữ Vương. Cả cánh rừng nó đi qua không còn tiếng côn trùng. |
| `enemy.hac_sat_ho_tuong` | Hắc Sát Hổ Tướng | 4 (tiểu 1) | tinh anh | kim, hỏa | Mãnh Phác, Hổ Khiếu Sơn Lâm, Mãnh Hổ Phác Sát, Yêu Huyết Tái Sinh | Huyền Quan Tủy (0,25), Hổ Cốt ×3, Liệt Dương Thần Kích, Bạch Hổ Sát Cốt, Liệt Hổ Kim Trảo, Liệt Hổ Đao (đồ phổ) | Hổ đen lông nhuốm khói, trên lưng còn mảnh giáp của tướng người nó từng giết. Nó ra trận trước bầy, và về sau cùng. |
| `enemy.tung_phong_ho_ton` | Tùng Phong Hổ Tôn | 5 | thường | kim, phong | Can Xé, Mãnh Hổ Phác Sát, Hổ Khiếu Sơn Lâm, Yêu Huyết Tái Sinh | Cửu Thiên Cương Phong, Hư Linh Phách (0,12), Ba Tiêu Phiến, Bạch Hổ Sát Cốt | Gió đi trước nó nửa dặm, cây rạp xuống rồi mới thấy bóng vằn. Nó đã thắng Tuyết Bằng một trận, giờ đi tìm trận thứ hai. |
| `enemy.bach_sat_ho_vuong` | Bạch Sát Hổ Vương | 5 | **boss** | kim, phong | Mãnh Hổ Phác Sát, Bạch Hổ Liệt Sát, Hổ Khiếu Sơn Lâm, Yêu Huyết Tái Sinh | Hư Linh Phách (0,4), Hổ Cốt ×4, Yêu Vương Nội Đan, Bạch Hổ Sát Cốt, Bạch Hổ Huyết Phách, Bạch Hổ Đao (đồ phổ) | Lông nó trắng từ năm lên ba, bầy hổ bảo trong máu nó có một giọt Bạch Hổ huyết. Chỗ nó nằm, cỏ mọc lên đều sắc như lưỡi dao. |
| `enemy.phan_son_ho` | Phần Sơn Hổ | 5 | thường | hỏa, thổ | Mãnh Hổ Phác Sát, Hổ Khiếu Sơn Lâm, Hỏa Toan Phún, Can Xé | Hư Linh Phách (0,12), Hổ Cốt ×4, Bạch Hổ Sát Cốt, Liệt Hổ Kim Trảo | Hổ vằn đỏ, đi qua sườn núi nào thì cỏ cháy thành một vệt đen. Người Liệt Hổ Hoang đốt rừng lúc nó ngủ, ba ngày sau làng ấy thành tro. |

- **Rơi cấp tộc** (`toc_yeu.ho_cop.roi`, tỉ lệ rơi sách / hạch từ mọi quái Hổ): Yêu Bì (0,4), Hổ Nha (0,35), Hổ Cốt (0,2), Hổ Vương Tu (0,08), Liệt Hổ Kim Trảo (0,06), Bạch Hổ Sát Cốt (0,04), Bạch Hổ Huyết Phách (0,03).
- **NPC liên quan:** KHÔNG có NPC ẩn trong nhân tộc gắn tộc Hổ (như Hùng) — Hổ tộc đối đầu trực diện, không có manh mối "yêu tộc ẩn trong người" như Hồ (Hạ Hầu Nhu) / Xà (Minh Độ).
- **Chuỗi biến cố + kỳ ngộ** (`/content/encounters/**`): KHÔNG có biến cố gắn riêng tộc Hổ (`tags.toc_yeu` KHÔNG có `ho_cop` — khác Hồ/Hùng có chuỗi lời thề). Chỉ có biến cố thợ săn chung ở khu Lang Hoang có thể đặt thợ săn đối đầu Hổ: **Đi săn cùng thợ** (`ev.ls_di_san_cung_tho`, `/content/encounters/thanh_tran/son_thuy.yaml`, `tags.dac_trung: [lang_san]`, cảnh giới 0–2) — *"…vác cung, dắt hai chó săn, chặn ngươi lại: 'Con {yeu_thu} mấy hôm nay về phá chuồng. Đi với ta một chuyến? Da chia đôi, thịt chia cả làng.'"* E có thể gắn `yeu_thu` = quái Hổ để tạo xung đột thợ săn ↔ Hổ tộc.
- **5 mẩu lore (kèm lớp sự thật):**
  1. *"Cọp. Hiếu chiến, tôn kẻ mạnh. Tranh ngôi đầu yêu tộc với Tuyết Bằng."* — đặc tính tộc (`toc_yeu.ho_cop.mo_ta`). Lớp `da_su`.
  2. *"Hổ tộc tranh ngôi đầu với Tuyết Bằng, con nào cũng mang oán khí của kẻ chưa thắng."* — Kim Trảo Hổ (`enemy.ho_kim_cuong.mo_ta`). Lớp `da_su` (xung đột Hổ ↔ Bằng).
  3. *"Tướng của Liệt Hổ Hoang, trên trán một vết đao cũ. Nó không gầm, vì kẻ mạnh không cần gầm."* — Liệt Hổ Tướng (`enemy.ho_liet_vuong.mo_ta`). Lớp `da_su`.
  4. *"Gió đi trước nó nửa dặm, cây rạp xuống rồi mới thấy bóng vằn. Nó đã thắng Tuyết Bằng một trận, giờ đi tìm trận thứ hai."* — Tùng Phong Hổ Tôn (`enemy.tung_phong_ho_ton.mo_ta`). Lớp `da_su` (manh mối trận chiến với Bằng tộc).
  5. *"Lông nó trắng từ năm lên ba, bầy hổ bảo trong máu nó có một giọt Bạch Hổ huyết. Chỗ nó nằm, cỏ mọc lên đều sắc như lưỡi dao."* — Bạch Sát Hổ Vương (`enemy.bach_sat_ho_vuong.mo_ta`). Lớp `da_su` (chuyển `chan_tuong` nếu E lộ "giọt Bạch Hổ huyết" là nguồn sức mạnh / lời nguyền).
- **Đề xuất đặt bản đồ (Liệt Hổ Hoang):**
  - **Bậc cảnh giới:** Hóa Thần (theo `COT_TRUYEN.md` mục 11.3; quái trải `canh_gioi` 0–5, trùm boss ở 5 — D điều chỉnh dải sinh theo bậc bản đồ).
  - **Nối từ bản đồ có sẵn:** cổng phụ của **Lang Hoang** (chương 5, Hóa Thần — toạ độ nguồn `(1239, 445)` chỉ là tham khảo lore; A chốt id + toạ độ cổng phụ khớp `PORTALS` Lang Hoang).
  - **3–4 địa điểm trong bản đồ:** (a) **Liệt Hổ Hoang** — trung tâm lãnh địa (`yeu:20`); (b) **rừng rậm lau sậy** (`rung_ram`) — vùng Hổ Ấu / Ban Văn Hổ / Bạch Văn Thiếu Hổ cảnh giới 0–1; (c) **sơn mạch** (`son_mach`) — vùng Kim Trảo Hổ / Liệt Hổ Tướng / Bạch Ngạch Hổ cảnh giới 2–4; (d) **yêu vực + sườn núi cháy** (`yeu_vuc`) — Hắc Sát Hổ Tướng (4), Tùng Phong Hổ Tôn (5), Bạch Sát Hổ Vương (5) và Phần Sơn Hổ (5).
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Lãnh địa tộc | `site/data/dia-danh.json` | `yeu:20` |
| Định nghĩa tộc (địa hình, hệ, mô tả, rơi) | `/content/world/toc_yeu.yaml` | `toc.ho_cop` |
| Quái thường bậc 0 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.ho_au` |
| Quái thường bậc 1 (hỏa) | `/content/enemies/yeu_thu/au_thu.yaml` | `enemy.phan_son_au_ho` |
| Quái thường bậc 1 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.ho_van` |
| Linh hổ tiến hóa bậc 1 | `/content/enemies/yeu_thu/linh_thu_tien_hoa.yaml` | `enemy.bach_van_thieu_ho` |
| Quái thường bậc 2 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.ho_kim_cuong` |
| Quái thường bậc 3 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.huyet_nha_bao` |
| Tinh anh bậc 3 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.ho_liet_vuong` |
| Quái thường bậc 3 | `/content/enemies/yeu_thu/linh_thu_tien_hoa.yaml` | `enemy.bach_van_manh_ho` |
| Quái thường bậc 4 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.bach_ngach_ho` |
| Tinh anh bậc 4 (tiểu 1) | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.hac_sat_ho_tuong` |
| Quái thường bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.tung_phong_ho_ton` |
| Trùm boss bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.bach_sat_ho_vuong` |
| Quái thường bậc 5 (hỏa) | `/content/enemies/yeu_thu/hoa_than.yaml` | `enemy.phan_son_ho` |
| Biến cố thợ săn chung (khu Lang Hoang) | `/content/encounters/thanh_tran/son_thuy.yaml` | `ev.ls_di_san_cung_tho` |

---

## 5. Viên tộc (Vượn — Linh Viên Sơn)

- **Lãnh địa + địa hình:** **Linh Viên Sơn** (`dia-danh.json` `yeu:29`, toạ độ nguồn `(x 1132.8, y 685.6)`, `cap_nen` 3). Hai địa danh con (`loai: "sao_huyet"`, cùng `toc: "vien"`): **Huyết Huyệt** (`yeu:29:sao:9503`, `cap_nen` 2,5) và **U Tinh Quật** (`yeu:29:sao:13916`, `cap_nen` 2,3). Địa hình nguồn (`dia_hinh`): **sơn mạch (`son_mach`), rừng rậm (`rung_ram`), yêu vực (`yeu_vuc`)**. Hệ (tho): **đông**.
- **Tính cách + quan hệ:** Vượn — **hiếu học, bắt chước người; tương truyền nghe kinh dưới chùa Kim Cương sơn** (`mo_ta`). Nét đặc trưng nhất: giỏi nhại và học nhanh — học chiêu / học kinh chỉ qua một lần thấy, trùm Thính Pháp Viên Vương *"nhìn một lần rồi đánh trả đúng chiêu ấy"*, Thông Tý Viên *"ngươi ra chiêu nào, nó đánh lại đúng chiêu ấy"*. Không có quan hệ chư hầu rõ trong nguồn (khác Hùng — chư hầu Tuyết Bằng; Xà — chư hầu Chu tộc); đối lập với chính đạo ở chỗ là yêu tộc "nghe kinh" sống gần chùa.
- **Vị trí trong địa lý Tiên Giới:** toạ độ nguồn `(1133, 686)` — phía đông, vùng sơn mạch (gần sông Kim Viên Khê `azgaar:river:108`). Là **bản đồ nhánh phụ** bậc **Hóa Thần – Luyện Hư** (theo `COT_TRUYEN.md` mục 11.3), **đề xuất nối cổng phụ từ Uy Vân Kinh**. Nét chính từ nguồn: vượn hiếu học bắt chước người, nghe kinh dưới chùa Kim Cương; trùm Thính Pháp Viên Vương học được cả thế quyền của võ tăng.
- **Bảng quái của tộc** (từ `/content/enemies/yeu_thu/*.yaml`, lọc `toc: "vien"`):

| id nguồn | Tên | `canh_gioi` | `muc` | `he` | Chiêu | Rơi (vật phẩm — tỉ lệ nếu có) | Mô tả |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `enemy.da_vien` | Dã Viên | 0 | thường | thổ | Yêu Nha Phệ, Phi Thạch Kích | Viên Mao | Vượn hoang chưa khai linh trí, mới biết ném đá và giật đồ. Giật được túi của ai, nó trèo lên cây lục từng món. |
| `enemy.vien_con` | Bạch Viên | 1 | thường | mộc, thổ | Yêu Nha Phệ, Phi Thạch Kích, Tâm Viên Ý Mã | Yêu Bì | Vượn trắng ngồi xếp bằng trên đá, tay lần chuỗi hạt bằng quả rừng. Nó nhại tiếng tụng kinh, chưa chắc đã hiểu. |
| `enemy.vien_linh` | Linh Viên | 2 | thường | mộc, thổ | Yêu Nha Phệ, Phi Thạch Kích, Tâm Viên Ý Mã | Khai Khiếu Châu (0,12), Viên Tâm Huyết | Nghe kinh dưới chùa Kim Cương đã ba mươi năm, đã biết nhìn người bằng ánh mắt thương hại. Nó học chiêu của ngươi nhanh hơn ngươi học chiêu của nó. |
| `enemy.thong_ty_vien` | Thông Tý Viên | 3 | thường | kim, thổ | Yêu Nha Phệ, Phi Thạch Kích, Tâm Viên Ý Mã | Xuyên Bích Giác (0,12), Viên Tâm Huyết, Thông Tý Viên Cốt | Vượn tay dài chạm đất, cổ đeo cái ấn đồng trộm từ chùa. Ngươi ra chiêu nào, nó đánh lại đúng chiêu ấy. |
| `enemy.vien_tinh_anh` | Kim Cương Viên | 3 | tinh anh | kim, thổ | Phi Thạch Kích, Tâm Viên Ý Mã, Mãnh Phác | Xuyên Bích Giác (0,25), Viên Tâm Huyết, Thu Thủy Kiếm Quyết | Thân đồng da sắt, lưng còn sẹo hương đốt, dấu một lần nghe trộm kinh bị tăng nhân đuổi. Nó ném đá trúng như người ném. |
| `enemy.vien_lao_to` | Đại Thánh Viên | 4 | **boss** | mộc, kim | Phi Thạch Kích, Tâm Viên Ý Mã, Mãnh Phác, Yêu Hống | Huyền Quan Tủy (0,4), Viên Tâm Huyết ×3, Yêu Vương Nội Đan, Thái Thanh Tiên Kinh, Đại Thánh Kim Cốt, Bồ Đề Phù Bút | Cụ vượn trên đỉnh Linh Viên Sơn, ngồi thiền đến khi rêu bám lên vai. Truyền rằng chữ nào nó nghe, chữ ấy thành đạo. |
| `enemy.thinh_kinh_bach_vien` | Thính Kinh Bạch Viên | 4 | thường | kim, thổ | Yêu Nha Phệ, Phi Thạch Kích, Tâm Viên Ý Mã, Mãnh Phác | Huyền Quan Tủy (0,12), Viên Tâm Huyết ×2, Bồ Đề Niệm Châu, Đại Thánh Kim Cốt, Bồ Đề Phù Bút | Vượn lông trắng ngồi trên mái chùa nghe tụng kinh suốt trăm năm, thuộc lòng từng chữ. Ai đi ngang, nó bắt đọc tiếp đoạn kinh dang dở. |
| `enemy.bach_mi_vien_ton` | Bạch Mi Viên Tôn | 5 | thường | kim, mộc | Yêu Nha Phệ, Phi Thạch Kích, Tâm Viên Ý Mã, Kim Cương Phục Ma | Hư Linh Phách (0,12), Viên Tâm Huyết ×3, Đại Thánh Kim Cốt, Linh Viên Xá Lợi | Lông mày bạc dài chấm vai, ngồi trên đỉnh núi lấy móng chép kinh lên vách đá. Ai đọc trộm vách đá ấy, nó đuổi ba ngày không thôi. |
| `enemy.thinh_phap_vien_vuong` | Thính Pháp Viên Vương | 5 | **boss** | kim, thổ | Kim Cương Phục Ma, Tâm Viên Ý Mã, Phi Thạch Kích, Yêu Huyết Tái Sinh | Hư Linh Phách (0,4), Viên Tâm Huyết ×4, Yêu Vương Nội Đan, Đại Thánh Kim Cốt, Thính Pháp Viên Tâm | Ba trăm năm ngồi dưới hiên chùa nghe tụng kinh, học được cả thế quyền của võ tăng. Ngươi ra chiêu nào, nó nhìn một lần rồi đánh trả đúng chiêu ấy. (Tính chất `phan_chan`; vào trận gọi thêm 1 Thính Kinh Bạch Viên.) |

- **Rơi cấp tộc** (`toc_yeu.vien.roi`, tỉ lệ rơi sách / hạch từ mọi quái Viên): Viên Mao (0,4), Viên Tâm Huyết (0,15), Linh Viên Xá Lợi (0,07), Đại Thánh Kim Cốt (0,05), Thông Tý Viên Cốt (0,05), Thính Pháp Viên Tâm (0,03).
- **NPC liên quan:** KHÔNG có NPC ẩn trong nhân tộc gắn tộc Viên (như Hồ — Hạ Hầu Nhu; Xà — Minh Độ). Hai NPC trùng tự "Viên" trong nguồn đều KHÔNG thuộc Viên yêu tộc: `npc.vien_giac` (Viên Giác — tăng nhân Kim Cương Tự, `/content/npc/su_mon.yaml`) và `npc.kieu_vien_son` (Kiều Viễn Sơn — Thanh Vân Kiếm Tông, "Viễn Sơn" chứ không phải "Viên").
- **5 mẩu lore (kèm lớp sự thật):**
  1. *"Vượn. Hiếu học, bắt chước người; tương truyền nghe kinh dưới chùa Kim Cương sơn."* — đặc tính tộc (`toc_yeu.vien.mo_ta`). Lớp `da_su` (truyền miệng về giống loài).
  2. *"Nó học chiêu của ngươi nhanh hơn ngươi học chiêu của nó."* — Linh Viên (`enemy.vien_linh.mo_ta`). Lớp `da_su` (manh mối bắt chước — nét đặc trưng tộc).
  3. *"Vượn tay dài chạm đất, cổ đeo cái ấn đồng trộm từ chùa. Ngươi ra chiêu nào, nó đánh lại đúng chiêu ấy."* — Thông Tý Viên (`enemy.thong_ty_vien.mo_ta`). Lớp `da_su`.
  4. *"Ba trăm năm ngồi dưới hiên chùa nghe tụng kinh, học được cả thế quyền của võ tăng. Ngươi ra chiêu nào, nó nhìn một lần rồi đánh trả đúng chiêu ấy."* — Thính Pháp Viên Vương (`enemy.thinh_phap_vien_vuong.mo_ta`). Lớp `da_su` (chuyển `chan_tuong` nếu E muốn lộ "yêu tộc học được thế quyền võ tăng chính đạo").
  5. *"Cụ vượn trên đỉnh Linh Viên Sơn, ngồi thiền đến khi rêu bám lên vai. Truyền rằng chữ nào nó nghe, chữ ấy thành đạo."* — Đại Thánh Viên (`enemy.vien_lao_to.mo_ta`). Lớp `da_su`.
- **Đề xuất đặt bản đồ (Linh Viên Sơn):**
  - **Bậc cảnh giới:** Hóa Thần – Luyện Hư (theo `COT_TRUYEN.md` mục 11.3; quái trải `canh_gioi` 0–5, trùm boss ở 4–5 — D điều chỉnh dải sinh theo bậc bản đồ).
  - **Nối từ bản đồ có sẵn:** cổng phụ của **Uy Vân Kinh** (theo `COT_TRUYEN.md` mục 11.3 — toạ độ nguồn `(1133, 686)` chỉ là tham khảo lore; A chốt id + toạ độ cổng phụ khớp `PORTALS` Uy Vân Kinh).
  - **3–4 địa điểm trong bản đồ:** (a) **Linh Viên Sơn** — trung tâm lãnh địa (`yeu:29`); (b) **sơn mạch + rừng rậm** (`son_mach` / `rung_ram`) — vùng Dã Viên / Bạch Viên / Linh Viên cảnh giới 0–2; (c) **hang yêu vực** (`yeu_vuc`, Huyết Huyệt `yeu:29:sao:9503` / U Tinh Quật `yeu:29:sao:13916`) — Thông Tý Viên (3), Kim Cương Viên (3), Đại Thánh Viên (4); (d) **đỉnh núi + mái chùa** (`yeu_vuc`) — Thính Kinh Bạch Viên (4), Bạch Mi Viên Tôn (5), Thính Pháp Viên Vương (5).
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Lãnh địa tộc | `site/data/dia-danh.json` | `yeu:29` |
| Lãnh địa con (sao_huyet) | `site/data/dia-danh.json` | `yeu:29:sao:9503` (Huyết Huyệt), `yeu:29:sao:13916` (U Tinh Quật) |
| Định nghĩa tộc (địa hình, hệ, mô tả, rơi) | `/content/world/toc_yeu.yaml` | `toc.vien` |
| Quái thường bậc 0 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.da_vien` |
| Quái thường bậc 1 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.vien_con` |
| Quái thường bậc 2 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.vien_linh` |
| Tinh anh bậc 3 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.vien_tinh_anh` |
| Trùm boss bậc 4 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.vien_lao_to` |
| Quái thường bậc 3 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.thong_ty_vien` |
| Quái thường bậc 4 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.thinh_kinh_bach_vien` |
| Quái thường bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.bach_mi_vien_ton` |
| Trùm boss bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.thinh_phap_vien_vuong` |
| Chiêu Phi Thạch Kích | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.vien_nem_da` |
| Chiêu Tâm Viên Ý Mã | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.vien_bat_chuoc` |
| Thiết bị tộc Viên Tâm Mộc Ngư | `/content/items/phap_khi/toc_yeu.yaml` | `item.vien_tam_moc_ngu` |
| Biến cố gắn riêng tộc Viên | — | KHÔNG có (`tags.toc_yeu` trong `encounters/**` chỉ có bang / giao / hat / ho / hung / lang / xa, KHÔNG có `vien`) |

---

## Ghi chú chung cho D / E / A

- **Thứ tự PR:** đợt 1 (đã merge) = mục 1–2 (Hồ, Xà); đợt 2 (đã merge) = mục 3–4 (Hùng, Hổ); **đợt 3 (PR này) = mục 5 (Viên)**. **≤ 2 tộc / PR** theo issue. **Năm tộc đã ghi đủ — hết #2035 phần sổ lore yêu tộc.**
- **Đây là tài liệu tham khảo, KHÔNG đổi game** — KHÔNG đụng `shared/` / `server/` / `client/`, KHÔNG đổi số / logic. Quái yêu tộc vào game dùng **hình có sẵn / đổi màu** (khung bí danh `mon-<kind>`, `docs/COT_TRUYEN.md` mục 11.5); mỗi bản đồ ≤ 6 trùm sinh sẵn, tổng quái < ~70 (mục 11.3).
- **Dùng cho Dev D:** sổ này là đầu vào để D **đề xuất quái + trùm** thành tài liệu (mẫu `docs/QUAI_HOA_THAN_DE_XUAT.md`); bảng quái trên đã liệt kê đủ id nguồn / `canh_gioi` / `muc` / `he` / chiêu / rơi để D cân bằng (`can-bang`).
- **Dùng cho Dev E:** NPC + 5 mẩu lore / tộc + biến cố (`ev.*`) là nguyên liệu viết chuỗi việc phụ + kỳ ngộ (mục 11.4).
- **Dùng cho Dev A:** bảng "Đề xuất đặt bản đồ" + `COT_TRUYEN.md` mục 11.3 là đầu vào A5 (đăng ký bản đồ + cổng phụ, mở nhưng trống `monsterCap {}`). A chốt id bản đồ / kích thước / toạ độ cổng phụ.
- **Ràng buộc:** không tên riêng của truyện / game khác (`FOREIGN_NAMES`); không chữ Hán. Mỗi mục ghi một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (loại `du_lieu`, mô tả "sổ lore yêu tộc") khi đưa vào game.
