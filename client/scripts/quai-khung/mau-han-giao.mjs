/* global process */
// Tờ mẫu trùm (#3434) và quái thường (#3440) Hàn Giao Lĩnh, chưa vào game (năm trùm và năm quái thường đã duyệt ở mục 127, chờ dữ liệu và bản đồ): `node client/scripts/quai-khung/mau-han-giao.mjs [thư mục ra]` (mặc định `docs/screenshots/han-giao`).
// Mỗi con một tờ: mỗi hàng một động tác theo thứ tự `DONG_TAC`, phóng 2 lần, nền là màu đất của vùng.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { BOI_SON_QUY } from "./boi-son-quy.mjs";
import { CO_AN_LINH } from "./co-an-linh.mjs";
import { HAN_SON_QUY } from "./han-son-quy.mjs";
import { LIET_KHONG_UNG } from "./liet-khong-ung.mjs";
import { GIAO_THU_MO } from "./trum-giao-thu-mo.mjs";
import { HAI_CA_NGU_CO } from "./trum-hai-ca-ngu-co.mjs";
import { NGU_NHAN_THONG_LINH } from "./trum-ngu-nhan-thong-linh.mjs";
import { PHUC_HAI_GIAO } from "./trum-phuc-hai-giao.mjs";
import { THANH_LAN_GIAO } from "./thanh-lan-giao.mjs";
import { TIEU_HAN_GIAO } from "./tieu-han-giao.mjs";
import { TRAN_MON_THACH_TUONG } from "./tran-mon-thach-tuong.mjs";
import { TRAN_UYEN_GIAO } from "./trum-tran-uyen-giao.mjs";

/** Trùm của vùng, khoá là tên tệp ảnh mẫu; id trong game đổi `-` thành `_`. */
export const TRUM_HAN_GIAO = {
  "ngu-nhan-thong-linh": NGU_NHAN_THONG_LINH,
  "tran-uyen-giao": TRAN_UYEN_GIAO,
  "hai-ca-ngu-co": HAI_CA_NGU_CO,
  "phuc-hai-giao": PHUC_HAI_GIAO,
  "giao-thu-mo": GIAO_THU_MO,
};
/** Quái thường của vùng (#3440), khoá là tên tệp ảnh mẫu; id trong game đổi `-` thành `_` (hai giao con cuối bảng chưa có trong `game.ts`). */
export const QUAI_HAN_GIAO = {
  "han-son-quy": HAN_SON_QUY,
  "co-an-linh": CO_AN_LINH,
  "tran-mon-thach-tuong": TRAN_MON_THACH_TUONG,
  "boi-son-quy": BOI_SON_QUY,
  "liet-khong-ung": LIET_KHONG_UNG,
  "tieu-han-giao": TIEU_HAN_GIAO,
  "thanh-lan-giao": THANH_LAN_GIAO,
};
const NEN = 0x83969a;

export function toMau(v, n = 2) {
  const cot = Math.max(...DONG_TAC.map((d) => d.khung));
  const to = new Surface(cot * v.w, DONG_TAC.length * v.h).fill(NEN);
  DONG_TAC.forEach((d, y) => {
    for (let k = 0; k < d.khung; k++) to.blit(v.ve(d.id, k), k * v.w, y * v.h);
  });
  return to.scale(n);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ra = path.resolve(
    process.argv[2] ??
      fileURLToPath(new URL("../../../docs/screenshots/han-giao", import.meta.url)),
  );
  fs.mkdirSync(ra, { recursive: true });
  for (const [ten, v] of Object.entries({ ...TRUM_HAN_GIAO, ...QUAI_HAN_GIAO }))
    fs.writeFileSync(path.join(ra, `${ten}.png`), toMau(v).toPNG());
}
