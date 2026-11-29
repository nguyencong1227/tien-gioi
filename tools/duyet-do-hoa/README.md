# Trang duyệt đồ hoạ (QUYET_DINH_M3 mục 74 / 77)

Trang web để người dùng **tick là duyệt** đồ hoạ: mỗi mã (NV / NPC / Q / T / VP / HU / UI / NEN) một thẻ với hình HIỆN TẠI và các phương án A / B / C ở cỡ phóng to, nút
**Giữ hình hiện tại**, ô ghi chú, lọc theo nhóm / chưa duyệt / mã mới / tìm kiếm; dùng được trên điện thoại.

Mỗi thao tác **ghi ngay** vào `~/TT/orchestra/DUYET_DO_HOA.json` (quyết định CHÍNH THỨC của người dùng, các dev chỉ đọc) và **gửi thư** cho Dev B và Dev A bằng `send.sh`
(`NV-01 (Người chơi (nam)) -> A (Ninja Adventure) đã duyệt`). Bấm lại để đổi ý, **Bỏ duyệt** để rút lại.

## Chạy

```bash
npm run duyet-do-hoa          # = node tools/duyet-do-hoa/main.mjs
```

Dịch vụ systemd do Claude điều phối dựng (dev không tự dựng). Không phụ thuộc gói ngoài (chỉ `node:*`).

**Mở ĐÚNG `http://100.109.206.6:8091/`** (địa chỉ và cổng đang nghe): máy chủ kiểm `Host` phải khớp `host:cổng` để chống DNS rebinding, nên tên MagicDNS, IP khác hay cổng khác đều bị 403.
Mỗi thư báo gửi SONG SONG cho Dev B và Dev A với hạn chờ 5 giây mỗi thư, nên một `send.sh` kẹt không giữ cú tick quá 5 giây.

| Biến môi trường | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `DUYET_HOST` | `100.109.206.6` | Địa chỉ NGHE. Chỉ nhận địa chỉ Tailscale (100.64.0.0/10); `0.0.0.0`, `::`, tên miền, LAN, địa chỉ công cộng bị TỪ CHỐI lúc khởi động |
| `DUYET_PORT` | `8091` | Cổng |
| `DUYET_JSON` | `docs/art/huong-moi/duyet.json` | Dữ liệu mã + phương án (#1476) |
| `DUYET_PREVIEW` | `/mnt/data/assets-private/preview` | Thư mục ảnh GÓI RIÊNG (phục vụ ở `/anh/...`, không nằm trong git / client/public / dist / Docker) |
| `DUYET_OUT` | `~/TT/orchestra/DUYET_DO_HOA.json` | Tệp quyết định (test và chạy thử PHẢI đặt tệp tạm, không đụng tệp thật) |
| `DUYET_SEND` | `~/TT/orchestra/send.sh` | Tập lệnh gửi thư |
| `DUYET_MAIL_TO` | `b,a` | Người nhận thư |
| `DUYET_ALLOW_LOOPBACK` | (tắt) | `1` = cho phép 127.0.0.1, CHỈ để chạy thử / test |

Chạy thử không đụng hệ thống thật:

```bash
DUYET_HOST=127.0.0.1 DUYET_PORT=8099 DUYET_ALLOW_LOOPBACK=1 \
  DUYET_OUT=/tmp/duyet-thu.json DUYET_SEND=/bin/true npm run duyet-do-hoa
```

## An toàn (A review theo danh sách ở thư 29/11 15:49)

- **Nghe:** `host-guard.mjs`; `server.mjs` kiểm `Host` đúng `host:cổng` (chống DNS rebinding), POST cần `Origin` / `Sec-Fetch-Site` cùng nguồn + `Content-Type: application/json`, thân tối đa 4096 byte.
- **Ảnh:** `images.mjs`: danh sách cho phép (`/anh/` = preview riêng, `/repo/` = `docs/art/huong-moi`), giải mã phần trăm một lần, từ chối `..` / `.` / đoạn rỗng / NUL / `\`, chỉ đuôi ảnh,
  `path.resolve` + tiền tố rồi `realpath` cả hai (symlink thoát gốc bị chặn), không liệt kê thư mục.
- **Ghi quyết định:** `decisions.mjs`: chỉ mã + phương án CÓ trong danh mục (tra bằng `Map`, khoá prototype bị từ chối), ghi chú tối đa 500 ký tự, **đọc lại tệp trước mỗi lần ghi** (người dùng sửa tay),
  ghi nguyên tử (tệp tạm cùng thư mục rồi rename), hàng đợi tuần tự; tệp hỏng được đổi tên `*.hong-<mốc>` rồi bắt đầu rỗng.
- **Thư:** `mail.mjs`: `execFile` bằng argv (không qua shell), nội dung là MỘT tham số, ghi chú ép về một dòng; gửi lỗi chỉ ghi log, tick vẫn được ghi.
- **Giao diện:** `public/app.js` chỉ dùng `textContent`; CSP không cho script / style nội tuyến.

## Test

`npm test` (vitest, `tools/**/*.test.ts`): nghe, ảnh / traversal, kiểm tick, tệp quyết định (hỏng, sửa tay, song song), thư, và máy chủ HTTP thật trên 127.0.0.1 + `freePort()`
(không bao giờ bind 0.0.0.0, không đụng `~/TT/orchestra` thật, ảnh giả dựng trong thư mục tạm).
