/**
 * Sa Ổ Trạm và đồ cảnh lớn của Mê Hạt Hoang (#3746): lấy nguyên chỗ đặt từ bản phác người dùng đã duyệt (`phac-me-hat-rong.ts`), không chép tay toạ độ.
 * Ô nền, ô chặn và vùng trấn đã nằm trong `shared/maps/me_hat_hoang.json` (dựng bằng `tep-me-hat.ts`): bố cục này CHỈ cho hình, không chạy `ap-ban-do.ts`.
 * NPC để trống tới khi có trong dữ liệu game.
 */
import type { BoCuc } from "./bo-cuc";
import type { Do } from "./do-lac-ha-rong";
import * as P from "./phac-me-hat-rong";
import { TRAM } from "./tep-me-hat";

export const ME_HAT_HOANG: BoCuc = {
  map: "me_hat_hoang",
  kieu: "me_hat_hoang",
  chiHinh: true,
  ngo: true,
  vung: TRAM,
  nen: [],
  nha: [],
  do: [],
  cay: [],
  ngoai: [
    ...P.DO.map(([loai, dang, [x, y]]): Do => [`hat_${loai}`, x, y, 0, dang]),
    ...P.vungDoc(P.luoi() as unknown as Parameters<typeof P.vungDoc>[0]).map(
      ([dang, [x, y]]): Do => ["hat_vung_doc", x, y, 0, dang],
    ),
  ],
  npc: {},
  // đường buôn chính chạy suốt trạm từ tây sang đông
  duong: [[18, 61, 20, 3]],
  cua: [],
};
