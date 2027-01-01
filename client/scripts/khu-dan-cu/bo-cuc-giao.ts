/**
 * Trại Giao tộc và đồ cảnh của Hàn Giao Lĩnh (#3426): lấy nguyên số liệu từ bản phác người dùng đã duyệt (`phac-han-giao-rong.ts`), không chép tay toạ độ.
 * Ô nền, tường và vùng trấn đã nằm sẵn trong `shared/maps/han_giao_linh.json` (dựng bằng `tep-han-giao.ts`): bố cục này CHỈ cho hình, không chạy `ap-ban-do.ts`.
 * NPC để trống tới khi bốn người (NPC-68..71) có trong dữ liệu game.
 */
import type { BoCuc, Cong, Hop } from "./bo-cuc";
import { rao } from "./bo-cuc-tram";
import type { Do } from "./do-lac-ha-rong";
import * as P from "./phac-han-giao-rong";
import { xepDa } from "./xep-da-giao";

/** Cổng trại: lòng 5 ô, chân hình ở `CONG_TRAI`, mỗi trụ một ô. */
const LONG = 5;
const CONG: Hop = [P.CONG_TRAI[0] - LONG / 2 - 1, P.CONG_TRAI[1] - 1, LONG + 2, 1];

const NHA: Cong[] = P.NHA.map(([ten, o, hat], i) => ({
  ten,
  v: i ? "nha_vung" : "nha_chinh",
  o,
  p: { rong: o[2], hat },
  chan: [o],
}));

/** Tên hàm vẽ trong bản phác -> tên hình của lớp khu dân cư, và số của nó ứng với [màu, dáng]. */
const doCanh = ([ten, [x, y], p = []]: (typeof P.DO)[number]): Do => [
  `giao_${ten}`,
  x,
  y,
  Number(p[0] ?? 0),
  Number(p[1] ?? 0),
];

const [TRUC_X, TRUC_Y] = [P.OX + 103, P.OY + 86];
export const HAN_GIAO_LINH: BoCuc = {
  map: "han_giao_linh",
  kieu: "han_giao_linh",
  chiHinh: true,
  vung: P.TRAI,
  nen: [],
  nha: [
    {
      ten: "Cổng trại",
      v: "cong",
      o: CONG,
      p: { rong: LONG },
      chan: [
        [CONG[0], CONG[1], 1, 1],
        [CONG[0] + LONG + 1, CONG[1], 1, 1],
      ],
    },
    ...rao(P.TRAI, [...P.CUA, CONG]),
    ...NHA,
  ],
  do: [],
  cay: [],
  ngoai: [
    ["giao_cauXuong", P.CAU[0], P.CAU[1], 16],
    ...P.DO.map(doCanh),
    ...xepDa(P.luoi()).map(([loai, [x, y, w, h], hat]): Do => [
      `giao_${loai}`,
      x + w / 2,
      y + h,
      loai === "gayDoc" ? h : w,
      hat,
    ]),
  ],
  npc: {},
  duong: [
    [TRUC_X, TRUC_Y, 3, 15], // trục cổng; tấm bia luật đứng ở mép tây
    [P.OX + 92, P.OY + 88, 22, 3],
    [P.OX + 98, P.OY + 76, 3, 7],
    [P.OX + 99, P.OY + 83, 3, 4], // lách qua góc nhà giáp sĩ, dừng trước bia luật
  ],
  cua: P.CUA,
};
