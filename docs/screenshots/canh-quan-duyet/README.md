# Ảnh duyệt cảnh quan đa dạng (mục 84): TẮT | BẬT

Điều kiện 11 của L5 (`docs/THIET_KE_CANH_DA_DANG.md`, A 19/12): hình tự làm CHỈ vào game khi người dùng ĐÃ TICK duyệt (`docs/THIET_KE_DO_HOA_TU_LAM.md` mục 1.2 và 5). Mỗi bản đồ có gói THẬT (tờ cảnh quan của Dev I) một cặp ảnh ở hai khung nhìn: nửa trái TẮT (hôm nay: cây nhân bản một dáng), nửa phải BẬT (`?scenery=1`: nhiều loài cây, đá khối, thảm, cảnh).

Cách chụp (Chrome thật, bậc Vừa, DPR 1, HUD ẩn, nhân vật ngoài khung, CÙNG vị trí camera ở hai nửa = cửa sổ nhiều ô cây + đá nhất của bản đồ, chờ `state done` + hết cây chờ huỷ + hết thảm chờ ghi): `?dungeon=mock&debug=1&visual=1&map=<id>` (TẮT) và thêm `&scenery=1` (BẬT). Chụp lại bằng công cụ `client/scripts/chup-duyet-canh-quan.mjs` + `ghep-duyet-canh-quan.py` (lệnh ở đầu hai tệp). BẢN HIỆN CÓ là lượt thử 19/12/2026 trên `main` `2fd965d3`.

| Bản đồ | 360x640 | 1366x768 |
|---|---|---|
| Lạc Hà | `lac_ha-360x640.webp` | `lac_ha-1366x768.webp` |
| Hắc Phong Cốc | `hac_phong-360x640.webp` | `hac_phong-1366x768.webp` |
| Âm Sương Trạch | `am_suong-360x640.webp` | `am_suong-1366x768.webp` |
| Hàn Vân Lĩnh | `han_van-360x640.webp` | `han_van-1366x768.webp` |
| Lang Hoang | `lang_hoang-360x640.webp` | `lang_hoang-1366x768.webp` |
| Hồ Lâm Hải | `ho_lam_hai-360x640.webp` | `ho_lam_hai-1366x768.webp` |
| Thiên Môn Hạ | `thien_mon_ha-360x640.webp` | `thien_mon_ha-1366x768.webp` |

Chưa có ảnh: `kiem_trach`, `uy_van`, `ma_xa_hoang`, `trieu_khu`, `u_hon_dien` (chờ tờ của I). Ảnh `docs/screenshots/canh-quan-*-tat-bat.webp` cũ (18/12) dùng hình TẠM `tg_tree` nên KHÔNG dùng để duyệt.

**Chụp lại sau khi #2286 (5 tờ cuối) và #2294 (sửa nét đợt 2 của 12 tờ) vào `main`** (hình đổi nữa nên ảnh gửi người dùng phải là ảnh SAU hai PR đó, A 19/12): `node client/scripts/chup-duyet-canh-quan.mjs --out /tmp/anh-duyet && python3 client/scripts/ghep-duyet-canh-quan.py /tmp/anh-duyet docs/screenshots/canh-quan-duyet` (mặc định chụp MỌI bản đồ có `scenery.json` thật: 12 bản đồ x 2 khung nhìn = 24 ảnh).
