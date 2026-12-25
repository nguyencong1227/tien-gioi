// Động tác của NPC-21..28 (#2864, đợt ba), CHỜ DUYỆT, chưa vào game. Tệp này chỉ có DỮ LIỆU tư thế; nét vẽ theo tư thế ở `uy-van.mjs`.
// Quy ước `P` như `dong-tac-npc.mjs`; `P.rieng` = phần riêng của từng người (đòn gánh, sào đèn, đá mài...), thiếu thì ra đúng hình đã duyệt.
// Khung 0 của cả hai động tác là hình đã duyệt nên nối vào nhau không giật.

const TAY = [0, 0, 0, 0, 1, 1, 1, 0];
const DUA = [0, 0, 1, 1, 0, 0, -1, -1];
const LUA = [0, 0.8, -0.6, 0.4, 1, -0.4, 0.6, -0.8];
/** Tay chống / cầm vật tì đất thì không nhấp nhô theo hơi thở. */
const YEN = { tayT: [0, 0], tayP: [0, 0] };

/** Xốc gánh: [đầu, đòn gánh, độ võng thêm ở hai đầu, bó củi trái, bó củi phải] */
const GANH = [
  null,
  [1, 1, 0, [0, 1], [0, 1]],
  [0, -1, 1.6, [0, 0], [0, 0]],
  [-1, -3, 1, [0, -2], [0, -2]],
  [0, -2, -1.4, [0, -4], [0, -4]],
  [1, 1, 1.4, [0, 0], [0, 0]],
  [1, 1, 0.8, [0, 1], [0, 0]],
  [0, 0, -0.6, [0, -1], [0, -1]],
];
/** Dằn đao: [đầu, độ cao đao] */
const DAN = [
  [0, 0],
  [0, -1],
  [-1, -3],
  [-1, -5],
  [0, -2],
  [1, 0],
  [1, 0],
  [0, 0],
];
/** Giơ đèn mời khách: bàn tay trái, khuỷu */
const GIO_DEN = [
  null,
  [
    [9, 26.6],
    [8, 26.6],
  ],
  [
    [7.6, 23],
    [7.6, 25.6],
  ],
  [
    [6.6, 18.4],
    [7.4, 23.6],
  ],
  [
    [6.6, 16.6],
    [7.4, 22.6],
  ],
  [
    [6.6, 18],
    [7.4, 23.4],
  ],
  [
    [7.4, 23.4],
    [7.6, 25.6],
  ],
  [
    [9.2, 27.2],
    [8, 26.8],
  ],
];
/** Mài đao: đá mài trượt dọc lưỡi (px), độ mạnh của tia lửa */
const MAI = [null, [-4, 0], [0, 1], [4, 2], [5, 3], [1, 1], [-3, 0], [-1.6, 1]];
/** Phất trần: bàn tay, đầu cán, ngọn chùm lông, khuỷu */
const PHAT = [
  null,
  [
    [9.4, 28],
    [6.6, 21],
    [4, 32],
    [7.8, 26.4],
  ],
  [
    [8.4, 23.6],
    [6.4, 16.4],
    [3.4, 27],
    [7.2, 25],
  ],
  [
    [8, 21.4],
    [6.6, 14.4],
    [4, 4.4],
    [7, 24.4],
  ],
  [
    [13, 25.6],
    [19.6, 23.4],
    [31, 27],
    [8.6, 26.4],
  ],
  [
    [14, 27.4],
    [20.4, 25.6],
    [26, 36],
    [9.4, 27.8],
  ],
  [
    [12.4, 28.6],
    [16, 22.8],
    [19.6, 34],
    [9, 27.6],
  ],
  [
    [10.6, 29.6],
    [8.6, 22.8],
    [6.6, 34],
    [8.4, 27.4],
  ],
];
/** Ghi sổ: bút lệch khỏi chỗ gốc, số nét mực mới trên trang, giọt mực rơi (y) */
const GHI = [
  null,
  [[1, -3], 0, 0],
  [[-5, -4], 1, 0],
  [[-2, -3.4], 2, 0],
  [[-5, -1], 3, 0],
  [[-2, 0], 4, 0],
  [[2, -4], 4, 30],
  [[1, -1.6], 4, 34],
];
/** Gõ búa nhỏ: góc búa, bàn tay phải, tia lửa, độ sáng ngọc bội */
const GO_BUA = [
  null,
  [-88, [27, 22.6], 0, 0],
  [-112, [27.4, 20.6], 0, 0],
  [-50, [26.6, 23], 0, 0],
  [14, [23.4, 24.6], 1, 2],
  [-6, [23.8, 24], 1.6, 3],
  [-34, [25.4, 24], 0, 2],
  [-54, [26.6, 24], 0, 1],
];
/** Vận lửa ma: độ cao kiếm, độ cao lửa chậu, chỗ quầng sáng chạy trên lưỡi (0 = chắn tay, 1 = mũi) */
const VAN_LUA = [
  null,
  [0, 1.15, null],
  [-1, 1.35, 0],
  [-3, 1.5, 0.35],
  [-5, 1.6, 0.7],
  [-5, 1.45, 1],
  [-3, 1.2, 1.4],
  [-1, 0.9, null],
];

export const NPC_DONG_TAC_UY_VAN = {
  lac_thanh_son: {
    ma: "NPC-21-DT",
    ten: "Tiều phu Lạc Thanh Sơn",
    tho: (f) => ({
      rieng: { don: TAY[f], vong: 0, cui: [0, 1].map(() => [0, TAY[(f + 7) % 8]]) },
    }),
    nghe: {
      ten: "Xốc gánh",
      ms: 120,
      khung(f) {
        if (!GANH[f]) return {};
        const [dau, don, vong, a, b] = GANH[f];
        return {
          dau: [0, dau],
          tayT: [0, don],
          tayP: [0, don],
          nham: f === 5,
          rieng: { don, vong, cui: [a, b] },
        };
      },
    },
  },
  do_uy_uy_van: {
    ma: "NPC-22-DT",
    ten: "Đô úy Lỗ Trọng",
    tho: (f) => ({ ...YEN, rieng: { dao: 0, choang: DUA[f] } }),
    nghe: {
      ten: "Dằn đao",
      ms: 120,
      khung: (f) => ({
        dau: [0, DAN[f][0]],
        tayT: [0, Math.round(DAN[f][1] / 2)],
        tayP: [0, Math.round(DAN[f][1] / 2)],
        nham: f === 5,
        rieng: { dao: DAN[f][1], choang: [0, 0, -1, -1, 1, 2, 1, 0][f], bui: f >= 5 ? f - 4 : 0 },
      }),
    },
  },
  dam_ba: {
    ma: "NPC-23-DT",
    ten: "Đàm bà bán đèn đỏ",
    tho: (f) => ({ ...YEN, rieng: { dua: [DUA[f], DUA[(f + 4) % 8]] } }),
    nghe: {
      ten: "Giơ đèn mời khách",
      ms: 150,
      khung(f) {
        if (!GIO_DEN[f]) return {};
        const [tay, khuyu] = GIO_DEN[f];
        return {
          dau: [f >= 3 && f <= 5 ? -1 : 0, 0],
          nham: f === 5,
          bo: ["tayT"],
          rieng: {
            tay,
            khuyu,
            quang: [1, 1, 1.15, 1.35, 1.5, 1.35, 1.15, 1][f],
            dua: [DUA[f], DUA[(f + 4) % 8]],
          },
        };
      },
    },
  },
  co_tan: {
    ma: "NPC-24-DT",
    ten: "Lính mài đao Cố Tẫn",
    tho: (f) => ({ ...YEN, rieng: { da: 0, tia: [1, 0, 0, 0, 0, 0, 0, 0][f], dai: DUA[f] } }),
    nghe: {
      ten: "Mài đao",
      ms: 100,
      khung(f) {
        if (!MAI[f]) return {};
        const [da, tia] = MAI[f];
        return {
          dau: [da > 3 ? 1 : 0, da > 0 ? 1 : 0],
          nham: f === 6,
          rieng: { da, tia, dai: DUA[f] },
        };
      },
    },
  },
  dao_co_do_tin: {
    ma: "NPC-25-DT",
    ten: "Đạo cô Thanh Tố",
    nghe: {
      ten: "Vung phất trần",
      ms: 130,
      khung(f) {
        if (!PHAT[f]) return {};
        const [tay, can, ngon, khuyu] = PHAT[f];
        return {
          dau: [f >= 4 && f <= 6 ? 1 : 0, f === 5 ? 1 : 0],
          tayP: [0, f >= 3 && f <= 5 ? -1 : 0],
          nham: f === 5,
          bo: ["tayT"],
          rieng: { tay, can, ngon, khuyu },
        };
      },
    },
  },
  phong_chu: {
    ma: "NPC-26-DT",
    ten: "Phong chủ Tạ Hoài Chu",
    nghe: {
      ten: "Ghi sổ",
      ms: 160,
      khung(f) {
        if (!GHI[f]) return {};
        const [but, net, giot] = GHI[f];
        return {
          dau: [f >= 2 && f <= 5 ? -1 : 0, f >= 2 && f <= 5 ? 1 : 0],
          nham: f === 7,
          rieng: { but, net, giot },
        };
      },
    },
  },
  tho_ren_uy_van: {
    ma: "NPC-27-DT",
    ten: "Thợ rèn Mặc Lão Thiết",
    tho: (f) => ({ rieng: { ngoc: [0, 0, 1, 2, 3, 2, 1, 0][f], dua: DUA[f] } }),
    nghe: {
      ten: "Gõ búa nhỏ",
      ms: 100,
      khung(f) {
        if (!GO_BUA[f]) return {};
        const [goc, tay, tia, ngoc] = GO_BUA[f];
        return {
          dau: [f === 4 || f === 5 ? 1 : 0, f === 4 || f === 5 ? 1 : 0],
          nham: f === 4,
          bo: ["tayP"],
          rieng: { goc, tay, tia, ngoc, dua: [0, 0, 1, 0, -1, -1, 1, 0][f] },
        };
      },
    },
  },
  tho_ren_ben_vong_xuyen: {
    ma: "NPC-28-DT",
    ten: "Thợ rèn Hải Lão Thiết",
    // ô cao thêm sáu hàng như lính giữ ải, để mũi kiếm giơ lên không bị cắt
    co: [36, 48],
    goc: [0, 6],
    tho: (f) => ({ rieng: { kiem: TAY[f], lua: 1 + 0.12 * Math.abs(LUA[f]), lay: LUA[f] } }),
    nghe: {
      ten: "Vận lửa ma vào kiếm",
      ms: 130,
      khung(f) {
        if (!VAN_LUA[f]) return {};
        const [kiem, lua, chay] = VAN_LUA[f];
        return {
          dau: [f >= 3 && f <= 5 ? 1 : 0, f >= 3 && f <= 5 ? -1 : 0],
          tayP: [0, Math.round(kiem / 2)],
          nham: f === 6,
          rieng: { kiem, lua, lay: LUA[f], chay },
        };
      },
    },
  },
};
