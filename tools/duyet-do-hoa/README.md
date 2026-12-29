# Trang duyệt đồ hoạ (QUYET_DINH_M3 mục 74 / 77)

Trang web để người dùng **tick là duyệt** đồ hoạ: mỗi mã (NV / NPC / Q / T / VP / HU / UI / NEN) một thẻ với hình HIỆN TẠI và bản TỰ LÀM ở cỡ phóng to, nút
**Giữ hình hiện tại**, ô ghi chú, lọc theo nhóm / chưa duyệt / mã mới / chỉ mã có bản tự làm / tìm kiếm, nền ảnh ô caro / tối / sáng; dùng được trên điện thoại.
Từ mục 95 mỗi mã CHỈ còn hình hiện tại và bản **TỰ LÀM** của Dev I (phương án **T-Z**, mục "Bản tự làm" bên dưới); mã chưa có bản tự làm hiện ô **"Chờ I vẽ"**. Phương án gói ngoài (A / B / C) đã gỡ hết:
`buildCatalog` từ chối `duyet.json` còn phương án; quyết định cũ chọn A / B / C hiện lại là chưa duyệt (tệp quyết định không bị sửa). Trùm mới thêm thẻ bằng `npx tsx client/scripts/art/them-the-trum.ts`.

Mỗi thao tác **ghi ngay** vào `~/TT/orchestra/DUYET_DO_HOA.json` (quyết định CHÍNH THỨC của người dùng, các dev chỉ đọc) và **gửi thư** cho Dev I và Dev A bằng `send.sh`
(`NV-01 (Người chơi (nam)) -> T (Tự làm: áo trắng v1) đã duyệt`; từ mục 78 B thôi đồ hoạ nên không còn nhận thư). Bấm lại để đổi ý, **Bỏ duyệt** để rút lại.

## Bản tự làm của Dev I (#1831)

Dev I chỉ cần **thả tệp vào repo**, không đụng `duyet.json` (chỉ có hình hiện tại) và không khởi động lại dịch vụ:

- Nguồn: `docs/art/tu-lam/manifest.json` + ảnh `docs/art/tu-lam/<mã>/<tên>.png` TRONG repo (đồ tự làm, không phải gói riêng). Cách khai và ví dụ: `docs/art/tu-lam/README.md`.
- **Gộp vào thẻ CÙNG mã** của `duyet.json`; mã chưa có thì tạo thẻ mới (cần `doi_tuong`; `nhom` = kiểu nhóm có sẵn, bỏ trống thì vào nhóm "Mã mới do bản tự làm"). Chữ phương án **chỉ T-Z**
  (chữ A-C hoặc trùng chữ có sẵn bị từ chối); `nguon: "tu-lam"`, `rieng: false`.
- **Tới được dịch vụ thật khi nào:** dịch vụ systemd chạy từ MỘT bản checkout riêng (`~/TT/ops/duyet-do-hoa-src`, `git pull --ff-only` chỉ chạy lúc dịch vụ (khởi động lại)), nên tệp của Dev I tới trang của người dùng sau khi PR đã merge vào `main` VÀ dịch vụ được khởi động lại (hoặc `git pull` tay ở bản đó): việc của điều phối, dev không tự làm. **Xem trước ở máy mình trước khi mở PR** (không cần chờ ai): chạy trang cục bộ từ thư mục repo của mình, nó đọc đúng `docs/art/tu-lam/manifest.json` của nhánh đang làm (xem lệnh ở `docs/art/tu-lam/README.md`).
- **Đọc SỐNG** (`tu-lam.mjs` `createCatalogSource`): mỗi lần trang hỏi danh mục hoặc tick, manifest được đọc lại; trang tự nạp lại danh mục khi người dùng quay lại tab (`ma_so` đổi).
  Manifest hỏng KHÔNG làm sập trang: mã sai bị bỏ, lỗi hiện ở đầu trang (`tu_lam_loi`), mã khác vẫn dùng được.
- **Ảnh** phục vụ ở `/tulam/...` (gốc thứ ba của `images.mjs`, chỉ đọc, chống `..` / symlink như hai gốc kia); đường dẫn trong manifest còn bị kiểm chặt hơn (chỉ `[A-Za-z0-9._-]`, đuôi ảnh).
  Thiếu tệp thì phương án hiện nhưng khoá nút, và `POST /api/tick` cũng từ chối (trang cũ / gọi tay không duyệt được thứ chưa xem).
- **Hoạt ảnh:** `so_khung` > 1 và `co_goc` = cỡ MỘT khung: ảnh là dải ngang, trang hiện cả dải lẫn bản chạy bằng CSS `steps()` (tắt khi người dùng bật giảm chuyển động).
- Chạy thử với dữ liệu MẪU (hình lấy từ sprite sẵn có của game; có một mã cố ý sai để xem khung báo lỗi), không đụng tệp quyết định thật:

```bash
M=tools/duyet-do-hoa/mau
DUYET_HOST=127.0.0.1 DUYET_PORT=8099 DUYET_ALLOW_LOOPBACK=1 DUYET_JSON=$M/duyet.json DUYET_PREVIEW=$M/preview \
  DUYET_TULAM=$M/tu-lam/manifest.json DUYET_OUT=/tmp/duyet-thu.json DUYET_SEND=/bin/true npm run duyet-do-hoa
```

## Ẩn thẻ hết cần duyệt (mục 123)

Danh sách ở `ma-an.mjs`, mỗi nhóm mã kèm lý do. Thẻ nào hết cần duyệt thì thêm mã vào đó **trong cùng PR**. Chỉ ẩn thẻ: KHÔNG xoá hình, mã vẽ hay dòng manifest, KHÔNG ghi tick thay. Mã ẩn cũng không tick được; vẽ bản mới cần hỏi lại thì bỏ mã khỏi danh sách.

## Chạy

```bash
npm run duyet-do-hoa          # = node tools/duyet-do-hoa/main.mjs
```

Dịch vụ systemd do Claude điều phối dựng (dev không tự dựng). Không phụ thuộc gói ngoài (chỉ `node:*`).

**Mở ĐÚNG `http://100.109.206.6:8091/`** (địa chỉ và cổng đang nghe): máy chủ kiểm `Host` phải khớp `host:cổng` để chống DNS rebinding, nên tên MagicDNS, IP khác hay cổng khác đều bị 403.
Mỗi thư báo gửi SONG SONG cho Dev I và Dev A với hạn chờ 5 giây mỗi thư, nên một `send.sh` kẹt không giữ cú tick quá 5 giây.

| Biến môi trường | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `DUYET_HOST` | `100.109.206.6` | Địa chỉ NGHE. Chỉ nhận địa chỉ Tailscale (100.64.0.0/10); `0.0.0.0`, `::`, tên miền, LAN, địa chỉ công cộng bị TỪ CHỐI lúc khởi động |
| `DUYET_PORT` | `8091` | Cổng |
| `DUYET_JSON` | `docs/art/huong-moi/duyet.json` | Dữ liệu mã + phương án (#1476) |
| `DUYET_PREVIEW` | `docs/art/huong-moi` | Thư mục hình HIỆN TẠI trong repo (`hien-tai/<mã>.png`, phục vụ ở `/anh/...`); trang không còn đọc gì ở `/mnt/data` |
| `DUYET_TULAM` | `docs/art/tu-lam/manifest.json` | Manifest bản tự làm của Dev I; thư mục chứa nó là gốc ảnh `/tulam/...` (thiếu manifest = không có bản tự làm, không lỗi) |
| `DUYET_OUT` | `~/TT/orchestra/DUYET_DO_HOA.json` | Tệp quyết định (test và chạy thử PHẢI đặt tệp tạm, không đụng tệp thật) |
| `DUYET_SEND` | `~/TT/orchestra/send.sh` | Tập lệnh gửi thư |
| `DUYET_MAIL_TO` | `i,a` | Người nhận thư (Dev I và Dev A; trước mục 78 là `b,a`) |
| `DUYET_ALLOW_LOOPBACK` | (tắt) | `1` = cho phép 127.0.0.1, CHỈ để chạy thử / test |

Chạy thử không đụng hệ thống thật:

```bash
DUYET_HOST=127.0.0.1 DUYET_PORT=8099 DUYET_ALLOW_LOOPBACK=1 \
  DUYET_OUT=/tmp/duyet-thu.json DUYET_SEND=/bin/true npm run duyet-do-hoa
```

## Khi nào một mã tính là đã duyệt (#2801)

Mục 97: tick cũ không tính cho bản mới. Luật ở `public/trang-thai.js`: quyết định còn hiệu lực (GIU hoặc phương án còn trên trang) VÀ không có bản tự làm nào mới hơn lần duyệt. Mã có bản mới hiện lại ở "Chưa duyệt", gắn nhãn, vẫn tô quyết định cũ; bấm lại một phương án (kể cả cái cũ) là duyệt.

- Tick mới ghi thêm `da_xem` (các bản đang hiện, dạng `chữ@ngày`): bản không có trong đó là mới.
- Quyết định cũ không có `da_xem` thì so ngày với `luc`. **Cùng ngày**: bản KHÁC cái đã chọn tính là mới (`ngay` không có giờ; thà hỏi lại một lần còn hơn giấu), bản đã chọn thì không. Không sửa tệp quyết định sẵn có.

## An toàn (A review theo danh sách ở thư 29/11 15:49)

- **Nghe:** `host-guard.mjs`; `server.mjs` kiểm `Host` đúng `host:cổng` (chống DNS rebinding), POST cần `Origin` / `Sec-Fetch-Site` cùng nguồn + `Content-Type: application/json`, thân tối đa 4096 byte.
- **Ảnh:** `images.mjs`: danh sách cho phép (`/anh/` = `docs/art/huong-moi`, `/tulam/` = `docs/art/tu-lam`), giải mã phần trăm một lần, từ chối `..` / `.` / đoạn rỗng / NUL / `\`, chỉ đuôi ảnh,
  `path.resolve` + tiền tố rồi `realpath` cả hai (symlink thoát gốc bị chặn), không liệt kê thư mục.
- **Ghi quyết định:** `decisions.mjs`: chỉ mã + phương án CÓ trong danh mục (tra bằng `Map`, khoá prototype bị từ chối), ghi chú tối đa 500 ký tự, **đọc lại tệp trước mỗi lần ghi** (người dùng sửa tay),
  ghi nguyên tử (tệp tạm cùng thư mục rồi rename), hàng đợi tuần tự; tệp hỏng được đổi tên `*.hong-<mốc>` rồi bắt đầu rỗng.
- **Thư:** `mail.mjs`: `execFile` bằng argv (không qua shell), nội dung là MỘT tham số, ghi chú ép về một dòng; gửi lỗi chỉ ghi log, tick vẫn được ghi.
- **Giao diện:** `public/app.js` chỉ dùng `textContent`; CSP không cho script / style nội tuyến.

## Test

`npm test` (vitest, `tools/**/*.test.ts`): nghe, ảnh / traversal, kiểm tick, tệp quyết định (hỏng, sửa tay, song song), thư, bản tự làm (`tu-lam.test.ts`: kiểm manifest chữ T-Z / đường dẫn `..` /
khoá prototype, gộp vào thẻ có sẵn / mã mới, nguồn sống, ảnh `/tulam/`, tick chữ T + thư gửi I và A), và máy chủ HTTP thật trên 127.0.0.1 + `freePort()`
(không bao giờ bind 0.0.0.0, không đụng `~/TT/orchestra` thật, ảnh giả dựng trong thư mục tạm).
