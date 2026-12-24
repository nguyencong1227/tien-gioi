// Loài KHÔNG dùng xương bốn chân của `bon-chan.mjs` (Dev J, #2654): `gen-quai.mjs` gộp vào `QUAI_KHUNG`. Để riêng cho hai dev thêm loài mà không đụng cùng dòng.
// Ngoài các trường chung, mỗi loài khai `xuong(dongTac, khung)` -> `{ chan: [{ ban, cham }] }` và (tuỳ chọn) `dinh` = đỉnh hình lúc đứng / nằm, phần chiều cao khung.
import { COC } from "./coc.mjs";
import { RAN_CON } from "./ran-con.mjs";
import { RUA } from "./rua.mjs";
import { THANH_LAN_MANG } from "./thanh-lan-mang.mjs";

export const LOAI_XUONG_RIENG = {
  thach_quy: RUA,
  doc_thiem: COC,
  ran_con: RAN_CON,
  thanh_lan_mang: THANH_LAN_MANG,
};
