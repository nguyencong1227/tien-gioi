# Khảo sát hiệu ứng chiêu thức (2D-5, #1829)

> Dev I, 06/12/2026. Tài liệu khảo sát theo quy trình A đề nghị: liệt kê hiệu ứng hiện có, cách client vẽ, nhóm theo hình, đề xuất mẫu. **Không đổi hình, không đổi mã.**
> Quy tắc chung: `docs/THIET_KE_DO_HOA_TU_LAM.md`. Ràng buộc của A cho cả phần này: KHÔNG đổi thời gian / tầm đánh / hitbox (máy chủ quyết định; thời lượng hiệu ứng phải khớp `windupMs` / hồi chiêu ở `shared/`), KHÔNG thêm tài nguyên ngoài, giữ ngân sách hạt / emitter của bậc chất lượng, giảm chuyển động vẫn tắt đúng.

## 1. Hiệu ứng chiêu đang được vẽ bằng gì

Mọi hiệu ứng là MÃ, không có tệp ảnh riêng ngoài MỘT khung atlas. Có bốn lớp:

| Lớp | Ở đâu | Vẽ bằng | Tốn ngân sách emitter? |
| --- | --- | --- | --- |
| A. **Hạt theo công thức dữ liệu** | `client/src/gfx/fx/recipes*.ts` (63 công thức: 40 theo nhóm + 21 `cast-<fx>` + 2 của lõi), phát qua `fx.ts` (`FxSystem.play`), chặn bởi `budget.ts` | 6 khung hạt 32x32 SINH LÚC CHẠY bằng canvas ở `atlas.ts`: `dot`, `spark`, `ring`, `smoke`, `petal`, `ember` (đều là đốm trắng chuyển màu mịn kiểu `radialGradient`, nhuộm bằng `tint`, cộng sáng `ADD`) | Có |
| B. **Hình `Graphics` có vòng đời** | `telegraph-layer.ts` (báo trước đòn + đạn của quái), `pbolt-layer.ts` (đạn bay của người chơi), `windup-layer.ts` (vòng tụ khí chiêu vận), `persist-layer.ts` (`zone` / `trap` / `totem` / `aura`) | `Phaser.Graphics` lấy từ pool, vẽ lại mỗi khung (vòng tròn, cung, đa giác, đường) | Không (trần riêng theo bậc: `telegraphLimits`, `pboltLimits`, `persistLimits`...) |
| C. **Hình `Graphics` một phát** | `WorldScene.fxSlash` (đòn chém thường của người chơi + đòn `mslash` của quái): hai cung `g.arc` trơn, dày 6 px và 2 px | `Phaser.Graphics` từ pool, mờ dần | Không |
| D. **Khung ảnh trong atlas** | `swordbeam` 48x16 (`drawSwordBeam` ở `client/scripts/gen-assets.mjs`), dùng ở `WorldScene.fxSword` (đòn Ngự Kiếm cơ bản): ảnh xoay theo hướng, `ADD`, `setTint` màu vũ khí | ảnh tĩnh, hiện là ba tam giác lồng nhau | Không |

Ngoài ra chữ sát thương bay (`fx-font`, `glyphs.ts`) và chớp / rung màn hình (`flash`, `shake` trong công thức) không thuộc phạm vi "hình".

Bậc chất lượng (`client/src/gfx/quality.ts`): Thấp 60 hạt / 4 emitter, Vừa 220 / 10, Cao 520 / 24, Rất cao 1000 / 40. Một lần dùng chiêu được tối đa ~1/4 ngân sách emitter (`castPointsFor`: 1 / 2 / 6 / 8 điểm phát).

## 2. Chiêu học được: 106 chiêu, 11 hình, 19 kiểu hiệu ứng đang dùng (trên 21 id)

Danh sách đo hiệu năng `FX_CAST_SKILLS` (`client/scripts/fx-driver.mjs`) có đủ 106 chiêu của `LEARNABLE_SKILLS` (test `fx-driver.test.ts` giữ hai bên trùng nhau).

**Theo hình (`SkillDef.shape`)**, quyết định ĐIỂM phát hạt (`planCastFx` ở `cast-fx.ts`) hoặc lớp vẽ riêng:

| Hình | Số chiêu | Hiện vẽ thế nào |
| --- | --- | --- |
| `cone` (chém / vồ trước mặt) | 47 | hạt ở giữa trước mặt + hai đầu cung; KHÔNG có hình vệt chém (chỉ đòn chém THƯỜNG có cung `fxSlash`) |
| `self` (hộ thể / hồi phục / bộ pháp) | 14 | một cụm hạt ở người dùng |
| `line` (tia) | 9 | hạt rải dọc tia, trễ dần theo quãng |
| `fan` (nhiều tia toả) | 8 | hạt ở đầu từng tia |
| `ground` (vùng nổ ở xa) | 8 | hạt ở tâm + vòng quanh tâm |
| `zone` (vùng tồn tại) | 7 | `persist-layer`: vòng tròn + nhịp đập bằng `Graphics` |
| `bolt` (đạn bay) | 6 | `pbolt-layer`: viên đạn `Graphics` + hạt lúc nổ |
| `trap` (bẫy) | 4 | `persist-layer` |
| `dash`, `chain`, `totem` | 1 mỗi hình | hạt dọc đường lao / tia sét nối điểm (`ct2-fx.ts`) / `persist-layer` |

Cờ đặc biệt: chiêu vận `windupMs` 2 chiêu (vòng tụ khí `windup-layer`), kéo `displace` 3, dấu + kích `combo` 2, `ally` 1.

**Theo kiểu hạt (`SkillDef.fx`; `SKILL_FX_IDS` có 21 id, 106 chiêu học được dùng 19 trong số đó)**, mỗi kiểu MỘT công thức `cast-<fx>` (màu cuối theo HỆ của chiêu): `claw_metal` 19 chiêu, `slash_fire` 13, `punch_earth` 12, `bolt` 9, `ground_earth` 8, `zone` 7, `aura_water` / `needle_wood` / `aura_wind` 5 mỗi kiểu, `aura` / `trap` 4, `aura_metal` / `fan_ice` 3, `slash_earth` / `bolt_ice` / `chain` 2, `dash_wind` / `pull` / `totem` 1. Ba kiểu đầu phủ 44 / 106 chiêu.

## 3. Nhận xét: chỗ nào trông yếu nhất

1. **Mọi hạt là đốm mờ.** 6 khung hạt đều là quầng trắng chuyển màu mịn; nhân vật, quái, icon, cảnh của game là pixel nét cứng nên hiệu ứng trông như lớp phủ của một game khác. Vì MỌI công thức dùng chung 6 khung này, vẽ lại 6 khung là chỗ đòn bẩy lớn nhất: 63 công thức đổi dáng mà không đổi một dòng dữ liệu, không thêm hạt, không thêm emitter.
2. **Chém không có lưỡi.** 47 chiêu `cone` (gần nửa bộ chiêu) chỉ là vài cụm hạt; đòn chém thường là hai cung tròn trơn. Không chiêu nào có hình vệt chém có đầu nhọn, mép sáng.
3. **Kiếm khí là ba tam giác.** Khung `swordbeam` đọc ra mũi tên / cái nêm hơn là luồng kiếm khí.
4. **Vùng / bẫy / trận** là vòng tròn `Graphics` nét đều: đọc được (đây là thông tin để né) nhưng không có hoa văn trận pháp.

5. **Cộng sáng bị chìm trên nền sáng** (B nêu ở #1892). Kiếm khí và mọi hạt vẽ bằng `ADD`: trên cỏ sáng, cát, đá lát thì cháy gần trắng, mất màu hệ / màu vũ khí (cả hình đang dùng lẫn mẫu M1). Muốn giữ màu phải đổi cách hoà trộn (viền tối 1 px + `NORMAL` cho phần lõi), tức sửa mã Phaser: gộp vào M2 / M3 nếu A đồng ý, không làm ở PR đồ hoạ thuần.

## 4. Đề xuất mẫu (làm lần lượt, mỗi mẫu một PR có ảnh trước / sau)

| # | Mẫu | Loại PR | Đụng gì | Chi phí lúc chạy |
| --- | --- | --- | --- | --- |
| M1 | **Kiếm khí** `swordbeam`: lưỡi trăng khuyết + thân khí ba nấc + vệt gió, cùng khung 48x16 | đồ hoạ thuần (B LGTM) | chỉ `gen-assets.mjs`; ĐÃ có PR nháp #1892 (mã trang duyệt KK-01) | 0 (cùng một ảnh, cùng cỡ) |
| M2 | **6 khung hạt** bản pixel nét cứng (đốm bậc thang 3 nấc, tia sao 4 cánh nét 1 px, vòng 1-2 px, khói cụm ô vuông, cánh hoa 2 tông, tàn lửa hình thoi), cùng id khung, cùng cỡ 32x32 | có logic (sửa `atlas.ts`: A review + B LGTM) | `atlas.ts` (chỉ các hàm vẽ khung); công thức giữ nguyên | 0 hạt / emitter thêm; texture cùng cỡ 192x32 |
| M3 | **Vệt chém** cho `fxSlash` (đòn chém thường): trăng khuyết đặc có đầu nhọn + mép trong sáng thay hai cung trơn | có logic (`WorldScene.fxSlash`) | vẫn `Graphics` từ pool hiện có (thêm 1 đa giác), cùng thời lượng mờ, cùng bán kính `SKILLS.slash.range` / `arc` | không thêm đối tượng; thêm ~20 đỉnh mỗi phát |
| M4 | **Hỏa cầu / tia lửa trúng đòn** (`cast-slash-fire`, `hit-spark`, `hit-crit`): chỉnh công thức sau khi M2 xong (tỉ lệ, thời gian sống trong trần hiện có) | có logic nhẹ (dữ liệu công thức) | `recipes-cast.ts`, `recipes-combat.ts` | `count` KHÔNG tăng; kiểm bằng `recipeCost` |
| M5 | **Hoa văn trận** cho `zone` / `trap` (nét đứt + bốn chấm phương vị quay chậm, tắt khi giảm chuyển động) | có logic (`persist-layer.ts`) | giữ bán kính, thời lượng, nhịp `tickMs` | vài lệnh vẽ thêm mỗi khung mỗi vùng; trong trần `persistLimits` |

Thứ tự đề nghị: M1 (xong mẫu) -> M2 -> M3 -> M4 -> M5. M2 là mẫu "có logic" đầu tiên vì đòn bẩy lớn nhất và rủi ro hiệu năng bằng 0.

**Lưu ý cho M2 (B soi ở #1893):** `new Phaser.Game` ở `client/src/main.ts` không đặt `pixelArt` / `antialias` và không đâu gọi `setFilter`, nên mọi texture (kể cả `fx-atlas`) đang lọc TUYẾN TÍNH: hạt nét 1 px bị phóng / xoay theo `scale` + `angle` của công thức sẽ mờ lại như đốm mềm. M2 phải (a) đặt lọc `NEAREST` RIÊNG cho texture `fx-atlas` (không đụng nhân vật / cảnh), (b) chụp trước / sau ở `zoom` / DPR thật, không chỉ 1x.

## 5. Cách bật khi chưa được duyệt

Hình thật chỉ đổi sau khi người dùng tick ở trang duyệt. Với mẫu có logic (M2-M5), bản mới nằm SAU một công tắc mặc định TẮT để vào `main` được mà game không đổi:

- đề nghị tham số URL `?fx=tulam` (đọc một lần lúc dựng cảnh, cùng kiểu với `?perf=1`); không lưu vào hồ sơ, không hiện trong cài đặt;
- ảnh trước / sau chụp bằng Chrome thật với và không có tham số; khi người dùng tick thì một PR nhỏ đổi mặc định và gỡ nhánh cũ.
- **Trạng thái (16/12/2026, QUYET_DINH_M3 mục 81, issue #2023): ĐÃ ĐỔI MẶC ĐỊNH sang `tulam` (BẬT)** vì người dùng duyệt toàn bộ đồ hoạ tự làm (HAT-01, KK-01 và các mẫu hiệu ứng đi sau công tắc); `?fx=goc` quay về hiệu ứng cũ (so sánh / lùi lại). Nhánh `goc` và `fx-variant.ts` CHƯA gỡ: chờ bản chạy thật chạy ổn vài ngày rồi một PR riêng gỡ. Kịch bản chụp `quay-*.mjs` nay chụp bản `goc` bằng `&fx=goc` tường minh. Đo hiệu năng A / B: `TG_PERF_EXTRA=fx=goc node client/scripts/measure-mobile-perf.mjs --only <id>` (số đo ở PR #2023).

A muốn cách khác (bậc chất lượng mới, hay giữ ở nhánh tới khi tick) thì báo trước M2.

## 6. Cách đo và kiểm cho mỗi mẫu

- **Ảnh / chuỗi khung:** `client/scripts/fx-driver.mjs` (kế hoạch `burst-cast` / `boss-cast`, hạt giống cố định) + Chrome thật, chụp trước / sau cùng thời điểm.
- **Hiệu năng:** `npm run check:budget -w client` và `client/perf-budget.json` không vượt; đỉnh hạt / emitter đọc từ `fx.stats()` ngay sau mỗi lần phát (như `fx-driver`), so trước / sau ở bậc Thấp và Vừa; `npm run perf:mobile -w client` khi đụng vòng vẽ mỗi khung (M5).
- **Hành vi:** `client/scripts/check-skill-fx.mjs`, `check-cast-fx.mjs`, `check-combat-fx.mjs`, `check-persist-fx.mjs`, `check-windup-fx.mjs`; sau `npm run build -w client` chạy `npm run e2e:chieu-moi -w server`, `e2e:chieu-dau`, `e2e:chieu-vo-sac` khi đụng hình `zone` / `trap` / `totem` / chiêu vận / dấu.
- **Ca canh + đột biến** cho từng mẫu (commit mã thật trước khi chạy đột biến); giảm chuyển động (`a11y.ts`) vẫn tắt đúng.
- **Điều kiện dừng:** nếu một mẫu không đẹp hơn rõ ở cỡ thật 1x, hoặc làm đỉnh hạt / thời gian khung tăng, thì dừng và báo A trước khi làm tiếp.
