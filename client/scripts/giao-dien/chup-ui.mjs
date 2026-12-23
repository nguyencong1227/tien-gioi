/* global console, process */
// Ảnh CHỤP THẬT giao diện tự làm đang chạy (`gd-tulam`) cho TRANG DUYỆT (#2381): UI-01 khung bảng, UI-03 ba thanh, UI-04 ô đan dược,
// UI-06 vạch + góc ke, UI-08 bốn nút tròn. Năm mã này CSS đã phủ nên không vẽ hình mới: chụp máy tính 1280x720 DPR 1 bằng `quay-giao-dien.mjs`
// rồi cắt đúng cỡ `co_goc` của cột "Hiện tại" để so một đối một. Chỗ cắt tính từ HỘP đo trong trang, không ghi cứng toạ độ.
// Chạy: npm run build -w client && node client/scripts/giao-dien/chup-ui.mjs [thư mục tu-lam]. Ảnh phụ thuộc phông của máy nên test không sinh lại để so.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { ghiManifest } from "./gen-ui.mjs";

const NGAY = "2026-12-23";
const giua = (a, b) => Math.round((a + b) / 2);

/** Mã -> ảnh nguồn, cỡ cắt, góc trên trái của từng khung (từ hộp đã đo), chú thích. */
export const CHUP = {
  "UI-01": {
    tam: "char",
    co: [150, 84],
    goc: (h) => [[h["char-modal"][0], h["char-modal"][1]]],
    chu_thich:
      "ảnh chụp bản tự làm ĐANG BẬT trong game: góc trên trái hộp 'Đạo Thể', nét viền kép, góc ke vàng, nền mực",
  },
  "UI-03": {
    tam: "hud",
    co: [244, 52],
    goc: (h) => [
      [h["bar hp"][0] - 1, giua(h["bar hp"][1], h["bar exp"][1] + h["bar exp"][3]) - 26],
    ],
    chu_thich:
      "ảnh chụp bản tự làm ĐANG BẬT trong game: ba thanh khí huyết / linh lực / tu vi có vạch chia, chữ số nằm trên thanh",
  },
  "UI-04": {
    tam: "hud",
    co: [116, 54],
    goc: (h) => [
      [
        giua(h["quick-1"][0], h["quick-2"][0] + h["quick-2"][2]) - 58,
        giua(h["quick-1"][1], h["quick-1"][1] + h["quick-1"][3]) - 27,
      ],
    ],
    chu_thich:
      "ảnh chụp bản tự làm ĐANG BẬT trong game: ô 'Huyết' còn đan (sáng) và ô 'Linh' đã hết (mờ)",
  },
  "UI-06": {
    tam: "char",
    co: [215, 32],
    // khung 1: vạch dưới tiêu đề (đáy `inv-head`); khung 2: góc ke dưới trái của hộp
    goc: (h) => [
      [h["char-modal"][0], h["inv-head"][1] + h["inv-head"][3] - 12],
      [h["char-modal"][0], h["char-modal"][1] + h["char-modal"][3] - 32],
    ],
    chu_thich:
      "ảnh chụp bản tự làm ĐANG BẬT trong game: khung 1 vạch nét bút dưới tiêu đề, khung 2 góc ke dưới trái của hộp 'Đạo Thể'",
  },
  "UI-08": {
    tam: "hud",
    co: [156, 156],
    goc: (h) => [
      [
        giua(h["sk-break"][0], h["sk-slash"][0] + h["sk-slash"][2]) - 78,
        giua(h["sk-break"][1], h["sk-slash"][1] + h["sk-slash"][3]) - 78,
      ],
    ],
    chu_thich:
      "ảnh chụp bản tự làm ĐANG BẬT trong game: Đột phá, Đả tọa, Kiếm khí, Chém; ký hiệu nét bút, vành vàng",
  },
};

/** Đọc `gd-may-tinh-hop.json`: dòng 1 là HUD, dòng sau là `<Bảng> [...]`; mỗi hộp "tên x y rộng cao" (tên có thể có dấu cách). */
export function docHop(text) {
  const h = {};
  for (const dong of text.trim().split("\n"))
    for (const o of JSON.parse(dong.slice(dong.indexOf("[")))) {
      const p = o.split(" ");
      h[p.slice(0, -4).join(" ")] ??= p.slice(-4).map(Number);
    }
  return h;
}

/** Cắt các khung cùng cỡ thành một dải ngang; ra ngoài ảnh thì báo lỗi (bố cục đã đổi). */
export function cat(img, goc, [w, h]) {
  const s = new Surface(w * goc.length, h);
  goc.forEach(([gx, gy], k) => {
    const [x0, y0] = [Math.round(gx), Math.round(gy)];
    if (!(x0 >= 0 && y0 >= 0 && x0 + w <= img.w && y0 + h <= img.h))
      throw new Error(`Vùng cắt ra ngoài ảnh: ${x0},${y0} ${w}x${h}`);
    for (let y = 0; y < h; y++) {
      const i = ((y0 + y) * img.w + x0) * 4;
      s.data.set(img.data.subarray(i, i + w * 4), (y * s.w + k * w) * 4);
    }
  });
  return s;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const dir = path.resolve(
    process.argv[2] || fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
  );
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-chup-ui-"));
  try {
    execFileSync(
      process.execPath,
      [
        fileURLToPath(new URL("../quay-giao-dien.mjs", import.meta.url)),
        ...["--out", tmp, "--bang", "CharModal"],
        ...["--js", "window.__ui.onInv({ slots: [{ itemId: 'hoi_huyet_dan', qty: 12 }], cd: {} })"],
      ],
      { stdio: "inherit" },
    );
    const hop = docHop(fs.readFileSync(path.join(tmp, "gd-may-tinh-hop.json"), "utf-8"));
    const moi = {};
    for (const [ma, c] of Object.entries(CHUP)) {
      const img = decodePNG(fs.readFileSync(path.join(tmp, `gd-may-tinh-${c.tam}.png`)));
      const goc = c.goc(hop);
      fs.mkdirSync(path.join(dir, ma), { recursive: true });
      fs.writeFileSync(path.join(dir, ma, "T.png"), cat(img, goc, c.co).toPNG());
      moi[ma] = {
        ten: "tự làm (ảnh chụp trong game)",
        chu_thich: c.chu_thich,
        co_goc: c.co,
        so_khung: goc.length,
        ngay: NGAY,
      };
    }
    ghiManifest(dir, moi);
    console.log(`Đã ghi ${Object.keys(moi).join(", ")} vào ${dir}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
