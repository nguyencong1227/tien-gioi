// Gói bảng neo v2 GIẢ cho test (không vào bản build): dựng từ `anchors.json` bản 1 THẬT của gói game, thêm hai hàng chéo, chia hai nhóm tờ, `ms`, `tam_huong` (xem hợp đồng ở
// `docs/art/NGOAI_HINH_LOP.md` mục 3 / 11). Dùng ở `anchors-v2.test.ts` và `layer-store-nhom.test.ts`.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

/** `anchors.json` bản 1 thật của gói game (cỡ 40x52). */
export function rawAnchorsV1(): any {
  return JSON.parse(
    fs.readFileSync(
      fileURLToPath(new URL("../../../public/assets/avatar/40x52/anchors.json", import.meta.url)),
      "utf8",
    ),
  );
}

/** Dựng một gói v2 GIẢ từ bảng neo bản 1 thật: hai hàng chéo (sao chép hàng `right`), chia hai nhóm tờ với `cot` đếm lại từ 0 mỗi nhóm, `ms`, `tam_huong`. */
export function toV2(raw: any = rawAnchorsV1()): any {
  const a = structuredClone(raw);
  a.phien_ban = 2;
  a.tam_huong = true;
  a.huong_ve = [...a.huong_ve, "down_right", "up_right"];
  a.khung_hinh.down_right = structuredClone(a.khung_hinh.right);
  a.khung_hinh.up_right = structuredClone(a.khung_hinh.right);
  a.thu_tu_lop.down_right = [...a.thu_tu_lop.down];
  a.thu_tu_lop.up_right = [...a.thu_tu_lop.up];
  const co_ban = ["idle", "walk", "run", "hurt", "die", "meditate"];
  const chieu = Object.keys(a.hoat_anh).filter((n) => !co_ban.includes(n));
  a.nhom = { co_ban, chieu };
  a.cot = {};
  for (const g of [co_ban, chieu]) {
    let c = 0;
    for (const n of g) {
      a.cot[n] = c;
      c += a.hoat_anh[n];
    }
  }
  a.ms = Object.fromEntries(Object.keys(a.hoat_anh).map((n) => [n, 50]));
  return a;
}
