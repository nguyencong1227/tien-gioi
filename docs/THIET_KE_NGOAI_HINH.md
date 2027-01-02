# Thiết kế ngoại hình nhân vật theo LỚP + ngoại trang (QUYET_DINH_M3 mục 81, 14/12/2026)

> **Dùng cho ai:** Dev I (hình, khung chuyển động), Dev B (client: ghép lớp, màn tạo nhân vật, tủ đồ), Dev A (hợp đồng `shared/`, máy chủ), Dev D / E (nội dung: tên, mô tả, nguồn mở khoá ngoại trang, NPC), Dev C / F / H (đo hiệu năng, kiểm thử).
> **Nguồn quyết định:** `~/TT/orchestra/QUYET_DINH_M3.md` mục 81 (người dùng 14/12 ~11:24): làm lại nhân vật chi tiết hơn (thân hình, di chuyển, trang phục, kỹ năng) và cho người chơi **tuỳ biến ngoại hình / trang phục đa dạng** để mỗi người có phong cách riêng; phải NHẸ (ghép lớp thành texture đệm khi đổi đồ, không vẽ từng lớp mỗi khung, atlas gọn, đo trên điện thoại giả lập). Tài liệu này dịch quyết định ra hợp đồng + việc; **không thay** quyết định (lệch thì quyết định thắng). Vẫn **2D Phaser**, đồ hoạ **tự làm** (mục 78 / 79, `docs/THIET_KE_DO_HOA_TU_LAM.md`).
> **Trạng thái:** thiết kế (chưa mã). Điểm cần người dùng quyết ở mục 11 (đã ghi `questions.md`); mọi chỗ có chữ "mặc định của A" là hướng an toàn A đã chọn để các dev không phải chờ.

## 1. Hiện trạng (đã đọc mã trên `main` `316ff8a0`)

- **Giới tính** (NV-02) là thứ duy nhất về ngoại hình ở máy chủ: `SavedPlayer.gender`, `Player.gender` (`uint8` công khai, gán một lần ở `onJoin`), `JoinOptions.gender` chỉ có tác dụng khi `createFresh` tạo hồ sơ mới (`shared/src/appearance.ts`, `docs/THIET_KE_GIOI_TINH_NHAN_VAT.md`). Luân hồi (`applyRebirth`) không đụng `Player.gender` và `persist` giữ mọi trường của `c.save`, nên **một trường ngoại hình mới sống qua các kiếp** nếu để ở hồ sơ.
- **Đồ mặc công khai** chỉ có ba ô `Player.weapon / robe / talisman` (id vật phẩm). Ba ô `boots / jade / treasure` là RIÊNG của chủ (`@view(TAG_OWNER)`), không đổi hình người ai thấy.
- **Client** (`WorldScene.applyPlayerEquip`, `gfx/body-pack.ts`, `gender-pick.ts`): chọn bộ ảnh theo `(robe, gender)`: chibi 32x40 nhuộm màu áo, hoặc thân Xianxia 46 px (gói tải lười `atlas-than_xianxia*`, chỉ ba áo có bản vẽ riêng). Vũ khí là nét vẽ bằng `Graphics` sau lưng, hộ phù là vòng hào quang. Hoạt ảnh người chơi: `idle / walk / slash / hurt / die` (`gfx/anim/player-anim.ts`), đả tọa chỉ là vầng sáng (`p.meditating`).
- **Đồ hoạ tự làm hiện có:** NV-01 / NV-02 bản T (chibi 32x40, mỗi giới 8 khung: đi xuống 4 + đi phải 4), chưa có áo / chém / hạng mục nào của mục 81. Người dùng đã duyệt mọi mã tự làm (mục 81) nhưng **yêu cầu làm lại nhân vật chi tiết hơn**.
- **Chân linh** (`Soul`, `server/src/soul.ts`) là chỗ giữ thứ sống qua kiếp (`engraved`, `social` gồm thành tựu + danh hiệu, `finalChoice`); danh hiệu mở khoá qua `unlockedTitles(soul.social)` và đeo bằng tin `titleSet` (`WorldRoom.titleSet`): **khuôn mẫu sẵn có cho kho ngoại trang**.

## 2. Mô hình: nhân vật = chồng LỚP

Ngoại hình của một người là một bộ giá trị `Look` (một số cho mỗi **ô lớp**), chia hai nhóm:

- **Gốc (`base`)** — cố định hoặc đổi có phí: giới tính (đã có), `skin` (tông da), `face` (khuôn mặt + mắt + mày), `eyeColor`, `hair` (kiểu tóc), `hairColor`.
- **Ngoại trang (`wear`)** — đổi tự do trong tủ đồ, mỗi ô `0` = "theo trang bị / không đeo": `outfit` (y phục chính), `legs` (quần / váy), `boots` (hài), `hat` (mũ / phát quan), `cloak` (áo choàng), `accessory` (phụ kiện: mặt nạ, ngọc cài, tai...), `weaponSkin` (ngoại hình vũ khí), `dyeA` / `dyeB` (nhuộm hai vùng màu của y phục / áo choàng / mũ / hài).

**Quy tắc hiển thị (cái gì thắng):** `ngoại trang đã chọn` > `ngoại hình do trang bị đang mặc quyết định` > `mặc định của giới`. Cụ thể: `outfit = 0` thì y phục suy từ `Player.robe` (bộ theo cảnh giới / tên áo, mục 4.3), `weaponSkin = 0` thì theo `Player.weapon`. **Ngoại trang tuyệt đối chỉ là hình thức**: không đổi chỉ số, rơi đồ, hội thoại, luật nào đã chốt (hộ phù vẫn là vòng sáng, `statsFor` không đọc `Look`).

## 3. Danh mục lớp

Thứ tự vẽ từ dưới lên trên (`z`) của bảng dưới là thứ tự MẶC ĐỊNH; **thứ tự thật ĐỔI THEO HƯỚNG và nằm trong dữ liệu** (`thu_tu_lop` của `anchors.json`, `docs/art/NGOAI_HINH_LOP.md` mục 3), không code cứng: ví dụ hướng `up` thì tóc phần sau vẽ TRÊN y phục (tóc phủ lưng), vũ khí có `z` riêng từng khung (`front` / `back`). Lớp đánh dấu (D) nhận **nhuộm** (mục 4.4). Số lượng là **mục tiêu đợt 1** (đủ mở tính năng), thêm sau bằng dữ liệu.

| z | Ô lớp | Giới | Nguồn | Mục tiêu đợt 1 | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| 1 | `cloak` phần sau | chung thân | ngoại trang | 3 | (D); phần trước (vạt, dây) là lớp phụ cùng mã |
| 2 | `hair` phần sau | chung đầu | gốc | 8 kiểu x 12 màu | màu tóc = bảng màu `HAIR_COLORS` (D) |
| 3 | `body` | riêng mỗi giới | gốc | 12 tông da | thân trần theo `skin` (D) |
| 4 | `legs` | riêng mỗi giới | ngoại trang | 0 (đợt 2) | quần / váy lót dưới y phục |
| 5 | `boots` | riêng mỗi giới | ngoại trang | 4 | (D) |
| 6 | `outfit` | riêng mỗi giới | ngoại trang / theo áo bào | 6 + 1 bộ theo từng bậc áo bào | (D), mục 4.3 |
| 7 | `face` | chung đầu | gốc | 6 mặt x 8 màu mắt | mắt, mày, miệng |
| 8 | `hair` phần trước | chung đầu | gốc | (cùng mã tóc) | |
| 9 | `hat` | chung đầu | ngoại trang | 4 | cờ `hides: none / front / all` che tóc |
| 10 | `accessory` | chung đầu / thân | ngoại trang | 6 | |
| 11 | `weapon` | chung | ngoại trang / theo vũ khí | 4 kiểu + bộ theo bậc | z đổi theo hướng (cầm trước mặt khi nhìn xuống, sau lưng khi nhìn lên) |
| 12 | hiệu ứng (hào quang, bóng) | chung | client | như nay | KHÔNG là ô tuỳ biến; giữ vòng hộ phù, vầng đả tọa |

- **Hai thân (nam / nữ) cùng lưới khung, cùng điểm neo** (đầu, tay trái / phải, chân) để lớp ĐẦU (tóc, mặt, mũ, phụ kiện) và vũ khí **dùng chung** hai giới; lớp THÂN (`body`, `legs`, `boots`, `outfit`, `cloak`) vẽ riêng mỗi giới. Không thêm dáng người thứ ba trong thiết kế này.
- Mã mỗi mục (`code`, số nguyên >= 1) là duy nhất trong ô, **chỉ thêm, không đổi, không dùng lại** (xoá = `retired: true`), giống `GENDERS`; `0` = trống / mặc định / theo trang bị (không phải mục). Mục có `for: "nam" | "nu" | "chung"`.

## 4. Khung hoạt ảnh và cách vẽ (hợp đồng giữa I và B)

### 4.1 Bảng hoạt ảnh thống nhất
Một bảng DUY NHẤT trong `shared/src/avatar-anim.ts` (tên khung, số khung, tốc độ, ô nào tồn tại) mà I vẽ theo và B ghép theo; thêm trạng thái = thêm dòng, không đổi dòng cũ.

| Trạng thái | Hướng | Số khung | Ghi chú |
| --- | --- | --- | --- |
| `idle` đứng | 4 | 4 | thở, tóc / vạt áo lay nhẹ |
| `walk` đi | 4 | 6 | tốc độ thường |
| `run` chạy | 4 | 6 | **chỉ chọn khi vận tốc đo được >= 1,25 x tốc độ cơ bản** (có tăng tốc): game không có phím chạy riêng, nên suy ở client, không thêm giao thức |
| `slash` đánh thường | 4 | 5 | thay đòn chém hiện có |
| `cast_<tư thế>` niệm chiêu | 4 | 4 | năm tư thế, mục 4.5 |
| `hurt` bị đánh | 4 | 2 | |
| `die` ngã | không hướng | 5 | giữ khung cuối khi nằm |
| `meditate` đả tọa | không hướng | 4 | thay cho vầng sáng trơn (vầng sáng vẫn giữ) |
| `fly` ngự kiếm | 4 | (đợt sau) | **chỗ trống giữ sẵn**: game chưa có bay, KHÔNG làm đợt này |

Cộng 181 khung đầy đủ cho một ngoại hình (mỗi hướng 23 + 20 niệm chiêu = 43, x 4 hướng = 172, cộng 9 khung không hướng). Hướng `left` = **lật `flipX` của `right` ngay ở sprite** (không nướng thêm hàng: còn 3 hướng, tối đa 6 hàng `idle` / `walk` mỗi người); chỉ lớp lệch trái-phải theo thiết kế (ví dụ cài hoa một bên) đánh dấu `asym: true` và có hàng trái riêng (B, nhận xét ở #2005).

### 4.2 Cỡ khung và điểm neo
- **Đề xuất của A: khung 48x64 px, neo chân giữa-đáy, nhân vật cao ~56 px** (hiện 32x40 chibi và 46 px thân Xianxia). Chi tiết hơn cần nhiều điểm ảnh hơn nên mục 79 ("giữ đúng cỡ khung") phải nới ở đúng chỗ này: I vẽ **mẫu ở hai cỡ** (48x64 và 40x52) để người dùng chọn trên trang duyệt (mục 11, câu 3); chọn xong ghi MỘT hằng `AVATAR_FRAME` ở `shared/` và không đổi nữa. Thanh máu, bóng, vùng bấm, tên bay đọc hằng này. **ĐÃ CHỐT 21/12/2026 (QUYET_DINH_M3 mục 86 + 89): người dùng chọn phương án U = 40x52** (thẻ NV-05 / FX-01..06 trong `DUYET_DO_HOA.json`); 48x64 chỉ còn là bản đối chiếu ở `docs/art/ngoai-hinh/l0/48x64`. Mọi con số 48x64 ở dưới là ước tính LÚC ĐỀ XUẤT.
- Mỗi khung kèm **bảng neo** (`anchors.json`, do Dev I sinh cùng gói hình, mẫu L0 ở `docs/art/ngoai-hinh/l0/`): toạ độ đầu, tay phải / trái, hai chân, vị trí và góc kiếm (một trong 8 góc đã vẽ), tư thế lay của tóc sau. Lớp ĐẦU và vũ khí **vẽ theo tư thế** (đầu: 4 hướng x ~4 tư thế; vũ khí: 4 hướng x 8 góc) rồi composer **đặt theo bảng neo của từng khung** (chỉ `dx`, `dy`; vũ khí chọn ô gần nhất trong 8 góc ĐÃ VẼ, KHÔNG xoay điểm ảnh vì xoay làm mờ / răng cưa; y phục thì vẽ theo ĐÚNG lưới khung của thân và đã KHOÉT sẵn chỗ bàn tay / đầu ở gần người xem hơn vải, nên chồng lớp theo `thu_tu_lop` là đủ, không cần mặt nạ), không vẽ lại mỗi một trong 181 khung. Đây là chỗ tiết kiệm công vẽ lớn nhất: kiểu tóc / mũ mới tốn ~16 ô vẽ thay vì 181.

### 4.3 Y phục theo trang bị ("hoạ tiết theo tên trang bị", ghi chú NV-03 của người dùng)
- Y phục mặc định lấy từ `Player.robe`: **một bộ y phục cho mỗi bậc** (theo `reqRealm` của áo: Phàm Nhân, Luyện Khí, Trúc Cơ, Kim Đan, Nguyên Anh, Hóa Thần...), **nhuộm bằng `ItemDef.color`**, **viền / hoạ tiết theo độ hiếm** (`rarity`), cộng lớp hoạ tiết riêng cho áo có tên (Hắc Hổ, Xích Lân...) trong bảng client `ROBE_PATTERN[itemId]`. Hệ quả: **áo mới do D / E thêm tự có hình hợp lý** (đúng bậc, đúng màu), không phải chờ I vẽ; muốn riêng thì thêm dòng vào bảng hoạ tiết.
- Áo / vũ khí đang mặc đổi thì hiển thị đổi (như `applyPlayerEquip` hôm nay); ngoại trang `outfit` / `weaponSkin` khác 0 thì đè lên.

### 4.4 Nhuộm (đổi màu bằng đổi bảng màu, không vẽ lại)
- Lớp (D) vẽ bằng **màu quy ước** (chốt ở mẫu L0, `docs/art/NGOAI_HINH_LOP.md` mục 2): mỗi điểm ảnh hoặc trong suốt hẳn hoặc đặc hẳn và mang ĐÚNG một màu quy ước (không màu lẻ, không khử răng cưa; bộ ghép so khớp CHÍNH XÁC, không theo khoảng cách màu). Vùng chính dùng một dải **4 sắc** (sáng / gốc / tối / mực viền) của màu "chính", vùng phụ một dải của màu "phụ"; mỗi dải của một màu nhuộm **sinh từ MỘT màu gốc** (`rampOf` ở `client/scripts/avatar/compose.mjs`), nên `DYE_PALETTE` chỉ cần lưu màu gốc; composer **thay dải đó bằng dải của `dyeA` / `dyeB`** khi ghép (đổi điểm ảnh một lần, kết quả nằm trong texture đệm). Tóc, da, mắt cũng đi bằng đường này (`HAIR_COLORS`, `SKIN_TONES`, `EYE_COLORS`).
- Bảng màu nhuộm `DYE_PALETTE` (16 màu gốc, miễn phí; màu hiếm là ngoại trang ô `dye` có nguồn mở khoá). **I và B chốt quy ước màu trong mẫu đầu** và ghi `docs/art/NGOAI_HINH_LOP.md`.

### 4.5 Kỹ năng: tư thế niệm chiêu theo hệ chiêu
Năm tư thế (`thrust` kiếm chỉ / đâm, `sweep` vung ngang, `raise` giơ tay phóng, `slam` dậm đập, `channel` kết ấn / thủ thế) chọn **ở client** từ `SkillDef.shape` + `element` (`cone`, `line` -> `thrust`; `bolt` -> `thrust`, riêng hệ hoả / lôi / thuỷ / băng -> `raise`; `fan`, `chain` -> `sweep`; `nova` -> `raise`; `ground`, `zone`, `trap` -> `slam`; `self`, `aura`, `totem`, `dash` -> `channel`), kèm bảng ghi đè `SKILL_POSE_OVERRIDE[skillId]` khi chiêu nào cần khác. `CAST_POSES` / `CastPose` định nghĩa MỘT nơi ở `shared/src/avatar-anim.ts` (client import, không khai lại). **Không đổi `SkillDef`, không đổi `shared/` cho phần chọn tư thế** (chiêu mới của D / E tự có tư thế). Hiệu ứng của chiêu vẫn thuộc #1829 (2D-5); I làm cho **khớp điểm xuất phát** (tay / mũi kiếm theo bảng neo).

## 5. Lưu trữ và giao thức

### 5.1 Hợp đồng `shared/` (PR riêng, chỉ `shared/`, một dev khác review)
**ĐÃ LÀM ở PR #2010 (L1a).** Phần ngoại hình nằm ở `shared/src/look.ts` (KHÔNG ở `appearance.ts`: `sanitizeLook` cần bảng `COSMETICS`, mà `cosmetics.ts` cần kiểu `Gender` của `appearance.ts`, nhập chéo sẽ thành vòng); `appearance.ts` (giới tính) giữ nguyên. Chữ ký thật:
```ts
export const LOOK_KEYS = ["skin","face","eyeColor","hair","hairColor","outfit","legs","boots","hat","cloak","accessory","weaponSkin","dyeA","dyeB"] as const; // THỨ TỰ cố định: chỉ thêm ở cuối
export type Look = Record<(typeof LOOK_KEYS)[number], number>; // mỗi giá trị là số nguyên >= 0; 0 = mặc định / theo trang bị / không đeo
export function defaultLook(g?: Gender): Look;       // bộ khởi đầu của giới (mọi giá trị trong tập MIỄN PHÍ)
export function newLook(g?: Gender): Look;           // CHỈ nhân vật TẠO MỚI: nam = defaultLook, nữ = tóc 11 + mặt 4 (#3985); nạp hồ sơ / đọc chuỗi giữ defaultLook
export function encodeLook(l: Look): string;         // chuỗi công khai: các số hệ 36 nối bằng ".", theo LOOK_KEYS
export function decodeLook(s: unknown, g?: Gender): Look; // KHÔNG tin: ô thiếu / hỏng = giá trị KHỞI ĐẦU của ô, thừa ô bỏ, chuỗi rác hoặc > LOOK_STR_MAX = defaultLook; không ném lỗi
export function displayLook(s: unknown, g?: Gender): Look; // cho CLIENT vẽ người bất kỳ: màu ngoài bảng -> 0, mã lạ -> 0 (riêng mặt / tóc -> khởi đầu); KHÔNG kiểm sở hữu
export type LookMode = "create" | "salon" | "wear";   // create: mọi ô nhưng CHỈ mục `start`; salon: năm ô gốc (da, mặt, mắt, tóc, màu tóc; da từ #2658); wear: MỌI ô (năm ô gốc + ngoại trang + nhuộm; #2658)
export function sanitizeLook(raw: unknown, ctx: { gender: Gender; owned: ReadonlySet<string>; prev: Look; mode: LookMode }): Look;
```
- Bảng nội dung `COSMETICS: readonly CosmeticDef[]` (tệp `shared/src/cosmetics.ts`, DỮ LIỆU của D / E): `{ id, slot, code, name, desc, for, source, retired? }`, `source` là MỘT trong `{kind:"start"}` (miễn phí, ai cũng có), `{kind:"shop", price}` (Linh thạch, mua ở NPC phục sức), `{kind:"achievement", id}`, `{kind:"quest", id}`, `{kind:"duyen", cost}` (Tam Sinh Thạch), đợt sau `{kind:"boss", id}`, `{kind:"sect_level", level}`, `{kind:"event", tag}`. `cosmeticViolations()` (tệp `cosmetic-violations.ts`, tách khỏi `cosmetics.ts` vì vòng nhập) kiểm: id / mã duy nhất trong ô (mã của mục đã gỡ vẫn chiếm chỗ), id nguồn có thật (thành tựu / nhiệm vụ / trùm / cấp tông), `for` hợp lệ, `shop.price` trong khung, không chữ Hán, và mỗi giới có >= 1 mục `start` cho hai ô GỐC `face` và `hair` (hai ô không có "trống"; ô ngoại trang có `0` = theo trang bị nên không đòi). **Đã nối vào `npm run check:content` (bộ thứ 11).** Kho `Soul.wardrobe` + `wardrobeWith` (cổng cấp thuần, idempotent) và bộ đọc tin `look-msg.ts` cũng ở L1a.
- **KHÔNG tăng `PROTOCOL_VERSION`:** chỉ thêm trường tuỳ chọn vào `JoinOptions` (`look?: string`) và một trường state; client cũ không đọc nên vẫn chạy (vẽ như nay), máy chủ cũ bỏ qua tin mới. `MIN_PROTOCOL_VERSION` không đổi.

### 5.2 Máy chủ
- **Hồ sơ nhân vật:** `SavedPlayer.look?: string` (chuỗi `encodeLook`; hồ sơ cũ không có = `defaultLook(gender)`, nên **không ai bị đổi hình bất ngờ**). Đọc bằng `decodeLook` + `sanitizeLook` ở MỌI chỗ nạp. Thuộc về nhân vật, sống qua luân hồi.
- **Kho ngoại trang:** `Soul.wardrobe?: { owned: string[] }` (id `COSMETICS`, không trùng, tối đa `WARDROBE_MAX` = 512), cạnh `social` / `engraved`: **theo LINH HỒN, giữ qua kiếp** (như danh hiệu). Mục `start` không cần lưu (ai cũng có). Cấp qua MỘT cổng `grantCosmetic(soulKey, id, via)` (idempotent, ghi sổ TRƯỚC khi báo, `audit("cosmetic.grant", {...})` chỉ id + nguồn); thành tựu / nhiệm vụ / mua / Duyên đều đi qua cổng này, **không sửa `AchievementDef.reward` hay phần thưởng nhiệm vụ** (bảng `COSMETICS` trỏ NGƯỢC tới id thành tựu / nhiệm vụ, hook một chỗ).
- **State công khai:** `Player.look` (`@type("string")`, gán lúc `onJoin` và khi `lookSet` đổi). Người khác nhận chuỗi này (~30 ký tự) **một lần khi vào vùng nhìn**, 0 byte ở trạng thái ổn định. Đo `npm run bench -w server` và `perf.test.ts` (trước / sau, dán bảng vào PR). **Đã đo (A, 17/12, #2004 L7 phần máy chủ; `npm run bench -w server -- --players 100 --seconds 20 [--crowd] [--look]`, `--look` cho mỗi người một chuỗi `look` khác nhau ~27-30 ký tự, không gọi `Math.random`):** săn quái 184,93 -> 185,03 byte/tick mỗi client (+0,06 %), đông trong trấn 484,51 -> 484,51 (bằng nhau); `perf.test.ts` giữ ngưỡng +2 %. Phí thật của `look` là MỘT LẦN mỗi người vào vùng nhìn (~30 byte): vào trấn có 100 người = ~3 KB một lần.
- **Tin nhắn mới** (`this.on(...)`, giới hạn tần suất ở `rate-limit.ts`, mẫu `titleSet` 1/s burst 3):
  - `lookSet { look: string }` (client -> máy chủ): máy chủ chạy `sanitizeLook`: ô nào không hợp lệ (id lạ, chưa sở hữu, sai giới, ô không thuộc `mode` của tin: `lookSet` là `wear`, `lookSalon` là `salon`) **trả về giá trị hiện có của ô đó** (không đổi), không ném lỗi, không đuổi người. Hợp lệ thì ghi hồ sơ + `Player.look`; LUÔN gửi lại `wardrobe` (đã là quy ước của `titleSet`). Không nhận khi gục / Hoàng Tuyền.
  - `wardrobe { owned: string[] }` (máy chủ -> chủ, riêng tư): các `id` `COSMETICS` sở hữu (KHÔNG gửi `code`: `code` chỉ duy nhất TRONG một ô, một dãy số trần sẽ mơ hồ), tối đa 512 id; gửi khi vào phòng, sau cấp / mua, sau `lookSet`.
  - `lookBuy { id }`: mua mục `shop` ở NPC phục sức trong `NPC_RANGE`; tiền đi **trừ ví -> LƯU hồ sơ -> cấp vào kho** (chỉ được MẤT, không tăng; như tông môn).
  - `lookSalon { look }`: đổi năm ô gốc (da, tóc, mặt, màu tóc, mắt) ở Thợ Tóc / gương (mục 8); phí theo mục 8; giới tính KHÔNG đổi được sau khi tạo (da đổi lại được từ #2658, QUYET_DINH_M3 mục 96.4).
- **Vào phòng:** `JoinOptions.look` chỉ có tác dụng khi `createFresh` tạo hồ sơ mới, và CHỈ với mục `start` (mua / mở khoá không đi qua đường này); hồ sơ có sẵn bỏ qua (như `gender`).
- **Không tin client:** mọi số qua `Number.isInteger` + khoảng, tra bảng bằng `byId` (không `TABLE["constructor"]`), tập `owned` lấy từ chân linh trên máy chủ (không từ tin nhắn).
- **Kiểm toán:** `cosmetic.grant`, `cosmetic.buy`, `look.salon` (id + nguồn, không dữ liệu cá nhân).

## 6. Nguồn mở khoá ngoại trang

Một nguyên tắc: **ngoại trang là danh dự và sưu tầm, không là sức mạnh, gắn với linh hồn (không giao dịch / không chuyển)** (mặc định của A, mục 11 câu 2). Về tiền nạp: QUYET_DINH_M3 mục 142 (thay mục 98.2) cho phép bán **ngoại trang MỚI** bằng tiền nạp; món đang có nguồn miễn phí / Linh thạch giữ nguyên (`docs/THIET_KE_NAP_TIEN.md`).

| Nguồn | Ví dụ | Đợt |
| --- | --- | --- |
| `start` (miễn phí) | bộ khởi đầu mỗi ô, 12 tông da, 12 màu tóc, 16 màu nhuộm | 1 |
| `shop` (Linh thạch, NPC phục sức ở Lạc Hà Trấn) | kiểu tóc / mũ / áo thường | 1 |
| `achievement` (thành tựu, kể cả luân hồi, trùm, khám phá) | áo choàng "Phá Hàn", mũ "Tiên Phong" (danh hiệu cùng bộ) | 1 |
| `quest` (nhiệm vụ nhánh / chuỗi truyện) | trang phục nhân vật theo truyện (nội dung gốc / Vạn Kiếp theo mục 75) | 1 |
| `duyen` (Tam Sinh Thạch) | ngoại trang hiếm, gắn kiếp | 2 |
| `boss` (lần đầu hạ trùm) / `sect_level` (cấp tông) / `event` (sự kiện, cấp tay có kiểm toán) | | 2 |

Chống lạm dụng: cấp chỉ ở máy chủ và chỉ qua `grantCosmetic` (idempotent: nhận hai lần = một); mua ghi sổ tiền trước; bảng nguồn do `cosmeticViolations` canh để **không có mục nào không có đường mở** (trừ `retired`).

## 7. Hiệu năng (NHẸ, ràng buộc cứng) và cách client ghép

**Số dưới đây là ƯỚC TÍNH từ cỡ khung đề xuất (48x64, 12.288 B / khung RGBA), CHƯA đo; B và C đo lại trên điện thoại giả lập (`docs/HIEU_NANG_DI_DONG.md`) và chỉnh ngân sách trong PR.** **Cập nhật 21/12 (cỡ U 40x52 đã chốt):** một khung RGBA = 8.320 B (40x52x4), ~181 khung = ~1,5 MB; trang atlas của client là 25 cột x 8 dòng = 1000x416 = 1,66 MB (trước 21 x 8 ô 48x64 = 1008x512 = 2,06 MB), vừa trọn bộ L0 (idle + walk + slash x 3 hướng) cho 4 người / trang thay vì 3 (đo bằng `RowAtlas`).

- Một ngoại hình đầy đủ ~181 khung = **~2,1 MB**: 50 người khác nhau thì ~106 MB, vượt ngân sách (`textureMemoryMb`: Thấp 48 / Vừa 80 / Cao 256). Vì vậy **cấm** "một texture đầy đủ cho mỗi người".
- **Ghép THEO HÀNG, lười:** chỉ ghép hàng (trạng thái x hướng) đang cần (`idle-xuống`, `walk-phải`...), một hàng đi 6 khung ~72 KB; người ở trạng thái ổn định cần ~2-6 hàng (`idle` + `walk` của 1-3 hướng, ~0,12-0,36 MB), 50 người ~6-18 MB. Người KHÁC đổi trạng thái lần đầu (`slash`, `hurt`, `die`) mà hàng chưa ghép thì **giữ khung hiện tại (<= 2 khung chờ)**, đừng nhảy về bản dựng sẵn giữa đòn; nhân vật CỦA MÌNH ghép sẵn `idle / walk / slash / hurt`.
- **Trang atlas ĐỘNG DÙNG CHUNG:** mọi hàng đã ghép được xếp vào vài trang canvas (đề xuất 1024x1024, ~4 MB, ~48 hàng một trang: hàng `walk` 6 khung x 48 = 288 px, 3 cột x 16 hàng; B xếp kệ độ rộng thay đổi và có thể chọn trang nhỏ hơn như 1024x512 vì Phaser 3.90 tải LẠI CẢ canvas mỗi `refresh`, không có `texSubImage2D`; **cấm `CanvasTexture.update()`** (`getImageData` cả trang), nhuộm làm trên canvas nháp nhỏ) thay vì texture riêng mỗi người, để Phaser gộp lô vẽ: **chi phí thêm mục tiêu <= số trang + 2 draw call** (ngân sách draw call: Thấp 60 / Vừa 100 / Cao 160; 50 texture riêng sẽ phá ngân sách Thấp). Mỗi khung chỉ tải lên GPU **tối đa MỘT trang**, gộp nhiều hàng mới.
- **Khoá đệm** = `(lookKey, mặc-gì-theo-trang-bị, hàng)`: ai trùng hệt dùng chung. **LRU** bỏ hàng lâu không dùng / người đã rời vùng nhìn (không rò: `npm run leak:test -w client`).
- **Trần theo bậc chất lượng** (`gfx/quality.ts`; đề xuất khởi điểm, B chỉnh theo số đo): số trang Thấp 2 / Vừa 4 / Cao 8 / Rất cao 16. Vượt trần: bản nháp đầu định cho người xa nhất dùng **bản rút gọn** (chỉ `body + outfit + hair`, hàng `idle` / `walk`, bỏ áo choàng / phụ kiện / hàng niệm chiêu); **bản rút gọn CHƯA BAO GIỜ được viết** (không có đường mã nào kích hoạt nó, đo ở #2137) và cũng không cứu được ca xấu: 50 ngoại hình KHÁC NHAU thì bản rút gọn của mỗi người vẫn là một hàng riêng, chỉ bớt vài khung. Thay vào đó là **chỗ ngồi** (dưới).
- **Chỗ ngồi (#2137, thay cho "bản rút gọn"):** `AvatarController` giới hạn số người CÙNG dùng hình ghép theo bậc: **SÁU người mỗi trang** (`AVATAR_TIER_BUDGET[...].seats`: Thấp 12 / Vừa 24 / Cao 48 / Rất cao 96). Ai ngoài số chỗ (người xa nhất: `priority` của cảnh là `-khoảng cách tới mình`) vẽ **bản dựng sẵn** (`bind` trả `null`, KHÔNG xin hàng, không tốn ghép / trang). Người gần hơn cướp chỗ người YẾU NHẤT khi gần hơn QUÁ 96 px (3 ô, chống đổi chỗ liên tục ở ranh giới) và người đó đã ngồi >= 2 s; người bị cướp chỉ TRẢ HÀNG ở lần `bind` kế của chính họ (cùng lần cảnh đổi sang bản dựng sẵn; thả ngay lúc bị cướp thì `tick` có thể gỡ hàng dưới chân sprite, đúng lỗi #2134). Cơ sở: mỗi trang 1008x512 chịu được 7-8 người (mô phỏng đám đông đi lại + chém ở `avatar-seats.test.ts`: hàng bắt đầu bị gỡ liên tục từ 16 chỗ ở 2 trang, 32 chỗ ở 4 trang); sáu chừa dư cho người đứng im và các trạng thái hàng thật sẽ thêm. Thiếu chỗ thì hàng của mọi người chen nhau (LRU quét vòng tròn trên tập làm việc lớn hơn bộ đệm là ca xấu nhất của LRU: mọi lần đổi hướng đều ghép lại): Chrome thật, bậc Thấp, 50 bot: ~200 hàng gỡ / 10 s và 12-24 người kẹt giữ hàng cũ tới hết hạn.
- **Ngân sách ghép:** <= 4 ms mỗi khung ở CPU giảm 4x (mục tiêu), ghép dàn qua nhiều khung (hàng đợi); chưa ghép xong thì vẽ **bản dựng sẵn theo giới** (bộ khởi đầu, luôn có trong atlas chính) rồi thay êm, không để người chơi thấy nhân vật trống.
- **Tải gói:** lớp vẽ nằm trong **gói tải lười theo ô** (`atlas-av-<ô>[-<giới>]`, `gfx/packs.ts`), chỉ xin khi có người thấy dùng; **không vào gói khởi động** (`client/perf-budget.json`, `check:budget`). Client chạy đủ khi thiếu gói / mã lạ (máy chủ mới hơn client): ô đó vẽ như `0` (không lớp), người vẫn hiện.
- **Giảm chuyển động / bậc Thấp** tôn trọng như hiện nay (`a11y.ts`, `quality.ts`).
- **Máy chủ:** `Player.look` ~30 ký tự một lần khi vào vùng nhìn; 0 patch khi ổn định; không thêm việc trong tick.
- **Cổng đo bắt buộc trước khi bật cho người chơi:** `perf:mobile` thêm kịch bản "Trấn đông 50 người, 50 ngoại hình khác nhau" ở Thấp / Vừa / Cao (x4, x6), `leak:test`, `check:budget`, `bench` + `perf.test.ts`.

## 8. Tạo nhân vật, tủ đồ, Thợ Tóc

- **Màn tạo nhân vật** (B): thay ô Nam / Nữ hiện có (`gender-pick.ts`) bằng màn có **xem trước xoay bốn hướng + hoạt ảnh đứng / đi** ghép bằng CHÍNH bộ ghép lớp của trò chơi; chọn giới, da, mặt, mắt, tóc + màu tóc, bộ khởi đầu, màu nhuộm. Kết quả giữ ở `localStorage` (`tg.pendingLook`, như `tg.pendingGender`) tới lần vào phòng đầu thành công, gửi ở `JoinOptions.look`.
  - **Bố cục (#2658, QUYET_DINH_M3 mục 96.4):** xem trước LỚN (điện thoại 3x = 144x192, máy tính 4x / 5x tuỳ chiều cao cửa sổ; luôn nguyên bội của khung 48x64 để điểm ảnh nét) + dải thẻ theo NHÓM ô (`LOOK_TAB_DEFS` ở `look-pick.ts`: Thân hình = da / mặt / màu mắt, Tóc = kiểu tóc / màu tóc, Y phục, Phụ kiện, Nhuộm màu; thẻ không có ô chọn được thì ẩn) + lưới chọn (radio thật: ô bảng màu vẽ thành ô màu, ô mã là nút chữ; mũi tên đổi lựa chọn trong nhóm, mũi tên / Home / End đổi thẻ). Điện thoại: xem trước DÍNH đầu thẻ đăng nhập khi cuộn lưới; máy tính: thẻ đăng nhập nới rộng (`#login.login-look`, đặt bởi `syncLoginWide` ở `auth-ui.ts` khi màn đang hiện có bảng) và xem trước dính bên trái. Chọn một ô KHÔNG vẽ lại lưới (giữ tiêu điểm bàn phím). Thêm một ô `LookKey` mới ở `shared/` thì phải xếp vào đúng một thẻ ở `LOOK_TAB_DEFS` (test `look-pick.test.ts` canh).
- **Tủ đồ / ngoại trang** (B): thẻ mới trong bảng nhân vật (`#char-modal`): lưới theo ô lớp (mũ, y phục, áo choàng, hài, phụ kiện, vũ khí, nhuộm), mục chưa có hiện khoá kèm **cách mở** (nguồn, mục 6), xem trước ngay trên hình, nút Mặc / Gỡ, lưu bằng `lookSet`. Phải dùng được bằng bàn phím và cảm ứng (như bảng 6 ô, `panel-nav.ts`).
  - **Ô gốc ở tủ đồ (#2658 phần c):** hai thẻ `hair` / `face` sau bảy thẻ ngoại trang (không có "Không đeo"; mục đang dùng không gỡ được) và ba hàng màu da / màu mắt / màu tóc (`fillRootPalette`, khoá `data-pal-*`, ô màu thật `lookSwatchColor`) cạnh hai hàng nhuộm. Tủ đồ phủ đủ `LOOK_MODE_KEYS.wear` (`WARDROBE_SLOTS` + `ROOT_PALETTE_KEYS` + hai ô nhuộm; test canh). Miễn phí; đừng thêm chữ nói phải trả phí để đổi.
- **Thợ Tóc / gương đồng** (NPC mới ở Lạc Hà Trấn, D / E soạn theo Từ điển): đổi `skin`, `hair`, `hairColor`, `face`, `eyeColor` bằng `lookSalon` (da từ #2658); tủ đồ (`lookSet` / `wear`) cũng đổi được năm ô này MIỄN PHÍ (mục đã sở hữu / khởi đầu). **Mặc định của A:** MỖI nhân vật (cả nhân vật cũ) được **một lần đổi miễn phí** (cờ `SavedPlayer.lookFree`, vì nhân vật cũ chưa từng được chọn), các lần sau thu `LOOK_SALON_FEE` Linh thạch (số cân với D / E theo `docs/NGHE_NHO_KINH_TE.md`, mục 11 câu 1). `skin` và giới tính cố định.
- **Nhân vật đang chơi** có hồ sơ cũ: được `defaultLook(gender)` (bộ khởi đầu của giới, không ai bị đổi kiểu tóc / mặt bất ngờ). Khi cờ `AVATAR_LAYERS` **TẮT** mọi người trông ĐÚNG như hôm nay (chibi nhuộm áo / thân Xianxia theo cờ); khi cờ **BẬT** mọi người (cả hồ sơ cũ) thấy hình MỚI ghép lớp từ `defaultLook`.

## 9. Ranh giới (không đổi luật đã chốt)

- Ngoại hình không đụng chỉ số, cân bằng, rơi đồ, nhiệm vụ, hội thoại; `statsFor` không đọc `Look`; hộ phù vẫn là vòng sáng; ba ô riêng (`boots / jade / treasure`) vẫn riêng: ngoại trang `boots` là **ô hình thức khác** (đừng nhầm với hài trang bị).
- PK / thách đấu: ngoại hình không che tên đạo hiệu và danh hiệu (thanh tên vẽ riêng, như nay).
- Không chữ Hán, không chữ lạ trên hình; không chép nhân vật / trang phục / logo của tác phẩm nào (mục 78): kiểu dáng theo mô-típ chung tu tiên (mục 78 / 79), nguồn cảm hứng ghi `docs/art/NGUON_CAM_HUNG_2D.md`. Hình mới tự làm bằng mã, kèm `CREDITS.md` và test canh.
- **Tính năng đi sau cờ:** `AVATAR_LAYERS` (client, mặc định BẬT từ #2638, mục 94.4) cho ghép lớp, tủ đồ, tạo nhân vật mới; cờ tắt (`?avatar=cu`) = đường bản dựng sẵn cũ nguyên vẹn (mọi PR giữ được điều này, có test). Hằng mặc định là `AVATAR_LAYERS_DEFAULT` (`client/src/gfx/avatar/avatar-flag.ts`); URL ghi đè hằng: `?avatar=lop` bật, `?avatar=cu` quay lại hình cũ (hằng hiện là `true`), giá trị khác theo hằng (#2593).

## 10. Phân việc, thứ tự, kiểm thử

| # | Việc | Ai | Phụ thuộc | Review |
| --- | --- | --- | --- | --- |
| L0 | **Mẫu:** MỘT thân nam + MỘT thân nữ, 1 kiểu tóc, 1 y phục, 1 vũ khí, bảng neo, nhuộm, các hàng `idle / walk / slash` ở HAI cỡ khung; thả lên trang duyệt | I | không | người dùng chọn cỡ + phong cách (A chuyển) |
| L1a | PR `shared/` (#2010): `look.ts` (`Look`, `encodeLook / decodeLook / displayLook / sanitizeLook`), `cosmetics.ts` + `cosmetic-violations.ts`, `look-msg.ts`, `avatar-anim.ts`, `AVATAR_FRAME` (lúc đó TẠM 48x64; người dùng chốt 40x52 ngày 21/12, #2367 + #2365) | A | không | B hoặc C |
| L1b | PR máy chủ: `SavedPlayer.look`, `Player.look`, `createFresh`, `lookSet`, `Soul.wardrobe` + `grantCosmetic`, `wardrobe`, audit, bench | A | L1a | B / C |
| L2 | Bộ ghép lớp: hàng lười + trang atlas chung + LRU + bản rút gọn + gói tải lười, sau cờ `AVATAR_LAYERS`, khớp `applyPlayerEquip` | B | L0, L1a | A (có logic) |
| L2' | Màn tạo nhân vật có xem trước | B | L2, L1b | A |
| L3 | Lớp vẽ đợt 1: thân + 8 da, mặt, 8 tóc, 6 y phục + bộ theo bậc, 4 hài / mũ / 6 phụ kiện / 4 vũ khí, 3 áo choàng, nhuộm | I | L0 | B (đồ hoạ thuần) |
| L4 | Hoạt ảnh đủ: `run`, `cast_*` x5, `hurt`, `die`, `meditate`; chọn tư thế theo chiêu | I (hình) + B (nối) | L2, L3 | B / A |
| L5 | Tủ đồ + Thợ Tóc (giao diện + `lookBuy`, `lookSalon`) | B + A (máy chủ) | L1b, L2 | A |
| L6 | Nội dung: `COSMETICS` đợt 1 (tên, mô tả, nguồn), NPC Thợ Tóc / phục sức, hội thoại | D / E | L1a | A (qua `check:content`) |
| L7 | Đo: kịch bản `perf:mobile` 50 ngoại hình, `leak:test`, bot gửi `lookSet`, E2E tạo nhân vật + đổi đồ + người thứ hai thấy | C / F / H | L2, L1b | A |

- **Mỗi lát có test và đột biến** (commit mã thật TRƯỚC khi chạy đột biến): `sanitizeLook` bảng ca độc (`undefined`, `null`, NaN, số âm / quá lớn, `"constructor"`, `"__proto__"`, mảng, đối tượng, mục chưa sở hữu, sai giới); vòng `decode(encode(x)) == x`; `createFresh` với `look` (hồ sơ mới nhận, hồ sơ cũ bỏ qua); `lookSet` mục chưa sở hữu bị trả về giá trị cũ; mua trừ tiền đúng một lần; luân hồi và qua cổng giữ `look`; `grantCosmetic` idempotent; composer: hai người cùng `lookKey` dùng chung hàng, người rời đi thì hàng được thu hồi, thiếu gói thì lùi về bản dựng sẵn.
- **Chạy TOÀN BỘ `npm test`** + typecheck + lint + prettier + `check:content` + `check:budget` + `bench` trước mỗi PR (bài học #1622).
- Issue theo từng dòng ở bảng; việc đồ hoạ của #1826 (2D-1) được các issue L0 / L3 / L4 thay (I làm theo mục 81, không làm lại phần đã bỏ).

## 11. Điểm cần người dùng quyết (đã ghi `~/TT/orchestra/questions.md`; không chặn L0-L1)

1. **Đổi ngoại hình gốc (tóc, mặt, màu tóc, mắt) sau khi tạo:** mặc định của A = **một lần miễn phí cho mọi nhân vật** rồi **thu Linh thạch nhỏ** ở Thợ Tóc; da và giới tính cố định. Có muốn khác (miễn phí mãi / không cho đổi) không?
2. **Nguồn ngoại trang:** mặc định = miễn phí (bộ khởi đầu), Linh thạch, thành tựu, nhiệm vụ, Duyên; **gắn linh hồn, không giao dịch**; ngoại trang MỚI có thể bán bằng tiền nạp (QUYET_DINH_M3 mục 142, `docs/THIET_KE_NAP_TIEN.md`). Có cho phép trao đổi giữa người chơi không?
3. **Cỡ khung nhân vật:** đề xuất 48x64 (to hơn chibi 32x40 / thân 46 px) để đủ chi tiết; mục 79 nói giữ cỡ khung. I sẽ đưa mẫu hai cỡ (48x64 và 40x52) lên trang duyệt: người dùng chọn (B đo: 48x64 tốn hơn ~48% bộ nhớ, thời gian ghép và lần tải trang so với 40x52; nếu hai mẫu trông ngang nhau thì 40x52 rẻ hơn). **ĐÃ CHỐT 40x52 (21/12/2026, mục 86 + 89).**
4. **"Chạy" và "ngự kiếm":** game chỉ có MỘT tốc độ đi; A đề xuất vẽ `run` nhưng chỉ phát khi đang được tăng tốc, và để `fly` (ngự kiếm) làm sau. Đồng ý không?
5. **Ngoại trang thưởng bằng thành tựu** hơi mở rộng quy tắc "thưởng thành tựu chỉ là danh hiệu + Duyên" (`shared/src/social.ts`): cấp ở bảng `COSMETICS` trỏ ngược, không sửa `AchievementDef`. Chấp nhận mở rộng này không?
