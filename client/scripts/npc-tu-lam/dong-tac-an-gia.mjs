// Động tác của NPC-29..36 (#2902 lô 1), CHỜ DUYỆT, chưa vào game. Tệp này chỉ có DỮ LIỆU tư thế; nét vẽ theo tư thế ở `an-gia.mjs`.
// Quy ước `P` như `dong-tac-npc.mjs`. Khung 0 của cả hai động tác là hình một khung nên nối vào nhau không giật.

import { NPC_DONG_TAC_BEN_DO } from "./dong-tac-ben-do.mjs";
import { NPC_DONG_TAC_KIEM_TRACH } from "./dong-tac-kiem-trach.mjs";
import { NPC_DONG_TAC_SU_GIA } from "./dong-tac-su-gia.mjs";
import { NPC_DONG_TAC_YEU_TOC } from "./dong-tac-yeu-toc.mjs";

const TAY = [0, 0, 0, 0, 1, 1, 1, 0];
const DUA = [0, 0, 1, 1, 0, 0, -1, -1];
const LUA = [0, 0.8, -0.6, 0.4, 1, -0.4, 0.6, -0.8];

/** Khắc vạch: bàn tay trái cầm vồ, khuỷu, góc vồ, chiều cao vạch mới, vụn đá */
const KHAC = [
  null,
  [[12, 28], [8.6, 27], -110, 0, 0],
  [[11.4, 22.4], [7.6, 25], -112, 0, 0],
  [[13, 25.6], [8.4, 27], -50, 0, 0],
  [[15.6, 29], [10, 28.6], -10, 1, 1],
  [[14.4, 27], [9.4, 28], -44, 1, 2],
  [[15.6, 29], [10, 28.6], -10, 3, 1],
  [[12.6, 29.6], [9, 28], 60, 3, 3],
];
/** Nghe đàn: bàn tay phải, khuỷu; giọt đàn bay từ hoa đăng lên tai */
const NGHE_DAN = [
  null,
  [[27.6, 24], [29.4, 26.4], []],
  [[27.2, 17.6], [30.6, 23.4], [[31, 27]]],
  [[26, 14.4], [30.6, 21.4], [[32, 22]]],
  [
    [26, 14.4],
    [30.6, 21.4],
    [
      [31, 17],
      [31, 28],
    ],
  ],
  [
    [26, 14.4],
    [30.6, 21.4],
    [
      [29, 12],
      [32, 23],
    ],
  ],
  [[26.4, 15], [30.6, 21.8], [[31, 17]]],
  [[27.4, 21.4], [30, 25], [[29, 12]]],
];
/** Giơ lửa hiệu: độ cao sào, độ cao lửa, lửa nghiêng, tàn lửa */
const HIEU = [
  null,
  [1, 0.8, 0, []],
  [-2, 1, -0.8, []],
  [
    -4,
    1.2,
    -1.4,
    [
      [27, 2],
      [33, 4],
    ],
  ],
  [
    -5,
    1.3,
    1.4,
    [
      [26, -1],
      [33, 0],
    ],
  ],
  [
    -5,
    1.25,
    -1.4,
    [
      [28, -3],
      [32, -4],
    ],
  ],
  [-3, 1.1, 1, [[27, 0]]],
  [-1, 0.95, 0.4, []],
];
/** Vuốt nắp bình: bàn tay phải, khuỷu, bụi tro [x, y, cỡ] */
const VUOT_BINH = [
  null,
  [[24, 25], [27, 27], []],
  [[22, 23.4], [26.8, 25], []],
  [[19, 23], [25.4, 25], [[23, 19, 1.7]]],
  [
    [16, 23],
    [23.4, 25],
    [
      [25, 17, 2.2],
      [22, 19, 1.7],
    ],
  ],
  [
    [19, 23],
    [25.4, 25],
    [
      [28, 14, 2.4],
      [25, 17, 1.9],
    ],
  ],
  [
    [23, 25],
    [26.8, 26],
    [
      [31, 11, 2.4],
      [28, 14, 1.9],
    ],
  ],
  [
    [24, 27],
    [27, 27.6],
    [
      [32, 7, 1.9],
      [31, 11, 1],
    ],
  ],
];
/** Dựng thuẫn: bàn tay trái, khuỷu, cỡ thuẫn, độ rõ, rắn ngóc [dx, dy], lè lưỡi */
const THUAN = [
  null,
  [[13, 27.6], [9.4, 28], 0, 1, [0, 1], 0],
  [[14.4, 24.4], [9.4, 27], 0.35, 0.8, [0, 0], 0],
  [[12.6, 25.4], [9, 26.6], 0.75, 1, [0, -1], 0],
  [[12.6, 26], [9, 26.8], 1, 1, [0, -2], 1],
  [[12.6, 26], [9, 26.8], 0.96, 0.9, [0, -2], 1],
  [[12.6, 26], [9, 26.8], 1, 0.6, [0, -1], 0],
  [[12, 28.4], [9.2, 28], 0.9, 0.25, [0, 0], 0],
];
/** Che mắt ngắm thành: bàn tay trái, khuỷu, thành ảo rõ dần, hàng bị hơi nóng xô */
const NGAM = [
  null,
  [[9.6, 25], [7.4, 26.4], 0, 0],
  [[9.6, 17], [6, 22.6], 0.3, 1],
  [[11.6, 11.8], [6.4, 18.4], 0.6, 2],
  [[11.6, 11.8], [6.4, 18.4], 0.9, 3],
  [[11.6, 11.8], [6.4, 18.4], 1, 0],
  [[11.6, 12], [6.4, 18.6], 0.7, 1],
  [[9.4, 20], [6.6, 24], 0.3, 2],
];
/** Dò nước: que rung, que chúc xuống, mạch nước, búp sen nhú */
const DO_NUOC = [
  null,
  [-1, 0, 0, 0],
  [1.4, 1, 0, 0],
  [-1.4, 1, 0.5, 0],
  [0, 2, 1.4, 0],
  [0, 1, 2.6, 1],
  [0, 1, 2, 3],
  [0, 0, 1, 2],
];
/** Thắp tháp: tháp nổi lên, số tầng sáng, chìa nhấc, hồn hoả quanh tháp */
const THAP = [
  null,
  [0, 0, -1, []],
  [-1, 1, -2, [[3, 11]]],
  [
    -2,
    2,
    0,
    [
      [2, 9],
      [10, 11],
    ],
  ],
  [
    -3,
    3,
    0,
    [
      [3, 6],
      [10, 8],
    ],
  ],
  [
    -4,
    4,
    0,
    [
      [5, 4],
      [9, 5],
    ],
  ],
  [-3, 4, 0, [[7, 3]]],
  [-1, 2, 0, []],
];

export const NPC_DONG_TAC_CHO_DUYET = {
  an_gia_van_mong: {
    ma: "NPC-29-DT",
    ten: "Ẩn giả Vân Mộng Đỗ Tang",
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Khắc vạch đếm ngày",
      ms: 130,
      khung(f) {
        if (!KHAC[f]) return {};
        const [tay, khuyu, goc, vach, vun] = KHAC[f];
        const dap = f === 4 || f === 6;
        return {
          dau: [dap ? 1 : 0, dap ? 1 : 0],
          nham: f === 7,
          bo: ["tayT"],
          rieng: { tay, khuyu, goc, vach, vun },
        };
      },
    },
  },
  an_gia_ho_dan: {
    ma: "NPC-30-DT",
    ten: "Người nghe đàn hồ Dạ Giang",
    tho: (f) => ({ rieng: { vong: [(0.5 + f / 8) % 1], sang: 1, hat: DUA[f] } }),
    nghe: {
      ten: "Nghiêng tai nghe đàn",
      ms: 170,
      khung(f) {
        if (!NGHE_DAN[f]) return {};
        const [tay, khuyu, not] = NGHE_DAN[f];
        return {
          dau: [f >= 3 && f <= 6 ? 1 : 0, f >= 3 && f <= 6 ? 1 : 0],
          nham: f >= 3 && f <= 6,
          bo: ["tayP"],
          rieng: {
            tay,
            khuyu,
            not,
            vong: [(0.5 + f / 8) % 1, (f / 8) % 1],
            sang: [1, 1, 1.1, 1.2, 1.25, 1.2, 1.1, 1][f],
            hat: DUA[f],
          },
        };
      },
    },
  },
  an_gia_suong_canh: {
    ma: "NPC-31-DT",
    ten: "Lão canh biên Sương Canh",
    // ô cao thêm sáu hàng để ngọn lửa giơ lên không bị cắt
    co: [36, 48],
    goc: [0, 6],
    tho: (f) => ({ rieng: { cao: 0, lua: 1 + 0.08 * Math.abs(LUA[f]), lay: LUA[f] } }),
    nghe: {
      ten: "Giơ lửa hiệu",
      ms: 130,
      khung(f) {
        if (!HIEU[f]) return {};
        const [cao, lua, lay, tia] = HIEU[f];
        return {
          dau: [f >= 3 && f <= 5 ? 1 : 0, f >= 3 && f <= 5 ? -1 : 0],
          tayP: [0, Math.round(cao / 2)],
          nham: f === 7,
          rieng: { cao, lua, lay, tia: tia.map(([x, y], i) => [x, y, i ? 0xffe08a : 0xff9a3a]) },
        };
      },
    },
  },
  an_gia_binh_tro: {
    ma: "NPC-32-DT",
    ten: "Người mang tro Tro Viễn",
    nghe: {
      ten: "Vuốt nắp bình",
      ms: 170,
      khung(f) {
        if (!VUOT_BINH[f]) return {};
        const [tay, khuyu, tro] = VUOT_BINH[f];
        return {
          dau: [0, f >= 2 && f <= 5 ? 1 : 0],
          nham: f >= 3 && f <= 5,
          bo: ["tayP"],
          rieng: { tay, khuyu, tro },
        };
      },
    },
  },
  uy_tri_han: {
    ma: "NPC-33-DT",
    ten: "Sứ giả Huyền Vũ Úy Trì Hàn",
    tho: (f) => ({ rieng: { ran: [0, -TAY[f]], luoi: f === 5 } }),
    nghe: {
      ten: "Dựng thuẫn mai rùa",
      ms: 130,
      khung(f) {
        if (!THUAN[f]) return {};
        const [tay, khuyu, khien, mo, ran, luoi] = THUAN[f];
        return {
          dau: [f >= 3 && f <= 5 ? -1 : 0, 0],
          nham: f === 7,
          bo: ["tayT"],
          rieng: { tay, khuyu, khien, mo, ran, luoi },
        };
      },
    },
  },
  an_gia_thanh_xa: {
    ma: "NPC-34-DT",
    ten: "Lão ngắm thành Thành Xa",
    // ô rộng thêm mười ba cột bên phải cho thành ảo
    co: [49, 42],
    goc: [0, 0],
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Che mắt ngắm thành ảo",
      ms: 180,
      khung(f) {
        if (!NGAM[f]) return {};
        const [tay, khuyu, thanh, lay] = NGAM[f];
        return {
          dau: [f >= 3 && f <= 6 ? 1 : 0, 0],
          nham: f === 7,
          bo: ["tayT"],
          rieng: { tay, khuyu, thanh, lay },
        };
      },
    },
  },
  an_gia_tam_thuy: {
    ma: "NPC-35-DT",
    ten: "Người tìm nước Tầm Thủy",
    tho: (f) => ({ rieng: { la: DUA[f] * 0.6 } }),
    nghe: {
      ten: "Dò mạch nước",
      ms: 140,
      khung(f) {
        if (!DO_NUOC[f]) return {};
        const [run, ha, nuoc, sen] = DO_NUOC[f];
        return {
          dau: [f >= 2 && f <= 5 ? 1 : 0, f >= 2 && f <= 4 ? 1 : 0],
          tayP: [0, Math.min(1, ha)],
          nham: f === 7,
          rieng: { run, ha, nuoc, sen },
        };
      },
    },
  },
  vo_nhai: {
    ma: "NPC-36-DT",
    ten: "Thủ môn Vô Nhai Diêu Không",
    tho: (f) => ({ tayP: [0, 0], rieng: { noi: -TAY[f] } }),
    nghe: {
      ten: "Thắp đèn tháp con",
      ms: 150,
      khung(f) {
        if (!THAP[f]) return {};
        const [noi, den, chia, hon] = THAP[f];
        return {
          dau: [f >= 3 && f <= 5 ? -1 : 0, 0],
          nham: f === 7,
          rieng: { noi, den, chia, hon },
        };
      },
    },
  },
  ...NPC_DONG_TAC_BEN_DO,
  ...NPC_DONG_TAC_KIEM_TRACH,
  ...NPC_DONG_TAC_YEU_TOC,
  ...NPC_DONG_TAC_SU_GIA,
};
