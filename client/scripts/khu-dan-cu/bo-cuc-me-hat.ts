/**
 * Sa Ổ Trạm và đồ cảnh lớn của Mê Hạt Hoang (#3746): lấy nguyên chỗ đặt từ bản phác người dùng đã duyệt (`phac-me-hat-rong.ts`), không chép tay toạ độ.
 * Ô nền, ô chặn và vùng trấn đã nằm trong `shared/maps/me_hat_hoang.json` (dựng bằng `tep-me-hat.ts`): bố cục này CHỈ cho hình, không chạy `ap-ban-do.ts`.
 * NPC để trống tới khi có trong dữ liệu game.
 */
import type { BoCuc } from "./bo-cuc";
import type { Do } from "./do-lac-ha-rong";
import * as P from "./phac-me-hat-rong";
import { T } from "@tien-gioi/shared";
import { opVach } from "./op-vach";
import { TRAM } from "./tep-me-hat";

/** Khối đá lớn ốp vách sa thạch; chừa ô có chân đồ cảnh và hàng đá sát trên nó, kẻo vách che mất. */
export function vachMeHat(): Do[] {
  const { W, H } = P;
  const g = P.luoi();
  const con = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k++) con[k] = Number(g[k] === T.Rock);
  for (const d of P.DO) for (const k of P.chanDo(d)) con[k] = 0;
  const ra: Do[] = [];
  const trong = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < W && y < H && con[y * W + x] === 1;
  opVach(
    W,
    H,
    trong,
    () => false,
    ([x, y, w, h], hat) => {
      for (let j = 0; j < h; j++) con.fill(0, (y + j) * W + x, (y + j) * W + x + w);
      ra.push(["hat_vach", x + w / 2, y + h, w, hat]);
    },
  );
  return ra;
}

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
    ...vachMeHat(),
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
