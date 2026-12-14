// Phục vụ ảnh cho trang duyệt: CHỈ từ thư mục trong DANH SÁCH CHO PHÉP, chống path traversal, chỉ đuôi ảnh, không liệt kê thư mục.
//  - `/anh/<đường dẫn>`: thư mục preview riêng (/mnt/data/assets-private/preview): ảnh GÓI RIÊNG, chỉ phục vụ qua Tailscale, KHÔNG nằm trong git / client/public / dist / Docker;
//  - `/repo/<đường dẫn>`: ảnh trong repo (docs/art/huong-moi: tờ tổng hợp công khai).
// Quy trình: giải mã phần trăm MỘT lần (hỏng thì từ chối) -> từ chối NUL, "\\", đoạn rỗng / "." / ".." -> kiểm đuôi -> path.resolve + tiền tố thư mục gốc -> realpath CẢ HAI và kiểm tiền tố lần nữa
// (symlink trỏ ra ngoài bị chặn) -> phải là tệp thường.
import fs from "node:fs/promises";
import path from "node:path";
import { IMAGE_EXTENSIONS } from "./catalog.mjs";

const CONTENT_TYPES = Object.freeze({
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
});

/** Tách `/<tiền tố>/<phần còn lại>` đã giải mã thành các đoạn an toàn; sai quy tắc thì null. */
export function safeSegments(rest) {
  let decoded;
  try {
    decoded = decodeURIComponent(rest);
  } catch {
    return null; // %xx hỏng
  }
  if (decoded === "" || decoded.includes("\0") || decoded.includes("\\")) return null;
  const segs = decoded.split("/");
  for (const s of segs) if (s === "" || s === "." || s === "..") return null;
  return segs;
}

/**
 * `roots` = [{ prefix: "anh", dir: "/mnt/.../preview" }, ...]. `resolve(pathname)` trả `{ file, type }` hoặc null (không có / không được phép: cùng một câu trả lời 404, không lộ lý do).
 */
export function createImageResolver(roots) {
  const table = new Map(roots.map((r) => [r.prefix, path.resolve(r.dir)]));
  const realRoots = new Map();
  async function realRoot(prefix) {
    if (!realRoots.has(prefix)) realRoots.set(prefix, await fs.realpath(table.get(prefix)));
    return realRoots.get(prefix);
  }
  return {
    async resolve(pathname) {
      if (typeof pathname !== "string" || !pathname.startsWith("/")) return null;
      const m = /^\/([^/]+)\/(.+)$/.exec(pathname);
      if (!m || !table.has(m[1])) return null;
      const segs = safeSegments(m[2]);
      if (!segs) return null;
      const ext = path.extname(segs[segs.length - 1]).toLowerCase();
      if (!IMAGE_EXTENSIONS.includes(ext)) return null;
      const root = table.get(m[1]);
      const file = path.resolve(root, ...segs);
      if (!file.startsWith(root + path.sep)) return null;
      try {
        const real = await fs.realpath(file);
        const rr = await realRoot(m[1]);
        if (!real.startsWith(rr + path.sep)) return null; // symlink thoát khỏi thư mục gốc
        const st = await fs.stat(real);
        if (!st.isFile()) return null;
        return { file: real, type: CONTENT_TYPES[ext], size: st.size };
      } catch {
        return null;
      }
    },
  };
}
