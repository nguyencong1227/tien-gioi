/* global console, process */
// Thư báo mỗi cú tick: gửi cho Dev I và Dev A bằng `~/TT/orchestra/send.sh` (QUYET_DINH_M3 mục 74: "NV-01 -> A đã duyệt"; từ mục 78 B thôi đồ hoạ nên người nhận là I + A, #1831).
//  - gọi bằng execFile với ARGV (KHÔNG qua shell), nội dung nằm trong MỘT tham số: ghi chú của người dùng không bao giờ thành lệnh;
//  - nội dung ép về MỘT DÒNG (bỏ xuống dòng / ký tự điều khiển) để ghi chú không giả được một thư khác trong hộp thư (`## Từ Dev ...` ở đầu dòng);
//  - gửi thư LỖI thì chỉ ghi log, KHÔNG làm hỏng cú tick (quyết định đã nằm trong tệp).
import { execFile as nodeExecFile } from "node:child_process";
import { VARIANT_KEEP } from "./decisions.mjs";

export const MAIL_NOTE_MAX = 160;

/** Một dòng: mọi dãy ký tự điều khiển / xuống dòng thành một dấu cách, gộp khoảng trắng. */
export function oneLine(s) {
  // ký tự điều khiển, DEL và hai ký tự ngắt dòng của Unicode (U+2028 / U+2029)
  const sep = String.fromCharCode(0x2028, 0x2029);
  return String(s ?? "")
    .replace(new RegExp(`[\\x00-\\x1f\\x7f${sep}]+`, "g"), " ")
    .replace(/ {2,}/g, " ")
    .trim();
}

function variantLabel(catalog, ma, chu) {
  if (chu === VARIANT_KEEP) return "giữ hình hiện tại";
  const the = catalog.codes.get(ma);
  const p = the?.phuong_an.find((x) => x.chu === chu);
  if (p && p.ten_nguon && p.ten) return `${chu} (${p.ten_nguon}: ${oneLine(p.ten)})`;
  return p && p.ten_nguon ? `${chu} (${p.ten_nguon})` : String(chu);
}

/** Nội dung thư cho một cú tick. `truoc` / `moi` = mục quyết định trước / sau (null = chưa duyệt / đã bỏ duyệt). */
export function formatTickMail(catalog, ma, truoc, moi) {
  const the = catalog.codes.get(ma);
  const ten = the && the.doi_tuong ? ` (${oneLine(the.doi_tuong)})` : "";
  if (!moi) {
    const cu = truoc ? variantLabel(catalog, ma, truoc.phuong_an) : "chưa duyệt";
    return oneLine(`${ma}${ten}: đã BỎ duyệt (trước đó: ${cu})`);
  }
  const doi =
    truoc && truoc.phuong_an !== moi.phuong_an
      ? `, đổi từ ${variantLabel(catalog, ma, truoc.phuong_an)}`
      : truoc && truoc.phuong_an === moi.phuong_an
        ? ", cập nhật ghi chú"
        : "";
  const note = oneLine(moi.ghi_chu).slice(0, MAIL_NOTE_MAX);
  return oneLine(
    `${ma}${ten} -> ${variantLabel(catalog, ma, moi.phuong_an)} đã duyệt${doi}${note ? `; ghi chú: ${note}` : ""}`,
  );
}

/**
 * Bộ gửi thư. `execFile` tiêm được (test); `to` = danh sách người nhận ("i", "a"; hiện ở `mailer.to`). `notify(text)` KHÔNG BAO GIỜ ném lỗi, trả `{ gui, loi }` (số thư gửi được / lỗi).
 * `FROM=nguoi-dung` để thư ghi "Từ Dev NGUOI-DUNG" (không suy ra từ thư mục đang chạy).
 */
export function createMailer({
  sendScript,
  to = ["i", "a"],
  execFile = nodeExecFile,
  timeoutMs = 5_000,
  log = (m) => console.warn(m),
}) {
  /** Gửi cho MỘT người; không bao giờ ném, trả true khi gửi được. */
  function sendOne(dev, text) {
    return new Promise((resolve) => {
      try {
        execFile(
          sendScript,
          [dev, text],
          { env: { ...process.env, FROM: "nguoi-dung" }, timeout: timeoutMs },
          (err) => {
            if (err)
              log(`Gửi thư cho Dev ${String(dev).toUpperCase()} lỗi: ${err.code ?? err.message}`);
            resolve(!err);
          },
        );
      } catch (e) {
        log(`Gửi thư cho Dev ${String(dev).toUpperCase()} lỗi: ${e?.code ?? e}`);
        resolve(false);
      }
    });
  }
  return {
    to,
    // SONG SONG (mỗi người một hộp thư và một khoá riêng): thư của người này kẹt `flock` không kéo dài cú tick quá một hạn chờ (`timeoutMs`), không phải cộng dồn.
    async notify(text) {
      const kq = await Promise.all(to.map((dev) => sendOne(dev, text)));
      const gui = kq.filter(Boolean).length;
      return { gui, loi: kq.length - gui };
    },
  };
}
