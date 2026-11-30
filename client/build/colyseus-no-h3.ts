import type { Plugin } from "vite";

/**
 * Bỏ `H3Transport` (WebTransport) của `colyseus.js` khỏi gói client (#1702): `Connection.mjs` nhập nó tĩnh nhưng chỉ dùng khi `protocol === "h3"`, mà máy chủ Tiên Giới chỉ nghe WebSocket
 * nên không đường nào tới được. Thay bằng một lớp rỗng ném lỗi khi bị khởi tạo (nếu một ngày ai đó bật h3 thì lỗi rõ ràng chứ không chạy sai). Đo 1/12/2026: -0,67 KiB gzip tổng mã.
 *
 * Chỉ `vite build`. Chống vô hiệu IM LẶNG: nếu build xong mà không thay được lần nhập nào (nâng `colyseus.js` đổi tên tệp / cách nhập) thì build ĐỎ, như `strip-server-text`.
 */
const STUB_ID = "\0tg-colyseus-no-h3";
const IMPORTER_RE = /colyseus\.js[\\/]build[\\/]esm[\\/]Connection\.mjs$/;

export const H3_STUB_CODE = `export class H3TransportTransport {
  constructor() {
    throw new Error("Giao thức h3 (WebTransport) không có trong gói client này: máy chủ chỉ nghe WebSocket.");
  }
}
`;

export function colyseusNoH3(): Plugin {
  let hits = 0;
  return {
    name: "tg-colyseus-no-h3",
    apply: "build",
    enforce: "pre",
    resolveId(id, importer) {
      if (importer && IMPORTER_RE.test(importer) && /(^|\/)H3Transport\.mjs$/.test(id)) {
        hits++;
        return STUB_ID;
      }
      return null;
    },
    load(id) {
      return id === STUB_ID ? H3_STUB_CODE : null;
    },
    buildEnd() {
      if (hits === 0) {
        throw new Error(
          "colyseus-no-h3: không còn thấy `colyseus.js/build/esm/Connection.mjs` nhập H3Transport (nâng phiên bản đổi cách nhập?). Cập nhật `client/build/colyseus-no-h3.ts` hoặc bỏ plugin (gói tải tăng ~0,7 KiB gzip, #1702).",
        );
      }
    },
  };
}
